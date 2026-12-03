// ============================================================================
// mehl_bridge.js — MEHL <-> Hockey Simulator Integration Contract & Game Engine
// ============================================================================
// Pure ES module (zero DOM / Three.js dependencies at import time) so it works
// identically in:
//   1. Browser Live Watch Mode (`index.html`, `window.postMessage`, URL params)
//   2. Headless Node / Python CLI Simulation (`scripts/sim_game_cli.mjs`)
//
// Keeps long-term league state (schedules, standings, season stats, playoffs)
// cleanly inside the MEHL repo while delegating single-game physics, AI, 3D
// presentation, and full box-score generation to `hockey_simulator`.

import {
  RINK,
  FACEOFF_DOTS,
  DEFAULT_TEAMS,
  TEAM_PALETTES,
  registerTeamPalette,
  clamp,
  isLeftSide
} from './ai.js';
import { stepSimulation, ensurePlayerGameStats } from './physics.js';

// Built-in custom Blender .glb character models mapped by canonical player_id / name
const CHARACTER_MODEL_MAP = {
  aragorn: './models/aragorn.glb',
  legolas: './models/legolas.glb',
  gimli: './models/gimli.glb',
  boromir: './models/boromir.glb',
  frodo: './models/frodo.glb',
  'frodo baggins': './models/frodo.glb',
  sam: './models/sam.glb',
  samwise: './models/sam.glb',
  'sam gamgee': './models/sam.glb',
  merry: './models/merry.glb',
  'merry brandybuck': './models/merry.glb',
  pippin: './models/pippin.glb',
  'pippin took': './models/pippin.glb'
};

export function buildForRaceAndRole(raceRaw = 'man', isGoalie = false, explicitBuild = null) {
  if (explicitBuild && typeof explicitBuild === 'object') {
    return {
      heightFt: explicitBuild.heightFt || 6.0,
      widthScale: explicitBuild.widthScale || 1.0,
      reachScale: explicitBuild.reachScale || 1.0,
      mass: explicitBuild.mass || 1.0,
      radius: isGoalie ? RINK.GOALIE_R : (explicitBuild.radius || RINK.SKATER_R)
    };
  }
  const race = String(raceRaw || 'man').toLowerCase().trim();
  if (race === 'hobbit') {
    return { heightFt: 4.0, widthScale: 0.80, reachScale: 0.77, mass: 0.74, radius: isGoalie ? RINK.GOALIE_R : 2.75 };
  }
  if (race === 'dwarf') {
    return { heightFt: 5.0, widthScale: 1.26, reachScale: 0.90, mass: 1.26, radius: isGoalie ? RINK.GOALIE_R : 3.50 };
  }
  if (race === 'elf') {
    return { heightFt: 6.08, widthScale: 0.82, reachScale: 0.99, mass: 0.88, radius: isGoalie ? RINK.GOALIE_R : 3.10 };
  }
  if (race === 'orc' || race === 'uruk') {
    return { heightFt: 6.25, widthScale: 1.14, reachScale: 1.04, mass: 1.20, radius: isGoalie ? RINK.GOALIE_R : 3.50 };
  }
  if (race === 'wizard' || race === 'maia') {
    return { heightFt: 6.35, widthScale: 0.96, reachScale: 1.04, mass: 1.04, radius: isGoalie ? RINK.GOALIE_R : 3.35 };
  }
  return { heightFt: 6.0, widthScale: 0.98, reachScale: 1.00, mass: 1.00, radius: isGoalie ? RINK.GOALIE_R : 3.35 };
}

function normalizeRole(posRaw) {
  const s = String(posRaw || '').toLowerCase().trim();
  if (s === 'g' || s === 'goalie' || s === 'goaltender') return { role: 'G', posLabel: 'Goalie', isCaptain: false };
  if (s === 'c' || s === 'captain' || s === 'center' || s === 'centre') return { role: 'C', posLabel: 'Captain', isCaptain: true };
  if (s === 'd' || s === 'def' || s === 'defender' || s === 'defense') return { role: 'D', posLabel: 'Defender', isCaptain: false };
  return { role: 'F', posLabel: 'Forward', isCaptain: false };
}

function buildRatingsFromSpec(ovr, isGoalie, rawRatings = null) {
  const base = clamp(Number(ovr) || 82, 40, 99);
  if (isGoalie) {
    return {
      overall: base,
      reflexes: clamp(Number(rawRatings && rawRatings.reflexes) || base, 40, 99),
      positioning: clamp(Number(rawRatings && rawRatings.positioning) || base, 40, 99),
      reboundCtrl: clamp(Number(rawRatings && rawRatings.reboundCtrl) || base, 40, 99)
    };
  }
  return {
    overall: base,
    skating: clamp(Number(rawRatings && rawRatings.skating) || base, 40, 99),
    shooting: clamp(Number(rawRatings && rawRatings.shooting) || base, 40, 99),
    passing: clamp(Number(rawRatings && rawRatings.passing) || base, 40, 99),
    defense: clamp(Number(rawRatings && rawRatings.defense) || base, 40, 99),
    iq: clamp(Number(rawRatings && rawRatings.iq) || base, 40, 99)
  };
}

