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
  normalizeEnabledDivisions
} from '../mehl_bridge.js';
import { DEFAULT_TEAMS } from '../ai.js';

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
    return { ...base, team_id: id, id };
  }
  throw new Error(`Unknown team id: ${teamIdOrSpec}`);
}

function teamLabel(save, teamId, field = 'short') {
  const t = save.teams && save.teams[teamId];
  if (!t) return String(teamId || '?').toUpperCase();
  if (field === 'short') return String(t.short || t.abbreviation || teamId.slice(0, 3)).toUpperCase();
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
function inferDivisionsFromTeams(teamOrder = []) {
  const seen = new Set();
  for (const tid of teamOrder) {
    const d = getDivisionForTeam(tid);
    if (d) seen.add(d.id);
  }
  return seen.size > 0 ? normalizeEnabledDivisions(Array.from(seen)) : ['middle_earth'];
}

function baseSave({ kind, name, rules, userTeamIds, teams, teamOrder, divisions, seed }) {
  const ts = nowIso();
  const label = name || (kind === 'season' ? 'New Season' : 'New Playoffs');
  const resolvedDivs = Array.isArray(divisions) && divisions.length
    ? normalizeEnabledDivisions(divisions)
    : inferDivisionsFromTeams(teamOrder);
  return {
    version: SAVE_VERSION,
    kind,
    slug: slugify(label),
    name: label,
    createdAt: ts,
    updatedAt: ts,
    seed,
    rules,
    divisions: resolvedDivs,
    userTeamIds: (userTeamIds || []).map(teamIdOf).filter(id => teams[id]),
    teamOrder,
    teams,
    schedule: [],
    playerStats: {},
    summary: null
  };
}

export function createSeasonSave({
  name = 'New Season',
  teamIds = MEHL_FRANCHISE_ORDER,
  divisions = null,
  gamesPerTeam = 16,
  userTeamIds = [],
  rules = {},
  seed = Date.now(),
  teams: providedTeams = null
} = {}) {
  const { teams, ids } = buildTeamsMap(teamIds, providedTeams);
  const save = baseSave({ kind: 'season', name, rules: normalizeRules(rules), userTeamIds, teams, teamOrder: ids, divisions, seed });
  save.gamesPerTeam = Math.max(1, Math.floor(gamesPerTeam));
  save.schedule = generateSchedule(ids, save.gamesPerTeam, seed);
  seedPlayerStats(save);
  save.summary = summarizeSave(save);
  return save;
}

/**
 * Upgrades/backfills any existing save from earlier updates so saved seasons & playoffs
 * continue seamlessly across code/roster/UI updates without losing schedule or stats.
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
  for (const tid of Object.keys(save.teams)) {
    const t = save.teams[tid];
    const bundled = MEHL_FRANCHISE_TEAMS[tid];
    if (t && typeof t === 'object' && bundled) {
      if (!t.team_id) t.team_id = tid;
      if (!t.name && bundled.name) t.name = bundled.name;
      if (!t.short && bundled.short) t.short = bundled.short;
      if (!t.coach && bundled.coach) t.coach = bundled.coach;
      if (!t.color_1 && bundled.color_1) t.color_1 = bundled.color_1;
      if (!t.logoUrl && bundled.logoUrl) t.logoUrl = bundled.logoUrl;
      if (!t.jersey && bundled.jersey) t.jersey = clone(bundled.jersey);
      if (!t.emblem && bundled.emblem) t.emblem = bundled.emblem;
      if (!t.division) {
        const d = getDivisionForTeam(tid);
        if (d) t.division = d.id;
      }
    }
  }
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

export function seasonToPlayoffs(seasonSave, {
  teamsCount,
  seriesLength = 7,
  name,
  userTeamIds,
  rules
} = {}) {
  const standings = computeStandings(seasonSave);
  const n = Math.max(2, Math.min(standings.length, Math.floor(teamsCount || Math.min(8, standings.length))));
  const seeded = standings.slice(0, n).map(s => s.teamId);
  const teams = {};
  for (const id of seeded) teams[id] = seasonSave.teams[id];
  const rawUsers = (userTeamIds || seasonSave.userTeamIds || []).map(teamIdOf).filter(Boolean);
  const po = createPlayoffSave({
    name: name || `${seasonSave.name} Playoffs`,
    teamIds: seeded,
    divisions: seasonSave.divisions || null,
    seriesLength,
    userTeamIds: rawUsers.filter(id => Boolean(teams[id])),
    rules: rules || seasonSave.rules,
    sourceSeasonSlug: seasonSave.slug,
    teams,
    seed: hashSeed(`${seasonSave.seed}-playoffs`)
  });
  const missed = rawUsers.filter(id => !teams[id]);
  if (missed.length) po.missedPlayoffUserTeamIds = missed;
  return po;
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
      streak,
      last10: `${c('W')}-${c('L')}-${c('O')}${t ? `-${t}` : ''}`,
      home: `${hw}-${hl}-${hotl}`,
      away: `${aw}-${al}-${aotl}`
    };
  });
  out.sort((a, b) =>
    (b.ptsPct - a.ptsPct) ||
    (b.pts - a.pts) ||
    (b.w - a.w) ||
    (a.gp - b.gp) ||
    (b.diff - a.diff) ||
    (b.gf - a.gf) ||
    a.name.localeCompare(b.name));
  out.forEach((r, i) => { r.rank = i + 1; });
  return out;
}

export function formatPct3(v) {
  const n = Math.max(0, Math.min(1, Number(v) || 0));
  if (n >= 0.9995) return '1.000';
  return n.toFixed(3).replace(/^0/, '');
}

function buildRosterMetaLookup(save) {
  const map = new Map();
  if (!save || !save.teams) return map;
  for (const [teamId, spec] of Object.entries(save.teams)) {
    if (!spec) continue;
    const list = spec.players || spec.roster || [spec.captain, spec.forward, spec.defender, spec.goalie].filter(Boolean);
    for (const p of (list || [])) {
      if (!p) continue;
      const pName = String(p.name || p.player_name || p.player_id || '').trim();
      const pidA = String(p.player_id || p.id || pName).toLowerCase();
      const pidB = pidA.replace(/[^a-z0-9_]+/g, '');
      const meta = {
        num: p.num != null ? p.num : null,
        overall: p.overall || p.rating || null
      };
      if (pidA) map.set(`${teamId}|${pidA}`, meta);
      if (pidB) map.set(`${teamId}|${pidB}`, meta);
      if (pName) map.set(`${teamId}|${pName.toLowerCase()}`, meta);
    }
  }
  return map;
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
  return {
    ...p,
    num: meta ? meta.num : null,
    overall: meta ? meta.overall : null,
    teamShort: tid ? teamLabel(save, tid, 'short') : '—',
    teamName: tid ? teamLabel(save, tid, 'name') : '—',
    isUserTeam: Array.isArray(save?.userTeamIds) && save.userTeamIds.includes(tid),
    ptsPerGame: gp > 0 ? Number((pts / gp).toFixed(2)) : 0,
    shPct: sog > 0 ? Number(((g / sog) * 100).toFixed(1)) : 0,
    svpct,
    svpctStr: gpG > 0 ? formatPct3(svpct) : '—',
    gaa,
    gaaStr: gpG > 0 ? gaa.toFixed(2) : '—'
  };
}

export function getLeaders(save, stat = 'pts', n = 10, { minGP = 0, teamFilter = 'all' } = {}) {
  const metaMap = buildRosterMetaLookup(save);
  const userSet = new Set(save?.userTeamIds || []);
  const all = Object.values(save.playerStats || {})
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

export function getSkaterStats(save, { sortBy = 'pts', teamFilter = 'all', includeZeroGP = true } = {}) {
  const metaMap = buildRosterMetaLookup(save);
  const userSet = new Set(save?.userTeamIds || []);
  const rows = Object.values(save?.playerStats || {})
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

export function getGoalieStats(save, { sortBy = 'svpct', teamFilter = 'all', includeZeroGP = true } = {}) {
  const metaMap = buildRosterMetaLookup(save);
  const userSet = new Set(save?.userTeamIds || []);
  const rows = Object.values(save?.playerStats || {})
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
  let banner;
  const meta = { season: save.name, saveSlug: save.slug, kind: save.kind, day: g.day };
  if (save.kind === 'playoffs' && g.seriesId) {
    const series = getSeries(save, g.seriesId);
    const roundName = save.playoffs.rounds[g.round]?.name || 'Playoffs';
    banner = save.playoffs.seriesLength === 1
      ? `${roundName} • Single Game`
      : `${roundName} • Game ${g.seriesGame} • ${series ? seriesScoreText(save, series) : ''}`.trim();
    meta.seriesId = g.seriesId;
    meta.round = g.round;
    meta.seriesGame = g.seriesGame;
  } else {
    banner = `Season Day ${g.day}`;
  }
  meta.seriesBanner = banner;
  return {
    gameId: `${save.slug}--${g.id}`,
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
  if (save.kind === 'playoffs') {
    const po = save.playoffs;
    const champion = po ? po.champion : null;
    const totalSeries = po ? po.rounds.reduce((s, r) => s + r.series.filter(x => x.status !== 'bye').length, 0) : 0;
    const doneSeries = po ? po.rounds.reduce((s, r) => s + r.series.filter(x => x.status === 'final').length, 0) : 0;
    const activeRound = po ? po.rounds.find(r => r.series.some(s => s.status === 'active')) : null;
    let nextGameText = '';
    if (champion) nextGameText = `Champion: ${teamLabel(save, champion, 'name')}`;
    else if (next) {
      const series = getSeries(save, next.seriesId);
      nextGameText = `${po.rounds[next.round]?.name || 'Playoffs'} G${next.seriesGame}: ${vs(next)}${series && po.seriesLength > 1 ? ` (${seriesScoreText(save, series)})` : ''}`;
    }
    return {
      label: champion ? `Playoffs • Champion ${teamLabel(save, champion)}` : `Playoffs • ${activeRound ? activeRound.name : 'In progress'}`,
      progress: totalSeries ? Number((doneSeries / totalSeries).toFixed(3)) : 0,
      nextGameText,
      champion: champion || null,
      day,
      totalDays: totalDays(save),
      gamesPlayed: finals
    };
  }
  const td = totalDays(save);
  return {
    label: day === null ? 'Season • Complete' : `Season • Day ${day}/${td}`,
    progress: total ? Number((finals / total).toFixed(3)) : 0,
    nextGameText: next ? `Day ${next.day}: ${vs(next)}` : 'Regular season complete',
    champion: null,
    day,
    totalDays: td,
    gamesPlayed: finals
  };
}
