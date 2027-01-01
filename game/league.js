// ============================================================================
// game/league.js — Pure Season / Playoffs league logic (no DOM, no Workers)
// ============================================================================
// Every save object produced here is plain JSON (JSON.stringify round-trips
// losslessly). Functions that take a `save` MUTATE it in place and also return
// it for convenience; callers persist it via game/saves.js.
//
// ---------------------------------------------------------------------------
// PUBLIC API
// ---------------------------------------------------------------------------
//   DEFAULT_RULES                         {periods:3, periodDurationSec:1200, clockRate:20, overtime:true}
//   slugify(name) -> string               /^[a-z0-9][a-z0-9_-]{0,63}$/ (falls back to 'save')
//   uniqueSlug(base, existingSlugs[]) -> string   base, base-2, base-3 ...
//   resolveTeamSpec(teamIdOrSpec) -> raw JSON team spec copy (MEHL franchise id,
//                                    ai.js DEFAULT_TEAMS id, or custom spec object)
//   generateSchedule(teamIds, gamesPerTeam, seed) -> [{id, day, away, home, status:'scheduled'}]
//
//   createSeasonSave({name, teamIds=MEHL_FRANCHISE_ORDER, gamesPerTeam=16, userTeamIds=[],
//                     rules, seed, teams?}) -> save
//   createPlayoffSave({name, teamIds (seed order, best first), seriesLength=7 (1|3|5|7),
//                      userTeamIds=[], rules, sourceSeasonSlug=null, teams?, seed}) -> save
//        2..16+ teams; non power-of-two counts give byes to the top seeds. Fixed bracket
//        (1v8, 4v5, 2v7, 3v6 ...), no re-seeding. Series games are created lazily, one
//        at a time; higher seed home pattern 2-2-1-1-1 (7), 2-2-1 (5), 1-1-1 (3).
//   seasonToPlayoffs(seasonSave, {teamsCount=min(8,n), seriesLength=7, name, userTeamIds}) -> playoff save
//
//   getCurrentDay(save) -> number|null           lowest day that still has a scheduled game
//   getNextDayGames(save) -> game[]              scheduled games on the current day
//   getScheduledGames(save, {throughDay, excludeUserGames}) -> game[]
//   getNextUserGame(save) -> game|null           next scheduled game involving userTeamIds
//   isUserGame(save, game) -> boolean
//   isComplete(save) -> boolean                  season: all games final; playoffs: champion set
//   getGame(save, gameId) -> game|null
//   recordGameResult(save, gameId, mehlResult, playedBy='sim') -> save
//        mehlResult = object from simulateGameHeadless/buildMEHLGameResult. Updates the
//        schedule row, playerStats, playoff series wins, creates the next series game /
//        next round series, sets champion, refreshes save.summary & updatedAt.
//        Throws if the game is already final or teams don't match.
//   computeStandings(save) -> [{teamId, name, short, gp, w, l, otl, t, pts, gf, ga, diff,
//                               streak:'W3'|'L1'|'O2'|'T1'|'', last10:'6-3-1', home:'w-l-otl',
//                               away:'w-l-otl', rank}]   (sort: pts, w, diff, gf, name)
//   getLeaders(save, stat, n=10, {minGP}) -> [{player_id, name, teamId, role, value, ...stats}]
//        stat: any playerStats numeric field ('pts','g','a','sog','hits','pim','gwg', 'w','so','sv'...)
//        or derived goalie stats 'svpct' (higher better) / 'gaa' (lower better).
//   buildMatchupInput(save, game) -> raw input for normalizeMatchupInput/simulateGameHeadless
//        {gameId, away, home, rules, meta:{season, seriesBanner, saveSlug, kind, day, seriesId?}}
//   summarizeSave(save) -> {label, progress (0..1), nextGameText, champion?, day, totalDays}
//   getSeries(save, seriesId) -> series|null
//
// ---------------------------------------------------------------------------
// SAVE SCHEMA (version 1)
// ---------------------------------------------------------------------------
// {
//   version: 1, kind: 'season'|'playoffs', slug, name, createdAt, updatedAt (ISO strings),
//   seed, rules: {periods, periodDurationSec, clockRate, overtime},
//   userTeamIds: [teamId], teamOrder: [teamId],      // teamOrder = seed order for playoffs
//   teams: { [teamId]: raw team spec copy (rosters persist with the save) },
//   gamesPerTeam?,                                    // season only
//   sourceSeasonSlug?,                                // playoffs only
//   schedule: [{ id, day, away, home, status:'scheduled'|'final',
//                round?, seriesId?, seriesGame?,        // playoffs only
//                result?: { score_away, score_home, overtime, otPeriods, finalStatus,
//                           winnerTeamId, loserTeamId, sog_away, sog_home, playedBy:'human'|'sim',
//                           playedAt, threeStars:[{player_id,name,team_id,role,statLine}],
//                           gwg:{player_id,name,team_id}|null } }],
//   playerStats: { [player_id]: { player_id, name, teamId, role, gp, g, a, pts, sog, pim, hits,
//                  takeaways, gwg, gpG, sa, sv, ga, w, l, otl, so } },
//   playoffs?: { seriesLength, winsNeeded, bracketSize,
//                rounds: [{ name, series: [{ id, round, slot, highSeed, lowSeed, highSeedNum,
//                           lowSeedNum, wins:{[teamId]:n}, gameIds:[], winner, status:
//                           'pending'|'active'|'final'|'bye' }] }],
//                champion: teamId|null },
//   summary: {label, progress, nextGameText, champion?, day, totalDays}
// }
// Note: per-player plus/minus is not produced by the engine, so it is not tracked.

import {
  MEHL_FRANCHISE_ORDER,
  MEHL_FRANCHISE_TEAMS,
  getDivisionForTeam,
  getTeamIdsForDivisions,
  normalizeEnabledDivisions,
  normalizeTeamSpec
} from '../mehl_bridge.js';
import { DEFAULT_TEAMS, TEAM_PALETTES } from '../ai.js';

export const SAVE_VERSION = 1;

export const DEFAULT_RULES = Object.freeze({
  periods: 3,
  periodDurationSec: 1200,
  clockRate: 20,
  overtime: true
});

// ---------------------------------------------------------------------------
// Small utils
// ---------------------------------------------------------------------------
const clone = (v) => JSON.parse(JSON.stringify(v));
const nowIso = () => new Date().toISOString();