export function normalizeTeamSpec(teamSpec, fallbackKey = 'blue') {
  // Accept a simple built-in team key string ('blue', 'red', ...)
  if (typeof teamSpec === 'string') {
    const k = teamSpec.toLowerCase().trim();
    const base = DEFAULT_TEAMS[k] || DEFAULT_TEAMS[fallbackKey];
    const pal = TEAM_PALETTES[base.id] || TEAM_PALETTES.blue;
    return {
      teamId: base.id,
      name: base.name,
      short: pal.short || base.id.toUpperCase(),
      logoUrl: pal.logoUrl || null,
      palette: pal,
      players: base.players.map(p => ({
        player_id: (p.player_id || p.name).toLowerCase().replace(/[^a-z0-9]+/g, ''),
        name: p.name,
        role: p.role,
        position: p.role === 'C' ? 'captain' : (p.role === 'F' ? 'forward' : (p.role === 'D' ? 'defender' : 'goalie')),
        isCaptain: Boolean(p.isCaptain),
        num: p.num || 10,
        race: p.race || 'man',
        overall: p.overall || 85,
        model: p.model || CHARACTER_MODEL_MAP[p.name.toLowerCase()] || null,
        title: p.title || `${p.role} (${p.overall || 85} OVR)`,
        build: { ...p.build },
        ratings: { ...p.ratings }
      }))
    };
  }

  const teamId = String(teamSpec.team_id || teamSpec.teamId || teamSpec.id || fallbackKey).toLowerCase().trim();
  const name = String(teamSpec.name || teamSpec.team_name || teamId.toUpperCase()).trim();
  const short = String(
    teamSpec.short ||
    teamSpec.abbrev ||
    name.split(/\s+/).map(w => w[0]).join('').slice(0, 3) ||
    teamId.slice(0, 3)
  ).toUpperCase();

  const colors = teamSpec.colors || {};
  const logoUrl = teamSpec.logo || teamSpec.logoUrl || colors.logo || (teamSpec.palette && teamSpec.palette.logoUrl) || null;

  let palette;
  if (colors.primary || colors.hex || logoUrl || !TEAM_PALETTES[teamId]) {
    const existingPal = teamSpec.palette || TEAM_PALETTES[teamId] || {};
    palette = registerTeamPalette(teamId, {
      label: name,
      short,
      primary: colors.primary || colors.hex || existingPal.hex || '#2563eb',
      secondary: colors.secondary || colors.trim || existingPal.secondaryHex || '#fbbf24',
      goalie: colors.goalie || existingPal.goalieHex || null,
      helmet: colors.helmet || existingPal.helmet || null,
      pants: colors.pants || existingPal.pants || null,
      textHex: colors.text || colors.textHex || existingPal.textHex || null,
      logoUrl
    });
  } else {
    palette = TEAM_PALETTES[teamId];
  }

  const rawPlayers = Array.isArray(teamSpec.players || teamSpec.roster) && (teamSpec.players || teamSpec.roster).length > 0
    ? (teamSpec.players || teamSpec.roster)
    : DEFAULT_TEAMS[fallbackKey].players;

  // Map players and ensure exact 4-player MEHL lineup slots: C, F, D, G
  const mapped = rawPlayers.slice(0, 4).map((rp, i) => {
    const norm = normalizeRole(rp.role || rp.position);
    const pid = String(rp.player_id || rp.id || rp.name || `p${i + 1}`).toLowerCase().trim();
    const pName = String(rp.name || pid).trim();
    const isGoalie = norm.role === 'G';
    const ovr = clamp(Number(rp.rating ?? rp.overall ?? (rp.ratings && rp.ratings.overall) ?? 84), 40, 99);
    const race = String(rp.race || 'man').toLowerCase().trim();
    const autoModel = rp.model || CHARACTER_MODEL_MAP[pid] || CHARACTER_MODEL_MAP[pName.toLowerCase()] || null;
    const build = buildForRaceAndRole(race, isGoalie, rp.build);
    return {
      player_id: pid,
      name: pName,
      role: norm.role,
      position: String(rp.position || norm.posLabel.toLowerCase()),
      isCaptain: rp.isCaptain !== undefined ? Boolean(rp.isCaptain) : norm.isCaptain,
      num: rp.num || (isGoalie ? 30 : (i + 1) * 9),
      race,
      overall: ovr,
      model: autoModel,
      title: rp.title || `${norm.posLabel} (${race[0].toUpperCase() + race.slice(1)} • ${ovr} OVR)`,
      build,
      ratings: buildRatingsFromSpec(ovr, isGoalie, rp.ratings)
    };
  });

  // Ensure unique C, F, D, G roles so AI spacing & crease logic always have all 4 roles
  const neededRoles = ['C', 'F', 'D', 'G'];
  const used = new Set();
  for (const pl of mapped) {
    if (!used.has(pl.role)) {
      used.add(pl.role);
    } else {
      pl.role = null;
    }
  }
  for (const r of neededRoles) {
    if (!used.has(r)) {
      const open = mapped.find(pl => !pl.role);
      if (open) {
        open.role = r;
        open.isGoalie = r === 'G';
        if (r === 'C') open.isCaptain = true;
        used.add(r);
      }
    }
  }
  if (!mapped.some(pl => pl.isCaptain)) {
    const cPl = mapped.find(pl => pl.role === 'C') || mapped[0];
    if (cPl) cPl.isCaptain = true;
  }

  return {
    teamId,
    name,
    short,
    logoUrl,
    palette,
    players: mapped
  };
}

