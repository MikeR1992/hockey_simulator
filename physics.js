// ============================================================================
// physics.js — Ice Skating Momentum, Rounded Boards, Penalties, Refs & Saves
// ============================================================================

import {
  RINK,
  FACEOFF_DOTS,
  clamp,
  lerp,
  isLeftSide,
  getAttackDir,
  updateAIDecisions,
  recordTeamTouch,
  isPlayerPenalized,
  isPlayerShatteredOnIce,
  isPlayerUnavailable,
  resolvePlayerSkills,
  syncRatingsFromSkills,
  getEffectiveSkill,
  getCheckResistance,
  pointToSegmentDist,
  getPlayerAggressionProfile,
  getPairFeud,
  addPlayerFeudHeat,
  getGameTensionProfile,
  resolveGoalCelebrationStyle,
  resolveBeatenGoalieReaction,
  ensureMatchJerseys,
  updateAllSkaterStickSides,
  selectHealingDestination,
  pickEmergencyVillagerSpec,
  resolveCrazinessLevel,
  RING_DUDES_ROSTER,
  evaluateDefenderBackskate,
  isDefenderBackskating
} from './ai.js';
import { triggerQuoteEvent, stepAmbientQuotes } from './quotes.js';

// Calibrates 1x live visual playback to authentic TV hockey broadcast pace (~18–20.5 mph skating
// across the 200-ft rink, crisp trackable passes & shots) while keeping 100% identical game stats & balance.
export const LIVE_BROADCAST_PACE = 0.75;

// 7:00 minor penalty, 10:00 major brawl penalty, 10:00 House of Healing villager sub, 10:00 150% healed boost & 2:30 Big Ben dazed timer
export const PENALTY_GAME_CLOCK_SECONDS = 420;
export const MAJOR_PENALTY_GAME_CLOCK_SECONDS = 600;
export const HEALING_GAME_CLOCK_SECONDS = 600;
export const HEALED_BOOST_GAME_CLOCK_SECONDS = 600;
export const BIG_BEN_DAZED_GAME_CLOCK_SECONDS = 150;

const STANDARD_REFEREE_BY_RACE = {
  man: [
    { name: 'Barliman Butterbur', race: 'man', skin: '#efd2bd', hairColor: '#5d4037', beardColor: '#6d4c41' },
    { name: 'Erkenbrand of Westfold', race: 'man', skin: '#f0d4be', hairColor: '#d4af37', beardColor: '#c5a028' },
    { name: 'Ingold of Gondor', race: 'man', skin: '#ebd0ba', hairColor: '#263238', beardColor: '#37474f' },
    { name: 'Hirgon of Minas Tirith', race: 'man', skin: '#edd1bc', hairColor: '#3e2723', beardColor: null }
  ],
  elf: [
    { name: 'Glorfindel of Rivendell', race: 'elf', skin: '#f7e4d4', hairColor: '#fde047', beardColor: null },
    { name: 'Erestor of Imladris', race: 'elf', skin: '#f5e1cf', hairColor: '#1e293b', beardColor: null },
    { name: 'Galdor of the Havens', race: 'elf', skin: '#f4dfd0', hairColor: '#4e342e', beardColor: null },
    { name: 'Orophin of Lorien', race: 'elf', skin: '#f6e3d2', hairColor: '#e2e8f0', beardColor: null }
  ],
  dwarf: [
    { name: 'Narvi of Khazad-dum', race: 'dwarf', skin: '#eac2a6', hairColor: '#3e2723', beardColor: '#4e342e' },
    { name: 'Frerin of Erebor', race: 'dwarf', skin: '#ecc6aa', hairColor: '#b45309', beardColor: '#92400e' },
    { name: 'Gror of Iron Hills', race: 'dwarf', skin: '#e6be9f', hairColor: '#78350f', beardColor: '#78350f' },
    { name: 'Fundin Stonebeard', race: 'dwarf', skin: '#ebd0ba', hairColor: '#cbd5e1', beardColor: '#cbd5e1' }
  ],
  hobbit: [
    { name: 'Fredegar Bolger', race: 'hobbit', skin: '#f2d3bc', hairColor: '#795548', beardColor: null },
    { name: 'Farmer Maggot', race: 'hobbit', skin: '#e8c3a8', hairColor: '#6d4c41', beardColor: null },
    { name: 'Odo Proudfoot', race: 'hobbit', skin: '#f0d0b8', hairColor: '#8d6e63', beardColor: null },
    { name: 'Hamfast Tolman', race: 'hobbit', skin: '#efd2bd', hairColor: '#5d4037', beardColor: null }
  ]
};

const WIZARD_REFEREE_POOL = [
  { name: 'Radagast the Brown', race: 'wizard', skin: '#ebd0ba', hairColor: '#bcaaa4', beardColor: '#bcaaa4', robeColor: '#5d4037', hatColor: '#4e342e', staffGlow: '#7ef9ff' },
  { name: 'Gandalf the Grey', race: 'wizard', skin: '#eed4be', hairColor: '#d7dde5', beardColor: '#d7dde5', robeColor: '#607d8b', hatColor: '#455a64', staffGlow: '#9be7ff' },
  { name: 'Saruman the White', race: 'wizard', skin: '#f0dac8', hairColor: '#f5f7fa', beardColor: '#eceff1', robeColor: '#cfd8dc', hatColor: '#b0bec5', staffGlow: '#b388ff' },
  { name: 'Alatar the Blue', race: 'wizard', skin: '#e8ccb6', hairColor: '#cfd8dc', beardColor: '#cfd8dc', robeColor: '#1e4d7b', hatColor: '#153a5e', staffGlow: '#64d8ff' },
  { name: 'Pallando the Blue', race: 'wizard', skin: '#e6c9b2', hairColor: '#b0bec5', beardColor: '#b0bec5', robeColor: '#24587a', hatColor: '#1a425c', staffGlow: '#80e5ff' }
];

const STICK_PENALTY_CALLS = ['Tripping', 'Hooking', 'Slashing'];
const PHYSICAL_PENALTY_CALLS = ['Roughing', 'Boarding', 'Charging', 'Cross-Checking'];

export function ensurePlayerGameStats(player) {
  if (!player.gameStats) {
    player.gameStats = {
      goals: 0,
      assists: 0,
      primaryAssists: 0,
      secondaryAssists: 0,
      points: 0,
      shots: 0,
      hits: 0,
      takeaways: 0,
      turnovers: 0,
      pim: 0,
      penalties: 0,
      saves: 0,
      shotsAgainst: 0,
      goalsAgainst: 0
    };
  } else {
    if (typeof player.gameStats.pim !== 'number') player.gameStats.pim = 0;
    if (typeof player.gameStats.penalties !== 'number') player.gameStats.penalties = 0;
  }
  return player.gameStats;
}

function makeRefereeInstance(spec, isWizard, slotIdx) {
  const startX = slotIdx === 0 ? 74 : 126;
  return {
    id: `REF${slotIdx + 1}`,
    slotIdx,
    type: isWizard ? 'wizard' : 'standard',
    name: spec.name,
    race: spec.race,
    skin: spec.skin,
    hairColor: spec.hairColor,
    beardColor: spec.beardColor,
    robeColor: spec.robeColor || '#1e293b',
    hatColor: spec.hatColor || '#111827',
    staffGlow: spec.staffGlow || '#7ef9ff',
    x: startX,
    y: 5.6,
    vx: 0,
    vy: 0,
    facing: Math.PI * 0.5,
    armRaised: false,
    castTimer: 0
  };
}

export function ensureMatchReferee(state) {
  ensureMatchJerseys(state);
  const craziness = resolveCrazinessLevel(state);
  if (
    !state.refereeForceType &&
    craziness === 0 &&
    state.referee &&
    state.referee.type === 'wizard' &&
    !(Array.isArray(state.players) && state.players.some(p => p && p.penaltyState === 'lightning'))
  ) {
    state.referees = null;
    state.referee = null;
  }
  if (
    Array.isArray(state.referees) &&
    state.referees.length >= 2 &&
    state.referee &&
    (!state.refereeForceType || state.referee.type === state.refereeForceType)
  ) {
    return state.referee;
  }
  // Support custom test harness overriding `state.referee` directly: mirror into a 2-referee crew of same type/race!
  if (state.referee && (!Array.isArray(state.referees) || state.referees.length === 0)) {
    const r0 = state.referee;
    const isWiz = r0.type === 'wizard';
    let partnerSpec;
    if (isWiz) {
      partnerSpec = WIZARD_REFEREE_POOL.find(w => w.name !== r0.name) || WIZARD_REFEREE_POOL[0];
    } else {
      const raceKey = STANDARD_REFEREE_BY_RACE[r0.race] ? r0.race : 'man';
      const list = STANDARD_REFEREE_BY_RACE[raceKey];
      partnerSpec = list.find(s => s.name !== r0.name) || list[0];
    }
    const r1 = makeRefereeInstance(partnerSpec, isWiz, 1);
    r0.slotIdx = 0;
    state.referees = [r0, r1];
    return state.referee;
  }

  const forced = state.refereeForceType;
  const isWizard = forced ? forced === 'wizard' : (craziness >= 1 && Math.random() < 0.15);

  const busyNames = new Set();
  if (state.coaches) {
    for (const k of Object.keys(state.coaches)) {
      if (state.coaches[k] && state.coaches[k].name) busyNames.add(state.coaches[k].name.toLowerCase());
    }
  }
  if (state.teamCoaches) {
    for (const k of Object.keys(state.teamCoaches)) {
      const cname = String(state.teamCoaches[k] || '').trim().toLowerCase();
      if (cname) {
        busyNames.add(cname);
        for (const w of WIZARD_REFEREE_POOL) {
          if (w.name.toLowerCase().includes(cname)) busyNames.add(w.name.toLowerCase());
        }
      }
    }
  }
  if (Array.isArray(state.players)) {
    for (const pl of state.players) {
      if (pl && pl.name) busyNames.add(pl.name.toLowerCase());
    }
  }

  let pair;
  if (isWizard) {
    const avail = WIZARD_REFEREE_POOL.filter(w => !busyNames.has(w.name.toLowerCase()));
    const pool = avail.length >= 2 ? [...avail] : [...WIZARD_REFEREE_POOL];
    const i1 = Math.floor(Math.random() * pool.length);
    const first = pool.splice(i1, 1)[0];
    const second = pool[Math.floor(Math.random() * pool.length)];
    pair = [first, second];
  } else {
    const races = ['man', 'elf', 'dwarf', 'hobbit'];
    const chosenRace = races[Math.floor(Math.random() * races.length)];
    const avail = STANDARD_REFEREE_BY_RACE[chosenRace].filter(r => !busyNames.has(r.name.toLowerCase()));
    const pool = avail.length >= 2 ? [...avail] : [...STANDARD_REFEREE_BY_RACE[chosenRace]];
    const i1 = Math.floor(Math.random() * pool.length);
    const first = pool.splice(i1, 1)[0];
    const second = pool[Math.floor(Math.random() * pool.length)];
    pair = [first, second];
  }

  state.referees = [
    makeRefereeInstance(pair[0], isWizard, 0),
    makeRefereeInstance(pair[1], isWizard, 1)
  ];
  state.referee = state.referees[0];
  return state.referee;
}

export function flushReadyHealedBenchSwaps(state, onLog = null) {
  if (!state || !Array.isArray(state.players)) return false;
  let swapped = false;
  for (const p of state.players) {
    if (
      p &&
      p.isEmergencyVillager &&
      (p.readyForBenchSwap || (p.healingClock || 0) <= 0) &&
      !isPlayerPenalized(p) &&
      !isPlayerShatteredOnIce(p)
    ) {
      if (restoreHealedPlayerFromSub(state, p, onLog)) {
        swapped = true;
      }
    }
  }
  return swapped;
}

export function applyPenaltyFaceoffOverrides(state) {
  if (!state || !Array.isArray(state.players)) return;
  if (state.phase !== 'play') {
    flushReadyHealedBenchSwaps(state, null);
  }
  const teams = Array.from(new Set(state.players.filter(p => p && !p.isRingDude).map(p => p.team)));
  const isOutForDraw = p =>
    !p ||
    p.isRingDude ||
    isPlayerUnavailable(p) ||
    Boolean(p.knockedOutByBigBen && (p.knockdownTimer || 0) > 0);
  const dot = state.nextFaceoffDot || FACEOFF_DOTS.center || { x: 100, y: 50 };
  const fx = dot.x ?? 100;
  const fy = dot.y ?? 50;
  const inSign = fy < 50 ? 1 : -1;
  const wingSign = state._faceoffWingSign === -1 ? -1 : 1;

  const placeAt = (pl, px, py, facing) => {
    if (!pl) return;
    pl.x = px;
    pl.y = py;
    pl.targetX = px;
    pl.targetY = py;
    pl.vx = 0;
    pl.vy = 0;
    pl.facing = facing;
  };

  for (const p of state.players) {
    if (p) p.isDrawTaker = false;
  }

  for (const team of teams) {
    const isLeft = isLeftSide(team);
    const drawFacing = isLeft ? 0 : Math.PI;
    const goalie = state.players.find(p => p && !p.isRingDude && p.team === team && p.isGoalie);
    if (goalie && !isPlayerUnavailable(goalie)) {
      placeAt(goalie, isLeft ? (RINK.GOAL_LEFT_X + 3.8) : (RINK.GOAL_RIGHT_X - 3.8), 50.0, drawFacing);
    }

    const activeSkaters = state.players.filter(
      p => p && !p.isRingDude && p.team === team && !p.isGoalie && !isOutForDraw(p)
    );
    if (activeSkaters.length === 0) continue;

    // Exact deterministic draw & formation spots computed directly from `dot`
    const isCenterDot = fx >= 60 && fx <= 140;
    const drawX = isCenterDot ? (isLeft ? 94.8 : 105.2) : (isLeft ? fx - 4.8 : fx + 4.8);
    const drawY = fy;

    const drawTaker =
      activeSkaters.find(p => p.role === 'C') ||
      activeSkaters.find(p => p.role === 'F') ||
      activeSkaters[0];
    drawTaker.isDrawTaker = true;
    placeAt(drawTaker, drawX, drawY, drawFacing);

    const rem = activeSkaters.filter(p => p.id !== drawTaker.id);
    if (rem.length >= 2) {
      // Full-strength 3v3 formation: 1 draw-taker at dot + 1 circle winger + 1 goal-side/point defender
      const winger = rem.find(p => p.role === 'F') || rem[0];
      const pointD = rem.find(p => p.id !== winger.id) || rem[1];
      let wx, wy, dx, dy;
      if (fx < 60) {
        if (isLeft) {
          dx = clamp(fx - 12.0, 24.5, 50.0);
          dy = clamp(fy + inSign * 13.5, 14.0, 86.0);
          wx = fx - 3.5;
          wy = clamp(fy + inSign * 16.5, 12.0, 88.0);
        } else {
          wx = fx + 5.5;
          wy = clamp(fy + inSign * 16.5, 12.0, 88.0);
          dx = fx + 22.0;
          dy = clamp(fy + inSign * 10.0, 14.0, 86.0);
        }
      } else if (fx > 140) {
        if (isLeft) {
          wx = fx - 5.5;
          wy = clamp(fy + inSign * 16.5, 12.0, 88.0);
          dx = fx - 22.0;
          dy = clamp(fy + inSign * 10.0, 14.0, 86.0);
        } else {
          dx = clamp(fx + 12.0, 150.0, 175.5);
          dy = clamp(fy + inSign * 13.5, 14.0, 86.0);
          wx = fx + 3.5;
          wy = clamp(fy + inSign * 16.5, 12.0, 88.0);
        }
      } else {
        wx = isLeft ? 86.5 : 113.5;
        wy = clamp(fy + (isLeft ? -1 : 1) * wingSign * 17.5, 14.0, 86.0);
        dx = isLeft ? 74.0 : 126.0;
        dy = clamp(fy + (isLeft ? 1 : -1) * wingSign * 9.0, 14.0, 86.0);
      }
      placeAt(winger, wx, wy, drawFacing);
      placeAt(pointD, dx, dy, drawFacing);
      for (let extraIdx = 2; extraIdx < rem.length; extraIdx++) {
        placeAt(rem[extraIdx], dx, clamp(dy + (extraIdx - 1) * 7.5, 12.0, 88.0), drawFacing);
      }
    } else if (rem.length === 1) {
      // 2v3 Penalty Kill (or 2v2): 1 draw-taker at the dot + 1 defender positioned goal-side between dot and own net!
      const slotDefender = rem[0];
      let defX, defY;
      if (fx < 60) {
        defX = isLeft ? clamp(fx - 12.0, 24.5, 50.0) : (fx + 22.0);
        defY = isLeft ? clamp(fy + inSign * 13.5, 14.0, 86.0) : clamp(fy + inSign * 10.0, 14.0, 86.0);
      } else if (fx > 140) {
        defX = isLeft ? (fx - 22.0) : clamp(fx + 12.0, 150.0, 175.5);
        defY = isLeft ? clamp(fy + inSign * 10.0, 14.0, 86.0) : clamp(fy + inSign * 13.5, 14.0, 86.0);
      } else {
        defX = isLeft ? 78.0 : 122.0;
        defY = 50.0;
      }
      placeAt(slotDefender, defX, defY, drawFacing);
    }
  }

  for (const p of state.players) {
    if (!p || p.isRingDude) continue;
    if (p.practiceInactive) {
      const benchOffX = isLeftSide(p.team) ? 75.0 : 125.0;
      placeAt(p, benchOffX, -22.0, Math.PI * 0.5);
      p.aiTag = 'OFF ICE';
      p.aiDetail = 'Deactivated in Practice Mode';
      continue;
    }
    if (p.penaltyState === 'box' && p.penaltyClock > 0) {
      const boxX = isLeftSide(p.team) ? 94.0 : 106.0;
      placeAt(p, boxX, -3.8, Math.PI * 0.5);
      p.aiTag = 'SIN BIN';
      p.aiDetail = `Serving ${p.penaltyCall || 'Minor'} penalty in box`;
    } else if (p.penaltyState === 'lightning' && p.penaltyClock > 0) {
      let zx = Number.isFinite(p.freezeX) ? p.freezeX : p.x;
      let zy = Number.isFinite(p.freezeY) ? p.freezeY : p.y;
      const zDist = Math.hypot(zx - fx, zy - fy);
      if (zDist < 15.0) {
        const ang = zDist > 0.2 ? Math.atan2(zy - fy, zx - fx) : -0.75;
        zx = clamp(fx + Math.cos(ang) * 16.2, 18.5, 181.5);
        zy = clamp(fy + Math.sin(ang) * 16.2, 12.0, 88.0);
        p.freezeX = zx;
        p.freezeY = zy;
      }
      placeAt(p, zx, zy, p.facing || 0);
      p.aiTag = '⚡ ZAPPED!';
      p.aiDetail = `Immobilized on ice (${p.penaltyCall || 'Minor'})`;
    } else if (p.knockedOutByBigBen && (p.knockdownTimer || 0) > 0) {
      let kx = Number.isFinite(p.knockedOutX) ? p.knockedOutX : p.x;
      let ky = Number.isFinite(p.knockedOutY) ? p.knockedOutY : p.y;
      const dx = kx - fx;
      const dy = ky - fy;
      const dist = Math.hypot(dx, dy);
      if (dist < 15.0) {
        const ang = dist > 0.2 ? Math.atan2(dy, dx) : 0.7;
        kx = clamp(fx + Math.cos(ang) * 16.2, 18.5, 181.5);
        ky = clamp(fy + Math.sin(ang) * 16.2, 10.0, 90.0);
        p.knockedOutX = kx;
        p.knockedOutY = ky;
      }
      placeAt(p, kx, ky, p.facing || 0);
      p.aiTag = '💫 KNOCKED OUT!';
      p.aiDetail = 'Knocked out cold after bumping into Big Ben!';
    }
  }
}

export const DESTRUCTION_VARIETIES = [
  'classic_shatter',
  'pancake_flatten',
  'sky_launch',
  'ice_drill_bury',
  'tornado_yard_sale'
];

export function pickDestructionVariety(preferredPool = null) {
  const pool = Array.isArray(preferredPool) && preferredPool.length > 0
    ? preferredPool
    : DESTRUCTION_VARIETIES;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function getDestructionTag(kind) {
  if (kind === 'pancake_flatten') return '🥞 PANCAKED!';
  if (kind === 'sky_launch') return '🚀 LAUNCHED!';
  if (kind === 'ice_drill_bury') return '🕳️ PLANTED IN ICE!';
  if (kind === 'tornado_yard_sale') return '🌪️ YARD SALE!';
  return '💥 SHATTERED!';
}

export function createShatterPieces(victim, nx, ny, closingSpeed = 38, destructionKind = 'classic_shatter') {
  const lx = -ny;
  const ly = nx;
  const baseSpd = clamp(closingSpeed * 0.34, 9.5, 16.5);
  const specs = [
    { part: 'torso', offF: 0.15, offL: 0.0,   z: 3.1, spdM: 0.56, latM: 0.08,  vz: 5.2,  spin: 4.8,  radius: 0.92 },
    { part: 'head',  offF: 0.55, offL: 0.22,  z: 4.9, spdM: 0.86, latM: 0.42,  vz: 10.4, spin: 9.6,  radius: 0.72 },
    { part: 'armL',  offF: 0.05, offL: -1.35, z: 3.7, spdM: 0.76, latM: -0.78, vz: 8.2,  spin: 10.4, radius: 0.44 },
    { part: 'armR',  offF: 0.05, offL: 1.35,  z: 3.7, spdM: 0.76, latM: 0.78,  vz: 8.2,  spin: 10.4, radius: 0.44 },
    { part: 'legL',  offF: -0.35, offL: -0.85, z: 1.6, spdM: 0.62, latM: -0.58, vz: 4.8,  spin: 7.8,  radius: 0.50 },
    { part: 'legR',  offF: -0.35, offL: 0.85,  z: 1.6, spdM: 0.62, latM: 0.58,  vz: 4.8,  spin: 7.8,  radius: 0.50 },
    { part: 'stick', offF: 0.75, offL: 1.75,  z: 2.1, spdM: 1.08, latM: 0.88,  vz: 7.4,  spin: 12.2, radius: 0.22 }
  ];

  const baseX = clamp(victim.x, 12, 188);
  const baseY = clamp(victim.y, 8, 92);
  const faceAng = Math.atan2(ny, nx);

  // VARIETY 2: Looney-Tunes Steamroller Pancake Flatten (squashed paper-thin flat onto the ice!)
  if (destructionKind === 'pancake_flatten') {
    const flatLayout = {
      torso: { f: 0.0,   l: 0.0,   rx: Math.PI * 0.5, rz: 0.0 },
      head:  { f: 1.95,  l: 0.0,   rx: Math.PI * 0.5, rz: 0.0 },
      armL:  { f: 0.65,  l: -1.85, rx: Math.PI * 0.5, rz: 0.55 },
      armR:  { f: 0.65,  l: 1.85,  rx: Math.PI * 0.5, rz: -0.55 },
      legL:  { f: -2.05, l: -0.95, rx: Math.PI * 0.5, rz: 0.25 },
      legR:  { f: -2.05, l: 0.95,  rx: Math.PI * 0.5, rz: -0.25 }
    };
    return specs.map(sp => {
      if (sp.part === 'stick') {
        return {
          part: 'stick',
          x: clamp(baseX + nx * 1.1 + lx * 1.9, 8, 192),
          y: clamp(baseY + ny * 1.1 + ly * 1.9, 6, 94),
          z: 2.2,
          vx: (nx * 0.6 + lx * 0.9) * baseSpd * 1.1,
          vy: (ny * 0.6 + ly * 0.9) * baseSpd * 1.1,
          vz: 13.5,
          rx: 0.3,
          ry: faceAng,
          rz: 0.4,
          vrx: 11.0,
          vry: 9.0,
          vrz: 12.0,
          sx: 1, sy: 1, sz: 1,
          radius: 0.22
        };
      }
      const fl = flatLayout[sp.part] || flatLayout.torso;
      return {
        part: sp.part,
        x: clamp(baseX + nx * fl.f + lx * fl.l, 10, 190),
        y: clamp(baseY + ny * fl.f + ly * fl.l, 7, 93),
        z: 0.07,
        vx: nx * 3.5,
        vy: ny * 3.5,
        vz: 0,
        rx: fl.rx,
        ry: faceAng,
        rz: fl.rz,
        vrx: 0,
        vry: 0,
        vrz: 0,
        sx: 1.52,
        sy: 0.10,
        sz: 1.46,
        pinnedFlat: true,
        radius: sp.radius
      };
    });
  }

  // VARIETY 3: Orbital Uppercut / Hip-Check Sky Launch (soars 26+ ft into the rafters spinning end-over-end, then bursts on landing!)
  if (destructionKind === 'sky_launch') {
    const launchVx = clamp(nx * 10.5 + (Math.random() - 0.5) * 4.0, -18, 18);
    const launchVy = clamp(ny * 10.5 + (Math.random() - 0.5) * 4.0, -18, 18);
    const launchVz = 38.5 + Math.random() * 4.5;
    return specs.map(sp => {
      if (sp.part === 'stick') {
        return {
          part: 'stick',
          x: clamp(baseX + lx * 1.5, 8, 192),
          y: clamp(baseY + ly * 1.5, 6, 94),
          z: 2.4,
          vx: lx * 14.0,
          vy: ly * 14.0,
          vz: 18.0,
          rx: 0.2, ry: faceAng, rz: 0.4,
          vrx: 14, vry: 11, vrz: 13,
          sx: 1, sy: 1, sz: 1,
          radius: 0.22
        };
      }
      return {
        part: sp.part,
        x: clamp(baseX + nx * sp.offF * 0.7 + lx * sp.offL * 0.7, 10, 190),
        y: clamp(baseY + ny * sp.offF * 0.7 + ly * sp.offL * 0.7, 7, 93),
        z: sp.z + 1.2,
        vx: launchVx,
        vy: launchVy,
        vz: launchVz,
        rx: 0,
        ry: faceAng,
        rz: 0,
        vrx: 11.5,
        vry: 7.2,
        vrz: 5.4,
        sx: 1, sy: 1, sz: 1,
        clusterAirborne: true,
        localOffF: sp.offF * 0.85,
        localOffL: sp.offL * 0.85,
        localOffZ: sp.z - 2.9,
        burstLatM: sp.latM,
        burstSpdM: sp.spdM,
        radius: sp.radius
      };
    });
  }

  // VARIETY 4: Cartoon Ostrich / Lawn-Dart Bury (planted upside-down head-first in an ice crater with legs kicking straight up!)
  if (destructionKind === 'ice_drill_bury') {
    const craterX = clamp(baseX + nx * 1.8, 13, 187);
    const craterY = clamp(baseY + ny * 1.8, 9, 91);
    const drillLayout = {
      head:  { f: 0.0,   l: 0.0,   z: 0.14, rx: Math.PI,        rz: 0.0,   legsUp: false },
      torso: { f: -0.10, l: 0.0,   z: 1.15, rx: Math.PI * 0.96, rz: 0.04,  legsUp: false },
      armL:  { f: 0.15,  l: -1.18, z: 0.30, rx: Math.PI * 0.55, rz: 0.45,  legsUp: false },
      armR:  { f: 0.15,  l: 1.18,  z: 0.30, rx: Math.PI * 0.55, rz: -0.45, legsUp: false },
      legL:  { f: -0.18, l: -0.62, z: 2.68, rx: Math.PI,        rz: 0.14,  legsUp: true },
      legR:  { f: -0.18, l: 0.62,  z: 2.68, rx: Math.PI,        rz: -0.14, legsUp: true }
    };
    return specs.map(sp => {
      if (sp.part === 'stick') {
        return {
          part: 'stick',
          x: clamp(craterX + nx * 1.2 + lx * 1.6, 8, 192),
          y: clamp(craterY + ny * 1.2 + ly * 1.6, 6, 94),
          z: 2.2,
          vx: (nx * 0.8 + lx * 0.7) * baseSpd * 1.2,
          vy: (ny * 0.8 + ly * 0.7) * baseSpd * 1.2,
          vz: 12.5,
          rx: 0.2, ry: faceAng, rz: 0.3,
          vrx: 12, vry: 10, vrz: 13,
          sx: 1, sy: 1, sz: 1,
          radius: 0.22
        };
      }
      const dl = drillLayout[sp.part] || drillLayout.torso;
      return {
        part: sp.part,
        x: clamp(craterX + nx * dl.f + lx * dl.l, 11, 189),
        y: clamp(craterY + ny * dl.f + ly * dl.l, 8, 92),
        z: dl.z,
        vx: 0,
        vy: 0,
        vz: 0,
        rx: dl.rx,
        ry: faceAng,
        rz: dl.rz,
        vrx: 0,
        vry: 0,
        vrz: 0,
        sx: 1, sy: 1, sz: 1,
        buriedAnchor: true,
        buriedLegsUp: dl.legsUp,
        radius: sp.radius
      };
    });
  }

  // VARIETY 5: Tornado Yard-Sale Cyclone (spins at 36 rad/s for ~0.62s then flings all 7 pieces radially 360° across the rink!)
  if (destructionKind === 'tornado_yard_sale') {
    return specs.map((sp, idx) => ({
      part: sp.part,
      x: clamp(baseX + nx * sp.offF * 0.5 + lx * sp.offL * 0.5, 10, 190),
      y: clamp(baseY + ny * sp.offF * 0.5 + ly * sp.offL * 0.5, 7, 93),
      z: sp.z,
      vx: nx * 11.0,
      vy: ny * 11.0,
      vz: 0,
      rx: 0,
      ry: faceAng,
      rz: 0,
      vrx: 0,
      vry: 38.0,
      vrz: 0,
      sx: 1, sy: 1, sz: 1,
      tornadoFuse: 0.62,
      tornadoPhase: (idx / specs.length) * Math.PI * 2,
      tornadoOrbitR: sp.part === 'torso' ? 0.15 : (sp.part === 'head' ? 0.35 : 1.05),
      tornadoBaseZ: sp.z,
      radius: sp.radius
    }));
  }

  // VARIETY 1 (Default): Classic 7-Piece Forward Shatter Explosion
  return specs.map(sp => {
    const jitterAng = (Math.random() - 0.5) * 0.56;
    const ca = Math.cos(jitterAng);
    const sa = Math.sin(jitterAng);
    const dirX = nx * ca - ny * sa;
    const dirY = nx * sa + ny * ca;
    const spd = baseSpd * sp.spdM * (0.86 + Math.random() * 0.28);
    const latPush = baseSpd * sp.latM * (0.80 + Math.random() * 0.42);
    return {
      part: sp.part,
      x: clamp(victim.x + nx * sp.offF + lx * sp.offL, 8, 192),
      y: clamp(victim.y + ny * sp.offF + ly * sp.offL, 6, 94),
      z: sp.z,
      vx: dirX * spd + lx * latPush + (victim.vx || 0) * 0.14,
      vy: dirY * spd + ly * latPush + (victim.vy || 0) * 0.14,
      vz: sp.vz * (0.86 + Math.random() * 0.30),
      rx: (Math.random() - 0.5) * 0.5,
      ry: victim.facing || 0,
      rz: (Math.random() - 0.5) * 0.5,
      vrx: (Math.random() - 0.5) * 2 * sp.spin,
      vry: (Math.random() - 0.5) * 2 * sp.spin,
      vrz: (Math.random() - 0.5) * 2 * sp.spin,
      sx: 1, sy: 1, sz: 1,
      radius: sp.radius
    };
  });
}

export function createHighEnergyPunchPieces(victim, nx, ny) {
  const lx = -ny;
  const ly = nx;
  const specs = [
    { part: 'torso', offF: 0.25, offL: 0.0,   z: 3.4, fwdSpd: 44.0, latSpd: 4.0,   vz: 19.5, spin: 22.0, radius: 0.92 },
    { part: 'head',  offF: 0.65, offL: 0.20,  z: 5.1, fwdSpd: 64.0, latSpd: 14.0,  vz: 31.0, spin: 34.0, radius: 0.72 },
    { part: 'armL',  offF: 0.15, offL: -1.35, z: 3.9, fwdSpd: 54.0, latSpd: -32.0, vz: 25.0, spin: 32.0, radius: 0.44 },
    { part: 'armR',  offF: 0.15, offL: 1.35,  z: 3.9, fwdSpd: 54.0, latSpd: 32.0,  vz: 25.0, spin: 32.0, radius: 0.44 },
    { part: 'legL',  offF: -0.25, offL: -0.90, z: 1.8, fwdSpd: 46.0, latSpd: -24.0, vz: 18.0, spin: 26.0, radius: 0.50 },
    { part: 'legR',  offF: -0.25, offL: 0.90,  z: 1.8, fwdSpd: 46.0, latSpd: 24.0,  vz: 18.0, spin: 26.0, radius: 0.50 },
    { part: 'stick', offF: 0.80, offL: 1.75,  z: 2.5, fwdSpd: 68.0, latSpd: 28.0,  vz: 29.0, spin: 38.0, radius: 0.22 }
  ];
  return specs.map(sp => {
    const jitterAng = (Math.random() - 0.5) * 0.55;
    const ca = Math.cos(jitterAng);
    const sa = Math.sin(jitterAng);
    const dirX = nx * ca - ny * sa;
    const dirY = nx * sa + ny * ca;
    const fSpd = sp.fwdSpd * (0.90 + Math.random() * 0.24);
    const lSpd = sp.latSpd * (0.85 + Math.random() * 0.35);
    return {
      part: sp.part,
      x: clamp(victim.x + nx * sp.offF + lx * sp.offL, 8, 192),
      y: clamp(victim.y + ny * sp.offF + ly * sp.offL, 6, 94),
      z: sp.z,
      vx: dirX * fSpd + lx * lSpd,
      vy: dirY * fSpd + ly * lSpd,
      vz: sp.vz * (0.88 + Math.random() * 0.28),
      rx: (Math.random() - 0.5) * 0.8,
      ry: victim.facing || 0,
      rz: (Math.random() - 0.5) * 0.8,
      vrx: (Math.random() - 0.5) * 2 * sp.spin,
      vry: (Math.random() - 0.5) * 2 * sp.spin,
      vrz: (Math.random() - 0.5) * 2 * sp.spin,
      sx: 1, sy: 1, sz: 1,
      highEnergyBounce: true,
      radius: sp.radius
    };
  });
}

export function triggerCleanShatterHit(hitter, victim, nx, ny, closingSpeed, state, onLog, opts = {}) {
  if (resolveCrazinessLevel(state) < 1) return false;
  if (!hitter || !victim || hitter.isGoalie || victim.isGoalie) return false;
  if (isPlayerUnavailable(hitter) || isPlayerUnavailable(victim)) return false;
  if (victim.isEmergencyVillager || (victim.healingClock || 0) > 0) return false;
  if ((state.shatterCooldown || 0) > 0 || (state.cleanShatterCount || 0) >= 2) return false;
  // Never allow two players shattered at the exact same moment, nor leave a team with < 2 active skaters
  if (state.players.some(p => isPlayerShatteredOnIce(p))) return false;
  const activeTeammatesAfter = state.players.filter(
    p => p.team === victim.team && !p.isGoalie && p.id !== victim.id && !isPlayerUnavailable(p)
  ).length;
  if (activeTeammatesAfter < 2) return false;

  const destructionKind = (opts && DESTRUCTION_VARIETIES.includes(opts.destructionKind))
    ? opts.destructionKind
    : pickDestructionVariety();

  state.shatterCooldown = 145.0 / getSimPaceScale(state);
  state.crazyEventCooldown = Math.max(state.crazyEventCooldown || 0, 52.0 / getSimPaceScale(state));
  state.cleanShatterCount = (state.cleanShatterCount || 0) + 1;
  const destination = selectHealingDestination(victim);
  const villagerSpec = pickEmergencyVillagerSpec(victim.teamId || victim.team, victim, state.cleanShatterCount);

  addPlayerFeudHeat(state, hitter, victim, 28, { kind: 'clean_shatter_hit' });
  if (!state.lastShatteredTeammate) state.lastShatteredTeammate = {};
  state.lastShatteredTeammate[victim.team] = {
    culpritId: hitter.id,
    culpritName: hitter.name,
    victimId: victim.id,
    victimName: victim.name
  };
  for (const mate of state.players) {
    if (mate && mate.team === victim.team && mate.id !== victim.id && !mate.isGoalie && !mate.isEmergencyVillager) {
      addPlayerFeudHeat(state, hitter, mate, 24, { kind: 'big_hit' });
    }
  }

  victim.shatteredState = 'on_ice';
  victim.destructionKind = destructionKind;
  victim.shatteredOnIceTimer = 0;
  victim._stoppageSequenceLaunched = false;
  victim.knockdownTimer = 0;
  victim.slapWindupTimer = 0;
  victim.humanSlapCharging = false;
  victim.pickupCooldown = 2.0;
  victim.vx = 0;
  victim.vy = 0;
  victim.shatterPieces = createShatterPieces(victim, nx, ny, closingSpeed, destructionKind);
  victim.shatteredMeta = {
    seq: state.cleanShatterCount,
    destructionKind,
    hitterId: hitter.id,
    hitterName: hitter.name,
    hitterTeam: hitter.team,
    victimId: victim.id,
    victimName: victim.name,
    victimNum: victim.num,
    victimTeam: victim.team,
    victimTeamName: (state.teamNames && state.teamNames[victim.team]) || victim.team,
    hitterTeamName: (state.teamNames && state.teamNames[hitter.team]) || hitter.team,
    impactX: victim.x,
    impactY: victim.y,
    closingSpeed: Math.round(closingSpeed),
    destination,
    villagerSpec
  };
  victim.aiTag = getDestructionTag(destructionKind);
  victim.aiDetail = `Destroyed (${destructionKind}) by ${hitter.name}'s clean hit — out until stoppage!`;

  hitter.vx *= 0.38;
  hitter.vy *= 0.38;
  hitter.hitAnimTimer = 0.55;
  hitter.aiTag = '💥 MONSTER HIT!';
  hitter.aiDetail = `Clean check destroyed ${victim.name}!`;

  if (state.stats) {
    if (state.stats.hits) state.stats.hits[hitter.team] = (state.stats.hits[hitter.team] || 0) + 1;
    if (state.puck && state.puck.owner === victim && state.stats.steals) {
      state.stats.steals[hitter.team] = (state.stats.steals[hitter.team] || 0) + 1;
    }
  }
  ensurePlayerGameStats(hitter).hits++;
  if (state.puck && state.puck.owner === victim) {
    ensurePlayerGameStats(hitter).takeaways++;
    ensurePlayerGameStats(victim).turnovers++;
    state.puck.owner = null;
    const popAng = Math.atan2(ny, nx) + (Math.random() - 0.5) * 1.35;
    state.puck.vx = Math.cos(popAng) * 42;
    state.puck.vy = Math.sin(popAng) * 42;
    state.puck.isShot = false;
    state.puck.isSlapshot = false;
    state.puck.passTargetId = null;
  }

  const nearBoards = victim.y < 15 || victim.y > 85 || victim.x < 19 || victim.x > 181;
  if (state.sfx) state.sfx.bodyCheck(Math.max(closingSpeed, 46), nearBoards);
  if (onLog) {
    let hitLog;
    if (destructionKind === 'pancake_flatten') {
      hitLog = `🥞 STEAMROLLED FLAT!! ${hitter.name} flattens ${victim.name} like a paper-thin cartoon pancake straight onto the ice — skaters keep playing right over ${victim.name} until the whistle!`;
    } else if (destructionKind === 'sky_launch') {
      hitLog = `🚀 ORBITAL LAUNCH!! ${hitter.name} catches ${victim.name} with a colossal clean check that launches ${victim.name} spinning 25 feet up into the rafters before crashing apart on the ice as play continues!`;
    } else if (destructionKind === 'ice_drill_bury') {
      hitLog = `🕳️ PLANTED IN THE ICE!! ${hitter.name} drives ${victim.name} head-first upside-down straight into an ice crater — ${victim.name}'s skates are kicking straight up in the air while play continues!`;
    } else if (destructionKind === 'tornado_yard_sale') {
      hitLog = `🌪️ YARD-SALE CYCLONE!! ${hitter.name} spins ${victim.name} like a supersonic top until ${victim.name}'s gear and limbs explode outward in a 360-degree yard sale while play continues!`;
    } else {
      hitLog = `💥 EARTH-SHATTERING CLEAN HIT! ${hitter.name} levels ${victim.name} with a thunderous legal shoulder check — ${victim.name} breaks apart into head, torso, arms & legs across the ice while play continues!`;
    }
    onLog(hitLog, hitter.team, true);
  }
  if (typeof state._onShatterEventHook === 'function') {
    state._onShatterEventHook({
      stage: 'live_hit',
      hitter,
      victim,
      meta: victim.shatteredMeta
    });
  }
  const playedAllyMedic = triggerQuoteEvent(state, {
    tag: 'shatter_witness_ally',
    actor: victim,
    excludeActor: true,
    target: victim,
    partner: victim,
    team: victim.team,
    allowReferee: true,
    allowCoach: true,
    allowTeammates: true,
    chance: 0.90
  });
  if (!playedAllyMedic) {
    triggerQuoteEvent(state, {
      tag: 'shatter_hitter',
      actor: hitter,
      target: victim,
      team: hitter.team,
      allowCoach: true,
      chance: 0.70
    });
  }
  return true;
}

export function activateEmergencyVillagerSub(state, victim, onLog) {
  if (!victim || !victim.shatteredMeta) {
    if (victim) {
      victim.shatteredState = null;
      victim.destructionKind = null;
      victim.shatterPieces = null;
      victim._stoppageSequenceLaunched = false;
    }
    return false;
  }
  const meta = victim.shatteredMeta;
  const dest = meta.destination || selectHealingDestination(victim);
  const vSpec = meta.villagerSpec || pickEmergencyVillagerSpec(victim.teamId || victim.team, victim, 1);

  if (!victim.originalIdentity) {
    victim.originalIdentity = {
      player_id: victim.player_id,
      name: victim.name,
      title: victim.title,
      num: victim.num,
      race: victim.race,
      overall: victim.overall,
      skills: victim.skills ? { ...victim.skills } : null,
      ratings: victim.ratings ? { ...victim.ratings } : null,
      build: victim.build ? { ...victim.build } : null,
      hand: victim.hand,
      style: victim.style,
      model: victim.model || null,
      isCaptain: Boolean(victim.isCaptain)
    };
  }
  const orig = victim.originalIdentity;

  victim.shatteredState = null;
  victim.destructionKind = null;
  victim.shatterPieces = null;
  victim.shatteredOnIceTimer = 0;
  victim._stoppageSequenceLaunched = false;

  const villagerSlug = String(vSpec.name || 'villager').toLowerCase().replace(/[^a-z0-9]+/g, '');
  victim.isEmergencyVillager = true;
  victim.readyForBenchSwap = false;
  victim._benchCallLogged = false;
  victim.player_id = `villager_${villagerSlug}`;
  victim.replacedPlayerName = orig.name;
  victim.replacedPlayerId = orig.player_id;
  victim.name = vSpec.name;
  victim.title = `${vSpec.occupation} (30 OVR Emergency Sub for ${orig.name})`;
  victim.villagerOccupation = vSpec.occupation;
  victim.villagerHatStyle = vSpec.hatStyle || 'straw';
  victim.num = vSpec.num || 99;
  victim.race = vSpec.race || 'man';
  victim.overall = 30;
  victim.build = { ...vSpec.build };
  victim.style = 'balanced';
  victim.model = null;
  victim.isCaptain = false;
  syncRatingsFromSkills(victim);

  victim.healingClock = HEALING_GAME_CLOCK_SECONDS;
  victim.healingTotalClock = HEALING_GAME_CLOCK_SECONDS;
  victim.healingDestination = dest;
  victim.healedBoostClock = 0;
  victim.rattledTimer = 0;
  victim.rattledBy = null;
  victim.rattledOffenderId = null;
  victim.knockdownTimer = 0;
  victim.pickupCooldown = 0.25;
  victim.vx = 0;
  victim.vy = 0;
  // Step onto ice from team bench side if not about to be placed by setupFaceoff
  victim.x = isLeftSide(victim.team) ? 76.0 : 124.0;
  victim.y = 8.5;
  victim.targetX = victim.x;
  victim.targetY = 18.0;
  victim.thinkTimer = 0;
  victim.aiTag = '🌾 30 OVR SUB';
  victim.aiDetail = `${vSpec.occupation} filling in while ${orig.name} heals at ${dest.name}!`;

  if (!Array.isArray(state.healingHistory)) state.healingHistory = [];
  state.healingHistory.push({
    period: state.period || 1,
    clock: state.clock || 0,
    hitterName: meta.hitterName,
    victimName: orig.name,
    villagerName: vSpec.name,
    villagerOccupation: vSpec.occupation,
    destinationName: dest.name,
    buffLabel: dest.buffLabel
  });

  if (onLog) {
    onLog(
      `🏥 STRETCHER TO ${dest.shortName}! ${orig.name} is carried off to ${dest.name} (${dest.remedy}) — 30-OVR emergency villager ${vSpec.name} (${vSpec.occupation}) steps onto the ice for 10:00!`,
      victim.team,
      true
    );
  }
  triggerQuoteEvent(state, {
    tag: 'villager_sub',
    actor: victim,
    team: victim.team,
    allowCoach: true,
    allowAnyPresent: true,
    chance: 0.72
  });
  return true;
}

export function restoreHealedPlayerFromSub(state, player, onLog) {
  if (!player || !player.originalIdentity) return false;
  const orig = player.originalIdentity;
  const villagerName = player.name;
  const villagerJob = player.villagerOccupation || 'local villager';
  const dest = player.healingDestination || {
    name: "Elrond's House of Healing",
    shortName: 'HOUSE OF HEALING',
    buffLabel: 'Elven Renewal',
    auraHex: 0x34d399
  };

  player.isEmergencyVillager = false;
  player.readyForBenchSwap = false;
  player._benchCallLogged = false;
  player.villagerOccupation = null;
  player.villagerHatStyle = null;
  player.replacedPlayerName = null;
  player.replacedPlayerId = null;
  player.healingClock = 0;
  player.healingTotalClock = 0;

  player.player_id = orig.player_id;
  player.name = orig.name;
  player.title = orig.title;
  player.num = orig.num;
  player.race = orig.race;
  player.overall = orig.overall;
  player.build = orig.build ? { ...orig.build } : player.build;
  player.hand = orig.hand;
  player.style = orig.style;
  player.model = orig.model;
  player.isCaptain = Boolean(orig.isCaptain);
  if (orig.skills) {
    player.skills = { ...orig.skills };
    syncRatingsFromSkills(player);
  } else {
    syncRatingsFromSkills(player);
  }
  player.originalIdentity = null;
  player.shatteredMeta = null;

  player.healedBoostClock = HEALED_BOOST_GAME_CLOCK_SECONDS;
  player.healedBoostTotalClock = HEALED_BOOST_GAME_CLOCK_SECONDS;
  player.healedBuffLabel = dest.buffLabel || 'Elven Renewal';
  player.healedDestinationName = dest.name;
  player.healedAuraHex = dest.auraHex || 0x34d399;
  player.rattledTimer = 0;
  player.rattledBy = null;
  player.rattledOffenderId = null;

  // Live-play bench change only triggers once the villager is right at the bench door without the puck!
  if (state.phase === 'play' && state.puck && state.puck.owner !== player) {
    const benchX = isLeftSide(player.team) ? 78.0 : 122.0;
    player.x = clamp(player.x, benchX - 12.0, benchX + 12.0);
    player.y = clamp(player.y, 5.2, 8.8);
    player.targetX = player.x + getAttackDir(player.team) * 10.0;
    player.targetY = 20.0;
    player.thinkTimer = 0;
    player.vx = getAttackDir(player.team) * 14;
    player.vy = 18;
    player.pickupCooldown = 0.20;
  }

  player.aiTag = '✨ 150% HEALED!';
  player.aiDetail = `Back from ${dest.name} — ${player.healedBuffLabel} (150% skill for 10:00)!`;

  if (onLog) {
    onLog(
      `✨ RESTORED FROM ${dest.shortName}! Emergency sub ${villagerName} (${villagerJob}) heads off as ${player.name} storms back onto the ice supercharged at 150% skill (${player.healedBuffLabel}) for the next 10:00!`,
      player.team,
      true
    );
  }
  if (typeof state._onShatterEventHook === 'function') {
    state._onShatterEventHook({
      stage: 'healed_return',
      player,
      villagerName,
      villagerJob,
      destination: dest
    });
  }
  triggerQuoteEvent(state, {
    tag: 'healed_return',
    actor: player,
    team: player.team,
    allowCoach: true,
    allowReferee: true,
    allowAnyPresent: true,
    chance: 0.85
  });
  return true;
}

// ============================================================================
// BIG BEN — Giant Chubby White-Hoodied Superfan Chaos Events (~1x/game, 5 Varieties!)
// ============================================================================
const BIG_BEN_BANG_TIMES = [0.25, 0.98, 1.70, 2.42];
const BIG_BEN_SHATTER_RADIUS = 19.5;
const BIG_BEN_DAZE_RADIUS = 52.0;
const BIG_BEN_CHASE_SOLID_RADIUS = 5.4;
const BIG_BEN_KO_DURATION_SEC = 8.0;

export const BIG_BEN_VARIETIES = [
  'glass_crash',
  'cannonball_splash',
  'runaway_cart',
  'bench_crowd_surf',
  'ring_dude_chase'
];

function pickWeightedBigBenVariant() {
  const r = Math.random();
  if (r < 0.44) return 'ring_dude_chase';
  if (r < 0.64) return 'glass_crash';
  if (r < 0.76) return 'cannonball_splash';
  if (r < 0.88) return 'runaway_cart';
  return 'bench_crowd_surf';
}

function pickNearestBigBenExitSpot(x, y) {
  const candidates = [
    { x: 40, boardY: 0 }, { x: 49, boardY: 0 }, { x: 57, boardY: 0 },
    { x: 143, boardY: 0 }, { x: 151, boardY: 0 }, { x: 160, boardY: 0 },
    { x: 40, boardY: 100 }, { x: 56, boardY: 100 }, { x: 76, boardY: 100 },
    { x: 100, boardY: 100 }, { x: 124, boardY: 100 }, { x: 144, boardY: 100 }, { x: 160, boardY: 100 }
  ];
  let best = candidates[0];
  let bestD = Infinity;
  for (const c of candidates) {
    const d = Math.hypot(c.x - x, c.boardY - y);
    if (d < bestD) {
      bestD = d;
      best = c;
    }
  }
  return { x: best.x, boardY: best.boardY, inwardY: best.boardY === 0 ? 1 : -1 };
}

const CHASED_RINGDUDE_PANIC_SHOUTS = [
  '"BIG BEN NOOO!! I TAKE IT BACK!!"',
  '"HE\'S STILL CHASING ME!!"',
  '"OUT OF THE WAY!! RAID LEADER AGGRO!!"',
  '"SOMEBODY KITE BIG BEN!!"',
  '"I DIDN\'T MEAN TO PULL THE BOSS!!"',
  '"DON\'T PUNCH ME BEN!!"'
];

function buildBigBenChasedRingDude(state, spot, opts = {}) {
  const activeKeys = new Set(
    (state.ringDudes && Array.isArray(state.ringDudes.invaders))
      ? state.ringDudes.invaders.map(d => d.ringDudeKey)
      : []
  );
  let spec = null;
  if (opts && opts.ringDudeKey) {
    spec = RING_DUDES_ROSTER.find(r => r.key === opts.ringDudeKey) || null;
  }
  if (!spec) {
    const avail = RING_DUDES_ROSTER.filter(r => !activeKeys.has(r.key));
    const pool = avail.length > 0 ? avail : RING_DUDES_ROSTER;
    // Slight comic bias toward Sal (who always frustrates Big Ben!), Big Mouth Shadow, Crazy Tal, & Jory, while any RingDude can be hurled!
    const weighted = [];
    for (const s of pool) {
      const copies = s.key === 'sal' ? 3 : ((s.key === 'bigmouthshadow' || s.key === 'crazytal' || s.key === 'jory') ? 2 : 1);
      for (let c = 0; c < copies; c++) weighted.push(s);
    }
    spec = weighted[Math.floor(Math.random() * weighted.length)] || RING_DUDES_ROSTER[0];
  }

  const cheerSide = (opts.cheerSide === 'left' || opts.cheerSide === 'right')
    ? opts.cheerSide
    : (Math.random() < 0.5 ? 'left' : 'right');
  const oppSide = cheerSide === 'left' ? 'right' : 'left';
  const cheerTeamId = (state.matchup && state.matchup[cheerSide]) || (cheerSide === 'left' ? 'red' : 'blue');
  const cheerTeamName = (state.teamNames && state.teamNames[cheerSide]) || cheerTeamId;
  const cheerShort = String(cheerTeamName).replace(/[^A-Za-z0-9]/g, '').slice(0, 3).toUpperCase() || 'FAN';

  const startY = spot.boardY - spot.inwardY * 3.8;
  return {
    id: `RD_CHASE_${spec.key}_${(state._bigBenChaseSerial = (state._bigBenChaseSerial || 0) + 1)}`,
    player_id: spec.key,
    ringDudeKey: spec.key,
    isRingDude: true,
    isChasedByBigBen: true,
    invincibleToSkaters: true,
    isGoalie: false,
    name: spec.name,
    title: spec.title,
    classRole: spec.classRole,
    team: cheerSide,
    teamId: cheerTeamId,
    cheerSide,
    oppSide,
    cheerShort,
    cheerTeamName,
    race: spec.race,
    gender: spec.gender || 'male',
    hand: spec.hand || 'R',
    overall: 30,
    maxHits: 999,
    hitsTaken: 0,
    hitInvulnTimer: 999,
    maxSpeed: 25.4,
    bootsNeverStop: Boolean(spec.bootsNeverStop),
    build: { ...spec.build },
    r: (spec.build && spec.build.radius) || 3.1,
    skills: { ...spec.skills },
    ratings: {
      overall: 30,
      skating: spec.skills.speed,
      shooting: 29,
      passing: spec.skills.puckControl,
      defense: spec.skills.checking,
      iq: 30
    },
    x: spot.x,
    y: startY,
    vx: 0,
    vy: 0,
    facing: spot.inwardY > 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
    brawlLiftY: 12.6,
    brawlPitch: 0,
    brawlRoll: 0,
    shout: '"BIG BEN NOOO— PUT ME DOWN!!"',
    shoutIdx: 0,
    shoutTimer: 1.5,
    hitAnimTimer: 0,
    knockdownTimer: 0,
    stumbleTimer: 0,
    slapWindupTimer: 0,
    slapFollowTimer: 0,
    aiTag: '😱 THROWN BY BEN!',
    shatteredState: null,
    shatterPieces: null
  };
}

function pickBigBenDestructionKind(variant) {
  if (variant === 'cannonball_splash') {
    return pickDestructionVariety(['pancake_flatten', 'pancake_flatten', 'ice_drill_bury', 'classic_shatter']);
  }
  if (variant === 'bench_crowd_surf') {
    return pickDestructionVariety(['pancake_flatten', 'ice_drill_bury', 'classic_shatter']);
  }
  if (variant === 'runaway_cart') {
    return pickDestructionVariety(['sky_launch', 'tornado_yard_sale', 'classic_shatter']);
  }
  return pickDestructionVariety(['classic_shatter', 'classic_shatter', 'pancake_flatten']);
}

function getBigBenVariantAiDetail(variant, isShattered) {
  if (variant === 'cannonball_splash') {
    return isShattered
      ? 'Flattened when Big Ben cannonballed down from the rafters — play continues until stoppage!'
      : 'Dazed by the shockwave of Big Ben cannonballing from the rafters!';
  }
  if (variant === 'runaway_cart') {
    return isShattered
      ? 'Bowled over by Big Ben barrel-rolling across the ice chasing spilled nachos — play continues until stoppage!'
      : 'Dazed after Big Ben barrel-rolled past at full speed!';
  }
  if (variant === 'bench_crowd_surf') {
    return isShattered
      ? 'Crushed when Big Ben vaulted over the top of the glass in a seismic butt-drop — play continues until stoppage!'
      : 'Dazed by Big Ben vaulting over the glass into a seismic ice quake!';
  }
  return isShattered
    ? 'Shattered when Big Ben crashed through the glass — play continues until stoppage!'
    : 'Dazed by Big Ben crashing through the arena glass!';
}

function getTotalGameSimSeconds(state) {
  const rules = (state && state.gameRules) || {};
  const periodSec = Number(rules.periodDurationSec) || 1200;
  const periods = Number(rules.regulationPeriods || rules.periods) || 3;
  const rate = Number(state.clockRate || rules.clockRate) || 20;
  return Math.max(45, (periodSec * periods) / Math.max(rate, 0.25));
}

function getSimPaceScale(state) {
  return clamp(180.0 / Math.max(90.0, getTotalGameSimSeconds(state)), 0.18, 1.35);
}

function pickBigBenGlassSpot(state) {
  // Clear straight-glass fan sections (avoiding far-side coaches' benches & sin bins x = 62..138)
  const candidates = [
    { x: 40, boardY: 0 }, { x: 49, boardY: 0 }, { x: 57, boardY: 0 },
    { x: 143, boardY: 0 }, { x: 151, boardY: 0 }, { x: 160, boardY: 0 },
    { x: 40, boardY: 100 }, { x: 54, boardY: 100 }, { x: 74, boardY: 100 },
    { x: 100, boardY: 100 }, { x: 126, boardY: 100 }, { x: 146, boardY: 100 }, { x: 160, boardY: 100 }
  ];
  const px = (state.puck && Number.isFinite(state.puck.x)) ? state.puck.x : 100;
  const py = (state.puck && Number.isFinite(state.puck.y)) ? state.puck.y : 50;

  let totalW = 0;
  const weights = candidates.map(c => {
    const dp = Math.hypot(c.x - px, c.boardY - py);
    let nearSkaters = 0;
    if (Array.isArray(state.players)) {
      for (const pl of state.players) {
        if (pl.isGoalie || isPlayerUnavailable(pl)) continue;
        const ds = Math.hypot(c.x - pl.x, c.boardY - pl.y);
        if (ds < 36) nearSkaters += (36 - ds) / 36;
      }
    }
    // Strongly favor glass sections near active play so Big Ben arrives right where the action is!
    const w = Math.max(0.15, (1.55 - clamp(dp / 95, 0, 1.25)) + nearSkaters * 0.85);
    totalW += w;
    return w;
  });

  let r = Math.random() * totalW;
  let picked = candidates[0];
  for (let i = 0; i < candidates.length; i++) {
    r -= weights[i];
    if (r <= 0) {
      picked = candidates[i];
      break;
    }
  }
  const jitterX = clamp(picked.x + (Math.random() - 0.5) * 6.0, 34, 166);
  const safeX = (picked.boardY === 0 && jitterX > 59 && jitterX < 141)
    ? (jitterX < 100 ? 58 : 142)
    : jitterX;
  const inwardY = picked.boardY === 0 ? 1 : -1;
  return { x: Math.round(safeX * 10) / 10, boardY: picked.boardY, inwardY };
}

export function triggerBigBenGlassEvent(state, opts = {}, onLog = null) {
  if (!state || state.bigBen || state.bigBenPendingStoppage) return null;
  opts = opts || {};
  const variant = (opts.variant && BIG_BEN_VARIETIES.includes(opts.variant))
    ? opts.variant
    : pickWeightedBigBenVariant();

  const puckX = (state.puck && Number.isFinite(state.puck.x)) ? state.puck.x : 100;
  const puckY = (state.puck && Number.isFinite(state.puck.y)) ? state.puck.y : 50;

  const spot = (typeof opts.x === 'number' && (opts.boardY === 0 || opts.boardY === 100))
    ? { x: opts.x, boardY: opts.boardY, inwardY: opts.boardY === 0 ? 1 : -1 }
    : pickBigBenGlassSpot(state);

  const seq = (state.bigBenCount || 0) + 1;
  state.bigBenCount = seq;
  state.crazyEventCooldown = Math.max(state.crazyEventCooldown || 0, 52.0 / getSimPaceScale(state));

  let bb;
  if (variant === 'ring_dude_chase') {
    const chaseDude = buildBigBenChasedRingDude(state, spot, opts);
    const throwDirX = spot.x < 100 ? 1 : -1;
    const throwLandX = typeof opts.throwLandX === 'number'
      ? opts.throwLandX
      : Math.round(clamp(spot.x + throwDirX * (16 + Math.random() * 12), 34, 166) * 10) / 10;
    const throwLandY = typeof opts.throwLandY === 'number'
      ? opts.throwLandY
      : Math.round(clamp(spot.boardY + spot.inwardY * (26 + Math.random() * 8), 20, 80) * 10) / 10;
    const loopSign = (spot.boardY === 100 ? 1 : -1) * (throwDirX >= 0 ? 1 : -1);
    bb = {
      seq,
      variant: 'ring_dude_chase',
      persistsPastStoppages: true,
      name: 'Big Ben',
      phase: 'throwing',
      x: spot.x,
      boardY: spot.boardY,
      inwardY: spot.inwardY,
      facing: spot.inwardY > 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
      vx: 0,
      vy: 0,
      timer: 0,
      throwDuration: typeof opts.throwDuration === 'number' ? opts.throwDuration : 1.12,
      jumpInDuration: typeof opts.jumpInDuration === 'number' ? opts.jumpInDuration : 0.66,
      punchDuration: typeof opts.punchDuration === 'number' ? opts.punchDuration : 0.62,
      jumpOutDuration: typeof opts.jumpOutDuration === 'number' ? opts.jumpOutDuration : 0.78,
      throwStartX: spot.x,
      throwStartY: spot.boardY - spot.inwardY * 3.8,
      throwLandX,
      throwLandY,
      entryLandX: spot.x,
      entryLandY: spot.boardY + spot.inwardY * 9.8,
      landingX: spot.x,
      landingY: spot.boardY - spot.inwardY * 3.8,
      airY: 0,
      dudeBaseSpeed: typeof opts.dudeBaseSpeed === 'number' ? opts.dudeBaseSpeed : 25.4,
      benBaseSpeed: typeof opts.benBaseSpeed === 'number' ? opts.benBaseSpeed : 22.8,
      fastCatch: Boolean(opts.fastCatch),
      chaseElapsed: 0,
      loopIdx: throwLandX >= 100 ? (throwLandY < 50 ? 0 : 1) : (throwLandY >= 50 ? 2 : 3),
      loopDir: loopSign >= 0 ? 1 : -1,
      punchLanded: false,
      benGone: false,
      glassBroken: false,
      crackLevel: 0,
      breakElapsed: 0,
      shockwaveTimer: 0,
      impactApplied: false,
      knockedOutIds: [],
      chaseDude,
      seed: Math.floor(Math.random() * 9000) + 1000
    };
  } else if (variant === 'cannonball_splash') {
    const lx = typeof opts.landingX === 'number'
      ? opts.landingX
      : (typeof opts.x === 'number' ? opts.x : Math.round(clamp(puckX + (Math.random() - 0.5) * 16, 40, 160) * 10) / 10);
    const ly = typeof opts.landingY === 'number'
      ? opts.landingY
      : Math.round(clamp(puckY + (Math.random() - 0.5) * 16, 22, 78) * 10) / 10;
    const bY = (opts.boardY === 0 || opts.boardY === 100) ? opts.boardY : (ly < 50 ? 0 : 100);
    bb = {
      seq,
      variant,
      name: 'Big Ben',
      phase: 'banging',
      x: lx,
      boardY: bY,
      inwardY: bY === 0 ? 1 : -1,
      timer: 0,
      bangDuration: typeof opts.bangDuration === 'number' ? opts.bangDuration : 2.45,
      fallDuration: 0.68,
      bangCount: 0,
      crackLevel: 0,
      glassBroken: false,
      breakElapsed: 0,
      shockwaveTimer: 0,
      impactApplied: false,
      landingX: lx,
      landingY: ly,
      seed: Math.floor(Math.random() * 9000) + 1000
    };
  } else if (variant === 'runaway_cart') {
    const startX = typeof opts.x === 'number' ? opts.x : spot.x;
    const startY = typeof opts.landingY === 'number' ? opts.landingY : (spot.boardY + spot.inwardY * 3.5);
    const dirX = puckX >= startX ? 1 : -1;
    const endX = typeof opts.endX === 'number'
      ? opts.endX
      : Math.round(clamp(startX + dirX * (24 + Math.random() * 18), 34, 166) * 10) / 10;
    const endY = typeof opts.endY === 'number'
      ? opts.endY
      : Math.round(clamp(spot.boardY + spot.inwardY * (56 + Math.random() * 20), 16, 84) * 10) / 10;
    bb = {
      seq,
      variant,
      name: 'Big Ben',
      phase: 'banging',
      x: startX,
      boardY: spot.boardY,
      inwardY: spot.inwardY,
      startX,
      startY,
      endX,
      endY,
      timer: 0,
      bangDuration: typeof opts.bangDuration === 'number' ? opts.bangDuration : 1.25,
      rollDuration: typeof opts.rollDuration === 'number' ? opts.rollDuration : 1.65,
      fallDuration: 1.65,
      bangCount: 0,
      crackLevel: 0,
      glassBroken: false,
      breakElapsed: 0,
      shockwaveTimer: 0,
      impactApplied: false,
      crashAnnounced: false,
      shatteredIds: [],
      dazedIds: [],
      landingX: startX,
      landingY: startY,
      seed: Math.floor(Math.random() * 9000) + 1000
    };
  } else if (variant === 'bench_crowd_surf') {
    const lx = typeof opts.landingX === 'number' ? opts.landingX : spot.x;
    const ly = typeof opts.landingY === 'number' ? opts.landingY : (spot.boardY + spot.inwardY * 11.5);
    bb = {
      seq,
      variant,
      name: 'Big Ben',
      phase: 'banging',
      x: spot.x,
      boardY: spot.boardY,
      inwardY: spot.inwardY,
      timer: 0,
      bangDuration: typeof opts.bangDuration === 'number' ? opts.bangDuration : 2.35,
      fallDuration: 0.76,
      bangCount: 0,
      crackLevel: 0,
      glassBroken: false,
      breakElapsed: 0,
      shockwaveTimer: 0,
      impactApplied: false,
      landingX: lx,
      landingY: ly,
      seed: Math.floor(Math.random() * 9000) + 1000
    };
  } else {
    bb = {
      seq,
      variant: 'glass_crash',
      name: 'Big Ben',
      phase: 'banging',
      x: spot.x,
      boardY: spot.boardY,
      inwardY: spot.inwardY,
      timer: 0,
      bangDuration: typeof opts.bangDuration === 'number' ? opts.bangDuration : 3.20,
      fallDuration: 0.72,
      bangCount: 0,
      crackLevel: 0.08,
      glassBroken: false,
      breakElapsed: 0,
      shockwaveTimer: 0,
      impactApplied: false,
      landingX: typeof opts.landingX === 'number' ? opts.landingX : spot.x,
      landingY: typeof opts.landingY === 'number' ? opts.landingY : (spot.boardY + spot.inwardY * 8.2),
      seed: Math.floor(Math.random() * 9000) + 1000
    };
  }

  state.bigBen = bb;
  state.crowdExcitement = Math.max(state.crowdExcitement || 0.2, 0.80);
  if (onLog) {
    if (variant === 'ring_dude_chase') {
      const cd = bb.chaseDude;
      const objPron = cd && cd.gender === 'female' ? 'her' : 'him';
      onLog(
        `😱🤾‍♂️ BIG BEN HURLS A RINGDUDE!! Fed-up raid leader BIG BEN hoists RingDude ${cd.name} overhead in the stands, hurls ${objPron} clean over the glass onto the ice, and is vaulting over the boards to chase ${objPron} down!`,
        null,
        true
      );
    } else if (variant === 'cannonball_splash') {
      onLog(
        `🎯👀 LOOK UP IN THE RAFTERS!! Giant white-hoodied superfan BIG BEN just slipped off the upper catwalk yelling "CANNONBALLLL!!" — a huge shadow is growing on the ice!`,
        null,
        true
      );
    } else if (variant === 'runaway_cart') {
      onLog(
        `🧀🛒 RUNAWAY BIG BEN!! Giant superfan BIG BEN bursts through the rink gate chasing a spilled jumbo bucket of arena nachos and is losing his footing at full speed!`,
        null,
        true
      );
    } else if (variant === 'bench_crowd_surf') {
      onLog(
        `🤳👀 WHOA BIG BEN!! Giant white-hoodied superfan BIG BEN climbed onto the top rail trying to lead the wave and take a selfie — he's teetering over the top of the glass!`,
        null,
        true
      );
    } else {
      onLog(
        `👀 UH-OH! Giant white-hoodied superfan BIG BEN is leaning over the glass and hammering both huge fists on the plexiglass!`,
        null,
        true
      );
    }
  }
  if (typeof state._onShatterEventHook === 'function') {
    state._onShatterEventHook({ stage: 'big_ben_banging', bigBen: bb });
  }
  triggerQuoteEvent(state, {
    tag: 'big_ben',
    allowReferee: true,
    allowCoach: true,
    allowAnyPresent: true,
    chance: 0.95
  });
  return bb;
}

function applyBigBenVictimHit(state, bb, p, dist, lx, ly, shatterRadius, dazeRadius) {
  const dx = p.x - lx;
  const dy = p.y - ly;
  const dSafe = Math.max(0.5, dist);
  const nx = dx / dSafe;
  const ny = Math.abs(dy) < 0.2 ? bb.inwardY : (dy / dSafe);
  const variant = bb.variant || 'glass_crash';

  if (!p.isGoalie && !p.shatteredByBigBen && dist <= shatterRadius) {
    // Keep at least 1 active non-goalie skater on each team so play can always continue to the next stoppage!
    const activeMatesLeft = state.players.filter(
      m => m.team === p.team && !m.isGoalie && m.id !== p.id && !isPlayerUnavailable(m)
    ).length;

    if (activeMatesLeft >= 1) {
      const bKind = pickBigBenDestructionKind(variant);
      p.shatteredState = 'on_ice';
      p.destructionKind = bKind;
      p.shatteredByBigBen = true;
      p.bigBenAffected = true;
      p.dazedTimer = BIG_BEN_DAZED_GAME_CLOCK_SECONDS;
      p.dazedBy = 'Big Ben';
      p.shatteredOnIceTimer = 0;
      p._stoppageSequenceLaunched = false;
      p.knockdownTimer = 0;
      p.stumbleTimer = 0;
      p.slapWindupTimer = 0;
      p.pickupCooldown = 2.0;
      p.vx = 0;
      p.vy = 0;
      p.shatterPieces = createShatterPieces(p, nx, ny, 50, bKind);
      p.shatteredMeta = {
        isBigBen: true,
        variant,
        destructionKind: bKind,
        seq: bb.seq,
        hitterId: 'BIG_BEN',
        hitterName: 'Big Ben',
        victimId: p.id,
        victimName: p.name,
        victimNum: p.num,
        victimTeam: p.team,
        victimTeamName: (state.teamNames && state.teamNames[p.team]) || p.team,
        impactX: lx,
        impactY: ly,
        boardY: bb.boardY,
        closingSpeed: 52
      };
      p.aiTag = getDestructionTag(bKind);
      p.aiDetail = getBigBenVariantAiDetail(variant, true);

      if (state.puck && state.puck.owner === p) {
        state.puck.owner = null;
        const popAng = Math.atan2(ny, nx) + (Math.random() - 0.5) * 0.9;
        state.puck.vx = Math.cos(popAng) * 40;
        state.puck.vy = Math.sin(popAng) * 40;
        state.puck.isShot = false;
        state.puck.isSlapshot = false;
        state.puck.passTargetId = null;
      }
      return 'shattered';
    }
  }

  if (!p.shatteredByBigBen && !p.bigBenAffected && dist <= dazeRadius) {
    p.bigBenAffected = true;
    p.dazedTimer = BIG_BEN_DAZED_GAME_CLOCK_SECONDS;
    p.dazedBy = 'Big Ben';
    p.aiTag = '😵 DAZED!';
    p.aiDetail = getBigBenVariantAiDetail(variant, false);

    if (!p.isGoalie) {
      if (dist <= 27.5) {
        p.knockdownStyle = 'back_slide';
        p.knockdownDir = nx >= 0 ? 1 : -1;
        p.knockdownTotal = 1.05;
        p.knockdownTimer = Math.max(p.knockdownTimer || 0, 1.05);
        p.vx += nx * 18;
        p.vy += ny * 18;
        if (state.puck && state.puck.owner === p) {
          state.puck.owner = null;
          p.pickupCooldown = 0.95;
          state.puck.vx = nx * 32;
          state.puck.vy = ny * 32;
          state.puck.isShot = false;
          state.puck.isSlapshot = false;
          state.puck.passTargetId = null;
        }
      } else if (dist <= 38.0) {
        p.stumbleStyle = 'side_stagger';
        p.stumbleDir = nx >= 0 ? 1 : -1;
        p.stumbleTotal = 0.75;
        p.stumbleTimer = Math.max(p.stumbleTimer || 0, 0.75);
        p.vx += nx * 9;
        p.vy += ny * 9;
      }
    }
    return 'dazed';
  }
  return null;
}

function formatBigBenCrashLog(variant, shNames, dzNames) {
  let impactTail = 'everyone scrambles around him as play continues!';
  if (shNames.length > 0 && dzNames.length > 0) {
    impactTail = `${shNames.join(' & ')} ${shNames.length > 1 ? 'are' : 'is'} DESTROYED and ${dzNames.join(', ')} ${dzNames.length > 1 ? 'are' : 'is'} DAZED — play continues until the whistle!`;
  } else if (shNames.length > 0) {
    impactTail = `${shNames.join(' & ')} ${shNames.length > 1 ? 'are' : 'is'} DESTROYED on impact — play continues until the whistle!`;
  } else if (dzNames.length > 0) {
    impactTail = `the seismic shockwave leaves ${dzNames.join(', ')} DAZED as play continues until the whistle!`;
  }

  if (variant === 'cannonball_splash') {
    return `💣❄️ CANNONBALL IMPACT!! Giant fan BIG BEN drops straight out of the rafters in a massive white-hoodied cannonball onto the ice — ${impactTail}`;
  }
  if (variant === 'runaway_cart') {
    return `🎳🧀 STRIKE!! BIG BEN trips chasing his nachos and BARREL-ROLLS across the ice like a 4-ton bowling ball — ${impactTail}`;
  }
  if (variant === 'bench_crowd_surf') {
    return `🌊💥 SEISMIC BUTT-DROP!! BIG BEN vaults clean over the top of the glass and lands in a monstrous ice-rattling seat-drop — ${impactTail}`;
  }
  return `💥🪟 CRASH!! Giant fan BIG BEN leans too hard in his huge white hoodie and FALLS CLEAN THROUGH THE GLASS onto the ice — ${impactTail}`;
}

function applyBigBenIceImpact(state, onLog) {
  const bb = state.bigBen;
  if (!bb || bb.impactApplied) return;
  bb.impactApplied = true;
  bb.shockwaveTimer = 0.01;
  state.bigBenPendingStoppage = true;
  state._bigBenStoppageReplayLaunched = false;

  const variant = bb.variant || 'glass_crash';
  const lx = bb.landingX;
  const ly = bb.landingY;
  const shatterR = variant === 'cannonball_splash' ? 21.0 : BIG_BEN_SHATTER_RADIUS;
  const dazeR = variant === 'bench_crowd_surf' ? 55.0 : BIG_BEN_DAZE_RADIUS;
  const shatteredVictims = [];
  const dazedVictims = [];

  const candidates = (state.players || [])
    .filter(p => !isPlayerUnavailable(p))
    .map(p => ({ p, dist: Math.hypot(p.x - lx, p.y - ly) }))
    .sort((a, b) => a.dist - b.dist);

  for (const { p, dist } of candidates) {
    const res = applyBigBenVictimHit(state, bb, p, dist, lx, ly, shatterR, dazeR);
    if (res === 'shattered') shatteredVictims.push(p);
    else if (res === 'dazed') dazedVictims.push(p);
  }

  state.crowdExcitement = 1.0;
  state.crowdSplash = { x: lx, y: 6.0, z: bb.boardY === 0 ? -16 : 116, intensity: 1.35 };

  const shNames = shatteredVictims.map(v => v.name);
  const dzNames = dazedVictims.map(v => v.name);
  const primaryVictim = shatteredVictims[0] || dazedVictims[0] || null;

  state.bigBenCrashMeta = {
    isBigBen: true,
    variant,
    seq: bb.seq,
    hitterId: 'BIG_BEN',
    hitterName: 'Big Ben',
    victimId: primaryVictim ? primaryVictim.id : null,
    victimName: shNames.length > 0 ? shNames.join(' & ') : (dzNames.length > 0 ? dzNames.join(', ') : 'THE RINK'),
    shatteredNames: shNames,
    dazedNames: dzNames,
    impactX: lx,
    impactY: ly,
    boardY: bb.boardY,
    closingSpeed: 52
  };
  for (const sv of shatteredVictims) {
    sv.shatteredMeta = state.bigBenCrashMeta;
  }

  if (onLog) {
    onLog(
      formatBigBenCrashLog(variant, shNames, dzNames),
      primaryVictim ? primaryVictim.team : null,
      true
    );
  }

  if (typeof state._onShatterEventHook === 'function') {
    state._onShatterEventHook({
      stage: 'big_ben_crash',
      bigBen: bb,
      shatteredVictims,
      dazedVictims,
      meta: state.bigBenCrashMeta
    });
  }
}

function sweepBigBenRollingImpact(state) {
  const bb = state.bigBen;
  if (!bb) return;
  const lx = bb.landingX;
  const ly = bb.landingY;
  const shSet = new Set(bb.shatteredIds || []);
  const dzSet = new Set(bb.dazedIds || []);

  const candidates = (state.players || [])
    .filter(p => !p.shatteredByBigBen && (p.shatteredState !== 'on_ice'))
    .map(p => ({ p, dist: Math.hypot(p.x - lx, p.y - ly) }))
    .sort((a, b) => a.dist - b.dist);

  for (const { p, dist } of candidates) {
    // Allow an already-dazed skater directly in Big Ben's roll lane to get bowled over if a teammate remains active!
    const wasDazed = dzSet.has(p.id);
    if (wasDazed && dist > 16.5) continue;
    if (wasDazed) p.bigBenAffected = false;
    const res = applyBigBenVictimHit(state, bb, p, dist, lx, ly, 16.5, 34.0);
    if (res === 'shattered') {
      dzSet.delete(p.id);
      shSet.add(p.id);
    } else if (res === 'dazed') {
      dzSet.add(p.id);
    } else if (wasDazed) {
      p.bigBenAffected = true;
    }
  }

  bb.shatteredIds = Array.from(shSet);
  bb.dazedIds = Array.from(dzSet);

  const shatteredVictims = (state.players || []).filter(p => shSet.has(p.id));
  const dazedVictims = (state.players || []).filter(p => dzSet.has(p.id));
  const shNames = shatteredVictims.map(v => v.name);
  const dzNames = dazedVictims.map(v => v.name);
  const primaryVictim = shatteredVictims[0] || dazedVictims[0] || null;

  state.bigBenCrashMeta = {
    isBigBen: true,
    variant: 'runaway_cart',
    seq: bb.seq,
    hitterId: 'BIG_BEN',
    hitterName: 'Big Ben',
    victimId: primaryVictim ? primaryVictim.id : null,
    victimName: shNames.length > 0 ? shNames.join(' & ') : (dzNames.length > 0 ? dzNames.join(', ') : 'THE RINK'),
    shatteredNames: shNames,
    dazedNames: dzNames,
    impactX: lx,
    impactY: ly,
    boardY: bb.boardY,
    closingSpeed: 52
  };
  for (const sv of shatteredVictims) {
    sv.shatteredMeta = state.bigBenCrashMeta;
  }
}

function finalizeBigBenRollingCrashAnnouncement(state, onLog) {
  const bb = state.bigBen;
  if (!bb || bb.crashAnnounced) return;
  bb.crashAnnounced = true;
  const shSet = new Set(bb.shatteredIds || []);
  const dzSet = new Set(bb.dazedIds || []);
  const shatteredVictims = (state.players || []).filter(p => shSet.has(p.id));
  const dazedVictims = (state.players || []).filter(p => dzSet.has(p.id));
  const shNames = shatteredVictims.map(v => v.name);
  const dzNames = dazedVictims.map(v => v.name);
  const primaryVictim = shatteredVictims[0] || dazedVictims[0] || null;

  if (onLog) {
    onLog(
      formatBigBenCrashLog('runaway_cart', shNames, dzNames),
      primaryVictim ? primaryVictim.team : null,
      true
    );
  }
  if (typeof state._onShatterEventHook === 'function') {
    state._onShatterEventHook({
      stage: 'big_ben_crash',
      bigBen: bb,
      shatteredVictims,
      dazedVictims,
      meta: state.bigBenCrashMeta
    });
  }
}

export function resolveBigBenStoppageCleanup(state, onLog = null, opts = {}) {
  if (!state) return false;
  const forceAll = Boolean(opts && opts.forceAll);
  if (state.bigBen && state.bigBen.variant === 'ring_dude_chase' && !forceAll) {
    // RingDude chase continues right past whistles, goals, and faceoffs until Big Ben catches & punches them and jumps out!
    if (state.bigBen.phase === 'aftermath' && (state.bigBen.timer || 0) >= 1.5) {
      state.bigBen = null;
      state.bigBenCooldown = Math.max(state.bigBenCooldown || 0, Math.min(75, getTotalGameSimSeconds(state) * 0.34));
      return true;
    }
    return false;
  }

  const hadBigBen = Boolean(state.bigBen || state.bigBenPendingStoppage);
  const prevVariant = (state.bigBen && state.bigBen.variant) || (state.bigBenCrashMeta && state.bigBenCrashMeta.variant) || 'glass_crash';
  const glassWasBroken = Boolean(state.bigBen && state.bigBen.glassBroken) || prevVariant === 'glass_crash';
  const meta = state.bigBenCrashMeta || null;
  state.bigBen = null;
  state.bigBenPendingStoppage = false;
  state._bigBenStoppageReplayLaunched = false;
  state.bigBenCrashMeta = null;
  state.bigBenCooldown = Math.max(state.bigBenCooldown || 0, Math.min(75, getTotalGameSimSeconds(state) * 0.34));

  const reassembled = [];
  const allAffected = [];
  if (Array.isArray(state.players)) {
    for (const p of state.players) {
      const wasShatteredByBen = Boolean(p.shatteredByBigBen);
      const wasAffected = Boolean(wasShatteredByBen || p.bigBenAffected);
      if (wasShatteredByBen) {
        p.shatteredState = null;
        p.destructionKind = null;
        p.shatterPieces = null;
        p.shatteredMeta = null;
        p.shatteredOnIceTimer = 0;
        p.shatteredByBigBen = false;
        p._stoppageSequenceLaunched = false;
        p.knockdownTimer = 0;
        p.vx = 0;
        p.vy = 0;
        reassembled.push(p);
      }
      if (wasAffected) {
        p.bigBenAffected = false;
        p.dazedTimer = BIG_BEN_DAZED_GAME_CLOCK_SECONDS;
        p.dazedBy = 'Big Ben';
        p.aiTag = '😵 DAZED!';
        p.aiDetail = 'Dazed for a couple minutes after Big Ben\'s arena mishap!';
        allAffected.push(p);
      }
    }
  }

  if (hadBigBen && onLog && prevVariant !== 'ring_dude_chase') {
    const header = glassWasBroken
      ? '🧹 GLASS REPAIR! Arena crew hauls Big Ben off the ice, installs a fresh plexiglass pane, '
      : '🧹 BIG BEN CLEANUP! Arena crew hauls Big Ben off the ice, sweeps up the carnage, ';
    if (allAffected.length > 0) {
      const reStr = reassembled.length > 0
        ? `patches ${reassembled.map(p => p.name).join(' & ')} back together, and `
        : 'and ';
      onLog(
        `${header}${reStr}${allAffected.map(p => p.name).join(', ')} will remain DAZED for the next 2:30!`,
        null,
        true
      );
    } else if (glassWasBroken) {
      onLog(`🧹 GLASS REPAIR! Arena crew helps Big Ben off the ice and replaces the shattered plexiglass pane before the faceoff!`, null);
    } else {
      onLog(`🧹 BIG BEN CLEANUP! Arena crew helps Big Ben back to his seat in the stands before the faceoff!`, null);
    }
  }

  if (hadBigBen && prevVariant !== 'ring_dude_chase' && typeof state._onShatterEventHook === 'function') {
    state._onShatterEventHook({
      stage: 'big_ben_cleanup',
      meta,
      variant: prevVariant,
      reassembledNames: reassembled.map(p => p.name),
      affectedNames: allAffected.map(p => p.name)
    });
  }
  return hadBigBen;
}

const BIG_BEN_CHASE_LOOP_WAYPOINTS = [
  { x: 156, y: 20 },
  { x: 156, y: 80 },
  { x: 44,  y: 80 },
  { x: 44,  y: 20 }
];

function stepBigBenRingDudeChase(state, bb, dt, onLog) {
  const dude = bb.chaseDude;
  if (!dude) {
    state.bigBen = null;
    return;
  }

  if (bb.phase === 'throwing') {
    bb.timer += dt;
    const dur = Math.max(0.30, bb.throwDuration || 1.12);
    const holdFrac = 0.34;
    const u = clamp(bb.timer / dur, 0, 1);
    bb.landingX = bb.throwStartX;
    bb.landingY = bb.throwStartY;
    bb.airY = 0;
    bb.facing = Math.atan2(bb.throwLandY - bb.throwStartY, bb.throwLandX - bb.throwStartX);

    if (u < holdFrac) {
      const shake = Math.sin(bb.timer * 24.0) * 0.45;
      dude.x = bb.throwStartX + shake;
      dude.y = bb.throwStartY;
      dude.brawlLiftY = 12.8 + Math.abs(Math.sin(bb.timer * 14.0)) * 0.6;
      dude.brawlPitch = 0.25 * Math.sin(bb.timer * 18.0);
      dude.brawlRoll = 0.35 * Math.cos(bb.timer * 18.0);
      dude.facing = bb.facing;
    } else {
      const flightU = clamp((u - holdFrac) / (1 - holdFrac), 0, 1);
      dude.x = lerp(bb.throwStartX, bb.throwLandX, flightU);
      dude.y = lerp(bb.throwStartY, bb.throwLandY, flightU);
      // High parabolic arc clearing the 8-ft plexiglass cleanly and landing on the ice!
      dude.brawlLiftY = Math.max(0, lerp(13.2, 0, flightU) + Math.sin(flightU * Math.PI) * 7.8);
      dude.brawlPitch = flightU * Math.PI * 2.0;
      dude.brawlRoll = Math.sin(flightU * Math.PI * 2.0) * 0.55;
      dude.facing = bb.facing;
    }

    if (bb.timer >= dur) {
      dude.x = bb.throwLandX;
      dude.y = bb.throwLandY;
      dude.brawlLiftY = 0;
      dude.brawlPitch = 0;
      dude.brawlRoll = 0;
      dude.aiTag = '😱 FLEEING BIG BEN!';
      dude.shout = '"OH CRAP HE\'S JUMPING OVER THE GLASS!!"';
      dude.shoutTimer = 1.8;
      if (state.sfx && state.sfx.bodyCheck) state.sfx.bodyCheck(40, false);

      bb.phase = 'jumping_in';
      bb.timer = 0;
    }
    return;
  }

  if (bb.phase === 'jumping_in') {
    bb.timer += dt;
    const dur = Math.max(0.25, bb.jumpInDuration || 0.66);
    const u = clamp(bb.timer / dur, 0, 1);
    bb.landingX = lerp(bb.throwStartX, bb.entryLandX, u);
    bb.landingY = lerp(bb.throwStartY, bb.entryLandY, u);
    bb.airY = Math.sin(u * Math.PI) * 9.4;
    bb.facing = Math.atan2(dude.y - bb.landingY, dude.x - bb.landingX);

    // Meanwhile the thrown RingDude immediately scrambles away at their faster straightaway speed!
    const wp = BIG_BEN_CHASE_LOOP_WAYPOINTS[bb.loopIdx || 0];
    const toWpX = wp.x - dude.x;
    const toWpY = wp.y - dude.y;
    const dWp = Math.hypot(toWpX, toWpY) || 1;
    const dSpd = bb.dudeBaseSpeed || 25.4;
    dude.vx = lerp(dude.vx || 0, (toWpX / dWp) * dSpd, clamp(dt * 6.5, 0, 1));
    dude.vy = lerp(dude.vy || 0, (toWpY / dWp) * dSpd, clamp(dt * 6.5, 0, 1));
    dude.x = clamp(dude.x + dude.vx * dt, 22, 178);
    dude.y = clamp(dude.y + dude.vy * dt, 10, 90);
    if (Math.hypot(dude.vx, dude.vy) > 0.6) {
      dude.facing = Math.atan2(dude.vy, dude.vx);
    }

    if (bb.timer >= dur) {
      bb.landingX = bb.entryLandX;
      bb.landingY = bb.entryLandY;
      bb.airY = 0;
      bb.shockwaveTimer = 0.01;
      bb.phase = 'chasing';
      bb.timer = 0;
      if (state.sfx && state.sfx.bodyCheck) state.sfx.bodyCheck(50, false);
    }
    return;
  }

  if (bb.phase === 'chasing') {
    bb.timer += dt;
    bb.chaseElapsed = (bb.chaseElapsed || 0) + dt;
    bb.airY = 0;

    // 1. Terrified RingDude Evasion Steering (faster base speed than Big Ben on straightaways, loses speed slightly on sharp corner cuts!)
    dude.shoutTimer = (dude.shoutTimer || 1.8) - dt;
    if (dude.shoutTimer <= 0) {
      dude.shoutIdx = ((dude.shoutIdx || 0) + 1) % CHASED_RINGDUDE_PANIC_SHOUTS.length;
      dude.shout = CHASED_RINGDUDE_PANIC_SHOUTS[dude.shoutIdx];
      dude.shoutTimer = 2.0 + Math.random() * 1.1;
    }

    let wp = BIG_BEN_CHASE_LOOP_WAYPOINTS[bb.loopIdx || 0];
    if (Math.hypot(wp.x - dude.x, wp.y - dude.y) < 16.0) {
      const n = BIG_BEN_CHASE_LOOP_WAYPOINTS.length;
      bb.loopIdx = (((bb.loopIdx || 0) + (bb.loopDir || 1)) % n + n) % n;
      wp = BIG_BEN_CHASE_LOOP_WAYPOINTS[bb.loopIdx];
    }

    const fromBenX = dude.x - bb.landingX;
    const fromBenY = dude.y - bb.landingY;
    const distFromBen = Math.hypot(fromBenX, fromBenY) || 1;
    const awayX = fromBenX / distFromBen;
    const awayY = fromBenY / distFromBen;

    // Blend loop waypoint with direct flee-from-Ben vector so the RingDude runs laps around the rink away from Ben!
    const toWpX = wp.x - dude.x;
    const toWpY = wp.y - dude.y;
    const dWp = Math.hypot(toWpX, toWpY) || 1;
    // If Big Ben cuts directly into the waypoint lane ahead, flip loop direction to juke!
    if ((toWpX * (-awayX) + toWpY * (-awayY)) / dWp > 0.72 && distFromBen < 28.0 && (bb._lastJukeAt || 0) + 1.4 < bb.chaseElapsed) {
      bb.loopDir = -(bb.loopDir || 1);
      const n = BIG_BEN_CHASE_LOOP_WAYPOINTS.length;
      bb.loopIdx = (((bb.loopIdx || 0) + bb.loopDir) % n + n) % n;
      bb._lastJukeAt = bb.chaseElapsed;
    }

    const fleeWeight = distFromBen < 26.0 ? 0.52 : 0.25;
    let dirX = (toWpX / dWp) * (1 - fleeWeight) + awayX * fleeWeight;
    let dirY = (toWpY / dWp) * (1 - fleeWeight) + awayY * fleeWeight;
    // Softly push away from outer boards so RingDude doesn't pin themselves flat in 1 pixel
    if (dude.x < 30) dirX += (30 - dude.x) * 0.08;
    if (dude.x > 170) dirX -= (dude.x - 170) * 0.08;
    if (dude.y < 16) dirY += (16 - dude.y) * 0.09;
    if (dude.y > 84) dirY -= (dude.y - 84) * 0.09;
    const dirLen = Math.hypot(dirX, dirY) || 1;
    dirX /= dirLen;
    dirY /= dirLen;

    const curDudeSpd = Math.hypot(dude.vx || 0, dude.vy || 0);
    const align = curDudeSpd > 2.0 ? ((dude.vx * dirX + dude.vy * dirY) / curDudeSpd) : 1.0;
    // On straightaways align ~ 1.0 -> full 25.4 ft/s (faster than Ben's 22.8 ft/s!); on tight corners align drops -> brief turn scrub!
    const cornerFactor = align < 0.75 ? lerp(0.74, 1.0, clamp((align + 0.2) / 0.95, 0, 1)) : 1.0;
    const targetDudeSpd = (bb.dudeBaseSpeed || 25.4) * cornerFactor;
    dude.vx = lerp(dude.vx || 0, dirX * targetDudeSpd, clamp(dt * 7.2, 0, 1));
    dude.vy = lerp(dude.vy || 0, dirY * targetDudeSpd, clamp(dt * 7.2, 0, 1));
    dude.x += dude.vx * dt;
    dude.y += dude.vy * dt;
    // Keep clear of goal cages
    if (dude.x < 22 && Math.abs(dude.y - 50) < 11.5) dude.x = 22;
    if (dude.x > 178 && Math.abs(dude.y - 50) < 11.5) dude.x = 178;
    constrainCircleToRink(dude, 0.35);
    if (Math.hypot(dude.vx, dude.vy) > 0.6) {
      dude.facing = Math.atan2(dude.vy, dude.vx);
    }

    // 2. Big Ben Pursuit Steering (base 22.8 ft/s < RingDude's 25.4 ft/s, cuts inside pursuit angle & builds raid-leader rage to finally catch them!)
    const leadSec = clamp(distFromBen / 58.0, 0.08, 0.40);
    let aimX = clamp(dude.x + (dude.vx || 0) * leadSec, 22, 178);
    let aimY = clamp(dude.y + (dude.vy || 0) * leadSec, 10, 90);
    if (aimX < 23 && Math.abs(aimY - 50) < 12) aimX = 23;
    if (aimX > 177 && Math.abs(aimY - 50) < 12) aimX = 177;

    const toDudeX = aimX - bb.landingX;
    const toDudeY = aimY - bb.landingY;
    const toLen = Math.hypot(toDudeX, toDudeY) || 1;
    const rageBonus = bb.fastCatch
      ? 9.5
      : (Math.max(0, bb.chaseElapsed - 3.2) * 0.72 + (bb.chaseElapsed > 5.0 && distFromBen < 18.0 ? 1.8 : 0));
    const benSpd = Math.min(bb.fastCatch ? 34.0 : 28.6, (bb.benBaseSpeed || 22.8) + rageBonus);

    bb.vx = lerp(bb.vx || 0, (toDudeX / toLen) * benSpd, clamp(dt * 6.4, 0, 1));
    bb.vy = lerp(bb.vy || 0, (toDudeY / toLen) * benSpd, clamp(dt * 6.4, 0, 1));
    bb.landingX += bb.vx * dt;
    bb.landingY += bb.vy * dt;
    if (bb.landingX < 22.5 && Math.abs(bb.landingY - 50) < 12.5) bb.landingX = 22.5;
    if (bb.landingX > 177.5 && Math.abs(bb.landingY - 50) < 12.5) bb.landingX = 177.5;
    const benCircle = { x: bb.landingX, y: bb.landingY, vx: bb.vx, vy: bb.vy, r: BIG_BEN_CHASE_SOLID_RADIUS };
    constrainCircleToRink(benCircle, 0.25);
    bb.landingX = benCircle.x;
    bb.landingY = benCircle.y;
    bb.x = bb.landingX;
    bb.vx = benCircle.vx;
    bb.vy = benCircle.vy;
    if (Math.hypot(bb.vx, bb.vy) > 0.5) {
      bb.facing = Math.atan2(bb.vy, bb.vx);
    }

    const catchDist = Math.hypot(dude.x - bb.landingX, dude.y - bb.landingY);
    const minChaseSec = bb.fastCatch ? 0.20 : 1.80;
    if (bb.chaseElapsed >= minChaseSec && (catchDist <= 9.4 || bb.chaseElapsed >= 16.5)) {
      // If safety cap triggered, pull Big Ben right into punching reach!
      if (catchDist > 9.4) {
        const cx = (dude.x - bb.landingX) / Math.max(1, catchDist);
        const cy = (dude.y - bb.landingY) / Math.max(1, catchDist);
        bb.landingX = dude.x - cx * 7.2;
        bb.landingY = dude.y - cy * 7.2;
        bb.x = bb.landingX;
      }
      bb.phase = 'punching';
      bb.timer = 0;
      bb.punchLanded = false;
      dude.shout = '"NOOO NOT THE HAYMAKER—"';
    }
    return;
  }

  if (bb.phase === 'punching') {
    bb.timer += dt;
    bb.airY = 0;
    bb.vx *= Math.pow(0.08, dt);
    bb.vy *= Math.pow(0.08, dt);
    const dx = dude.x - bb.landingX;
    const dy = dude.y - bb.landingY;
    const d = Math.hypot(dx, dy) || 1;
    const pnx = dx / d;
    const pny = dy / d;
    bb.facing = Math.atan2(pny, pnx);

    if (!bb.punchLanded) {
      // Cowering RingDude skids right in front of Big Ben's winding-up fist!
      dude.vx *= Math.pow(0.05, dt);
      dude.vy *= Math.pow(0.05, dt);
      dude.facing = Math.atan2(-pny, -pnx);
      if (bb.timer >= 0.25) {
        bb.punchLanded = true;
        bb.shockwaveTimer = 0.01;
        dude.shatteredState = 'on_ice';
        dude.destructionKind = 'classic_shatter';
        dude.vx = 0;
        dude.vy = 0;
        dude.aiTag = '💥 PUNCHED INTO ORBIT!';
        dude.shatterPieces = createHighEnergyPunchPieces(dude, pnx, pny);
        state.crowdExcitement = 1.0;
        if (state.sfx && state.sfx.bodyCheck) state.sfx.bodyCheck(66, true);
        if (onLog) {
          onLog(
            `🥊💥 MEGATON PUNCH!! BIG BEN finally corners RingDude ${dude.name} and uncorks a colossal right hook — ${dude.name} SPLITS APART into seven high-velocity pieces ricocheting across the entire rink!!`,
            null,
            true
          );
        }
        if (typeof state._onShatterEventHook === 'function') {
          state._onShatterEventHook({
            stage: 'big_ben_chase_punch',
            bigBen: bb,
            dude
          });
        }
      }
    }

    if (bb.timer >= (bb.punchDuration || 0.62)) {
      const exitSpot = pickNearestBigBenExitSpot(bb.landingX, bb.landingY);
      bb.exitX = exitSpot.x;
      bb.exitBoardY = exitSpot.boardY;
      bb.exitInwardY = exitSpot.inwardY;
      bb.exitApproachY = exitSpot.boardY + exitSpot.inwardY * 7.2;
      bb.phase = 'running_to_exit';
      bb.timer = 0;
    }
    return;
  }

  if (bb.phase === 'running_to_exit') {
    bb.timer += dt;
    bb.airY = 0;
    const tx = (bb.exitX ?? bb.landingX) - bb.landingX;
    const ty = (bb.exitApproachY ?? 92.8) - bb.landingY;
    const dist = Math.hypot(tx, ty);
    if (dist <= 3.2 || bb.timer >= 4.2) {
      bb.jumpStartX = bb.landingX;
      bb.jumpStartY = bb.landingY;
      bb.boardY = bb.exitBoardY ?? 100;
      bb.inwardY = bb.exitInwardY ?? -1;
      bb.x = bb.exitX ?? bb.landingX;
      bb.vx = 0;
      bb.vy = 0;
      bb.phase = 'jumping_out';
      bb.timer = 0;
      return;
    }
    const runSpd = 26.0;
    bb.vx = lerp(bb.vx || 0, (tx / dist) * runSpd, clamp(dt * 8.0, 0, 1));
    bb.vy = lerp(bb.vy || 0, (ty / dist) * runSpd, clamp(dt * 8.0, 0, 1));
    bb.landingX = clamp(bb.landingX + bb.vx * dt, 18, 182);
    bb.landingY = clamp(bb.landingY + bb.vy * dt, 6, 94);
    bb.x = bb.landingX;
    if (Math.hypot(bb.vx, bb.vy) > 0.5) {
      bb.facing = Math.atan2(bb.vy, bb.vx);
    }
    return;
  }

  if (bb.phase === 'jumping_out') {
    bb.timer += dt;
    const dur = Math.max(0.30, bb.jumpOutDuration || 0.78);
    const u = clamp(bb.timer / dur, 0, 1);
    const destX = bb.exitX ?? bb.jumpStartX ?? bb.landingX;
    const destY = (bb.exitBoardY ?? 100) - (bb.exitInwardY ?? -1) * 4.4;
    bb.landingX = lerp(bb.jumpStartX ?? destX, destX, u);
    bb.landingY = lerp(bb.jumpStartY ?? 92.8, destY, u);
    bb.x = bb.landingX;
    bb.airY = Math.sin(u * Math.PI) * 10.8;
    bb.facing = Math.atan2(destY - (bb.jumpStartY ?? 50), destX - (bb.jumpStartX ?? destX));

    if (bb.timer >= dur) {
      bb.benGone = true;
      bb.airY = 0;
      bb.phase = 'aftermath';
      bb.timer = 0;
      if (onLog) {
        onLog(
          `🏃‍♂️💨 JOB DONE! Big Ben leaps clean back over the plexiglass into the audience while ${dude.name}'s shattered pieces finish bouncing off the boards!`,
          null,
          true
        );
      }
      if (typeof state._onShatterEventHook === 'function') {
        state._onShatterEventHook({
          stage: 'big_ben_chase_exit',
          bigBen: bb,
          dude
        });
      }
    }
    return;
  }

  if (bb.phase === 'aftermath') {
    bb.timer += dt;
    if (bb.timer >= 4.5) {
      state.bigBen = null;
      state.bigBenCooldown = Math.max(state.bigBenCooldown || 0, Math.min(75, getTotalGameSimSeconds(state) * 0.34));
    }
  }
}

function enforceBigBenChaseCollisions(state, dt, onLog = null) {
  const bb = state && state.bigBen;
  if (!bb || bb.variant !== 'ring_dude_chase') return;

  const benOnIce =
    bb.phase === 'chasing' ||
    bb.phase === 'punching' ||
    bb.phase === 'running_to_exit' ||
    (bb.phase === 'jumping_in' && (bb.airY || 0) < 3.6 && (bb.timer || 0) >= (bb.jumpInDuration || 0.66) * 0.62) ||
    (bb.phase === 'jumping_out' && (bb.airY || 0) < 3.6 && (bb.timer || 0) <= (bb.jumpOutDuration || 0.78) * 0.32);

  const dude = bb.chaseDude;
  const dudeOnIce = Boolean(
    dude &&
    dude.shatteredState !== 'on_ice' &&
    (dude.brawlLiftY || 0) < 3.4 &&
    bb.phase !== 'throwing'
  );

  if (!benOnIce && !dudeOnIce) return;

  const bbx = bb.landingX;
  const bby = bb.landingY;
  const benR = BIG_BEN_CHASE_SOLID_RADIUS;
  const dudeR = dude ? (dude.r || 3.1) : 3.1;

  for (const pl of state.players || []) {
    if (pl.penaltyState === 'box' || isPlayerShatteredOnIce(pl)) continue;

    // 1. Solid Indestructible Barrier around Chased RingDude (skaters cannot skate through OR destroy them!)
    if (dudeOnIce) {
      const dx = pl.x - dude.x;
      const dy = pl.y - dude.y;
      const d = Math.hypot(dx, dy);
      const minD = pl.r + dudeR;
      if (d < minD) {
        const nx = d > 0.01 ? dx / d : Math.cos(dude.facing || 0);
        const ny = d > 0.01 ? dy / d : Math.sin(dude.facing || 0);
        const overlap = minD - d + 0.14;
        pl.x += nx * overlap * 0.65;
        pl.y += ny * overlap * 0.65;
        dude.x -= nx * overlap * 0.35;
        dude.y -= ny * overlap * 0.35;
        constrainCircleToRink(pl, 0.35);
        constrainCircleToRink(dude, 0.35);
        // If pinned against boards, slide skater tangentially around the RingDude so overlap is strictly 0!
        const reD = Math.hypot(pl.x - dude.x, pl.y - dude.y);
        if (reD < minD) {
          const tx = -ny;
          const ty = nx;
          const sign = (tx * (100 - pl.x) + ty * (50 - pl.y)) >= 0 ? 1 : -1;
          pl.x = clamp(dude.x + tx * sign * (minD + 0.2), 6, 194);
          pl.y = clamp(dude.y + ty * sign * (minD + 0.2), 5, 95);
          constrainCircleToRink(pl, 0.35);
        }
        const vn = (pl.vx || 0) * nx + (pl.vy || 0) * ny;
        if (vn < 0) {
          pl.vx -= vn * nx * 1.25;
          pl.vy -= vn * ny * 1.25;
        }
        // Defuse any body-check lunge harmlessly without hurting the chased RingDude!
        if ((pl.checkLungeTimer || 0) > 0 || (pl.checkIntentTimer || 0) > 0) {
          pl.checkLanded = true;
          pl.checkLungeTimer = 0;
          pl.checkIntentTimer = 0;
          pl.checkOffBalanceTimer = Math.max(pl.checkOffBalanceTimer || 0, 0.45);
        }
      }
    }

    // 2. Solid Immovable Barrier around Rampaging Big Ben — bumping into Big Ben knocks skaters OUT COLD for a while!
    if (benOnIce) {
      const dx = pl.x - bbx;
      const dy = pl.y - bby;
      const d = Math.hypot(dx, dy);
      const minD = pl.r + benR;
      if (d < minD) {
        const nx = d > 0.01 ? dx / d : Math.cos(bb.facing || 0);
        const ny = d > 0.01 ? dy / d : Math.sin(bb.facing || 0);
        pl.x = bbx + nx * (minD + 0.22);
        pl.y = bby + ny * (minD + 0.22);
        constrainCircleToRink(pl, 0.35);
        collideSkaterWithGoalExterior(pl);
        const reD = Math.hypot(pl.x - bbx, pl.y - bby);
        if (reD < minD) {
          const tx = -ny;
          const ty = nx;
          const sign = (tx * (100 - bbx) + ty * (50 - bby)) >= 0 ? 1 : -1;
          pl.x = clamp(bbx + tx * sign * (minD + 0.25), 6, 194);
          pl.y = clamp(bby + ty * sign * (minD + 0.25), 5, 95);
          constrainCircleToRink(pl, 0.35);
        }

        if (pl.isGoalie) {
          const vn = (pl.vx || 0) * nx + (pl.vy || 0) * ny;
          if (vn < 0) {
            pl.vx -= vn * nx * 1.3;
            pl.vy -= vn * ny * 1.3;
          }
        } else {
          const alreadyFreshlyKO = Boolean(pl.knockedOutByBigBen && (pl.knockdownTimer || 0) > BIG_BEN_KO_DURATION_SEC - 1.2);
          pl.knockdownStyle = (pl.y < 15 || pl.y > 85 || pl.x < 18 || pl.x > 182) ? 'board_crumple' : 'back_slide';
          pl.knockdownDir = nx >= 0 ? 1 : -1;
          pl.knockdownTotal = BIG_BEN_KO_DURATION_SEC;
          pl.knockdownTimer = Math.max(pl.knockdownTimer || 0, BIG_BEN_KO_DURATION_SEC);
          pl.knockedOutByBigBen = true;
          pl.knockedOutX = pl.x;
          pl.knockedOutY = pl.y;
          pl.dazedTimer = Math.max(pl.dazedTimer || 0, 75);
          pl.dazedBy = 'Big Ben';
          pl.stumbleTimer = 0;
          pl.slapWindupTimer = 0;
          pl.humanSlapCharging = false;
          pl.checkLungeTimer = 0;
          pl.checkIntentTimer = 0;
          pl.pickupCooldown = Math.max(pl.pickupCooldown || 0, 1.5);
          pl.vx = nx * 23.0 + (bb.vx || 0) * 0.40;
          pl.vy = ny * 23.0 + (bb.vy || 0) * 0.40;
          pl.aiTag = '💫 KNOCKED OUT!';
          pl.aiDetail = 'Knocked out cold after bumping into rampaging Big Ben!';

          if (state.puck && state.puck.owner === pl) {
            state.puck.owner = null;
            state.puck.vx = nx * 36.0;
            state.puck.vy = ny * 36.0;
            state.puck.isShot = false;
            state.puck.isSlapshot = false;
            state.puck.passTargetId = null;
          }

          if (!alreadyFreshlyKO) {
            if (!Array.isArray(bb.knockedOutIds)) bb.knockedOutIds = [];
            if (!bb.knockedOutIds.includes(pl.id)) bb.knockedOutIds.push(pl.id);
            if (state.sfx && state.sfx.bodyCheck) state.sfx.bodyCheck(52, false);
            if (onLog) {
              onLog(
                `💫💥 KNOCKED OUT!! ${pl.name} bumped into rampaging BIG BEN and got flattened — knocked out cold on the ice!`,
                pl.team,
                true
              );
            }
            if (typeof state._onShatterEventHook === 'function') {
              state._onShatterEventHook({
                stage: 'big_ben_chase_ko',
                bigBen: bb,
                victim: pl
              });
            }
          }
        }
      }
    }
  }

  // Loose puck also bounces solidly off Big Ben and the chased RingDude!
  if (state.puck && !state.puck.owner && (state.puck.z || 0) < 3.6) {
    if (benOnIce) {
      const dx = state.puck.x - bbx;
      const dy = state.puck.y - bby;
      const d = Math.hypot(dx, dy);
      const minD = benR + 0.65;
      if (d < minD && d > 0.01) {
        const nx = dx / d;
        const ny = dy / d;
        state.puck.x = bbx + nx * (minD + 0.06);
        state.puck.y = bby + ny * (minD + 0.06);
        const vn = state.puck.vx * nx + state.puck.vy * ny;
        if (vn < 0) {
          state.puck.vx -= vn * nx * 1.38;
          state.puck.vy -= vn * ny * 1.38;
        }
      }
    }
    if (dudeOnIce) {
      const dx = state.puck.x - dude.x;
      const dy = state.puck.y - dude.y;
      const d = Math.hypot(dx, dy);
      const minD = dudeR + 0.55;
      if (d < minD && d > 0.01) {
        const nx = dx / d;
        const ny = dy / d;
        state.puck.x = dude.x + nx * (minD + 0.06);
        state.puck.y = dude.y + ny * (minD + 0.06);
        const vn = state.puck.vx * nx + state.puck.vy * ny;
        if (vn < 0) {
          state.puck.vx -= vn * nx * 1.30;
          state.puck.vy -= vn * ny * 1.30;
        }
      }
    }
  }
}

function stepBigBenEvent(state, dt, onLog) {
  if (!state) return;
  const craziness = resolveCrazinessLevel(state);
  if (state.phase === 'play') {
    state.bigBenPlayElapsed = (state.bigBenPlayElapsed || 0) + dt;
    if ((state.bigBenCooldown || 0) > 0) {
      state.bigBenCooldown = Math.max(0, state.bigBenCooldown - dt);
    }
    if (!state.bigBen && !state.bigBenPendingStoppage) {
      if (state.forceBigBenSpawn) {
        const forcedOpts = typeof state.forceBigBenSpawn === 'object' ? state.forceBigBenSpawn : {};
        state.forceBigBenSpawn = false;
        triggerBigBenGlassEvent(state, forcedOpts, onLog);
      } else if (
        craziness >= 2 &&
        (state.bigBenCooldown || 0) <= 0 &&
        (state.crazyEventCooldown || 0) <= 0 &&
        state.bigBenPlayElapsed >= 16.0 &&
        (state.bigBenCount || 0) < 1
      ) {
        // Rare highlight spectacle (~19% chance of 1 Big Ben event in a game, strictly capped at 1 per game!)
        const totalSimSec = getTotalGameSimSeconds(state);
        const hazardPerSec = 0.22 / totalSimSec;
        if (Math.random() < hazardPerSec * dt) {
          triggerBigBenGlassEvent(state, {}, onLog);
        }
      }
    }
  }

  const bb = state.bigBen;
  if (!bb) return;
  const variant = bb.variant || 'glass_crash';

  if (bb.shockwaveTimer > 0) {
    bb.shockwaveTimer += dt;
  }

  if (variant === 'ring_dude_chase') {
    stepBigBenRingDudeChase(state, bb, dt, onLog);
    return;
  }

  if (bb.phase === 'banging') {
    if (state.phase !== 'play') return;
    bb.timer += dt;
    if (variant === 'glass_crash') {
      while (bb.bangCount < BIG_BEN_BANG_TIMES.length && bb.timer >= BIG_BEN_BANG_TIMES[bb.bangCount]) {
        bb.bangCount++;
        bb.crackLevel = clamp(bb.bangCount / BIG_BEN_BANG_TIMES.length, 0.18, 0.98);
        const intensity = 0.80 + bb.bangCount * 0.14;
        if (state.sfx && state.sfx.glassBang) state.sfx.glassBang(intensity);
        state.crowdSplash = { x: bb.x, y: 6.0, z: bb.boardY === 0 ? -16 : 116, intensity: 0.75 + bb.bangCount * 0.1 };
      }
    } else {
      while (bb.bangCount < 3 && bb.timer >= (0.35 + bb.bangCount * 0.65)) {
        bb.bangCount++;
        state.crowdSplash = { x: bb.landingX, y: 6.0, z: bb.boardY === 0 ? -16 : 116, intensity: 0.82 + bb.bangCount * 0.1 };
      }
    }

    if (bb.timer >= bb.bangDuration) {
      bb.timer = 0;
      bb.breakElapsed = 0;
      if (variant === 'runaway_cart') {
        bb.phase = 'rolling';
        bb.impactApplied = true;
        bb.shockwaveTimer = 0.01;
        state.bigBenPendingStoppage = true;
        state._bigBenStoppageReplayLaunched = false;
        state.crowdExcitement = 1.0;
        if (state.sfx && state.sfx.bodyCheck) state.sfx.bodyCheck(48, true);
        sweepBigBenRollingImpact(state);
      } else {
        bb.phase = 'falling';
        bb.glassBroken = variant === 'glass_crash';
        bb.crackLevel = variant === 'glass_crash' ? 1.0 : 0;
        if (variant === 'glass_crash' && state.sfx && state.sfx.glassShatterCrash) {
          state.sfx.glassShatterCrash();
        }
      }
    }
  } else if (bb.phase === 'rolling') {
    bb.timer += dt;
    bb.breakElapsed = (bb.breakElapsed || 0) + dt;
    const rollDur = Math.max(0.35, bb.rollDuration || 1.65);
    const u = clamp(bb.timer / rollDur, 0, 1);
    const easeU = 1 - Math.pow(1 - u, 1.65);
    bb.x = lerp(bb.startX, bb.endX, easeU);
    bb.landingX = bb.x;
    bb.landingY = lerp(bb.startY, bb.endY, easeU);
    sweepBigBenRollingImpact(state);
    if (bb.timer >= rollDur) {
      finalizeBigBenRollingCrashAnnouncement(state, onLog);
      bb.phase = 'on_ice';
      bb.timer = 0;
    }
  } else if (bb.phase === 'falling') {
    bb.timer += dt;
    bb.breakElapsed = (bb.breakElapsed || 0) + dt;
    const impactMoment = variant === 'cannonball_splash' ? 0.46 : (variant === 'bench_crowd_surf' ? 0.50 : 0.36);
    if (!bb.impactApplied && bb.timer >= impactMoment) {
      if (variant !== 'glass_crash' && state.sfx && state.sfx.bodyCheck) {
        state.sfx.bodyCheck(52, false);
      }
      applyBigBenIceImpact(state, onLog);
    }
    if (bb.timer >= (bb.fallDuration || 0.72)) {
      if (!bb.impactApplied) applyBigBenIceImpact(state, onLog);
      bb.phase = 'on_ice';
      bb.timer = 0;
    }
  } else if (bb.phase === 'on_ice') {
    bb.timer += dt;
    bb.breakElapsed = (bb.breakElapsed || 0) + dt;
  }
}

// ============================================================================
// THE RINGDUDES — 30-OVR Fan Kinship Invaders (Craziness Level 2)
// ============================================================================
function findRingDudeSpec(key) {
  return RING_DUDES_ROSTER.find(r => r.key === key) || RING_DUDES_ROSTER[0];
}

export function triggerRingDudesInvasion(state, opts = {}, onLog = null) {
  if (typeof opts === 'function') {
    const fn = opts;
    opts = (onLog && typeof onLog === 'object') ? onLog : {};
    onLog = fn;
  }
  opts = opts || {};
  if (typeof onLog !== 'function') onLog = null;
  if (!state || state.ringDudes) return null;
  if (!opts.force && resolveCrazinessLevel(state) < 2) return null;

  const cheerSide = (opts.cheerSide === 'left' || opts.cheerSide === 'right')
    ? opts.cheerSide
    : (Math.random() < 0.5 ? 'left' : 'right');
  const oppSide = cheerSide === 'left' ? 'right' : 'left';
  const cheerTeamId = (state.matchup && state.matchup[cheerSide]) || (cheerSide === 'left' ? 'red' : 'blue');
  const cheerTeamName = (state.teamNames && state.teamNames[cheerSide]) || cheerTeamId;
  const oppTeamName = (state.teamNames && state.teamNames[oppSide]) || oppSide;
  const cheerShort = String(cheerTeamName).replace(/[^A-Za-z0-9]/g, '').slice(0, 3).toUpperCase() || 'FAN';

  const boardY = (opts.boardY === 0 || opts.boardY === 100)
    ? opts.boardY
    : (Math.random() < 0.70 ? 100 : 0);
  const inwardY = boardY === 0 ? 1 : -1;
  const baseEntryX = typeof opts.entryX === 'number'
    ? clamp(opts.entryX, 34, 166)
    : (boardY === 0 ? (Math.random() < 0.5 ? 46 : 154) : clamp(78 + (Math.random() - 0.5) * 44, 42, 158));

  const roster = Array.isArray(opts.keys) && opts.keys.length > 0
    ? RING_DUDES_ROSTER.filter(r => opts.keys.includes(r.key))
    : RING_DUDES_ROSTER;

  const seq = (state.ringDudesCount || 0) + 1;
  state.ringDudesCount = seq;
  state.crazyEventCooldown = Math.max(state.crazyEventCooldown || 0, 52.0 / getSimPaceScale(state));

  const invaders = roster.map((spec, idx) => {
    const spreadX = (idx - (roster.length - 1) * 0.5) * 4.8;
    const rawX = clamp(baseEntryX + spreadX, 26, 174);
    const entryX = (boardY === 0 && rawX > 60 && rawX < 140)
      ? (rawX < 100 ? 58 - (idx % 3) * 4 : 142 + (idx % 3) * 4)
      : rawX;
    const entryY = boardY + inwardY * (4.2 + (idx % 2) * 2.4);
    return {
      id: `RD_${spec.key}`,
      player_id: spec.key,
      ringDudeKey: spec.key,
      isRingDude: true,
      isGoalie: false,
      name: spec.name,
      title: spec.title,
      classRole: spec.classRole,
      team: cheerSide,
      teamId: cheerTeamId,
      cheerSide,
      oppSide,
      cheerShort,
      cheerTeamName,
      race: spec.race,
      gender: spec.gender || 'male',
      hand: spec.hand || 'R',
      num: spec.num,
      overall: 30,
      maxHits: spec.maxHits || 2,
      hitsTaken: 0,
      hitInvulnTimer: 0,
      maxSpeed: spec.maxSpeed || 19.5,
      disruptBonus: spec.disruptBonus || 0.05,
      bootsNeverStop: Boolean(spec.bootsNeverStop),
      build: { ...spec.build },
      r: spec.build.radius || 3.0,
      skills: { ...spec.skills },
      ratings: {
        overall: 30,
        skating: spec.skills.speed,
        shooting: 29,
        passing: spec.skills.puckControl,
        defense: spec.skills.checking,
        iq: 30
      },
      x: entryX,
      y: entryY,
      vx: (Math.random() - 0.5) * 4,
      vy: inwardY * (13 + (idx % 3) * 2),
      facing: inwardY > 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
      targetX: 100,
      targetY: 50,
      shout: spec.shouts[0] || '',
      shoutIdx: 0,
      shoutTimer: 1.8 + idx * 0.55,
      attackCooldown: 0.45 + idx * 0.12,
      hitAnimTimer: 0,
      hitAnimTotal: 0.45,
      knockdownTimer: 0,
      knockdownTotal: 0.84,
      knockdownStyle: null,
      knockdownDir: 1,
      stumbleTimer: 0,
      slapWindupTimer: 0,
      slapFollowTimer: 0,
      aiTag: `GO ${cheerShort}!`,
      shatteredState: null,
      shatterPieces: null
    };
  });

  const rd = {
    seq,
    cheerSide,
    oppSide,
    cheerTeamId,
    cheerTeamName,
    oppTeamName,
    cheerShort,
    boardY,
    timer: 0,
    benScoldedSal: false,
    invaders
  };
  state.ringDudes = rd;
  state.crowdExcitement = 1.0;

  if (onLog) {
    onLog(
      `🚨🎉 RINGDUDES ON THE ICE!! Kinship leader Jory and the 30-OVR RINGDUDES (${invaders.map(d => d.name).join(', ')}) leap over the boards decked out in ${cheerTeamName} jerseys & scarves to cheer for ${cheerTeamName} and attack ${oppTeamName}!`,
      cheerSide,
      true
    );
  }
  if (typeof state._onShatterEventHook === 'function') {
    state._onShatterEventHook({ stage: 'ring_dudes_invasion', ringDudes: rd });
  }
  triggerQuoteEvent(state, {
    tag: 'ring_dudes',
    team: oppSide,
    targetRace: 'hobbit',
    allowReferee: true,
    allowCoach: true,
    allowAnyPresent: true,
    chance: 0.92
  });
  return rd;
}

export function hitRingDude(dude, hitter, nx, ny, impactSpeed = 40, state = null, onLog = null, opts = {}) {
  if (!dude || dude.shatteredState === 'on_ice') return false;
  if (!opts.forceBurst && (dude.hitInvulnTimer || 0) > 0) return false;

  const dLen = Math.hypot(nx, ny) || 1;
  const ux = nx / dLen;
  const uy = ny / dLen;

  const maxHits = Math.max(1, dude.maxHits || 4);
  const dmg = opts.forceBurst ? maxHits : Math.max(1, Number(opts.damage) || 1);
  dude.hitsTaken = (dude.hitsTaken || 0) + dmg;

  if (dude.hitsTaken >= maxHits) {
    return shatterRingDude(dude, hitter, ux, uy, impactSpeed, state, onLog) ? 'shattered' : false;
  }

  // Non-lethal hit (RingDudes take 4–6 hits before bursting!): knock them tumbling across the ice!
  if (hitter && state && Array.isArray(state.players) && state.players.includes(hitter) && !hitter.isGoalie) {
    hitter.hitAnimTotal = 0.45;
    hitter.hitAnimTimer = Math.max(hitter.hitAnimTimer || 0, 0.38);
    if (state.stats && state.stats.hits && hitter.team) {
      state.stats.hits[hitter.team] = (state.stats.hits[hitter.team] || 0) + 1;
    }
    ensurePlayerGameStats(hitter).hits++;
  }

  const nearBoards = dude.y < 15 || dude.y > 85 || dude.x < 19 || dude.x > 181;
  if (state && state.sfx && state.sfx.bodyCheck) {
    state.sfx.bodyCheck(Math.max(impactSpeed, 36), nearBoards);
  }

  const kbSpd = clamp(impactSpeed * 0.56, 16.5, 26.0);
  dude.vx = ux * kbSpd;
  dude.vy = uy * kbSpd;
  dude.hitInvulnTimer = 1.05;
  dude.attackCooldown = Math.max(dude.attackCooldown || 0, 1.35);

  const styles = ['back_slide', 'spin_fall', 'yard_sale'];
  dude.knockdownStyle = styles[(dude.hitsTaken - 1) % styles.length];
  dude.knockdownDir = Math.random() < 0.5 ? 1 : -1;
  dude.knockdownTotal = 0.84;
  dude.knockdownTimer = 0.84;

  const hitsLeft = Math.max(1, maxHits - dude.hitsTaken);
  dude.aiTag = `💥 ${hitsLeft} HIT${hitsLeft === 1 ? '' : 'S'} LEFT!`;

  const spec = findRingDudeSpec(dude.ringDudeKey);
  if (spec && Array.isArray(spec.hitReacts) && spec.hitReacts.length > 0) {
    dude.shout = spec.hitReacts[(dude.hitsTaken - 1) % spec.hitReacts.length];
  } else {
    dude.shout = '"OOF!! STILL STANDING!"';
  }
  dude.shoutTimer = 2.4;

  const hitterName = (hitter && hitter.name) ? hitter.name : 'A heavy check';
  if (onLog) {
    onLog(
      `💥 ${hitterName} sends RingDude ${dude.name} flying across the ice (${hitsLeft} hit${hitsLeft === 1 ? '' : 's'} left before bursting)!`,
      hitter && hitter.team ? hitter.team : null
    );
  }
  if (state && typeof state._onShatterEventHook === 'function') {
    state._onShatterEventHook({
      stage: 'ring_dude_hit',
      dude,
      hitter: hitter || null,
      hitsLeft,
      maxHits,
      ringDudes: state.ringDudes || null
    });
  }
  return 'hit';
}

export function shatterRingDude(dude, hitter, nx, ny, impactSpeed = 40, state = null, onLog = null) {
  if (!dude || dude.shatteredState === 'on_ice') return false;
  const dLen = Math.hypot(nx, ny) || 1;
  const ux = nx / dLen;
  const uy = ny / dLen;

  dude.hitsTaken = Math.max(dude.hitsTaken || 0, dude.maxHits || 2);
  dude.hitInvulnTimer = 0;
  dude.shatteredState = 'on_ice';
  dude.vx = 0;
  dude.vy = 0;
  dude.knockdownTimer = 0;
  dude.stumbleTimer = 0;
  dude.hitAnimTimer = 0;
  dude.aiTag = '💥 SHATTERED!';
  dude.shatterPieces = createShatterPieces(dude, ux, uy, Math.max(impactSpeed, 38));

  if (hitter && state && Array.isArray(state.players) && state.players.includes(hitter) && !hitter.isGoalie) {
    hitter.hitAnimTotal = 0.48;
    hitter.hitAnimTimer = Math.max(hitter.hitAnimTimer || 0, 0.42);
    if (state.stats && state.stats.hits && hitter.team) {
      state.stats.hits[hitter.team] = (state.stats.hits[hitter.team] || 0) + 1;
    }
    ensurePlayerGameStats(hitter).hits++;
  }

  const nearBoards = dude.y < 15 || dude.y > 85 || dude.x < 19 || dude.x > 181;
  if (state && state.sfx && state.sfx.bodyCheck) {
    state.sfx.bodyCheck(Math.max(impactSpeed, 44), nearBoards);
  }

  const spec = findRingDudeSpec(dude.ringDudeKey);
  const msg = spec && typeof spec.shatterLog === 'function'
    ? spec.shatterLog(hitter || { name: 'A thunderous hit' })
    : `💥 ${dude.name} gets trucked and shatters into seven pieces across the ice!`;
  if (onLog) {
    onLog(msg, hitter && hitter.team ? hitter.team : null, true);
  }
  if (state && typeof state._onShatterEventHook === 'function') {
    state._onShatterEventHook({
      stage: 'ring_dude_shattered',
      dude,
      hitter: hitter || null,
      ringDudes: state.ringDudes || null
    });
  }
  return true;
}

export function resolveRingDudesStoppageCleanup(state, onLog = null, opts = {}) {
  if (!state || !state.ringDudes) return false;
  const rd = state.ringDudes;
  const invaders = Array.isArray(rd.invaders) ? rd.invaders : [];
  const intact = invaders.filter(d => d && d.shatteredState !== 'on_ice');
  const shatteredCount = invaders.length - intact.length;
  const forceAll = Boolean(opts && opts.forceAll);

  // If any RingDudes are still standing and the game isn't over, they dodge security and stay on the ice past the whistle!
  if (!forceAll && intact.length > 0) {
    const dot = state.nextFaceoffDot || { x: 100, y: 50 };
    for (let i = 0; i < intact.length; i++) {
      const d = intact[i];
      d.vx = 0;
      d.vy = 0;
      d.knockdownTimer = 0;
      d.hitInvulnTimer = 0;
      const dx = d.x - (dot.x ?? 100);
      const dy = d.y - (dot.y ?? 50);
      const dist = Math.hypot(dx, dy);
      if (dist < 14.5) {
        const ang = dist > 0.2 ? Math.atan2(dy, dx) : (i * 1.1);
        d.x = clamp((dot.x ?? 100) + Math.cos(ang) * 16.0, 20, 180);
        d.y = clamp((dot.y ?? 50) + Math.sin(ang) * 16.0, 12, 88);
      }
    }
    if (shatteredCount > 0) {
      rd.invaders = intact;
      if (onLog) {
        onLog(
          `🧹 Whistle! Arena crew sweeps up ${shatteredCount} shattered RingDude${shatteredCount === 1 ? '' : 's'}, while the remaining ${intact.length} RingDude${intact.length === 1 ? '' : 's'} dodge security and stay on the ice!`,
          rd.cheerSide
        );
      }
    }
    return false;
  }

  state.ringDudes = null;
  state.ringDudesCooldown = Math.max(state.ringDudesCooldown || 0, Math.min(80, getTotalGameSimSeconds(state) * 0.36));

  if (onLog && (shatteredCount > 0 || intact.length > 0)) {
    const summary = shatteredCount > 0 && intact.length > 0
      ? `sweeps up ${shatteredCount} shattered RingDude${shatteredCount > 1 ? 's' : ''} in pieces and escorts the other ${intact.length}`
      : (shatteredCount > 0
          ? `sweeps the last ${shatteredCount} shattered RingDude${shatteredCount === 1 ? "'s" : "s'"} scattered pieces`
          : `escorts Jory and the RingDudes`);
    onLog(`🧹 SECURITY SWEEP! Arena guards rush out and ${summary} off the ice!`, null);
  }
  if (typeof state._onShatterEventHook === 'function') {
    state._onShatterEventHook({ stage: 'ring_dudes_cleanup', shatteredCount, intactCount: intact.length });
  }
  return true;
}

function stepRingDudesEvent(state, dt, onLog) {
  if (!state) return;
  const craziness = resolveCrazinessLevel(state);

  if (state.phase === 'play') {
    state.ringDudesPlayElapsed = (state.ringDudesPlayElapsed || 0) + dt;
    if ((state.ringDudesCooldown || 0) > 0) {
      state.ringDudesCooldown = Math.max(0, state.ringDudesCooldown - dt);
    }
    if (!state.ringDudes) {
      if (state.forceRingDudesSpawn) {
        state.forceRingDudesSpawn = false;
        triggerRingDudesInvasion(state, { force: true }, onLog);
      } else if (
        craziness >= 2 &&
        !(state.bigBen && state.bigBen.phase !== 'on_ice') &&
        (state.ringDudesCooldown || 0) <= 0 &&
        (state.crazyEventCooldown || 0) <= 0 &&
        state.ringDudesPlayElapsed >= 18.0 &&
        (state.ringDudesCount || 0) < 1
      ) {
        const totalSimSec = getTotalGameSimSeconds(state);
        const hazardPerSec = 0.24 / totalSimSec;
        if (Math.random() < hazardPerSec * dt) {
          triggerRingDudesInvasion(state, {}, onLog);
        }
      }
    }
  }

  const rd = state.ringDudes;
  if (!rd || !Array.isArray(rd.invaders)) return;
  if (state.phase !== 'play') return;

  rd.timer = (rd.timer || 0) + dt;

  // Raid Leader Big Ben gets audibly frustrated with hateful Guardian Sal's out-of-line trash talk!
  if (!rd.benScoldedSal && rd.timer >= 1.5) {
    const sal = rd.invaders.find(d => d.ringDudeKey === 'sal');
    if (sal) {
      rd.benScoldedSal = true;
      const salSpec = findRingDudeSpec('sal');
      const scolds = (salSpec && salSpec.bigBenScolds) || [];
      const scoldLine = sal.shatteredState === 'on_ice'
        ? '😤 BIG BEN facepalms in his huge white hoodie at shattered Sal: "DAMMIT SAL, THAT\'S WHAT YOU GET! You were way out of line!"'
        : (scolds[Math.floor(Math.random() * scolds.length)] ||
           '😤 BIG BEN yells down at Sal: "DAMMIT SAL, CUT IT OUT! You\'re way out of line!"');
      if (sal.shatteredState !== 'on_ice') {
        sal.shout = '"YOU ALL SUCK! ABSOLUTE GARBAGE!!"';
      }
      if (onLog) onLog(scoldLine, rd.cheerSide, true);
      if (typeof state._onShatterEventHook === 'function') {
        state._onShatterEventHook({ stage: 'big_ben_scolds_sal', sal, line: scoldLine, ringDudes: rd });
      }
    }
  }

  const oppSkaters = state.players.filter(
    p => p.team === rd.oppSide && !p.isGoalie && !isPlayerUnavailable(p)
  );
  const allActiveSkaters = state.players.filter(
    p => !p.isGoalie && !isPlayerUnavailable(p)
  );

  // If Big Ben just landed on the ice near any intact RingDude, Big Ben crushes them immediately!
  if (state.bigBen && state.bigBen.impactApplied) {
    const bbx = state.bigBen.landingX;
    const bby = state.bigBen.landingY;
    for (const dude of rd.invaders) {
      if (dude.shatteredState === 'on_ice') continue;
      const db = Math.hypot(dude.x - bbx, dude.y - bby);
      if (db <= BIG_BEN_SHATTER_RADIUS) {
        const dSafe = Math.max(0.5, db);
        hitRingDude(dude, { name: 'Big Ben' }, (dude.x - bbx) / dSafe, (dude.y - bby) / dSafe, 50, state, onLog, { forceBurst: true });
      }
    }
  }

  const puck = state.puck;
  const loosePuckSpd = (!puck.owner) ? Math.hypot(puck.vx || 0, puck.vy || 0) : 0;

  for (let i = 0; i < rd.invaders.length; i++) {
    const dude = rd.invaders[i];
    if (dude.shatteredState === 'on_ice') continue;

    if (dude.hitInvulnTimer > 0) dude.hitInvulnTimer = Math.max(0, dude.hitInvulnTimer - dt);
    if (dude.attackCooldown > 0) dude.attackCooldown = Math.max(0, dude.attackCooldown - dt);
    if (dude.hitAnimTimer > 0) dude.hitAnimTimer = Math.max(0, dude.hitAnimTimer - dt);
    if (dude.stumbleTimer > 0) dude.stumbleTimer = Math.max(0, dude.stumbleTimer - dt);

    // Cycle hilarious character battle-cries above the ice
    const spec = findRingDudeSpec(dude.ringDudeKey);
    dude.shoutTimer = (dude.shoutTimer || 2.5) - dt;
    if (dude.shoutTimer <= 0 && spec && Array.isArray(spec.shouts) && spec.shouts.length > 0) {
      dude.shoutIdx = ((dude.shoutIdx || 0) + 1) % spec.shouts.length;
      dude.shout = spec.shouts[dude.shoutIdx];
      dude.shoutTimer = 2.8 + Math.random() * 1.6;
    }

    // While sliding on the ice from a non-lethal hit, glide with ice friction until getting back up!
    if (dude.knockdownTimer > 0) {
      dude.knockdownTimer = Math.max(0, dude.knockdownTimer - dt);
      const drag = Math.exp(-2.6 * dt);
      dude.vx = (dude.vx || 0) * drag;
      dude.vy = (dude.vy || 0) * drag;
      dude.x += dude.vx * dt;
      dude.y += dude.vy * dt;
      constrainCircleToRink(dude, 0.35);
      if (dude.knockdownTimer <= 0) {
        dude.aiTag = `GO ${dude.cheerShort}!`;
      }
      continue;
    }

    // Blistering slapshot / hard shot hitting a 30-OVR RingDude counts as a heavy hit toward bursting!
    if ((dude.hitInvulnTimer || 0) <= 0 && loosePuckSpd >= 68 && Math.hypot(puck.x - dude.x, puck.y - dude.y) <= dude.r + 0.9) {
      hitRingDude(dude, { name: 'A blistering slapshot' }, puck.vx / loosePuckSpd, puck.vy / loosePuckSpd, loosePuckSpd, state, onLog);
      continue;
    }

    // 1. Personality-Driven Target Selection against the Opposing Team!
    let target = null;
    if (oppSkaters.length > 0) {
      if (dude.ringDudeKey === 'crazytal') {
        // Crazy Tal: ALWAYS jumps into a fight with the strongest/toughest opponent on the ice!
        let maxTough = -Infinity;
        for (const op of oppSkaters) {
          const tough = getEffectiveSkill(op, 'strength', 84) + getEffectiveSkill(op, 'checking', 82) * 0.5;
          if (tough > maxTough) { maxTough = tough; target = op; }
        }
      } else if (dude.ringDudeKey === 'odo') {
        // Spy Burglar Odo: shadows the opposing puck carrier (or top playmaker) to pickpocket them!
        target = (puck.owner && puck.owner.team === rd.oppSide && !puck.owner.isGoalie)
          ? puck.owner
          : oppSkaters[i % oppSkaters.length];
      } else {
        // Nearest opposing skater (with slight spread so all 7 don't stack on 1 pixel)
        let bestScore = Infinity;
        for (let oi = 0; oi < oppSkaters.length; oi++) {
          const op = oppSkaters[oi];
          const d = Math.hypot(op.x - dude.x, op.y - dude.y) + ((oi === i % oppSkaters.length) ? -5.5 : 0);
          if (d < bestScore) { bestScore = d; target = op; }
        }
      }
    }

    // 2. Movement Steering (including Sly Mathee's strict behind-the-back flanking AI!)
    let goalX = target ? target.x : 100;
    let goalY = target ? target.y : 50;
    if (target && dude.ringDudeKey === 'slymathee') {
      const tfx = Math.cos(target.facing || 0);
      const tfy = Math.sin(target.facing || 0);
      const relX = dude.x - target.x;
      const relY = dude.y - target.y;
      const relD = Math.hypot(relX, relY) || 1;
      const frontCos = (relX * tfx + relY * tfy) / relD;
      if (frontCos > 0.15 && relD < 16.0) {
        // Target is facing Sly Mathee! Circle wide laterally around their flank instead of confronting openly!
        const sideSign = (relX * (-tfy) + relY * tfx) >= 0 ? 1 : -1;
        goalX = clamp(target.x - tfx * 7.5 + (-tfy) * sideSign * 9.5, 16, 184);
        goalY = clamp(target.y - tfy * 7.5 + tfx * sideSign * 9.5, 10, 90);
      } else {
        // Approach from right behind their back!
        goalX = clamp(target.x - tfx * 2.2, 16, 184);
        goalY = clamp(target.y - tfy * 2.2, 10, 90);
      }
    }

    // Keep RingDudes out of the goal creases so goalies can play cleanly
    if (goalX < 23 && Math.abs(goalY - 50) < 12) goalX = 23;
    if (goalX > 177 && Math.abs(goalY - 50) < 12) goalX = 177;

    dude.targetX = goalX;
    dude.targetY = goalY;
    const toGX = goalX - dude.x;
    const toGY = goalY - dude.y;
    const distG = Math.hypot(toGX, toGY) || 1;
    const maxSpd = dude.maxSpeed || 19.5;
    const wantVx = (toGX / distG) * maxSpd;
    const wantVy = (toGY / distG) * maxSpd;
    const accel = dude.bootsNeverStop ? 7.5 : 5.4;
    dude.vx = lerp(dude.vx || 0, wantVx, clamp(dt * accel, 0, 1));
    dude.vy = lerp(dude.vy || 0, wantVy, clamp(dt * accel, 0, 1));

    // Gentle fan-to-fan spacing so all 7 RingDudes stay distinct & visible
    for (let j = 0; j < i; j++) {
      const other = rd.invaders[j];
      if (other.shatteredState === 'on_ice') continue;
      const sx = dude.x - other.x;
      const sy = dude.y - other.y;
      const sd = Math.hypot(sx, sy);
      const minD = dude.r + other.r + 0.6;
      if (sd > 0.01 && sd < minD) {
        const push = (minD - sd) * 0.5;
        dude.x += (sx / sd) * push;
        dude.y += (sy / sd) * push;
        other.x -= (sx / sd) * push;
        other.y -= (sy / sd) * push;
      }
    }

    dude.x += dude.vx * dt;
    dude.y += dude.vy * dt;
    constrainCircleToRink(dude, 0.35);
    if (Math.hypot(dude.vx, dude.vy) > 0.8) {
      dude.facing = Math.atan2(dude.vy, dude.vx);
    }

    // 3. Collision, 2–3 Hit Durability Knockdown/Burst, & 30-OVR Opponent Harassment!
    for (const sk of allActiveSkaters) {
      if (sk.knockdownTimer > 0) continue;
      const dx = dude.x - sk.x;
      const dy = dude.y - sk.y;
      const d = Math.hypot(dx, dy);
      if (d > sk.r + dude.r + 1.15 || d < 0.01) continue;

      const nx = dx / d; // points from sk -> dude
      const ny = dy / d;
      const skSpd = Math.hypot(sk.vx || 0, sk.vy || 0);
      const skAlign = skSpd > 1.0 ? ((sk.vx * nx + sk.vy * ny) / skSpd) : 0;
      const closing = ((sk.vx || 0) - dude.vx) * nx + ((sk.vy || 0) - dude.vy) * ny;

      if ((dude.hitInvulnTimer || 0) <= 0) {
        const humanChecking = Boolean(sk.humanCtrl) && ((sk.checkIntentTimer || 0) > 0 || (sk.checkLungeTimer || 0) > 0);
        const skaterTrucking = skSpd >= 14.5 && skAlign >= 0.45 && closing >= 13.5;
        const aiSelfDefense =
          sk.team === rd.oppSide &&
          !sk.humanCtrl &&
          puck.owner !== sk &&
          (sk.hitCooldown || 0) <= 0 &&
          Math.random() < (dude.ringDudeKey === 'crazytal' ? 0.60 : 0.42);

        // A) RingDudes handle 4–6 hits: early hits send them tumbling across the ice, and the final hit bursts them into 7 pieces!
        if (humanChecking || skaterTrucking || aiSelfDefense) {
          if (aiSelfDefense) sk.hitCooldown = 1.05;
          if (humanChecking) {
            sk.checkLanded = true;
            sk.checkLungeTimer = 0;
            sk.checkIntentTimer = 0;
          }
          hitRingDude(dude, sk, nx, ny, Math.max(closing, skSpd, 38), state, onLog);
          break;
        }
      }

      // B) Intact RingDude attacks an opposing player with their ~30-OVR abilities!
      if (sk.team === rd.oppSide && dude.attackCooldown <= 0 && d <= sk.r + dude.r + 0.95) {
        // Sly Mathee ONLY strikes from behind the back — if opponent is looking right at her, she slips away!
        if (dude.ringDudeKey === 'slymathee') {
          const tfx = Math.cos(sk.facing || 0);
          const tfy = Math.sin(sk.facing || 0);
          const frontDot = (dx * tfx + dy * tfy) / d;
          if (frontDot > 0.25) {
            dude.vx += nx * 10;
            dude.vy += ny * 10;
            continue;
          }
        }

        dude.attackCooldown = 1.55;
        dude.hitAnimTimer = 0.44;
        const resist = getCheckResistance(sk);
        const messUpChance = clamp(
          0.30 + (dude.disruptBonus || 0) - (resist - 84) * 0.005,
          0.16,
          0.48
        );

        if (Math.random() < messUpChance) {
          // 30-OVR RingDude manages to mess up the opposing player!
          const toSkX = -nx;
          const toSkY = -ny;
          sk.stumbleStyle = 'side_stagger';
          sk.stumbleDir = (toSkX * Math.sin(sk.facing || 0) - toSkY * Math.cos(sk.facing || 0)) >= 0 ? 1 : -1;
          sk.stumbleTotal = 0.62;
          sk.stumbleTimer = Math.max(sk.stumbleTimer || 0, 0.62);
          sk.vx = (sk.vx || 0) * 0.56 + toSkX * 11.5;
          sk.vy = (sk.vy || 0) * 0.56 + toSkY * 11.5;
          sk.rattledTimer = Math.max(sk.rattledTimer || 0, 12.0);
          sk.aiTag = 'HARASSED!';
          if (state.sfx && state.sfx.bump) state.sfx.bump();

          const stripBonus = (dude.ringDudeKey === 'slymathee' || dude.ringDudeKey === 'odo') ? 0.48 : 0.34;
          if (puck.owner === sk && Math.random() < stripBonus) {
            puck.owner = null;
            sk.pickupCooldown = Math.max(sk.pickupCooldown || 0, 0.72);
            sk.slapWindupTimer = 0;
            const popAng = Math.atan2(toSkY, toSkX) + (Math.random() - 0.5) * 1.1;
            puck.vx = Math.cos(popAng) * 28;
            puck.vy = Math.sin(popAng) * 28;
            puck.isShot = false;
            puck.isSlapshot = false;
            puck.passTargetId = null;
          }
          if (onLog && spec && typeof spec.attackLog === 'function') {
            onLog(spec.attackLog(sk), rd.cheerSide);
          }
          dude.vx = nx * 9.5;
          dude.vy = ny * 9.5;
        } else if (dude.ringDudeKey === 'crazytal' || Math.random() < 0.55) {
          // Jumping a pro hockey player at 30 OVR backfires — the pro shrugs and shatters the RingDude!
          shatterRingDude(dude, sk, nx, ny, 38, state, onLog);
          break;
        } else {
          // Bounces harmlessly off the pro skater
          if (state.sfx && state.sfx.bump) state.sfx.bump();
          dude.vx = nx * 13;
          dude.vy = ny * 13;
        }
      }
    }
  }
}

export function releasePowerPlayPenaltyOnGoal(state, scoringSide, onLog) {
  if (!state || !Array.isArray(state.players)) return false;

  // 1. If a delayed minor penalty was pending against the team that just got scored on, cancel it!
  if (state.delayedPenalty && state.delayedPenalty.team !== scoringSide) {
    const cancelled = state.players.find(p => p.id === state.delayedPenalty.playerId);
    state.delayedPenalty = null;
    if (Array.isArray(state.referees)) {
      for (const r of state.referees) r.armRaised = false;
    }
    if (state.referee) state.referee.armRaised = false;
    if (cancelled && onLog) {
      onLog(`Delayed penalty on ${cancelled.name} wiped out by the goal!`, scoringSide);
    }
  }

  // 2. Check if scoringSide had a man-advantage Power Play and release the opponent's minor penalty
  //    (10:00 Major Brawl penalties NEVER end early on a power-play goal!)
  const scoringActive = state.players.filter(p => p.team === scoringSide && !p.isGoalie && !isPlayerPenalized(p)).length;
  const defendingReleasableMinors = state.players.filter(
    p => p.team !== scoringSide && !p.isGoalie && isPlayerPenalized(p) && !p.penaltyIsMajor
  );
  const defendingActive = state.players.filter(p => p.team !== scoringSide && !p.isGoalie && !isPlayerPenalized(p)).length;

  if (defendingReleasableMinors.length > 0 && scoringActive > defendingActive) {
    // Release earliest-expiring penalized defender
    defendingReleasableMinors.sort((a, b) => (a.penaltyClock || 0) - (b.penaltyClock || 0));
    const released = defendingReleasableMinors[0];
    const wasLightning = released.penaltyState === 'lightning';
    if (released.penaltyState === 'box') {
      released.x = isLeftSide(released.team) ? 94.0 : 106.0;
      released.y = 6.2;
      released.targetX = released.x;
      released.targetY = 18.0;
      released.vx = 0;
      released.vy = 0;
      released.thinkTimer = 0;
    }
    released.penaltyState = null;
    released.penaltyIsMajor = false;
    released.penaltyClock = 0;
    released.penaltyCall = null;
    released.aiTag = 'RELEASED';
    if (onLog) {
      onLog(
        `Power-play goal! ${released.name} is released from the ${wasLightning ? 'lightning spell' : 'penalty box'}!`,
        scoringSide
      );
    }
    return true;
  }
  return false;
}

export function clearGoalCelebrationState(state) {
  if (!state) return;
  state.goalCelebration = null;
  if (Array.isArray(state.players)) {
    for (const p of state.players) {
      p.celebRole = null;
      p.celebStyle = null;
      p.celebSlotIdx = 0;
      p.concededReaction = null;
    }
  }
}

export function initGoalCelebrationState(state, scoringSide, explicitScorerId = null) {
  if (!state || !Array.isArray(state.players)) return null;
  const side = scoringSide || state.statusTeam || 'left';
  const oppSide = isLeftSide(side) ? 'right' : 'left';
  const scorers = state.players.filter(p => p.team === side && !p.isGoalie && !isPlayerUnavailable(p));

  let scorer = explicitScorerId ? state.players.find(p => p.id === explicitScorerId) : null;
  if (!scorer && state.puck && Array.isArray(state.puck.assistChain) && state.puck.assistChain.length > 0) {
    const lastId = state.puck.assistChain[state.puck.assistChain.length - 1];
    const cand = state.players.find(p => p.id === lastId && p.team === side && !p.isGoalie);
    if (cand) scorer = cand;
  }
  if (!scorer) {
    const targetGoalX = isLeftSide(side) ? RINK.GOAL_RIGHT_X : RINK.GOAL_LEFT_X;
    scorers.sort((a, b) => Math.hypot(a.x - targetGoalX, a.y - 50) - Math.hypot(b.x - targetGoalX, b.y - 50));
    scorer = scorers[0] || state.players.find(p => p.team === side && !p.isGoalie) || null;
  }

  const celebSpec = resolveGoalCelebrationStyle(scorer);
  // Open-ice celebration spot out in front of the slot toward the near/far glass so teammates can huddle cleanly!
  const celebX = isLeftSide(side)
    ? clamp((scorer ? scorer.x : 165) - 14, 136, 166)
    : clamp((scorer ? scorer.x : 35) + 14, 34, 64);
  const celebY = scorer && scorer.y < 50 ? 33 : 67;

  let mateSlot = 0;
  let beatenGoalieReaction = null;
  for (const p of state.players) {
    p.celebRole = null;
    p.celebStyle = null;
    p.concededReaction = null;
    if (isPlayerUnavailable(p)) continue;

    if (p.isGoalie) {
      p.facing = isLeftSide(p.team) ? 0 : Math.PI;
      p.postHugMode = null;
      if (p.team !== side) {
        const react = resolveBeatenGoalieReaction(p, state, side);
        p.concededReaction = react.id;
        p.aiTag = react.label;
        p.aiDetail = react.detail;
        beatenGoalieReaction = react;
      } else {
        p.aiTag = '🙌 GOAL!';
        p.aiDetail = 'Pumping glove from the crease!';
      }
    } else if (scorer && p.id === scorer.id) {
      p.celebRole = 'scorer';
      p.celebStyle = celebSpec.id;
      p.aiTag = `🎉 ${celebSpec.label}`;
      p.aiDetail = `${p.name} celebrates the goal!`;
    } else if (p.team === side) {
      p.celebRole = 'teammate';
      p.celebSlotIdx = mateSlot++;
      p.aiTag = '🙌 HUDDLE!';
      p.aiDetail = scorer ? `Skating in to celebrate with ${scorer.name}!` : 'Grouping up to celebrate!';
    } else {
      p.celebRole = 'opponent_dejected';
      p.aiTag = '😞 CONCEDED';
      p.aiDetail = 'Skating back to center ice';
    }
  }

  state.coachUpsetSide = oppSide;
  state.coachUpsetTimer = 4.6;
  state.coachUpsetReason = 'goal';

  state.goalCelebration = {
    scoringSide: side,
    scorerId: scorer ? scorer.id : null,
    scorerName: scorer ? scorer.name : '',
    celebStyle: celebSpec.id,
    celebLabel: celebSpec.label,
    celebX,
    celebY,
    goalieReaction: beatenGoalieReaction ? beatenGoalieReaction.id : 'disappointed_sky',
    elapsed: 0
  };

  // Play either a triumphant scorer/teammate/coach celebration quote or a scoreboard-matched conceded reaction
  const beatenGoalie = state.players.find(p => p && p.team === oppSide && p.isGoalie) || null;
  const playScoringSide = () =>
    (scorer && triggerQuoteEvent(state, {
      tag: 'goal_scorer',
      actor: scorer,
      team: side,
      allowCoach: false,
      allowTeammates: false,
      chance: 0.88
    })) ||
    triggerQuoteEvent(state, {
      tag: 'goal_teammate',
      actor: scorer || null,
      excludeActor: true,
      partner: scorer || null,
      team: side,
      allowCoach: true,
      allowTeammates: true,
      chance: 0.85
    });

  const playConcedingSide = () =>
    triggerQuoteEvent(state, {
      tag: 'goal_conceded',
      actor: beatenGoalie,
      team: oppSide,
      allowCoach: true,
      allowTeammates: true,
      chance: 0.85
    });

  const preferConceded = Math.random() < 0.28;
  const playedPrimary = preferConceded ? playConcedingSide() : playScoringSide();
  if (!playedPrimary) {
    if (preferConceded) playScoringSide();
    else playConcedingSide();
  }

  return state.goalCelebration;
}

function enforceDelayedPenaltyStoppage(state, onLog) {
  const dp = state.delayedPenalty;
  if (!dp) return false;
  state.delayedPenalty = null;
  if (Array.isArray(state.referees)) {
    for (const r of state.referees) r.armRaised = false;
  }
  if (state.referee) state.referee.armRaised = false;

  const offender = state.players.find(p => p.id === dp.playerId);
  if (!offender) return false;

  const preBoxX = offender.x;
  const preBoxY = offender.y;

  const boxX = isLeftSide(offender.team) ? 94.0 : 106.0;
  offender.penaltyState = 'box';
  offender.penaltyClock = PENALTY_GAME_CLOCK_SECONDS;
  offender.penaltyTotalClock = PENALTY_GAME_CLOCK_SECONDS;
  offender.penaltyCall = dp.callName;
  offender.knockdownTimer = 0;
  offender.slapWindupTimer = 0;
  offender.x = boxX;
  offender.y = -3.8;
  offender.targetX = boxX;
  offender.targetY = -3.8;
  offender.vx = 0;
  offender.vy = 0;
  offender.facing = Math.PI * 0.5;
  offender.aiTag = 'SIN BIN';
  offender.aiDetail = `7:00 in Penalty Box for ${dp.callName}`;

  if (state.puck.owner === offender) {
    state.puck.owner = null;
  }
  state.puck.vx *= 0.25;
  state.puck.vy *= 0.25;
  state.puck.isShot = false;
  state.puck.isSlapshot = false;

  const gs = ensurePlayerGameStats(offender);
  gs.pim += 7;
  gs.penalties += 1;
  if (!state.stats.pim) state.stats.pim = { left: 0, right: 0 };
  if (typeof state.stats.pim[offender.team] === 'number') {
    state.stats.pim[offender.team] += 7;
  }

  // Faceoff goes to the offending team's defensive zone!
  const topSide = state.puck.y <= 50;
  const dot = isLeftSide(offender.team)
    ? (topSide ? FACEOFF_DOTS.leftTop : FACEOFF_DOTS.leftBot)
    : (topSide ? FACEOFF_DOTS.rightTop : FACEOFF_DOTS.rightBot);
  state.nextFaceoffDot = dot;
  state.phase = 'whistle';
  state.phaseTimer = 0.55;
  state.statusText = `PENALTY — ${String(dp.callName || 'MINOR').toUpperCase()}`;

  if (state.sfx && state.sfx.whistle) state.sfx.whistle();
  const refObj = dp.refId && Array.isArray(state.referees)
    ? (state.referees.find(r => r.id === dp.refId) || state.referee)
    : state.referee;
  const refName = (refObj && refObj.name) || 'Referee';
  if (onLog) {
    onLog(
      `🟨 PENALTY! Whistle! Ref ${refName} sends ${offender.name} to the penalty box — 7:00 for ${dp.callName}!`,
      offender.team,
      true
    );
  }
  state.coachUpsetSide = offender.team;
  state.coachUpsetTimer = 4.8;
  state.coachUpsetReason = 'penalty';

  if (typeof state._onPenaltyHook === 'function') {
    state._onPenaltyHook({
      stage: 'box',
      refType: 'standard',
      referee: refObj,
      offender,
      callName: dp.callName
    });
  }
  if (typeof state._onCutsceneHook === 'function') {
    if (Math.random() < 0.36) {
      state._onCutsceneHook({
        kind: 'coach_upset',
        coachSide: offender.team,
        reasonKind: 'penalty',
        offender,
        callName: dp.callName
      });
    } else {
      state._onCutsceneHook({
        kind: 'penalty_anger',
        offender,
        referee: refObj,
        callName: dp.callName,
        iceX: clamp(preBoxX, 26, 174),
        iceY: clamp(preBoxY, 16, 84)
      });
    }
  }
  // Choose a role-accurate penalty quote: the offender going to the box, the referee making the call, or an exasperated teammate
  const penRoll = Math.random();
  const playOffender = () =>
    triggerQuoteEvent(state, {
      tag: 'penalty_offender',
      actor: offender,
      team: offender.team,
      allowCoach: false,
      allowReferee: false,
      chance: 0.90
    });
  const playTeammateReaction = () =>
    triggerQuoteEvent(state, {
      tag: 'penalty_reaction',
      actor: offender,
      excludeActor: true,
      team: offender.team,
      allowCoach: true,
      allowTeammates: true,
      chance: 0.85
    });
  const playRefCall = () =>
    triggerQuoteEvent(state, {
      tag: 'penalty_referee',
      allowReferee: true,
      allowCoach: false,
      chance: 0.85
    });

  if (penRoll < 0.55) {
    playOffender() || playTeammateReaction() || playRefCall();
  } else if (penRoll < 0.80) {
    playTeammateReaction() || playOffender() || playRefCall();
  } else {
    playRefCall() || playOffender() || playTeammateReaction();
  }
  return true;
}

export function callMinorPenalty(offender, callName, state, onLog, victim = null, opts = null) {
  if (!offender || offender.isGoalie || isPlayerUnavailable(offender)) return false;
  if (state && state.gameRules && state.gameRules.noPenalties) return false;
  if (!(opts && opts.bypassCooldown) && (state.penaltyCooldown || 0) > 0) return false;
  if (state.delayedPenalty) return false;

  // Keep at most 1 penalized/shattered skater per team and never leave a team with 0 active skaters
  const activeTeamSkaters = state.players.filter(p => p.team === offender.team && !p.isGoalie && !isPlayerUnavailable(p)).length;
  const teamAlreadyShort = activeTeamSkaters <= 1 || state.players.some(
    p => p.team === offender.team && (isPlayerPenalized(p) || isPlayerShatteredOnIce(p))
  );
  if (teamAlreadyShort) return false;

  // Minor penalties build real animosity between the fouled skater and the offender!
  const fouledVictim = victim ||
    (state.puck && state.puck.owner && state.puck.owner.team !== offender.team && !state.puck.owner.isGoalie
      ? state.puck.owner
      : state.players
          .filter(p => p.team !== offender.team && !p.isGoalie && !isPlayerUnavailable(p))
          .sort((a, b) => Math.hypot(a.x - offender.x, a.y - offender.y) - Math.hypot(b.x - offender.x, b.y - offender.y))[0]);
  const isDirtyPhysical = /board|charg|cross|rough|elbow|slas/i.test(String(callName || ''));
  if (fouledVictim) {
    addPlayerFeudHeat(state, offender, fouledVictim, isDirtyPhysical ? 26 : 20, {
      kind: isDirtyPhysical ? 'dirty_penalty' : 'penalty_foul'
    });
    fouledVictim.lastWrongedBy = {
      culpritId: offender.id,
      culpritName: offender.name,
      kind: isDirtyPhysical ? 'dirty_foul' : 'penalty_foul',
      ttl: 44.0
    };
  } else {
    state.gameAggression = clamp((state.gameAggression || 0) + (isDirtyPhysical ? 9.5 : 7.5), 0, 100);
  }

  ensureMatchReferee(state);
  let ref = state.referee;
  if (Array.isArray(state.referees) && state.referees.length >= 2) {
    const d0 = Math.hypot((state.referees[0].x || 74) - offender.x, (state.referees[0].y || 5.6) - offender.y);
    const d1 = Math.hypot((state.referees[1].x || 126) - offender.x, (state.referees[1].y || 5.6) - offender.y);
    ref = d1 < d0 ? state.referees[1] : state.referees[0];
    state.referee = ref;
  }
  state.penaltyCooldown = 95.0 / Math.min(1.0, getSimPaceScale(state));

  if (ref.type === 'wizard') {
    // WIZARD REFEREE: Immediate bolt of lightning immobilizes the offender right on the ice!
    ref.castTimer = 1.45;
    ref.facing = Math.atan2(offender.y - ref.y, offender.x - ref.x);

    // Nudge slightly out of goal-mouth crease if needed so they don't block the goal line
    let fx = clamp(offender.x, 17.5, 182.5);
    let fy = clamp(offender.y, 12.0, 88.0);
    if (fx < 24 && Math.abs(fy - 50) < 12) fy = fy < 50 ? 35.5 : 64.5;
    if (fx > 176 && Math.abs(fy - 50) < 12) fy = fy < 50 ? 35.5 : 64.5;

    if (state.puck.owner === offender) {
      state.puck.owner = null;
      const popAng = Math.atan2(50 - fy, 100 - fx) + (Math.random() - 0.5) * 0.9;
      state.puck.vx = Math.cos(popAng) * 30;
      state.puck.vy = Math.sin(popAng) * 30;
      state.puck.isShot = false;
      state.puck.isSlapshot = false;
    }

    offender.penaltyState = 'lightning';
    offender.penaltyClock = PENALTY_GAME_CLOCK_SECONDS;
    offender.penaltyTotalClock = PENALTY_GAME_CLOCK_SECONDS;
    offender.penaltyCall = callName;
    offender.freezeX = fx;
    offender.freezeY = fy;
    offender.x = fx;
    offender.y = fy;
    offender.targetX = fx;
    offender.targetY = fy;
    offender.vx = 0;
    offender.vy = 0;
    offender.knockdownTimer = 0;
    offender.slapWindupTimer = 0;
    offender.aiTag = '⚡ ZAPPED!';
    offender.aiDetail = `Struck by ${ref.name}'s lightning — 7:00 ${callName}!`;

    state.lightningBolt = {
      fromX: ref.x,
      fromY: ref.y,
      x: fx,
      y: fy,
      targetId: offender.id,
      timer: 1.05,
      maxTimer: 1.05
    };
    state.coachUpsetSide = offender.team;
    state.coachUpsetTimer = 4.6;
    state.coachUpsetReason = 'penalty';

    const gs = ensurePlayerGameStats(offender);
    gs.pim += 7;
    gs.penalties += 1;
    if (!state.stats.pim) state.stats.pim = { left: 0, right: 0 };
    if (typeof state.stats.pim[offender.team] === 'number') {
      state.stats.pim[offender.team] += 7;
    }

    if (state.sfx && state.sfx.lightningStrike) state.sfx.lightningStrike();
    if (onLog) {
      onLog(
        `⚡ ZAP!! Wizard Ref ${ref.name} strikes ${offender.name} with a bolt of lightning — 7:00 ${callName} penalty, immobilized on the ice!`,
        offender.team,
        true
      );
    }
    if (typeof state._onPenaltyHook === 'function') {
      state._onPenaltyHook({
        stage: 'lightning',
        refType: 'wizard',
        referee: ref,
        offender,
        callName
      });
    }
    triggerQuoteEvent(state, {
      tag: 'wizard_lightning',
      actor: offender,
      team: offender.team,
      allowReferee: true,
      allowCoach: true,
      allowAnyPresent: true,
      chance: 0.96
    });
    return true;
  } else {
    // STANDARD REFEREE (Man / Elf / Dwarf / Hobbit in stripes):
    // Arm goes up for a delayed penalty until offending team gains possession or their goalie completes a save!
    state.delayedPenalty = {
      playerId: offender.id,
      team: offender.team,
      callName,
      refId: ref.id,
      pendingSaveWhistleTimer: null
    };
    ref.armRaised = true;

    const offendingSkaterHasPuck = Boolean(
      state.puck.owner &&
      state.puck.owner.team === offender.team &&
      !state.puck.owner.isGoalie
    );
    if (offendingSkaterHasPuck) {
      return enforceDelayedPenaltyStoppage(state, onLog);
    } else {
      // Prevent the skater who just committed the foul from grabbing a popped-loose puck on the very same tick!
      offender.pickupCooldown = Math.max(offender.pickupCooldown || 0, 1.35);
      offender.checkCooldown = Math.max(offender.checkCooldown || 0, 1.15);
      if (state.puck.owner && state.puck.owner.isGoalie && state.puck.owner.team === offender.team) {
        state.delayedPenalty.pendingSaveWhistleTimer = Math.max(
          0.18,
          0.56 - (state.puck.owner.holdTimer || 0)
        );
      }
      if (onLog) {
        onLog(
          `✋ DELAYED PENALTY! Ref ${ref.name} raises an arm against ${offender.name} for ${callName}!`,
          offender.team,
          true
        );
      }
      if (typeof state._onPenaltyHook === 'function') {
        state._onPenaltyHook({
          stage: 'delayed',
          refType: 'standard',
          referee: ref,
          offender,
          callName
        });
      }
      return true;
    }
  }
}

/**
 * Picks a hilarious, strength-aware cartoonish attack for a Major Brawl!
 * Strong bruisers overpower opponents (over-the-glass toss, airplane helicopter slam, sky uppercut),
 * while smaller / weaker / crafty skaters pull off sneaky slapstick ambushes (two-handed lumberjack
 * stick whack from behind, can-opener somersault flip, or flying backpack helmet drum-solo!).
 */
export function selectComedicBrawlMove(attacker, victim) {
  const atkStr = (attacker.skills && attacker.skills.strength) || 82;
  const atkChk = (attacker.skills && attacker.skills.checking) || 82;
  const vicStr = (victim.skills && victim.skills.strength) || 82;
  const vicChk = (victim.skills && victim.skills.checking) || 82;
  const atkMass = (attacker.build && attacker.build.mass) || 1.0;
  const vicMass = (victim.build && victim.build.mass) || 1.0;

  const atkPower = (atkStr * 0.62 + atkChk * 0.38) * Math.pow(atkMass, 0.55);
  const vicPower = (vicStr * 0.62 + vicChk * 0.38) * Math.pow(vicMass, 0.55);
  const race = String(attacker.race || 'man').toLowerCase();
  const profile = getPlayerAggressionProfile(attacker);
  const isSneakyUnderdog =
    profile.mode === 'sneaky' ||
    atkPower < vicPower - 3.5 ||
    atkStr < 80 ||
    race === 'hobbit' ||
    attacker.style === 'elusive';

  if (isSneakyUnderdog && profile.mode !== 'power') {
    const sneakyMoves = [
      {
        id: 'stick_bonk_behind',
        category: 'sneaky',
        callName: 'Two-Handed Lumberjack Slashing Major',
        shortCall: 'Sneaky Stick-Whack From Behind',
        logVerb: `sneaks up behind ${victim.name} and wallops them two-handed with the stick — TIMBER!! ${victim.name} topples flat onto the ice!`
      },
      {
        id: 'can_opener_flip',
        category: 'sneaky',
        callName: 'Slew-Foot & Can-Opener Major',
        shortCall: 'Sneaky Can-Opener Flip',
        logVerb: `hooks the stick blade right between ${victim.name}'s skates and yanks — launching ${victim.name} heels-over-head in a full cartoon flip!`
      },
      {
        id: 'backpack_drum_solo',
        category: 'sneaky',
        callName: 'Jumping Roughing Major',
        shortCall: 'Flying Backpack Helmet-Bonk',
        logVerb: `leaps onto ${victim.name}'s shoulders like a feral backpack and drums both gloves on their helmet until ${victim.name} crashes down dizzy!`
      }
    ];
    return sneakyMoves[Math.floor(Math.random() * sneakyMoves.length)];
  }

  const powerMoves = [
    {
      id: 'glass_yeet',
      category: 'power',
      callName: 'Throwing Opponent Into the Stands Major',
      shortCall: 'Over-the-Glass Crowd Toss',
      logVerb: `grabs ${victim.name} by the sweater, hoists them overhead, and HURLS them clean over the glass right into the arena audience!!`
    },
    {
      id: 'helicopter_slam',
      category: 'power',
      callName: 'Airplane-Spin Body-Slam Major',
      shortCall: 'Helicopter Spin Body-Slam',
      logVerb: `lifts ${victim.name} horizontally overhead, spins like a runaway helicopter rotor, and pancake-slams them onto the ice!`
    },
    {
      id: 'haymaker_uppercut',
      category: 'power',
      callName: 'Heavyweight Brawl Major',
      shortCall: 'Sky-High Uppercut',
      logVerb: `drops the gloves and uncorks a cartoon wind-up uppercut that launches ${victim.name} ten feet into the air in a full backflip!`
    }
  ];
  return powerMoves[Math.floor(Math.random() * powerMoves.length)];
}

/**
 * Selects a believable (instigator, target) pair ONLY when there is a genuine hockey reason
 * (retaliation after being fouled/flattened, avenging a shattered teammate, a boiling personal feud,
 * or late-game blowout frustration) while strictly avoiding dumb unprovoked 10-minute majors when
 * on a Power Play, holding a Lead, or in Overtime unless a fiery hothead was just pushed over the edge!
 */
export function pickBelievableBrawlPair(pairs, state) {
  const tension = getGameTensionProfile(state);
  const weighted = [];
  let totalW = 0;
  const players = (state && Array.isArray(state.players)) ? state.players : [];

  for (const [p1, p2] of pairs) {
    for (const [inst, targ] of [[p1, p2], [p2, p1]]) {
      if (!inst || !targ || inst.humanCtrl) continue;
      if (inst.isEmergencyVillager || targ.isEmergencyVillager) continue;
      const prof = getPlayerAggressionProfile(inst);
      if (!prof || prof.weight <= 0) continue;

      const feud = getPairFeud(state, inst, targ);
      const mySide = isLeftSide(inst.team) ? 'left' : 'right';
      const oppSide = mySide === 'left' ? 'right' : 'left';
      const myScore = (state.score && state.score[mySide]) || 0;
      const oppScore = (state.score && state.score[oppSide]) || 0;
      const scoreDiff = myScore - oppScore;
      const trailingBy = Math.max(0, -scoreDiff);
      const hasLead = scoreDiff > 0;
      const isTied = scoreDiff === 0;
      const inOT = Boolean(tension.isOT);

      const myPenalized = players.some(p => p.team === inst.team && isPlayerPenalized(p));
      const oppPenalized = players.some(p => p.team !== inst.team && isPlayerPenalized(p));
      const onPowerPlay = oppPenalized && !myPenalized;

      const hitsOnInst = (feud.hitsBy && feud.hitsBy[targ.id]) || 0;
      const penaltiesOnInst = (feud.penaltiesBy && feud.penaltiesBy[targ.id]) || 0;
      const scrums = feud.scrums || 0;
      const targPts = ((targ.gameStats && targ.gameStats.goals) || 0) + ((targ.gameStats && targ.gameStats.assists) || 0);

      const freshWrong = Boolean(
        inst.lastWrongedBy &&
        inst.lastWrongedBy.culpritId === targ.id &&
        (inst.lastWrongedBy.ttl || 0) > 0
      );
      const shatterInfo = state && state.lastShatteredTeammate && state.lastShatteredTeammate[inst.team];
      const avengingShatteredMate = Boolean(shatterInfo && shatterInfo.culpritId === targ.id);

      const hopelessBlowoutDeficit =
        !onPowerPlay &&
        ((trailingBy >= 4 && tension.progress >= 0.45) || (trailingBy >= 3 && tension.progress >= 0.74));

      const redMistRetaliation =
        (freshWrong && (penaltiesOnInst >= 1 || hitsOnInst >= 2 || feud.heat >= 48)) ||
        (avengingShatteredMate && feud.heat >= 34);
      const earnedBloodFeud =
        (penaltiesOnInst >= 1 && feud.heat >= 28) ||
        (hitsOnInst >= 2 && feud.heat >= 34) ||
        (feud.heat >= 44 && scrums >= 1) ||
        avengingShatteredMate;
      const blowoutSnap =
        hopelessBlowoutDeficit &&
        (targPts >= 2 || feud.heat >= 12 || prof.archetype === 'fiery');

      // Require a genuine hockey reason — zero random out-of-nowhere 10-minute majors!
      if (!redMistRetaliation && !earnedBloodFeud && !blowoutSnap) {
        continue;
      }

      // Avoid inopportune times (Power Play, Leading, Overtime):
      // Teammates never throw away a PP or lead unless a fiery hothead was JUST wronged and snaps in retaliation!
      let situationMult = 1.0;
      if (onPowerPlay || hasLead || inOT) {
        if (!redMistRetaliation || prof.weight < 0.75) {
          continue;
        }
        situationMult = onPowerPlay ? 0.10 : (inOT ? 0.08 : 0.16);
      } else if (isTied || (trailingBy <= 2 && !hopelessBlowoutDeficit)) {
        if (!redMistRetaliation && !earnedBloodFeud) {
          continue;
        }
        situationMult = isTied ? 0.36 : 0.55;
      } else if (hopelessBlowoutDeficit) {
        situationMult = 1.35 + Math.min(0.65, (trailingBy - 3) * 0.25);
      }

      let w = prof.weight * situationMult;
      if (redMistRetaliation) {
        w *= 1.55 + (feud.heat / 28);
      } else if (earnedBloodFeud) {
        w *= 0.85 + (feud.heat / 32);
      } else {
        w *= 0.65 + (targPts >= 2 ? 0.45 : 0);
      }

      if (tension.progress < 0.38 && !redMistRetaliation) {
        w *= 0.20;
      }
      if (w > 0.01) {
        weighted.push({ instigator: inst, target: targ, weight: w, feudHeat: feud.heat });
        totalW += w;
      }
    }
  }
  if (weighted.length === 0 || totalW <= 0) return null;
  let r = Math.random() * totalW;
  for (const item of weighted) {
    r -= item.weight;
    if (r <= 0) return item;
  }
  return weighted[weighted.length - 1];
}

function buildBrawlJustification(attacker, victim, state, originKind) {
  const prof = getPlayerAggressionProfile(attacker);
  const feud = getPairFeud(state, attacker, victim);
  const hitsOnAttacker = (feud.hitsBy && feud.hitsBy[victim.id]) || 0;
  const penaltiesOnAttacker = (feud.penaltiesBy && feud.penaltiesBy[victim.id]) || 0;
  const stealsOnAttacker = (feud.stealsBy && feud.stealsBy[victim.id]) || 0;
  const scrums = feud.scrums || 0;
  const mySide = isLeftSide(attacker.team) ? 'left' : 'right';
  const oppSide = mySide === 'left' ? 'right' : 'left';
  const myScore = (state.score && state.score[mySide]) || 0;
  const oppScore = (state.score && state.score[oppSide]) || 0;
  const trailingBy = Math.max(0, oppScore - myScore);
  const vicGs = victim.gameStats || {};
  const victimGoals = vicGs.goals || 0;
  const victimPoints = victimGoals + (vicGs.assists || 0);
  const shatterInfo = state && state.lastShatteredTeammate && state.lastShatteredTeammate[attacker.team];
  const avengingShattered = Boolean(shatterInfo && shatterInfo.culpritId === victim.id);

  let reasonKind = 'agitator_chaos';
  if (penaltiesOnAttacker >= 1 && (penaltiesOnAttacker >= hitsOnAttacker || feud.lastReason === 'penalty_foul')) {
    reasonKind = 'payback_for_penalties';
  } else if (avengingShattered || hitsOnAttacker >= 1) {
    reasonKind = 'payback_for_hits';
  } else if (scrums >= 1 || feud.heat >= 32) {
    reasonKind = 'boiling_feud';
  } else if (trailingBy >= 3) {
    reasonKind = 'scoreboard_frustration';
  } else if (stealsOnAttacker >= 2) {
    reasonKind = 'pocket_picked_rage';
  } else if (victimGoals >= 2 || (victimPoints >= 2 && (victim.overall || 84) >= 88)) {
    reasonKind = 'targeting_hot_scorer';
  } else if (trailingBy >= 2) {
    reasonKind = 'scoreboard_frustration';
  } else if (originKind === 'scrum_escalation') {
    reasonKind = 'crease_battle_snap';
  } else if (prof.archetype === 'sneaky') {
    reasonKind = 'sneaky_opportunist';
  }

  return {
    reasonKind,
    archetype: prof.archetype || 'brute',
    feudHeat: feud.heat || 0,
    hitsOnAttacker,
    penaltiesOnAttacker,
    stealsOnAttacker,
    scrums,
    trailingBy,
    victimGoals,
    victimPoints
  };
}

/**
 * Triggers an outrageous Major Brawl (rare, earned spectacle):
 *   - 10:00 Major Penalty (`MAJOR_PENALTY_GAME_CLOCK_SECONDS = 600s`, 10 PIM) on `attacker`
 *   - Temporary stat reduction (`rattledTimer = 600s`, ~24% skill penalty) on `victim` for the length of that penalty
 *   - Dramatic 3D Cutscene + Referees & Full-Team Outrage + Booth Commentary!
 */
export function triggerMajorBrawl(attacker, victim, originKind, state, onLog) {
  if (resolveCrazinessLevel(state) < 1) return false;
  if (state && state.gameRules && state.gameRules.noPenalties) return false;
  if (!attacker || !victim || attacker.isGoalie || victim.isGoalie) return false;
  if (isPlayerUnavailable(attacker) || isPlayerUnavailable(victim)) return false;
  if (state.delayedPenalty) return false;
  const activeAtkSkaters = state.players.filter(p => p.team === attacker.team && !p.isGoalie && !isPlayerUnavailable(p)).length;
  if (activeAtkSkaters <= 1 || state.players.some(p => p.team === attacker.team && (isPlayerPenalized(p) || isPlayerShatteredOnIce(p)))) return false;
  const atkProfile = getPlayerAggressionProfile(attacker);
  if (!atkProfile || atkProfile.weight <= 0) return false;

  const justification = buildBrawlJustification(attacker, victim, state, originKind);
  addPlayerFeudHeat(state, attacker, victim, 42, { kind: 'major_brawl' });

  ensureMatchReferee(state);
  let ref = state.referee;
  if (Array.isArray(state.referees) && state.referees.length >= 2) {
    const d0 = Math.hypot((state.referees[0].x || 74) - attacker.x, (state.referees[0].y || 5.6) - attacker.y);
    const d1 = Math.hypot((state.referees[1].x || 126) - attacker.x, (state.referees[1].y || 5.6) - attacker.y);
    ref = d1 < d0 ? state.referees[1] : state.referees[0];
    state.referee = ref;
  }

  const moveSpec = selectComedicBrawlMove(attacker, victim);
  const paceScale = getSimPaceScale(state);
  state.brawlCooldown = 145.0 / paceScale;
  state.penaltyCooldown = Math.max(state.penaltyCooldown || 0, 42.0 / paceScale);
  state.crazyEventCooldown = Math.max(state.crazyEventCooldown || 0, 56.0 / paceScale);
  state.majorBrawlCount = (state.majorBrawlCount || 0) + 1;
  if (!Array.isArray(state._majorBrawlPeriods)) state._majorBrawlPeriods = [];
  state._majorBrawlPeriods.push(state.period || 1);

  const brawlX = clamp((attacker.x + victim.x) * 0.5, 28, 172);
  // Stage over-the-glass toss closer to the far boards so victim visibly sails over the glass into the cheering crowd!
  const brawlY = moveSpec.id === 'glass_yeet'
    ? 14.5
    : clamp((attacker.y + victim.y) * 0.5, 20, 80);

  // Stop play immediately for the chaos!
  if (state.puck.owner) state.puck.owner = null;
  state.puck.vx *= 0.15;
  state.puck.vy *= 0.15;
  state.puck.isShot = false;
  state.puck.isSlapshot = false;

  // Apply temporary stat reduction to the victim for the exact 10:00 penalty duration!
  victim.rattledTimer = MAJOR_PENALTY_GAME_CLOCK_SECONDS;
  victim.rattledTotalTimer = MAJOR_PENALTY_GAME_CLOCK_SECONDS;
  victim.rattledBy = attacker.name;
  victim.rattledOffenderId = attacker.id;
  victim.knockdownTimer = 1.6;
  victim.pickupCooldown = 1.5;
  victim.slapWindupTimer = 0;
  victim.x = clamp(brawlX + (isLeftSide(victim.team) ? -3.5 : 3.5), 22, 178);
  victim.y = clamp(brawlY + 2.0, 12, 88);
  victim.vx = 0;
  victim.vy = 0;
  victim.aiTag = '💫 RATTLED!';
  victim.aiDetail = `Shaken up by ${attacker.name} (-24% stats during 10:00 major)!`;

  // Assess 10:00 Major Penalty to offending skater (Wizard Lightning OR Sin Bin!)
  if (ref.type === 'wizard') {
    ref.castTimer = 2.0;
    ref.facing = Math.atan2(brawlY - ref.y, brawlX - ref.x);
    const fx = clamp(brawlX, 22, 178);
    const fy = clamp(brawlY, 15, 85);
    attacker.penaltyState = 'lightning';
    attacker.penaltyIsMajor = true;
    attacker.penaltyClock = MAJOR_PENALTY_GAME_CLOCK_SECONDS;
    attacker.penaltyTotalClock = MAJOR_PENALTY_GAME_CLOCK_SECONDS;
    attacker.penaltyCall = moveSpec.shortCall;
    attacker.freezeX = fx;
    attacker.freezeY = fy;
    attacker.x = fx;
    attacker.y = fy;
    attacker.targetX = fx;
    attacker.targetY = fy;
    attacker.vx = 0;
    attacker.vy = 0;
    attacker.knockdownTimer = 0;
    attacker.slapWindupTimer = 0;
    attacker.aiTag = '⚡ 10:00 ZAPPED!';
    attacker.aiDetail = `10:00 Major Lightning Penalty — ${moveSpec.shortCall}!`;

    if (typeof state._onCutsceneHook !== 'function') {
      state.lightningBolt = {
        fromX: ref.x,
        fromY: ref.y,
        x: fx,
        y: fy,
        targetId: attacker.id,
        timer: 1.55,
        maxTimer: 1.55
      };
      if (state.sfx && state.sfx.lightningStrike) state.sfx.lightningStrike();
    } else {
      state.lightningBolt = null;
    }
  } else {
    const boxX = isLeftSide(attacker.team) ? 94.0 : 106.0;
    attacker.penaltyState = 'box';
    attacker.penaltyIsMajor = true;
    attacker.penaltyClock = MAJOR_PENALTY_GAME_CLOCK_SECONDS;
    attacker.penaltyTotalClock = MAJOR_PENALTY_GAME_CLOCK_SECONDS;
    attacker.penaltyCall = moveSpec.shortCall;
    attacker.knockdownTimer = 0;
    attacker.slapWindupTimer = 0;
    attacker.x = boxX;
    attacker.y = -3.8;
    attacker.targetX = boxX;
    attacker.targetY = -3.8;
    attacker.vx = 0;
    attacker.vy = 0;
    attacker.facing = Math.PI * 0.5;
    attacker.aiTag = '🟥 10:00 MAJOR';
    attacker.aiDetail = `10:00 Major in Penalty Box — ${moveSpec.shortCall}!`;
  }

  const gs = ensurePlayerGameStats(attacker);
  gs.pim += 10;
  gs.penalties += 1;
  gs.hits = (gs.hits || 0) + 1;
  if (!state.stats.pim) state.stats.pim = { left: 0, right: 0 };
  if (typeof state.stats.pim[attacker.team] === 'number') {
    state.stats.pim[attacker.team] += 10;
  }

  const topSide = brawlY <= 50;
  const dot = isLeftSide(attacker.team)
    ? (topSide ? FACEOFF_DOTS.leftTop : FACEOFF_DOTS.leftBot)
    : (topSide ? FACEOFF_DOTS.rightTop : FACEOFF_DOTS.rightBot);
  state.nextFaceoffDot = dot;
  state.phase = 'whistle';
  state.phaseTimer = 1.05;

  if (state.sfx) {
    if (state.sfx.bodyCheck) state.sfx.bodyCheck(48, true);
    if (state.sfx.whistle) state.sfx.whistle();
  }

  if (onLog) {
    const penEnforcement = ref.type === 'wizard'
      ? `Wizard Ref ${ref.name} blasts ${attacker.name} with a 10:00 MAJOR LIGHTNING BOLT`
      : `Ref ${ref.name} throws ${attacker.name} into the box for a 10:00 MAJOR`;
    onLog(
      `🥊 MAJOR MAYHEM!! ${attacker.name} ${moveSpec.logVerb} ${penEnforcement} (${moveSpec.shortCall}) — ${victim.name} is shaken up with reduced stats during the penalty!`,
      attacker.team,
      true
    );
  }

  if (typeof state._onPenaltyHook === 'function') {
    state._onPenaltyHook({
      stage: 'major_brawl',
      refType: ref.type,
      referee: ref,
      offender: attacker,
      victim,
      moveSpec,
      originKind,
      justification,
      callName: moveSpec.shortCall
    });
  }
  if (typeof state._onCutsceneHook === 'function') {
    state._onCutsceneHook({
      kind: 'major_brawl',
      attacker,
      victim,
      referee: ref,
      refType: ref.type,
      moveSpec,
      originKind,
      justification,
      callName: moveSpec.shortCall,
      iceX: brawlX,
      iceY: brawlY
    });
  }
  triggerQuoteEvent(state, {
    tag: ref.type === 'wizard' ? 'wizard_lightning' : 'major_brawl',
    actor: attacker,
    target: victim,
    team: attacker.team,
    allowReferee: true,
    allowCoach: true,
    allowAnyPresent: true,
    chance: 0.94
  });

  return true;
}

export function assignPuckTo(player, state, onLog = null) {
  const puck = state.puck;
  const prevPasser = puck.lastPasserId;
  const wasPassToMe = puck.passTargetId === player.id;
  const incomingSpeed = Math.hypot(puck.vx, puck.vy);

  if (puck.owner && puck.owner !== player && puck.owner.isGoalie) {
    puck.owner.heldSaveType = null;
  }
  puck.owner = player;
  puck.z = player.isGoalie ? (puck.z || 0) : 0;
  puck.vx = player.vx;
  puck.vy = player.vy;
  puck.vz = 0;
  puck.isShot = false;
  puck.isSlapshot = false;
  puck.shotVariant = null;
  puck.dekeQuality = 0;
  puck.crossAngleRate = 0;
  puck.aimFiveHole = false;
  puck.leakyTrickle = false;
  puck.sogCountedForShot = false;
  puck.missedWideLogged = false;
  puck.beatGoalieId = null;
  puck.passTargetId = null;
  puck.lastTouchTeam = player.team;
  recordTeamTouch(puck, player);

  player.holdTimer = 0;
  player.heldSaveType = null;
  player.slapWindupTimer = 0;
  player.isBackskating = false;
  if (Array.isArray(state.players)) {
    for (const tm of state.players) {
      if (tm && tm.team === player.team && tm.isBackskating) {
        tm.isBackskating = false;
      }
    }
  }
  const iqAbility = clamp((player.ratings.iq || 80) / 100, 0.25, 1.0);
  player.thinkTimer = lerp(0.36, 0.11, iqAbility);

  if (typeof state._onPuckAssigned === 'function') {
    state._onPuckAssigned(player, state);
  }

  if (wasPassToMe && prevPasser && prevPasser !== player.id) {
    player.justReceivedTimer = 0.65;
    player.lastFromId = prevPasser;
    player.lastFromTimer = 2.6;
    if (!player.isGoalie && state.sfx) {
      state.sfx.passReceive(incomingSpeed);
    }
  } else {
    player.justReceivedTimer = 0;
  }

  // Delayed penalty stoppage:
  // - Offending SKATER gaining possession blows the whistle immediately.
  // - Offending GOALIE making a save waits ~0.56s AFTER completing the save so the catch/stop animation plays out!
  if (state.delayedPenalty && state.delayedPenalty.team === player.team) {
    if (player.isGoalie) {
      state.delayedPenalty.pendingSaveWhistleTimer = Math.max(
        state.delayedPenalty.pendingSaveWhistleTimer || 0,
        0.56
      );
    } else {
      enforceDelayedPenaltyStoppage(state, onLog);
    }
  }
}

export function constrainCircleToRink(ent, restitution = 0.5, radiusOverride = null) {
  if (ent && ent.penaltyState === 'box') return;
  const r = radiusOverride || ent.r;
  const qx = clamp(ent.x, RINK.CORNER_R, RINK.W - RINK.CORNER_R);
  const qy = clamp(ent.y, RINK.CORNER_R, RINK.H - RINK.CORNER_R);
  const dx = ent.x - qx;
  const dy = ent.y - qy;
  const d = Math.hypot(dx, dy);
  const maxDist = RINK.CORNER_R - r;

  if (d > maxDist && d > 1e-5) {
    const nx = dx / d;
    const ny = dy / d;
    ent.x = qx + nx * maxDist;
    ent.y = qy + ny * maxDist;
    const vn = ent.vx * nx + ent.vy * ny;
    if (vn > 0) {
      ent.vx -= (1 + restitution) * vn * nx;
      ent.vy -= (1 + restitution) * vn * ny;
    }
  }
}

function collideSkaterWithGoalExterior(p) {
  if (p.penaltyState === 'box') return;
  const boxes = [
    { x1: 9.45, x2: RINK.GOAL_LEFT_X + 0.22, y1: RINK.GOAL_Y_MIN - 0.35, y2: RINK.GOAL_Y_MAX + 0.35, cxMid: 11.8 },
    { x1: RINK.GOAL_RIGHT_X - 0.22, x2: 190.55, y1: RINK.GOAL_Y_MIN - 0.35, y2: RINK.GOAL_Y_MAX + 0.35, cxMid: 188.2 }
  ];
  for (const b of boxes) {
    const cx = clamp(p.x, b.x1, b.x2);
    const cy = clamp(p.y, b.y1, b.y2);
    const dx = p.x - cx;
    const dy = p.y - cy;
    const d = Math.hypot(dx, dy);
    if (d < p.r && d > 1e-4) {
      const nx = dx / d;
      const ny = dy / d;
      p.x = cx + nx * (p.r + 0.08);
      p.y = cy + ny * (p.r + 0.08);

      // Strip inward normal velocity into the side/back of the cage so skaters glide smoothly along it!
      const vn = p.vx * nx + p.vy * ny;
      if (vn < 0) {
        p.vx -= vn * nx;
        p.vy -= vn * ny;
      }

      if (!p.isGoalie) {
        // Tangential slide along top/bottom side mesh OR back mesh toward target so skaters never stall!
        if (Math.abs(ny) > 0.65 && p.targetX !== undefined) {
          const slideDirX = p.targetX >= b.cxMid ? 1 : -1;
          if (Math.abs(p.vx) < 16) p.vx += slideDirX * 10.5;
        } else if (Math.abs(nx) > 0.65 && p.targetY !== undefined) {
          const slideDirY = p.targetY >= 50 ? 1 : -1;
          if (Math.abs(p.vy) < 16) p.vy += slideDirY * 10.5;
        }
      }
    } else if (d <= 1e-4) {
      p.x = isLeftSide(p.team) ? b.x2 + p.r + 0.2 : b.x1 - p.r - 0.2;
    }
  }
}

function collidePuckWithGoals(puck, prevX, prevY, onLog, sfx = null) {
  const posts = [
    { x: RINK.GOAL_LEFT_X,  y: RINK.GOAL_Y_MIN },
    { x: RINK.GOAL_LEFT_X,  y: RINK.GOAL_Y_MAX },
    { x: RINK.GOAL_RIGHT_X, y: RINK.GOAL_Y_MIN },
    { x: RINK.GOAL_RIGHT_X, y: RINK.GOAL_Y_MAX }
  ];
  for (const post of posts) {
    const dx = puck.x - post.x;
    const dy = puck.y - post.y;
    const d = Math.hypot(dx, dy);
    const minD = RINK.PUCK_R + 0.22;
    if (d < minD && d > 1e-4) {
      let nx = dx / d;
      let ny = dy / d;
      const isLeftGoal = post.x < 100;
      const fromIceSide = isLeftGoal ? prevX >= post.x - 0.25 : prevX <= post.x + 0.25;
      if (fromIceSide) {
        // Cylindrical iron post kicks shots ringing off the iron back out into the rink!
        const outNx = isLeftGoal ? Math.max(0.62, nx) : Math.min(-0.62, nx);
        const nLen = Math.hypot(outNx, ny) || 1;
        nx = outNx / nLen;
        ny = ny / nLen;
      }
      puck.x = post.x + nx * (minD + 0.08);
      puck.y = post.y + ny * (minD + 0.08);
      const vn = puck.vx * nx + puck.vy * ny;
      if (vn < 0) {
        const hitSpd = Math.hypot(puck.vx, puck.vy);
        puck.vx -= 1.75 * vn * nx;
        puck.vy -= 1.75 * vn * ny;
        if (fromIceSide) {
          puck.vx = isLeftGoal ? Math.max(12.0, puck.vx) : Math.min(-12.0, puck.vx);
        }
        if (hitSpd > 28 && sfx) sfx.postHit(hitSpd);
        const bouncingOut = isLeftGoal ? puck.vx > 0 : puck.vx < 0;
        if (hitSpd > 60 && puck.isShot && bouncingOut) {
          onLog('PING! Shot rings off the iron! (No SOG)', puck.shotTeam);
          puck.isShot = false;
          puck.missedWideLogged = true;
        }
      }
    }
  }

  const boxes = [
    { x1: 9.2, x2: RINK.GOAL_LEFT_X, y1: RINK.GOAL_Y_MIN, y2: RINK.GOAL_Y_MAX, openFrontX: RINK.GOAL_LEFT_X },
    { x1: RINK.GOAL_RIGHT_X, x2: 190.8, y1: RINK.GOAL_Y_MIN, y2: RINK.GOAL_Y_MAX, openFrontX: RINK.GOAL_RIGHT_X }
  ];
  for (const b of boxes) {
    if (
      puck.x + RINK.PUCK_R > b.x1 && puck.x - RINK.PUCK_R < b.x2 &&
      puck.y + RINK.PUCK_R > b.y1 && puck.y - RINK.PUCK_R < b.y2
    ) {
      if (prevY <= b.y1) { puck.y = b.y1 - RINK.PUCK_R; puck.vy = -Math.abs(puck.vy) * 0.45; }
      else if (prevY >= b.y2) { puck.y = b.y2 + RINK.PUCK_R; puck.vy = Math.abs(puck.vy) * 0.45; }
      else if (b.openFrontX === RINK.GOAL_LEFT_X && prevX <= b.x1) { puck.x = b.x1 - RINK.PUCK_R; puck.vx = -Math.abs(puck.vx) * 0.45; }
      else if (b.openFrontX === RINK.GOAL_RIGHT_X && prevX >= b.x2) { puck.x = b.x2 + RINK.PUCK_R; puck.vx = Math.abs(puck.vy) * 0.45; }
    }
  }
}

function updateRefereePosition(state, dt) {
  ensureMatchReferee(state);
  const refs = Array.isArray(state.referees) && state.referees.length > 0
    ? state.referees
    : (state.referee ? [state.referee] : []);

  const puckX = state.puck ? state.puck.x : 100;
  const puckY = state.puck ? state.puck.y : 50;

  for (let i = 0; i < refs.length; i++) {
    const r = refs[i];
    if (r.castTimer > 0) {
      r.castTimer = Math.max(0, r.castTimer - dt);
    }
    r.armRaised = Boolean(
      state.delayedPenalty &&
      r.type === 'standard' &&
      (!state.delayedPenalty.refId || state.delayedPenalty.refId === r.id)
    );

    // Ref #1 covers Left Zone / Center-Left [34..90]; Ref #2 covers Right Zone / Center-Right [110..166]
    const homeBaseX = i === 0 ? 68 : 132;
    const minX = i === 0 ? 32 : 110;
    const maxX = i === 0 ? 90 : 168;
    const targetX = clamp(lerp(homeBaseX, puckX, 0.56), minX, maxX);
    const targetY = (puckY < 22 && Math.abs(puckX - targetX) < 34) ? 9.6 : 5.4;

    r.vx = (targetX - r.x) * 3.2;
    r.vy = (targetY - r.y) * 3.2;
    r.x += r.vx * dt;
    r.y += r.vy * dt;
    r.facing = Math.atan2(puckY - r.y, puckX - r.x);
  }
}

export function stepShatteredPieces(state, dt) {
  if (!state || !Array.isArray(state.players) || dt <= 0) return;
  const allEntities = [...state.players];
  if (state.ringDudes && Array.isArray(state.ringDudes.invaders)) {
    allEntities.push(...state.ringDudes.invaders);
  }
  if (state.bigBen && state.bigBen.chaseDude) {
    allEntities.push(state.bigBen.chaseDude);
  }
  for (const p of allEntities) {
    if (!Array.isArray(p.shatterPieces) || p.shatterPieces.length === 0) continue;
    const pieces = p.shatterPieces;

    // Special Mode A: SKY LAUNCH — 6 body parts soar high into the rafters as a tumbling ragdoll pinwheel, then burst apart on landing!
    const clusterRoot = pieces.find(sp => sp.part === 'torso' && sp.clusterAirborne) || pieces.find(sp => sp.clusterAirborne);
    if (clusterRoot) {
      clusterRoot.vz = (clusterRoot.vz || 0) - 28.0 * dt;
      const airDrag = Math.pow(0.84, dt);
      clusterRoot.vx = (clusterRoot.vx || 0) * airDrag;
      clusterRoot.vy = (clusterRoot.vy || 0) * airDrag;
      clusterRoot.x += clusterRoot.vx * dt;
      clusterRoot.y += clusterRoot.vy * dt;
      clusterRoot.z = (clusterRoot.z || 2.5) + clusterRoot.vz * dt;
      constrainCircleToRink(clusterRoot, 0.52, 1.1);
      clusterRoot.rx = (clusterRoot.rx || 0) + (clusterRoot.vrx || 11.0) * dt;
      clusterRoot.ry = (clusterRoot.ry || 0) + (clusterRoot.vry || 7.0) * dt;
      clusterRoot.rz = (clusterRoot.rz || 0) + (clusterRoot.vrz || 5.0) * dt;

      const landed = clusterRoot.z <= 1.35 && clusterRoot.vz < 0;
      const cosY = Math.cos(clusterRoot.ry);
      const sinY = Math.sin(clusterRoot.ry);
      const cosP = Math.cos(clusterRoot.rx);
      const sinP = Math.sin(clusterRoot.rx);

      for (const sp of pieces) {
        if (!sp.clusterAirborne) continue;
        if (sp !== clusterRoot) {
          const lf = sp.localOffF || 0;
          const ll = sp.localOffL || 0;
          const lz = sp.localOffZ || 0;
          // Pitch local forward/vertical around tumbling center, then yaw in rink plane
          const pf = lf * cosP - lz * sinP;
          const pz = lf * sinP + lz * cosP;
          sp.x = clamp(clusterRoot.x + cosY * pf - sinY * ll, 9, 191);
          sp.y = clamp(clusterRoot.y + sinY * pf + cosY * ll, 6, 94);
          sp.z = Math.max(0.35, clusterRoot.z + pz);
          sp.vx = clusterRoot.vx;
          sp.vy = clusterRoot.vy;
          sp.vz = clusterRoot.vz;
          sp.rx = clusterRoot.rx;
          sp.ry = clusterRoot.ry;
          sp.rz = clusterRoot.rz;
        }
        if (landed) {
          sp.clusterAirborne = false;
          const ang = Math.atan2(sp.localOffL || (Math.random() - 0.5), sp.localOffF || 0.25) + clusterRoot.ry;
          const burstSpd = sp.part === 'torso' ? 7.5 : (13.0 + Math.random() * 6.5);
          sp.z = Math.max(sp.radius || 0.5, 0.85);
          sp.vx = clusterRoot.vx * 0.35 + Math.cos(ang) * burstSpd;
          sp.vy = clusterRoot.vy * 0.35 + Math.sin(ang) * burstSpd;
          sp.vz = 4.8 + Math.random() * 4.5;
          sp.vrx = (Math.random() - 0.5) * 14;
          sp.vry = (Math.random() - 0.5) * 14;
          sp.vrz = (Math.random() - 0.5) * 14;
        }
      }
      if (landed && state.sfx && state.sfx.bodyCheck) {
        state.sfx.bodyCheck(44, false);
      }
    }

    // Special Mode B: TORNADO YARD SALE — spins like a cyclone top across the ice, then flings all 7 pieces 360° radially outward!
    const cycloneRoot = pieces.find(sp => sp.part === 'torso' && (sp.tornadoFuse || 0) > 0) || pieces.find(sp => (sp.tornadoFuse || 0) > 0);
    if (cycloneRoot) {
      const cvx = (cycloneRoot.vx || 0) * Math.pow(0.55, dt);
      const cvy = (cycloneRoot.vy || 0) * Math.pow(0.55, dt);
      const cx = clamp(cycloneRoot.x + cvx * dt, 12, 188);
      const cy = clamp(cycloneRoot.y + cvy * dt, 8, 92);
      for (const sp of pieces) {
        if (!((sp.tornadoFuse || 0) > 0)) continue;
        sp.tornadoFuse -= dt;
        sp.tornadoPhase = (sp.tornadoPhase || 0) + 38.0 * dt;
        const orbR = sp.tornadoOrbitR ?? 0.9;
        sp.x = clamp(cx + Math.cos(sp.tornadoPhase) * orbR, 9, 191);
        sp.y = clamp(cy + Math.sin(sp.tornadoPhase) * orbR, 6, 94);
        sp.z = (sp.tornadoBaseZ || 2.4) + 0.35;
        sp.vx = cvx;
        sp.vy = cvy;
        sp.vz = 0;
        sp.ry = (sp.ry || 0) + 38.0 * dt;
        if (sp.tornadoFuse <= 0) {
          sp.tornadoFuse = 0;
          const burstSpd = sp.part === 'torso' ? 11.5 : (20.5 + Math.random() * 7.5);
          sp.vx = cvx * 0.30 + Math.cos(sp.tornadoPhase) * burstSpd;
          sp.vy = cvy * 0.30 + Math.sin(sp.tornadoPhase) * burstSpd;
          sp.vz = 7.8 + Math.random() * 5.2;
          sp.vrx = (Math.random() - 0.5) * 16;
          sp.vry = (Math.random() - 0.5) * 18;
          sp.vrz = (Math.random() - 0.5) * 16;
        }
      }
    }

    for (const sp of pieces) {
      // Handled above while airborne in cluster or spinning in cyclone
      if (sp.clusterAirborne || (sp.tornadoFuse || 0) > 0) continue;

      // Special Mode C: PANCAKE FLATTEN — squashed paper-thin decal flush on the ice surface!
      if (sp.pinnedFlat) {
        const flatSlide = Math.pow(0.04, dt);
        sp.vx = (sp.vx || 0) * flatSlide;
        sp.vy = (sp.vy || 0) * flatSlide;
        sp.vz = 0;
        sp.x = clamp(sp.x + sp.vx * dt, 10, 190);
        sp.y = clamp(sp.y + sp.vy * dt, 7, 93);
        sp.z = 0.07;
        continue;
      }

      // Special Mode D: ICE DRILL BURY — planted upside-down head-first in an ice crater with legs kicking up!
      if (sp.buriedAnchor) {
        sp.vx = 0;
        sp.vy = 0;
        sp.vz = 0;
        continue;
      }

      const hiEnergy = Boolean(sp.highEnergyBounce);
      sp.vz = (sp.vz || 0) - 34.0 * dt;
      sp.x += (sp.vx || 0) * dt;
      sp.y += (sp.vy || 0) * dt;
      sp.z = (sp.z || sp.radius || 0.45) + sp.vz * dt;

      sp.rx = (sp.rx || 0) + (sp.vrx || 0) * dt;
      sp.ry = (sp.ry || 0) + (sp.vry || 0) * dt;
      sp.rz = (sp.rz || 0) + (sp.vrz || 0) * dt;

      const floorZ = sp.radius || 0.45;
      if (sp.z <= floorZ) {
        sp.z = floorZ;
        if (sp.vz < -2.15) {
          const rest = hiEnergy
            ? (sp.part === 'head' ? 0.66 : 0.58)
            : (sp.part === 'head' ? 0.44 : (sp.part === 'stick' ? 0.40 : 0.34));
          sp.vz = -sp.vz * rest;
          const keepV = hiEnergy ? 0.90 : 0.80;
          sp.vx *= keepV;
          sp.vy *= keepV;
          sp.vrx *= hiEnergy ? 0.84 : 0.72;
          sp.vry *= hiEnergy ? 0.86 : 0.76;
          sp.vrz *= hiEnergy ? 0.84 : 0.72;
        } else {
          sp.vz = 0;
          const iceSlide = Math.pow(hiEnergy ? 0.40 : 0.19, dt);
          sp.vx *= iceSlide;
          sp.vy *= iceSlide;
          const spinDamp = Math.pow(hiEnergy ? 0.14 : 0.05, dt);
          sp.vrx *= spinDamp;
          sp.vry *= Math.pow(hiEnergy ? 0.24 : 0.12, dt);
          sp.vrz *= spinDamp;
          // Gently settle limbs/torso closer to flat ice attitude rather than balancing on end
          if (sp.part !== 'head' && Math.hypot(sp.vx, sp.vy) < 2.2) {
            const flatTargetX = Math.round(sp.rx / (Math.PI * 0.5)) * (Math.PI * 0.5);
            sp.rx = lerp(sp.rx, flatTargetX, clamp(dt * 4.5, 0, 1));
          }
        }
      } else {
        const airDrag = Math.pow(hiEnergy ? 0.84 : 0.62, dt);
        sp.vx *= airDrag;
        sp.vy *= airDrag;
      }

      constrainCircleToRink(sp, hiEnergy ? 0.84 : 0.48, Math.max(0.45, sp.radius || 0.5));
      // Keep scattered parts outside the inside of goal cages
      if (sp.x > 8.8 && sp.x < 14.5 && sp.y > 42.4 && sp.y < 57.6) {
        sp.x = 15.1;
        sp.vx = Math.abs(sp.vx) * 0.45;
      } else if (sp.x > 185.5 && sp.x < 191.2 && sp.y > 42.4 && sp.y < 57.6) {
        sp.x = 184.9;
        sp.vx = -Math.abs(sp.vx) * 0.45;
      }

      // Live skaters brushing past a loose limb/head on the ice gently kick it aside!
      if (state.phase === 'play') {
        for (const sk of state.players) {
          if (sk === p || isPlayerUnavailable(sk)) continue;
          const dx = sp.x - sk.x;
          const dy = sp.y - sk.y;
          const d = Math.hypot(dx, dy);
          const kickDist = sk.r * 0.65 + (sp.radius || 0.5);
          if (d > 0.01 && d < kickDist && sp.z < 2.2) {
            const knx = dx / d;
            const kny = dy / d;
            const pushSpd = Math.max(10, Math.hypot(sk.vx || 0, sk.vy || 0) * 0.65);
            sp.vx += knx * pushSpd * 0.55;
            sp.vy += kny * pushSpd * 0.55;
            sp.vry += (Math.random() - 0.5) * 6;
            sp.x = sk.x + knx * (kickDist + 0.12);
            sp.y = sk.y + kny * (kickDist + 0.12);
          }
        }
      }
    }

    // Gentle piece-to-piece separation on the ice for free loose debris (skip structured pancake/buried/cluster/cyclone poses!)
    for (let i = 0; i < pieces.length; i++) {
      const a = pieces[i];
      if (a.pinnedFlat || a.buriedAnchor || a.clusterAirborne || (a.tornadoFuse || 0) > 0) continue;
      for (let j = i + 1; j < pieces.length; j++) {
        const b = pieces[j];
        if (b.pinnedFlat || b.buriedAnchor || b.clusterAirborne || (b.tornadoFuse || 0) > 0) continue;
        if (Math.abs(a.z - b.z) > 1.4) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy);
        const minSep = (a.radius || 0.5) + (b.radius || 0.5) + 0.55;
        if (d > 0.001 && d < minSep) {
          const nx = dx / d;
          const ny = dy / d;
          const push = (minSep - d) * 0.5;
          a.x -= nx * push;
          a.y -= ny * push;
          b.x += nx * push;
          b.y += ny * push;
        }
      }
    }

    const torsoPiece = pieces.find(sp => sp.part === 'torso') || pieces[0];
    if (torsoPiece) {
      p.x = torsoPiece.x;
      p.y = torsoPiece.y;
    }
  }
}

export function stepSimulation(state, dt, callbacks) {
  const {
    onLog,
    onGoal,
    onSignificantSave,
    onPenalty,
    onCutsceneEvent,
    onShatterEvent,
    onShatterStoppage,
    setupFaceoff,
    onPeriodEnd,
    onIntermissionEnd,
    onGoalCelebrationEnd
  } = callbacks;
  state._onPenaltyHook = onPenalty || null;
  state._onCutsceneHook = onCutsceneEvent || null;
  state._onShatterEventHook = onShatterEvent || null;
  state._onShatterStoppageHook = onShatterStoppage || null;

  const resolveShatteredBeforeResume = () => {
    if (state.bigBenPendingStoppage) {
      if (typeof state._onShatterStoppageHook === 'function' && !state._bigBenStoppageReplayLaunched) {
        state._bigBenStoppageReplayLaunched = true;
        const repTarget = state.players.find(pl => pl.shatteredByBigBen) || {
          id: 'BIG_BEN',
          name: 'Big Ben',
          isBigBenStoppage: true,
          shatteredMeta: state.bigBenCrashMeta || { isBigBen: true, hitterName: 'Big Ben' }
        };
        const handledVisually = state._onShatterStoppageHook(repTarget);
        if (handledVisually) {
          return true; // Pause phase exit while Big Ben Glass-Crash Stoppage Replay plays!
        }
      }
      resolveBigBenStoppageCleanup(state, onLog);
    }

    if (state.ringDudes) {
      resolveRingDudesStoppageCleanup(state, onLog);
    }

    const shatteredPl = state.players.find(pl => isPlayerShatteredOnIce(pl));
    if (!shatteredPl) {
      flushReadyHealedBenchSwaps(state, onLog);
      return false;
    }
    if (typeof state._onShatterStoppageHook === 'function' && !shatteredPl._stoppageSequenceLaunched) {
      shatteredPl._stoppageSequenceLaunched = true;
      const handledVisually = state._onShatterStoppageHook(shatteredPl);
      if (handledVisually) {
        return true; // Pause phase exit while Stoppage Replay -> Stretcher Cutscene plays!
      }
    }
    if (isPlayerShatteredOnIce(shatteredPl)) {
      activateEmergencyVillagerSub(state, shatteredPl, onLog);
    }
    flushReadyHealedBenchSwaps(state, onLog);
    return false;
  };

  const leftTeamKey = (state.players.find(pl => isLeftSide(pl.team)) || { team: 'left' }).team;
  const rightTeamKey = (state.players.find(pl => !isLeftSide(pl.team)) || { team: 'right' }).team;

  ensureMatchReferee(state);
  if (state.lastFrustration && (state.lastFrustration.ttl -= dt) <= 0) {
    state.lastFrustration = null;
  }
  if (state.lastHeavyHit && (state.lastHeavyHit.ttl -= dt) <= 0) {
    state.lastHeavyHit = null;
  }

  // Ensure every player has resolved 6-skill / 4-goalie-skill attributes averaging to overall
  for (const pl of state.players) {
    if (!pl.skills) {
      pl.skills = resolvePlayerSkills(pl);
      syncRatingsFromSkills(pl);
    }
    if (pl.lastWrongedBy && state.phase === 'play') {
      pl.lastWrongedBy.ttl -= dt;
      if (pl.lastWrongedBy.ttl <= 0) pl.lastWrongedBy = null;
    }
    if ((pl._interfCooldown || 0) > 0 && state.phase === 'play') {
      pl._interfCooldown = Math.max(0, pl._interfCooldown - dt);
    }
  }

  if (state.lightningBolt && state.lightningBolt.timer > 0) {
    state.lightningBolt.timer = Math.max(0, state.lightningBolt.timer - dt);
  }
  if ((state.penaltyCooldown || 0) > 0 && state.phase === 'play') {
    state.penaltyCooldown = Math.max(0, state.penaltyCooldown - dt);
  }
  if ((state.brawlCooldown || 0) > 0 && state.phase === 'play') {
    state.brawlCooldown = Math.max(0, state.brawlCooldown - dt);
  }
  if ((state.shatterCooldown || 0) > 0 && state.phase === 'play') {
    state.shatterCooldown = Math.max(0, state.shatterCooldown - dt);
  }
  if ((state.crazyEventCooldown || 0) > 0 && state.phase === 'play') {
    state.crazyEventCooldown = Math.max(0, state.crazyEventCooldown - dt);
  }
  if ((state._mascotCooldown || 0) > 0 && state.phase !== 'final') {
    state._mascotCooldown = Math.max(0, state._mascotCooldown - dt);
  }
  if ((state._vipCooldown || 0) > 0 && state.phase !== 'final') {
    state._vipCooldown = Math.max(0, state._vipCooldown - dt);
  }
  if ((state._fanSignCooldown || 0) > 0 && state.phase !== 'final') {
    state._fanSignCooldown = Math.max(0, state._fanSignCooldown - dt);
  }
  if ((state._scrumCooldown || 0) > 0 && state.phase !== 'final') {
    state._scrumCooldown = Math.max(0, state._scrumCooldown - dt);
  }
  if ((state.coachUpsetTimer || 0) > 0) {
    state.coachUpsetTimer = Math.max(0, state.coachUpsetTimer - dt);
    if (state.coachUpsetTimer <= 0) state.coachUpsetSide = null;
  }

  if (state.phase !== 'play' && state.bigBen) {
    if (state.phase === 'final') {
      state.bigBen = null;
    } else if (state.bigBen.phase !== 'banging') {
      stepBigBenEvent(state, dt, onLog);
      if (state.bigBen && state.bigBen.variant === 'ring_dude_chase') {
        enforceBigBenChaseCollisions(state, dt, onLog);
      }
    }
  }
  if (state.phase !== 'play' && state.phase !== 'final') {
    // Complete any pending healed-player bench swap immediately whenever play is stopped!
    flushReadyHealedBenchSwaps(state, onLog);
    // Big Ben knockouts keep counting down through stoppages (player stays down on the ice).
    for (const p of state.players) {
      if (!p.knockedOutByBigBen) continue;
      if (state.phase !== 'faceoff') {
        p.knockedOutX = p.x;
        p.knockedOutY = p.y;
      }
      if ((p.knockdownTimer || 0) > 0) {
        p.knockdownTimer = Math.max(0.0, p.knockdownTimer - dt);
      }
      if ((p.knockdownTimer || 0) <= 0) {
        p.knockedOutByBigBen = false;
      }
    }
  }
  if (state.phase === 'final' && state.ringDudes) {
    state.ringDudes = null;
  }

  if (state.phase === 'final') {
    return;
  }

  stepAmbientQuotes(state, dt);

  if (state.phase === 'intermission') {
    stepShatteredPieces(state, dt);
    state.phaseTimer -= dt;
    for (const p of state.players) {
      if (isPlayerUnavailable(p)) continue;
      p.vx *= 0.88;
      p.vy *= 0.88;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    if (state.phaseTimer <= 0) {
      if (resolveShatteredBeforeResume()) {
        state.phaseTimer = 0.25;
        return;
      }
      if (onIntermissionEnd) {
        onIntermissionEnd();
      } else {
        setupFaceoff(FACEOFF_DOTS.center);
        applyPenaltyFaceoffOverrides(state);
      }
    }
    return;
  }

  const triggerGoalieWhistle = (goalie) => {
    // If a delayed penalty was pending, enforce it on this stoppage!
    if (state.delayedPenalty) {
      enforceDelayedPenaltyStoppage(state, onLog);
      return;
    }
    const topSide = state.puck.y <= 50;
    const dot = isLeftSide(goalie.team)
      ? (topSide ? FACEOFF_DOTS.leftTop : FACEOFF_DOTS.leftBot)
      : (topSide ? FACEOFF_DOTS.rightTop : FACEOFF_DOTS.rightBot);
    state.nextFaceoffDot = dot;
    state.phase = 'whistle';
    state.phaseTimer = 0.85;
    if (state.sfx && state.sfx.whistle) state.sfx.whistle();
    onLog(`Whistle! ${goalie.name} holds onto the puck — faceoff at ${dot.name}.`, goalie.team);

    // If a shattered player is lying in pieces on the ice, prioritize their Stoppage Replay + Stretcher to House of Healing!
    if (state.players.some(pl => isPlayerShatteredOnIce(pl))) {
      return;
    }

    const attNearCrease = state.players.find(
      pl => pl.team !== goalie.team && !pl.isGoalie && !isPlayerUnavailable(pl) && Math.hypot(pl.x - goalie.x, pl.y - goalie.y) < 18
    );
    const defNearCrease = state.players.find(
      pl => pl.team === goalie.team && !pl.isGoalie && !isPlayerUnavailable(pl) && Math.hypot(pl.x - goalie.x, pl.y - goalie.y) < 22
    );

    const tension = getGameTensionProfile(state);
    const paceScale = getSimPaceScale(state);
    const pairEligible = Boolean(
      attNearCrease &&
      defNearCrease &&
      !attNearCrease.isEmergencyVillager &&
      !defNearCrease.isEmergencyVillager
    );

    // Post-whistle crease scrum escalating into a 10:00 Major Brawl:
    // Kept rare (max 1 major per game) and ONLY fires when pickBelievableBrawlPair finds a real hockey reason!
    const scrumFeudHeat = pairEligible ? getPairFeud(state, attNearCrease, defNearCrease).heat : 0;
    const extremeEarlyFeud = scrumFeudHeat >= 54 && tension.progress >= 0.16;
    const brawlAggFactor = 0.20 + 0.85 * tension.aggNorm + clamp(scrumFeudHeat / 36, 0, 1.20);
    const rawScrumBrawl = ((state.lastHeavyHit ? 0.048 : 0.020) + clamp(scrumFeudHeat * 0.0014, 0, 0.065)) * paceScale;
    const scrumBrawlChance = extremeEarlyFeud
      ? rawScrumBrawl * 0.55
      : rawScrumBrawl * tension.brawlTimeFactor * brawlAggFactor;

    if (
      pairEligible &&
      (state.majorBrawlCount || 0) < 1 &&
      (state.brawlCooldown || 0) <= 0 &&
      (state.crazyEventCooldown || 0) <= 0 &&
      scrumBrawlChance > 0 &&
      Math.random() < scrumBrawlChance
    ) {
      const picked = pickBelievableBrawlPair([[attNearCrease, defNearCrease]], state);
      if (picked) {
        state.lastHeavyHit = null;
        if (triggerMajorBrawl(picked.instigator, picked.target, 'scrum_escalation', state, onLog)) {
          return;
        }
      }
    }

    // Post-whistle shoving (`ice_argument`): kept rare overall (max 1/game) and earned by real animosity!
    const hasRealGrudge =
      scrumFeudHeat >= 30 ||
      (Boolean(state.lastHeavyHit) && (scrumFeudHeat >= 18 || tension.gameAggression >= 22));
    const shoveProb = pairEligible
      ? (hasRealGrudge
          ? tension.scrumTimeFactor * clamp(0.06 + scrumFeudHeat * 0.0025 + (state.lastHeavyHit ? 0.05 : 0), 0.02, 0.18)
          : 0)
      : 0;
    const wantsPostWhistleShove =
      pairEligible &&
      (state._iceArgumentCount || 0) < 1 &&
      (state._scrumCooldown || 0) <= 0 &&
      shoveProb > 0 &&
      Math.random() < shoveProb;

    // Trigger post-whistle on-ice argument/scrum, bad-play frustration, VIP luxury suite visit, Superfan Sign Cam, OR mascot routine!
    if (wantsPostWhistleShove) {
      state.lastHeavyHit = null;
      const updatedFeud = addPlayerFeudHeat(state, attNearCrease, defNearCrease, 16, { kind: 'whistle_argument' });
      state._iceArgumentCount = (state._iceArgumentCount || 0) + 1;
      state._scrumCooldown = 95.0;
      if (!Array.isArray(state._iceArgumentPeriods)) state._iceArgumentPeriods = [];
      state._iceArgumentPeriods.push(state.period || 1);
      if (typeof state._onCutsceneHook === 'function') {
        state._onCutsceneHook({
          kind: 'ice_argument',
          playerA: attNearCrease,
          playerB: defNearCrease,
          feudHeat: updatedFeud ? updatedFeud.heat : scrumFeudHeat,
          goalie,
          iceX: clamp((attNearCrease.x + defNearCrease.x) * 0.5, 22, 178),
          iceY: clamp((attNearCrease.y + defNearCrease.y) * 0.5, 22, 78)
        });
      }
    } else if (typeof state._onCutsceneHook === 'function') {
      if (state.lastFrustration && state.lastFrustration.player && Math.random() < 0.55) {
        const fp = state.lastFrustration.player;
        const reason = state.lastFrustration.reason;
        state.lastFrustration = null;
        state._onCutsceneHook({
          kind: 'frustrated_play',
          player: fp,
          reason,
          iceX: clamp(fp.x, 22, 178),
          iceY: clamp(fp.y, 20, 80)
        });
      } else if (
        state.vipSuiteGuests &&
        (state._vipSuiteShownCount || 0) < 1 &&
        (state._vipCooldown || 0) <= 0 &&
        Math.random() < 0.14
      ) {
        const didVip = state._onCutsceneHook({
          kind: 'vip_suite_cam',
          vipGuests: state.vipSuiteGuests
        });
        if (didVip !== false) {
          state._vipSuiteShownCount = (state._vipSuiteShownCount || 0) + 1;
          state._vipCooldown = 110.0;
        }
      } else if (
        (state._fanSignShownCount || 0) < 1 &&
        (state._fanSignCooldown || 0) <= 0 &&
        Math.random() < 0.14
      ) {
        const didFan = state._onCutsceneHook({
          kind: 'fan_reaction',
          mood: 'home_hype'
        });
        if (didFan !== false) {
          state._fanSignShownCount = (state._fanSignShownCount || 0) + 1;
          state._fanSignCooldown = 95.0;
        }
      } else if (
        (state._mascotCutawayCount || 0) < 1 &&
        (state._mascotCooldown || 0) <= 0 &&
        Math.random() < 0.14
      ) {
        const allRoutines = ['tshirt_cannon', 'drum_chant', 'glass_boogie', 'stick_guitar'];
        if (!Array.isArray(state._usedMascotRoutines)) state._usedMascotRoutines = [];
        const unused = allRoutines.filter(r => !state._usedMascotRoutines.includes(r));
        const pool = unused.length > 0 ? unused : allRoutines;
        const routine = pool[Math.floor(Math.random() * pool.length)];
        const didTrigger = state._onCutsceneHook({
          kind: 'arena_mascot',
          routine,
          homeTeamId: (state.matchup && state.matchup.right) || 'minastirith'
        });
        if (didTrigger !== false) {
          state._mascotCutawayCount = (state._mascotCutawayCount || 0) + 1;
          state._mascotCooldown = 90.0;
          state._usedMascotRoutines.push(routine);
        }
      }
    }
  };

  if (state.phase === 'whistle') {
    stepShatteredPieces(state, dt);
    // Launch Stoppage Replay -> Stretcher to House of Healing right away upon whistle!
    if (state.phaseTimer < 0.62 && resolveShatteredBeforeResume()) {
      state.phaseTimer = Math.max(state.phaseTimer, 0.30);
      return;
    }
    state.phaseTimer -= dt;
    updateRefereePosition(state, dt);
    for (const p of state.players) {
      if (isPlayerUnavailable(p)) continue;
      p.vx *= 0.88;
      p.vy *= 0.88;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    if (state.phaseTimer <= 0) {
      if (resolveShatteredBeforeResume()) {
        state.phaseTimer = 0.25;
        return;
      }
      setupFaceoff(state.nextFaceoffDot || FACEOFF_DOTS.center);
      applyPenaltyFaceoffOverrides(state);
    }
    return;
  }

  if (state.phase === 'faceoff') {
    if (state.goalCelebration) {
      clearGoalCelebrationState(state);
    }
    applyPenaltyFaceoffOverrides(state);
    updateRefereePosition(state, dt);

    const leftActive = state.players.filter(p => !p.isRingDude && isLeftSide(p.team) && !p.isGoalie && !isPlayerUnavailable(p));
    const rightActive = state.players.filter(p => !p.isRingDude && !isLeftSide(p.team) && !p.isGoalie && !isPlayerUnavailable(p));
    const lC =
      leftActive.find(p => p.isDrawTaker) ||
      leftActive.find(p => p.role === 'C') ||
      leftActive.find(p => p.role === 'F') ||
      leftActive[0] ||
      null;
    const rC =
      rightActive.find(p => p.isDrawTaker) ||
      rightActive.find(p => p.role === 'C') ||
      rightActive.find(p => p.role === 'F') ||
      rightActive[0] ||
      null;

    const hasHuman = state.players.some(p => p.humanCtrl && !isPlayerUnavailable(p));
    const leftDrawHuman = Boolean(lC && lC.humanCtrl);
    const rightDrawHuman = Boolean(rC && rC.humanCtrl);
    const contestedDraw = Boolean(lC && rC);
    const anyDrawHuman = contestedDraw && (leftDrawHuman || rightDrawHuman);

    if (hasHuman) {
      for (const pl of state.players) {
        if (pl.hitAnimTimer > 0) pl.hitAnimTimer = Math.max(0, pl.hitAnimTimer - dt);
      }
    }
    state.phaseTimer -= dt;
    if (hasHuman && state.phaseTimer > 0) {
      // Visual puck drop cue: puck hovers in ref's hand, then drops onto the dot at 0.24s -> 0.08s
      if (state.phaseTimer > 0.24) {
        state.puck.z = 2.4;
        state.statusText = anyDrawHuman ? 'FACEOFF — FLICK RS ON DROP' : 'FACEOFF';
      } else {
        const dropFrac = clamp((0.24 - state.phaseTimer) / 0.16, 0, 1);
        state.puck.z = 2.4 * (1 - dropFrac * dropFrac);
        state.statusText = anyDrawHuman ? 'DROP! FLICK RS!' : 'FACEOFF';
      }
    }
    if (state.phaseTimer <= 0) {
      state.phase = 'play';
      state.puck.z = 0;

      const fi = state.faceoffInput || null;
      state.faceoffInput = null;
      const callTargets = state.faceoffCallTarget || null;
      state.faceoffCallTarget = null;
      const dotName = (state.nextFaceoffDot && state.nextFaceoffDot.name) || 'Center Ice';

      if (!lC && !rC) {
        state.puck.vx = 0;
        state.puck.vy = 0;
        if (state.sfx) state.sfx.stickTap();
        onLog(`Puck dropped at ${dotName}!`, null);
        return;
      }

      const sideSkill = c => {
        if (!c) return 80;
        const iq = (c.ratings && c.ratings.iq) || c.overall || 80;
        const def = (c.ratings && c.ratings.defense) || c.overall || 80;
        const str = getEffectiveSkill(c, 'strength', c.overall || 80);
        return clamp(iq * 0.35 + def * 0.35 + str * 0.30, 50, 99);
      };

      let winTeam;
      let winFi = null;
      if (lC && !rC) {
        winTeam = leftTeamKey;
        winFi = fi && fi.left ? fi.left : null;
      } else if (rC && !lC) {
        winTeam = rightTeamKey;
        winFi = fi && fi.right ? fi.right : null;
      } else if (anyDrawHuman || (fi && (fi.left || fi.right))) {
        const evalSideErr = (isCenterHuman, center, input) => {
          const sk = sideSkill(center);
          if (input) {
            // Human timed their RS/button draw: closer to drop time (0.00s error) wins, with a subtle skill tiebreak
            return Math.max(0, input.errSec - (sk - 80) * 0.0012);
          }
          if (isCenterHuman) {
            // Human actually controlling the draw-taker didn't flick RS or press draw before drop
            return 0.52 + Math.random() * 0.18;
          }
          // AI draw-taker (including an AI Captain whose human teammate is locked to Defender or Wing!):
          // use full skill-scaled AI timing curve around the puck drop
          const maxErr = lerp(0.32, 0.12, clamp((sk - 60) / 38, 0, 1));
          return Math.abs((Math.random() + Math.random() - 1) * maxErr) + 0.015;
        };
        const lInput = leftDrawHuman || !(fi && fi.left) ? (fi && fi.left) : (fi && fi.left);
        const rInput = rightDrawHuman || !(fi && fi.right) ? (fi && fi.right) : (fi && fi.right);
        const lErr = evalSideErr(leftDrawHuman, lC, lInput);
        const rErr = evalSideErr(rightDrawHuman, rC, rInput);
        winTeam = lErr <= rErr ? leftTeamKey : rightTeamKey;
        winFi = isLeftSide(winTeam) ? lInput : rInput;
      } else {
        const lWeight = sideSkill(lC) * 1.5 + Math.random() * 115;
        const rWeight = sideSkill(rC) * 1.5 + Math.random() * 115;
        winTeam = lWeight >= rWeight ? leftTeamKey : rightTeamKey;
      }

      const winActive = isLeftSide(winTeam) ? leftActive : rightActive;
      const winCenter = isLeftSide(winTeam) ? lC : rC;
      const loseCenter = isLeftSide(winTeam) ? rC : lC;
      const mates = winActive.filter(p => p.id !== (winCenter && winCenter.id));
      const attackDir = getAttackDir(winTeam);

      if (state.sfx) state.sfx.stickTap();
      const winD = mates.find(p => p.role === 'D') || mates[0];
      const winF = mates.find(p => p.role === 'F' || p.id !== (winD && winD.id)) || mates[0];
      const winSideKey = isLeftSide(winTeam) ? 'left' : 'right';
      const calledMateId = callTargets && callTargets[winSideKey];
      const calledMate = calledMateId ? mates.find(m => m.id === calledMateId) : null;

      if (winFi && winCenter) {
        // Human won the faceoff — direct the puck where they pushed/pulled the Right Stick!
        const mag = Math.hypot(winFi.dx || 0, winFi.dy || 0);
        const ux = mag > 0.1 ? winFi.dx / mag : -attackDir;
        const uy = mag > 0.1 ? winFi.dy / mag : 0;
        if (winFi.back && winD) {
          const ang = Math.atan2(winD.y - state.puck.y, winD.x - state.puck.x) + (Math.random() - 0.5) * 0.10;
          const spd = 52 + Math.random() * 10;
          state.puck.vx = Math.cos(ang) * spd;
          state.puck.vy = Math.sin(ang) * spd;
          state.puck.lastTouchTeam = winTeam;
          state.puck.passTargetId = winD.id;
          state.puck.lastPasserId = winCenter.id;
          recordTeamTouch(state.puck, winCenter);
          if (lC) lC.pickupCooldown = 0.36;
          if (rC) rC.pickupCooldown = 0.36;
          onLog(`${winCenter.name} times the drop and wins the draw back to ${winD.name} (${dotName})!`, winTeam);
        } else if (winFi.forward) {
          const pushAng = Math.atan2(uy, ux);
          const spd = 32 + Math.random() * 10;
          state.puck.vx = Math.cos(pushAng) * spd;
          state.puck.vy = Math.sin(pushAng) * spd;
          state.puck.lastTouchTeam = winTeam;
          state.puck.passTargetId = winCenter.id;
          state.puck.lastPasserId = winCenter.id;
          recordTeamTouch(state.puck, winCenter);
          if (lC) lC.pickupCooldown = isLeftSide(winTeam) ? 0.18 : 0.50;
          if (rC) rC.pickupCooldown = !isLeftSide(winTeam) ? 0.18 : 0.50;
          onLog(`${winCenter.name} pushes the faceoff forward past his man (${dotName})!`, winTeam);
        } else {
          // Left / right / diagonal draw: softly snap toward a teammate in that cone if present
          let bestMate = null;
          let bestCos = 0.80;
          for (const m of mates) {
            const mdx = m.x - state.puck.x;
            const mdy = m.y - state.puck.y;
            const md = Math.hypot(mdx, mdy) || 1;
            const c = (mdx * ux + mdy * uy) / md;
            if (c > bestCos) { bestCos = c; bestMate = m; }
          }
          const ang = bestMate
            ? Math.atan2(bestMate.y - state.puck.y, bestMate.x - state.puck.x)
            : Math.atan2(uy, ux);
          const spd = bestMate ? 50 : 42;
          state.puck.vx = Math.cos(ang) * spd;
          state.puck.vy = Math.sin(ang) * spd;
          state.puck.lastTouchTeam = winTeam;
          state.puck.passTargetId = bestMate ? bestMate.id : null;
          state.puck.lastPasserId = winCenter.id;
          recordTeamTouch(state.puck, winCenter);
          if (lC) lC.pickupCooldown = 0.34;
          if (rC) rC.pickupCooldown = 0.34;
          onLog(
            bestMate
              ? `${winCenter.name} wins the faceoff over to ${bestMate.name} (${dotName})!`
              : `${winCenter.name} wins the faceoff cleanly into open ice (${dotName})!`,
            winTeam
          );
        }
      } else if (calledMate && winCenter) {
        // Locked human Defender/Wing called for the puck and their AI Captain won the draw!
        const ang = Math.atan2(calledMate.y - state.puck.y, calledMate.x - state.puck.x) + (Math.random() - 0.5) * 0.10;
        const spd = 52 + Math.random() * 10;
        state.puck.vx = Math.cos(ang) * spd;
        state.puck.vy = Math.sin(ang) * spd;
        state.puck.lastTouchTeam = winTeam;
        state.puck.passTargetId = calledMate.id;
        state.puck.lastPasserId = winCenter.id;
        recordTeamTouch(state.puck, winCenter);
        if (lC) lC.pickupCooldown = 0.38;
        if (rC) rC.pickupCooldown = 0.38;
        onLog(`${winCenter.name} wins the draw cleanly to ${calledMate.name} (${dotName})!`, winTeam);
      } else if (!loseCenter && winCenter) {
        // Uncontested practice faceoff (opposing team has 0 active skaters on ice)
        const openMate = winD || winF || null;
        if (!openMate) {
          assignPuckTo(winCenter, state, onLog);
          onLog(`${winCenter.name} takes the uncontested practice drop at ${dotName}!`, winTeam);
        } else {
          const target = Math.random() < 0.55 ? winD : (winF || winD);
          const ang = Math.atan2(target.y - state.puck.y, target.x - state.puck.x) + (Math.random() - 0.5) * 0.08;
          const spd = 50 + Math.random() * 10;
          state.puck.vx = Math.cos(ang) * spd;
          state.puck.vy = Math.sin(ang) * spd;
          state.puck.lastTouchTeam = winTeam;
          state.puck.passTargetId = target.id;
          state.puck.lastPasserId = winCenter.id;
          recordTeamTouch(state.puck, winCenter);
          winCenter.pickupCooldown = 0.34;
          onLog(`${winCenter.name} wins the uncontested practice draw to ${target.name} (${dotName})!`, winTeam);
        }
      } else {
        const drawRoll = Math.random();
        if (drawRoll < 0.36 && winD && winCenter) {
          const ang = Math.atan2(winD.y - state.puck.y, winD.x - state.puck.x) + (Math.random() - 0.5) * 0.16;
          const spd = 50 + Math.random() * 14;
          state.puck.vx = Math.cos(ang) * spd;
          state.puck.vy = Math.sin(ang) * spd;
          state.puck.lastTouchTeam = winTeam;
          state.puck.passTargetId = winD.id;
          state.puck.lastPasserId = winCenter.id;
          recordTeamTouch(state.puck, winCenter);
          if (lC) lC.pickupCooldown = 0.38;
          if (rC) rC.pickupCooldown = 0.38;
          onLog(`${winCenter.name} wins the draw cleanly back to ${winD.name} (${dotName})!`, winTeam);
        } else if (drawRoll < 0.72 && winF && winCenter) {
          const ang = Math.atan2(winF.y - state.puck.y, winF.x - state.puck.x) + (Math.random() - 0.5) * 0.18;
          const spd = 48 + Math.random() * 16;
          state.puck.vx = Math.cos(ang) * spd;
          state.puck.vy = Math.sin(ang) * spd;
          state.puck.lastTouchTeam = winTeam;
          state.puck.passTargetId = winF.id;
          state.puck.lastPasserId = winCenter.id;
          recordTeamTouch(state.puck, winCenter);
          if (lC) lC.pickupCooldown = 0.38;
          if (rC) rC.pickupCooldown = 0.38;
          onLog(`${winCenter.name} snaps the faceoff over to ${winF.name} on the wing!`, winTeam);
        } else if (drawRoll < 0.88 || !winCenter) {
          const sideSign = Math.random() < 0.5 ? 1 : -1;
          const ang = (sideSign * Math.PI * 0.5) + (Math.random() - 0.5) * 1.1;
          const spd = 24 + Math.random() * 20;
          state.puck.vx = Math.cos(ang) * spd;
          state.puck.vy = Math.sin(ang) * spd;
          state.puck.lastTouchTeam = null;
          state.puck.passTargetId = null;
          state.puck.assistTeam = null;
          state.puck.assistChain = [];
          if (lC) lC.pickupCooldown = 0.48;
          if (rC) rC.pickupCooldown = 0.48;
          onLog(`Tie-up on the draw at ${dotName} — loose puck scrambles free!`, null);
        } else {
          const pushAng = (attackDir === 1 ? 0 : Math.PI) + (Math.random() - 0.5) * 0.75;
          const spd = 30 + Math.random() * 14;
          state.puck.vx = Math.cos(pushAng) * spd;
          state.puck.vy = Math.sin(pushAng) * spd;
          state.puck.lastTouchTeam = winTeam;
          state.puck.passTargetId = winCenter.id;
          state.puck.lastPasserId = winCenter.id;
          recordTeamTouch(state.puck, winCenter);
          if (lC) lC.pickupCooldown = isLeftSide(winTeam) ? 0.20 : 0.52;
          if (rC) rC.pickupCooldown = !isLeftSide(winTeam) ? 0.20 : 0.52;
          onLog(`${winCenter.name} chips the faceoff forward past his man and bursts after it!`, winTeam);
        }
      }

      for (const pl of state.players) {
        pl.routeTimer = 0;
      }
    }
    return;
  }

  if (state.phase === 'goal') {
    stepShatteredPieces(state, dt);
    state.phaseTimer -= dt;
    updateRefereePosition(state, dt);

    if (!state.goalCelebration) {
      const inferredSide = state.statusTeam || (state.puck.x < 100 ? rightTeamKey : leftTeamKey);
      initGoalCelebrationState(state, inferredSide, null);
    }
    const gc = state.goalCelebration;
    if (gc) gc.elapsed = (gc.elapsed || 0) + dt;

    // 3D Physics-Based Post-Goal Puck Motion Inside the Cage (Twine Pillowing, Back-Pipe Kick, Gravity & Ice Bounce!)
    const pk = state.puck;
    pk.owner = null;
    pk.isShot = false;
    pk.isSlapshot = false;
    if (typeof pk.z !== 'number') pk.z = 0.45;
    if (typeof pk.vz !== 'number') pk.vz = 0;

    const inLeftCage = pk.x < 100;
    const goalSteps = 4;
    const subDt = dt / goalSteps;
    const yMinIn = RINK.GOAL_Y_MIN + 0.62;
    const yMaxIn = RINK.GOAL_Y_MAX - 0.62;

    for (let gs = 0; gs < goalSteps; gs++) {
      pk.vz -= 28.0 * subDt;
      pk.x += pk.vx * subDt;
      pk.y += pk.vy * subDt;
      pk.z += pk.vz * subDt;

      // Ice bounce & sliding friction vs. light air drag
      if (pk.z <= 0) {
        pk.z = 0;
        if (pk.vz < -2.0) {
          pk.vz = -pk.vz * 0.34;
          pk.vx *= 0.84;
          pk.vy *= 0.84;
        } else {
          pk.vz = 0;
        }
        const iceDrag = Math.pow(0.16, subDt);
        pk.vx *= iceDrag;
        pk.vy *= iceDrag;
      } else {
        const airDrag = Math.pow(0.76, subDt);
        pk.vx *= airDrag;
        pk.vy *= airDrag;
      }

      // Top roof mesh absorption (4.0 ft crossbar -> 3.78 ft inner roof twine)
      if (pk.z > 3.78) {
        pk.z = 3.78;
        pk.vz = -Math.abs(pk.vz) * 0.24 - 2.2;
        pk.vx *= 0.68;
        pk.vy *= 0.72;
      }

      // Left / Right side twine cushioning
      if (pk.y < yMinIn) {
        pk.y = yMinIn;
        pk.vy = Math.abs(pk.vy) * 0.26;
        pk.vx *= 0.56;
        pk.vz *= 0.55;
      } else if (pk.y > yMaxIn) {
        pk.y = yMaxIn;
        pk.vy = -Math.abs(pk.vy) * 0.26;
        pk.vx *= 0.56;
        pk.vz *= 0.55;
      }

      // Sloped back twine & center/base steel pipe rebound
      const slopeFrac = clamp(pk.z / 3.82, 0, 1);
      if (inLeftCage) {
        const backTwineX = lerp(9.88, 11.05, slopeFrac);
        if (pk.x < backTwineX) {
          pk.x = backTwineX;
          const hitCenterPipe = Math.abs(pk.y - 50) < 0.62 || pk.z < 0.24;
          if (hitCenterPipe && Math.abs(pk.vx) > 22) {
            pk.vx = Math.abs(pk.vx) * 0.34;
            pk.vy += (pk.y >= 50 ? 1 : -1) * 3.2;
            pk.vz = pk.vz * 0.42 - 2.8;
          } else {
            pk.vx = Math.abs(pk.vx) * 0.17;
            pk.vy *= 0.45;
            pk.vz = pk.vz * 0.30 - 3.6;
          }
        } else if (pk.x > RINK.GOAL_LEFT_X - 0.18) {
          pk.x = RINK.GOAL_LEFT_X - 0.18;
          pk.vx = -Math.abs(pk.vx) * 0.22;
        }
      } else {
        const backTwineX = lerp(190.12, 188.95, slopeFrac);
        if (pk.x > backTwineX) {
          pk.x = backTwineX;
          const hitCenterPipe = Math.abs(pk.y - 50) < 0.62 || pk.z < 0.24;
          if (hitCenterPipe && Math.abs(pk.vx) > 22) {
            pk.vx = -Math.abs(pk.vx) * 0.34;
            pk.vy += (pk.y >= 50 ? 1 : -1) * 3.2;
            pk.vz = pk.vz * 0.42 - 2.8;
          } else {
            pk.vx = -Math.abs(pk.vx) * 0.17;
            pk.vy *= 0.45;
            pk.vz = pk.vz * 0.30 - 3.6;
          }
        } else if (pk.x < RINK.GOAL_RIGHT_X + 0.18) {
          pk.x = RINK.GOAL_RIGHT_X + 0.18;
          pk.vx = Math.abs(pk.vx) * 0.22;
        }
      }
    }

    if (Array.isArray(pk.trail)) {
      const spd3d = Math.hypot(pk.vx, pk.vy, pk.vz);
      if (spd3d > 3.5) {
        pk.trail.push({ x: pk.x, y: pk.y, z: pk.z, speed: Math.hypot(pk.vx, pk.vy), isShot: false, isSlapshot: false });
        if (pk.trail.length > 18) pk.trail.shift();
      } else if (pk.trail.length > 0) {
        pk.trail.shift();
      }
    }

    // Animate Scorer Celebration Glide + Teammate Group Huddle + Beaten Goalie Crease Reaction!
    const scorerPl = gc && gc.scorerId ? state.players.find(p => p.id === gc.scorerId) : null;
    const skaterGlide = Math.pow(0.24, dt);
    for (const pl of state.players) {
      if (isPlayerUnavailable(pl)) continue;
      if (pl.isGoalie) {
        pl.facing = isLeftSide(pl.team) ? 0 : Math.PI;
        pl.postHugMode = null;
        if (pl.concededReaction === 'shake_it_off') {
          // Composed goalie shakes off the goal and glides cleanly out to the top of the blue paint!
          const resetX = isLeftSide(pl.team) ? (RINK.GOAL_LEFT_X + 5.8) : (RINK.GOAL_RIGHT_X - 5.8);
          pl.vx = (resetX - pl.x) * 2.2;
          pl.vy = (50 - pl.y) * 2.2;
        } else {
          pl.vx *= skaterGlide;
          pl.vy *= skaterGlide;
        }
      } else if (pl.celebRole === 'scorer' && gc) {
        const dx = gc.celebX - pl.x;
        const dy = gc.celebY - pl.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 2.0) {
          const spd = Math.min(18.5, dist * 2.4);
          pl.vx = lerp(pl.vx, (dx / dist) * spd, clamp(dt * 4.5, 0, 1));
          pl.vy = lerp(pl.vy, (dy / dist) * spd, clamp(dt * 4.5, 0, 1));
          pl.facing = Math.atan2(pl.vy, pl.vx);
        } else {
          pl.vx *= skaterGlide;
          pl.vy *= skaterGlide;
          // Face toward camera / converging teammates so celebration pose reads clearly!
          const faceFront = Math.PI * 0.5;
          let diff = faceFront - pl.facing;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          pl.facing += diff * clamp(dt * 6.0, 0, 1);
        }
      } else if (pl.celebRole === 'teammate' && scorerPl) {
        const slotIdx = pl.celebSlotIdx || 0;
        const centerDir = scorerPl.x < 100 ? 1 : -1;
        const ang = (centerDir > 0 ? 0 : Math.PI) + (slotIdx === 0 ? -0.58 : 0.58);
        const hugX = clamp(scorerPl.x + Math.cos(ang) * 4.8, 22, 178);
        const hugY = clamp(scorerPl.y + Math.sin(ang) * 4.8, 16, 84);
        const dx = hugX - pl.x;
        const dy = hugY - pl.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 1.4) {
          const spd = Math.min(32.5, 8.5 + dist * 2.8);
          pl.vx = lerp(pl.vx, (dx / dist) * spd, clamp(dt * 6.2, 0, 1));
          pl.vy = lerp(pl.vy, (dy / dist) * spd, clamp(dt * 6.2, 0, 1));
        } else {
          pl.vx *= 0.75;
          pl.vy *= 0.75;
        }
        const toScorer = Math.atan2(scorerPl.y - pl.y, scorerPl.x - pl.x);
        let diff = toScorer - pl.facing;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        pl.facing += diff * clamp(dt * 7.5, 0, 1);
      } else if (pl.celebRole === 'opponent_dejected') {
        // Drift slowly back toward neutral zone out of the celebration huddle's way
        const retreatX = isLeftSide(pl.team) ? 78 : 122;
        const dx = retreatX - pl.x;
        const dy = (pl.role === 'F' ? 32 : 66) - pl.y;
        const dist = Math.max(1, Math.hypot(dx, dy));
        pl.vx = lerp(pl.vx, (dx / dist) * Math.min(9.5, dist), clamp(dt * 2.5, 0, 1));
        pl.vy = lerp(pl.vy, (dy / dist) * Math.min(9.5, dist), clamp(dt * 2.5, 0, 1));
        if (Math.hypot(pl.vx, pl.vy) > 1.2) {
          pl.facing = Math.atan2(pl.vy, pl.vx);
        }
      } else {
        pl.vx *= skaterGlide;
        pl.vy *= skaterGlide;
      }

      pl.x += pl.vx * dt;
      pl.y += pl.vy * dt;
      constrainCircleToRink(pl, 0.2);
      collideSkaterWithGoalExterior(pl);
    }
    if (state.phaseTimer <= 0) {
      clearGoalCelebrationState(state);
      if (state.pendingFinalAfterGoal) {
        state.pendingFinalAfterGoal = false;
        if (state.bigBenPendingStoppage) {
          resolveBigBenStoppageCleanup(state, onLog);
        }
        if (state.ringDudes) {
          resolveRingDudesStoppageCleanup(state, onLog, { forceAll: true });
        }
        for (const pl of state.players) {
          if (isPlayerShatteredOnIce(pl)) activateEmergencyVillagerSub(state, pl, onLog);
        }
        if (onGoalCelebrationEnd) {
          onGoalCelebrationEnd();
        } else {
          state.phase = 'final';
        }
      } else {
        if (resolveShatteredBeforeResume()) {
          state.phaseTimer = 0.25;
          return;
        }
        setupFaceoff(FACEOFF_DOTS.center);
        applyPenaltyFaceoffOverrides(state);
      }
    }
    return;
  }

  stepShatteredPieces(state, dt);
  stepBigBenEvent(state, dt, onLog);
  stepRingDudesEvent(state, dt, onLog);

  // A clean shatter hit never blows play dead on a timer or possession change — play continues
  // uninterrupted until a genuine stoppage of play (goal, goalie freeze/penalty whistle, or period horn).
  for (const p of state.players) {
    if (isPlayerShatteredOnIce(p)) {
      p.shatteredOnIceTimer = (p.shatteredOnIceTimer || 0) + dt;
    }
  }

  const clockRate = state.clockRate || 1;
  const periodDurationSec = Number(state.gameRules && state.gameRules.periodDurationSec) || 1200;
  // On 20:00 broadcast clocks (`periodDurationSec >= 900`), tick penalties 1:1 with `clockRate` so a 7:00 minor lasts an exact 7:00 (35% of a period).
  // On shorter real-clock sandbox periods (`periodDurationSec < 900`), scale proportionally so 7:00 still equals 35% of a period.
  const effPenaltyRate = periodDurationSec >= 900
    ? clockRate
    : clockRate * (1200 / Math.max(180, periodDurationSec));
  for (const p of state.players) {
    if ((p.dazedTimer || 0) > 0) {
      if (p.bigBenAffected) {
        // Keep dazedTimer pinned while play continues before the stoppage so the full couple-minute daze lasts AFTER stoppage!
        p.dazedTimer = BIG_BEN_DAZED_GAME_CLOCK_SECONDS;
      } else {
        p.dazedTimer = Math.max(0, p.dazedTimer - dt * effPenaltyRate);
        if (p.dazedTimer <= 0) {
          p.dazedBy = null;
          onLog(`${p.name} shakes off the daze from Big Ben's glass crash and is back to 100%!`, p.team);
        }
      }
    }
    if ((p.rattledTimer || 0) > 0) {
      p.rattledTimer = Math.max(0, p.rattledTimer - dt * effPenaltyRate);
      if (p.rattledTimer <= 0) {
        p.rattledBy = null;
        p.rattledOffenderId = null;
        onLog(`${p.name} shakes off the cobwebs from that cheap shot and is back to 100%!`, p.team);
      }
    }
    if (p.isEmergencyVillager && (p.healingClock || 0) > 0) {
      p.healingClock = Math.max(0, p.healingClock - dt * effPenaltyRate);
      if (p.healingClock <= 0) {
        p.readyForBenchSwap = true;
        if (!p._benchCallLogged) {
          p._benchCallLogged = true;
          if (onLog) {
            onLog(
              `🏥 ${p.replacedPlayerName || 'Starter'} is healed and waiting at the bench — emergency sub ${p.name} heads for a line change!`,
              p.team
            );
          }
        }
      }
    }
    if (
      p.isEmergencyVillager &&
      (p.readyForBenchSwap || (p.healingClock || 0) <= 0) &&
      !isPlayerPenalized(p) &&
      !(p.knockdownTimer > 0) &&
      (!state.puck || state.puck.owner !== p)
    ) {
      const benchX = isLeftSide(p.team) ? 78.0 : 122.0;
      if (p.y <= 9.5 && Math.abs(p.x - benchX) <= 18.5) {
        restoreHealedPlayerFromSub(state, p, onLog);
      }
    }
    if ((p.healedBoostClock || 0) > 0) {
      p.healedBoostClock = Math.max(0, p.healedBoostClock - dt * effPenaltyRate);
      if (p.healedBoostClock <= 0) {
        const destLabel = p.healedDestinationName || "Elrond's House of Healing";
        p.healedBuffLabel = null;
        p.healedDestinationName = null;
        p.aiTag = 'BACK TO 100%';
        p.aiDetail = '150% healing surge expired — back to normal 100% skill';
        onLog(`The extra surge from ${destLabel} settles — ${p.name} returns from 150% to normal 100% skill.`, p.team);
      }
    }
    if (isPlayerPenalized(p)) {
      p.penaltyClock = Math.max(0, p.penaltyClock - dt * effPenaltyRate);
      if (p.penaltyClock <= 0) {
        const wasBox = p.penaltyState === 'box';
        const endedMajor = Boolean(p.penaltyIsMajor);
        p.penaltyState = null;
        p.penaltyIsMajor = false;
        p.penaltyCall = null;
        p.pickupCooldown = 0.35;
        if (endedMajor) {
          for (const other of state.players) {
            if (other.rattledOffenderId === p.id && (other.rattledTimer || 0) > 0) {
              other.rattledTimer = 0;
              other.rattledBy = null;
              other.rattledOffenderId = null;
            }
          }
        }
        if (wasBox) {
          p.x = isLeftSide(p.team) ? 94.0 : 106.0;
          p.y = 6.2;
          p.targetX = p.x;
          p.targetY = 18.0;
          p.thinkTimer = 0;
          p.vx = 0;
          p.vy = 16;
          p.aiTag = 'BACK ON ICE!';
          p.aiDetail = 'Stepping out of penalty box at full strength!';
          onLog(`${p.name} bursts out of the penalty box — teams back to full strength!`, p.team);
        } else {
          p.aiTag = 'UNFROZEN!';
          p.aiDetail = 'Wizard lightning spell wore off!';
          onLog(`The lightning spell fades — ${p.name} can move again, back to full strength!`, p.team);
        }
        if (p.isEmergencyVillager && (p.healingClock || 0) <= 0) {
          p.readyForBenchSwap = true;
          if (wasBox) {
            // Penalty box door sits right beside the team benches along the top boards — swap cleanly right there!
            restoreHealedPlayerFromSub(state, p, onLog);
          }
        }
      }
    }
  }

  // If the offending team's goalie just made a save during a delayed penalty, let the save animation
  // complete (~0.56s) and THEN blow the whistle to enforce the penalty!
  if (state.delayedPenalty && typeof state.delayedPenalty.pendingSaveWhistleTimer === 'number') {
    state.delayedPenalty.pendingSaveWhistleTimer -= dt;
    if (state.delayedPenalty.pendingSaveWhistleTimer <= 0) {
      enforceDelayedPenaltyStoppage(state, onLog);
      return;
    }
  }

  if (state.gameRules && state.gameRules.freePracticeClock) {
    state.practiceElapsed = (state.practiceElapsed || 0) + dt;
  } else {
    state.clock = Math.max(0, state.clock - dt * clockRate);
  }
  if (!(state.gameRules && state.gameRules.freePracticeClock) && state.clock <= 0) {
    // Enforce any pending delayed penalty at the period horn before intermission!
    if (state.delayedPenalty) {
      const dp = state.delayedPenalty;
      state.delayedPenalty = null;
      if (state.referee) state.referee.armRaised = false;
      const offender = state.players.find(p => p.id === dp.playerId);
      if (offender) {
        offender.penaltyState = 'box';
        offender.penaltyClock = PENALTY_GAME_CLOCK_SECONDS;
        offender.penaltyTotalClock = PENALTY_GAME_CLOCK_SECONDS;
        offender.penaltyCall = dp.callName;
        const gs = ensurePlayerGameStats(offender);
        gs.pim += 7;
        gs.penalties += 1;
        if (!state.stats.pim) state.stats.pim = { left: 0, right: 0 };
        if (typeof state.stats.pim[offender.team] === 'number') {
          state.stats.pim[offender.team] += 7;
        }
        onLog(`🟨 PENALTY! ${offender.name} will start next period in the box — 7:00 for ${dp.callName}!`, offender.team, true);
      }
    }
    if (resolveShatteredBeforeResume()) {
      state.clock = 0.05;
      return;
    }
    if (onPeriodEnd) {
      onPeriodEnd();
    } else {
      state.clock = 300;
      onLog('New 5:00 3-on-3 period begins!', null, true);
      setupFaceoff(FACEOFF_DOTS.center);
      applyPenaltyFaceoffOverrides(state);
    }
    return;
  }

  updateRefereePosition(state, dt);

  for (const p of state.players) {
    if (p.practiceInactive) continue;
    if (p.pickupCooldown > 0) p.pickupCooldown = Math.max(0, p.pickupCooldown - dt);
    if (p.checkCooldown > 0) p.checkCooldown = Math.max(0, p.checkCooldown - dt);
    if (p.hitCooldown > 0) p.hitCooldown = Math.max(0, p.hitCooldown - dt);
    if (p.trafficCheckCooldown > 0) p.trafficCheckCooldown = Math.max(0, p.trafficCheckCooldown - dt);
    if (p.hitAnimTimer > 0) p.hitAnimTimer = Math.max(0, p.hitAnimTimer - dt);
    if (p.checkIntentTimer > 0) p.checkIntentTimer = Math.max(0, p.checkIntentTimer - dt);
    if (p.checkOffBalanceTimer > 0) p.checkOffBalanceTimer = Math.max(0, p.checkOffBalanceTimer - dt);
    if (p.stumbleTimer > 0) p.stumbleTimer = Math.max(0, p.stumbleTimer - dt);
    if (p.checkLungeTimer > 0) {
      p.checkLungeTimer = Math.max(0, p.checkLungeTimer - dt);
      if (p.checkLungeTimer <= 0) {
        if (!p.checkLanded) {
          // Whiffed body-check lunge: slows the checker down and puts them off-balance!
          p.vx *= 0.60;
          p.vy *= 0.60;
          p.checkOffBalanceTimer = Math.max(p.checkOffBalanceTimer || 0, 0.50);
          p.hitCooldown = Math.max(p.hitCooldown || 0, 1.05);
        }
        p.checkTargetId = null;
      }
    }
    if (p.slapFollowTimer > 0) p.slapFollowTimer = Math.max(0, p.slapFollowTimer - dt);
    if (p.saveTimer > 0) {
      p.saveTimer = Math.max(0, p.saveTimer - dt);
      if (p.saveTimer <= 0) p.saveType = null;
    }
    if (p.knockdownTimer > 0) {
      p.knockdownTimer = Math.max(0, p.knockdownTimer - dt);
      if (p.knockedOutByBigBen) {
        p.knockedOutX = p.x;
        p.knockedOutY = p.y;
      }
      if (p.knockdownTimer <= 0) {
        p.aiTag = 'RECOVER';
        p.aiDetail = 'Back up on skates';
      }
    }
    if (p.justReceivedTimer > 0) p.justReceivedTimer = Math.max(0, p.justReceivedTimer - dt);
    if (p.lastFromTimer > 0) p.lastFromTimer = Math.max(0, p.lastFromTimer - dt);
    if (state.puck.owner === p) {
      p.holdTimer += dt;
      p.recentPuckTimer = 1.45;
    } else {
      p.holdTimer = 0;
      p.slapWindupTimer = 0;
      if (p.recentPuckTimer > 0) p.recentPuckTimer = Math.max(0, p.recentPuckTimer - dt);
      if ((p.backcheckPressure || 0) > 0) {
        p.backcheckPressure = Math.max(0, p.backcheckPressure - dt * 4.5);
      }
      if ((p._frontGapDrag || 0) > 0) {
        p._frontGapDrag = Math.max(0, p._frontGapDrag - dt * 5.0);
      }
    }
    const preBs = evaluateDefenderBackskate(p, state);
    p.isBackskating = Boolean(preBs.active && !((p.checkLungeTimer || 0) > 0));
    if (preBs.active) {
      p._backskateGraceTimer = 0.42;
    } else if ((p._backskateGraceTimer || 0) > 0) {
      p._backskateGraceTimer = Math.max(0, p._backskateGraceTimer - dt);
    }
  }

  if (typeof callbacks.onHumanPreStep === 'function') {
    callbacks.onHumanPreStep(state, dt);
  }
  updateAIDecisions(state, dt, onLog, triggerGoalieWhistle);
  if (state.phase === 'whistle') return;
  if (typeof callbacks.onHumanControl === 'function') {
    callbacks.onHumanControl(state, dt, onLog);
    if (state.phase !== 'play') return;
  }

  for (const p of state.players) {
    if (p.practiceInactive) {
      p.isBackskating = false;
      p.x = isLeftSide(p.team) ? 75.0 : 125.0;
      p.y = -22.0;
      p.vx = 0;
      p.vy = 0;
      continue;
    }
    if (isPlayerShatteredOnIce(p)) {
      p.isBackskating = false;
      p.vx = 0;
      p.vy = 0;
      continue;
    }
    // Keep Penalty Box & Wizard-Lightning skaters locked to their designated penalty coordinates!
    if (p.penaltyState === 'box' && p.penaltyClock > 0) {
      p.isBackskating = false;
      p.x = isLeftSide(p.team) ? 94.0 : 106.0;
      p.y = -3.8;
      p.vx = 0;
      p.vy = 0;
      p.facing = Math.PI * 0.5;
      continue;
    }
    if (p.penaltyState === 'lightning' && p.penaltyClock > 0) {
      p.isBackskating = false;
      p.x = p.freezeX ?? p.x;
      p.y = p.freezeY ?? p.y;
      p.vx = 0;
      p.vy = 0;
      continue;
    }

    if (p.knockdownTimer > 0) {
      p.isBackskating = false;
      const slideDrag = Math.pow(0.18, dt);
      p.vx *= slideDrag;
      p.vy *= slideDrag;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      constrainCircleToRink(p, 0.35);
      collideSkaterWithGoalExterior(p);
      continue;
    }

    let navX = p.targetX;
    let navY = p.targetY;

    // 4-Zone Topological Goal-Cage & Behind-the-Net Navigator (with Deadband Hysteresis):
    // Allows effortless behind-the-net post-to-post gliding AND crisp wraparound exits without snapping or oscillating!
    if (!p.isGoalie && Math.hypot(navX - p.x, navY - p.y) > 1.0) {
      const nearLeftCageZone = Math.min(p.x, navX) < 18.0;
      const nearRightCageZone = Math.max(p.x, navX) > 182.0;
      if (!nearLeftCageZone && !nearRightCageZone) {
        p._cageTopSide = undefined;
        p._cageClearedPost = false;
      }

      const pickStableTop = (preferNav) => {
        const primaryY = preferNav ? navY : p.y;
        const secondaryY = preferNav ? p.y : navY;
        if (Math.abs(primaryY - 50) > 3.6) {
          p._cageTopSide = primaryY < 50;
        } else if (Math.abs(secondaryY - 50) > 3.6) {
          p._cageTopSide = secondaryY < 50;
        } else if (typeof p._cageTopSide !== 'boolean') {
          p._cageTopSide = p.y <= 50;
        }
        return p._cageTopSide;
      };

      const checkPostClearHyst = (goTop) => {
        if (p._cageClearedPost) {
          if (goTop ? p.y > 40.2 : p.y < 59.8) p._cageClearedPost = false;
        } else {
          if (goTop ? p.y <= 38.2 : p.y >= 61.8) p._cageClearedPost = true;
        }
        return Boolean(p._cageClearedPost);
      };

      // --- LEFT CAGE ([9.45, 14.22] x [42.85, 57.15], behind lane x ≈ 4.8) ---
      if (nearLeftCageZone) {
        if (p.x < 9.2 && navX < 9.2) {
          // Zone 1: Pure behind-the-net traversal — glide straight across y = 50 in the clear lane!
          navX = clamp(navX, 4.4, 5.4);
        } else if (p.x < 9.6 && navX >= 9.6) {
          // Zone 2: Exiting from behind the net to the front — round whichever post leads to navY (locked with hysteresis)!
          const exitTop = pickStableTop(true);
          const clearExitY = exitTop ? 36.6 : 63.4;
          const clearedPost = checkPostClearHyst(exitTop);
          if (!clearedPost) {
            navX = 4.8;
            navY = clearExitY;
          } else if (p.x < 15.8 && pointToSegmentDist(11.8, 50, p.x, p.y, navX, navY) < 9.2) {
            navX = 17.8;
            navY = clearExitY;
          }
        } else if (p.x >= 9.6 && navX < 9.6 && p.x < 28.0) {
          // Zone 3: Entering behind the net from the front — swing cleanly outside the nearer goalpost!
          const entryTop = pickStableTop(false);
          const clearEntryY = entryTop ? 36.6 : 63.4;
          const clearedPost = checkPostClearHyst(entryTop);
          if (!clearedPost) {
            navX = Math.max(p.x, 16.8);
            navY = clearEntryY;
          } else {
            navX = 4.8;
            navY = entryTop ? Math.min(navY, 38.0) : Math.max(navY, 62.0);
          }
        } else if (
          p.x >= 9.6 &&
          navX >= 9.6 &&
          Math.max(p.x, navX) > 7.5 &&
          pointToSegmentDist(11.8, 50, p.x, p.y, navX, navY) < 9.4
        ) {
          // Zone 4: Front-to-front cross-ice path clipping cage — clear front crease!
          const goTop = pickStableTop(false);
          navX = 18.0;
          navY = goTop ? 36.6 : 63.4;
        }
      }

      // --- RIGHT CAGE ([185.78, 190.55] x [42.85, 57.15], behind lane x ≈ 195.2) ---
      if (nearRightCageZone) {
        if (p.x > 190.8 && navX > 190.8) {
          navX = clamp(navX, 194.6, 195.6);
        } else if (p.x > 190.4 && navX <= 190.4) {
          const exitTop = pickStableTop(true);
          const clearExitY = exitTop ? 36.6 : 63.4;
          const clearedPost = checkPostClearHyst(exitTop);
          if (!clearedPost) {
            navX = 195.2;
            navY = clearExitY;
          } else if (p.x > 184.2 && pointToSegmentDist(188.2, 50, p.x, p.y, navX, navY) < 9.2) {
            navX = 182.2;
            navY = clearExitY;
          }
        } else if (p.x <= 190.4 && navX > 190.4 && p.x > 172.0) {
          const entryTop = pickStableTop(false);
          const clearEntryY = entryTop ? 36.6 : 63.4;
          const clearedPost = checkPostClearHyst(entryTop);
          if (!clearedPost) {
            navX = Math.min(p.x, 183.2);
            navY = clearEntryY;
          } else {
            navX = 195.2;
            navY = entryTop ? Math.min(navY, 38.0) : Math.max(navY, 62.0);
          }
        } else if (
          p.x <= 190.4 &&
          navX <= 190.4 &&
          Math.min(p.x, navX) < 192.5 &&
          pointToSegmentDist(188.2, 50, p.x, p.y, navX, navY) < 9.4
        ) {
          const goTop = pickStableTop(false);
          navX = 182.0;
          navY = goTop ? 36.6 : 63.4;
        }
      }
    }

    const dx = navX - p.x;
    const dy = navY - p.y;
    const dist = Math.hypot(dx, dy);

    if (p.isGoalie) {
      const puckDist = Math.hypot(state.puck.x - p.x, state.puck.y - p.y);
      const shotIncoming = state.puck.isShot && state.puck.shotTeam !== p.team && puckDist < 72;
      const inDesperation = p.saveTimer > 0.48 && (p.saveType === 'sprawl' || p.saveType === 'stack' || p.saveType === 'windmill');
      const usePhysicsShots = state.shotModel !== 'classic';

      if (usePhysicsShots && shotIncoming && Math.abs(state.puck.vx) > 12) {
        const refSkill = (p.skills && p.skills.reflexes) || p.ratings.reflexes || 84;
        const posSkill = (p.skills && p.skills.positioning) || p.ratings.positioning || 84;
        const athSkill = (p.skills && p.skills.athleticism) || p.ratings.reflexes || 84;
        const refNorm = clamp(0.30 + (refSkill - 70) / 40, 0.24, 0.94);
        const posNorm = clamp(0.30 + (posSkill - 70) / 40, 0.24, 0.94);
        const athNorm = clamp(0.30 + (athSkill - 70) / 40, 0.24, 0.94);

        // Goalie gear size balance: full league-standard pads/glove/blocker keep all frames competitive & consistent
        const bodyW = clamp((p.build && p.build.widthScale) || 1.0, 0.97, 1.15);
        const bodyH = clamp(((p.build && p.build.heightFt) || 6.0) / 6.0, 0.96, 1.06);
        const sizeMetric = bodyW * 0.55 + bodyH * 0.45;
        const sizeInertia = Math.pow(sizeMetric, 0.10);
        const shooterEdge = clamp((state.puck.shooterSkillNorm || 0.5) - (refNorm * 0.60 + posNorm * 0.40), -0.30, 0.75);
        const isBreakaway = Boolean(state.puck.isBreakawayShot);
        const isHighDangerRelease = Boolean(isBreakaway || state.puck.shotIsOneTimer || state.puck.shotIsWrap);
        const originDist = state.puck.shotOriginDist || 28;
        const closeRangeScale = isBreakaway ? clamp((originDist - 6.0) / 16.0, 0.52, 1.0) : 1.0;
        const crossStress = clamp(state.puck.crossAngleRate || 0, 0, 1.4);
        const reactionDelay =
          (lerp(0.068, 0.030, refNorm * 0.72 + posNorm * 0.28) +
            (state.puck.shotScreen || 0) * 0.044 +
            (state.puck.dekeQuality || 0) * (isBreakaway ? 0.046 : 0.058) +
            crossStress * 0.026 +
            (isHighDangerRelease ? Math.max(0, shooterEdge) * (isBreakaway ? 0.018 : 0.026) : 0)) *
          sizeInertia *
          closeRangeScale;

        const flightAge = state.puck.shotFlightAge || 0;
        if (flightAge < reactionDelay) {
          // Pre-reaction: goalie squares up smoothly on their pre-shot angle & begins reading stick-blade release cues
          const preMax = (26.0 + 8.5 * posNorm) / sizeInertia;
          const releaseCueDy = clamp(state.puck.y - p.y, -2.2, 2.2) * (0.16 + 0.12 * posNorm);
          const preDy = dy * 0.70 + releaseCueDy;
          const preDist = Math.hypot(dx, preDy);
          const wantSpd = Math.min(preMax, preDist * 10.0);
          p.vx = lerp(p.vx, preDist > 0.05 ? (dx / preDist) * wantSpd : 0, clamp(dt * 12.5, 0, 1));
          p.vy = lerp(p.vy, preDist > 0.05 ? (preDy / preDist) * wantSpd : 0, clamp(dt * 12.5, 0, 1));
        } else {
          // Post-reaction: torso pushes toward predicted intercept Y while fast glove/pad extension covers the corners!
          const dtPlane = Math.max(0, (p.x - state.puck.x) / state.puck.vx);
          if (state.puck.goalieReadOffset === null || state.puck.goalieReadOffset === undefined) {
            const readErrMax =
              lerp(0.64, 0.24, posNorm * 0.56 + refNorm * 0.44) *
                (0.76 +
                  (state.puck.shotScreen || 0) * 1.15 +
                  (state.puck.dekeQuality || 0) * 1.05 +
                  crossStress * 0.58 +
                  (state.puck.shotIsOneTimer ? 0.42 : 0)) +
              (isBreakaway ? 0.08 + (state.puck.dekeQuality || 0) * 0.30 + Math.max(0, shooterEdge) * 0.32 : 0);
            state.puck.goalieReadOffset = (Math.random() - 0.5) * 2 * readErrMax;
          }
          const predY = clamp(
            state.puck.y + state.puck.vy * Math.min(dtPlane, 0.50) + (state.puck.goalieReadOffset || 0),
            RINK.GOAL_Y_MIN + 0.96,
            RINK.GOAL_Y_MAX - 0.96
          );
          const trackDy = predY - p.y;
          const trackBlend = athNorm * 0.50 + refNorm * 0.30 + posNorm * 0.20;
          const pushSpeed = (lerp(24.5, 35.5, trackBlend) / sizeInertia) * (inDesperation ? 0.45 : 1.0);
          const wantVy = clamp(trackDy * 16.5, -pushSpeed, pushSpeed);
          const wantVx = clamp(dx * 9.2, -18.5, 18.5);
          p.vx = lerp(p.vx, wantVx, clamp(dt * 17.0, 0, 1));
          p.vy = lerp(p.vy, wantVy, clamp(dt * (17.5 + trackBlend * 4.5) / sizeInertia, 0, 1));
        }
      } else {
        const inButterfly = (p.saveTimer > 0.35 && (p.saveType === 'butterfly' || p.saveType === 'chest')) || shotIncoming;
        const stanceSpeedMult = inDesperation ? 0.36 : (inButterfly ? 0.72 : 1.0);
        const stanceAccelMult = inDesperation ? 0.48 : (inButterfly ? 0.80 : 1.0);

        const athSkill = (p.skills && p.skills.athleticism) || p.ratings.reflexes || 80;
        const posSkill = (p.skills && p.skills.positioning) || p.ratings.positioning || 80;
        const athAbility = clamp(0.76 + ((athSkill * 0.65 + posSkill * 0.35) - 70) / 115, 0.74, 1.0);
        const maxGSpeed = 46.5 * athAbility * stanceSpeedMult;
        const wantSpeed = Math.min(maxGSpeed, dist * 12.8);
        const dvx = dist > 0.05 ? (dx / dist) * wantSpeed : 0;
        const dvy = dist > 0.05 ? (dy / dist) * wantSpeed : 0;
        p.vx = lerp(p.vx, dvx, clamp(dt * 17.4 * stanceAccelMult, 0, 1));
        p.vy = lerp(p.vy, dvy, clamp(dt * 17.4 * stanceAccelMult, 0, 1));
      }
    } else {
      const bs = evaluateDefenderBackskate(p, state);
      const inCheckLunge = (p.checkLungeTimer || 0) > 0;
      p.isBackskating = Boolean(bs.active && !inCheckLunge);
      if (bs.active) {
        p._backskateGraceTimer = 0.42;
      }
      if ((p.punchTurnTimer || 0) > 0) {
        p.punchTurnTimer = Math.max(0, p.punchTurnTimer - dt);
      }

      const windupGlide = p.slapWindupTimer > 0 ? 0.78 : (state.puck.owner === p ? 0.96 : 1.0);
      const spdSkill = getEffectiveSkill(p, 'speed', p.ratings.skating || 84);
      const pckSkill = getEffectiveSkill(p, 'puckControl', p.ratings.passing || 84);
      const spdNorm = spdSkill <= 99
        ? clamp((spdSkill - 60) / 39, -0.65, 1.0)
        : 1.0 + clamp((spdSkill - 99) / 51, 0, 0.68);
      const edgeSkillNorm = clamp(((spdSkill * 0.52 + pckSkill * 0.48) - 64) / 34, 0, 1.25);
      const rattledDrag = (p.rattledTimer || 0) > 0 ? 0.89 : 1.0;
      const dazedDrag = (p.dazedTimer || 0) > 0 ? 0.86 : 1.0;
      const dazedTurnMult = (p.dazedTimer || 0) > 0 ? 0.82 : 1.0;
      const bp = state.puck.owner === p ? clamp(p.backcheckPressure || 0, 0, 1) : 0;
      const fg = state.puck.owner === p ? clamp(p._frontGapDrag || 0, 0, 1) : 0;
      const backcheckSpeedMult = (1.0 - bp * 0.14) * (1.0 - fg * 0.10);
      const backcheckAccelMult = (1.0 - bp * 0.10) * (1.0 - fg * 0.12);
      const offBalFrac = (p.checkOffBalanceTimer || 0) > 0 ? clamp(p.checkOffBalanceTimer / 0.52, 0.25, 1.0) : 0;
      const stumbleFrac = (p.stumbleTimer || 0) > 0 ? clamp(p.stumbleTimer / (p.stumbleTotal || 0.65), 0.25, 1.0) : 0;
      const balanceSpeedMult = (1.0 - offBalFrac * 0.28) * (1.0 - stumbleFrac * 0.42);
      const balanceAccelMult = (1.0 - offBalFrac * 0.42) * (1.0 - stumbleFrac * 0.52);
      const balanceTurnMult = (1.0 - offBalFrac * 0.35) * (1.0 - stumbleFrac * 0.45) * dazedTurnMult;
      const humanSpd = p.humanCtrl ? (p.humanSpeedMult || 1.0) : 1.0;
      const humanAcc = p.humanCtrl ? (p.humanAccelMult || 1.0) : 1.0;
      const backskateSpeedMult = p.isBackskating ? 0.88 : 1.0;
      const backskateAccelMult = p.isBackskating ? 1.05 : 1.0;
      // Dialed 8% slower than v66 (×0.92 -> ~+5.8% above classic pace) with crisp skate-edge bite!
      const maxSpeed = lerp(35.55, 43.17, spdNorm) * windupGlide * rattledDrag * dazedDrag * backcheckSpeedMult * balanceSpeedMult * humanSpd * backskateSpeedMult;
      const baseAccel = lerp(6.8, 8.7, spdNorm) * (p.style === 'elusive' ? 1.14 : 1.0) * rattledDrag * dazedDrag * backcheckAccelMult * balanceAccelMult * humanAcc * backskateAccelMult;
      const arriveFactor = dist < 4.2 ? clamp(dist / 4.2, 0.22, 1) : 1;
      const desiredVx = dist > 0.1 ? (dx / dist) * maxSpeed * arriveFactor : 0;
      const desiredVy = dist > 0.1 ? (dy / dist) * maxSpeed * arriveFactor : 0;

      // Fast Punch-Turn / Mohawk Edge-Carving when cutting 52°–155° at speed:
      // Skilled skaters dig their inside/outside edges to redirect existing velocity smoothly rather than drifting like tabletop pieces!
      const curSpd = Math.hypot(p.vx, p.vy);
      const desSpd = Math.hypot(desiredVx, desiredVy);
      const velCos = (curSpd > 2.5 && desSpd > 2.5) ? (p.vx * desiredVx + p.vy * desiredVy) / (curSpd * desSpd) : 1.0;
      const isSharpTurn = curSpd > 2.5 && desSpd > 2.5 && velCos < 0.35;
      const isPunchCarve = !p.isBackskating && curSpd > 12.8 && desSpd > 11.0 && velCos < 0.58 && velCos > -0.82;
      if (isPunchCarve) {
        const crossTurn = (p.vx * desiredVy - p.vy * desiredVx) >= 0 ? 1 : -1;
        p.punchTurnDir = crossTurn;
        p.punchTurnTimer = Math.max(p.punchTurnTimer || 0, 0.24);
        // True angular skate-edge velocity carving: centripetal blade force rotates velocity vector along an arc without chord-lerp speed loss!
        const curAng = Math.atan2(p.vy, p.vx);
        const desAng = Math.atan2(desiredVy, desiredVx);
        let angDelta = desAng - curAng;
        while (angDelta > Math.PI) angDelta -= Math.PI * 2;
        while (angDelta < -Math.PI) angDelta += Math.PI * 2;
        const maxCarveStep = lerp(4.2, 7.6, clamp(edgeSkillNorm, 0, 1)) * balanceTurnMult * dt;
        const nextAng = curAng + clamp(angDelta, -maxCarveStep, maxCarveStep);
        const keepSpd = Math.min(maxSpeed, curSpd * Math.pow(lerp(0.76, 0.92, clamp(edgeSkillNorm, 0, 1)), dt));
        p.vx = Math.cos(nextAng) * keepSpd;
        p.vy = Math.sin(nextAng) * keepSpd;
      }
      const accel = isPunchCarve
        ? baseAccel * 0.65
        : (isSharpTurn ? baseAccel * lerp(2.05, 2.55, clamp(edgeSkillNorm, 0, 1)) : baseAccel);

      p.vx = lerp(p.vx, desiredVx, clamp(dt * accel, 0, 1));
      p.vy = lerp(p.vy, desiredVy, clamp(dt * accel, 0, 1));

      if (p.slapWindupTimer <= 0 && !inCheckLunge) {
        if (p.isBackskating) {
          // Keep chest & stick square up-ice toward the attacking opponent / puck while C-cutting backward!
          const focusX = bs.refOpp ? (bs.refOpp.x * 0.78 + state.puck.x * 0.22) : state.puck.x;
          const focusY = bs.refOpp ? (bs.refOpp.y * 0.78 + state.puck.y * 0.22) : state.puck.y;
          const upIceAngle = isLeftSide(p.team) ? 0 : Math.PI;
          let wantFacing = Math.atan2(focusY - p.y, focusX - p.x);
          let coneDiff = wantFacing - upIceAngle;
          while (coneDiff > Math.PI) coneDiff -= Math.PI * 2;
          while (coneDiff < -Math.PI) coneDiff += Math.PI * 2;
          const maxCone = Math.PI * 0.48;
          if (Math.abs(coneDiff) > maxCone) {
            wantFacing = upIceAngle + Math.sign(coneDiff) * maxCone;
          }
          let diff = wantFacing - p.facing;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          p.facing += diff * clamp(dt * 15.5 * balanceTurnMult, 0, 1);
        } else if (Math.hypot(p.vx, p.vy) > 2.0) {
          const velAngle = Math.atan2(p.vy, p.vx);
          let diff = velAngle - p.facing;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          const turnSnap = (p.punchTurnTimer || 0) > 0 ? 19.5 : 15.0;
          p.facing += diff * clamp(dt * turnSnap * balanceTurnMult, 0, 1);
        }
      }

      // Anti-stall failsafe near goal cages
      const nearEitherCage =
        (p.x > 6.5 && p.x < 17.0 && Math.abs(p.y - 50) < 12.0) ||
        (p.x > 183.0 && p.x < 193.5 && Math.abs(p.y - 50) < 12.0);
      if (nearEitherCage && dist > 3.5 && Math.hypot(p.vx, p.vy) < 5.0) {
        p.netStuckTimer = (p.netStuckTimer || 0) + dt;
        if (p.netStuckTimer > 0.18) {
          const cageX = p.x < 100 ? 11.8 : 188.2;
          const pushY = navY < 50 ? -1 : 1;
          p.vy += pushY * 20;
          p.vx += (p.x >= cageX ? 1 : -1) * 11;
          p.netStuckTimer = 0;
        }
      } else {
        p.netStuckTimer = 0;
      }
    }

    p.x += p.vx * dt;
    p.y += p.vy * dt;
    constrainCircleToRink(p, 0.25);
    collideSkaterWithGoalExterior(p);
  }

  // Open-Ice Escalated Clash / Ambush 10:00 Major:
  // Rare (max 1 per game) and ONLY fires when pickBelievableBrawlPair finds a genuine provocation or blowout reason!
  const openTension = getGameTensionProfile(state);
  const simPaceScale = getSimPaceScale(state);
  const openBrawlRate = 0.0014 * simPaceScale * openTension.brawlTimeFactor * (0.22 + 0.95 * openTension.aggNorm);
  if (
    state.phase === 'play' &&
    !(state.gameRules && state.gameRules.noPenalties) &&
    (state.majorBrawlCount || 0) < 1 &&
    (state.brawlCooldown || 0) <= 0 &&
    (state.crazyEventCooldown || 0) <= 0 &&
    !state.delayedPenalty &&
    openBrawlRate > 0 &&
    Math.random() < openBrawlRate * dt
  ) {
    const activeSkaters = state.players.filter(
      pl => !pl.isGoalie && !isPlayerUnavailable(pl) && !(pl.knockdownTimer > 0) && !pl.isEmergencyVillager
    );
    const closePairs = [];
    for (let i = 0; i < activeSkaters.length; i++) {
      for (let j = i + 1; j < activeSkaters.length; j++) {
        const a = activeSkaters[i];
        const b = activeSkaters[j];
        if (a.team === b.team) continue;
        if (Math.hypot(a.x - b.x, a.y - b.y) <= 14.0) {
          closePairs.push([a, b]);
        }
      }
    }
    if (closePairs.length > 0) {
      const picked = pickBelievableBrawlPair(closePairs, state);
      if (picked && triggerMajorBrawl(picked.instigator, picked.target, 'ambush_attack', state, onLog)) {
        return;
      }
    }
  }

  // Clean Finishing-Check / Loose-Puck Monster Shoulder Hit Opportunity (kept rare & special, max 1 per game!)
  if (
    state.phase === 'play' &&
    (state.cleanShatterCount || 0) < 1 &&
    (state.shatterCooldown || 0) <= 0 &&
    (state.crazyEventCooldown || 0) <= 0 &&
    Math.random() < 0.0032 * simPaceScale * dt
  ) {
    const activeSkaters = state.players.filter(
      pl => !pl.isGoalie && !isPlayerUnavailable(pl) && !(pl.knockdownTimer > 0)
    );
    let bestHit = null;
    let bestScore = 0;
    for (let i = 0; i < activeSkaters.length; i++) {
      for (let j = 0; j < activeSkaters.length; j++) {
        if (i === j) continue;
        const hitter = activeSkaters[i];
        const target = activeSkaters[j];
        if (hitter.team === target.team || target.isEmergencyVillager) continue;
        const dx = target.x - hitter.x;
        const dy = target.y - hitter.y;
        const d = Math.hypot(dx, dy);
        if (d < 0.1 || d > 8.6) continue;
        // Must be legally contesting the puck or finishing a check near the play!
        const distToPuck = Math.hypot(target.x - state.puck.x, target.y - state.puck.y);
        const targetJustTouched = state.puck.owner === target || state.puck.lastPasserId === target.id || distToPuck <= 16.5;
        if (!targetJustTouched) continue;
        const nx = dx / d;
        const ny = dy / d;
        const hSpd = Math.hypot(hitter.vx, hitter.vy);
        const closing = (hitter.vx - target.vx) * nx + (hitter.vy - target.vy) * ny;
        if (hSpd < 16.5 || closing < 18.0) continue;
        const hStr = getEffectiveSkill(hitter, 'strength', 82);
        const hChk = getEffectiveSkill(hitter, 'checking', 82);
        const styleMult = hitter.style === 'grinder' ? 1.35 : (hitter.style === 'aggressive' ? 1.25 : 1.0);
        const sc = (hStr * 0.55 + hChk * 0.45) * styleMult * (0.7 + closing / 45);
        if (sc > bestScore) {
          bestScore = sc;
          bestHit = { hitter, target, nx, ny, closing: Math.max(closing, 36) };
        }
      }
    }
    if (bestHit) {
      triggerCleanShatterHit(bestHit.hitter, bestHit.target, bestHit.nx, bestHit.ny, bestHit.closing, state, onLog);
    }
  }

  updateAllSkaterStickSides(state, dt);

  const OPEN_CHECK_STYLES = ['shoulder_drive', 'hip_check', 'cross_shove'];
  const ALL_CHECK_STYLES = ['board_pin', 'shoulder_drive', 'hip_check', 'cross_shove'];
  const OPEN_KNOCKDOWN_STYLES = ['back_slide', 'barrel_roll', 'spin_sprawl'];
  const ALL_KNOCKDOWN_STYLES = ['board_crumple', 'back_slide', 'barrel_roll', 'spin_sprawl'];
  const STUMBLE_STYLES = ['side_stagger', 'chest_recoil', 'spin_stumble'];

  const pickVariedStyle = (pool, prev, preferred = null, prefProb = 0) => {
    if (preferred && prev !== preferred && Math.random() < prefProb) return preferred;
    let pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick === prev && pool.length > 1) {
      pick = pool[(pool.indexOf(pick) + 1) % pool.length];
    }
    return pick;
  };

  const assignCheckVisual = (checker, target, nx, ny) => {
    const nearBoards = Boolean(target && (target.y < 16 || target.y > 84 || target.x < 20 || target.x > 180));
    if (!checker.humanCtrl || !checker.checkAnimStyle || (checker.hitAnimTimer || 0) <= 0.05) {
      const pool = nearBoards ? ALL_CHECK_STYLES : OPEN_CHECK_STYLES;
      const chosen = pickVariedStyle(pool, state._lastCheckStyle, nearBoards ? 'board_pin' : null, 0.50);
      state._lastCheckStyle = chosen;
      checker.checkAnimStyle = chosen;
      const latCross = nx * Math.sin(checker.facing || 0) - ny * Math.cos(checker.facing || 0);
      checker.checkSide = Math.abs(latCross) > 0.12 ? (latCross > 0 ? 1 : -1) : (((checker._checkSideFlip = -(checker._checkSideFlip || 1)) > 0) ? 1 : -1);
    } else {
      state._lastCheckStyle = checker.checkAnimStyle;
    }
    checker.hitAnimTotal = 0.48;
    checker.hitAnimTimer = 0.48;
  };

  const assignKnockdownVisual = (victim, nx, ny, dur) => {
    const nearBoards = victim.y < 16 || victim.y > 84 || victim.x < 20 || victim.x > 180;
    const pool = nearBoards ? ALL_KNOCKDOWN_STYLES : OPEN_KNOCKDOWN_STYLES;
    const chosen = pickVariedStyle(pool, state._lastKdStyle, nearBoards ? 'board_crumple' : null, 0.55);
    state._lastKdStyle = chosen;
    victim.knockdownStyle = chosen;
    const latCross = nx * Math.sin(victim.facing || 0) - ny * Math.cos(victim.facing || 0);
    victim.knockdownDir = latCross >= 0 ? 1 : -1;
    victim.knockdownTotal = dur;
    victim.knockdownTimer = dur;
    victim.stumbleTimer = 0;
  };

  const assignStumbleVisual = (victim, nx, ny, dur) => {
    const chosen = pickVariedStyle(STUMBLE_STYLES, state._lastStumbleStyle);
    state._lastStumbleStyle = chosen;
    victim.stumbleStyle = chosen;
    const latCross = nx * Math.sin(victim.facing || 0) - ny * Math.cos(victim.facing || 0);
    victim.stumbleDir = latCross >= 0 ? 1 : -1;
    victim.stumbleTotal = dur;
    victim.stumbleTimer = dur;
  };

  const putCheckerOffBalance = (checker, dur, speedKeep) => {
    checker.vx *= speedKeep;
    checker.vy *= speedKeep;
    checker.checkOffBalanceTimer = Math.max(checker.checkOffBalanceTimer || 0, dur);
    checker.checkLanded = true;
    checker.checkLungeTimer = 0;
    checker.checkIntentTimer = 0;
    checker.checkTargetId = null;
    // Brief pickup delay so body checks pop the puck loose rather than granting an instant clean carry like a poke check
    checker.pickupCooldown = Math.max(checker.pickupCooldown || 0, 0.30);
  };

  let carrier = state.puck.owner;
  if (carrier && !carrier.isGoalie && !(carrier.knockdownTimer > 0) && !isPlayerUnavailable(carrier)) {
    const cReach = (carrier.build && carrier.build.reachScale) || 1.0;
    const cHandSign = carrier.hand === 'L' ? -1 : 1;
    const cHandleSide = carrier.puckHandleSide ?? 1.0;
    const cHandleFwd = carrier.puckHandleFwd ?? 0.0;
    const cSpinProg = (carrier.finesseMove === 'spin_o_rama' && (carrier.finesseTimer || 0) > 0)
      ? clamp(1 - carrier.finesseTimer / Math.max(0.2, carrier.finesseTotal || 0.50), 0, 1)
      : 0;
    const cSpinFace = (carrier.facing || 0) + (cSpinProg > 0 ? (carrier.finesseDir || 1) * (cSpinProg * cSpinProg * (3 - 2 * cSpinProg)) * Math.PI * 2 : 0);
    const cFx = Math.cos(cSpinFace);
    const cFy = Math.sin(cSpinFace);
    const cFwd = (3.65 + cHandleFwd * 0.72) * cReach;
    const cLat = 2.42 * cReach * cHandSign * cHandleSide;
    const estPuckX = carrier.x + cFx * cFwd + (-cFy) * cLat;
    const estPuckY = carrier.y + cFy * cFwd + cFx * cLat;
    const activeDekeEvade = Boolean(
      (carrier.finesseTimer || 0) > 0 ||
      (carrier.dekePulse || 0) > 0.25 ||
      (carrier.humanCtrl && (carrier.humanCtrl.dekeSide !== 0 || carrier.humanCtrl.dekeCommitSide !== 0))
    );

    const defenders = state.players.filter(
      p => p.team !== carrier.team && !p.isGoalie && !(p.knockdownTimer > 0) && !isPlayerUnavailable(p)
    );

    const carPck = getEffectiveSkill(carrier, 'puckControl', carrier.ratings.passing || 84);
    const carStr = getEffectiveSkill(carrier, 'strength', 84);
    const carrierResist = getCheckResistance(carrier);
    let maxBackcheckPressure = 0;
    let maxFrontGapDrag = 0;

    for (const def of defenders) {
      const dx = carrier.x - def.x;
      const dy = carrier.y - def.y;
      const d = Math.hypot(dx, dy);
      const defStyle = def.style || 'balanced';
      const carrierStyle = carrier.style || 'balanced';
      const pairFeud = getPairFeud(state, def, carrier);
      const heatedRivalry = pairFeud.heat >= 24;
      const isGrinder = defStyle === 'grinder';
      const isAggro = defStyle === 'aggressive';
      const defChk = getEffectiveSkill(def, 'checking', def.ratings.defense || 82);
      const defStr = getEffectiveSkill(def, 'strength', 82);
      const defBackskating = isDefenderBackskating(def);
      const hIntent = Boolean(def.humanCtrl) && (def.checkIntentTimer || 0) > 0;
      const carrierWindingUp = Boolean((carrier.slapWindupTimer || 0) > 0 || carrier.humanSlapCharging);
      const checkReachPad = (hIntent ? 0.95 : 0.85) + (carrierWindingUp ? 0.32 : 0) + (defBackskating ? 0.30 : 0);

      // 1. BODY CONTACT & SKATING-INTO-DEFENDER TURNOVER CHECK
      if (d <= carrier.r + def.r + checkReachPad && d > 0.01) {
        const nx = dx / d; // points from def -> carrier
        const ny = dy / d;
        const defSpeed = Math.hypot(def.vx, def.vy);
        const alignCos = defSpeed > 1 ? (def.vx * nx + def.vy * ny) / defSpeed : 0;
        const closingSpeed = (def.vx - carrier.vx) * nx + (def.vy - carrier.vy) * ny;
        const carrierIntoDef = -(carrier.vx * nx + carrier.vy * ny);
        const minHitSpd = carrierWindingUp
          ? 13.5
          : (isGrinder ? 20.5 : (isAggro ? 22.0 : 23.5)) - (heatedRivalry ? 2.0 : 0);
        const minClosing = carrierWindingUp
          ? 12.0
          : (isGrinder ? 23.5 : (isAggro ? 25.5 : 27.5)) - (heatedRivalry ? 3.0 : 0);
        const minAlign = carrierWindingUp
          ? 0.62
          : ((isGrinder || isAggro || heatedRivalry) ? 0.80 : 0.86);

        const aiStandardCheck =
          defSpeed >= minHitSpd &&
          alignCos >= minAlign &&
          (closingSpeed >= minClosing || (defSpeed >= minHitSpd + 3.0 && closingSpeed >= minClosing * 0.66));
        const aiBackskateStepUpCheck =
          defBackskating &&
          ((defSpeed >= Math.max(12.5, minHitSpd - 7.5) &&
            alignCos >= Math.max(0.54, minAlign - 0.24) &&
            (closingSpeed >= minClosing - 6.5 || defSpeed >= minHitSpd - 2.0)) ||
           (closingSpeed >= Math.max(14.0, minClosing - 8.5) &&
            carrierIntoDef >= 17.5 &&
            (defSpeed < 10.5 || alignCos >= -0.35)));

        const canDeliverCheck = hIntent
          ? (((def.hitCooldown || 0) <= 0 || (def.checkLungeTimer || 0) > 0) &&
             defSpeed >= (defBackskating ? 6.0 : (carrierWindingUp ? 8.0 : 10.5)) &&
             alignCos >= (defBackskating ? 0.24 : (carrierWindingUp ? 0.44 : 0.52)) &&
             (closingSpeed >= (defBackskating ? 5.5 : (carrierWindingUp ? 6.5 : 8.5)) ||
              defSpeed >= (defBackskating ? 13.0 : (carrierWindingUp ? 13.0 : 16.5)) ||
              (defBackskating && carrierIntoDef >= 11.5)))
          : (!def.humanCtrl &&
             (def.hitCooldown || 0) <= 0 &&
             (aiStandardCheck || aiBackskateStepUpCheck));

        if (canDeliverCheck) {
          def.hitCooldown = hIntent
            ? (defBackskating ? 1.25 : 1.45)
            : (isGrinder ? 16.5 : (isAggro ? 19.5 : 24.0)) * (heatedRivalry ? 0.80 : 1.0);
          assignCheckVisual(def, carrier, nx, ny);

          const defMass = (def.build && def.build.mass) || 1.0;
          const carrierMass = (carrier.build && carrier.build.mass) || 1.0;
          const massDelta = (defMass - carrierMass) * 0.08;
          const brawlerBonus = (isGrinder ? 0.06 : (isAggro ? 0.04 : 0.0)) + (heatedRivalry ? 0.05 : 0.0);

          const impactSpd = Math.max(closingSpeed, defSpeed * 0.82, defBackskating ? carrierIntoDef * 0.92 : 0);
          const effAlign = defBackskating ? Math.max(alignCos, 0.82) : alignCos;
          const contactQuality = clamp((impactSpd - 14) / 24, 0, 1) * clamp((effAlign - 0.48) / 0.48, 0.25, 1);
          const checkerPower = defChk * 0.58 + defStr * 0.42;
          const resistEdge = (checkerPower - carrierResist) * 0.015;
          // Winding up for a slapshot raises both hands high on the stick with zero balance/bracing — highly vulnerable to checks!
          const windupVuln = carrierWindingUp ? 0.42 : 0;
          const backskateHitBonus = defBackskating ? 0.12 : 0;
          const offBalScale = defBackskating ? 0.74 : 1.0;
          const protectMult = (!carrierWindingUp && carrier.humanCtrl && carrier.humanCtrl.protecting) ? 0.66 : 1.0;

          // Separating a carrier requires lining up solid contact and overcoming their Puck Poise/Balance + Strength:
          const disruptProb = clamp(
            0.27 + contactQuality * 0.22 + resistEdge + massDelta + brawlerBonus * 0.7 + windupVuln + backskateHitBonus,
            0.10,
            carrierWindingUp ? 0.92 : (defBackskating ? 0.78 : 0.66)
          ) * protectMult;

          if (Math.random() < disruptProb) {
            const victim = carrier;
            const wasWindingUpCheck = carrierWindingUp;
            victim.slapWindupTimer = 0;
            victim.humanSlapCharging = false;
            const nearBoards = victim.y < 14 || victim.y > 86 || victim.x < 18 || victim.x > 182;
            // Full flat-on-ice knockdowns require genuinely heavy momentum AND overpowering the victim's Check Resistance + Strength
            // (or catching them completely off-balance mid-slapshot windup!):
            const kdAttack = defStr * 0.50 + defChk * 0.50;
            const kdResist = carrierResist * 0.62 + carStr * 0.38;
            const knockdownShare = clamp(
              0.11 + contactQuality * 0.20 + (kdAttack - kdResist) * 0.017 + massDelta * 0.80 + brawlerBonus * 0.5 + (wasWindingUpCheck ? 0.34 : 0) + (defBackskating ? 0.07 : 0),
              0.04,
              wasWindingUpCheck ? 0.72 : (defBackskating ? 0.54 : 0.46)
            );
            const isHeavyKnockdown = Math.random() < knockdownShare;

            if (isHeavyKnockdown) {
              // Check for 100% CLEAN Monster Shatter Hit (rare highlight spectacle, max 1 per game; ZERO penalty!)
              const shatterChance = clamp(
                (0.020 + ((defStr * 0.55 + defChk * 0.45) - 78) * 0.0012 + (isGrinder ? 0.009 : (isAggro ? 0.007 : 0)) + (heatedRivalry ? 0.008 : 0)) * simPaceScale,
                0.008,
                0.055
              );
              if (
                closingSpeed >= 27.5 &&
                effAlign >= 0.78 &&
                (state.cleanShatterCount || 0) < 1 &&
                (state.shatterCooldown || 0) <= 0 &&
                (state.crazyEventCooldown || 0) <= 0 &&
                !victim.isEmergencyVillager &&
                Math.random() < shatterChance
              ) {
                putCheckerOffBalance(def, 0.56 * offBalScale, 0.38);
                if (triggerCleanShatterHit(def, victim, nx, ny, Math.max(closingSpeed, 36), state, onLog)) {
                  carrier = null;
                  break;
                }
              }

              addPlayerFeudHeat(state, def, victim, 24, { kind: 'big_hit' });
              victim.lastWrongedBy = {
                culpritId: def.id,
                culpritName: def.name,
                kind: 'heavy_hit',
                ttl: 28.0
              };
              assignKnockdownVisual(victim, nx, ny, 1.26);
              victim.pickupCooldown = 1.42;
              victim.slapWindupTimer = 0;
              victim.humanSlapCharging = false;
              victim.vx = nx * 27 + def.vx * 0.32;
              victim.vy = ny * 27 + def.vy * 0.32;
              victim.aiTag = 'FLATTENED!';
              victim.aiDetail = `Checked hard onto the ice by ${def.name}!`;

              putCheckerOffBalance(def, 0.56 * offBalScale, 0.36);
              def.aiTag = 'BIG HIT!';
              def.aiDetail = `Delivered heavy body check on ${victim.name}!`;

              const hitCall = nearBoards
                ? `CRUNCH! ${def.name} rattles the boards with a huge check on ${victim.name}!`
                : (wasWindingUpCheck
                    ? `BOOM! ${def.name} levels ${victim.name} with a heavy body check right in the middle of their slapshot windup!`
                    : (def.checkAnimStyle === 'hip_check'
                        ? `BOOM! ${def.name} upends ${victim.name} with a textbook low hip check!`
                        : `BOOM! ${def.name} levels ${victim.name} with a heavy open-ice body check!`));
              onLog(hitCall, def.team, true);
              state.lastHeavyHit = { hitter: def, victim, ttl: 5.5 };

              // Reckless hit penalty risk only on extreme high-speed collisions (kept genuinely rare so normal games stay clean)
              if (closingSpeed >= 33.0) {
                const undisciplinedBonus = (isAggro ? 0.0055 : (isGrinder ? 0.0035 : 0)) + (nearBoards ? 0.0065 : 0);
                const iqDiscipline = clamp((90 - (def.ratings.iq || 82)) * 0.00035, -0.003, 0.006);
                const effPace = Math.min(1.0, simPaceScale);
                if (Math.random() < (0.0075 + undisciplinedBonus + iqDiscipline) * effPace) {
                  const callName = nearBoards
                    ? 'Boarding'
                    : PHYSICAL_PENALTY_CALLS[Math.floor(Math.random() * PHYSICAL_PENALTY_CALLS.length)];
                  if (callMinorPenalty(def, callName, state, onLog, victim)) {
                    def.pickupCooldown = Math.max(def.pickupCooldown || 0, 1.45);
                  }
                }
              }
            } else {
              // Separating Jolt / Stagger Check: jars the puck loose and staggers the opponent on their skates!
              addPlayerFeudHeat(state, def, victim, 14, { kind: 'body_bump' });
              assignStumbleVisual(victim, nx, ny, 0.68);
              victim.pickupCooldown = 0.92;
              victim.slapWindupTimer = 0;
              victim.humanSlapCharging = false;
              victim.vx = nx * 19.5 + def.vx * 0.28;
              victim.vy = ny * 19.5 + def.vy * 0.28;
              victim.aiTag = 'JOLTED!';
              victim.aiDetail = `Jarred off the puck by ${def.name}'s check!`;

              putCheckerOffBalance(def, 0.46 * offBalScale, 0.46);
              def.aiTag = 'BODY CHECK!';
              def.aiDetail = `Separated ${victim.name} from the puck!`;

              const joltCall = nearBoards
                ? `${def.name} pins and jolts ${victim.name} along the boards — the puck pops loose!`
                : (wasWindingUpCheck
                    ? `${def.name} checks ${victim.name} mid-slapshot windup and jars the puck loose!`
                    : `${def.name} separates ${victim.name} from the puck with a solid body check!`);
              onLog(joltCall, def.team);
            }

            state.stats.steals[def.team]++;
            if (state.stats.hits) state.stats.hits[def.team]++;
            ensurePlayerGameStats(def).hits++;
            ensurePlayerGameStats(def).takeaways++;
            ensurePlayerGameStats(victim).turnovers++;

            state.puck.owner = null;
            const popSpeed = isHeavyKnockdown ? 38 : 29;
            const popAng = Math.atan2(ny, nx) + (Math.random() - 0.5) * 1.35;
            state.puck.vx = Math.cos(popAng) * popSpeed;
            state.puck.vy = Math.sin(popAng) * popSpeed;
            state.puck.isShot = false;
            state.puck.isSlapshot = false;
            state.puck.passTargetId = null;

            if (state.sfx) state.sfx.bodyCheck(isHeavyKnockdown ? Math.max(closingSpeed, 36) : Math.max(impactSpd, 24), nearBoards);

            // Let either the heavy hitter boast or the knocked-down victim react ("Nobody tosses a dwarf!", "Not the beard!")
            if (isHeavyKnockdown && Math.random() < 0.48) {
              if (!triggerQuoteEvent(state, { tag: 'hit_taken', actor: victim, target: def, allowCoach: false, chance: 0.72 })) {
                triggerQuoteEvent(state, { tag: 'hit_delivered', actor: def, target: victim, allowCoach: true, chance: 0.65 });
              }
            } else {
              if (!triggerQuoteEvent(state, { tag: 'hit_delivered', actor: def, target: victim, allowCoach: true, chance: 0.52 })) {
                triggerQuoteEvent(state, { tag: 'hit_taken', actor: victim, target: def, allowCoach: false, chance: 0.45 });
              }
            }

            carrier = null;
            break;
          } else {
            // Glancing check shrugged off by a strong / skilled carrier — checker bounces off-balance!
            addPlayerFeudHeat(state, def, carrier, 8, { kind: 'body_bump' });
            if (state.sfx) state.sfx.bump();
            assignStumbleVisual(carrier, nx, ny, 0.24);
            carrier.vx += nx * 7.5;
            carrier.vy += ny * 7.5;
            carrier.trafficCheckCooldown = Math.max(carrier.trafficCheckCooldown || 0, 0.65);
            putCheckerOffBalance(def, 0.52 * offBalScale, 0.42);
            def.checkCooldown = 0.85;
          }
        }

        // Skating directly forward or cutting tightly around a set/backskating defender:
        const trafficPad = defBackskating ? 0.96 : 0.22;
        if (carrier && d <= carrier.r + def.r + trafficPad && !((def.checkOffBalanceTimer || 0) > 0)) {
          const toDefX = -nx;
          const toDefY = -ny;
          const carrierSpd = Math.hypot(carrier.vx, carrier.vy);
          const carrierIntoDefSpeed = carrier.vx * toDefX + carrier.vy * toDefY;
          const intoDefCos = carrierSpd > 1 ? carrierIntoDefSpeed / carrierSpd : 0;
          const minTrafficSpd = defBackskating ? 6.0 : 10.5;
          const minIntoCos = defBackskating ? 0.34 : 0.68;
          if (carrierSpd > minTrafficSpd && intoDefCos >= minIntoCos && (carrier.trafficCheckCooldown || 0) <= 0) {
            carrier.trafficCheckCooldown = defBackskating ? 0.62 : 1.12;
            // Deflect carrier laterally off the defender into open ice so they cannot slip past or push straight through!
            const candSignA = 1;
            const candSignB = -1;
            const yA = carrier.y + toDefX * candSignA * 10;
            const yB = carrier.y + toDefX * candSignB * 10;
            const marginA = Math.min(yA - 8, 92 - yA);
            const marginB = Math.min(yB - 8, 92 - yB);
            const velPref = (carrier.vx * (-toDefY) + carrier.vy * toDefX) >= 0 ? 1 : -1;
            const latSign = Math.abs(marginA - marginB) > 6 ? (marginA >= marginB ? 1 : -1) : velPref;
            const tx = -toDefY * latSign;
            const ty = toDefX * latSign;
            const pushBack = defBackskating ? 8.6 : 5.4;
            const latPush = defBackskating ? 15.2 : 15.8;
            carrier.vx = tx * latPush - toDefX * pushBack;
            carrier.vy = ty * latPush - toDefY * pushBack;
            if (state.sfx) state.sfx.bump();

            const dekeTrafficMult = activeDekeEvade ? (carrier.finesseMove === 'spin_o_rama' ? 0.45 : 0.62) : 1.0;
            const losePuckProb = clamp(
              (defBackskating ? 0.56 : 0.32) +
                Math.max(0, intoDefCos - minIntoCos) * 0.48 +
                ((defChk + defStr) * 0.5 - (carPck + carStr) * 0.5) * 0.006,
              defBackskating ? 0.34 : 0.16,
              defBackskating ? 0.82 : 0.62
            ) * dekeTrafficMult;
            if (Math.random() < losePuckProb) {
              const lostBy = carrier;
              addPlayerFeudHeat(state, def, lostBy, 11, { kind: 'puck_strip' });
              lostBy.pickupCooldown = 0.80;
              lostBy.slapWindupTimer = 0;
              state.stats.steals[def.team]++;
              ensurePlayerGameStats(def).takeaways++;
              ensurePlayerGameStats(lostBy).turnovers++;
              if (state.sfx) state.sfx.stickTap();

              if (Math.random() < (defBackskating ? 0.60 : 0.52)) {
                assignPuckTo(def, state, onLog);
                def.aiTag = 'TRAFFIC STEAL!';
                def.aiDetail = `Took puck as ${lostBy.name} skated into traffic!`;
                onLog(`${lostBy.name} skates straight into ${def.name} and loses the puck!`, def.team);
              } else {
                state.puck.owner = null;
                const popAng = Math.atan2(ty, tx) + (Math.random() - 0.5) * 0.9;
                state.puck.vx = Math.cos(popAng) * 34;
                state.puck.vy = Math.sin(popAng) * 34;
                state.puck.isShot = false;
                state.puck.isSlapshot = false;
                state.puck.passTargetId = null;
                onLog(`${lostBy.name} tries to force it through ${def.name} and coughs up the puck!`, def.team);
              }
              carrier = null;
              break;
            }
          }
        }
      }

      if (!carrier || state.phase !== 'play') break;

      // 2. TRUE STICK-TO-PUCK POKE-CHECK vs. BACKCHECK / FRONT-GAP HARASSMENT
      const defAbility = clamp(defChk / 100, 0.25, 1.35);
      const defReachScale = (def.build && def.build.reachScale) || 1.0;
      const relDx = def.x - carrier.x;
      const relDy = def.y - carrier.y;
      // Longitudinal position of defender in carrier's facing frame (+ = ahead of carrier, - = behind carrier)
      const fwdProj = relDx * cFx + relDy * cFy;
      const defToPuckDist = Math.hypot(def.x - estPuckX, def.y - estPuckY);
      const bodyBlockDist = pointToSegmentDist(carrier.x, carrier.y, def.x, def.y, estPuckX, estPuckY);
      // Actual physical stick reach from defender's center to the PUCK itself (~6.4–7.1 ft; +1.15 ft when square & backskating!)
      const pokeLunge = def.humanCtrl && (def.pokeLungeTimer || 0) > 0 ? 2.1 : 0;
      const backskatePokeBonus = defBackskating ? (def.humanCtrl ? 1.25 : 0.72) : 0;
      const maxPuckPokeReach = (5.25 + 1.55 * defAbility) * defReachScale + pokeLunge + backskatePokeBonus;

      // A1. Backcheck & Overtaking Disruption (trailing / hip-riding):
      if (fwdProj < 1.6 && d <= carrier.r + def.r + 3.2) {
        const prox = clamp(1 - (d - (carrier.r + def.r)) / 3.2, 0.12, 1.0);
        const overtakeFactor = fwdProj >= -2.4 ? 1.16 : 0.76;
        const skillRatio = clamp(
          0.88 + ((defChk * 0.55 + defStr * 0.45) - (carStr * 0.55 + carPck * 0.45)) * 0.008,
          0.48,
          1.34
        );
        const bpHere = clamp(prox * overtakeFactor * skillRatio, 0, 1.0);
        if (bpHere > maxBackcheckPressure) maxBackcheckPressure = bpHere;
      }

      // A2. Active Front-Gap Disruption from a Backskating Defender:
      // Slows the rusher's skating/cut speed across a wide 4.0-ft front gap so attackers cannot easily skate around them!
      if (defBackskating && fwdProj >= -0.4 && d <= carrier.r + def.r + 4.0) {
        const gapProx = clamp(1 - (d - (carrier.r + def.r)) / 4.0, 0.15, 1.0);
        const gapSkill = clamp(
          0.88 + ((defChk * 0.60 + defStr * 0.40) - (carPck * 0.60 + carStr * 0.40)) * 0.008,
          0.52,
          1.32
        );
        const fgHere = clamp(gapProx * 0.85 * gapSkill, 0, 1.0);
        if (fgHere > maxFrontGapDrag) maxFrontGapDrag = fgHere;
      }

      const canPhysicallyReachPuck =
        defToPuckDist <= maxPuckPokeReach &&
        fwdProj >= (defBackskating ? -0.95 : -0.55) &&
        !(fwdProj < (defBackskating ? 0.55 : 0.85) && bodyBlockDist < carrier.r * (defBackskating ? 0.46 : 0.62));

      if (canPhysicallyReachPuck && def.checkCooldown <= 0) {
        // Defender is genuinely in front of or alongside the puck with an unobstructed stick lane!
        def.checkCooldown = defBackskating ? (def.humanCtrl ? 1.04 : 1.42) : (def.humanCtrl ? 1.22 : 1.76);

        const windupFactor = carrier.slapWindupTimer > 0 ? 1.35 : 1.0;
        const elusiveFactor = carrierStyle === 'elusive' ? 0.82 : 1.0;
        const angleQuality = defBackskating
          ? (fwdProj >= 0.95 ? 1.08 : 0.78)
          : (fwdProj >= 1.25 ? 1.0 : 0.62); // Square backskating stance makes gap & angled pokes significantly sharper!
        const stickDistFactor = clamp(1.14 - (defToPuckDist / Math.max(maxPuckPokeReach, 1)) * 0.36, 0.72, 1.12);

        const atkPoise = carPck * 0.65 + (carrier.ratings.iq || 82) * 0.35;
        const protectFactor = carrier.humanCtrl && carrier.humanCtrl.protecting ? 0.55 : 1.0;
        const dekeEvadeFactor = activeDekeEvade ? (carrier.finesseMove === 'spin_o_rama' ? 0.48 : 0.62) : 1.0;
        const activeHumanPoke = Boolean(def.humanCtrl && (def.pokeLungeTimer || 0) > 0);
        const backStealBonus = defBackskating ? (activeHumanPoke ? 0.12 : 0.06) : 0;
        const stealChance =
          clamp(
            0.135 + backStealBonus + (activeHumanPoke ? 0.265 : 0) + (defChk - atkPoise) * 0.006,
            activeHumanPoke ? (defBackskating ? 0.34 : 0.26) : (defBackskating ? 0.06 : 0.035),
            activeHumanPoke ? (defBackskating ? 0.74 : 0.64) : (defBackskating ? 0.54 : 0.48)
          ) *
          angleQuality *
          stickDistFactor *
          windupFactor *
          elusiveFactor *
          protectFactor *
          dekeEvadeFactor;

        if (Math.random() < stealChance) {
          const wasWindingUp = carrier.slapWindupTimer > 0;
          const strippedCarrier = carrier;
          addPlayerFeudHeat(state, def, strippedCarrier, 12, { kind: 'puck_strip' });
          strippedCarrier.pickupCooldown = 0.72;
          strippedCarrier.slapWindupTimer = 0;
          state.stats.steals[def.team]++;
          ensurePlayerGameStats(def).takeaways++;
          ensurePlayerGameStats(strippedCarrier).turnovers++;
          if (state.sfx) state.sfx.stickTap();
          // Clean stick-to-stick takeaway only when defender is genuinely in front of the carrier (`fwdProj >= 1.2` or `0.9` backskating)
          if (
            fwdProj >= (defBackskating ? 0.90 : 1.2) &&
            Math.random() < (activeHumanPoke ? (defBackskating ? 0.80 : 0.72) : (defBackskating ? 0.70 : 0.64))
          ) {
            assignPuckTo(def, state, onLog);
            def.aiTag = 'STEAL!';
            def.aiDetail = `Poke-checked puck cleanly from ${strippedCarrier.name}!`;
            onLog(
              wasWindingUp
                ? `${def.name} strips ${strippedCarrier.name} mid-slapshot windup!`
                : `${def.name} poke-checks the puck away from ${strippedCarrier.name}!`,
              def.team
            );
          } else {
            state.puck.owner = null;
            const popAngle = Math.atan2(estPuckY - def.y, estPuckX - def.x) + (Math.random() - 0.5) * 0.95;
            state.puck.vx = Math.cos(popAngle) * 33;
            state.puck.vy = Math.sin(popAngle) * 33;
            state.puck.isShot = false;
            state.puck.isSlapshot = false;
            state.puck.passTargetId = null;
            onLog(`${def.name} pokes the puck off ${strippedCarrier.name}'s blade!`, def.team);
          }
          triggerQuoteEvent(state, {
            tag: 'takeaway',
            actor: def,
            target: strippedCarrier,
            allowCoach: true,
            chance: 0.68
          });
          carrier = null;
          break;
        } else {
          // Unsuccessful poke-check attempt right on the puck ("It should be mine!", "Give it to me!")
          triggerQuoteEvent(state, {
            tag: 'steal_attempt',
            actor: def,
            target: carrier,
            allowCoach: false,
            chance: 0.52
          });
        }
      } else if (!canPhysicallyReachPuck && d < carrier.r + def.r + 1.35 && def.checkCooldown <= 0) {
        // Trailing / overtaking backchecker CANNOT steal the puck from behind!
        def.checkCooldown = 1.30;
        const carrierSpeed = Math.hypot(carrier.vx, carrier.vy);

        // 1) If backchecker has overtaken shoulder-to-shoulder onto the hip (`fwdProj >= -1.75` and tight contact),
        //    stick-lift / body lean can occasionally cause the carrier to bobble the puck FORWARD (never stolen backward!).
        const overtakenHip = fwdProj >= -1.75 && d <= carrier.r + def.r + 0.85;
        const atkControl = carPck * 0.62 + carStr * 0.38;
        const bobbleProb = overtakenHip
          ? clamp(0.09 + (defChk - atkControl) * 0.0045, 0.025, 0.19)
          : 0;

        if (bobbleProb > 0 && Math.random() < bobbleProb) {
          const harassed = carrier;
          harassed.pickupCooldown = 0.50;
          harassed.slapWindupTimer = 0;
          def.pickupCooldown = Math.max(def.pickupCooldown || 0, 0.38);
          if (state.sfx) state.sfx.stickTap();
          state.puck.owner = null;
          // Puck slips FORWARD off the carrier's stick in their skating direction — never backward onto the trailing checker!
          const fwdAng = (harassed.facing || 0) + (Math.random() - 0.5) * 0.68;
          const slipSpd = clamp(carrierSpeed * 0.82 + 9.0, 18, 34);
          state.puck.vx = Math.cos(fwdAng) * slipSpd;
          state.puck.vy = Math.sin(fwdAng) * slipSpd;
          state.puck.isShot = false;
          state.puck.isSlapshot = false;
          state.puck.passTargetId = null;
          def.aiTag = 'STICK LIFT!';
          def.aiDetail = `Backcheck pressure disrupted ${harassed.name}'s handle!`;
          onLog(`${def.name} overtakes ${harassed.name} on the backcheck and disrupts their handle on the puck!`, def.team);
          carrier = null;
          break;
        }

        // 2) Beaten defender reaching in illegally from behind at high speed rarely risks Hooking / Tripping / Slashing
        //    (human-controlled skaters are never randomly penalized here unless actively lunging with Poke from behind!)
        const atkDir = getAttackDir(carrier.team);
        const defenderTrailing = fwdProj < -1.1 || (carrier.x - def.x) * atkDir > 1.6;
        const humanActivePokeBehind = !def.humanCtrl || (def.pokeLungeTimer || 0) > 0;
        if (defenderTrailing && humanActivePokeBehind && carrierSpeed > 22.5) {
          const foulProb = (0.0045 + (isAggro ? 0.0025 : 0)) * Math.min(1.0, simPaceScale);
          if (Math.random() < foulProb) {
            const callName = STICK_PENALTY_CALLS[Math.floor(Math.random() * STICK_PENALTY_CALLS.length)];
            callMinorPenalty(def, callName, state, onLog, carrier);
            if (state.phase !== 'play') break;
          }
        }
      }
    }

    if (carrier) {
      const bpRate = maxBackcheckPressure > (carrier.backcheckPressure || 0) ? 11.5 : 3.4;
      carrier.backcheckPressure = lerp(carrier.backcheckPressure || 0, maxBackcheckPressure, clamp(dt * bpRate, 0, 1));
      const fgRate = maxFrontGapDrag > (carrier._frontGapDrag || 0) ? 12.0 : 4.0;
      carrier._frontGapDrag = lerp(carrier._frontGapDrag || 0, maxFrontGapDrag, clamp(dt * fgRate, 0, 1));
    }

    // 3. SUSTAINED CLOSE-CONTACT 1-ON-1 PUCK BATTLE / TIE-UP RESOLUTION:
    // Only applies when a defender is genuinely in front of or shoulder-to-shoulder with the carrier (`fwdProj >= -0.65`)
    // and within physical reach of the puck — NEVER to a defender chasing from behind!
    if (carrier && state.phase === 'play' && defenders.length > 0) {
      let closestDef = null;
      let minDefD = 999;
      for (const def of defenders) {
        const dd = Math.hypot(carrier.x - def.x, carrier.y - def.y);
        const defFwdProj = (def.x - carrier.x) * cFx + (def.y - carrier.y) * cFy;
        const defPuckD = Math.hypot(def.x - estPuckX, def.y - estPuckY);
        const dBack = isDefenderBackskating(def);
        if (defFwdProj >= (dBack ? -0.85 : -0.65) && defPuckD <= (dBack ? 8.35 : 7.8) && dd < minDefD) {
          minDefD = dd;
          closestDef = def;
        }
      }
      const closeDefBack = isDefenderBackskating(closestDef);
      if (closestDef && minDefD <= carrier.r + closestDef.r + (closeDefBack ? 1.55 : 1.25)) {
        carrier.closeContactTimer = (carrier.closeContactTimer || 0) + dt;
        if (carrier.closeContactTimer >= (closeDefBack ? 1.14 : 1.38)) {
          carrier.closeContactTimer = 0;
          const defChk = getEffectiveSkill(closestDef, 'checking', closestDef.ratings.defense || 82);
          const defStr = getEffectiveSkill(closestDef, 'strength', 82);
          const carSpd = getEffectiveSkill(carrier, 'speed', carrier.ratings.skating || 84);
          const defScore = defChk * 0.55 + defStr * 0.45;
          const atkScore = carPck * 0.48 + carStr * 0.34 + carSpd * 0.18;
          const protectMult = carrier.humanCtrl && carrier.humanCtrl.protecting ? 0.62 : 1.0;
          const stripProb = clamp(
            0.50 + (closeDefBack ? 0.10 : 0) + (defScore - atkScore) * 0.008,
            closeDefBack ? 0.32 : 0.25,
            closeDefBack ? 0.84 : 0.78
          ) * protectMult;

          const awayDx = carrier.x - closestDef.x;
          const awayDy = carrier.y - closestDef.y;
          const awayLen = Math.max(0.01, Math.hypot(awayDx, awayDy));
          const ux = awayDx / awayLen;
          const uy = awayDy / awayLen;
          // Pick tangent direction that steers away from the nearest side board into open ice
          const tanAx = -uy, tanAy = ux;
          const tanBx = uy, tanBy = -ux;
          const testAy = carrier.y + tanAy * 12;
          const testBy = carrier.y + tanBy * 12;
          const clearA = Math.min(testAy - 10, 90 - testAy);
          const clearB = Math.min(testBy - 10, 90 - testBy);
          const sx = clearA >= clearB ? tanAx : tanBx;
          const sy = clearA >= clearB ? tanAy : tanBy;

          const closeDefFwdProj = (closestDef.x - carrier.x) * cFx + (closestDef.y - carrier.y) * cFy;
          if (Math.random() < stripProb) {
            const lostBy = carrier;
            addPlayerFeudHeat(state, closestDef, lostBy, 10, { kind: 'puck_strip' });
            lostBy.pickupCooldown = 0.85;
            lostBy.slapWindupTimer = 0;
            state.stats.steals[closestDef.team]++;
            ensurePlayerGameStats(closestDef).takeaways++;
            ensurePlayerGameStats(lostBy).turnovers++;
            if (state.sfx) state.sfx.stickTap();

            if (closeDefFwdProj >= (closeDefBack ? 0.80 : 1.0) && Math.random() < (closeDefBack ? 0.58 : 0.50)) {
              assignPuckTo(closestDef, state, onLog);
              closestDef.vx = -sx * 16.5 - ux * 6.5;
              closestDef.vy = -sy * 16.5 - uy * 6.5;
              closestDef.aiTag = 'TIE-UP WIN!';
              closestDef.aiDetail = `Muscled puck away from ${lostBy.name}!`;
              onLog(`${closestDef.name} muscles ${lostBy.name} off the puck in a tight battle!`, closestDef.team);
            } else {
              state.puck.owner = null;
              closestDef.pickupCooldown = Math.max(closestDef.pickupCooldown || 0, 0.28);
              const openAng = Math.atan2(50 - lostBy.y, 100 - lostBy.x) + (Math.random() - 0.5) * 0.85;
              state.puck.vx = Math.cos(openAng) * 36;
              state.puck.vy = Math.sin(openAng) * 36;
              state.puck.isShot = false;
              state.puck.isSlapshot = false;
              state.puck.passTargetId = null;
              onLog(`${closestDef.name} battles ${lostBy.name} and pokes the puck free into open ice!`, closestDef.team);
            }
            carrier = null;
          } else if (carrier.humanCtrl) {
            // Human-controlled carrier shrugs off the tie-up without AI hijacking skating direction!
            closestDef.vx *= 0.32;
            closestDef.vy *= 0.32;
            closestDef.checkCooldown = Math.max(closestDef.checkCooldown || 0, 0.85);
            if (state.sfx) state.sfx.bump();
          } else {
            // Skilled/strong carrier spins off the defender cleanly into open space!
            const spinMult = closeDefBack ? 0.88 : 1.0;
            const spinVx = (sx * 21.5 + ux * 7.5) * spinMult;
            const spinVy = (sy * 21.5 + uy * 7.5) * spinMult;
            carrier.vx = spinVx;
            carrier.vy = spinVy;
            carrier.facing = Math.atan2(spinVy, spinVx);
            carrier.evadeDirY = spinVy >= 0 ? 1 : -1;
            carrier.evadeMode = 'cut';
            carrier.evadeLockTimer = 0.75;
            closestDef.vx *= 0.32;
            closestDef.vy *= 0.32;
            closestDef.checkCooldown = Math.max(closestDef.checkCooldown || 0, 0.85);
            carrier.aiTag = 'SPIN OFF!';
            carrier.aiDetail = `Spun off ${closestDef.name}'s check into open ice!`;
            if (state.sfx) state.sfx.bump();
          }
        }
      } else {
        carrier.closeContactTimer = Math.max(0, (carrier.closeContactTimer || 0) - dt * 1.85);
      }
    }
  }

  // Human Intentional Off-Puck / Finishing Body Checks:
  // Legal ONLY when finishing a check on someone who just got rid of the puck, contesting someone
  // near a loose/incoming puck, or incidental contact while aiming a check at the actual carrier;
  // deliberately body-checking an opponent clearly away from the puck draws Interference at high probability!
  if (state.phase === 'play') {
    for (const hitter of state.players) {
      if (!hitter.humanCtrl || hitter.isGoalie || isPlayerUnavailable(hitter) || hitter.knockdownTimer > 0) continue;
      if ((hitter.checkIntentTimer || 0) <= 0) continue;
      if ((hitter.hitCooldown || 0) > 0 && !((hitter.checkLungeTimer || 0) > 0)) continue;
      const hBack = isDefenderBackskating(hitter);
      const hSpd = Math.hypot(hitter.vx, hitter.vy);
      if (hSpd < (hBack ? 7.0 : 11.5)) continue;

      for (const target of state.players) {
        if (target.team === hitter.team || target.isGoalie || isPlayerUnavailable(target) || target.knockdownTimer > 0) continue;
        if (state.puck.owner === target) continue; // handled in carrier check above
        const dx = target.x - hitter.x;
        const dy = target.y - hitter.y;
        const d = Math.hypot(dx, dy);
        if (d > target.r + hitter.r + (hBack ? 1.18 : 0.90) || d < 0.01) continue;
        const nx = dx / d;
        const ny = dy / d;
        const alignCos = hSpd > 0.5 ? (hitter.vx * nx + hitter.vy * ny) / hSpd : 0;
        const closing = (hitter.vx - target.vx) * nx + (hitter.vy - target.vy) * ny;
        if (alignCos < (hBack ? 0.30 : 0.56) || (closing < (hBack ? 6.5 : 9.5) && hSpd < (hBack ? 14.0 : 17.5))) continue;

        hitter.hitCooldown = hBack ? 1.18 : 1.35;
        hitter.checkLanded = true;
        assignCheckVisual(hitter, target, nx, ny);
        const hStr = getEffectiveSkill(hitter, 'strength', 82);
        const hChk = getEffectiveSkill(hitter, 'checking', 82);
        const tStr = getEffectiveSkill(target, 'strength', 82);
        const tResist = getCheckResistance(target);
        const hMass = (hitter.build && hitter.build.mass) || 1.0;
        const tMass = (target.build && target.build.mass) || 1.0;
        const massDelta = (hMass - tMass) * 0.08;

        const impactSpd = Math.max(closing, hSpd * 0.82);
        const effAlign = hBack ? Math.max(alignCos, 0.82) : alignCos;
        const contactQ = clamp((impactSpd - 14) / 24, 0, 1) * clamp((effAlign - 0.48) / 0.48, 0.25, 1);
        const disruptProb = clamp(
          0.38 + (hBack ? 0.11 : 0) + contactQ * 0.24 + ((hChk * 0.58 + hStr * 0.42) - tResist) * 0.011 + massDelta,
          0.16,
          hBack ? 0.82 : 0.74
        );
        const disrupted = Math.random() < disruptProb;
        const kdShare = clamp(
          0.14 + (hBack ? 0.07 : 0) + contactQ * 0.22 + ((hStr * 0.52 + hChk * 0.48) - (tStr * 0.52 + tResist * 0.48)) * 0.013 + massDelta * 0.85,
          0.06,
          hBack ? 0.54 : 0.46
        );
        const heavy = disrupted && Math.random() < kdShare;
        const nearBoards = target.y < 14 || target.y > 86 || target.x < 18 || target.x > 182;
        const hOffBalScale = hBack ? 0.74 : 1.0;

        if (heavy) {
          addPlayerFeudHeat(state, hitter, target, 20, { kind: 'big_hit' });
          assignKnockdownVisual(target, nx, ny, 1.14);
          target.pickupCooldown = Math.max(target.pickupCooldown || 0, 1.15);
          target.vx = nx * 23 + hitter.vx * 0.28;
          target.vy = ny * 23 + hitter.vy * 0.28;
          target.aiTag = 'FLATTENED!';
          putCheckerOffBalance(hitter, 0.54 * hOffBalScale, 0.38);
          onLog(`${hitter.name} finishes a heavy body check on ${target.name}!`, hitter.team);
        } else if (disrupted) {
          addPlayerFeudHeat(state, hitter, target, 11, { kind: 'body_bump' });
          assignStumbleVisual(target, nx, ny, 0.62);
          target.pickupCooldown = Math.max(target.pickupCooldown || 0, 0.75);
          target.vx = nx * 17 + hitter.vx * 0.24;
          target.vy = ny * 17 + hitter.vy * 0.24;
          target.aiTag = 'JOLTED!';
          putCheckerOffBalance(hitter, 0.46 * hOffBalScale, 0.46);
          onLog(`${hitter.name} jolts ${target.name} off stride with a body check!`, hitter.team);
        } else {
          addPlayerFeudHeat(state, hitter, target, 7, { kind: 'body_bump' });
          assignStumbleVisual(target, nx, ny, 0.24);
          target.vx += nx * 7.5;
          target.vy += ny * 7.5;
          putCheckerOffBalance(hitter, 0.52 * hOffBalScale, 0.42);
        }

        if (state.stats && state.stats.hits) state.stats.hits[hitter.team] = (state.stats.hits[hitter.team] || 0) + 1;
        ensurePlayerGameStats(hitter).hits++;
        if (state.sfx) {
          if (disrupted) state.sfx.bodyCheck(heavy ? Math.max(closing, 34) : 24, nearBoards);
          else state.sfx.bump();
        }

        // Determine whether this off-puck hit was legal hockey contact or blatant Interference:
        // 1) Target recently had the puck (`recentPuckTimer > 0`, 1.45s finishing-your-check window)
        // 2) Target is contesting or about to receive a loose/incoming puck (`!puck.owner` within 16.5 ft or incoming pass)
        // 3) Tight battle around the actual puck carrier (`<= 10.5 ft`) or collateral bump when check was aimed at carrier/RingDude
        // 4) Blatant off-puck checks clearly away from the play have a high (~64%–88%) penalty probability!
        const puck = state.puck;
        const distToPuck = Math.hypot(target.x - puck.x, target.y - puck.y);
        const recentlyHadPuck = (target.recentPuckTimer || 0) > 0;
        let aboutToGetPuck = false;
        if (!puck.owner) {
          if (distToPuck <= 16.5 || (puck.passTargetId === target.id && distToPuck <= 22.0)) {
            aboutToGetPuck = true;
          } else {
            const relPx = target.x - puck.x;
            const relPy = target.y - puck.y;
            const relVx = puck.vx - (target.vx || 0);
            const relVy = puck.vy - (target.vy || 0);
            const relV2 = relVx * relVx + relVy * relVy;
            if (relV2 > 25) {
              const tClosest = (relPx * relVx + relPy * relVy) / relV2;
              if (tClosest >= 0 && tClosest <= 0.85) {
                const closeDx = relPx - relVx * tClosest;
                const closeDy = relPy - relVy * tClosest;
                if (Math.hypot(closeDx, closeDy) <= 11.5) aboutToGetPuck = true;
              }
            }
          }
        }
        const aimedTarget = hitter.checkTargetId
          ? state.players.find(pl => pl.id === hitter.checkTargetId)
          : null;
        const aimedAtLegalCarrier = Boolean(
          (hitter.checkTargetId && String(hitter.checkTargetId).startsWith('RD_')) ||
          (aimedTarget && aimedTarget !== target && (puck.owner === aimedTarget || (aimedTarget.recentPuckTimer || 0) > 0))
        );
        const carrierPileupGrace = Boolean(
          aimedAtLegalCarrier ||
          (puck.owner &&
            puck.owner !== target &&
            puck.owner.team === target.team &&
            Math.hypot(target.x - puck.owner.x, target.y - puck.owner.y) <= 10.5)
        );
        const interferenceProb = clamp(0.64 + contactQ * 0.14 + (heavy ? 0.10 : 0), 0.64, 0.88);

        if (
          disrupted &&
          (hitter._interfCooldown || 0) <= 0 &&
          !recentlyHadPuck &&
          !aboutToGetPuck &&
          !carrierPileupGrace &&
          Math.random() < interferenceProb
        ) {
          hitter._interfCooldown = 14.0;
          callMinorPenalty(hitter, 'Interference', state, onLog, target, { bypassCooldown: true });
        }
        break;
      }
    }
  }

  if (state.phase !== 'play') return;

  // Player-vs-Player Separation (prevent chest-pushing lockups & keep lightning statues immovable)
  for (let i = 0; i < state.players.length; i++) {
    const a = state.players[i];
    if (a.practiceInactive || a.penaltyState === 'box' || isPlayerShatteredOnIce(a)) continue;
    for (let j = i + 1; j < state.players.length; j++) {
      const b = state.players[j];
      if (b.practiceInactive || b.penaltyState === 'box' || isPlayerShatteredOnIce(b)) continue;

      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy);
      const minD = a.r + b.r;
      if (d < minD && d > 0.001) {
        const nx = dx / d;
        const ny = dy / d;
        const aFixed = a.isGoalie || a.penaltyState === 'lightning';
        const bFixed = b.isGoalie || b.penaltyState === 'lightning';

        if (!aFixed && !bFixed) {
          const oppPair = a.team !== b.team;
          const aBack = oppPair && isDefenderBackskating(a) && !(a.knockdownTimer > 0);
          const bBack = oppPair && isDefenderBackskating(b) && !(b.knockdownTimer > 0);
          let aShare = 0.52;
          let bShare = 0.52;
          let aVelDamp = 0.45;
          let bVelDamp = 0.45;
          if (aBack && !bBack) {
            // Backskating defender holds firm ground so attackers cannot bull-rush through or push past their shoulder
            aShare = 0.24;
            bShare = 0.80;
            aVelDamp = 0.22;
            bVelDamp = 0.68;
          } else if (bBack && !aBack) {
            aShare = 0.80;
            bShare = 0.24;
            aVelDamp = 0.68;
            bVelDamp = 0.22;
          }
          const rawOverlap = minD - d;
          a.x -= nx * rawOverlap * aShare;
          a.y -= ny * rawOverlap * aShare;
          b.x += nx * rawOverlap * bShare;
          b.y += ny * rawOverlap * bShare;
          // Damp inward normal relative velocity so skaters glide past or bounce back rather than pushing through!
          const rvn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (rvn < 0) {
            a.vx += nx * rvn * aVelDamp;
            a.vy += ny * rvn * aVelDamp;
            b.vx -= nx * rvn * bVelDamp;
            b.vy -= ny * rvn * bVelDamp;
          }
        } else if (aFixed && !bFixed) {
          const overlap = minD - d + 0.08;
          b.x += nx * overlap;
          b.y += ny * overlap;
          const vn = b.vx * nx + b.vy * ny;
          if (vn < 0) {
            b.vx -= vn * nx;
            b.vy -= vn * ny;
          }
        } else if (!aFixed && bFixed) {
          const overlap = minD - d + 0.08;
          a.x -= nx * overlap;
          a.y -= ny * overlap;
          const vn = a.vx * (-nx) + a.vy * (-ny);
          if (vn < 0) {
            a.vx -= vn * (-nx);
            a.vy -= vn * (-ny);
          }
        }
      }
    }
  }

  // Big Ben RingDude chase: fleeing dude + charging Ben are solid; bumping Ben = knocked out cold!
  if (state.bigBen && state.bigBen.variant === 'ring_dude_chase') {
    enforceBigBenChaseCollisions(state, dt, onLog);
  }

  // Sprawled Big Ben on the ice acts as a giant chubby soft obstacle until the next stoppage!
  if (state.bigBen && state.bigBen.impactApplied) {
    const bbx = state.bigBen.landingX;
    const bby = state.bigBen.landingY;
    const bbR = 4.2;
    for (const pl of state.players) {
      if (pl.practiceInactive || pl.penaltyState === 'box' || isPlayerShatteredOnIce(pl)) continue;
      const dx = pl.x - bbx;
      const dy = pl.y - bby;
      const d = Math.hypot(dx, dy);
      const minD = pl.r + bbR;
      if (d < minD && d > 0.01) {
        const nx = dx / d;
        const ny = dy / d;
        pl.x += nx * (minD - d + 0.06);
        pl.y += ny * (minD - d + 0.06);
        const vn = pl.vx * nx + pl.vy * ny;
        if (vn < 0) {
          pl.vx -= vn * nx * 1.15;
          pl.vy -= vn * ny * 1.15;
        }
      }
    }
    if (state.puck && !state.puck.owner && (state.puck.z || 0) < 3.6) {
      const dx = state.puck.x - bbx;
      const dy = state.puck.y - bby;
      const d = Math.hypot(dx, dy);
      const minD = bbR + 0.65;
      if (d < minD && d > 0.01) {
        const nx = dx / d;
        const ny = dy / d;
        state.puck.x = bbx + nx * (minD + 0.05);
        state.puck.y = bby + ny * (minD + 0.05);
        const vn = state.puck.vx * nx + state.puck.vy * ny;
        if (vn < 0) {
          state.puck.vx -= vn * nx * 1.38;
          state.puck.vy -= vn * ny * 1.38;
        }
      }
    }
  }

  const puck = state.puck;

  // Universal Live-Play Anti-Deadlock Watchdog: guarantees skaters & puck can NEVER freeze in place!
  let maxLiveSkaterSpd = 0;
  for (const pl of state.players) {
    if (!pl.isGoalie && !isPlayerUnavailable(pl)) {
      const s = Math.hypot(pl.vx || 0, pl.vy || 0);
      if (s > maxLiveSkaterSpd) maxLiveSkaterSpd = s;
    }
  }
  const curPuckSpd = Math.hypot(puck.vx || 0, puck.vy || 0);
  const humanOwnsPuck = Boolean(puck.owner && puck.owner.humanCtrl);
  if (!humanOwnsPuck && maxLiveSkaterSpd < 2.8 && curPuckSpd < 2.5 && !(puck.owner && puck.owner.isGoalie)) {
    state.liveStallTimer = (state.liveStallTimer || 0) + dt;
    if (state.liveStallTimer >= 1.85) {
      state.liveStallTimer = 0;
      if (puck.owner && !puck.owner.isGoalie) {
        // Pinned puck carrier tie-up -> kick puck free toward open center ice!
        const pinned = puck.owner;
        pinned.pickupCooldown = 0.55;
        pinned.breakawayPlan = null;
        puck.owner = null;
        const kickAng = Math.atan2(50 - pinned.y, 100 - pinned.x) + (Math.random() - 0.5) * 0.9;
        puck.vx = Math.cos(kickAng) * 36;
        puck.vy = Math.sin(kickAng) * 36;
        puck.isShot = false;
        puck.isSlapshot = false;
        if (state.sfx) state.sfx.stickTap();
        onLog(`Scrum along the ice — the puck squirts free out of the tie-up!`, null);
      } else if (!puck.owner) {
        // Loose puck wedged along boards/post -> scoop by closest nearby skater or blow frozen-puck whistle!
        const candidates = state.players
          .filter(pl => !pl.isGoalie && !isPlayerUnavailable(pl) && !(pl.knockdownTimer > 0))
          .sort((a, b) => Math.hypot(a.x - puck.x, a.y - puck.y) - Math.hypot(b.x - puck.x, b.y - puck.y));
        const nearest = candidates[0];
        if (nearest && Math.hypot(nearest.x - puck.x, nearest.y - puck.y) <= 12.5) {
          nearest.pickupCooldown = 0;
          assignPuckTo(nearest, state, onLog);
          if (!nearest.humanCtrl) {
            const kickAng = Math.atan2(50 - nearest.y, 100 - nearest.x);
            nearest.vx = Math.cos(kickAng) * 18;
            nearest.vy = Math.sin(kickAng) * 18;
          }
          onLog(`${nearest.name} digs the pinned puck free off the boards!`, nearest.team);
        } else {
          const nearLeft = puck.x < 68;
          const nearRight = puck.x > 132;
          const topHalf = puck.y <= 50;
          const dot = nearLeft
            ? (topHalf ? FACEOFF_DOTS.leftTop : FACEOFF_DOTS.leftBot)
            : (nearRight ? (topHalf ? FACEOFF_DOTS.rightTop : FACEOFF_DOTS.rightBot) : FACEOFF_DOTS.center);
          state.nextFaceoffDot = dot;
          state.phase = 'whistle';
          state.phaseTimer = 0.75;
          if (state.sfx && state.sfx.whistle) state.sfx.whistle();
          onLog(`Whistle! Puck frozen along the boards — faceoff at ${dot.name}.`, null);
          return;
        }
      }
    }
  } else {
    state.liveStallTimer = 0;
  }

  // Sliding-Window Net-Displacement Oscillation Watchdog:
  // Tracks carrier body center (not stick-blade puck position, which can swing 7+ ft while stationary!)
  // so neither a pinned carrier nor a wedged loose puck can ever stall or oscillate in place!
  // Never run on a human-controlled carrier (humans may hold behind their net or walk the point freely).
  if (!(puck.owner && puck.owner.isGoalie)) {
    const activeCarrier = puck.owner && !puck.owner.isGoalie ? puck.owner : null;
    const curOwnerKey = activeCarrier ? activeCarrier.id : '__loose__';
    const refX = activeCarrier ? activeCarrier.x : puck.x;
    const refY = activeCarrier ? activeCarrier.y : puck.y;
    const radiusThresh = activeCarrier ? 7.4 : 6.2;
    const timeThresh = activeCarrier ? 1.38 : 2.15;

    if (
      (activeCarrier && activeCarrier.humanCtrl) ||
      state._anchorOwnerKey !== curOwnerKey ||
      typeof state._puckAnchorX !== 'number' ||
      typeof state._puckAnchorY !== 'number'
    ) {
      state._anchorOwnerKey = curOwnerKey;
      state._puckAnchorX = refX;
      state._puckAnchorY = refY;
      state._puckAnchorTimer = 0;
    } else if (Math.hypot(refX - state._puckAnchorX, refY - state._puckAnchorY) < radiusThresh) {
      state._puckAnchorTimer = (state._puckAnchorTimer || 0) + dt;
      if (state._puckAnchorTimer >= timeThresh) {
        state._puckAnchorTimer = 0;
        const exitTopSide = refY <= 50 ? -1 : 1;
        const nearBehindCage = refX < 18.0 || refX > 182.0;
        if (activeCarrier) {
          const carrier = activeCarrier;
          const mates = state.players.filter(
            pl => pl.team === carrier.team && pl.id !== carrier.id && !pl.isGoalie && !isPlayerUnavailable(pl)
          );
          const opps = state.players.filter(
            pl => pl.team !== carrier.team && !pl.isGoalie && !isPlayerUnavailable(pl)
          );
          const attackDir = carrier.team === 'left' ? 1 : -1;
          const inOffHalf = carrier.team === 'left' ? refX > 105 : refX < 95;
          let outX = inOffHalf ? (carrier.team === 'left' ? 182.0 : 18.0) : clamp(refX + attackDir * 28.0, 26.0, 174.0);
          let outY = exitTopSide < 0 ? 18.0 : 82.0;
          if (nearBehindCage) {
            outX = refX < 100 ? 30.0 : 170.0;
            outY = exitTopSide < 0 ? 18.0 : 82.0;
          } else if (mates.length > 0) {
            const safeMates = mates
              .map(m => {
                const dist = Math.hypot(m.x - carrier.x, m.y - carrier.y);
                const clear = opps.reduce((best, o) => Math.min(best, Math.hypot(o.x - m.x, o.y - m.y)), 99);
                const isBack = (m.x - carrier.x) * attackDir < -1.0;
                return { m, dist, clear, isBack };
              })
              .filter(c => c.isBack ? (c.dist >= 23.0 && c.clear >= 21.5) : (c.dist >= 17.0 && c.clear >= 13.5))
              .sort((a, b) => b.clear - a.clear);
            if (safeMates.length > 0) {
              outX = safeMates[0].m.x;
              outY = safeMates[0].m.y;
            }
          }
          carrier.pickupCooldown = 0.72;
          carrier.behindNetTimer = 2.5;
          carrier.behindNetExitSide = exitTopSide;
          puck.owner = null;
          puck.lastPasserId = carrier.id;
          puck.lastTouchTeam = carrier.team;
          const outAng = Math.atan2(outY - puck.y, outX - puck.x);
          const chipSpeed = nearBehindCage ? 50 : 46;
          puck.vx = Math.cos(outAng) * chipSpeed;
          puck.vy = Math.sin(outAng) * chipSpeed;
          puck.isShot = false;
          puck.isSlapshot = false;
          if (state.sfx) state.sfx.pass(chipSpeed);
          onLog(`${carrier.name} chips the puck free out of heavy pressure!`, carrier.team);
        } else {
          const outX = puck.x < 100 ? Math.max(42.0, puck.x + 18.0) : Math.min(158.0, puck.x - 18.0);
          const outY = exitTopSide < 0 ? 24.0 : 76.0;
          const outAng = Math.atan2(outY - puck.y, outX - puck.x);
          puck.vx = Math.cos(outAng) * 44;
          puck.vy = Math.sin(outAng) * 44;
          puck.isShot = false;
          puck.isSlapshot = false;
          if (state.sfx) state.sfx.stickTap();
        }
        state._anchorOwnerKey = '__reset__';
      }
    } else {
      state._puckAnchorX = refX;
      state._puckAnchorY = refY;
      state._puckAnchorTimer = 0;
    }
  } else {
    state._puckAnchorTimer = 0;
  }

  if (puck.owner) {
    const o = puck.owner;
    const reachScale = (o.build && o.build.reachScale) || 1.0;
    if (o.isGoalie) {
      const fx = Math.cos(o.facing || 0);
      const fy = Math.sin(o.facing || 0);
      // Goalie catching glove is on local -Z -> 2D unit vector (fy, -fx)
      const gx = fy;
      const gy = -fx;
      const heldKind = (o.saveTimer > 0 && o.saveType) ? o.saveType : (o.heldSaveType || null);
      if (heldKind === 'glove' || heldKind === 'windmill') {
        const fwd = o.r * 0.44;
        const lat = 1.92;
        puck.x = clamp(o.x + fx * fwd + gx * lat, RINK.PUCK_R + 0.5, RINK.W - RINK.PUCK_R - 0.5);
        puck.y = clamp(o.y + fy * fwd + gy * lat, RINK.PUCK_R + 0.5, RINK.H - RINK.PUCK_R - 0.5);
        const targetZ = clamp(o.saveCatchZ || 2.35, 1.45, 3.55);
        puck.z = lerp(puck.z ?? targetZ, targetZ, 0.32);
      } else if (heldKind === 'chest') {
        const fwd = o.r * 0.36;
        puck.x = clamp(o.x + fx * fwd, RINK.PUCK_R + 0.5, RINK.W - RINK.PUCK_R - 0.5);
        puck.y = clamp(o.y + fy * fwd, RINK.PUCK_R + 0.5, RINK.H - RINK.PUCK_R - 0.5);
        const targetZ = clamp(o.saveCatchZ || 1.95, 1.45, 2.55);
        puck.z = lerp(puck.z ?? targetZ, targetZ, 0.32);
      } else {
        const stickDist = o.r * 0.48;
        puck.x = clamp(o.x + fx * stickDist, RINK.PUCK_R + 0.5, RINK.W - RINK.PUCK_R - 0.5);
        puck.y = clamp(o.y + fy * stickDist, RINK.PUCK_R + 0.5, RINK.H - RINK.PUCK_R - 0.5);
        puck.z = lerp(puck.z || 0, 0, 0.38);
      }
    } else {
      const handSign = o.hand === 'L' ? -1 : 1;
      const handleSide = o.puckHandleSide ?? 1.0; // +1 = Forehand, -1 = Backhand across body, up to ±1.82 on wide dekes
      const handleFwd = o.puckHandleFwd ?? 0.0;   // -0.85 pulled back on toe-drags .. +0.85 extended out front
      const oSpinProg = (o.finesseMove === 'spin_o_rama' && (o.finesseTimer || 0) > 0)
        ? clamp(1 - o.finesseTimer / Math.max(0.2, o.finesseTotal || 0.50), 0, 1)
        : 0;
      const oSpinFace = (o.facing || 0) + (oSpinProg > 0 ? (o.finesseDir || 1) * (oSpinProg * oSpinProg * (3 - 2 * oSpinProg)) * Math.PI * 2 : 0);
      const fx = Math.cos(oSpinFace);
      const fy = Math.sin(oSpinFace);
      const fwdDist = (3.65 + handleFwd * 0.72 + (1 - Math.min(1, Math.abs(handleSide))) * 0.30) * reachScale;
      const latDist = 2.42 * reachScale * handSign * handleSide;
      puck.x = clamp(o.x + fx * fwdDist + (-fy) * latDist, RINK.PUCK_R + 0.5, RINK.W - RINK.PUCK_R - 0.5);
      puck.y = clamp(o.y + fy * fwdDist + fx * latDist, RINK.PUCK_R + 0.5, RINK.H - RINK.PUCK_R - 0.5);
      puck.z = 0;
    }
    puck.vx = o.vx;
    puck.vy = o.vy;
    const cSpeed = Math.hypot(o.vx, o.vy);
    puck.trail.push({ x: puck.x, y: puck.y, z: puck.z || 0, speed: cSpeed, isShot: false, isSlapshot: false });
    if (puck.trail.length > 10) puck.trail.shift();
    return;
  }

  const findAttackerForShot = (atkTeam) => {
    const byShooter = puck.lastShooterId && state.players.find(pl => pl.id === puck.lastShooterId && pl.team === atkTeam);
    if (byShooter) return byShooter;
    const byPasser = puck.lastPasserId && state.players.find(pl => pl.id === puck.lastPasserId && pl.team === atkTeam);
    if (byPasser) return byPasser;
    if (Array.isArray(puck.assistChain) && puck.assistTeam === atkTeam && puck.assistChain.length > 0) {
      const lastId = puck.assistChain[puck.assistChain.length - 1];
      const byChain = state.players.find(pl => pl.id === lastId && pl.team === atkTeam);
      if (byChain) return byChain;
    }
    return state.players.find(pl => !pl.isGoalie && pl.team === atkTeam) || null;
  };

  const creditGoalieAndShooterForGoal = (scoringTeamKey) => {
    const defGoalie = state.players.find(pl => pl.isGoalie && pl.team !== scoringTeamKey && !isPlayerUnavailable(pl));
    if (!puck.sogCountedForShot) {
      state.stats.sog[scoringTeamKey]++;
      if (state.currentPeriodShots) state.currentPeriodShots[scoringTeamKey]++;
      const shooter = findAttackerForShot(scoringTeamKey);
      if (shooter) ensurePlayerGameStats(shooter).shots++;
      if (defGoalie) {
        const gs = ensurePlayerGameStats(defGoalie);
        gs.shotsAgainst++;
        gs.goalsAgainst++;
      }
      puck.sogCountedForShot = true;
    } else if (defGoalie) {
      const gs = ensurePlayerGameStats(defGoalie);
      if (gs.saves > 0) gs.saves--;
      gs.goalsAgainst++;
    }
  };

  const usePhysicsShots = state.shotModel !== 'classic';
  const subSteps = puck.isShot ? 6 : 4;
  const subDt = dt / subSteps;

  for (let s = 0; s < subSteps; s++) {
    const prevX = puck.x;
    const prevY = puck.y;

    puck.x += puck.vx * subDt;
    puck.y += puck.vy * subDt;
    if (puck.isShot) {
      puck.shotFlightAge = (puck.shotFlightAge || 0) + subDt;
    }

    // 3D Vertical Puck Physics (z, vz, gravity & ice settle)
    if ((puck.z || 0) > 0 || (puck.vz || 0) !== 0) {
      const gravZ = puck.isShot ? 14.0 : 24.0;
      puck.z = (puck.z || 0) + (puck.vz || 0) * subDt;
      puck.vz = (puck.vz || 0) - gravZ * subDt;
      if (puck.z <= 0) {
        puck.z = 0;
        puck.vz = Math.abs(puck.vz) > 3.5 ? -puck.vz * 0.24 : 0;
      }
    }

    const drag = Math.pow(0.58, subDt);
    puck.vx *= drag;
    puck.vy *= drag;

    const checkGoalCrossing = (crossedLeft) => {
      const scoringSide = crossedLeft ? rightTeamKey : leftTeamKey;
      const goalX = crossedLeft ? RINK.GOAL_LEFT_X : RINK.GOAL_RIGHT_X;
      const pz = puck.z || 0;

      if (usePhysicsShots && puck.isShot) {
        // 4.0 ft NHL/MEHL Crossbar & High-Over-Net physical height check!
        if (pz > 4.26) {
          if (!puck.missedWideLogged) {
            puck.missedWideLogged = true;
            puck.isShot = false;
            const shooter = findAttackerForShot(scoringSide);
            if (shooter) state.lastFrustration = { player: shooter, reason: 'Shot sailed over the crossbar!', ttl: 5.5 };
            onLog(`HIGH! ${shooter ? shooter.name + "'s" : 'The'} shot sails high over the crossbar! (No SOG)`, scoringSide);
          }
          // Pass above the 4-ft cage toward the end glass!
          puck.x = crossedLeft ? 8.6 : 191.4;
          return false;
        }
        if (pz >= 3.88 && pz <= 4.26) {
          const hitSpd = Math.hypot(puck.vx, puck.vy);
          if (state.sfx) state.sfx.postHit(hitSpd);
          const shooter = findAttackerForShot(scoringSide);
          if (shooter) state.lastFrustration = { player: shooter, reason: 'Rang the crossbar!', ttl: 6.5 };
          onLog(`CLANG! ${shooter ? shooter.name + ' rings' : 'Shot rings'} the crossbar! (No SOG)`, scoringSide, true);
          const defendingSide = crossedLeft ? leftTeamKey : rightTeamKey;
          if (Math.random() < 0.55) {
            (shooter && triggerQuoteEvent(state, {
              tag: 'shot_missed_close',
              actor: shooter,
              team: scoringSide,
              allowCoach: false,
              chance: 0.80
            })) || triggerQuoteEvent(state, {
              tag: 'defensive_relief',
              team: defendingSide,
              allowCoach: false,
              allowTeammates: true,
              chance: 0.78
            });
          } else {
            triggerQuoteEvent(state, {
              tag: 'defensive_relief',
              team: defendingSide,
              allowCoach: false,
              allowTeammates: true,
              chance: 0.80
            }) || (shooter && triggerQuoteEvent(state, {
              tag: 'shot_missed_close',
              actor: shooter,
              team: scoringSide,
              allowCoach: false,
              chance: 0.78
            }));
          }
          puck.isShot = false;
          puck.missedWideLogged = true;
          puck.x = crossedLeft ? goalX + 0.6 : goalX - 0.6;
          puck.vx = -puck.vx * 0.54;
          puck.vz = Math.abs(puck.vz || 0) * 0.35 + 4.5;
          return false;
        }
      }

      if (!usePhysicsShots && !(puck.z > 0.05)) {
        puck.z = 1.45;
        puck.vz = 0;
      }
      puck.lastGoalElevation = puck.z || 0;
      const shooter = findAttackerForShot(scoringSide);
      const defGoalie = state.players.find(pl => pl.isGoalie && pl.team !== scoringSide && !isPlayerUnavailable(pl));
      if (!defGoalie) {
        puck.lastGoalType = 'empty_net';
        onLog(
          `GOAL!! ${shooter ? shooter.name : 'Shooter'} buries it into the empty net!`,
          scoringSide,
          true
        );
        puck.leakyTrickle = false;
      } else if (puck.leakyTrickle) {
        puck.lastGoalType = 'leaky_trickle';
        onLog(
          `TRICKLES IN!! ${shooter ? shooter.name : 'Shooter'} blasts it through ${defGoalie.name} — got a piece, but it squeaks behind and crawls over the goal line!`,
          scoringSide,
          true
        );
        puck.leakyTrickle = false;
      } else if (
        usePhysicsShots &&
        (puck.aimFiveHole || (pz < 0.76 && Math.abs(puck.y - defGoalie.y) < 1.25))
      ) {
        puck.lastGoalType = 'five_hole';
        onLog(
          `FIVE-HOLE!! ${shooter ? shooter.name : 'Shooter'} slips it clean along the ice between ${defGoalie.name}'s pads!`,
          scoringSide,
          true
        );
      } else if (usePhysicsShots && pz >= 2.75) {
        puck.lastGoalType = pz >= 3.45 ? 'bar_down' : 'top_shelf';
        const cornerSide = puck.y < 50 ? 'top-left' : 'top-right';
        if (pz >= 3.45) {
          onLog(`BAR DOWN!! ${shooter ? shooter.name : 'Shooter'} roofs it right under the crossbar into the ${cornerSide} corner!`, scoringSide, true);
        } else {
          onLog(`TOP SHELF!! ${shooter ? shooter.name : 'Shooter'} picks the ${cornerSide} corner clean!`, scoringSide, true);
        }
      } else {
        puck.lastGoalType = pz < 1.15 ? 'low_corner' : 'mid_net';
      }
      puck.aimFiveHole = false;

      creditGoalieAndShooterForGoal(scoringSide);
      onGoal(scoringSide);
      return true;
    };

    if (prevX >= RINK.GOAL_LEFT_X - 0.4 && puck.x < RINK.GOAL_LEFT_X && puck.y > RINK.GOAL_Y_MIN + 0.45 && puck.y < RINK.GOAL_Y_MAX - 0.45) {
      if (checkGoalCrossing(true)) return;
    }
    if (prevX <= RINK.GOAL_RIGHT_X + 0.4 && puck.x > RINK.GOAL_RIGHT_X && puck.y > RINK.GOAL_Y_MIN + 0.45 && puck.y < RINK.GOAL_Y_MAX - 0.45) {
      if (checkGoalCrossing(false)) return;
    }

    // Detect missed shots sailing wide of the net across the goal line (No SOG)
    if (puck.isShot && !puck.missedWideLogged) {
      if (
        puck.shotTeam === rightTeamKey &&
        prevX >= RINK.GOAL_LEFT_X &&
        puck.x < RINK.GOAL_LEFT_X &&
        (puck.y < RINK.GOAL_Y_MIN - 0.65 || puck.y > RINK.GOAL_Y_MAX + 0.65)
      ) {
        puck.missedWideLogged = true;
        puck.isShot = false;
        const shooter = findAttackerForShot(rightTeamKey);
        if (shooter) state.lastFrustration = { player: shooter, reason: 'Missed an open look wide!', ttl: 4.8 };
        onLog(`WIDE! ${shooter ? shooter.name + "'s" : 'The'} shot sails wide of the net! (No SOG)`, rightTeamKey);
      } else if (
        puck.shotTeam === leftTeamKey &&
        prevX <= RINK.GOAL_RIGHT_X &&
        puck.x > RINK.GOAL_RIGHT_X &&
        (puck.y < RINK.GOAL_Y_MIN - 0.65 || puck.y > RINK.GOAL_Y_MAX + 0.65)
      ) {
        puck.missedWideLogged = true;
        puck.isShot = false;
        const shooter = findAttackerForShot(leftTeamKey);
        if (shooter) state.lastFrustration = { player: shooter, reason: 'Missed an open look wide!', ttl: 4.8 };
        onLog(`WIDE! ${shooter ? shooter.name + "'s" : 'The'} shot sails wide of the net! (No SOG)`, leftTeamKey);
      }
    }

    collidePuckWithGoals(puck, prevX, prevY, onLog, state.sfx);
    constrainCircleToRink(puck, 0.76, RINK.PUCK_R);

    const puckSpeed = Math.hypot(puck.vx, puck.vy);
    for (const p of state.players) {
      if (p.pickupCooldown > 0 || p.knockdownTimer > 0 || isPlayerUnavailable(p)) continue;

      if (p.isGoalie) {
        if (puck.beatGoalieId === p.id) continue;
        // Let shots aimed clearly wide of the goalposts sail wide rather than turning misses into saves!
        if (puck.isShot && puck.shotTeam !== p.team && Math.abs(puck.vx) > 10) {
          const gLineX = isLeftSide(p.team) ? RINK.GOAL_LEFT_X : RINK.GOAL_RIGHT_X;
          const dtToGoalLine = (gLineX - puck.x) / puck.vx;
          if (dtToGoalLine > -0.04 && dtToGoalLine < 0.55) {
            const predGoalY = puck.y + puck.vy * Math.max(0, dtToGoalLine);
            if (predGoalY < RINK.GOAL_Y_MIN - 0.70 || predGoalY > RINK.GOAL_Y_MAX + 0.70) {
              continue;
            }
          }
        }

        const refSkill = (p.skills && p.skills.reflexes) || p.ratings.reflexes || 80;
        const reflexAbility = clamp(refSkill / 100, 0.25, 1.0);
        let saveTriggered = false;
        let isDesperateStretch = false;
        let physicalZone = null;
        let savedY = puck.y;
        let savedZ = clamp(puck.z || 0, 0, 4.2);

        if (usePhysicsShots && puck.isShot && puck.shotTeam !== p.team && puckSpeed > 32) {
          // ==================================================================
          // PHYSICS-BASED 3D SILHOUETTE & REACTION SAVE ENGINE (Zero RNG Coin-Flip!)
          // ==================================================================
          // Evaluates only when the puck crosses the goalie's actual crease X-plane!
          const movingTowardMyNet = isLeftSide(p.team) ? puck.vx < -8 : puck.vx > 8;
          const planeDistX = Math.abs(puck.x - p.x);
          const crossedPlane =
            (prevX >= p.x && puck.x <= p.x) ||
            (prevX <= p.x && puck.x >= p.x) ||
            planeDistX <= RINK.PUCK_R + 0.95;

          if (!movingTowardMyNet || !crossedPlane) {
            continue;
          }

          // Interpolate exact Y & Z at the goalie's X-plane for sub-millimeter precision
          const segDx = puck.x - prevX;
          const frac = Math.abs(segDx) > 1e-4 ? clamp((p.x - prevX) / segDx, 0, 1) : 1;
          const hitY = lerp(prevY, puck.y, frac);
          const dy = Math.abs(hitY - p.y);
          const pz = clamp(puck.z || 0.18, 0, 5.5);
          savedY = hitY;
          savedZ = pz;

          // If puck is already higher than 4.26 ft, let it fly high over the net (not a save)
          if (pz > 4.26) {
            continue;
          }

          const posSkill = (p.skills && p.skills.positioning) || p.ratings.positioning || 82;
          const athSkill = (p.skills && p.skills.athleticism) || p.ratings.reflexes || 82;
          const refNorm = clamp(0.30 + (refSkill - 70) / 40, 0.24, 0.94);
          const posNorm = clamp(0.30 + (posSkill - 70) / 40, 0.24, 0.94);
          const athNorm = clamp(0.30 + (athSkill - 70) / 40, 0.24, 0.94);

          // Goalie gear size balance: pairs 1-to-1 with sizeInertia in goalie reaction/push tracking!
          const bodyW = clamp((p.build && p.build.widthScale) || 1.0, 0.97, 1.15);
          const bodyH = clamp(((p.build && p.build.heightFt) || 6.0) / 6.0, 0.96, 1.06);
          const sizeMetric = bodyW * 0.55 + bodyH * 0.45;
          const sizeInertia = Math.pow(sizeMetric, 0.10);
          const frameScale = Math.pow(sizeMetric, 0.10);

          const shooterEdge = clamp((puck.shooterSkillNorm || 0.5) - (refNorm * 0.60 + posNorm * 0.40), -0.30, 0.75);
          const isBreakaway = Boolean(puck.isBreakawayShot);
          const isHighDangerRelease = Boolean(isBreakaway || puck.shotIsOneTimer || puck.shotIsWrap);
          const originDist = puck.shotOriginDist || 28;
          const isCleanOutsideShot =
            !isHighDangerRelease &&
            originDist > 30 &&
            (puck.shotScreen || 0) < 0.18 &&
            (puck.dekeQuality || 0) < 0.08;

          const closeRangeScale = isBreakaway ? clamp((originDist - 6.0) / 16.0, 0.52, 1.0) : 1.0;
          const crossStress = clamp(puck.crossAngleRate || 0, 0, 1.4);
          const dekeQ = puck.dekeQuality || 0;
          const reactionDelay =
            (lerp(0.068, 0.030, refNorm * 0.72 + posNorm * 0.28) +
              (puck.shotScreen || 0) * 0.044 +
              dekeQ * (isBreakaway ? 0.046 : 0.058) +
              crossStress * 0.026 +
              (isHighDangerRelease ? Math.max(0, shooterEdge) * (isBreakaway ? 0.018 : 0.026) : 0)) *
            sizeInertia *
            closeRangeScale;
          const lungeSpan = 0.056 * sizeInertia * clamp(0.68 + 0.32 * closeRangeScale, 0.75, 1.0);
          const baseReadyExt = clamp(0.26 + 0.16 * posNorm + (isCleanOutsideShot ? 0.14 : 0) - (isBreakaway ? 0.06 : 0), 0.14, 0.54);
          const rawLunge = clamp(((puck.shotFlightAge || 0) - reactionDelay) / Math.max(0.030, lungeSpan), 0, 1);
          const lungeFrac = clamp(baseReadyExt + (1 - baseReadyExt) * rawLunge, 0, 1);

          // On a clean 1-on-0 breakaway or sharp cross-net angle shift, lateral movement prevents pre-sealing post-to-post!
          const breakawayTrim = isBreakaway
            ? clamp(1.0 - (dekeQ * 0.052 + Math.max(0, shooterEdge) * 0.055), 0.88, 0.99)
            : clamp(1.0 - crossStress * 0.036, 0.93, 1.0);

          // 1. Core Torso & Chest Protector (with realistic Five-Hole opening during lateral slides, angle shifts, dekes, mid-drop & head-on stick/pad gaps!)
          const coreW = (1.90 + 0.36 * posNorm) * frameScale * (isBreakaway ? 0.97 : 1.0);
          const shoulderH = clamp(3.20 + 0.14 * bodyH + 0.26 * posNorm, 3.20, 3.64);
          const fiveHoleHalfW = (0.46 + dekeQ * 0.24 + crossStress * 0.16) * (1.12 - posNorm * 0.36);
          const distFiveHoleScale = clamp((40.0 - originDist) / 18.0, 0.22, 1.0);
          const slideStress =
            (clamp((Math.abs(p.vy) - 11.5) / 13.5, 0, 1) * 0.24 +
              crossStress * 0.22 +
              dekeQ * 0.34 +
              (rawLunge < 0.40 && originDist < 25 ? 0.12 : 0)) *
            distFiveHoleScale;
          const fiveHoleGapProb = clamp(
            0.048 -
              posNorm * 0.030 +
              slideStress +
              (puck.shotScreen || 0) * 0.10 +
              Math.max(0, puckSpeed - 158) * 0.0009,
            0.016,
            0.48
          );
          const fiveHoleOpen =
            pz < 0.72 &&
            dy < fiveHoleHalfW &&
            Math.random() < fiveHoleGapProb;

          // 2. Modern NHL Butterfly Leg Pads Along the Ice (taller thigh-rise extending higher up the legs!)
          const padH = 1.46 + 0.18 * athNorm;
          const padW = (2.74 + (1.56 + 0.76 * athNorm) * lungeFrac) * frameScale * breakawayTrim;

          // 3. Active Glove / Blocker / Stick Extension (reaches up to the 3.88 ft crossbar so top corners aren't automatic!)
          const maxBarReach = isBreakaway ? 3.86 : 3.92;
          const reachH = Math.min(maxBarReach, 3.24 + (0.48 + 0.22 * refNorm) * lungeFrac);
          const highCornerTaper = clamp(1.0 - Math.max(0, pz - 2.48) * (isBreakaway ? 0.195 : 0.162), isBreakaway ? 0.70 : 0.75, 1.0);
          const reachW = (2.06 + (1.68 + 0.82 * refNorm) * lungeFrac) * highCornerTaper * frameScale * breakawayTrim;

          if (!fiveHoleOpen && dy <= coreW && pz <= shoulderH) {
            saveTriggered = true;
            physicalZone = 'core';
          } else if (!fiveHoleOpen && pz <= padH && dy <= padW) {
            saveTriggered = true;
            physicalZone = 'pad';
            isDesperateStretch = dy > padW - 0.78 || (Math.abs(p.vy) > 8.6 && dy > coreW + 0.85);
          } else if (pz > padH && pz <= reachH && dy <= reachW) {
            saveTriggered = true;
            physicalZone = 'glove';
            isDesperateStretch = dy > reachW - 0.75 || pz > 3.32;
          } else {
            // Puck physically beat the goalie's body, pads, and outstretched glove!
            puck.beatGoalieId = p.id;
            continue;
          }

          // 4. Head-On Read Mistake / Seven-Hole Whiff & Leaky Trickle-Through Physics!
          if (saveTriggered && puckSpeed > 105) {
            const onOuterSeam =
              dy > coreW * 0.62 ||
              (pz > 1.18 && pz < 2.36 && dy > coreW * 0.48);
            const whiffChance = clamp(
              0.020 -
                (refNorm * 0.5 + posNorm * 0.5) * 0.018 +
                (puck.shotScreen || 0) * 0.044 +
                crossStress * 0.028 +
                (puck.isSlapshot ? 0.010 : 0),
              0.004,
              0.058
            );
            if (onOuterSeam && Math.random() < whiffChance) {
              puck.beatGoalieId = p.id;
              continue;
            }

            const nearLeakSeam =
              (dy < 0.84 && pz < 1.28) ||
              (dy > coreW * 0.68 && pz < 2.18);
            const rebSkillLeak = (p.skills && p.skills.reboundCtrl) || p.ratings.reboundCtrl || 80;
            const rebNormLeak = clamp((rebSkillLeak - 68) / 32, 0.15, 0.96);
            const leakChance = clamp(
              0.036 -
                rebNormLeak * 0.024 +
                (puck.isSlapshot ? 0.018 : 0) +
                crossStress * 0.016 +
                (puck.shotScreen || 0) * 0.024,
              0.008,
              0.068
            );
            if (nearLeakSeam && (!isCleanOutsideShot || puck.isSlapshot) && Math.random() < leakChance) {
              const oppTeamLeak = isLeftSide(p.team) ? rightTeamKey : leftTeamKey;
              if (!puck.sogCountedForShot) {
                state.stats.sog[oppTeamLeak]++;
                if (state.currentPeriodShots) state.currentPeriodShots[oppTeamLeak]++;
                const leakShooter = findAttackerForShot(oppTeamLeak);
                if (leakShooter) ensurePlayerGameStats(leakShooter).shots++;
                const gsLeak = ensurePlayerGameStats(p);
                gsLeak.shotsAgainst++;
                gsLeak.saves++;
                puck.sogCountedForShot = true;
              }
              const dirToGoal = isLeftSide(p.team) ? -1 : 1;
              const trickleSpd = 6.2 + Math.random() * 8.8; // Slow crawl behind goalie toward goal line!
              puck.vx = dirToGoal * trickleSpd;
              puck.vy = clamp(puck.vy * 0.10 + (Math.random() - 0.5) * 2.4, -4.5, 4.5);
              puck.y = clamp(savedY, RINK.GOAL_Y_MIN + 0.68, RINK.GOAL_Y_MAX - 0.68);
              puck.z = 0.14;
              puck.vz = 2.0;
              puck.isShot = false;
              puck.isSlapshot = false;
              puck.beatGoalieId = p.id;
              puck.leakyTrickle = true;
              p.pickupCooldown = 0.80;
              p.saveType = 'butterfly';
              p.saveTimer = 0.78;
              p.aiTag = 'LEAKED!';
              if (state.sfx) state.sfx.save('butterfly', puckSpeed * 0.6, false);
              onLog(`OH! ${p.name} gets a piece of the blast, but it leaks behind toward the goal line!`, oppTeamLeak, true);
              continue;
            }
          }
        } else {
          // Classic Save Mode (or loose non-shot puck near crease)
          const reflexBonus = 2.18 * reflexAbility;
          const butterflyPadBonus = puck.isShot ? 0.41 : 0.18;
          const saveRadius = p.r + RINK.PUCK_R + 0.95 + reflexBonus + butterflyPadBonus;
          const d = Math.hypot(puck.x - p.x, puck.y - p.y);
          if (d < saveRadius) {
            const coreHit = d < p.r * 1.00;
            const slapPenalty = puck.isSlapshot ? 0.045 : 0.0;
            const dekePenalty = (puck.dekeQuality || 0) * 0.20;
            const saveProb = (coreHit
              ? clamp(0.90 + 0.09 * reflexAbility - dekePenalty * 0.38, 0.72, 0.99)
              : clamp(0.72 + 0.26 * reflexAbility - Math.max(0, puckSpeed - 89) * 0.0036 - dekePenalty, 0.40, 0.965)) - slapPenalty;

            if (puck.isShot && puck.shotTeam !== p.team && Math.random() >= saveProb) {
              puck.beatGoalieId = p.id;
              continue;
            }
            saveTriggered = true;
            physicalZone = coreHit ? 'core' : (puck.isShot && (puck.z || 0) > 1.1 ? 'glove' : 'pad');
            const pDirX = puck.vx / Math.max(puckSpeed, 1);
            const pDirY = puck.vy / Math.max(puckSpeed, 1);
            const crossOff = Math.abs((p.x - puck.x) * pDirY - (p.y - puck.y) * pDirX);
            const goalieSlideSpeed = Math.hypot(p.vx, p.vy);
            isDesperateStretch =
              puckSpeed > 82 &&
              ((goalieSlideSpeed > 6.5 && crossOff > 1.85) || d > saveRadius - 0.42);
          }
        }

        if (saveTriggered) {
          const oppTeam = isLeftSide(p.team) ? rightTeamKey : leftTeamKey;
          let shooterObj = null;
          if ((puck.isShot && puck.shotTeam === oppTeam && !puck.sogCountedForShot) ||
              (puck.lastTouchTeam === oppTeam && puckSpeed > 36 && !puck.sogCountedForShot)) {
            state.stats.sog[oppTeam]++;
            if (state.currentPeriodShots) state.currentPeriodShots[oppTeam]++;
            shooterObj = findAttackerForShot(oppTeam);
            if (shooterObj) ensurePlayerGameStats(shooterObj).shots++;
            const gs = ensurePlayerGameStats(p);
            gs.shotsAgainst++;
            gs.saves++;
            puck.sogCountedForShot = true;
          }
          if (isDesperateStretch && shooterObj) {
            state.lastFrustration = { player: shooterObj, reason: `Robbed by ${p.name}!`, ttl: 6.0 };
          }

          // Local lateral offset relative to goalie's facing: <= 0 = Catching Glove side (-Z), > 0 = Blocker side (+Z)
          const localSide = isLeftSide(p.team) ? (savedY - p.y) : (p.y - savedY);
          const isRealShot = Boolean(puck.isShot || puckSpeed > 38);
          const isGloveReach = isRealShot && (
            (physicalZone === 'glove' && localSide <= 0.85) ||
            (savedZ >= 1.05 && localSide <= -0.68)
          );
          const isBodyChestHit = isRealShot && !isGloveReach && (
            (physicalZone === 'core' && savedZ >= 0.65) ||
            (physicalZone === 'glove' && localSide > 0.85 && Math.abs(localSide) <= 2.35)
          );

          const rebSkill = (p.skills && p.skills.reboundCtrl) || p.ratings.reboundCtrl || 80;
          const rebAbility = clamp(0.70 + (rebSkill - 70) / 110, 0.66, 0.96);
          const rawHold = puckSpeed < 78
            ? clamp(0.94 * rebAbility + 0.04, 0.44, 0.92)
            : clamp(0.84 * rebAbility + 0.04, 0.28, 0.85);
          // Catching-glove shots & chest-protector blasts are grabbed/absorbed cleanly far more often than low leg-pad kicks!
          const zoneHoldMult = isGloveReach ? 1.18 : (isBodyChestHit ? 1.16 : (physicalZone === 'pad' ? 0.56 : 0.90));
          const holdProb = clamp((puck.isSlapshot ? rawHold * 0.76 : rawHold) * zoneHoldMult, 0.16, 0.94);
          const wasSlap = Boolean(puck.isSlapshot);
          p.saveSide = savedY >= p.y ? 1 : -1;

          const gAth = (p.skills && p.skills.athleticism) || p.ratings.reflexes || 80;
          const isAthleticRecovery = gAth >= 94 && (Math.abs(p.vy) > 6.5 || Math.abs(savedY - p.y) > 1.85);
          const showAcrobatic = isDesperateStretch || isAthleticRecovery;
          const heldAcroChance = gAth >= 94 ? 0.36 : 0.18;
          const rebAcroChance = gAth >= 94 ? 0.40 : 0.22;

          const isDelayedPenGoalieSave = Boolean(
            state.delayedPenalty && state.delayedPenalty.team === p.team
          );
          if (Math.random() < holdProb) {
            puck.leakyTrickle = false;
            puck.aimFiveHole = false;
            assignPuckTo(p, state, onLog);
            const roll = Math.random();
            if (showAcrobatic && roll < heldAcroChance) {
              if (savedZ >= 0.80 || isGloveReach || Math.random() < 0.56) {
                p.saveType = 'windmill';
                p.saveTimer = 1.05;
                p.saveCatchZ = clamp(savedZ > 0.75 ? savedZ : 2.55, 1.85, 3.60);
                p.saveCatchSide = clamp(localSide, -3.2, 1.0);
                p.aiTag = 'WINDMILL SAVE!';
                onLog(`HIGHLIGHT REEL! ${p.name} drops into the full splits and flashes a dramatic windmill glove save!`, p.team, true);
              } else {
                p.saveType = 'sprawl';
                p.saveTimer = 1.00;
                p.saveCatchZ = 0.08;
                p.saveCatchSide = clamp(localSide, -2.5, 2.5);
                p.aiTag = 'DIVING SAVE!';
                onLog(`DESPERATION SAVE! ${p.name} dives full-stretch across the crease to smother it!`, p.team, true);
              }
              if (onSignificantSave && !isDelayedPenGoalieSave) {
                onSignificantSave({ goalie: p, saveType: p.saveType, held: true });
              }
            } else if (isGloveReach || (!usePhysicsShots && isRealShot && localSide <= 0.45 && roll < 0.48)) {
              p.saveType = 'glove';
              p.saveTimer = 0.96;
              p.saveCatchZ = clamp(savedZ > 0.75 ? savedZ : 2.30, 1.40, 3.55);
              p.saveCatchSide = clamp(localSide, -3.2, 1.15);
              p.aiTag = 'GLOVE SAVE!';
              if (puckSpeed > 38) {
                onLog(`FLASHING GLOVE! ${p.name} snags the ${wasSlap ? 'slapshot' : 'shot'} cleanly in the webbing!`, p.team);
              }
              if (onSignificantSave && !isDelayedPenGoalieSave && (wasSlap || puckSpeed >= 104) && savedZ >= 2.55) {
                onSignificantSave({ goalie: p, saveType: 'glove', held: true });
              }
            } else if (isBodyChestHit || (isRealShot && savedZ >= 0.72 && roll < 0.80) || (!usePhysicsShots && isRealShot && roll < 0.78)) {
              p.saveType = 'chest';
              p.saveTimer = 0.96;
              p.saveCatchZ = clamp(savedZ > 0.70 ? savedZ : 1.95, 1.45, 2.65);
              p.saveCatchSide = clamp(localSide, -1.2, 1.2);
              p.aiTag = 'BODY SAVE!';
              if (puckSpeed > 38) {
                onLog(`BODY SAVE! ${p.name} absorbs the ${wasSlap ? 'blistering slapshot' : 'shot'} square in the chest — no rebound!`, p.team);
              }
            } else {
              p.saveType = 'butterfly';
              p.saveTimer = 0.95;
              p.saveCatchZ = 0.05;
              p.saveCatchSide = 0;
              p.aiTag = 'BUTTERFLY!';
              if (puckSpeed > 44) onLog(`Butterfly SAVE by ${p.name} — drops low and covers it against the pads!`, p.team);
            }
            p.heldSaveType = p.saveType;
            puck.z = p.saveCatchZ;
          } else {
            // ================================================================
            // TRUE 3D SURFACE-NORMAL VECTOR-REFLECTED REBOUND PHYSICS
            // ================================================================
            const outDir = isLeftSide(p.team) ? 1 : -1;
            const inSpd = Math.max(1, puckSpeed);
            const inUx = puck.vx / inSpd;
            const inUy = puck.vy / inSpd;
            const latOffset = savedY - p.y;
            const latNorm = clamp(latOffset / 2.4, -1.15, 1.15);
            const sideSignY =
              Math.abs(latOffset) > 0.20
                ? Math.sign(latOffset)
                : (Math.abs(inUy) > 0.12 ? Math.sign(inUy) : (savedY < 50 ? -1 : 1));

            const roll = Math.random();
            const isAcroReb = showAcrobatic && roll < rebAcroChance;
            const isBlockerReb =
              !isAcroReb &&
              ((savedZ >= 1.05 && localSide > 0.25) ||
                (savedZ >= 1.38 && roll >= 0.46) ||
                (physicalZone === 'glove' && roll >= 0.62));
            const isChestBobble =
              !isAcroReb &&
              !isBlockerReb &&
              physicalZone === 'core' &&
              savedZ >= 0.72 &&
              roll < 0.72;

            puck.isShot = false;
            puck.isSlapshot = false;
            puck.leakyTrickle = false;
            puck.aimFiveHole = false;
            p.pickupCooldown = isChestBobble ? 0.44 : 0.36;

            if (isChestBobble) {
              // Heavy shot cushions off chest protector and drops live in front of the crease/low slot!
              const baseOutAng = outDir > 0 ? 0 : Math.PI;
              const bobbleSpread = clamp(latNorm * 0.48 + (Math.random() - 0.5) * 0.62, -0.92, 0.92);
              const rebAng = baseOutAng + bobbleSpread * outDir;
              const rebSpeed = clamp(puckSpeed * 0.11 + 7.5 + Math.random() * 6.5, 11, 24);
              puck.vx = Math.cos(rebAng) * rebSpeed + p.vx * 0.20;
              puck.vy = Math.sin(rebAng) * rebSpeed + p.vy * 0.22;
              puck.z = clamp(savedZ * 0.58, 0.65, 1.90);
              puck.vz = 1.6 + Math.random() * 2.2;
              p.saveType = 'chest';
              p.saveTimer = 0.72;
              p.aiTag = 'REBOUND!';
              onLog(`JUICY REBOUND! ${p.name} fights off the blast with the chest protector — loose puck right in the slot!`, p.team);
            } else if (isBlockerReb) {
              // Crisp high-restitution blocker punch angling puck up and out toward the boards/glass!
              const steerTilt = clamp(lerp(0.56, 1.06, rebAbility) + Math.abs(latNorm) * 0.18 + (Math.random() - 0.5) * 0.22, 0.38, 1.18);
              const nx = outDir * Math.cos(steerTilt);
              const ny = sideSignY * Math.sin(steerTilt);
              const rebSpeed = clamp(puckSpeed * lerp(0.39, 0.30, rebAbility * 0.5) + (wasSlap ? 6 : 0), 34, 70);
              puck.vx = nx * rebSpeed;
              puck.vy = ny * rebSpeed + p.vy * 0.18;
              puck.z = clamp(savedZ > 0.65 ? savedZ : 1.85, 0.85, 3.45);
              puck.vz = clamp((puck.vz || 0) * 0.22 + 3.6 + Math.random() * 4.2, 2.6, 9.2);
              p.saveType = 'blocker';
              p.saveTimer = 0.76;
              p.aiTag = 'BLOCKER SAVE';
              onLog(`Blocker SAVE by ${p.name} — punched cleanly off the waffleboard toward the boards!`, p.team);
            } else {
              // Pad Kick / Butterfly / Acrobatic Pad Reflection using actual incoming vector + pad angle!
              const controlFactor = isAcroReb || isDesperateStretch ? 0.55 : lerp(0.58, 1.08, rebAbility);
              const padTilt = clamp(
                (0.16 + Math.abs(latNorm) * 0.54) * controlFactor + (Math.random() - 0.5) * 0.24,
                0.06,
                1.04
              );
              const nx = outDir * Math.cos(padTilt);
              const ny = sideSignY * Math.sin(padTilt);
              const dotIN = inUx * nx + inUy * ny;
              let rx = dotIN < -0.05 ? inUx - 2 * dotIN * nx : nx;
              let ry = dotIN < -0.05 ? inUy - 2 * dotIN * ny : ny;
              if (rx * outDir < 0.24) {
                rx = outDir * 0.34;
              }
              const rMag = Math.hypot(rx, ry) || 1;
              rx /= rMag;
              ry /= rMag;
              const rebSpeed = clamp(
                puckSpeed * lerp(0.41, 0.26, rebAbility) + (wasSlap ? 7 : 0),
                26,
                65
              );
              puck.vx = rx * rebSpeed;
              puck.vy = ry * rebSpeed + p.vy * 0.20;

              if (isAcroReb) {
                const despRoll = Math.random();
                if (despRoll < 0.44) {
                  p.saveType = 'stack';
                  p.saveTimer = 0.98;
                  p.aiTag = 'TWO-PAD STACK!';
                  onLog(`WHAT A STOP! ${p.name} throws a dramatic two-pad stack across the goal mouth!`, p.team, true);
                } else if (despRoll < 0.76) {
                  p.saveType = 'sprawl';
                  p.saveTimer = 0.95;
                  p.aiTag = 'DIVING STOP!';
                  onLog(`DESPERATION LUNGE! ${p.name} dives flat across the crease to rob a sure goal!`, p.team, true);
                } else {
                  p.saveType = 'windmill';
                  p.saveTimer = 0.96;
                  p.aiTag = 'FULL SPLITS!';
                  onLog(`UNBELIEVABLE! ${p.name} kicks out into the full splits for a desperation pad stop!`, p.team, true);
                }
                puck.z = clamp(savedZ, 0.08, 1.35);
                puck.vz = clamp(1.2 + Math.random() * 1.8, 1.0, 3.4);
                if (onSignificantSave && !isDelayedPenGoalieSave && (wasSlap || puckSpeed >= 96)) {
                  onSignificantSave({ goalie: p, saveType: p.saveType, held: false });
                }
              } else if (roll < 0.58) {
                p.saveType = 'butterfly';
                p.saveTimer = 0.92;
                p.aiTag = 'BUTTERFLY!';
                puck.z = clamp(savedZ * 0.6, 0.04, 0.75);
                puck.vz = 0.55 + Math.random() * 0.95;
                const intoSlot = Math.abs(ry) < 0.48;
                onLog(
                  intoSlot
                    ? `${p.name} kicks out the butterfly pad — live rebound bounces back into the slot!`
                    : `${p.name} drops into a wide butterfly and angles the pad rebound toward the boards!`,
                  p.team
                );
              } else {
                p.saveType = 'kick';
                p.saveTimer = 0.78;
                p.aiTag = 'KICK SAVE!';
                puck.z = clamp(savedZ * 0.5, 0.04, 0.60);
                puck.vz = 0.50 + Math.random() * 0.85;
                onLog(`Kick SAVE by ${p.name} — lower pad fires out to turn the shot aside!`, p.team);
              }
            }
          }
          if (isDelayedPenGoalieSave && state.delayedPenalty) {
            state.delayedPenalty.pendingSaveWhistleTimer = Math.max(
              state.delayedPenalty.pendingSaveWhistleTimer || 0,
              0.56
            );
          }
          if (puckSpeed > 26 && state.sfx) {
            state.sfx.save(p.saveType, puckSpeed, wasSlap);
          }
          if (wasSlap || puckSpeed > 78 || p.saveType === 'glove') {
            triggerQuoteEvent(state, {
              tag: 'big_save',
              actor: p,
              team: p.team,
              allowCoach: true,
              allowTeammates: true,
              chance: 0.62
            });
          }
          return;
        }
      } else {
        // Let high lofted blocker clears/lob pucks descend below shoulder height before a skater's stick blade snaps them to the ice
        if (!puck.isShot && (puck.z || 0) > 2.10) continue;
        const isOpponentPassOrShot = Boolean(puck.lastTouchTeam && puck.lastTouchTeam !== p.team && puckSpeed > 22);
        const chkSkill = getEffectiveSkill(p, 'checking', p.ratings.defense || 80);
        const defAbility = clamp(chkSkill / 100, 0.25, 1.35);
        const reach = isOpponentPassOrShot
          ? p.r + RINK.PUCK_R + 0.80 + 1.10 * defAbility
          : p.r + RINK.PUCK_R + 2.45;
        const d = Math.hypot(puck.x - p.x, puck.y - p.y);

        if (d < reach) {
          if (puck.isShot && puck.shotTeam !== p.team && puckSpeed > 82) {
            const defAng = Math.atan2(puck.y - p.y, puck.x - p.x) + (Math.random() - 0.5) * 0.8;
            puck.vx = Math.cos(defAng) * 32;
            puck.vy = Math.sin(defAng) * 32;
            puck.vz = clamp(1.2 + Math.random() * 2.2, 1.0, 3.6);
            puck.isShot = false;
            puck.isSlapshot = false;
            p.pickupCooldown = 0.35;
            p.aiTag = 'BLOCK!';
            if (state.sfx) state.sfx.save('blocker', puckSpeed, false);
            onLog(`${p.name} sacrifices the body to block the ${puckSpeed > 108 ? 'slapshot' : 'shot'}!`, p.team);
            triggerQuoteEvent(state, {
              tag: 'defensive_stop',
              actor: p,
              team: p.team,
              allowCoach: true,
              chance: 0.65
            });
            return;
          }

          if (isOpponentPassOrShot && puckSpeed > 40) {
            const bulletFactor = puckSpeed > 98 ? clamp(1.0 - (puckSpeed - 98) / 145, 0.42, 1.0) : 1.0;
            const intProb = clamp(0.52 * defAbility * bulletFactor, 0.08, 0.72);
            if (Math.random() > intProb) {
              p.pickupCooldown = 0.32;
              continue;
            }
            state.stats.steals[p.team]++;
            onLog(`${p.name} intercepts the pass!`, p.team);
            triggerQuoteEvent(state, {
              tag: 'takeaway',
              actor: p,
              team: p.team,
              allowCoach: true,
              chance: 0.55
            });
          }

          assignPuckTo(p, state, onLog);
          return;
        }
      }
    }
  }

  const finalSpeed = Math.hypot(puck.vx, puck.vy);
  puck.trail.push({
    x: puck.x,
    y: puck.y,
    z: puck.z || 0,
    speed: finalSpeed,
    isShot: Boolean(puck.isShot),
    isSlapshot: Boolean(puck.isSlapshot)
  });
  if (puck.trail.length > 18) puck.trail.shift();
}