function hashSeed(seed) {
  if (typeof seed === 'number' && Number.isFinite(seed)) return seed >>> 0;
  const s = String(seed ?? Date.now());
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function makeRng(seed) {
  let a = hashSeed(seed) || 0x9e3779b9;
  return function mulberry32() {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleInPlace(arr, rng) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function slugify(name) {
  let s = String(name ?? '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^[-_]+|[-_]+$/g, '')
    .slice(0, 64)
    .replace(/[-_]+$/g, '');
  if (!s || !/^[a-z0-9]/.test(s)) s = s ? `s${s}`.slice(0, 64) : 'save';
  return s;
}

export function uniqueSlug(base, existingSlugs = []) {
  const taken = new Set(existingSlugs);
  const root = slugify(base);
  if (!taken.has(root)) return root;
  for (let i = 2; i < 10000; i++) {
    const suffix = `-${i}`;
    const cand = `${root.slice(0, 64 - suffix.length)}${suffix}`;
    if (!taken.has(cand)) return cand;
  }
  return `${root.slice(0, 50)}-${Date.now().toString(36)}`.slice(0, 64);
}

function normalizeRules(rules = {}, { forceOvertime = false } = {}) {
  const r = { ...DEFAULT_RULES, ...(rules || {}) };
  return {
    periods: Number(r.periods) || DEFAULT_RULES.periods,
    periodDurationSec: Number(r.periodDurationSec) || DEFAULT_RULES.periodDurationSec,
    clockRate: Number(r.clockRate) || DEFAULT_RULES.clockRate,
    overtime: forceOvertime ? true : r.overtime !== false
  };
}

function teamIdOf(spec) {
  if (typeof spec === 'string') return spec.toLowerCase().trim();
  return String(spec.team_id || spec.teamId || spec.id || '').toLowerCase().trim();
}

/** Returns a JSON-safe copy of a team spec accepted by normalizeTeamSpec. */
export function resolveTeamSpec(teamIdOrSpec) {
  if (teamIdOrSpec && typeof teamIdOrSpec === 'object') {
    const copy = clone(teamIdOrSpec);
    const id = teamIdOf(copy);
    if (!id) throw new Error('Custom team spec needs team_id/teamId/id');
    if (!copy.team_id && !copy.teamId) copy.team_id = id;
    return copy;
  }
  const id = teamIdOf(teamIdOrSpec);
  if (MEHL_FRANCHISE_TEAMS[id]) return clone(MEHL_FRANCHISE_TEAMS[id]);
  if (DEFAULT_TEAMS[id]) {
    const base = clone(DEFAULT_TEAMS[id]);
    const pal = TEAM_PALETTES[id] || {};
    return {
      ...base,
      team_id: id,
      id,
      name: base.name || pal.label || id.toUpperCase(),
      short: base.short || pal.short || id.slice(0, 3).toUpperCase(),
      color_1: pal.hex || '#2563eb',
      division: 'lotr_colors'
    };
  }
  throw new Error(`Unknown team id: ${teamIdOrSpec}`);
}

function teamLabel(save, teamId, field = 'short') {
  const t = (save?.teams && save.teams[teamId]) ||
    (save?.franchiseTeams && save.franchiseTeams[teamId]) ||
    MEHL_FRANCHISE_TEAMS[teamId] ||
    DEFAULT_TEAMS[teamId];
  if (!t) return String(teamId || '?').toUpperCase();
  if (field === 'short') {
    const pal = TEAM_PALETTES[teamId];
    return String(t.short || t.abbreviation || (pal && pal.short) || teamId.slice(0, 3)).toUpperCase();
  }
  return String(t.name || (t.home && t.team_name ? `${t.home} ${t.team_name}` : t.team_name) || teamId);
}

function buildTeamsMap(teamIds, providedTeams) {
  const teams = {};
  const ids = [];
  for (const entry of teamIds) {
    const id = teamIdOf(entry);
    if (!id) throw new Error('Empty team id');
    if (teams[id]) throw new Error(`Duplicate team id: ${id}`);
    const provided = providedTeams && providedTeams[id];
    teams[id] = provided ? clone(provided) : resolveTeamSpec(entry);
    ids.push(id);
  }
  return { teams, ids };
}

// ---------------------------------------------------------------------------
// Season schedule generation
// ---------------------------------------------------------------------------
/** Circle-method round robin. Returns rounds of [a,b] pairs (byes removed). */
function roundRobinRounds(ids) {
  const list = ids.slice();
  if (list.length % 2 === 1) list.push(null);
  const n = list.length;
  const rounds = [];
  const arr = list.slice();
  for (let r = 0; r < n - 1; r++) {
    const pairs = [];
    for (let i = 0; i < n / 2; i++) {
      const a = arr[i];
      const b = arr[n - 1 - i];
      if (a !== null && b !== null) pairs.push([a, b]);
    }
    rounds.push(pairs);
    // rotate all but the first element
    arr.splice(1, 0, arr.pop());
  }
  return rounds;
}

/**
 * Builds a balanced schedule: repeated round-robin cycles (order shuffled per
 * cycle with the seed), truncated so every team plays `gamesPerTeam` games when
 * possible (if teams*gamesPerTeam is odd one team ends one game short). Each team
 * plays at most once per day. Home/away assigned greedily to balance each team and
 * to alternate repeat meetings.
 */
export function generateSchedule(teamIds, gamesPerTeam = 16, seed = Date.now()) {
  const ids = teamIds.map(teamIdOf);
  if (ids.length < 2) throw new Error('Need at least 2 teams');
  const G = Math.max(1, Math.floor(gamesPerTeam));
  const rng = makeRng(seed);
  const count = Object.fromEntries(ids.map(id => [id, 0]));
  const homeCt = Object.fromEntries(ids.map(id => [id, 0]));
  const awayCt = Object.fromEntries(ids.map(id => [id, 0]));
  const lastHome = {}; // pairKey -> teamId that was home in last meeting
  const days = [];

  const shuffledIds = shuffleInPlace(ids.slice(), rng);
  const baseRounds = roundRobinRounds(shuffledIds);
  let safety = 0;
  while (ids.some(id => count[id] < G) && safety++ < 1000) {
    const rounds = shuffleInPlace(baseRounds.map(r => r.slice()), rng);
    let progressed = false;
    for (const pairs of rounds) {
      const day = [];
      for (const [a, b] of pairs) {
        if (count[a] < G && count[b] < G) {
          day.push([a, b]);
          count[a]++; count[b]++;
        }
      }
      if (day.length) { days.push(day); progressed = true; }
      if (!ids.some(id => count[id] < G)) break;
    }
    if (!progressed) break;
  }
  // Fix-up: pair any teams still short (possible after a truncated final cycle).
  let short = ids.filter(id => count[id] < G);
  while (short.length >= 2) {
    // Teams with most missing games first, then pair greedily (repeat opponents allowed).
    short.sort((x, y) => (count[x] - count[y]) || (rng() - 0.5));
    const used = new Set();
    const day = [];
    for (let i = 0; i < short.length; i++) {
      if (used.has(short[i])) continue;
      for (let j = i + 1; j < short.length; j++) {
        if (used.has(short[j])) continue;
        day.push([short[i], short[j]]);
        used.add(short[i]); used.add(short[j]);
        count[short[i]]++; count[short[j]]++;
        break;
      }
    }
    if (!day.length) break;
    days.push(day);
    short = ids.filter(id => count[id] < G);
  }

  const schedule = [];
  let gameNo = 0;
  days.forEach((pairs, di) => {
    for (const [a, b] of pairs) {
      const key = a < b ? `${a}|${b}` : `${b}|${a}`;
      let home;
      if (lastHome[key]) {
        home = lastHome[key] === a ? b : a;
      } else {
        const balA = homeCt[a] - awayCt[a];
        const balB = homeCt[b] - awayCt[b];
        home = balA < balB ? a : (balB < balA ? b : (rng() < 0.5 ? a : b));
      }
      const away = home === a ? b : a;
      lastHome[key] = home;
      homeCt[home]++; awayCt[away]++;
      gameNo++;
      schedule.push({
        id: `d${String(di + 1).padStart(3, '0')}-g${String(gameNo).padStart(4, '0')}`,
        day: di + 1,
        away,
        home,
        status: 'scheduled'
      });
    }
  });
  return schedule;
}

// ---------------------------------------------------------------------------
// Save creation
// ---------------------------------------------------------------------------
// ---------------------------------------------------------------------------
// 4-Round Snake Fantasy Draft (3 Skaters + 1 Goalie per active team)
// ---------------------------------------------------------------------------
export const FANTASY_DRAFT_ROUNDS = 4;

function buildSnakeSlots(draftOrder, rounds = FANTASY_DRAFT_ROUNDS, userTeamIds = []) {
  const n = draftOrder.length;
  const userSet = new Set(userTeamIds || []);
  const slots = [];
  let pickNumber = 0;
  for (let r = 0; r < rounds; r++) {
    const rev = (r % 2) === 1;
    for (let i = 0; i < n; i++) {
      const orderIdx = rev ? (n - 1 - i) : i;
      const pickIndex = pickNumber;
      pickNumber++;
      const teamId = draftOrder[orderIdx];
      slots.push({
        pickIndex,
        pickNumber,
        round: r + 1,
        pickInRound: i + 1,
        slotInRound: i + 1,
        direction: rev ? 'reverse' : 'forward',
        teamId,
        isHuman: userSet.has(teamId),
        isSnakeTurn: i === 0 && r > 0
      });
    }
  }
  return slots;
}

function extractRawPlayerFromTeam(rawTeam, normPlayer, origTeamId, origTeamName, origTeamShort) {
  const rawList = (rawTeam && (rawTeam.players || rawTeam.roster)) || [];
  const matchRaw = rawList.find(rp => {
    const rpid = String(rp.player_id || rp.id || rp.name || '').toLowerCase().replace(/[^a-z0-9_]+/g, '');
    return rpid === normPlayer.player_id || String(rp.name || '').toLowerCase() === normPlayer.name.toLowerCase();
  }) || {};
  return {
    poolId: `${origTeamId}__${normPlayer.player_id}`,
    player_id: normPlayer.player_id,
    name: normPlayer.name,
    origTeamId,
    origTeamName,
    origTeamShort,
    origRole: normPlayer.role, // 'C' | 'F' | 'D' | 'G'
    naturalRole: normPlayer.role,
    isGoalie: Boolean(normPlayer.isGoalie || normPlayer.role === 'G'),
    position: normPlayer.position,
    overall: normPlayer.overall,
    rating: normPlayer.overall,
    num: normPlayer.num,
    race: normPlayer.race,
    hand: normPlayer.hand,
    style: normPlayer.style,
    spec: {
      race: normPlayer.race || '',
      style: normPlayer.style || ''
    },
    special_ability: normPlayer.special_ability || matchRaw.special_ability || null,
    ability_effect: normPlayer.ability_effect || matchRaw.ability_effect || null,
    skillDeltas: Array.isArray(normPlayer.skillDeltas)
      ? [...normPlayer.skillDeltas]
      : (Array.isArray(matchRaw.skillDeltas) ? [...matchRaw.skillDeltas] : null),
    look: clone(normPlayer.look || matchRaw.look || null),
    build: clone(matchRaw.build || normPlayer.build || null),
    model: normPlayer.model || matchRaw.model || null,
    skills: clone(normPlayer.skills || null),
    ratings: clone(normPlayer.ratings || null)
  };
}

export function createFantasyDraftState({
  teamIds = MEHL_FRANCHISE_ORDER,
  divisions = null,
  userTeamIds = [],
  seed = Date.now(),
  randomizeOrder = true
} = {}) {
  const { teams: baseTeams, ids } = buildTeamsMap(teamIds, null);
  if (ids.length < 2) throw new Error('Fantasy Draft requires at least 2 active teams');
  const rng = makeRng(seed);
  const draftOrder = randomizeOrder ? shuffleInPlace(ids.slice(), rng) : ids.slice();

  const pool = [];
  for (const tid of ids) {
    const rawTeam = baseTeams[tid];
    const normTeam = normalizeTeamSpec(rawTeam, tid);
    const tName = teamLabel({ teams: baseTeams }, tid, 'name');
    const tShort = teamLabel({ teams: baseTeams }, tid, 'short');
    for (const np of (normTeam.players || []).slice(0, 4)) {
      pool.push(extractRawPlayerFromTeam(rawTeam, np, tid, tName, tShort));
    }
  }
  pool.sort((a, b) => (b.overall - a.overall) || (Number(a.isGoalie) - Number(b.isGoalie)) || a.name.localeCompare(b.name));

  const rosters = Object.fromEntries(ids.map(id => [id, []]));
  const validUsers = (userTeamIds || []).map(teamIdOf).filter(id => Boolean(baseTeams[id]));
  const slots = buildSnakeSlots(draftOrder, FANTASY_DRAFT_ROUNDS, validUsers);

  return {
    seed: hashSeed(seed),
    rounds: FANTASY_DRAFT_ROUNDS,
    totalPicks: slots.length,
    divisions: Array.isArray(divisions) && divisions.length ? normalizeEnabledDivisions(divisions) : inferDivisionsFromTeams(ids),
    teamIds: ids,
    userTeamIds: validUsers,
    draftOrder,
    baseTeams,
    slots,
    pickSlots: slots,
    currentIndex: 0,
    currentPickIndex: 0,
    pool,
    draftedPoolIds: {},
    draftedIds: new Set(),
    rosters,
    picks: [],
    complete: false
  };
}

export function rerollFantasyDraftOrder(draft, newSeed = Date.now()) {
  if (!draft || draft.picks.length > 0) return draft;
  const rng = makeRng(newSeed);
  draft.seed = hashSeed(newSeed);
  draft.draftOrder = shuffleInPlace(draft.teamIds.slice(), rng);
  const slots = buildSnakeSlots(draft.draftOrder, draft.rounds || FANTASY_DRAFT_ROUNDS, draft.userTeamIds || []);
  draft.slots = slots;
  draft.pickSlots = slots;
  draft.totalPicks = slots.length;
  draft.currentIndex = 0;
  draft.currentPickIndex = 0;
  return draft;
}

export function getDraftCurrentSlot(draft) {
  if (!draft || draft.complete || draft.currentIndex >= draft.slots.length) return null;
  return draft.slots[draft.currentIndex] || null;
}

export function isPlayerEligibleForDraftTeam(draft, teamId, player) {
  if (!draft || !player || draft.draftedPoolIds[player.poolId]) return false;
  const roster = draft.rosters[teamId] || [];
  if (roster.length >= 4) return false;
  const hasGoalie = roster.some(p => p.isGoalie);
  const skaterCount = roster.filter(p => !p.isGoalie).length;
  if (player.isGoalie) return !hasGoalie;
  if (!hasGoalie && skaterCount >= 3) return false; // final slot must be a Goalie!
  return skaterCount < 3;
}

export function getDraftEligiblePool(draft, teamId = null, { filter = 'all', search = '' } = {}) {
  if (!draft) return [];
  const slot = getDraftCurrentSlot(draft);
  const tid = teamId || (slot && slot.teamId);
  const q = String(search || '').trim().toLowerCase();
  return draft.pool.filter(p => {
    if (draft.draftedPoolIds[p.poolId]) return false;
    if (tid && !isPlayerEligibleForDraftTeam(draft, tid, p)) return false;
    if (filter === 'skaters' && p.isGoalie) return false;
    if (filter === 'G' && !p.isGoalie) return false;
    if ((filter === 'C' || filter === 'F' || filter === 'D') && p.naturalRole !== filter) return false;
    if (q) {
      const hay = `${p.name} ${p.origTeamName} ${p.origTeamShort} ${p.naturalRole} ${p.race || ''} ${p.style || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function chooseCpuFantasyPick(draft, explicitTeamId = null) {
  const slot = getDraftCurrentSlot(draft);
  if (!slot && !explicitTeamId) return null;
  const teamId = explicitTeamId || slot.teamId;
  const eligible = getDraftEligiblePool(draft, teamId);
  if (!eligible.length) return null;

  const roster = draft.rosters[teamId] || [];
  const skaters = roster.filter(p => !p.isGoalie);
  const hasNatC = skaters.some(p => p.origRole === 'C');
  const hasNatF = skaters.some(p => p.origRole === 'F');
  const hasNatD = skaters.some(p => p.origRole === 'D');
  const roundNum = slot ? slot.round : (roster.length + 1);
  const pickNum = slot ? slot.pickNumber : 1;
  const rng = makeRng(hashSeed(`${draft.seed}-pick-${pickNum}-${teamId}`));

  let best = eligible[0];
  let bestScore = -Infinity;
  for (const p of eligible) {
    let sc = Number(p.overall) || 80;
    if (!p.isGoalie) {
      if (p.origRole === 'D') sc += hasNatD ? -1.1 : 2.3;
      else if (p.origRole === 'C') sc += hasNatC ? 0.0 : 1.5;
      else if (p.origRole === 'F') sc += hasNatF ? 0.0 : 1.2;
    } else {
      if (roundNum === 1) sc += p.overall >= 93 ? 0.4 : -1.4;
      else if (roundNum === 2) sc += 0.4;
      else if (roundNum === 3) sc += 1.5;
    }
    sc += (rng() - 0.5) * 2.1;
    if (sc > bestScore) {
      bestScore = sc;
      best = p;
    }
  }
  return best;
}

export function makeFantasyDraftPick(draft, poolIdOrPlayerId, pickedBy = 'human') {
  const slot = getDraftCurrentSlot(draft);
  if (!slot) throw new Error('Fantasy Draft is already complete');
  const key = String(poolIdOrPlayerId || '').trim();
  const keyClean = key.toLowerCase();
  const player = draft.pool.find(
    p => !draft.draftedPoolIds[p.poolId] && (p.poolId === key || p.player_id.toLowerCase() === keyClean)
  );
  if (!player) throw new Error(`Player not available in draft pool: ${poolIdOrPlayerId}`);
  if (!isPlayerEligibleForDraftTeam(draft, slot.teamId, player)) {
    const roster = draft.rosters[slot.teamId] || [];
    const hasG = roster.some(p => p.isGoalie);
    throw new Error(hasG ? 'This team already drafted a Goalie — pick a Skater!' : 'This team already has 3 Skaters — final pick must be a Goalie!');
  }

  draft.draftedPoolIds[player.poolId] = slot.teamId;
  if (draft.draftedIds && typeof draft.draftedIds.add === 'function') {
    draft.draftedIds.add(player.poolId);
  }
  const draftedCopy = {
    ...clone(player),
    draftRound: slot.round,
    draftPickNumber: slot.pickNumber,
    draftPickInRound: slot.pickInRound,
    draftPick: {
      round: slot.round,
      pickNumber: slot.pickNumber,
      slotInRound: slot.slotInRound,
      naturalRole: player.naturalRole
    }
  };
  draft.rosters[slot.teamId].push(draftedCopy);
  const pickRec = {
    pickIndex: slot.pickIndex,
    pickNumber: slot.pickNumber,
    round: slot.round,
    pickInRound: slot.pickInRound,
    slotInRound: slot.slotInRound,
    teamId: slot.teamId,
    poolId: player.poolId,
    player_id: player.player_id,
    name: player.name,
    origTeamId: player.origTeamId,
    origTeamShort: player.origTeamShort,
    origRole: player.origRole,
    naturalRole: player.naturalRole,
    isGoalie: player.isGoalie,
    overall: player.overall,
    pickedBy: pickedBy || (slot.isHuman ? 'human' : 'cpu')
  };
  draft.picks.push(pickRec);

  draft.currentIndex += 1;
  draft.currentPickIndex = draft.currentIndex;
  if (draft.currentIndex >= draft.slots.length) {
    draft.complete = true;
  }
  return pickRec;
}

export function stepCpuFantasyDraftPick(draft) {
  const choice = chooseCpuFantasyPick(draft);
  if (!choice) return null;
  return makeFantasyDraftPick(draft, choice.poolId, 'cpu');
}

export function autoAdvanceFantasyDraft(draft, { stopAtUserTeam = true, maxSteps = 2000 } = {}) {
  const made = [];
  const userSet = new Set(draft?.userTeamIds || []);
  let safety = 0;
  while (draft && !draft.complete && safety++ < maxSteps) {
    const slot = getDraftCurrentSlot(draft);
    if (!slot) break;
    if (stopAtUserTeam && userSet.has(slot.teamId)) break;
    const picked = stepCpuFantasyDraftPick(draft);
    if (!picked) break;
    made.push(picked);
  }
  return made;
}

/**
 * Assigns up to 4 drafted players (3 Skaters + 1 Goalie) cleanly into `[C, F, D, G]` lineup slots
 * while preserving every player's true attributes, look, 3D model, race, and voice identity.
 */
export function assignDraftedTeamLineup(draftedPlayers = []) {
  const list = clone(draftedPlayers || []);
  const goalie = list.find(p => p.isGoalie) || null;
  const skaters = list.filter(p => !p.isGoalie);

  const defSuitability = p => {
    const sk = p.skills || {};
    const chk = Number(sk.checking ?? p.overall ?? 80);
    const str = Number(sk.strength ?? p.overall ?? 80);
    const acc = Number(sk.shotAccuracy ?? p.overall ?? 80);
    return (p.origRole === 'D' ? 1000 : 0) + chk * 0.65 + str * 0.35 - acc * 0.18;
  };
  const capSuitability = p => {
    const sk = p.skills || {};
    const str = Number(sk.strength ?? p.overall ?? 80);
    const ctl = Number(sk.puckControl ?? p.overall ?? 80);
    return (p.origRole === 'C' ? 1000 : 0) + (Number(p.overall) || 80) * 0.55 + str * 0.25 + ctl * 0.20;
  };

  let defPlayer = null;
  let capPlayer = null;
  let fwdPlayer = null;

  if (skaters.length >= 3) {
    const byDef = skaters.slice().sort((a, b) => defSuitability(b) - defSuitability(a));
    defPlayer = byDef[0];
    const rem = skaters.filter(p => p !== defPlayer).sort((a, b) => capSuitability(b) - capSuitability(a));
    capPlayer = rem[0];
    fwdPlayer = rem[1];
  } else {
    for (const p of skaters) {
      if (!defPlayer && p.origRole === 'D') defPlayer = p;
      else if (!capPlayer && p.origRole === 'C') capPlayer = p;
      else if (!fwdPlayer && p.origRole === 'F') fwdPlayer = p;
    }
    for (const p of skaters) {
      if (p === defPlayer || p === capPlayer || p === fwdPlayer) continue;
      if (!capPlayer) capPlayer = p;
      else if (!fwdPlayer) fwdPlayer = p;
      else if (!defPlayer) defPlayer = p;
    }
  }

  const usedNums = new Set();
  const toSavedSpec = (p, roleCode, posName) => {
    if (!p) return null;
    let num = Number(p.num) || (roleCode === 'G' ? 30 : 10);
    while (usedNums.has(num)) {
      num = ((num + 7) % 97) + 2;
    }
    usedNums.add(num);
    const out = {
      player_id: p.player_id,
      name: p.name,
      role: roleCode,
      position: posName,
      isCaptain: roleCode === 'C',
      rating: p.overall,
      overall: p.overall,
      num,
      race: p.race || 'man',
      hand: p.hand || 'R',
      style: p.style || 'balanced'
    };
    if (p.origTeamId) out.origTeamId = p.origTeamId;
    if (p.origTeamShort) out.origTeamShort = p.origTeamShort;
    if (p.origRole) out.origRole = p.origRole;
    if (p.draftRound) out.draftRound = p.draftRound;
    if (p.draftPick && typeof p.draftPick === 'object') {
      out.draftPick = clone(p.draftPick);
    } else if (p.draftPickNumber || p.draftPick) {
      out.draftPick = {
        round: p.draftRound || 1,
        pickNumber: p.draftPickNumber || p.draftPick,
        naturalRole: p.naturalRole || p.origRole || roleCode
      };
    }
    if (p.special_ability) out.special_ability = p.special_ability;
    if (p.ability_effect) out.ability_effect = p.ability_effect;
    if (Array.isArray(p.skillDeltas)) out.skillDeltas = [...p.skillDeltas];
    if (p.look) out.look = clone(p.look);
    if (p.build) out.build = clone(p.build);
    if (p.model) out.model = p.model;
    return out;
  };

  return {
    slots: {
      C: toSavedSpec(capPlayer, 'C', 'captain'),
      F: toSavedSpec(fwdPlayer, 'F', 'forward'),
      D: toSavedSpec(defPlayer, 'D', 'defender'),
      G: toSavedSpec(goalie, 'G', 'goalie')
    },
    players: [
      toSavedSpec(capPlayer, 'C', 'captain'),
      toSavedSpec(fwdPlayer, 'F', 'forward'),
      toSavedSpec(defPlayer, 'D', 'defender'),
      toSavedSpec(goalie, 'G', 'goalie')
    ].filter(Boolean)
  };
}

export function finalizeFantasyDraftTeams(draft) {
  if (!draft || !draft.complete) throw new Error('Fantasy Draft is not complete yet');
  const out = {};
  for (const tid of draft.teamIds) {
    const base = clone(draft.baseTeams[tid]);
    const assigned = assignDraftedTeamLineup(draft.rosters[tid] || []);
    if (assigned.players.length !== 4) {
      throw new Error(`Drafted roster for ${tid} is incomplete (${assigned.players.length}/4)`);
    }
    delete base.captain;
    delete base.forward;
    delete base.defender;
    delete base.goalie;
    delete base.roster;
    base.players = assigned.players;
    out[tid] = base;
  }
  return out;
}

// ---------------------------------------------------------------------------
// Save creation & multi-season Franchise lifecycle
// ---------------------------------------------------------------------------
function inferDivisionsFromTeams(teamOrder = []) {
  const seen = new Set();
  for (const tid of teamOrder) {
    const d = getDivisionForTeam(tid);
    if (d) seen.add(d.id);
  }
  return seen.size > 0 ? normalizeEnabledDivisions(Array.from(seen)) : ['middle_earth'];
}

function backfillTeamsVisualMetadata(teamsMap) {
  if (!teamsMap || typeof teamsMap !== 'object') return;
  for (const tid of Object.keys(teamsMap)) {
    const t = teamsMap[tid];
    const bundled = MEHL_FRANCHISE_TEAMS[tid] || DEFAULT_TEAMS[tid];
    const pal = TEAM_PALETTES[tid] || null;
    if (t && typeof t === 'object' && bundled) {
      if (!t.team_id) t.team_id = tid;
      if (!t.name && bundled.name) t.name = bundled.name;
      if (!t.short && (bundled.short || (pal && pal.short))) t.short = bundled.short || pal.short;
      if (!t.coach && bundled.coach) t.coach = bundled.coach;
      if (!t.color_1 && (bundled.color_1 || (pal && pal.hex))) t.color_1 = bundled.color_1 || pal.hex;
      if (!t.logoUrl && bundled.logoUrl) t.logoUrl = bundled.logoUrl;
      if (!t.jersey && bundled.jersey) t.jersey = clone(bundled.jersey);
      if (!t.emblem && bundled.emblem) t.emblem = bundled.emblem;
      if (!t.division) {
        const d = getDivisionForTeam(tid);
        if (d) t.division = d.id;
      }
    }
  }
}

function baseSave({ kind, name, rules, userTeamIds, teams, teamOrder, divisions, seed, isFranchise = false, seasonNumber = 1 }) {
  const ts = nowIso();
  const label = name || (kind === 'season' ? 'New Franchise' : 'New Playoffs');
  const resolvedDivs = Array.isArray(divisions) && divisions.length
    ? normalizeEnabledDivisions(divisions)
    : inferDivisionsFromTeams(teamOrder);
  const validUsers = (userTeamIds || []).map(teamIdOf).filter(id => teams[id]);
  return {
    version: SAVE_VERSION,
    kind,
    isFranchise: Boolean(isFranchise),
    seasonNumber: Math.max(1, Math.floor(Number(seasonNumber) || 1)),
    franchiseName: label,
    slug: slugify(label),
    name: label,
    createdAt: ts,
    updatedAt: ts,
    seed,
    rules,
    divisions: resolvedDivs,
    userTeamIds: validUsers,
    teamOrder,
    teams,
    schedule: [],
    playerStats: {},
    franchiseHistory: [],
    careerRegularStats: {},
    careerPlayoffStats: {},
    fantasyDraft: null,
    summary: null
  };
}

export function createSeasonSave({
  name = 'New Franchise',
  teamIds = MEHL_FRANCHISE_ORDER,
  divisions = null,
  gamesPerTeam = 16,
  userTeamIds = [],
  rules = {},
  seed = Date.now(),
  teams: providedTeams = null,
  isFranchise = true,
  seasonNumber = 1,
  fantasyDraft = null
} = {}) {
  const { teams, ids } = buildTeamsMap(teamIds, providedTeams);
  const save = baseSave({
    kind: 'season',
    name,
    rules: normalizeRules(rules),
    userTeamIds,
    teams,
    teamOrder: ids,
    divisions,
    seed,
    isFranchise,
    seasonNumber
  });
  save.gamesPerTeam = Math.max(1, Math.floor(gamesPerTeam));
  save.franchiseTeams = clone(teams);
  save.franchiseTeamOrder = [...ids];
  save.franchiseUserTeamIds = [...save.userTeamIds];
  if (fantasyDraft) {
    save.fantasyDraft = clone(fantasyDraft);
  }
  save.schedule = generateSchedule(ids, save.gamesPerTeam, seed);
  seedPlayerStats(save);
  save.summary = summarizeSave(save);
  return save;
}

/**
 * Upgrades/backfills any existing save from earlier updates so saved seasons, franchises & playoffs
 * continue seamlessly across code/roster/UI updates without losing schedule, rosters or stats.
 */
export function migrateSave(save) {
  if (!save || typeof save !== 'object') throw new Error('Save is not an object');
  save.version = SAVE_VERSION;
  if (!save.teams || typeof save.teams !== 'object') save.teams = {};
  if (!Array.isArray(save.teamOrder) || save.teamOrder.length === 0) {
    save.teamOrder = Object.keys(save.teams);
  }
  if (!Array.isArray(save.userTeamIds)) save.userTeamIds = [];
  save.userTeamIds = save.userTeamIds.map(teamIdOf).filter(id => Boolean(save.teams[id]));
  save.rules = normalizeRules(save.rules || {}, { forceOvertime: save.kind === 'playoffs' });
  if (!Array.isArray(save.divisions) || save.divisions.length === 0) {
    save.divisions = inferDivisionsFromTeams(save.teamOrder);
  } else {
    save.divisions = normalizeEnabledDivisions(save.divisions);
  }
  // Backfill newly added visual/division metadata on known franchise teams without touching saved rosters
  backfillTeamsVisualMetadata(save.teams);

  // Backfill multi-season Franchise fields non-destructively on all legacy & current saves
  if (save.isFranchise === undefined) {
    save.isFranchise = save.kind === 'season' || Boolean(save.sourceSeasonSlug) || Boolean(save.franchiseTeams);
  }
  save.seasonNumber = Math.max(1, Math.floor(Number(save.seasonNumber) || 1));
  if (!save.franchiseName) {
    save.franchiseName = String(save.name || 'Franchise').replace(/\s+Playoffs$/i, '').trim() || 'Franchise';
  }
  if (save.kind === 'season') {
    if (!save.franchiseTeams || typeof save.franchiseTeams !== 'object' || Object.keys(save.franchiseTeams).length === 0) {
      save.franchiseTeams = clone(save.teams);
    }
    if (!Array.isArray(save.franchiseTeamOrder) || save.franchiseTeamOrder.length === 0) {
      save.franchiseTeamOrder = [...save.teamOrder];
    }
    if (!Array.isArray(save.franchiseUserTeamIds)) {
      save.franchiseUserTeamIds = [...save.userTeamIds];
    }
  } else if (save.franchiseTeams && typeof save.franchiseTeams === 'object') {
    backfillTeamsVisualMetadata(save.franchiseTeams);
  }
  if (!Array.isArray(save.franchiseHistory)) save.franchiseHistory = [];
  if (!save.careerRegularStats || typeof save.careerRegularStats !== 'object') save.careerRegularStats = {};
  if (!save.careerPlayoffStats || typeof save.careerPlayoffStats !== 'object') save.careerPlayoffStats = {};

  if (!save.playerStats || typeof save.playerStats !== 'object') save.playerStats = {};
  seedPlayerStats(save);
  if (!Array.isArray(save.schedule)) save.schedule = [];
  save.summary = summarizeSave(save);
  return save;
}

function seedPlayerStats(save) {
  for (const teamId of save.teamOrder) {
    const spec = save.teams[teamId];
    const players = spec.players || spec.roster || [spec.captain, spec.forward, spec.defender, spec.goalie].filter(Boolean);
    (players || []).slice(0, 4).forEach(p => {
      const pName = String(p.name || p.player_name || p.player_id || '').trim();
      const pid = String(p.player_id || p.id || pName).toLowerCase().replace(/[^a-z0-9_]+/g, '');
      if (!pid || save.playerStats[pid]) return;
      const pos = String(p.role || p.position || '').toLowerCase();
      const role = pos === 'g' || pos.startsWith('goal') ? 'G'
        : (pos === 'c' || pos.startsWith('cap') ? 'C' : (pos === 'd' || pos.startsWith('def') ? 'D' : 'F'));
      save.playerStats[pid] = emptyPlayerStats(pid, pName, teamId, role);
    });
  }
}

function emptyPlayerStats(player_id, name, teamId, role) {
  return {
    player_id, name, teamId, role,
    gp: 0, g: 0, a: 0, pts: 0, sog: 0, pim: 0, hits: 0, takeaways: 0, gwg: 0,
    gpG: 0, sa: 0, sv: 0, ga: 0, w: 0, l: 0, otl: 0, so: 0
  };
}

const ROUND_NAMES_FROM_END = ['Final', 'Semifinals', 'Quarterfinals', 'Round of 16', 'Round of 32', 'Round of 64'];

function bracketOrder(size) {
  let order = [1, 2];
  while (order.length < size) {
    const n = order.length * 2;
    order = order.flatMap(s => [s, n + 1 - s]);
  }
  return order;
}

export function getPlayoffBracketPairs(teamCount) {
  const n = Math.max(2, Math.floor(Number(teamCount) || 2));
  let size = 2;
  while (size < n) size *= 2;
  const numRounds = Math.log2(size);
  const roundName = ROUND_NAMES_FROM_END[numRounds - 1] || 'Round 1';
  const order = bracketOrder(size);
  const pairs = [];
  for (let k = 0; k < size / 2; k++) {
    const sA = order[2 * k];
    const sB = order[2 * k + 1];
    const highSeedNum = Math.min(sA, sB);
    const lowSeedNum = Math.max(sA, sB);
    pairs.push({
      slot: k + 1,
      roundName,
      bracketSize: size,
      highSeedNum,
      lowSeedNum: lowSeedNum <= n ? lowSeedNum : null,
      isBye: lowSeedNum > n
    });
  }
  return pairs;
}

const HOME_PATTERNS = {
  1: ['H'],
  3: ['H', 'L', 'H'],
  5: ['H', 'H', 'L', 'L', 'H'],
  7: ['H', 'H', 'L', 'L', 'H', 'L', 'H']
};

export function createPlayoffSave({
  name = 'New Playoffs',
  teamIds,
  divisions = null,
  seriesLength = 7,
  userTeamIds = [],
  rules = {},
  sourceSeasonSlug = null,
  teams: providedTeams = null,
  seed = Date.now()
} = {}) {
  if (!Array.isArray(teamIds) || teamIds.length < 2) throw new Error('Playoffs need at least 2 teams');
  const len = [1, 3, 5, 7].includes(Number(seriesLength)) ? Number(seriesLength) : 7;
  const { teams, ids } = buildTeamsMap(teamIds, providedTeams);
  const save = baseSave({ kind: 'playoffs', name, rules: normalizeRules(rules, { forceOvertime: true }), userTeamIds, teams, teamOrder: ids, divisions, seed });
  save.sourceSeasonSlug = sourceSeasonSlug || null;

  let size = 2;
  while (size < ids.length) size *= 2;
  const numRounds = Math.log2(size);
  const rounds = [];
  for (let r = 0; r < numRounds; r++) {
    const seriesCount = size / Math.pow(2, r + 1);
    const nameIdx = numRounds - 1 - r;
    rounds.push({
      name: ROUND_NAMES_FROM_END[nameIdx] || `Round ${r + 1}`,
      series: Array.from({ length: seriesCount }, (_, k) => ({
        id: `r${r + 1}s${k + 1}`,
        round: r,
        slot: k,
        highSeed: null,
        lowSeed: null,
        highSeedNum: null,
        lowSeedNum: null,
        wins: {},
        gameIds: [],
        winner: null,
        status: 'pending'
      }))
    });
  }
  save.playoffs = {
    seriesLength: len,
    winsNeeded: Math.ceil(len / 2),
    bracketSize: size,
    rounds,
    champion: null
  };
  seedPlayerStats(save);

  // Fill round 1 from bracket order; seeds beyond team count are byes.
  const order = bracketOrder(size);
  for (let k = 0; k < size / 2; k++) {
    const sA = order[2 * k], sB = order[2 * k + 1];
    const s = rounds[0].series[k];
    const hiNum = Math.min(sA, sB), loNum = Math.max(sA, sB);
    s.highSeedNum = hiNum;
    s.highSeed = ids[hiNum - 1] || null;
    if (loNum <= ids.length) {
      s.lowSeedNum = loNum;
      s.lowSeed = ids[loNum - 1];
    }
  }
  for (const s of rounds[0].series) {
    if (!s.lowSeed) {
      s.status = 'bye';
      s.winner = s.highSeed;
      advanceWinner(save, s);
    } else {
      s.wins = { [s.highSeed]: 0, [s.lowSeed]: 0 };
      s.status = 'active';
      createNextSeriesGame(save, s);
    }
  }
  save.summary = summarizeSave(save);
  return save;
}

const STAT_SUM_FIELDS = [
  'gp', 'g', 'a', 'pts', 'sog', 'pim', 'hits', 'takeaways', 'gwg',
  'gpG', 'sa', 'sv', 'ga', 'w', 'l', 'otl', 'so'
];

export function mergePlayerStatsInto(destMap = {}, srcMap = {}) {
  if (!srcMap || typeof srcMap !== 'object') return destMap;
  for (const [pid, src] of Object.entries(srcMap)) {
    if (!src || typeof src !== 'object') continue;
    const key = String(src.player_id || pid).toLowerCase();
    if (!destMap[key]) {
      destMap[key] = emptyPlayerStats(
        src.player_id || key,
        src.name || key,
        src.teamId || '',
        src.role || 'F'
      );
    }
    const dst = destMap[key];
    if (src.name) dst.name = src.name;
    if (src.teamId) dst.teamId = src.teamId;
    if (src.role) dst.role = src.role;
    for (const f of STAT_SUM_FIELDS) {
      dst[f] = (Number(dst[f]) || 0) + (Number(src[f]) || 0);
    }
  }
  return destMap;
}

function summarizeLeaderEntry(row, statLine) {
  if (!row) return null;
  return {
    player_id: row.player_id,
    name: row.name,
    teamId: row.teamId,
    teamShort: row.teamShort,
    role: row.role,
    value: row.value,
    displayValue: row.displayValue,
    statLine
  };
}

function captureRegularSeasonSummary(seasonSave, precomputedStandings = null) {
  const standings = precomputedStandings || computeStandings(seasonSave);
  const top = standings[0] || null;
  const ptsL = getLeaders(seasonSave, 'pts', 1)[0] || null;
  const goalsL = getLeaders(seasonSave, 'g', 1)[0] || null;
  const goalieL = getLeaders(seasonSave, 'svpct', 1, { minGP: 2 })[0] ||
    getLeaders(seasonSave, 'svpct', 1, { minGP: 1 })[0] || null;
  const trackedUsers = Array.isArray(seasonSave.franchiseUserTeamIds) && seasonSave.franchiseUserTeamIds.length
    ? seasonSave.franchiseUserTeamIds
    : (seasonSave.userTeamIds || []);
  const userFinishes = trackedUsers.map(uid => {
    const r = standings.find(s => s.teamId === uid);
    return r ? {
      teamId: uid,
      short: r.short,
      name: r.name,
      rank: r.rank,
      record: `${r.w}-${r.l}-${r.otl}`,
      pts: r.pts,
      ptsPctStr: r.ptsPctStr,
      winPctStr: r.winPctStr
    } : null;
  }).filter(Boolean);

  return {
    seasonNumber: seasonSave.seasonNumber || 1,
    regWinnerTeamId: top ? top.teamId : null,
    regWinnerName: top ? top.name : null,
    regWinnerShort: top ? top.short : null,
    regWinnerRecord: top ? `${top.w}-${top.l}-${top.otl} (${top.ptsPctStr})` : null,
    ptsLeader: ptsL ? summarizeLeaderEntry(ptsL, `${ptsL.g}G ${ptsL.a}A (${ptsL.pts} PTS)`) : null,
    goalsLeader: goalsL ? summarizeLeaderEntry(goalsL, `${goalsL.g}G in ${goalsL.gp} GP`) : null,
    goalieLeader: goalieL ? summarizeLeaderEntry(goalieL, `${goalieL.svpctStr} SV% • ${goalieL.gaaStr} GAA`) : null,
    userFinishes,
    standings: clone(standings)
  };
}

export function buildRegularSeasonArchive(seasonSave, {
  archiveSource = 'direct_transition',
  matchedSaveSlug = null,
  matchedSaveName = null,
  precomputedStandings = null
} = {}) {
  if (!seasonSave || typeof seasonSave !== 'object') return null;
  const standings = precomputedStandings || computeStandings(seasonSave);
  return {
    seasonNumber: Math.max(1, Math.floor(Number(seasonSave.seasonNumber) || 1)),
    archiveSource,
    capturedAt: nowIso(),
    sourceSlug: matchedSaveSlug || seasonSave.slug || null,
    sourceName: matchedSaveName || seasonSave.name || null,
    seed: seasonSave.seed ?? null,
    gamesPerTeam: seasonSave.gamesPerTeam || 16,
    totalGames: Array.isArray(seasonSave.schedule) ? seasonSave.schedule.length : 0,
    completedGames: Array.isArray(seasonSave.schedule)
      ? seasonSave.schedule.filter(g => g && g.status === 'final').length
      : 0,
    standings: clone(standings),
    playerStats: clone(seasonSave.playerStats || {}),
    schedule: clone(seasonSave.schedule || [])
  };
}

/**
 * Reconstructs team regular-season standings (GP, W, L, OTL, T, PTS, P%, Win%, GF, GA, DIFF)
 * from a regular-season playerStats map (e.g. `playoffSave.careerRegularStats` in Season 1).
 */
export function reconstructStandingsFromPlayerStats(save, playerStatsMap = null) {
  const statsMap = playerStatsMap || (save && save.careerRegularStats) || {};
  const fullTeams = (save?.franchiseTeams && Object.keys(save.franchiseTeams).length)
    ? save.franchiseTeams
    : (save?.teams || {});
  const teamIds = (Array.isArray(save?.franchiseTeamOrder) && save.franchiseTeamOrder.length)
    ? [...save.franchiseTeamOrder]
    : Object.keys(fullTeams);
  for (const st of Object.values(statsMap)) {
    if (st && st.teamId && !teamIds.includes(st.teamId)) teamIds.push(st.teamId);
  }
  if (!teamIds.length) return [];

  const rows = {};
  for (const id of teamIds) {
    rows[id] = {
      teamId: id,
      name: teamLabel(save, id, 'name'),
      short: teamLabel(save, id, 'short'),
      gp: 0,
      w: 0,
      l: 0,
      otl: 0,
      t: 0,
      pts: 0,
      gf: 0,
      ga: 0,
      diff: 0,
      _maxSkaterGp: 0
    };
  }
  for (const st of Object.values(statsMap)) {
    if (!st || !st.teamId || !rows[st.teamId]) continue;
    const row = rows[st.teamId];
    row.gf += Number(st.g) || 0;
    if (st.role === 'G') {
      row.gp += Number(st.gpG) || 0;
      row.w += Number(st.w) || 0;
      row.l += Number(st.l) || 0;
      row.otl += Number(st.otl) || 0;
      row.ga += Number(st.ga) || 0;
    } else {
      row._maxSkaterGp = Math.max(row._maxSkaterGp, Number(st.gp) || 0);
    }
  }

  const out = Object.values(rows).map(row => {
    const gp = row.gp > 0 ? row.gp : row._maxSkaterGp;
    const t = Math.max(0, gp - row.w - row.l - row.otl);
    const pts = row.w * 2 + row.otl + t;
    const diff = row.gf - row.ga;
    const rawPct = gp > 0 ? pts / (gp * 2) : 0;
    const ptsPct = gp > 0 ? Number(rawPct.toFixed(4)) : 0;
    const ptsPctStr = gp > 0 ? formatPct3(rawPct) : '—';
    const rawWinPct = gp > 0 ? row.w / gp : 0;
    const winPct = gp > 0 ? Number(rawWinPct.toFixed(4)) : 0;
    const winPctStr = gp > 0 ? formatPct3(rawWinPct) : '—';
    const { _maxSkaterGp, ...clean } = row;
    return {
      ...clean,
      gp,
      t,
      pts,
      diff,
      ptsPct,
      ptsPctStr,
      winPct,
      winPctStr,
      streak: '—',
      last10: '—',
      home: '—',
      away: '—'
    };
  });
  return sortStandingsRows(out);
}

export function extractPlayoffBracketSeeds(playoffSave) {
  const round1 = playoffSave?.playoffs?.rounds?.[0]?.series;
  if (!Array.isArray(round1)) return [];
  const seeds = [];
  for (const s of round1) {
    if (s.highSeed && Number.isFinite(s.highSeedNum)) {
      seeds.push({
        seed: s.highSeedNum,
        teamId: s.highSeed,
        short: teamLabel(playoffSave, s.highSeed, 'short'),
        name: teamLabel(playoffSave, s.highSeed, 'name'),
        seriesId: s.id
      });
    }
    if (s.lowSeed && Number.isFinite(s.lowSeedNum)) {
      seeds.push({
        seed: s.lowSeedNum,
        teamId: s.lowSeed,
        short: teamLabel(playoffSave, s.lowSeed, 'short'),
        name: teamLabel(playoffSave, s.lowSeed, 'name'),
        seriesId: s.id
      });
    }
  }
  seeds.sort((a, b) => a.seed - b.seed);
  return seeds;
}

function findMatchingPrePlayoffSeasonSave(playoffSave, candidateSaves = []) {
  if (!playoffSave || playoffSave.kind !== 'playoffs' || !Array.isArray(candidateSaves)) return null;
  const sNum = Math.max(1, Math.floor(Number(playoffSave.seasonNumber) || 1));
  const seasonCandidates = candidateSaves.filter(c =>
    c &&
    c.kind === 'season' &&
    Math.max(1, Math.floor(Number(c.seasonNumber) || 1)) === sNum &&
    Array.isArray(c.schedule) &&
    c.schedule.length > 0
  );
  if (!seasonCandidates.length) return null;

  // 1. Exact seed-hash match: seasonToPlayoffs derives po.seed = hashSeed(`${season.seed}-playoffs-s${sNum}`)
  if (playoffSave.seed != null) {
    const exactSeedMatches = seasonCandidates.filter(c =>
      c.seed != null && hashSeed(`${c.seed}-playoffs-s${sNum}`) === playoffSave.seed
    );
    if (exactSeedMatches.length) {
      exactSeedMatches.sort((a, b) =>
        (b.schedule.filter(g => g.status === 'final').length - a.schedule.filter(g => g.status === 'final').length)
      );
      return exactSeedMatches[0];
    }
  }

  // 2. Direct slug lineage (sourceSeasonSlug or duplicatedFrom)
  const slugMatch = seasonCandidates.find(c =>
    (playoffSave.sourceSeasonSlug && c.slug === playoffSave.sourceSeasonSlug) ||
    (playoffSave.duplicatedFrom && c.slug === playoffSave.duplicatedFrom) ||
    (c.duplicatedFrom && c.duplicatedFrom === playoffSave.slug)
  );
  if (slugMatch) return slugMatch;

  // 3. Same base Franchise name (ignoring " (copy)" / " Playoffs" suffixes)
  const normBase = str => String(str || '')
    .replace(/\s*\(copy(?:\s*\d+)?\)\s*$/i, '')
    .replace(/\s+Playoffs$/i, '')
    .trim()
    .toLowerCase();
  const targetBase = normBase(playoffSave.franchiseName || playoffSave.name);
  if (targetBase) {
    const nameMatches = seasonCandidates.filter(c => normBase(c.franchiseName || c.name) === targetBase);
    if (nameMatches.length) {
      nameMatches.sort((a, b) =>
        (b.schedule.filter(g => g.status === 'final').length - a.schedule.filter(g => g.status === 'final').length)
      );
      return nameMatches[0];
    }
  }
  return null;
}

/**
 * Resolves the pre-playoff regular-season archive for a Playoff save:
 * 1) Uses `playoffSave.regularSeasonArchive` if captured directly at transition time.
 * 2) Otherwise matches any sibling pre-playoff Season backup save in `candidateSaves`.
 * 3) Otherwise reconstructs Season N team standings & player stats from `careerRegularStats`
 *    (minus `priorCareerRegularStats` when available, or directly in Season 1).
 */
export function resolveRegularSeasonArchive(playoffSave, candidateSaves = []) {
  if (!playoffSave || playoffSave.kind !== 'playoffs') return null;
  if (playoffSave.regularSeasonArchive && Array.isArray(playoffSave.regularSeasonArchive.standings) && playoffSave.regularSeasonArchive.standings.length) {
    return playoffSave.regularSeasonArchive;
  }

  const matchedSeason = findMatchingPrePlayoffSeasonSave(playoffSave, candidateSaves);
  if (matchedSeason) {
    return buildRegularSeasonArchive(matchedSeason, {
      archiveSource: 'matched_backup_season_save',
      matchedSaveSlug: matchedSeason.slug,
      matchedSaveName: matchedSeason.name
    });
  }

  const sNum = Math.max(1, Math.floor(Number(playoffSave.seasonNumber) || 1));
  const hasCareerReg = playoffSave.careerRegularStats && Object.keys(playoffSave.careerRegularStats).length > 0;
  if (hasCareerReg && (sNum === 1 || playoffSave.priorCareerRegularStats)) {
    let seasonStatsMap = clone(playoffSave.careerRegularStats);
    if (sNum > 1 && playoffSave.priorCareerRegularStats) {
      for (const [pid, cur] of Object.entries(seasonStatsMap)) {
        const prev = playoffSave.priorCareerRegularStats[pid];
        if (!prev) continue;
        for (const f of STAT_SUM_FIELDS) {
          cur[f] = Math.max(0, (Number(cur[f]) || 0) - (Number(prev[f]) || 0));
        }
      }
    }
    const standings = reconstructStandingsFromPlayerStats(playoffSave, seasonStatsMap);
    const totalGp = standings.reduce((sum, r) => sum + (r.gp || 0), 0);
    return {
      seasonNumber: sNum,
      archiveSource: 'reconstructed_from_career_regular_stats',
      capturedAt: nowIso(),
      sourceSlug: playoffSave.sourceSeasonSlug || playoffSave.slug || null,
      sourceName: playoffSave.franchiseName || playoffSave.name || null,
      seed: playoffSave.prePlayoffSeed ?? null,
      gamesPerTeam: playoffSave.gamesPerTeam || 16,
      totalGames: Math.round(totalGp / 2),
      completedGames: Math.round(totalGp / 2),
      standings,
      playerStats: seasonStatsMap,
      schedule: null
    };
  }

  if (playoffSave.currentRegSummary && Array.isArray(playoffSave.currentRegSummary.standings)) {
    return {
      seasonNumber: sNum,
      archiveSource: 'current_reg_summary',
      capturedAt: nowIso(),
      sourceSlug: playoffSave.sourceSeasonSlug || playoffSave.slug || null,
      sourceName: playoffSave.franchiseName || playoffSave.name || null,
      seed: playoffSave.prePlayoffSeed ?? null,
      gamesPerTeam: playoffSave.gamesPerTeam || 16,
      totalGames: null,
      completedGames: null,
      standings: clone(playoffSave.currentRegSummary.standings),
      playerStats: null,
      schedule: null
    };
  }
  return null;
}

/**
 * Produces a JSON-ready export clone of a save with full pre-playoff regular-season
 * standings, player stats, schedule (when available), and seeding diagnostics attached.
 */
export function prepareSaveForExport(saveObj, candidateSaves = []) {
  if (!saveObj || typeof saveObj !== 'object') throw new Error('Invalid save object');
  const exported = clone(saveObj);
  exported.exportedAt = nowIso();

  if (exported.kind === 'season') {
    exported.currentStandingsSnapshot = computeStandings(exported);
    return exported;
  }

  const archive = resolveRegularSeasonArchive(exported, candidateSaves);
  if (archive) {
    exported.regularSeasonArchive = archive;
  }
  const sNum = Math.max(1, Math.floor(Number(exported.seasonNumber) || 1));
  const hasCareerReg = exported.careerRegularStats && Object.keys(exported.careerRegularStats).length > 0;
  const reconstructedStandings = (hasCareerReg && (sNum === 1 || exported.priorCareerRegularStats))
    ? reconstructStandingsFromPlayerStats(
        exported,
        archive && archive.archiveSource === 'reconstructed_from_career_regular_stats'
          ? archive.playerStats
          : exported.careerRegularStats
      )
    : null;
  const matchedSeason = findMatchingPrePlayoffSeasonSave(exported, candidateSaves);

  exported.exportDiagnostics = {
    exportedAt: exported.exportedAt,
    seasonNumber: sNum,
    isFranchise: Boolean(exported.isFranchise),
    archiveSource: archive ? archive.archiveSource : 'none',
    matchedBackupSeasonSlug: matchedSeason ? matchedSeason.slug : null,
    matchedBackupSeasonName: matchedSeason ? matchedSeason.name : null,
    playoffBracketSeeds: extractPlayoffBracketSeeds(exported),
    regularSeasonStandings: archive ? archive.standings : null,
    reconstructedStandingsFromCareerStats: (sNum === 1 && reconstructedStandings) ? reconstructedStandings : null
  };
  return exported;
}

export function seasonToPlayoffs(seasonSave, {
  teamsCount,
  seededTeamIds = null,
  seriesLength = 7,
  name,
  userTeamIds,
  rules
} = {}) {
  const standings = computeStandings(seasonSave);
  let seeded;
  if (Array.isArray(seededTeamIds) && seededTeamIds.length >= 2) {
    const valid = [];
    const seen = new Set();
    for (const raw of seededTeamIds) {
      const id = teamIdOf(raw);
      if (id && seasonSave.teams[id] && !seen.has(id)) {
        seen.add(id);
        valid.push(id);
      }
    }
    seeded = valid.length >= 2 ? valid : null;
  }
  if (!seeded) {
    const n = Math.max(2, Math.min(standings.length, Math.floor(teamsCount || Math.min(8, standings.length))));
    seeded = standings.slice(0, n).map(s => s.teamId);
  }
  const teams = {};
  for (const id of seeded) teams[id] = seasonSave.teams[id];
  const allFranchiseUsers = (
    userTeamIds ||
    (Array.isArray(seasonSave.franchiseUserTeamIds) && seasonSave.franchiseUserTeamIds.length
      ? seasonSave.franchiseUserTeamIds
      : seasonSave.userTeamIds) ||
    []
  ).map(teamIdOf).filter(Boolean);

  const po = createPlayoffSave({
    name: name || `${seasonSave.name} Playoffs`,
    teamIds: seeded,
    divisions: seasonSave.divisions || null,
    seriesLength,
    userTeamIds: allFranchiseUsers.filter(id => Boolean(teams[id])),
    rules: rules || seasonSave.rules,
    sourceSeasonSlug: seasonSave.slug,
    teams,
    seed: hashSeed(`${seasonSave.seed}-playoffs-s${seasonSave.seasonNumber || 1}`)
  });
  po.isFranchise = seasonSave.isFranchise !== false;
  po.seasonNumber = Math.max(1, Math.floor(Number(seasonSave.seasonNumber) || 1));
  po.franchiseName = seasonSave.franchiseName || seasonSave.name;
  po.gamesPerTeam = seasonSave.gamesPerTeam || 16;
  po.prePlayoffSeed = seasonSave.seed ?? null;
  if (seasonSave.duplicatedFrom) po.duplicatedFrom = seasonSave.duplicatedFrom;
  po.franchiseTeams = clone(
    seasonSave.franchiseTeams && Object.keys(seasonSave.franchiseTeams).length
      ? seasonSave.franchiseTeams
      : seasonSave.teams
  );
  po.franchiseTeamOrder = Array.isArray(seasonSave.franchiseTeamOrder) && seasonSave.franchiseTeamOrder.length
    ? [...seasonSave.franchiseTeamOrder]
    : [...seasonSave.teamOrder];
  po.franchiseUserTeamIds = [...allFranchiseUsers];
  po.franchiseHistory = clone(seasonSave.franchiseHistory || []);
  po.priorCareerRegularStats = clone(seasonSave.careerRegularStats || {});
  po.careerRegularStats = mergePlayerStatsInto(
    clone(seasonSave.careerRegularStats || {}),
    seasonSave.playerStats || {}
  );
  po.careerPlayoffStats = clone(seasonSave.careerPlayoffStats || {});
  po.currentRegSummary = captureRegularSeasonSummary(seasonSave, standings);
  po.regularSeasonArchive = buildRegularSeasonArchive(seasonSave, {
    archiveSource: 'direct_transition',
    precomputedStandings: standings
  });
  po.fantasyDraft = clone(seasonSave.fantasyDraft || null);

  const missed = allFranchiseUsers.filter(id => !teams[id]);
  if (missed.length) po.missedPlayoffUserTeamIds = missed;
  po.summary = summarizeSave(po);
  return po;
}

/**
 * Transitions a completed regular-season Franchise save in place into its Season N Playoffs,
 * keeping the same save slot/slug, full league rosters (including non-playoff teams & Fantasy Draft),
 * regular-season standings/stats archive, and career stats intact.
 */
export function advanceFranchiseToPlayoffs(save, {
  teamsCount,
  seededTeamIds = null,
  seriesLength = 7
} = {}) {
  if (!save || save.kind !== 'season') throw new Error('Expected a regular-season Franchise save');
  if (!isComplete(save)) throw new Error('Finish the regular season before starting the Playoffs');

  const keepSlug = save.slug;
  const keepName = save.franchiseName || save.name;
  const keepCreatedAt = save.createdAt;
  const keepRestoredFlag = save._restoredBucklandRohan10;
  const keepDuplicatedFrom = save.duplicatedFrom || null;

  const po = seasonToPlayoffs(save, {
    teamsCount,
    seededTeamIds,
    seriesLength,
    name: keepName,
    userTeamIds: save.franchiseUserTeamIds || save.userTeamIds
  });

  for (const k of Object.keys(save)) delete save[k];
  Object.assign(save, po);
  save.isFranchise = true;
  save.slug = keepSlug;
  save.name = keepName;
  save.franchiseName = keepName;
  save.createdAt = keepCreatedAt;
  save.updatedAt = nowIso();
  if (keepDuplicatedFrom) save.duplicatedFrom = keepDuplicatedFrom;
  save._restoredBucklandRohan10 = keepRestoredFlag ?? true;
  save.summary = summarizeSave(save);
  return save;
}

/**
 * Archives a completed Playoff championship into `save.franchiseHistory`, merges Playoff stats
 * into `save.careerPlayoffStats`, restores all active Franchise teams/rosters, and generates
 * the Season N+1 regular-season schedule in place.
 */
export function advanceFranchiseToNextSeason(save, {
  gamesPerTeam,
  recoveredTeams = null
} = {}) {
  if (!save || save.kind !== 'playoffs') throw new Error('Expected a completed Playoff save');
  if (!isComplete(save)) throw new Error('Crown a Playoff Champion before advancing to the next season');

  const prevSeasonNum = Math.max(1, Math.floor(Number(save.seasonNumber) || 1));
  save.careerPlayoffStats = mergePlayerStatsInto(
    clone(save.careerPlayoffStats || {}),
    save.playerStats || {}
  );
  if (!save.careerRegularStats || typeof save.careerRegularStats !== 'object') {
    save.careerRegularStats = {};
  }

  const po = save.playoffs || null;
  const championTeamId = po?.champion || null;
  let runnerUpTeamId = null;
  let finalSeriesScore = null;
  if (po && Array.isArray(po.rounds) && po.rounds.length > 0) {
    const finalRound = po.rounds[po.rounds.length - 1];
    const finalSeries = finalRound?.series?.[0] || null;
    if (finalSeries && finalSeries.highSeed && finalSeries.lowSeed) {
      runnerUpTeamId = finalSeries.winner === finalSeries.highSeed ? finalSeries.lowSeed : finalSeries.highSeed;
      const wA = finalSeries.wins?.[finalSeries.winner] || 0;
      const wB = runnerUpTeamId ? (finalSeries.wins?.[runnerUpTeamId] || 0) : 0;
      finalSeriesScore = `${wA}-${wB}`;
    }
  }
  const mvpRow = getLeaders(save, 'pts', 1)[0] ||
    getLeaders(save, 'svpct', 1, { minGP: 1 })[0] || null;
  const regSum = save.currentRegSummary || null;
  const regArchive = resolveRegularSeasonArchive(save, []);

  if (!Array.isArray(save.franchiseHistory)) save.franchiseHistory = [];
  save.franchiseHistory.push({
    seasonNumber: prevSeasonNum,
    completedAt: nowIso(),
    championTeamId,
    championName: championTeamId ? teamLabel(save, championTeamId, 'name') : null,
    championShort: championTeamId ? teamLabel(save, championTeamId, 'short') : null,
    runnerUpTeamId,
    runnerUpName: runnerUpTeamId ? teamLabel(save, runnerUpTeamId, 'name') : null,
    runnerUpShort: runnerUpTeamId ? teamLabel(save, runnerUpTeamId, 'short') : null,
    finalSeriesScore,
    regWinnerTeamId: regSum?.regWinnerTeamId || null,
    regWinnerName: regSum?.regWinnerName || null,
    regWinnerShort: regSum?.regWinnerShort || null,
    regWinnerRecord: regSum?.regWinnerRecord || null,
    ptsLeader: regSum?.ptsLeader || null,
    goalsLeader: regSum?.goalsLeader || null,
    goalieLeader: regSum?.goalieLeader || null,
    playoffMvp: mvpRow ? {
      player_id: mvpRow.player_id,
      name: mvpRow.name,
      teamId: mvpRow.teamId,
      teamShort: mvpRow.teamShort,
      role: mvpRow.role,
      statLine: mvpRow.role === 'G'
        ? `${mvpRow.w || 0}W • ${mvpRow.svpctStr} SV%`
        : `${mvpRow.g}G ${mvpRow.a}A (${mvpRow.pts} PTS)`
    } : null,
    userFinishes: regSum?.userFinishes || [],
    regStandings: regArchive?.standings ? clone(regArchive.standings) : (regSum?.standings ? clone(regSum.standings) : null)
  });

  // Resolve full league teams & order (preserving Fantasy Drafted or saved rosters)
  let nextTeams = null;
  let nextOrder = null;
  if (save.franchiseTeams && typeof save.franchiseTeams === 'object' && Object.keys(save.franchiseTeams).length >= 2) {
    nextTeams = clone(save.franchiseTeams);
    // Keep any roster metadata updates from playoff teams
    for (const [tid, spec] of Object.entries(save.teams || {})) {
      if (spec && nextTeams[tid]) nextTeams[tid] = clone(spec);
    }
    nextOrder = Array.isArray(save.franchiseTeamOrder) && save.franchiseTeamOrder.length >= 2
      ? save.franchiseTeamOrder.filter(id => Boolean(nextTeams[id]))
      : Object.keys(nextTeams);
  } else if (recoveredTeams && typeof recoveredTeams === 'object' && Object.keys(recoveredTeams).length >= 2) {
    nextTeams = clone(recoveredTeams);
    for (const [tid, spec] of Object.entries(save.teams || {})) {
      if (spec) nextTeams[tid] = clone(spec);
    }
    nextOrder = Object.keys(nextTeams);
  } else {
    const divIds = getTeamIdsForDivisions(save.divisions || ['middle_earth']);
    const mergedIds = Array.from(new Set([...(divIds || []), ...Object.keys(save.teams || {})]));
    const built = buildTeamsMap(mergedIds, save.teams || null);
    nextTeams = built.teams;
    nextOrder = built.ids;
  }
  for (const tid of Object.keys(nextTeams)) {
    if (!nextOrder.includes(tid)) nextOrder.push(tid);
  }

  const rawUsers = Array.isArray(save.franchiseUserTeamIds) && save.franchiseUserTeamIds.length
    ? save.franchiseUserTeamIds
    : [...(save.userTeamIds || []), ...(save.missedPlayoffUserTeamIds || [])];
  const nextUsers = Array.from(new Set(rawUsers.map(teamIdOf).filter(id => Boolean(nextTeams[id]))));

  const nextSeasonNum = prevSeasonNum + 1;
  const cleanName = save.franchiseName || String(save.name || 'Franchise').replace(/\s+Playoffs$/i, '').trim() || 'Franchise';
  const nextGpt = Math.max(1, Math.floor(Number(gamesPerTeam || save.gamesPerTeam || 16)));
  const nextSeed = hashSeed(`${save.seed}-season-${nextSeasonNum}`);

  save.isFranchise = true;
  save.kind = 'season';
  save.seasonNumber = nextSeasonNum;
  save.name = cleanName;
  save.franchiseName = cleanName;
  save.gamesPerTeam = nextGpt;
  save.seed = nextSeed;
  save.rules = normalizeRules(save.rules || {});
  save.teams = clone(nextTeams);
  save.teamOrder = [...nextOrder];
  save.franchiseTeams = clone(nextTeams);
  save.franchiseTeamOrder = [...nextOrder];
  save.userTeamIds = [...nextUsers];
  save.franchiseUserTeamIds = [...nextUsers];
  save.playoffs = null;
  save.currentRegSummary = null;
  save.regularSeasonArchive = null;
  save.priorCareerRegularStats = null;
  save.prePlayoffSeed = null;
  save.missedPlayoffUserTeamIds = [];
  save.sourceSeasonSlug = null;
  save.schedule = generateSchedule(nextOrder, nextGpt, nextSeed);
  save.playerStats = {};
  seedPlayerStats(save);
  save._restoredBucklandRohan10 = true;
  save.updatedAt = nowIso();
  save.summary = summarizeSave(save);
  return save;
}

// ---------------------------------------------------------------------------
// Playoff bracket progression
// ---------------------------------------------------------------------------
export function getSeries(save, seriesId) {
  if (!save.playoffs) return null;
  for (const round of save.playoffs.rounds) {
    for (const s of round.series) if (s.id === seriesId) return s;
  }
  return null;
}

function maxScheduledDay(save) {
  return save.schedule.reduce((m, g) => Math.max(m, g.day || 0), 0);
}

function createNextSeriesGame(save, series) {
  const gameNum = series.gameIds.length + 1;
  const pattern = HOME_PATTERNS[save.playoffs.seriesLength] || HOME_PATTERNS[7];
  // Extra games (only if ties ever happen) alternate starting with the high seed.
  const slot = gameNum <= pattern.length ? pattern[gameNum - 1] : (gameNum % 2 === 1 ? 'H' : 'L');
  const home = slot === 'H' ? series.highSeed : series.lowSeed;
  const away = slot === 'H' ? series.lowSeed : series.highSeed;
  let day;
  if (series.gameIds.length) {
    const prev = getGame(save, series.gameIds[series.gameIds.length - 1]);
    day = (prev ? prev.day : maxScheduledDay(save)) + 1;
  } else if (series.round === 0) {
    day = 1;
  } else {
    // Day after the later of the two feeder series' final games.
    const feeders = save.playoffs.rounds[series.round - 1].series
      .filter(s => Math.floor(s.slot / 2) === series.slot);
    let last = 0;
    for (const f of feeders) {
      for (const gid of f.gameIds) {
        const fg = getGame(save, gid);
        if (fg) last = Math.max(last, fg.day);
      }
    }
    day = last + 1;
  }
  const game = {
    id: `${series.id}-g${gameNum}`,
    day,
    away,
    home,
    round: series.round,
    seriesId: series.id,
    seriesGame: gameNum,
    status: 'scheduled'
  };
  save.schedule.push(game);
  series.gameIds.push(game.id);
  return game;
}

function advanceWinner(save, series) {
  const po = save.playoffs;
  const r = series.round;
  if (r === po.rounds.length - 1) {
    po.champion = series.winner;
    return;
  }
  const next = po.rounds[r + 1].series[Math.floor(series.slot / 2)];
  const winnerSeedNum = series.winner === series.highSeed ? series.highSeedNum : series.lowSeedNum;
  const entry = { id: series.winner, num: winnerSeedNum };
  const existing = next.highSeed ? { id: next.highSeed, num: next.highSeedNum } : null;
  if (!existing) {
    next.highSeed = entry.id; next.highSeedNum = entry.num;
    return;
  }
  const [hi, lo] = existing.num <= entry.num ? [existing, entry] : [entry, existing];
  next.highSeed = hi.id; next.highSeedNum = hi.num;
  next.lowSeed = lo.id; next.lowSeedNum = lo.num;
  next.wins = { [hi.id]: 0, [lo.id]: 0 };
  next.status = 'active';
  createNextSeriesGame(save, next);
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------
export function getGame(save, gameId) {
  return save.schedule.find(g => g.id === gameId) || null;
}

function scheduledSorted(save) {
  return save.schedule
    .filter(g => g.status === 'scheduled')
    .sort((a, b) => (a.day - b.day) || (save.schedule.indexOf(a) - save.schedule.indexOf(b)));
}

export function getCurrentDay(save) {
  let min = null;
  for (const g of save.schedule) {
    if (g.status === 'scheduled' && (min === null || g.day < min)) min = g.day;
  }
  return min;
}

export function getNextDayGames(save) {
  const day = getCurrentDay(save);
  if (day === null) return [];
  return save.schedule.filter(g => g.status === 'scheduled' && g.day === day);
}

export function isUserGame(save, game) {
  const u = save.userTeamIds || [];
  return Boolean(game) && (u.includes(game.away) || u.includes(game.home));
}

export function getScheduledGames(save, { throughDay = Infinity, excludeUserGames = false } = {}) {
  return scheduledSorted(save).filter(g => g.day <= throughDay && !(excludeUserGames && isUserGame(save, g)));
}

export function getNextUserGame(save) {
  if (!save.userTeamIds || !save.userTeamIds.length) return null;
  return scheduledSorted(save).find(g => isUserGame(save, g)) || null;
}

export function getUserPlayoffStatus(save) {
  const userIds = Array.isArray(save?.userTeamIds) ? save.userTeamIds : [];
  const missedIds = Array.isArray(save?.missedPlayoffUserTeamIds) ? save.missedPlayoffUserTeamIds : [];
  if (!save || save.kind !== 'playoffs' || !save.playoffs) {
    return {
      hasUserTeams: userIds.length > 0,
      aliveTeamIds: [...userIds],
      eliminatedTeamIds: [],
      missedTeamIds: [],
      allEliminated: false
    };
  }
  const allSeries = (save.playoffs.rounds || []).flatMap(r => r.series || []);
  const aliveTeamIds = [];
  const eliminatedTeamIds = [];
  for (const tid of userIds) {
    const lostFinalSeries = allSeries.some(
      s => s.status === 'final' && (s.highSeed === tid || s.lowSeed === tid) && s.winner && s.winner !== tid
    );
    if (lostFinalSeries) eliminatedTeamIds.push(tid);
    else aliveTeamIds.push(tid);
  }
  const hasUserTeams = (userIds.length + missedIds.length) > 0;
  return {
    hasUserTeams,
    aliveTeamIds,
    eliminatedTeamIds,
    missedTeamIds: [...missedIds],
    allEliminated: hasUserTeams && aliveTeamIds.length === 0
  };
}

export function getActivePlayoffRoundIndex(save) {
  if (!save || save.kind !== 'playoffs' || !save.playoffs) return null;
  for (let r = 0; r < save.playoffs.rounds.length; r++) {
    const round = save.playoffs.rounds[r];
    if (round.series.some(s => s.status === 'active')) return r;
  }
  return null;
}

export function isComplete(save) {
  if (save.kind === 'playoffs') return Boolean(save.playoffs && save.playoffs.champion);
  return save.schedule.length > 0 && save.schedule.every(g => g.status === 'final');
}

// ---------------------------------------------------------------------------
// Recording results
// ---------------------------------------------------------------------------
function compactResult(mehl, playedBy, swapped) {
  const sa = swapped ? mehl.score_home : mehl.score_away;
  const sh = swapped ? mehl.score_away : mehl.score_home;
  const teams = mehl.teams || {};
  const sogA = swapped ? teams.home?.shotsOnGoal : teams.away?.shotsOnGoal;
  const sogH = swapped ? teams.away?.shotsOnGoal : teams.home?.shotsOnGoal;
  const ot = Boolean(mehl.wentToOvertime ?? mehl.went_overtime);
  const tag = playedBy === 'human' ? 'human' : (playedBy === 'spectated' ? 'spectated' : 'sim');
  return {
    score_away: Number(sa) || 0,
    score_home: Number(sh) || 0,
    overtime: ot,
    otPeriods: Number(mehl.overtimePeriods) || (ot ? 1 : 0),
    finalStatus: mehl.finalStatus || (ot ? 'FINAL/OT' : 'FINAL'),
    winnerTeamId: mehl.winnerTeamId || null,
    loserTeamId: mehl.loserTeamId || null,
    sog_away: Number(sogA) || 0,
    sog_home: Number(sogH) || 0,
    playedBy: tag,
    playedAt: mehl.completedAt || nowIso(),
    threeStars: Array.isArray(mehl.threeStars)
      ? mehl.threeStars.map(s => ({ player_id: s.player_id, name: s.name, team_id: s.team_id, role: s.role, statLine: s.statLine }))
      : [],
    gwg: mehl.gameWinningGoal
      ? { player_id: mehl.gameWinningGoal.player_id, name: mehl.gameWinningGoal.name, team_id: mehl.gameWinningGoal.team_id }
      : null
  };
}

function applyPlayerStats(save, game, mehl, res) {
  const list = Array.isArray(mehl.playerStats) ? mehl.playerStats : [];
  for (const ps of list) {
    const pid = String(ps.player_id || ps.name || '').toLowerCase();
    if (!pid) continue;
    const teamId = ps.team_id || null;
    if (!save.playerStats[pid]) save.playerStats[pid] = emptyPlayerStats(pid, ps.name, teamId, ps.role);
    const st = save.playerStats[pid];
    st.name = ps.name || st.name;
    if (teamId) st.teamId = teamId;
    if (ps.role) st.role = ps.role;
    st.gp += 1;
    st.g += ps.goals || 0;
    st.a += ps.assists || 0;
    st.pts += ps.points ?? ((ps.goals || 0) + (ps.assists || 0));
    st.sog += ps.shots_taken || 0;
    st.pim += ps.pim || 0;
    st.hits += ps.hits || 0;
    st.takeaways += ps.takeaways || 0;
    if (ps.is_gwg) st.gwg += 1;
    if (ps.role === 'G') {
      st.gpG += 1;
      st.sa += ps.shots_against || 0;
      st.sv += ps.saves || 0;
      st.ga += ps.goals_against || 0;
      st.so += ps.shutout ? 1 : 0;
      if (res.winnerTeamId) {
        if (teamId === res.winnerTeamId) st.w += 1;
        else if (res.overtime) st.otl += 1;
        else st.l += 1;
      }
    }
  }
}

export function recordGameResult(save, gameId, mehlResult, playedBy = 'sim') {
  const game = getGame(save, gameId);
  if (!game) throw new Error(`Unknown game: ${gameId}`);
  if (game.status === 'final') throw new Error(`Game already final: ${gameId}`);
  if (!mehlResult || typeof mehlResult !== 'object') throw new Error('Missing game result');

  const rAway = mehlResult.teams?.away?.team_id;
  const rHome = mehlResult.teams?.home?.team_id;
  let swapped = false;
  if (rAway && rHome) {
    if (rAway === game.home && rHome === game.away) swapped = true;
    else if (rAway !== game.away || rHome !== game.home) {
      throw new Error(`Result teams (${rAway} @ ${rHome}) do not match game ${gameId} (${game.away} @ ${game.home})`);
    }
  }
  const res = compactResult(mehlResult, playedBy, swapped);
  if (!res.winnerTeamId && res.score_away !== res.score_home) {
    res.winnerTeamId = res.score_away > res.score_home ? game.away : game.home;
    res.loserTeamId = res.score_away > res.score_home ? game.home : game.away;
  }
  game.status = 'final';
  game.result = res;
  applyPlayerStats(save, game, mehlResult, res);

  if (save.kind === 'playoffs' && game.seriesId) {
    const series = getSeries(save, game.seriesId);
    if (series && !series.winner) {
      if (res.winnerTeamId) series.wins[res.winnerTeamId] = (series.wins[res.winnerTeamId] || 0) + 1;
      const need = save.playoffs.winsNeeded;
      const done = Object.entries(series.wins).find(([, w]) => w >= need);
      if (done) {
        series.winner = done[0];
        series.status = 'final';
        advanceWinner(save, series);
      } else {
        createNextSeriesGame(save, series);
      }
    }
  }

  save.updatedAt = nowIso();
  save.summary = summarizeSave(save);
  return save;
}

/**
 * Records a custom / manually restored game outcome with complete skater & goalie stats,
 * Three Stars, and GWG attribution so standings and league leaderboards stay 100% consistent.
 */
export function recordCustomGameResult(save, gameId, {
  scoreAway = 0,
  scoreHome = 0,
  overtime = false,
  gwgPlayerId = null,
  gwgPlayerName = null,
  gwgClock = '00:30',
  gwgPeriod = 3,
  sogAway = null,
  sogHome = null,
  playedBy = 'human'
} = {}) {
  const game = getGame(save, gameId);
  if (!game) throw new Error(`Unknown game: ${gameId}`);
  if (game.status === 'final') throw new Error(`Game already final: ${gameId}`);

  const sa = Math.max(0, Math.round(Number(scoreAway) || 0));
  const sh = Math.max(0, Math.round(Number(scoreHome) || 0));
  if (sa === sh) throw new Error('Final score cannot be tied');

  const awayTeam = save.teams[game.away] || normalizeTeamSpec(game.away);
  const homeTeam = save.teams[game.home] || normalizeTeamSpec(game.home);
  const winnerSide = sa > sh ? 'away' : 'home';
  const winnerTeamId = sa > sh ? game.away : game.home;
  const loserTeamId = sa > sh ? game.home : game.away;

  const awayShots = sogAway != null ? Math.max(sa, Number(sogAway)) : Math.max(sa + 12, 16 + sa * 2);
  const homeShots = sogHome != null ? Math.max(sh, Number(sogHome)) : Math.max(sh + 12, 16 + sh * 2);

  const normRoster = (teamSpec, teamId) => {
    const raw = (teamSpec && (teamSpec.players || teamSpec.roster)) || normalizeTeamSpec(teamId).players || [];
    return raw.slice(0, 4).map((p, idx) => {
      const pos = String(p.role || p.position || '').toLowerCase();
      const role = pos === 'g' || pos.startsWith('goal') ? 'G'
        : (pos === 'c' || pos.startsWith('cap') ? 'C' : (pos === 'd' || pos.startsWith('def') ? 'D' : (idx === 3 ? 'G' : 'F')));
      const name = String(p.name || p.player_name || p.player_id || `Player ${idx + 1}`).trim();
      const pid = String(p.player_id || p.id || name).toLowerCase().replace(/[^a-z0-9_]+/g, '');
      return { player_id: pid, name, role, team_id: teamId };
    });
  };

  const awayRoster = normRoster(awayTeam, game.away);
  const homeRoster = normRoster(homeTeam, game.home);

  const buildSideStats = (roster, side, goalsFor, goalsAgainst, shotsFor, shotsAgainst) => {
    const skaters = roster.filter(p => p.role !== 'G');
    const goalie = roster.find(p => p.role === 'G');
    const isWinSide = side === winnerSide;

    const wantPid = gwgPlayerId ? String(gwgPlayerId).toLowerCase().replace(/[^a-z0-9_]+/g, '') : '';
    const wantName = gwgPlayerName ? String(gwgPlayerName).trim().toLowerCase() : '';
    let gwgSkater = null;
    if (isWinSide && skaters.length > 0) {
      gwgSkater =
        skaters.find(p => (wantPid && p.player_id === wantPid) || (wantName && p.name.toLowerCase() === wantName)) ||
        skaters.find(p => p.role === 'C') ||
        skaters[0];
    }

    const goalCounts = new Map(skaters.map(s => [s.player_id, 0]));
    const assistCounts = new Map(skaters.map(s => [s.player_id, 0]));
    let remGoals = goalsFor;
    if (gwgSkater && remGoals > 0) {
      goalCounts.set(gwgSkater.player_id, 1);
      remGoals -= 1;
    }
    for (let gi = 0; gi < remGoals && skaters.length > 0; gi++) {
      const pick = skaters[gi % skaters.length];
      goalCounts.set(pick.player_id, (goalCounts.get(pick.player_id) || 0) + 1);
      if (skaters.length > 1) {
        const helper = skaters[(gi + 1) % skaters.length];
        assistCounts.set(helper.player_id, (assistCounts.get(helper.player_id) || 0) + 1);
      }
    }

    let remShots = shotsFor;
    const out = skaters.map((s, idx) => {
      const g = goalCounts.get(s.player_id) || 0;
      const a = assistCounts.get(s.player_id) || 0;
      const share = idx === skaters.length - 1
        ? Math.max(g, remShots)
        : Math.max(g, Math.round(shotsFor * (s.role === 'D' ? 0.24 : 0.38)));
      remShots = Math.max(0, remShots - share);
      return {
        player_id: s.player_id,
        name: s.name,
        team_id: s.team_id,
        side,
        role: s.role,
        goals: g,
        assists: a,
        points: g + a,
        shots_taken: share,
        pim: 0,
        hits: s.role === 'D' ? 3 : 2,
        takeaways: 2,
        saves: 0,
        shots_seen: 0,
        shots_against: 0,
        goals_against: 0,
        save_pct: null,
        shutout: 0,
        is_gwg: Boolean(gwgSkater && s.player_id === gwgSkater.player_id && goalsFor > 0)
      };
    });

    if (goalie) {
      const sv = Math.max(0, shotsAgainst - goalsAgainst);
      const svPct = shotsAgainst > 0 ? Number((sv / shotsAgainst).toFixed(3)) : 1.0;
      out.push({
        player_id: goalie.player_id,
        name: goalie.name,
        team_id: goalie.team_id,
        side,
        role: 'G',
        goals: 0,
        assists: 0,
        points: 0,
        shots_taken: 0,
        pim: 0,
        hits: 0,
        takeaways: 0,
        saves: sv,
        shots_seen: shotsAgainst,
        shots_against: shotsAgainst,
        goals_against: goalsAgainst,
        save_pct: svPct,
        shutout: (isWinSide && goalsAgainst === 0) ? 1 : 0,
        is_gwg: false
      });
    }
    return { rows: out, gwgSkater };
  };

  const awayBuilt = buildSideStats(awayRoster, 'away', sa, sh, awayShots, homeShots);
  const homeBuilt = buildSideStats(homeRoster, 'home', sh, sa, homeShots, awayShots);
  const playerStats = [...awayBuilt.rows, ...homeBuilt.rows];
  const gwgWinner = winnerSide === 'away' ? awayBuilt.gwgSkater : homeBuilt.gwgSkater;

  const hasExplicitGwgHero = Boolean(gwgPlayerId || gwgPlayerName);
  const starScored = playerStats.map(ps => {
    let sc = 0;
    if (ps.role === 'G') {
      const svPct = ps.shots_against > 0 ? ps.saves / ps.shots_against : 1;
      sc = (svPct >= 0.900 ? 4.5 + (svPct - 0.900) * 110 : (svPct - 0.900) * 50) + (ps.shutout ? 4.6 : 0) + (ps.side === winnerSide ? 1.5 : 0);
    } else {
      sc = ps.goals * 5.0 + ps.assists * 2.8 + ps.shots_taken * 0.3 + (ps.is_gwg ? (hasExplicitGwgHero ? 16.5 : 3.5) : 0);
    }
    return { ...ps, _star: sc };
  }).sort((a, b) => b._star - a._star);

  const threeStars = starScored.slice(0, 3).map((s, idx) => ({
    rank: idx + 1,
    player_id: s.player_id,
    name: s.name,
    team_id: s.team_id,
    role: s.role,
    statLine: s.role === 'G'
      ? `${s.saves} SV / ${s.shots_against} SA (${Math.round((s.save_pct || 0) * 100)}%)${s.shutout ? ' • SO' : ''}`
      : `${s.goals} G, ${s.assists} A (${s.points} PTS), ${s.shots_taken} SOG${s.is_gwg && gwgClock ? ` • GWG ${gwgClock} P${gwgPeriod}` : ''}`
  }));

  const mehlResult = {
    gameId,
    completedAt: nowIso(),
    finalStatus: overtime ? 'FINAL/OT' : 'FINAL',
    wentToOvertime: Boolean(overtime),
    overtimePeriods: overtime ? 1 : 0,
    score_away: sa,
    score_home: sh,
    winner: winnerSide,
    winnerTeamId,
    loserTeamId,
    otLossTeamId: overtime ? loserTeamId : null,
    isShutout: Math.min(sa, sh) === 0,
    teams: {
      away: { team_id: game.away, goals: sa, shotsOnGoal: awayShots, shots_on_goal: awayShots },
      home: { team_id: game.home, goals: sh, shotsOnGoal: homeShots, shots_on_goal: homeShots }
    },
    gameWinningGoal: gwgWinner
      ? {
          player_id: gwgWinner.player_id,
          name: gwgWinner.name,
          team_id: winnerTeamId,
          period: gwgPeriod,
          clock: gwgClock
        }
      : null,
    threeStars,
    playerStats
  };

  return recordGameResult(save, gameId, mehlResult, playedBy);
}

// ---------------------------------------------------------------------------
// Standings & leaders
// ---------------------------------------------------------------------------
export function computeStandings(save) {
  const rows = {};
  for (const id of save.teamOrder || Object.keys(save.teams)) {
    rows[id] = {
      teamId: id, name: teamLabel(save, id, 'name'), short: teamLabel(save, id, 'short'),
      gp: 0, w: 0, l: 0, otl: 0, t: 0, pts: 0, gf: 0, ga: 0, diff: 0,
      hw: 0, hl: 0, hotl: 0, aw: 0, al: 0, aotl: 0, _seq: []
    };
  }
  const finals = save.schedule
    .filter(g => g.status === 'final' && g.result)
    .sort((a, b) => a.day - b.day);
  for (const g of finals) {
    const r = g.result;
    for (const side of ['away', 'home']) {
      const id = g[side];
      const row = rows[id];
      if (!row) continue;
      const gf = side === 'away' ? r.score_away : r.score_home;
      const ga = side === 'away' ? r.score_home : r.score_away;
      row.gp++; row.gf += gf; row.ga += ga;
      let code;
      if (!r.winnerTeamId) { row.t++; code = 'T'; }
      else if (r.winnerTeamId === id) { row.w++; code = 'W'; if (side === 'home') row.hw++; else row.aw++; }
      else if (r.overtime) { row.otl++; code = 'O'; if (side === 'home') row.hotl++; else row.aotl++; }
      else { row.l++; code = 'L'; if (side === 'home') row.hl++; else row.al++; }
      row._seq.push(code);
    }
  }
  const out = Object.values(rows).map(row => {
    row.pts = row.w * 2 + row.otl + row.t;
    row.diff = row.gf - row.ga;
    const rawPct = row.gp > 0 ? row.pts / (row.gp * 2) : 0;
    const ptsPct = row.gp > 0 ? Number(rawPct.toFixed(4)) : 0;
    const ptsPctStr = row.gp > 0 ? formatPct3(rawPct) : '—';
    const rawWinPct = row.gp > 0 ? row.w / row.gp : 0;
    const winPct = row.gp > 0 ? Number(rawWinPct.toFixed(4)) : 0;
    const winPctStr = row.gp > 0 ? formatPct3(rawWinPct) : '—';
    const seq = row._seq;
    let streak = '';
    if (seq.length) {
      const last = seq[seq.length - 1];
      let n = 0;
      for (let i = seq.length - 1; i >= 0 && seq[i] === last; i--) n++;
      streak = `${last}${n}`;
    }
    const l10 = seq.slice(-10);
    const c = (k) => l10.filter(x => x === k).length;
    const t = c('T');
    const { _seq, hw, hl, hotl, aw, al, aotl, ...rest } = row;
    return {
      ...rest,
      ptsPct,
      ptsPctStr,
      winPct,
      winPctStr,
      streak,
      last10: `${c('W')}-${c('L')}-${c('O')}${t ? `-${t}` : ''}`,
      home: `${hw}-${hl}-${hotl}`,
      away: `${aw}-${al}-${aotl}`
    };
  });
  sortStandingsRows(out);
  return out;
}

function sortStandingsRows(rows) {
  rows.sort((a, b) =>
    (b.ptsPct - a.ptsPct) ||
    (b.pts - a.pts) ||
    (b.w - a.w) ||
    (a.gp - b.gp) ||
    (b.diff - a.diff) ||
    (b.gf - a.gf) ||
    a.name.localeCompare(b.name));
  rows.forEach((r, i) => { r.rank = i + 1; });
  return rows;
}

export function formatPct3(v) {
  const n = Math.max(0, Math.min(1, Number(v) || 0));
  if (n >= 0.9995) return '1.000';
  return n.toFixed(3).replace(/^0/, '');
}

function buildRosterMetaLookup(save) {
  const map = new Map();
  if (!save) return map;
  const sources = [];
  if (save.franchiseTeams && typeof save.franchiseTeams === 'object') sources.push(save.franchiseTeams);
  if (save.teams && typeof save.teams === 'object') sources.push(save.teams);
  for (const teamMap of sources) {
    for (const [teamId, spec] of Object.entries(teamMap)) {
      if (!spec) continue;
      const list = spec.players || spec.roster || [spec.captain, spec.forward, spec.defender, spec.goalie].filter(Boolean);
      for (const p of (list || [])) {
        if (!p) continue;
        const pName = String(p.name || p.player_name || p.player_id || '').trim();
        const pidA = String(p.player_id || p.id || pName).toLowerCase();
        const pidB = pidA.replace(/[^a-z0-9_]+/g, '');
        const meta = {
          num: p.num != null ? p.num : null,
          overall: p.overall || p.rating || null,
          draftPick: p.draftPick || null
        };
        if (pidA) map.set(`${teamId}|${pidA}`, meta);
        if (pidB) map.set(`${teamId}|${pidB}`, meta);
        if (pName) map.set(`${teamId}|${pName.toLowerCase()}`, meta);
      }
    }
  }
  return map;
}

export function buildCareerStatsMap(save) {
  const combined = {};
  if (!save) return combined;
  // Seed 0-GP entries from full franchise rosters so every active player is represented
  const fullTeams = (save.franchiseTeams && Object.keys(save.franchiseTeams).length)
    ? save.franchiseTeams
    : (save.teams || {});
  for (const [teamId, spec] of Object.entries(fullTeams)) {
    if (!spec) continue;
    const players = spec.players || spec.roster || [spec.captain, spec.forward, spec.defender, spec.goalie].filter(Boolean);
    for (const p of (players || []).slice(0, 4)) {
      const pName = String(p.name || p.player_name || p.player_id || '').trim();
      const pid = String(p.player_id || p.id || pName).toLowerCase().replace(/[^a-z0-9_]+/g, '');
      if (!pid || combined[pid]) continue;
      const pos = String(p.role || p.position || '').toLowerCase();
      const role = pos === 'g' || pos.startsWith('goal') ? 'G'
        : (pos === 'c' || pos.startsWith('cap') ? 'C' : (pos === 'd' || pos.startsWith('def') ? 'D' : 'F'));
      combined[pid] = emptyPlayerStats(pid, pName, teamId, role);
    }
  }
  mergePlayerStatsInto(combined, save.careerRegularStats || {});
  mergePlayerStatsInto(combined, save.careerPlayoffStats || {});
  mergePlayerStatsInto(combined, save.playerStats || {});
  return combined;
}

function resolveStatsSourceMap(save, scope = 'season') {
  if (scope === 'career') return buildCareerStatsMap(save);
  return save?.playerStats || {};
}

function franchiseTrackedUserIds(save) {
  if (Array.isArray(save?.franchiseUserTeamIds) && save.franchiseUserTeamIds.length) {
    return save.franchiseUserTeamIds;
  }
  return Array.isArray(save?.userTeamIds) ? save.userTeamIds : [];
}

function enrichStatRow(save, p, metaMap) {
  const tid = p.teamId || '';
  const k1 = `${tid}|${String(p.player_id || '').toLowerCase()}`;
  const k2 = `${tid}|${String(p.name || '').toLowerCase()}`;
  const meta = metaMap.get(k1) || metaMap.get(k2) || null;
  const gp = Number(p.gp) || 0;
  const gpG = Number(p.gpG) || 0;
  const g = Number(p.g) || 0;
  const a = Number(p.a) || 0;
  const pts = Number(p.pts) || 0;
  const sog = Number(p.sog) || 0;
  const sa = Number(p.sa) || 0;
  const sv = Number(p.sv) || 0;
  const ga = Number(p.ga) || 0;
  const svpct = gpG > 0 ? (sa > 0 ? Number((sv / sa).toFixed(4)) : 1) : 0;
  const gaa = gpG > 0 ? Number((ga / gpG).toFixed(2)) : 0;
  const userIds = franchiseTrackedUserIds(save);
  return {
    ...p,
    num: meta ? meta.num : null,
    overall: meta ? meta.overall : null,
    teamShort: tid ? teamLabel(save, tid, 'short') : '—',
    teamName: tid ? teamLabel(save, tid, 'name') : '—',
    isUserTeam: userIds.includes(tid),
    ptsPerGame: gp > 0 ? Number((pts / gp).toFixed(2)) : 0,
    shPct: sog > 0 ? Number(((g / sog) * 100).toFixed(1)) : 0,
    svpct,
    svpctStr: gpG > 0 ? formatPct3(svpct) : '—',
    gaa,
    gaaStr: gpG > 0 ? gaa.toFixed(2) : '—'
  };
}

export function getLeaders(save, stat = 'pts', n = 10, { minGP = 0, teamFilter = 'all', scope = 'season' } = {}) {
  const metaMap = buildRosterMetaLookup(save);
  const userSet = new Set(franchiseTrackedUserIds(save));
  const statsMap = resolveStatsSourceMap(save, scope);
  const all = Object.values(statsMap)
    .filter(p => {
      if (teamFilter === 'user') return userSet.has(p.teamId);
      if (teamFilter && teamFilter !== 'all') return p.teamId === teamFilter;
      return true;
    })
    .map(p => enrichStatRow(save, p, metaMap));

  let rows;
  let asc = false;
  if (stat === 'svpct' || stat === 'gaa') {
    rows = all
      .filter(p => p.gpG > 0 && p.gpG >= minGP && (stat !== 'svpct' || p.sa > 0 || p.gpG > 0))
      .map(p => ({
        ...p,
        value: stat === 'svpct' ? Number(p.svpct.toFixed(3)) : p.gaa,
        displayValue: stat === 'svpct' ? p.svpctStr : p.gaaStr
      }));
    asc = stat === 'gaa';
  } else {
    const goalieStat = ['gpG', 'sa', 'sv', 'ga', 'w', 'l', 'otl', 'so'].includes(stat);
    rows = all
      .filter(p => {
        if (goalieStat) return p.gpG > 0 && p.gpG >= minGP;
        // Keep goalies off skater leaderboards unless they actually recorded a non-zero skater stat
        if (p.role === 'G' && !(Number(p[stat]) > 0)) return false;
        return p.gp > 0 && p.gp >= minGP;
      })
      .map(p => {
        const val = Number(p[stat]) || 0;
        return { ...p, value: val, displayValue: String(val) };
      });
  }
  rows.sort((a, b) =>
    (asc ? a.value - b.value : b.value - a.value) ||
    (stat === 'pts' ? b.g - a.g : 0) ||
    (stat === 'svpct' ? b.sv - a.sv : 0) ||
    (stat === 'gaa' ? b.svpct - a.svpct : 0) ||
    ((goalieStatForTie(stat) ? a.gpG - b.gpG : a.gp - b.gp)) ||
    a.name.localeCompare(b.name));
  return rows.slice(0, n);
}

function goalieStatForTie(stat) {
  return ['svpct', 'gaa', 'gpG', 'sa', 'sv', 'ga', 'w', 'l', 'otl', 'so'].includes(stat);
}

export function getSkaterStats(save, { sortBy = 'pts', teamFilter = 'all', includeZeroGP = true, scope = 'season' } = {}) {
  const metaMap = buildRosterMetaLookup(save);
  const userSet = new Set(franchiseTrackedUserIds(save));
  const statsMap = resolveStatsSourceMap(save, scope);
  const rows = Object.values(statsMap)
    .filter(p => p.role !== 'G')
    .filter(p => includeZeroGP || (Number(p.gp) || 0) > 0)
    .filter(p => {
      if (teamFilter === 'user') return userSet.has(p.teamId);
      if (teamFilter && teamFilter !== 'all') return p.teamId === teamFilter;
      return true;
    })
    .map(p => enrichStatRow(save, p, metaMap));

  const getVal = r => {
    if (sortBy === 'ppg') return r.ptsPerGame;
    if (sortBy === 'shpct') return r.shPct;
    return Number(r[sortBy]) || 0;
  };
  rows.sort((a, b) =>
    (getVal(b) - getVal(a)) ||
    (b.pts - a.pts) ||
    (b.g - a.g) ||
    (a.gp - b.gp) ||
    a.name.localeCompare(b.name));
  rows.forEach((r, idx) => { r.rank = idx + 1; });
  return rows;
}

export function getGoalieStats(save, { sortBy = 'svpct', teamFilter = 'all', includeZeroGP = true, scope = 'season' } = {}) {
  const metaMap = buildRosterMetaLookup(save);
  const userSet = new Set(franchiseTrackedUserIds(save));
  const statsMap = resolveStatsSourceMap(save, scope);
  const rows = Object.values(statsMap)
    .filter(p => p.role === 'G')
    .filter(p => includeZeroGP || (Number(p.gpG) || 0) > 0)
    .filter(p => {
      if (teamFilter === 'user') return userSet.has(p.teamId);
      if (teamFilter && teamFilter !== 'all') return p.teamId === teamFilter;
      return true;
    })
    .map(p => enrichStatRow(save, p, metaMap));

  rows.sort((a, b) => {
    const aPlayed = a.gpG > 0 ? 1 : 0;
    const bPlayed = b.gpG > 0 ? 1 : 0;
    if (bPlayed !== aPlayed) return bPlayed - aPlayed;
    if (sortBy === 'gaa') {
      return (a.gaa - b.gaa) || (b.svpct - a.svpct) || (b.w - a.w) || a.name.localeCompare(b.name);
    }
    if (sortBy === 'svpct') {
      return (b.svpct - a.svpct) || (b.sv - a.sv) || (b.w - a.w) || a.name.localeCompare(b.name);
    }
    return ((Number(b[sortBy]) || 0) - (Number(a[sortBy]) || 0)) || (b.svpct - a.svpct) || (b.w - a.w) || a.name.localeCompare(b.name);
  });
  rows.forEach((r, idx) => { r.rank = idx + 1; });
  return rows;
}

// ---------------------------------------------------------------------------
// Matchup input & summaries
// ---------------------------------------------------------------------------
function seriesScoreText(save, series, perspectiveHigh = true) {
  const a = series.wins[series.highSeed] || 0;
  const b = series.wins[series.lowSeed] || 0;
  if (a === b) return `Series tied ${a}-${b}`;
  const leader = a > b ? series.highSeed : series.lowSeed;
  return `${teamLabel(save, leader)} leads ${Math.max(a, b)}-${Math.min(a, b)}`;
}

export function buildMatchupInput(save, game) {
  const g = typeof game === 'string' ? getGame(save, game) : game;
  if (!g) throw new Error('Unknown game');
  const sNum = Math.max(1, Math.floor(Number(save.seasonNumber) || 1));
  const isFranchise = Boolean(save.isFranchise);
  let banner;
  const meta = {
    season: save.name,
    saveSlug: save.slug,
    kind: save.kind,
    isFranchise,
    seasonNumber: sNum,
    day: g.day
  };
  if (save.kind === 'playoffs' && g.seriesId) {
    const series = getSeries(save, g.seriesId);
    const roundName = save.playoffs.rounds[g.round]?.name || 'Playoffs';
    const prefix = isFranchise ? `Season ${sNum} • ` : '';
    const sLen = Number(save.playoffs.seriesLength) || 7;
    const winsNeeded = Number(save.playoffs.winsNeeded) || Math.ceil(sLen / 2);
    const awayWins = series ? (Number(series.wins?.[g.away]) || 0) : 0;
    const homeWins = series ? (Number(series.wins?.[g.home]) || 0) : 0;
    const awayAbbr = teamLabel(save, g.away, 'short');
    const homeAbbr = teamLabel(save, g.home, 'short');
    banner = sLen === 1
      ? `${prefix}${roundName} • Single Game`
      : `${prefix}${roundName} • Game ${g.seriesGame} • ${series ? seriesScoreText(save, series) : ''}`.trim();
    meta.isPlayoff = true;
    meta.seriesId = g.seriesId;
    meta.round = g.round;
    meta.roundName = roundName;
    meta.seriesGame = g.seriesGame;
    meta.playoffAwayWins = awayWins;
    meta.playoffHomeWins = homeWins;
    meta.winsNeeded = winsNeeded;
    meta.playoffSeries = {
      roundName,
      seriesGame: Number(g.seriesGame) || 1,
      seriesLength: sLen,
      winsNeeded,
      awayAbbr,
      homeAbbr,
      awayWins,
      homeWins
    };
  } else {
    banner = isFranchise ? `Season ${sNum} • Day ${g.day}` : `Season Day ${g.day}`;
  }
  meta.seriesBanner = banner;
  return {
    gameId: `${save.slug}--s${sNum}--${g.id}`,
    meta,
    rules: { ...save.rules, overtime: save.kind === 'playoffs' ? true : save.rules.overtime },
    away: clone(save.teams[g.away]),
    home: clone(save.teams[g.home])
  };
}

function totalDays(save) {
  return maxScheduledDay(save);
}

export function summarizeSave(save) {
  const total = save.schedule.length;
  const finals = save.schedule.filter(g => g.status === 'final').length;
  const day = getCurrentDay(save);
  const next = getNextUserGame(save) || scheduledSorted(save)[0] || null;
  const vs = (g) => `${teamLabel(save, g.away)} @ ${teamLabel(save, g.home)}`;
  const isFranchise = Boolean(save.isFranchise);
  const sNum = Math.max(1, Math.floor(Number(save.seasonNumber) || 1));
  const priorTitles = Array.isArray(save.franchiseHistory) ? save.franchiseHistory.length : 0;
  const hasFantasyDraft = Boolean(save.fantasyDraft);

  if (save.kind === 'playoffs') {
    const po = save.playoffs;
    const champion = po ? po.champion : null;
    const totalSeries = po ? po.rounds.reduce((s, r) => s + r.series.filter(x => x.status !== 'bye').length, 0) : 0;
    const doneSeries = po ? po.rounds.reduce((s, r) => s + r.series.filter(x => x.status === 'final').length, 0) : 0;
    const activeRound = po ? po.rounds.find(r => r.series.some(s => s.status === 'active')) : null;
    let nextGameText = '';
    if (champion) {
      nextGameText = isFranchise
        ? `Season ${sNum} Champion: ${teamLabel(save, champion, 'name')} — Ready for Season ${sNum + 1}`
        : `Champion: ${teamLabel(save, champion, 'name')}`;
    } else if (next) {
      const series = getSeries(save, next.seriesId);
      nextGameText = `${po.rounds[next.round]?.name || 'Playoffs'} G${next.seriesGame}: ${vs(next)}${series && po.seriesLength > 1 ? ` (${seriesScoreText(save, series)})` : ''}`;
    }
    const label = isFranchise
      ? (champion
        ? `Season ${sNum} • Champion ${teamLabel(save, champion)}`
        : `Season ${sNum} Playoffs • ${activeRound ? activeRound.name : 'In progress'}`)
      : (champion
        ? `Playoffs • Champion ${teamLabel(save, champion)}`
        : `Playoffs • ${activeRound ? activeRound.name : 'In progress'}`);
    return {
      label,
      progress: totalSeries ? Number((doneSeries / totalSeries).toFixed(3)) : 0,
      nextGameText,
      champion: champion || null,
      day,
      totalDays: totalDays(save),
      gamesPlayed: finals,
      isFranchise,
      seasonNumber: sNum,
      championshipsCount: priorTitles + (champion ? 1 : 0),
      hasFantasyDraft
    };
  }
  const td = totalDays(save);
  const label = isFranchise
    ? (day === null ? `Season ${sNum} • Regular Season Complete` : `Season ${sNum} • Day ${day}/${td}`)
    : (day === null ? 'Season • Complete' : `Season • Day ${day}/${td}`);
  return {
    label,
    progress: total ? Number((finals / total).toFixed(3)) : 0,
    nextGameText: next ? `Day ${next.day}: ${vs(next)}` : 'Regular season complete — Ready for Playoffs',
    champion: null,
    day,
    totalDays: td,
    gamesPlayed: finals,
    isFranchise,
    seasonNumber: sNum,
    championshipsCount: priorTitles,
    hasFantasyDraft
  };
}