export function normalizeMatchupInput(rawInput = {}) {
  const awaySpec = rawInput.away || rawInput.awayTeam || rawInput.left || 'red';
  const homeSpec = rawInput.home || rawInput.homeTeam || rawInput.right || 'blue';
  const away = normalizeTeamSpec(awaySpec, 'red');
  const home = normalizeTeamSpec(homeSpec, 'blue');

  const rules = rawInput.rules || {};
  const hasExplicitDuration = Boolean(rules.periodDurationSec || rawInput.periodDurationSec);
  const periodDurationSec = clamp(Number(rules.periodDurationSec || rawInput.periodDurationSec || 1200), 30, 1200);
  const defaultRate = (!hasExplicitDuration || periodDurationSec >= 900) ? 12 : 1;
  const clockRate = clamp(Number(rules.clockRate || rawInput.clockRate || defaultRate), 0.25, 25);
  const regulationPeriods = clamp(Number(rules.periods || rawInput.periods || 3), 1, 5);
  const overtimeEnabled = rules.overtime !== undefined ? Boolean(rules.overtime) : true;
  const overtimeDurationSec = clamp(Number(rules.overtimeDurationSec || periodDurationSec), 30, 1200);

  return {
    gameId: rawInput.gameId || rawInput.game_id || `mehl-${Date.now()}`,
    meta: rawInput.meta || {},
    away,
    home,
    rules: {
      regulationPeriods,
      periodDurationSec,
      clockRate,
      overtimeEnabled,
      overtimeDurationSec
    }
  };
}

export function formatClockMMSS(sec) {
  const clamped = Math.max(0, Math.ceil(sec - 1e-4));
  const m = String(Math.floor(clamped / 60)).padStart(2, '0');
  const s = String(Math.floor(clamped % 60)).padStart(2, '0');
  return `${m}:${s}`;
}

export function getPeriodLabel(periodNum, regPeriods = 3) {
  if (periodNum <= regPeriods) {
    if (periodNum === 1) return '1ST PERIOD';
    if (periodNum === 2) return '2ND PERIOD';
    if (periodNum === 3) return '3RD PERIOD';
    return `PERIOD ${periodNum}`;
  }
  const otNum = periodNum - regPeriods;
  return otNum === 1 ? 'OVERTIME' : `${otNum}OT`;
}

export function getShortPeriodCode(periodNum, regPeriods = 3) {
  if (periodNum <= regPeriods) return `P${periodNum}`;
  const otNum = periodNum - regPeriods;
  return otNum === 1 ? 'OT' : `${otNum}OT`;
}

export function recordGoalWithAssists(state, scoringSide) {
  const puck = state.puck;
  const teamPlayers = state.players.filter(p => p.team === scoringSide);

  let chainIds = (puck.assistTeam === scoringSide && Array.isArray(puck.assistChain))
    ? [...puck.assistChain]
    : [];

  let scorer = null;
  if (puck.lastShooterId) {
    scorer = teamPlayers.find(p => p.id === puck.lastShooterId) || null;
  }
  if (!scorer && chainIds.length > 0) {
    const lastId = chainIds[chainIds.length - 1];
    scorer = teamPlayers.find(p => p.id === lastId) || null;
  }
  if (!scorer && puck.lastPasserId) {
    scorer = teamPlayers.find(p => p.id === puck.lastPasserId) || null;
  }
  if (!scorer) {
    scorer = teamPlayers.find(p => p.role === 'C') || teamPlayers[0];
  }

  // Filter out scorer and walk backward for Primary Assist (A1) and Secondary Assist (A2)
  const assistCandidates = chainIds
    .filter(id => id !== scorer.id)
    .map(id => teamPlayers.find(p => p.id === id))
    .filter(Boolean);

  const assists = [];
  if (assistCandidates.length >= 1) {
    assists.push(assistCandidates[assistCandidates.length - 1]); // Primary assist
  }
  if (assistCandidates.length >= 2) {
    assists.push(assistCandidates[assistCandidates.length - 2]); // Secondary assist
  }

  const scorerStats = ensurePlayerGameStats(scorer);
  scorerStats.goals++;
  scorerStats.points++;

  assists.forEach((ap, idx) => {
    const aStats = ensurePlayerGameStats(ap);
    aStats.assists++;
    aStats.points++;
    if (idx === 0) aStats.primaryAssists++;
    else aStats.secondaryAssists++;
  });

  const period = state.period || 1;
  const regPeriods = (state.gameRules && state.gameRules.regulationPeriods) || 3;
  const periodCode = getShortPeriodCode(period, regPeriods);
  const clockStr = formatClockMMSS(state.clock);

  if (state.currentPeriodGoals) {
    state.currentPeriodGoals[scoringSide]++;
  }

  const teamId = state.matchup ? state.matchup[scoringSide] : scoringSide;
  const teamName = state.teamNames ? state.teamNames[scoringSide] : scoringSide.toUpperCase();

  const assistNames = assists.map(a => a.name);
  const assistText = assistNames.length > 0 ? assistNames.join(', ') : 'unassisted';

  const event = {
    goalNumber: (state.goalEvents ? state.goalEvents.length : 0) + 1,
    period,
    periodCode,
    periodLabel: getPeriodLabel(period, regPeriods),
    clock: clockStr,
    clockSeconds: Math.round(state.clock * 10) / 10,
    teamSide: scoringSide,
    teamId,
    teamName,
    scorer: {
      id: scorer.id,
      player_id: scorer.player_id || scorer.name.toLowerCase(),
      name: scorer.name,
      role: scorer.role
    },
    assists: assists.map(a => ({
      id: a.id,
      player_id: a.player_id || a.name.toLowerCase(),
      name: a.name,
      role: a.role
    })),
    unassisted: assists.length === 0,
    scoreAfter: {
      away: state.score.left,
      home: state.score.right
    },
    summaryText: `${periodCode} ${clockStr} — ${teamName}: ${scorer.name} (${assistText})`
  };

  if (!Array.isArray(state.goalEvents)) state.goalEvents = [];
  state.goalEvents.push(event);

  // Reset assist chain for next center-ice faceoff
  puck.assistChain = [];
  puck.assistTeam = null;

  return event;
}

export function buildMEHLGameResult(state) {
  const regPeriods = (state.gameRules && state.gameRules.regulationPeriods) || 3;
  const awayGoals = state.score.left;
  const homeGoals = state.score.right;
  const winnerSide = awayGoals > homeGoals ? 'away' : (homeGoals > awayGoals ? 'home' : 'tie');
  const wentToOT = (state.period || 1) > regPeriods;
  const otPeriods = Math.max(0, (state.period || 1) - regPeriods);

  const awayTeamId = state.matchup ? state.matchup.left : 'away';
  const homeTeamId = state.matchup ? state.matchup.right : 'home';
  const awayName = state.teamNames ? state.teamNames.left : 'AWAY';
  const homeName = state.teamNames ? state.teamNames.right : 'HOME';

  const winnerTeamId = winnerSide === 'away' ? awayTeamId : (winnerSide === 'home' ? homeTeamId : null);
  const loserTeamId = winnerSide === 'away' ? homeTeamId : (winnerSide === 'home' ? awayTeamId : null);

  // Official Hockey Game-Winning Goal (GWG): the (loserGoals + 1)th goal scored by the winning team
  const goalEvents = Array.isArray(state.goalEvents) ? state.goalEvents : [];
  let gwgEvent = null;
  if (winnerSide !== 'tie') {
    const winInternalSide = winnerSide === 'away' ? 'left' : 'right';
    const loserScore = winnerSide === 'away' ? homeGoals : awayGoals;
    const winTeamGoals = goalEvents.filter(g => g.teamSide === winInternalSide);
    gwgEvent = winTeamGoals[loserScore] || winTeamGoals[winTeamGoals.length - 1] || null;
  }

  const scoringSummary = goalEvents.map(g => ({
    ...g,
    isGWG: Boolean(gwgEvent && gwgEvent.goalNumber === g.goalNumber),
    isOTWinner: Boolean(wentToOT && gwgEvent && gwgEvent.goalNumber === g.goalNumber && g.period > regPeriods)
  }));

  const isShutout = winnerSide !== 'tie' && Math.min(awayGoals, homeGoals) === 0;

  const playerStats = state.players.map(p => {
    const gs = ensurePlayerGameStats(p);
    const sideLabel = isLeftSide(p.team) ? 'away' : 'home';
    const oppScore = isLeftSide(p.team) ? homeGoals : awayGoals;
    const myScore = isLeftSide(p.team) ? awayGoals : homeGoals;
    const isGoalieShutout = Boolean(p.isGoalie && myScore > oppScore && oppScore === 0);
    const svPct = p.isGoalie && gs.shotsAgainst > 0
      ? Number((gs.saves / gs.shotsAgainst).toFixed(3))
      : (p.isGoalie ? 1.0 : null);
    const pid = p.player_id || p.name.toLowerCase().replace(/[^a-z0-9]+/g, '');
    return {
      player_id: pid,
      sim_id: p.id,
      name: p.name,
      team_id: p.teamId,
      team_name: isLeftSide(p.team) ? awayName : homeName,
      side: sideLabel,
      position: p.position || (p.role === 'C' ? 'captain' : (p.role === 'F' ? 'forward' : (p.role === 'D' ? 'defender' : 'goalie'))),
      role: p.role,
      race: p.race || 'man',
      rating: p.overall || p.ratings.overall || 85,
      goals: gs.goals,
      assists: gs.assists,
      primary_assists: gs.primaryAssists,
      secondary_assists: gs.secondaryAssists,
      points: gs.points,
      shots_taken: gs.shots,
      hits: gs.hits,
      takeaways: gs.takeaways,
      saves: p.isGoalie ? gs.saves : 0,
      shots_seen: p.isGoalie ? gs.shotsAgainst : 0,
      goals_against: p.isGoalie ? gs.goalsAgainst : 0,
      save_pct: svPct,
      shutout: isGoalieShutout ? 1 : 0,
      is_gwg: Boolean(gwgEvent && gwgEvent.scorer.id === p.id)
    };
  });

  // Compute Three Stars of the Game
  const starCandidates = playerStats.map(ps => {
    let score = 0;
    if (ps.role === 'G') {
      score = ps.saves * 1.6 - ps.goals_against * 1.4 + (ps.shutout ? 8 : 0) + (ps.side === winnerSide ? 3 : 0);
    } else {
      score = ps.goals * 4.5 + ps.assists * 2.8 + ps.shots_taken * 0.35 + ps.hits * 0.4 + ps.takeaways * 0.35 + (ps.is_gwg ? 3.0 : 0);
    }
    return { ...ps, starScore: score };
  }).sort((a, b) => b.starScore - a.starScore);

  const threeStars = starCandidates.slice(0, 3).map((s, idx) => ({
    rank: idx + 1,
    player_id: s.player_id,
    name: s.name,
    team_id: s.team_id,
    team_name: s.team_name,
    role: s.role,
    statLine: s.role === 'G'
      ? `${s.saves} SV / ${s.shots_seen} SA (${Math.round((s.save_pct || 0) * 100)}%)${s.shutout ? ' • SO' : ''}`
      : `${s.goals} G, ${s.assists} A (${s.points} PTS), ${s.shots_taken} SOG`
  }));

  const periodHistory = Array.isArray(state.periodHistory) ? state.periodHistory : [];
  const awayGoalie = playerStats.find(ps => ps.side === 'away' && ps.role === 'G');
  const homeGoalie = playerStats.find(ps => ps.side === 'home' && ps.role === 'G');

  const finalStatus = wentToOT
    ? (otPeriods === 1 ? 'FINAL/OT' : `FINAL/${otPeriods}OT`)
    : 'FINAL';

  return {
    schemaVersion: '1.0',
    gameId: state.gameId || `mehl-${Date.now()}`,
    completedAt: new Date().toISOString(),
    finalStatus,
    regulationPeriods: regPeriods,
    periodDurationSec: (state.gameRules && state.gameRules.periodDurationSec) || 180,
    wentToOvertime: wentToOT,
    overtimePeriods: otPeriods,
    winner: winnerSide,
    winnerTeamId,
    loserTeamId,
    otLossTeamId: wentToOT ? loserTeamId : null,
    isShutout,
    gameWinningGoal: gwgEvent
      ? {
          player_id: gwgEvent.scorer.player_id,
          name: gwgEvent.scorer.name,
          team_id: gwgEvent.teamId,
          period: gwgEvent.periodCode,
          clock: gwgEvent.clock
        }
      : null,
    teams: {
      away: {
        team_id: awayTeamId,
        name: awayName,
        goals: awayGoals,
        goalsAgainst: homeGoals,
        shotsOnGoal: state.stats.sog.left,
        saves: awayGoalie ? awayGoalie.saves : 0,
        passes: state.stats.passes.left,
        takeaways: state.stats.steals.left,
        hits: state.stats.hits.left,
        periodBreakdown: periodHistory.map(ph => ({
          period: ph.periodCode,
          goals: ph.goals.left,
          shots: ph.shots.left
        }))
      },
      home: {
        team_id: homeTeamId,
        name: homeName,
        goals: homeGoals,
        goalsAgainst: awayGoals,
        shotsOnGoal: state.stats.sog.right,
        saves: homeGoalie ? homeGoalie.saves : 0,
        passes: state.stats.passes.right,
        takeaways: state.stats.steals.right,
        hits: state.stats.hits.right,
        periodBreakdown: periodHistory.map(ph => ({
          period: ph.periodCode,
          goals: ph.goals.right,
          shots: ph.shots.right
        }))
      }
    },
    scoringSummary,
    playerStats,
    threeStars
  };
}

// ============================================================================
// Pure Headless Full-Game Runner (for Node CLI / Python Subprocess / Season Sim)
// ============================================================================
export function simulateGameHeadless(rawInput = {}, options = {}) {
  const config = normalizeMatchupInput(rawInput);
  const dt = options.dt || (1 / 60);
  const maxOvertimePeriods = options.maxOvertimePeriods || 10;

  const makePlayer = (side, teamObj, tpl, idx) => {
    const p = {
      id: `${side === 'left' ? 'L' : 'R'}${idx + 1}`,
      player_id: tpl.player_id,
      team: side,
      teamId: teamObj.teamId,
      name: tpl.name,
      model: tpl.model || null,
      role: tpl.role,
      position: tpl.position,
      race: tpl.race,
      overall: tpl.overall,
      title: tpl.title,
      isCaptain: tpl.isCaptain,
      num: tpl.num,
      isGoalie: tpl.role === 'G',
      build: { ...tpl.build },
      r: tpl.role === 'G' ? RINK.GOALIE_R : (tpl.build.radius || RINK.SKATER_R),
      x: 100, y: 50, vx: 0, vy: 0, facing: side === 'left' ? 0 : Math.PI,
      targetX: 100, targetY: 50,
      ratings: { ...tpl.ratings },
      thinkTimer: 0.2, pickupCooldown: 0, checkCooldown: 0, hitCooldown: 0, hitAnimTimer: 0,
      knockdownTimer: 0, holdTimer: 0, slapWindupTimer: 0, slapWindupTotal: 0.45, slapFollowTimer: 0,
      saveType: null, saveTimer: 0, saveSide: 1,
      routeTimer: 0, routeBiasX: 0, routeBiasY: 0, driveStyle: 0.5,
      justReceivedTimer: 0, lastFromId: null, lastFromTimer: 0,
      aiTag: 'FACEOFF', aiDetail: '', debugScores: { shoot: 0, pass: 0, carry: 0, passOptions: [] }
    };
    ensurePlayerGameStats(p);
    return p;
  };

  const state = {
    sfx: null,
    gameId: config.gameId,
    gameRules: config.rules,
    period: 1,
    isOvertime: false,
    clockRate: config.rules.clockRate,
    clock: config.rules.periodDurationSec,
    phase: 'faceoff',
    phaseTimer: 0.5,
    pendingFinalAfterGoal: false,
    nextFaceoffDot: FACEOFF_DOTS.center,
    matchup: { left: config.away.teamId, right: config.home.teamId },
    teamNames: { left: config.away.name, right: config.home.name },
    score: { left: 0, right: 0 },
    stats: {
      sog: { left: 0, right: 0 },
      passes: { left: 0, right: 0 },
      steals: { left: 0, right: 0 },
      hits: { left: 0, right: 0 }
    },
    currentPeriodGoals: { left: 0, right: 0 },
    currentPeriodShots: { left: 0, right: 0 },
    periodHistory: [],
    goalEvents: [],
    players: [
      ...config.away.players.map((t, i) => makePlayer('left', config.away, t, i)),
      ...config.home.players.map((t, i) => makePlayer('right', config.home, t, i))
    ],
    puck: { x: 100, y: 50, vx: 0, vy: 0, owner: null, isShot: false, isSlapshot: false, assistChain: [], assistTeam: null, trail: [] }
  };

  const setupFaceoff = (dot = FACEOFF_DOTS.center) => {
    state.nextFaceoffDot = dot;
    const fx = dot.x, fy = dot.y, inSign = fy < 50 ? 1 : -1;
    const flipWings = dot === FACEOFF_DOTS.center && Math.random() < 0.45 ? -1 : 1;
    const jx = () => (Math.random() - 0.5) * 3.2;
    const jy = () => (Math.random() - 0.5) * 3.2;
    let spots;
    if (fx < 60) {
      spots = {
        left:  { C: [fx - 5.2, fy], D: [fx - 13 + jx(), fy + inSign * 12 + jy()], F: [fx - 2.5 + jx(), fy + inSign * 17 + jy()], G: [RINK.GOAL_LEFT_X + 3.6, 50] },
        right: { C: [fx + 5.2, fy], F: [fx + 5.0 + jx(), fy + inSign * 17 + jy()], D: [fx + 26 + jx(), fy + inSign * 9 + jy()], G: [RINK.GOAL_RIGHT_X - 3.8, 50] }
      };
    } else if (fx > 140) {
      spots = {
        left:  { C: [fx - 5.2, fy], F: [fx - 5.0 + jx(), fy + inSign * 17 + jy()], D: [fx - 26 + jx(), fy + inSign * 9 + jy()], G: [RINK.GOAL_LEFT_X + 3.8, 50] },
        right: { C: [fx + 5.2, fy], D: [fx + 13 + jx(), fy + inSign * 12 + jy()], F: [fx + 2.5 + jx(), fy + inSign * 17 + jy()], G: [RINK.GOAL_RIGHT_X - 3.6, 50] }
      };
    } else {
      spots = {
        left:  { C: [94.5, 50], F: [83 + jx(), 50 - flipWings * 22 + jy()], D: [66 + jx(), 50 + flipWings * 12 + jy()], G: [RINK.GOAL_LEFT_X + 3.8, 50] },
        right: { C: [105.5, 50], F: [117 + jx(), 50 + flipWings * 22 + jy()], D: [134 + jx(), 50 - flipWings * 12 + jy()], G: [RINK.GOAL_RIGHT_X - 3.8, 50] }
      };
    }
    for (const p of state.players) {
      const [x, y] = spots[p.team][p.role];
      p.x = x; p.y = y; p.targetX = x; p.targetY = y; p.vx = 0; p.vy = 0;
      p.facing = p.team === 'left' ? 0 : Math.PI;
      p.pickupCooldown = 0; p.checkCooldown = 0; p.hitCooldown = 0; p.hitAnimTimer = 0;
      p.knockdownTimer = 0; p.holdTimer = 0; p.slapWindupTimer = 0; p.slapFollowTimer = 0;
    }
    Object.assign(state.puck, {
      x: fx, y: fy, vx: 0, vy: 0, owner: null,
      isShot: false, isSlapshot: false, sogCountedForShot: false, beatGoalieId: null, passTargetId: null, trail: []
    });
    state.phase = 'faceoff';
    state.phaseTimer = 0.45;
  };

  const archiveCurrentPeriod = () => {
    state.periodHistory.push({
      period: state.period,
      periodCode: getShortPeriodCode(state.period, config.rules.regulationPeriods),
      goals: { ...state.currentPeriodGoals },
      shots: { ...state.currentPeriodShots }
    });
    state.currentPeriodGoals = { left: 0, right: 0 };
    state.currentPeriodShots = { left: 0, right: 0 };
  };

  const onGoal = (scoringSide) => {
    state.score[scoringSide]++;
    recordGoalWithAssists(state, scoringSide);
    if (state.isOvertime) {
      archiveCurrentPeriod();
      state.phase = 'final';
      return;
    }
    state.phase = 'goal';
    state.phaseTimer = 0.25;
  };

  const onPeriodEnd = () => {
    archiveCurrentPeriod();
    const reg = config.rules.regulationPeriods;
    if (state.period < reg) {
      state.period++;
      state.clock = config.rules.periodDurationSec;
      setupFaceoff(FACEOFF_DOTS.center);
    } else if (state.score.left === state.score.right && config.rules.overtimeEnabled && (state.period - reg) < maxOvertimePeriods) {
      state.period++;
      state.isOvertime = true;
      state.clock = config.rules.overtimeDurationSec;
      setupFaceoff(FACEOFF_DOTS.center);
    } else {
      state.phase = 'final';
    }
  };

  setupFaceoff(FACEOFF_DOTS.center);

  let safetySteps = 0;
  const maxSteps = 60 * 60 * 45; // Safety ceiling
  while (state.phase !== 'final' && safetySteps < maxSteps) {
    stepSimulation(state, dt, {
      onLog: () => {},
      onGoal,
      setupFaceoff,
      onPeriodEnd
    });
    safetySteps++;
  }

  return buildMEHLGameResult(state);
}

// ============================================================================
// Sample MEHL Season 1 Franchise Matchups (for 1-click testing of external JSON)
// ============================================================================
export const SAMPLE_MEHL_MATCHUPS = {
  bounders_at_arrows: {
    gameId: 'mehl-s1-r1-g1',
    rules: { periods: 3, periodDurationSec: 1200, clockRate: 12, overtime: true },
    away: {
      team_id: 'buckland',
      name: 'Buckland Bounders',
      short: 'BCK',
      colors: { primary: '#b45309', secondary: '#fef08a', helmet: '#78350f', pants: '#1c1917' },
      players: [
        { player_id: 'boromir', name: 'Boromir', race: 'man', position: 'captain', rating: 93 },
        { player_id: 'haldir', name: 'Haldir', race: 'elf', position: 'forward', rating: 92 },
        { player_id: 'billferney', name: 'Bill Ferny', race: 'man', position: 'defender', rating: 81 },
        { player_id: 'fili', name: 'Fili', race: 'dwarf', position: 'goalie', rating: 92 }
      ]
    },
    home: {
      team_id: 'rivendell',
      name: 'Rivendell Arrows',
      short: 'RIV',
      colors: { primary: '#1d4ed8', secondary: '#e0f2fe', helmet: '#1e3a8a', pants: '#0f172a' },
      players: [
        { player_id: 'kili', name: 'Kili', race: 'dwarf', position: 'captain', rating: 92 },
        { player_id: 'tauriel', name: 'Tauriel', race: 'elf', position: 'forward', rating: 90 },
        { player_id: 'targon', name: 'Targon', race: 'man', position: 'defender', rating: 88 },
        { player_id: 'samwise', name: 'Sam Gamgee', race: 'hobbit', position: 'goalie', rating: 85 }
      ]
    }
  },
  breakers_at_riders: {
    gameId: 'mehl-s1-r1-e1',
    rules: { periods: 3, periodDurationSec: 1200, clockRate: 12, overtime: true },
    away: {
      team_id: 'ironhills',
      name: 'Iron Hills Breakers',
      short: 'IHB',
      colors: { primary: '#475569', secondary: '#f97316', helmet: '#334155', pants: '#0f172a' },
      players: [
        { player_id: 'thorin', name: 'Thorin Oakenshield', race: 'dwarf', position: 'captain', rating: 91 },
        { player_id: 'bard', name: 'Bard', race: 'man', position: 'forward', rating: 88 },
        { player_id: 'dwalin', name: 'Dwalin', race: 'dwarf', position: 'defender', rating: 93 },
        { player_id: 'shagrat', name: 'Shagrat', race: 'orc', position: 'goalie', rating: 84 }
      ]
    },
    home: {
      team_id: 'rohan',
      name: 'Rohan Riders',
      short: 'ROH',
      colors: { primary: '#15803d', secondary: '#fde047', helmet: '#14532d', pants: '#0f1f14' },
      players: [
        { player_id: 'gimli', name: 'Gimli', race: 'dwarf', position: 'captain', rating: 93 },
        { player_id: 'thranduil', name: 'Thranduil', race: 'elf', position: 'forward', rating: 92 },
        { player_id: 'bofur', name: 'Bofur', race: 'dwarf', position: 'defender', rating: 86 },
        { player_id: 'hama', name: 'Hama', race: 'man', position: 'goalie', rating: 85 }
      ]
    }
  },
  brigands_at_hammers: {
    gameId: 'mehl-s1-r2-w3',
    rules: { periods: 3, periodDurationSec: 1200, clockRate: 12, overtime: true },
    away: {
      team_id: 'breeland',
      name: 'Breeland Brigands',
      short: 'BRE',
      colors: { primary: '#991b1b', secondary: '#fcd34d', helmet: '#7f1d1d', pants: '#18181b' },
      players: [
        { player_id: 'imrahil', name: 'Imrahil', race: 'man', position: 'captain', rating: 88 },
        { player_id: 'eowyn', name: 'Eowyn', race: 'man', position: 'forward', rating: 88 },
        { player_id: 'madril', name: 'Madril', race: 'man', position: 'defender', rating: 86 },
        { player_id: 'nori', name: 'Nori', race: 'dwarf', position: 'goalie', rating: 84 }
      ]
    },
    home: {
      team_id: 'thorinshall',
      name: "Thorin's Hall Hammers",
      short: 'THH',
      colors: { primary: '#0369a1', secondary: '#fbbf24', helmet: '#075985', pants: '#0f172a' },
      players: [
        { player_id: 'theoden', name: 'Theoden', race: 'man', position: 'captain', rating: 86 },
        { player_id: 'rosie', name: 'Rosie Cotton', race: 'hobbit', position: 'forward', rating: 74 },
        { player_id: 'elrond', name: 'Elrond', race: 'elf', position: 'defender', rating: 94 },
        { player_id: 'gloin', name: 'Gloin', race: 'dwarf', position: 'goalie', rating: 86 }
      ]
    }
  }
};

// ============================================================================
// Browser `postMessage` + URL Query Parameter Bridge for Live Embedded Games
// ============================================================================
export function installBrowserMEHLBridge({ onStartMatchup, onFastFinish }) {
  if (typeof window === 'undefined') return;

  window.addEventListener('message', event => {
    const msg = event && event.data;
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'MEHL_START_GAME' && msg.payload) {
      onStartMatchup(msg.payload);
    } else if (msg.type === 'MEHL_SIM_TO_END' && onFastFinish) {
      onFastFinish();
    }
  });

  // Notify parent / opener window (if embedded in MEHL web app) that sim is ready
  const notifyTarget = window.opener || (window.parent !== window ? window.parent : null);
  if (notifyTarget) {
    try {
      notifyTarget.postMessage({ type: 'MEHL_SIM_READY', version: '1.0' }, '*');
    } catch (_) {}
  }

  // Optional URL parameter auto-launch: ?matchup=<url_or_base64> or ?demo=bounders_at_arrows
  const params = new URLSearchParams(window.location.search);
  const demoKey = params.get('demo');
  if (demoKey && SAMPLE_MEHL_MATCHUPS[demoKey]) {
    onStartMatchup(SAMPLE_MEHL_MATCHUPS[demoKey]);
    return;
  }

  const matchupParam = params.get('matchup');
  if (matchupParam) {
    if (matchupParam.startsWith('http://') || matchupParam.startsWith('https://') || matchupParam.startsWith('./')) {
      fetch(matchupParam)
        .then(r => r.json())
        .then(json => onStartMatchup(json))
        .catch(err => console.warn('Failed to fetch matchup JSON from URL param:', err));
    } else {
      try {
        const decoded = JSON.parse(atob(matchupParam));
        onStartMatchup(decoded);
      } catch (err) {
        console.warn('Failed to decode base64 matchup param:', err);
      }
    }
  }
}

export function emitMEHLGameComplete(result) {
  if (typeof window === 'undefined') return;
  const targets = [];
  if (window.opener) targets.push(window.opener);
  if (window.parent && window.parent !== window) targets.push(window.parent);
  for (const t of targets) {
    try {
      t.postMessage({ type: 'MEHL_GAME_COMPLETE', payload: result }, '*');
    } catch (_) {}
  }
}
