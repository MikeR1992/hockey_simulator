// ============================================================================
// ai.js — Rule-Based Utility AI, 8-Team Rosters & Linear Ability Scaling
// ============================================================================

export const RINK = {
  W: 200,
  H: 100,
  CORNER_R: 26,
  GOAL_LEFT_X: 14,
  GOAL_RIGHT_X: 186,
  GOAL_Y_MIN: 43.2,
  GOAL_Y_MAX: 56.8,
  SKATER_R: 3.35,
  GOALIE_R: 3.55,
  PUCK_R: 0.56
};

export const FACEOFF_DOTS = {
  center:  { x: 100, y: 50, name: 'Center Ice' },
  leftTop:  { x: 38,  y: 28, name: 'Left Zone (Top Circle)' },
  leftBot:  { x: 38,  y: 72, name: 'Left Zone (Bottom Circle)' },
  rightTop: { x: 162, y: 28, name: 'Right Zone (Top Circle)' },
  rightBot: { x: 162, y: 72, name: 'Right Zone (Bottom Circle)' },
  // Aliases for compatibility
  blueTop: { x: 38,  y: 28, name: 'Left Zone (Top Circle)' },
  blueBot: { x: 38,  y: 72, name: 'Left Zone (Bottom Circle)' },
  redTop:  { x: 162, y: 28, name: 'Right Zone (Top Circle)' },
  redBot:  { x: 162, y: 72, name: 'Right Zone (Bottom Circle)' }
};

export const TEAM_ORDER = ['blue', 'red', 'green', 'yellow', 'cyan', 'purple', 'black', 'white'];

export const TEAM_PALETTES = {
  blue: {
    label: 'Team Blue', short: 'BLUE',
    skater: 0x2563eb, goalie: 0x1d4ed8, helmet: 0x1e40af, pants: 0x0f172a, secondary: 0xfbbf24, trim: 0xf8fafc,
    hex: '#2563eb', goalieHex: '#1d4ed8', secondaryHex: '#fbbf24', trimHex: '#f8fafc', jerseyPattern: 'royal_yoke',
    textHex: '#ffffff', strokeHex: '#ffffff',
    pillBorder: 'transparent', lineRgba: 'rgba(37, 99, 235, 0.34)', dotHex: '#2563eb'
  },
  red: {
    label: 'Team Red', short: 'RED',
    skater: 0xdc2626, goalie: 0xb91c1c, helmet: 0x991b1b, pants: 0x18181b, secondary: 0xfef08a, trim: 0x111827,
    hex: '#dc2626', goalieHex: '#b91c1c', secondaryHex: '#fef08a', trimHex: '#111827', jerseyPattern: 'heritage_triple',
    textHex: '#ffffff', strokeHex: '#ffffff',
    pillBorder: 'transparent', lineRgba: 'rgba(220, 38, 38, 0.34)', dotHex: '#dc2626'
  },
  green: {
    label: 'Team Green', short: 'GREEN',
    skater: 0x16a34a, goalie: 0x15803d, helmet: 0x166534, pants: 0x0f1f14, secondary: 0xfde047, trim: 0xf8fafc,
    hex: '#16a34a', goalieHex: '#15803d', secondaryHex: '#fde047', trimHex: '#f8fafc', jerseyPattern: 'chevron_band',
    textHex: '#ffffff', strokeHex: '#ffffff',
    pillBorder: 'transparent', lineRgba: 'rgba(22, 163, 74, 0.34)', dotHex: '#16a34a'
  },
  yellow: {
    label: 'Team Yellow', short: 'YELLOW',
    skater: 0xeab308, goalie: 0xca8a04, helmet: 0xa16207, pants: 0x1c1917, secondary: 0x14532d, trim: 0xf8fafc,
    hex: '#eab308', goalieHex: '#ca8a04', secondaryHex: '#14532d', trimHex: '#f8fafc', jerseyPattern: 'royal_yoke',
    textHex: '#0f172a', strokeHex: '#1e293b',
    pillBorder: 'transparent', lineRgba: 'rgba(202, 138, 4, 0.42)', dotHex: '#eab308'
  },
  cyan: {
    label: 'Team Cyan', short: 'CYAN',
    skater: 0x06b6d4, goalie: 0x0891b2, helmet: 0x0e7490, pants: 0x0f172a, secondary: 0xe2e8f0, trim: 0x1e3a8a,
    hex: '#06b6d4', goalieHex: '#0891b2', secondaryHex: '#e2e8f0', trimHex: '#1e3a8a', jerseyPattern: 'chevron_band',
    textHex: '#0f172a', strokeHex: '#ffffff',
    pillBorder: 'transparent', lineRgba: 'rgba(8, 145, 178, 0.38)', dotHex: '#06b6d4'
  },
  purple: {
    label: 'Team Purple', short: 'PURPLE',
    skater: 0x9333ea, goalie: 0x7e22ce, helmet: 0x6b21a8, pants: 0x181124, secondary: 0xfbbf24, trim: 0xf8fafc,
    hex: '#9333ea', goalieHex: '#7e22ce', secondaryHex: '#fbbf24', trimHex: '#f8fafc', jerseyPattern: 'chest_sash',
    textHex: '#ffffff', strokeHex: '#ffffff',
    pillBorder: 'transparent', lineRgba: 'rgba(147, 51, 234, 0.34)', dotHex: '#9333ea'
  },
  black: {
    label: 'Team Black', short: 'BLACK',
    skater: 0x1f242d, goalie: 0x151921, helmet: 0x11141b, pants: 0x090b0f, secondary: 0xd97706, trim: 0xe2e8f0,
    hex: '#1f242d', goalieHex: '#151921', secondaryHex: '#d97706', trimHex: '#e2e8f0', jerseyPattern: 'armor_trim',
    textHex: '#f8fafc', strokeHex: '#cbd5e1',
    pillBorder: '#475569', lineRgba: 'rgba(30, 41, 59, 0.42)', dotHex: '#475569'
  },
  white: {
    label: 'Team White', short: 'WHITE',
    skater: 0xf8fafc, goalie: 0xf1f5f9, helmet: 0xe2e8f0, pants: 0x1e293b, secondary: 0x1e293b, trim: 0xd97706,
    hex: '#f1f5f9', goalieHex: '#e2e8f0', secondaryHex: '#1e293b', trimHex: '#d97706', jerseyPattern: 'classic_twin',
    textHex: '#0f172a', strokeHex: '#334155',
    pillBorder: '#94a3b8', lineRgba: 'rgba(71, 85, 105, 0.38)', dotHex: '#f8fafc'
  }
};

function parseHexToInt(hexStr, fallback = 0x2563eb) {
  if (typeof hexStr === 'number') return hexStr;
  if (typeof hexStr !== 'string') return fallback;
  const trimmed = hexStr.trim();
  if (trimmed.includes(',')) {
    const parts = trimmed.split(',').map(x => parseInt(x.trim(), 10));
    if (parts.length >= 3 && parts.slice(0, 3).every(n => !Number.isNaN(n))) {
      const r = clamp(parts[0], 0, 255);
      const g = clamp(parts[1], 0, 255);
      const b = clamp(parts[2], 0, 255);
      return (r << 16) | (g << 8) | b;
    }
  }
  const cleaned = trimmed.replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return fallback;
  return parseInt(cleaned, 16);
}

function darkenHex(hexInt, factor = 0.82) {
  const r = Math.max(0, Math.min(255, Math.round(((hexInt >> 16) & 255) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(((hexInt >> 8) & 255) * factor)));
  const b = Math.max(0, Math.min(255, Math.round((hexInt & 255) * factor)));
  return (r << 16) | (g << 8) | b;
}

function intToHexStr(hexInt) {
  return `#${(hexInt >>> 0).toString(16).padStart(6, '0')}`;
}

function hexLuminance(hexInt) {
  const r = ((hexInt >> 16) & 255) / 255;
  const g = ((hexInt >> 8) & 255) / 255;
  const b = (hexInt & 255) / 255;
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

const JERSEY_PATTERNS = ['royal_yoke', 'heritage_triple', 'chevron_band', 'chest_sash', 'armor_trim', 'classic_twin'];

function buildPaletteEntry(teamId, spec = {}, isAlt = false) {
  const primaryInt = parseHexToInt(spec.primary || spec.hex || '#2563eb', 0x2563eb);
  const goalieInt = spec.goalie ? parseHexToInt(spec.goalie, darkenHex(primaryInt, 0.86)) : darkenHex(primaryInt, 0.86);
  const lum = hexLuminance(primaryInt);
  const isLight = lum > 0.64;
  const isVeryDark = lum < 0.14;
  const helmetInt = spec.helmet
    ? parseHexToInt(spec.helmet, darkenHex(primaryInt, 0.76))
    : (isLight && spec.secondary ? parseHexToInt(spec.secondary, 0x1e293b) : darkenHex(primaryInt, 0.76));
  const pantsInt = spec.pants ? parseHexToInt(spec.pants, 0x0f172a) : 0x0f172a;
  const defaultSecHex = isLight ? '#1e293b' : (isVeryDark ? '#d97706' : '#fbbf24');
  const defaultTrimHex = isLight ? '#d97706' : '#f8fafc';
  const secInt = parseHexToInt(spec.secondary || spec.secondaryHex || defaultSecHex, 0xfbbf24);
  const trimInt = parseHexToInt(spec.trim || spec.trimHex || defaultTrimHex, 0xf8fafc);
  const collarInt = spec.collar || spec.collarHex
    ? parseHexToInt(spec.collar || spec.collarHex, secInt)
    : secInt;
  const r = (primaryInt >> 16) & 255;
  const g = (primaryInt >> 8) & 255;
  const b = primaryInt & 255;

  let hash = 0;
  const idStr = String(teamId);
  for (let i = 0; i < idStr.length; i++) hash = (hash * 31 + idStr.charCodeAt(i)) >>> 0;
  const pattern = spec.jerseyPattern || spec.pattern || JERSEY_PATTERNS[hash % JERSEY_PATTERNS.length];

  return {
    label: spec.label || spec.name || String(teamId),
    short: (spec.short || spec.abbrev || String(teamId).slice(0, 4)).toUpperCase(),
    isAlternate: Boolean(isAlt),
    skater: primaryInt,
    goalie: goalieInt,
    helmet: helmetInt,
    pants: pantsInt,
    secondary: secInt,
    trim: trimInt,
    collar: collarInt,
    hex: intToHexStr(primaryInt),
    goalieHex: intToHexStr(goalieInt),
    secondaryHex: intToHexStr(secInt),
    trimHex: intToHexStr(trimInt),
    collarHex: intToHexStr(collarInt),
    numberFill: spec.numberFill || null,
    numberStroke: spec.numberStroke || null,
    jerseyPattern: pattern,
    textHex: spec.textHex || (isLight ? '#0f172a' : '#ffffff'),
    strokeHex: spec.strokeHex || (isLight ? '#334155' : '#ffffff'),
    pillBorder: isLight ? '#94a3b8' : (isVeryDark ? '#475569' : 'transparent'),
    lineRgba: isLight ? 'rgba(71, 85, 105, 0.40)' : `rgba(${r}, ${g}, ${b}, 0.38)`,
    dotHex: isVeryDark ? '#64748b' : intToHexStr(primaryInt),
    logoUrl: spec.logo || spec.logoUrl || null
  };
}

function buildAutoAltSpec(mainEntry) {
  const mainLum = hexLuminance(mainEntry.skater);
  const secLum = hexLuminance(mainEntry.secondary);
  if (mainLum < 0.48) {
    // Dark or medium-dark main jersey -> crisp heritage cream/silver/secondary light alternate!
    const altPrimary = secLum > 0.58 ? mainEntry.secondaryHex : '#f4efe2';
    const altSec = mainEntry.hex;
    const altTrim = secLum <= 0.58 ? mainEntry.secondaryHex : mainEntry.trimHex;
    return {
      label: mainEntry.label,
      short: mainEntry.short,
      primary: altPrimary,
      secondary: altSec,
      trim: altTrim,
      collar: altSec,
      helmet: mainEntry.helmet,
      pants: mainEntry.pants,
      jerseyPattern: mainEntry.jerseyPattern,
      logoUrl: mainEntry.logoUrl
    };
  }
  // Light/bright main jersey -> bold dark secondary/navy/charcoal alternate!
  const altPrimary = secLum < 0.38 ? mainEntry.secondaryHex : '#162235';
  return {
    label: mainEntry.label,
    short: mainEntry.short,
    primary: altPrimary,
    secondary: mainEntry.hex,
    trim: '#f8fafc',
    collar: mainEntry.hex,
    helmet: parseHexToInt(altPrimary, 0x162235),
    pants: mainEntry.pants,
    jerseyPattern: mainEntry.jerseyPattern,
    logoUrl: mainEntry.logoUrl
  };
}

export const TEAM_ALT_PALETTES = {};
for (const baseKey of TEAM_ORDER) {
  const basePal = TEAM_PALETTES[baseKey];
  if (basePal) {
    TEAM_ALT_PALETTES[baseKey] = buildPaletteEntry(baseKey, buildAutoAltSpec(basePal), true);
  }
}

export function registerTeamPalette(teamId, spec = {}, altSpec = null) {
  if (!teamId) return TEAM_PALETTES.blue;
  const entry = buildPaletteEntry(teamId, spec, false);
  TEAM_PALETTES[teamId] = entry;
  if (altSpec) {
    TEAM_ALT_PALETTES[teamId] = buildPaletteEntry(
      teamId,
      { label: entry.label, short: entry.short, logoUrl: entry.logoUrl, ...altSpec },
      true
    );
  } else if (TEAM_ALT_PALETTES[teamId]) {
    TEAM_ALT_PALETTES[teamId].label = entry.label;
    TEAM_ALT_PALETTES[teamId].short = entry.short;
    if (entry.logoUrl) TEAM_ALT_PALETTES[teamId].logoUrl = entry.logoUrl;
  } else {
    TEAM_ALT_PALETTES[teamId] = buildPaletteEntry(teamId, buildAutoAltSpec(entry), true);
  }
  return entry;
}

export function getTeamPalette(teamId, useAlt = false) {
  if (useAlt && TEAM_ALT_PALETTES[teamId]) return TEAM_ALT_PALETTES[teamId];
  return TEAM_PALETTES[teamId] || TEAM_PALETTES.blue;
}

function hexToHslStats(hexInt) {
  const r = ((hexInt >> 16) & 255) / 255;
  const g = ((hexInt >> 8) & 255) / 255;
  const b = (hexInt & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const l = (max + min) * 0.5;
  let h = 0;
  let s = 0;
  if (d > 1e-5) {
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  return { r, g, b, h, s, l, c: d, lum };
}

function perceptualJerseyDist(a, b) {
  const dr = a.r - b.r;
  const dg = a.g - b.g;
  const db = a.b - b.b;
  // Redmean-inspired perceptual distance normalized to ~[0..1.73]
  return Math.sqrt(0.30 * dr * dr + 0.59 * dg * dg + 0.11 * db * db) * 1.732;
}

/**
 * Determines whether two jersey palettes are hard to distinguish on the ice:
 *  - Both sweaters are very dark (`lum < 0.235`), OR
 *  - Both sweaters share the same color family / close hue (e.g. two shades of green, two reds, two golds, two blues), OR
 *  - Very close overall perceptual color (e.g. warm silver-grey vs stone-ivory), while allowing two distinct light colors!
 */
export function areTeamPalettesClashing(palA, palB) {
  if (!palA || !palB) return false;
  const a = hexToHslStats(palA.skater);
  const b = hexToHslStats(palB.skater);

  // 1. Both jerseys are extremely dark (e.g. charcoal-black vs midnight navy or dark forest green)
  if (a.lum < 0.235 && b.lum < 0.235) return true;

  // 2. Direct perceptual RGB/luminance closeness (e.g. stone-ivory vs warm silver-grey, or identical colors)
  const pDist = perceptualJerseyDist(a, b);
  if (pDist < 0.34) return true;

  // 3. Same color family among chromatic jerseys (chroma `c = max - min > 0.18` avoids pale cream/ivory false-matching gold/orange!)
  if (a.c > 0.18 && b.c > 0.18) {
    let dHue = Math.abs(a.h - b.h);
    if (dHue > 180) dHue = 360 - dHue;
    if (dHue <= 34 && Math.abs(a.lum - b.lum) < 0.54) return true;
    // Green-to-Teal overlap (e.g. Mirkwood green vs Lake-Town deep teal)
    if (dHue <= 54 && a.lum < 0.42 && b.lum < 0.42 && Math.abs(a.lum - b.lum) < 0.20) return true;
  }

  return false;
}

/**
 * Ensures `state.altJerseySides = { left: boolean, right: boolean }` is resolved once per match:
 *  - Always defaults to `{ left: false, right: false }` (Main vs Main) unless the two Main jerseys clash!
 *  - On a clash, picks ONE of the two teams at random to wear its Secondary/Alternate jersey!
 */
export function ensureMatchJerseys(state) {
  if (!state || !state.matchup) return { left: false, right: false };
  const leftId = state.matchup.left || 'blue';
  const rightId = state.matchup.right || 'red';
  const sig = `${state.gameId || ''}|${leftId}|${rightId}`;

  if (state._jerseyMatchSig !== sig || !state.altJerseySides) {
    state._jerseyMatchSig = sig;
    const leftMain = getTeamPalette(leftId, false);
    const rightMain = getTeamPalette(rightId, false);

    let useLeftAlt = false;
    let useRightAlt = false;

    if (leftId === rightId) {
      if (Math.random() < 0.5) useLeftAlt = true;
      else useRightAlt = true;
    } else if (areTeamPalettesClashing(leftMain, rightMain)) {
      const leftAlt = getTeamPalette(leftId, true);
      const rightAlt = getTeamPalette(rightId, true);
      const pickLeftFirst = Math.random() < 0.5;

      const leftResolves = !areTeamPalettesClashing(leftAlt, rightMain);
      const rightResolves = !areTeamPalettesClashing(leftMain, rightAlt);

      if (pickLeftFirst) {
        if (leftResolves || !rightResolves) useLeftAlt = true;
        else useRightAlt = true;
      } else {
        if (rightResolves || !leftResolves) useRightAlt = true;
        else useLeftAlt = true;
      }
    }

    state.altJerseySides = { left: useLeftAlt, right: useRightAlt };
  }

  if (Array.isArray(state.players)) {
    for (const p of state.players) {
      const side = isLeftSide(p.team) ? 'left' : 'right';
      p.useAltJersey = Boolean(state.altJerseySides[side]);
    }
  }
  return state.altJerseySides;
}

export function getSideJerseyPalette(state, side) {
  const s = side === 'right' ? 'right' : 'left';
  const tid = (state && state.matchup && state.matchup[s]) || (s === 'left' ? 'blue' : 'red');
  const useAlt = Boolean(state && state.altJerseySides && state.altJerseySides[s]);
  return getTeamPalette(tid, useAlt);
}

export function getPlayerJerseyPalette(player, state = null) {
  if (!player) return TEAM_PALETTES.blue;
  const tid = player.teamId || player.team || 'blue';
  const side = isLeftSide(player.team) ? 'left' : 'right';
  const useAlt = state && state.altJerseySides
    ? Boolean(state.altJerseySides[side])
    : Boolean(player.useAltJersey);
  return getTeamPalette(tid, useAlt);
}

export function recordTeamTouch(puck, player) {
  if (!puck || !player) return;
  if (puck.assistTeam !== player.team) {
    puck.assistTeam = player.team;
    puck.assistChain = [];
  }
  if (!Array.isArray(puck.assistChain)) {
    puck.assistChain = [];
  }
  puck.assistChain = puck.assistChain.filter(id => id !== player.id);
  puck.assistChain.push(player.id);
  if (puck.assistChain.length > 3) {
    puck.assistChain.shift();
  }
}

function skaterRatings(ovr) {
  return { overall: ovr, skating: ovr, shooting: ovr, passing: ovr, defense: ovr, iq: ovr };
}

function goalieRatings(ovr) {
  return { overall: ovr, reflexes: ovr, positioning: ovr, reboundCtrl: ovr };
}

// All 8 Teams from the Teams Google Doc + Exact Linear Ratings from the Roster Google Sheet
// Race Proportions:
//   - Hobbits: ~4.0 ft tall
//   - Dwarves: ~5.0 ft tall & heavy/stocky
//   - Men:     ~6.0 ft tall (Aragorn ~6'4" & slimmer; Boromir 6'0" & broader)
//   - Elves:   ~6.0–6.25 ft tall & slender
//   - Orcs:    ~5.9–6.55 ft tall & muscular/heavy
export const DEFAULT_TEAMS = {
  blue: {
    id: 'blue',
    name: 'TEAM BLUE',
    short: 'BLU',
    players: [
      {
        name: 'Aragorn', role: 'C', isCaptain: true, num: 9, race: 'man', overall: 95,
        model: './models/aragorn.glb',
        title: 'Center / Captain (6\'4" Man • 95 OVR)',
        build: { heightFt: 6.35, widthScale: 0.89, reachScale: 1.03, mass: 1.02, radius: 3.30 },
        ratings: skaterRatings(95)
      },
      {
        name: 'Legolas', role: 'F', isCaptain: false, num: 17, race: 'elf', overall: 93,
        model: './models/legolas.glb',
        title: 'Forward (6\'1" Elf • 93 OVR)',
        build: { heightFt: 6.05, widthScale: 0.79, reachScale: 0.98, mass: 0.85, radius: 3.05 },
        ratings: skaterRatings(93)
      },
      {
        name: 'Frodo', role: 'D', isCaptain: false, num: 4, race: 'hobbit', overall: 74,
        model: './models/frodo.glb',
        title: 'Defender (4\'0" Hobbit • 74 OVR)',
        build: { heightFt: 4.0, widthScale: 0.78, reachScale: 0.76, mass: 0.72, radius: 2.75 },
        ratings: skaterRatings(74)
      },
      {
        name: 'Merry', role: 'G', isCaptain: false, num: 30, race: 'hobbit', overall: 80,
        model: './models/merry.glb',
        title: 'Goalie (4\'0" Hobbit • 80 OVR)',
        build: { heightFt: 4.0, widthScale: 0.80, reachScale: 0.76, mass: 0.74, radius: 3.55 },
        ratings: goalieRatings(80)
      }
    ]
  },
  red: {
    id: 'red',
    name: 'TEAM RED',
    short: 'RED',
    players: [
      {
        name: 'Boromir', role: 'C', isCaptain: true, num: 19, race: 'man', overall: 93,
        model: './models/boromir.glb',
        title: 'Center / Captain (6\'0" Man • 93 OVR)',
        build: { heightFt: 6.0, widthScale: 1.08, reachScale: 1.00, mass: 1.12, radius: 3.45 },
        ratings: skaterRatings(93)
      },
      {
        name: 'Gimli', role: 'F', isCaptain: false, num: 88, race: 'dwarf', overall: 93,
        model: './models/gimli.glb',
        title: 'Forward (5\'0" Heavy Dwarf • 93 OVR)',
        build: { heightFt: 5.0, widthScale: 1.32, reachScale: 0.90, mass: 1.32, radius: 3.55 },
        ratings: skaterRatings(93)
      },
      {
        name: 'Pippin', role: 'D', isCaptain: false, num: 7, race: 'hobbit', overall: 79,
        model: './models/pippin.glb',
        title: 'Defender (4\'0" Hobbit • 79 OVR)',
        build: { heightFt: 4.0, widthScale: 0.78, reachScale: 0.76, mass: 0.72, radius: 2.75 },
        ratings: skaterRatings(79)
      },
      {
        name: 'Sam', role: 'G', isCaptain: false, num: 35, race: 'hobbit', overall: 85,
        model: './models/sam.glb',
        title: 'Goalie (4\'1" Hobbit • 85 OVR)',
        build: { heightFt: 4.05, widthScale: 0.86, reachScale: 0.78, mass: 0.78, radius: 3.55 },
        ratings: goalieRatings(85)
      }
    ]
  },
  green: {
    id: 'green',
    name: 'TEAM GREEN',
    short: 'GRN',
    players: [
      {
        name: 'Theoden', role: 'C', isCaptain: true, num: 11, race: 'man', overall: 86,
        title: 'Center / Captain (6\'0" Man • 86 OVR)',
        build: { heightFt: 5.95, widthScale: 1.00, reachScale: 0.99, mass: 1.00, radius: 3.35 },
        ratings: skaterRatings(86)
      },
      {
        name: 'Eomer', role: 'F', isCaptain: false, num: 22, race: 'man', overall: 93,
        model: './models/eomer.glb',
        title: 'Forward (6\'1" Man • 93 OVR)',
        build: { heightFt: 6.12, widthScale: 1.04, reachScale: 1.01, mass: 1.07, radius: 3.40 },
        ratings: skaterRatings(93)
      },
      {
        name: 'Thorin', role: 'D', isCaptain: false, num: 12, race: 'dwarf', overall: 91,
        title: 'Defender (5\'1" Dwarf • 91 OVR)',
        build: { heightFt: 5.05, widthScale: 1.25, reachScale: 0.91, mass: 1.25, radius: 3.50 },
        ratings: skaterRatings(91)
      },
      {
        name: 'Smeagol', role: 'G', isCaptain: false, num: 1, race: 'hobbit', overall: 75,
        title: 'Goalie (4\'0" Hobbit • 75 OVR)',
        build: { heightFt: 3.95, widthScale: 0.72, reachScale: 0.78, mass: 0.68, radius: 3.55 },
        ratings: goalieRatings(75)
      }
    ]
  },
  yellow: {
    id: 'yellow',
    name: 'TEAM YELLOW',
    short: 'YEL',
    players: [
      {
        name: 'Faramir', role: 'C', isCaptain: true, num: 14, race: 'man', overall: 90,
        model: './models/faramir.glb',
        title: 'Center / Captain (6\'1" Lean Man • 90 OVR)',
        build: { heightFt: 6.05, widthScale: 0.90, reachScale: 1.00, mass: 0.94, radius: 3.25 },
        ratings: skaterRatings(90)
      },
      {
        name: 'Eowyn', role: 'F', isCaptain: false, num: 18, race: 'man', overall: 88,
        model: './models/eowyn.glb',
        title: 'Forward (5\'9" Shieldmaiden • 88 OVR)',
        build: { heightFt: 5.72, widthScale: 0.80, reachScale: 0.94, mass: 0.83, radius: 3.00 },
        ratings: skaterRatings(88)
      },
      {
        name: 'Bard', role: 'D', isCaptain: false, num: 27, race: 'man', overall: 88,
        title: 'Defender (6\'1" Man • 88 OVR)',
        build: { heightFt: 6.10, widthScale: 0.98, reachScale: 1.01, mass: 1.00, radius: 3.35 },
        ratings: skaterRatings(88)
      },
      {
        name: 'Bilbo', role: 'G', isCaptain: false, num: 31, race: 'hobbit', overall: 82,
        title: 'Goalie (4\'0" Hobbit • 82 OVR)',
        build: { heightFt: 4.0, widthScale: 0.80, reachScale: 0.76, mass: 0.74, radius: 3.55 },
        ratings: goalieRatings(82)
      }
    ]
  },
  cyan: {
    id: 'cyan',
    name: 'TEAM CYAN',
    short: 'CYN',
    players: [
      {
        name: 'Balin', role: 'C', isCaptain: true, num: 8, race: 'dwarf', overall: 84,
        model: './models/balin.glb',
        title: 'Center / Captain (5\'0" Dwarf • 84 OVR)',
        build: { heightFt: 4.95, widthScale: 1.24, reachScale: 0.89, mass: 1.22, radius: 3.45 },
        ratings: skaterRatings(84)
      },
      {
        name: 'Tauriel', role: 'F', isCaptain: false, num: 21, race: 'elf', overall: 90,
        title: 'Forward (6\'0" Elf • 90 OVR)',
        build: { heightFt: 5.95, widthScale: 0.78, reachScale: 0.96, mass: 0.82, radius: 3.05 },
        ratings: skaterRatings(90)
      },
      {
        name: 'Gamling', role: 'D', isCaptain: false, num: 5, race: 'man', overall: 85,
        title: 'Defender (6\'0" Man • 85 OVR)',
        build: { heightFt: 6.0, widthScale: 1.02, reachScale: 1.00, mass: 1.02, radius: 3.35 },
        ratings: skaterRatings(85)
      },
      {
        name: 'Hama', role: 'G', isCaptain: false, num: 32, race: 'man', overall: 85,
        title: 'Goalie (6\'0" Man • 85 OVR)',
        build: { heightFt: 6.0, widthScale: 1.00, reachScale: 1.00, mass: 1.00, radius: 3.55 },
        ratings: goalieRatings(85)
      }
    ]
  },
  purple: {
    id: 'purple',
    name: 'TEAM PURPLE',
    short: 'PUR',
    players: [
      {
        name: 'Azog', role: 'C', isCaptain: true, num: 99, race: 'orc', overall: 95,
        model: './models/azog.glb',
        title: 'Center / Captain (7\'4" Giant Pale Orc • 95 OVR)',
        build: { heightFt: 7.35, widthScale: 1.44, reachScale: 1.18, mass: 1.55, radius: 3.85 },
        ratings: skaterRatings(95)
      },
      {
        name: 'Bolg', role: 'F', isCaptain: false, num: 77, race: 'orc', overall: 92,
        title: 'Forward (6\'7" Orc • 92 OVR)',
        build: { heightFt: 6.62, widthScale: 1.24, reachScale: 1.07, mass: 1.34, radius: 3.60 },
        ratings: skaterRatings(92)
      },
      {
        name: 'Lurtz', role: 'D', isCaptain: false, num: 55, race: 'orc', overall: 91,
        title: 'Defender (6\'10" Uruk-hai Commander • 91 OVR)',
        build: { heightFt: 6.85, widthScale: 1.34, reachScale: 1.12, mass: 1.42, radius: 3.70 },
        ratings: skaterRatings(91)
      },
      {
        name: 'Gothmog', role: 'G', isCaptain: false, num: 33, race: 'orc', overall: 80,
        title: 'Goalie (5\'11" Orc • 80 OVR)',
        build: { heightFt: 5.90, widthScale: 1.16, reachScale: 0.98, mass: 1.18, radius: 3.60 },
        ratings: goalieRatings(80)
      }
    ]
  },
  black: {
    id: 'black',
    name: 'TEAM BLACK',
    short: 'BLK',
    players: [
      {
        name: 'Kili', role: 'C', isCaptain: true, num: 16, race: 'dwarf', overall: 92,
        title: 'Center / Captain (5\'0" Dwarf • 92 OVR)',
        build: { heightFt: 5.0, widthScale: 1.16, reachScale: 0.90, mass: 1.16, radius: 3.40 },
        ratings: skaterRatings(92)
      },
      {
        name: 'Bofur', role: 'F', isCaptain: false, num: 24, race: 'dwarf', overall: 86,
        title: 'Forward (5\'0" Dwarf • 86 OVR)',
        build: { heightFt: 5.0, widthScale: 1.24, reachScale: 0.90, mass: 1.22, radius: 3.45 },
        ratings: skaterRatings(86)
      },
      {
        name: 'Dwalin', role: 'D', isCaptain: false, num: 52, race: 'dwarf', overall: 93,
        title: 'Defender (5\'1" Heavy Dwarf • 93 OVR)',
        build: { heightFt: 5.10, widthScale: 1.35, reachScale: 0.92, mass: 1.35, radius: 3.55 },
        ratings: skaterRatings(93)
      },
      {
        name: 'Fili', role: 'G', isCaptain: false, num: 29, race: 'dwarf', overall: 92,
        title: 'Goalie (5\'0" Dwarf • 92 OVR)',
        build: { heightFt: 5.0, widthScale: 1.18, reachScale: 0.90, mass: 1.18, radius: 3.55 },
        ratings: goalieRatings(92)
      }
    ]
  },
  white: {
    id: 'white',
    name: 'TEAM WHITE',
    short: 'WHT',
    players: [
      {
        name: 'Haldir', role: 'C', isCaptain: true, num: 10, race: 'elf', overall: 92,
        model: './models/haldir.glb',
        title: 'Center / Captain (6\'1" Elf • 92 OVR)',
        build: { heightFt: 6.12, widthScale: 0.91, reachScale: 1.00, mass: 0.95, radius: 3.22 },
        ratings: skaterRatings(92)
      },
      {
        name: 'Arwen', role: 'F', isCaptain: false, num: 20, race: 'elf', overall: 88,
        model: './models/arwen.glb',
        title: 'Forward (5\'10" Slim Elf • 88 OVR)',
        build: { heightFt: 5.85, widthScale: 0.72, reachScale: 0.95, mass: 0.76, radius: 2.95 },
        ratings: skaterRatings(88)
      },
      {
        name: 'Elrond', role: 'D', isCaptain: false, num: 3, race: 'elf', overall: 94,
        title: 'Defender (6\'3" Elf • 94 OVR)',
        build: { heightFt: 6.25, widthScale: 0.84, reachScale: 1.02, mass: 0.90, radius: 3.15 },
        ratings: skaterRatings(94)
      },
      {
        name: 'Celeborn', role: 'G', isCaptain: false, num: 34, race: 'elf', overall: 90,
        title: 'Goalie (6\'3" Elf • 90 OVR)',
        build: { heightFt: 6.25, widthScale: 0.84, reachScale: 1.02, mass: 0.90, radius: 3.55 },
        ratings: goalieRatings(90)
      }
    ]
  }
};

export const PLAYER_STYLE_LABELS = {
  balanced: 'Balanced Two-Way',
  sniper: 'Sniper (Corner-Picker)',
  playmaker: 'Strategic Playmaker',
  grinder: 'Bang & Crash',
  aggressive: 'Aggressive Power',
  elusive: 'Elusive Skater'
};

// Lore-accurate handedness ('L' | 'R') & playstyle archetypes across all 68 MEHL players.
// General rule: Elves shoot Left ('L'); Men, Dwarves & Hobbits shoot Right ('R'),
// with lore exceptions such as Faramir ('L') and Eowyn ('L')!
export const PLAYER_TRAITS = {
  // Elves (Left-handed shooters)
  legolas:            { hand: 'L', style: 'sniper' },
  haldir:             { hand: 'L', style: 'sniper' },
  tauriel:            { hand: 'L', style: 'sniper' },
  thranduil:          { hand: 'L', style: 'sniper' },
  arwen:              { hand: 'L', style: 'playmaker' },
  elrond:             { hand: 'L', style: 'playmaker' },
  celebrimbor:        { hand: 'L', style: 'playmaker' },
  celeborn:           { hand: 'L', style: 'playmaker' },
  lindir:             { hand: 'L', style: 'playmaker' },
  rumil:              { hand: 'L', style: 'balanced' },

  // Men (Right-handed default; Faramir & Eowyn shoot Left!)
  aragorn:            { hand: 'R', style: 'balanced' },
  boromir:            { hand: 'R', style: 'aggressive' },
  faramir:            { hand: 'L', style: 'playmaker' },
  eowyn:              { hand: 'L', style: 'elusive' },
  eomer:              { hand: 'R', style: 'aggressive' },
  theoden:            { hand: 'R', style: 'balanced' },
  theodred:           { hand: 'R', style: 'aggressive' },
  bard:               { hand: 'R', style: 'sniper' },
  elendil:            { hand: 'R', style: 'aggressive' },
  isildur:            { hand: 'R', style: 'aggressive' },
  anarion:            { hand: 'R', style: 'balanced' },
  imrahil:            { hand: 'R', style: 'playmaker' },
  denethor:           { hand: 'R', style: 'playmaker' },
  madril:             { hand: 'R', style: 'playmaker' },
  mablung:            { hand: 'R', style: 'sniper' },
  grimbold:           { hand: 'R', style: 'grinder' },
  gamling:            { hand: 'R', style: 'balanced' },
  hama:               { hand: 'R', style: 'balanced' },
  beregrond:          { hand: 'R', style: 'balanced' },
  irolas:             { hand: 'R', style: 'balanced' },
  wormtongue:         { hand: 'L', style: 'elusive' },
  alfrid:             { hand: 'L', style: 'elusive' },
  billferney:         { hand: 'R', style: 'grinder' },
  billferny:          { hand: 'R', style: 'grinder' },
  mouthofsauron:      { hand: 'L', style: 'aggressive' },

  // Dwarves (Right-handed; sturdy Bang & Crash grinders, power drivers & wise veterans)
  gimli:              { hand: 'R', style: 'grinder' },
  dwalin:             { hand: 'R', style: 'grinder' },
  dainii:             { hand: 'R', style: 'grinder' },
  dainironfoot:       { hand: 'R', style: 'grinder' },
  thorin:             { hand: 'R', style: 'aggressive' },
  thorinoakenshield:  { hand: 'R', style: 'aggressive' },
  duriniv:            { hand: 'R', style: 'aggressive' },
  balin:              { hand: 'R', style: 'playmaker' },
  oin:                { hand: 'R', style: 'playmaker' },
  ori:                { hand: 'R', style: 'playmaker' },
  kili:               { hand: 'R', style: 'sniper' },
  fili:               { hand: 'R', style: 'elusive' },
  bofur:              { hand: 'R', style: 'balanced' },
  bifur:              { hand: 'R', style: 'grinder' },
  bombur:             { hand: 'R', style: 'grinder' },
  gloin:              { hand: 'R', style: 'grinder' },
  dori:               { hand: 'R', style: 'grinder' },
  nori:               { hand: 'R', style: 'elusive' },

  // Hobbits (Right-handed; quick elusive feet, tactical Brandybucks & stout Samwise)
  frodo:              { hand: 'R', style: 'elusive' },
  frodobaggins:       { hand: 'R', style: 'elusive' },
  sam:                { hand: 'R', style: 'grinder' },
  samwise:            { hand: 'R', style: 'grinder' },
  samgamgee:          { hand: 'R', style: 'grinder' },
  merry:              { hand: 'R', style: 'playmaker' },
  merrybrandybuck:    { hand: 'R', style: 'playmaker' },
  pippin:             { hand: 'R', style: 'elusive' },
  pippintook:         { hand: 'R', style: 'elusive' },
  bilbo:              { hand: 'R', style: 'playmaker' },
  rosie:              { hand: 'R', style: 'balanced' },
  rosiecotton:        { hand: 'R', style: 'balanced' },
  smeagol:            { hand: 'R', style: 'elusive' },
  deagol:             { hand: 'R', style: 'balanced' },

  // Orcs & Uruk-hai
  azog:               { hand: 'R', style: 'aggressive' },
  lurtz:              { hand: 'R', style: 'aggressive' },
  bolg:               { hand: 'R', style: 'grinder' },
  ugluk:              { hand: 'R', style: 'grinder' },
  torchorc:           { hand: 'R', style: 'aggressive' },
  gorbag:             { hand: 'R', style: 'aggressive' },
  shagrat:            { hand: 'R', style: 'grinder' },
  grishnakh:          { hand: 'L', style: 'elusive' },
  snaga:              { hand: 'R', style: 'elusive' },
  gothmog:            { hand: 'L', style: 'balanced' }
};

export function resolvePlayerTraits(spec = {}) {
  const rawId = String(spec.player_id || spec.id || spec.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
  const rawName = String(spec.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
  const preset = PLAYER_TRAITS[rawId] || PLAYER_TRAITS[rawName] || null;
  const race = String(spec.race || 'man').toLowerCase().trim();

  const defaultHand = race === 'elf' ? 'L' : 'R';
  const rawHand = String(spec.hand || spec.shoots || (preset && preset.hand) || defaultHand).toUpperCase();
  const hand = rawHand.startsWith('L') ? 'L' : 'R';

  const defaultStyle = race === 'elf'
    ? 'sniper'
    : (race === 'dwarf' ? 'grinder' : (race === 'hobbit' ? 'elusive' : (race === 'orc' ? 'aggressive' : 'balanced')));
  const rawStyle = String(spec.style || (preset && preset.style) || defaultStyle).toLowerCase().trim();
  const style = PLAYER_STYLE_LABELS[rawStyle] ? rawStyle : (preset ? preset.style : 'balanced');

  return { hand, style };
}

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;

// ============================================================================
// Lore-Authentic Temperament Profiles & Growing Player-vs-Player Feud System
// ============================================================================
// Ensures shameful 10-minute Major attacks are ONLY instigated by believable
// characters (ruthless Orcs/brutes, sneaky schemers like Wormtongue/Sméagol/Alfrid,
// or fiery proud warriors like Éomer, Thorin, Dáin & Boromir when tempers boil over) —
// NEVER by serene/honorable heroes like Elrond, Aragorn, Faramir, Arwen, or Samwise!
export const PLAYER_TEMPERAMENTS = {
  // Noble / Serene / Honorable (0.0 weight — never instigate shameful 10:00 cheap shots!)
  elrond:         { weight: 0.0, archetype: 'noble', mode: 'none' },
  arwen:          { weight: 0.0, archetype: 'noble', mode: 'none' },
  celeborn:       { weight: 0.0, archetype: 'noble', mode: 'none' },
  galadriel:      { weight: 0.0, archetype: 'noble', mode: 'none' },
  celebrian:      { weight: 0.0, archetype: 'noble', mode: 'none' },
  cirdan:         { weight: 0.0, archetype: 'noble', mode: 'none' },
  glorfindel:     { weight: 0.0, archetype: 'noble', mode: 'none' },
  lindir:         { weight: 0.0, archetype: 'noble', mode: 'none' },
  rumil:          { weight: 0.0, archetype: 'noble', mode: 'none' },
  haldir:         { weight: 0.0, archetype: 'noble', mode: 'none' },
  legolas:        { weight: 0.0, archetype: 'noble', mode: 'none' },
  aragorn:        { weight: 0.0, archetype: 'noble', mode: 'none' },
  faramir:        { weight: 0.0, archetype: 'noble', mode: 'none' },
  elendil:        { weight: 0.0, archetype: 'noble', mode: 'none' },
  anarion:        { weight: 0.0, archetype: 'noble', mode: 'none' },
  imrahil:        { weight: 0.0, archetype: 'noble', mode: 'none' },
  bard:           { weight: 0.0, archetype: 'noble', mode: 'none' },
  madril:         { weight: 0.0, archetype: 'noble', mode: 'none' },
  mablung:        { weight: 0.0, archetype: 'noble', mode: 'none' },
  irolas:         { weight: 0.0, archetype: 'noble', mode: 'none' },
  beregrond:      { weight: 0.0, archetype: 'noble', mode: 'none' },
  theoden:        { weight: 0.0, archetype: 'noble', mode: 'none' },
  gamling:        { weight: 0.0, archetype: 'noble', mode: 'none' },
  hama:           { weight: 0.0, archetype: 'noble', mode: 'none' },
  eowyn:          { weight: 0.0, archetype: 'noble', mode: 'none' },
  balin:          { weight: 0.0, archetype: 'noble', mode: 'none' },
  bofur:          { weight: 0.0, archetype: 'noble', mode: 'none' },
  ori:            { weight: 0.0, archetype: 'noble', mode: 'none' },
  oin:            { weight: 0.0, archetype: 'noble', mode: 'none' },
  bombur:         { weight: 0.0, archetype: 'noble', mode: 'none' },
  fili:           { weight: 0.0, archetype: 'noble', mode: 'none' },
  frodo:          { weight: 0.0, archetype: 'noble', mode: 'none' },
  frodobaggins:   { weight: 0.0, archetype: 'noble', mode: 'none' },
  sam:            { weight: 0.0, archetype: 'noble', mode: 'none' },
  samwise:        { weight: 0.0, archetype: 'noble', mode: 'none' },
  samgamgee:      { weight: 0.0, archetype: 'noble', mode: 'none' },
  bilbo:          { weight: 0.0, archetype: 'noble', mode: 'none' },
  merry:          { weight: 0.0, archetype: 'noble', mode: 'none' },
  merrybrandybuck:{ weight: 0.0, archetype: 'noble', mode: 'none' },
  pippin:         { weight: 0.0, archetype: 'noble', mode: 'none' },
  pippintook:     { weight: 0.0, archetype: 'noble', mode: 'none' },
  rosie:          { weight: 0.0, archetype: 'noble', mode: 'none' },
  rosiecotton:    { weight: 0.0, archetype: 'noble', mode: 'none' },

  // Fiery / Proud / Hot-Blooded Warriors (snap believably when rivalries & physical battles heat up!)
  eomer:            { weight: 1.45, archetype: 'fiery', mode: 'power' },
  thorin:           { weight: 1.45, archetype: 'fiery', mode: 'power' },
  thorinoakenshield:{ weight: 1.45, archetype: 'fiery', mode: 'power' },
  dain:             { weight: 1.40, archetype: 'fiery', mode: 'power' },
  dainii:           { weight: 1.40, archetype: 'fiery', mode: 'power' },
  dainironfoot:     { weight: 1.40, archetype: 'fiery', mode: 'power' },
  dwalin:           { weight: 1.45, archetype: 'fiery', mode: 'power' },
  boromir:          { weight: 1.25, archetype: 'fiery', mode: 'power' },
  gimli:            { weight: 1.15, archetype: 'fiery', mode: 'power' },
  gloin:            { weight: 1.05, archetype: 'fiery', mode: 'power' },
  bifur:            { weight: 1.25, archetype: 'fiery', mode: 'power' },
  duriniv:          { weight: 0.95, archetype: 'fiery', mode: 'power' },
  dori:             { weight: 0.80, archetype: 'fiery', mode: 'power' },
  grimbold:         { weight: 1.00, archetype: 'fiery', mode: 'power' },
  isildur:          { weight: 1.00, archetype: 'fiery', mode: 'power' },
  denethor:         { weight: 1.15, archetype: 'fiery', mode: 'sneaky' },
  thranduil:        { weight: 0.90, archetype: 'fiery', mode: 'sneaky' },
  tauriel:          { weight: 0.65, archetype: 'fiery', mode: 'sneaky' },
  kili:             { weight: 0.70, archetype: 'fiery', mode: 'sneaky' },
  theodred:         { weight: 0.75, archetype: 'fiery', mode: 'power' },
  celebrimbor:      { weight: 0.35, archetype: 'fiery', mode: 'sneaky' },

  // Sneaky / Conniving Schemers & Opportunists (high propensity for sneaky cheap shots!)
  wormtongue:       { weight: 2.45, archetype: 'sneaky', mode: 'sneaky' },
  alfrid:           { weight: 2.25, archetype: 'sneaky', mode: 'sneaky' },
  smeagol:          { weight: 2.35, archetype: 'sneaky', mode: 'sneaky' },
  deagol:           { weight: 1.65, archetype: 'sneaky', mode: 'sneaky' },
  billferney:       { weight: 2.15, archetype: 'sneaky', mode: 'sneaky' },
  billferny:        { weight: 2.15, archetype: 'sneaky', mode: 'sneaky' },
  nori:             { weight: 1.55, archetype: 'sneaky', mode: 'sneaky' },
  grishnakh:        { weight: 2.40, archetype: 'sneaky', mode: 'sneaky' },
  snaga:            { weight: 2.25, archetype: 'sneaky', mode: 'sneaky' },

  // Ruthless Orcs, Uruk-hai & Heavyweight Brutes (high propensity for shameful power brawls!)
  azog:             { weight: 2.60, archetype: 'brute', mode: 'power' },
  bolg:             { weight: 2.45, archetype: 'brute', mode: 'power' },
  lurtz:            { weight: 2.55, archetype: 'brute', mode: 'power' },
  ugluk:            { weight: 2.40, archetype: 'brute', mode: 'power' },
  torchorc:         { weight: 2.40, archetype: 'brute', mode: 'power' },
  gorbag:           { weight: 2.30, archetype: 'brute', mode: 'sneaky' },
  shagrat:          { weight: 2.30, archetype: 'brute', mode: 'power' },
  gothmog:          { weight: 2.15, archetype: 'brute', mode: 'power' },
  mouthofsauron:    { weight: 2.30, archetype: 'brute', mode: 'sneaky' }
};

export function getPlayerAggressionProfile(p) {
  if (!p) return { weight: 0.5, archetype: 'balanced', mode: 'auto' };
  if (p.isEmergencyVillager) {
    return { weight: 0.0, archetype: 'villager', mode: 'none' };
  }
  const rawId = String(p.player_id || p.id || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
  const rawName = String(p.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
  const preset = PLAYER_TEMPERAMENTS[rawId] || PLAYER_TEMPERAMENTS[rawName];
  if (preset) return preset;

  const race = String(p.race || 'man').toLowerCase();
  const style = String(p.style || 'balanced').toLowerCase();
  if (race === 'orc') {
    return {
      weight: 2.25,
      archetype: style === 'elusive' ? 'sneaky' : 'brute',
      mode: style === 'elusive' ? 'sneaky' : 'power'
    };
  }
  if (race === 'elf' && style !== 'aggressive' && style !== 'grinder') {
    return { weight: 0.0, archetype: 'noble', mode: 'none' };
  }
  if (style === 'aggressive' || style === 'grinder') {
    return { weight: 1.20, archetype: 'fiery', mode: 'power' };
  }
  if (style === 'elusive') {
    return { weight: race === 'hobbit' ? 0.30 : 0.75, archetype: 'sneaky', mode: 'sneaky' };
  }
  return { weight: 0.25, archetype: 'balanced', mode: 'auto' };
}

function makeFeudKey(idA, idB) {
  return idA < idB ? `${idA}::${idB}` : `${idB}::${idA}`;
}

export function getPairFeud(state, pA, pB) {
  if (!state || !pA || !pB || !pA.id || !pB.id || pA.id === pB.id) {
    return { heat: 0, hitsBy: {}, penaltiesBy: {}, stealsBy: {}, scrums: 0, lastReason: null, lastAggressorId: null };
  }
  if (!state.feuds) state.feuds = {};
  const key = makeFeudKey(pA.id, pB.id);
  return state.feuds[key] || { heat: 0, hitsBy: {}, penaltiesBy: {}, stealsBy: {}, scrums: 0, lastReason: null, lastAggressorId: null };
}

export function addPlayerFeudHeat(state, actorA, actorB, delta, meta = {}) {
  if (!state || !actorA || !actorB || !actorA.id || !actorB.id || actorA.id === actorB.id) return null;
  if (actorA.team === actorB.team) return null;

  // Accumulate match-wide bad blood primarily from real hits, penalties, and scrums!
  const gameHeatDelta = typeof meta.gameHeat === 'number'
    ? meta.gameHeat
    : (
        meta.kind === 'dirty_penalty' ? 11.5 :
        meta.kind === 'penalty_foul' ? 8.5 :
        meta.kind === 'clean_shatter_hit' ? 11.0 :
        meta.kind === 'big_hit' ? 7.5 :
        meta.kind === 'whistle_argument' ? 5.5 :
        meta.kind === 'major_brawl' ? 14.0 :
        0.15
      );
  state.gameAggression = clamp((state.gameAggression || 0) + gameHeatDelta, 0, 100);

  // Temporary 30-OVR emergency villagers do not carry personal season/game blood feuds
  if (actorA.isEmergencyVillager || actorB.isEmergencyVillager) return null;

  if (!state.feuds) state.feuds = {};
  const key = makeFeudKey(actorA.id, actorB.id);
  if (!state.feuds[key]) {
    state.feuds[key] = {
      aId: actorA.id < actorB.id ? actorA.id : actorB.id,
      bId: actorA.id < actorB.id ? actorB.id : actorA.id,
      heat: 0,
      hitsBy: {},
      penaltiesBy: {},
      stealsBy: {},
      scrums: 0,
      lastReason: null,
      lastAggressorId: null,
      lastAggressorName: null,
      lastVictimName: null
    };
  }
  const f = state.feuds[key];
  f.heat = clamp((f.heat || 0) + delta, 0, 100);
  if (meta.kind === 'big_hit' || meta.kind === 'clean_shatter_hit') {
    f.hitsBy[actorA.id] = (f.hitsBy[actorA.id] || 0) + 1;
    f.lastAggressorId = actorA.id;
    f.lastAggressorName = actorA.name;
    f.lastVictimName = actorB.name;
    f.lastReason = 'big_hit';
  } else if (meta.kind === 'penalty_foul' || meta.kind === 'dirty_penalty') {
    if (!f.penaltiesBy) f.penaltiesBy = {};
    f.penaltiesBy[actorA.id] = (f.penaltiesBy[actorA.id] || 0) + 1;
    f.lastAggressorId = actorA.id;
    f.lastAggressorName = actorA.name;
    f.lastVictimName = actorB.name;
    f.lastReason = 'penalty_foul';
  } else if (meta.kind === 'puck_strip') {
    f.stealsBy[actorA.id] = (f.stealsBy[actorA.id] || 0) + 1;
    f.lastReason = f.lastReason || 'puck_strip';
  } else if (meta.kind === 'whistle_argument') {
    f.scrums = (f.scrums || 0) + 1;
    f.lastReason = 'whistle_argument';
  } else if (meta.kind) {
    f.lastReason = f.lastReason || meta.kind;
  }
  return f;
}

/**
 * Computes normalized match progression (`0.0` at opening puck drop -> `1.0` late 3rd / OT)
 * alongside accumulated physical/penalty animosity (`gameAggression`) so early periods play
 * disciplined & clean while simmering bad blood makes late-game scrums and 10:00 majors escalate naturally!
 */
export function getGameTensionProfile(state) {
  const regPeriods = Math.max(1, (state && state.gameRules && state.gameRules.regulationPeriods) || 3);
  const periodDur = Math.max(
    60,
    (state && state.gameRules && state.gameRules.periodDurationSec) ||
      ((state && state.clock > 305) ? 1200 : 300)
  );
  const periodNum = Math.max(1, (state && state.period) || 1);
  const isOT = Boolean((state && state.isOvertime) || periodNum > regPeriods);
  const withinPeriod = clamp(1 - ((state && state.clock) || 0) / periodDur, 0, 1);
  const progress = isOT ? 1.0 : clamp(((periodNum - 1) + withinPeriod) / regPeriods, 0, 1);
  const gameAggression = clamp((state && state.gameAggression) || 0, 0, 100);
  const aggNorm = clamp(gameAggression / 40, 0, 1.5);
  // Almost zero unprovoked 10-minute majors early in P1; rises steeply as periods & animosity progress!
  const brawlTimeFactor = progress < 0.18 ? 0.0 : Math.pow((progress - 0.14) / 0.86, 1.50);
  // Post-whistle shoving starts rare in P1 and grows modestly later when real grudges exist
  const scrumTimeFactor = progress < 0.22 ? 0.08 : lerp(0.32, 1.0, (progress - 0.22) / 0.78);
  return {
    progress,
    isOT,
    periodNum,
    gameAggression,
    aggNorm,
    brawlTimeFactor,
    scrumTimeFactor
  };
}

const GOAL_CELEBRATION_BY_PLAYER = {
  // Regal / Composed Salute (Noble Kings, Lords & Elven Captains)
  aragorn: 'regal_salute', elrond: 'regal_salute', arwen: 'regal_salute', celeborn: 'regal_salute',
  legolas: 'regal_salute', faramir: 'regal_salute', elendil: 'regal_salute', anarion: 'regal_salute',
  imrahil: 'regal_salute', haldir: 'regal_salute', lindir: 'regal_salute', rumil: 'regal_salute',
  bard: 'regal_salute', celebrimbor: 'regal_salute', balin: 'regal_salute',

  // Mighty Two-Handed Overhead War-Roar (Proud Warriors & Dwarven Champions)
  gimli: 'warrior_roar', thorin: 'warrior_roar', thorinoakenshield: 'warrior_roar',
  dain: 'warrior_roar', dainii: 'warrior_roar', dainironfoot: 'warrior_roar',
  dwalin: 'warrior_roar', gloin: 'warrior_roar', bifur: 'warrior_roar', duriniv: 'warrior_roar',
  eomer: 'warrior_roar', boromir: 'warrior_roar', grimbold: 'warrior_roar', isildur: 'warrior_roar',
  theodred: 'warrior_roar', eowyn: 'warrior_roar', tauriel: 'warrior_roar',

  // Spirited Double-Skate Sky-Hop (Joyful Hobbits & Merry Companions)
  frodo: 'joyful_hop', frodobaggins: 'joyful_hop', sam: 'joyful_hop', samwise: 'joyful_hop',
  samgamgee: 'joyful_hop', merry: 'joyful_hop', merrybrandybuck: 'joyful_hop',
  pippin: 'joyful_hop', pippintook: 'joyful_hop', bilbo: 'joyful_hop',
  rosie: 'joyful_hop', rosiecotton: 'joyful_hop', bofur: 'joyful_hop',
  ori: 'joyful_hop', oin: 'joyful_hop', bombur: 'joyful_hop', fili: 'joyful_hop', dori: 'joyful_hop',

  // Flashy Stick-Guitar / Lute Strum (Showmen & Rogues)
  thranduil: 'ice_guitar', kili: 'ice_guitar', alfrid: 'ice_guitar',
  nori: 'ice_guitar', billferney: 'ice_guitar', billferny: 'ice_guitar',

  // Cocky Crowd-Taunt Swagger (Ruthless Orcs & Conniving Schemers)
  azog: 'villain_taunt', bolg: 'villain_taunt', lurtz: 'villain_taunt', ugluk: 'villain_taunt',
  torchorc: 'villain_taunt', gorbag: 'villain_taunt', shagrat: 'villain_taunt', gothmog: 'villain_taunt',
  grishnakh: 'villain_taunt', snaga: 'villain_taunt', wormtongue: 'villain_taunt',
  smeagol: 'villain_taunt', deagol: 'villain_taunt', denethor: 'villain_taunt', mouthofsauron: 'villain_taunt'
};

const GOAL_CELEB_LABELS = {
  regal_salute: 'ROYAL SALUTE!',
  warrior_roar: 'WAR ROAR!',
  joyful_hop: 'JOYFUL LEAP!',
  ice_guitar: 'STICK LUTE!',
  villain_taunt: 'CROWD TAUNT!',
  knee_fist_pump: 'FIST PUMP!'
};

export function resolveGoalCelebrationStyle(player) {
  if (!player) return { id: 'knee_fist_pump', label: 'FIST PUMP!' };
  const rawId = String(player.player_id || player.id || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
  const rawName = String(player.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
  let id = GOAL_CELEBRATION_BY_PLAYER[rawId] || GOAL_CELEBRATION_BY_PLAYER[rawName];
  if (!id) {
    const prof = getPlayerAggressionProfile(player);
    const race = String(player.race || 'man').toLowerCase();
    if (prof.archetype === 'brute' || prof.archetype === 'sneaky') id = 'villain_taunt';
    else if (race === 'hobbit') id = 'joyful_hop';
    else if (race === 'elf') id = 'regal_salute';
    else if (race === 'dwarf' || prof.archetype === 'fiery') id = 'warrior_roar';
    else id = 'knee_fist_pump';
  }
  return { id, label: GOAL_CELEB_LABELS[id] || 'CELEBRATING!' };
}

export function resolveBeatenGoalieReaction(goalie, state, scoringSide) {
  if (!goalie) {
    return { id: 'disappointed_sky', label: '😔 DISAPPOINTED', detail: 'Looks skyward after conceding' };
  }
  const prof = getPlayerAggressionProfile(goalie);
  const mySide = goalie.team;
  const oppSide = scoringSide || (isLeftSide(mySide) ? 'right' : 'left');
  const myScore = (state && state.score && state.score[mySide]) || 0;
  const oppScore = (state && state.score && state.score[oppSide]) || 0;
  const deficit = Math.max(0, oppScore - myScore);
  const ga = (goalie.gameStats && goalie.gameStats.goalsAgainst) || oppScore || 1;
  const isOT = Boolean(state && state.isOvertime);

  let wSlam = 0.22;
  let wDistraught = 0.20;
  let wDisappointed = 0.28;
  let wShakeOff = 0.30;

  if (prof.archetype === 'brute' || prof.archetype === 'fiery' || prof.archetype === 'sneaky') {
    wSlam += 0.36;
    wShakeOff -= 0.14;
  } else if (prof.archetype === 'noble') {
    wShakeOff += 0.24;
    wSlam -= 0.14;
  }

  if (isOT) {
    wDistraught += 0.65;
    wShakeOff = 0.02;
  } else if (deficit >= 3 || ga >= 4) {
    wSlam += 0.20;
    wDistraught += 0.25;
    wShakeOff *= 0.45;
  } else if (oppScore <= 1 && (state ? state.period || 1 : 1) === 1) {
    wShakeOff += 0.25;
  }

  const options = [
    { id: 'frustrated_slam',  w: Math.max(0.04, wSlam),         label: '😤 FRUSTRATED',     detail: 'Slams goalie stick in frustration!' },
    { id: 'distraught_slump', w: Math.max(0.04, wDistraught),   label: '😩 DISTRAUGHT',     detail: 'Slumps forward on knees in disbelief!' },
    { id: 'disappointed_sky', w: Math.max(0.06, wDisappointed), label: '😔 DISAPPOINTED',   detail: 'Tilts mask skyward in disappointment' },
    { id: 'shake_it_off',     w: Math.max(0.02, wShakeOff),     label: '💪 SHAKING IT OFF', detail: 'Shakes off the goal & resets at top of crease' }
  ];
  const total = options.reduce((s, o) => s + o.w, 0);
  let r = Math.random() * total;
  for (const opt of options) {
    r -= opt.w;
    if (r <= 0) return opt;
  }
  return options[options.length - 1];
}

// Bespoke zero-sum skill offsets `[speed, strength, shotPower, shotAccuracy, puckControl, checking]`
// for all Middle-earth skaters, normalized mathematically so the 6 attributes ALWAYS average out to `overall`!
export const PLAYER_SKILL_DELTAS = {
  // Elves — fleet-footed, lethal accuracy & silky hands, lighter frame/checking
  legolas:            [+5, -8, +3, +8, +3, -11],
  haldir:             [+2, -4, +3, +6, -2, -5],
  tauriel:            [+6, -7, +1, +6, +3, -9],
  thranduil:          [+2, -3, +4, +6, +4, -13],
  arwen:              [+7, -10, -4, +4, +9, -6],
  elrond:             [+1, -1, -1, +2, +5, -6],
  celebrimbor:        [-1, +0, +3, +4, +4, -10],
  lindir:             [+4, -7, -3, +3, +7, -4],
  rumil:              [+4, -4, +0, +3, +2, -5],

  // Men of Gondor, Rohan, Dale & Bree
  aragorn:            [+2, +2, -1, +0, +2, -5],
  boromir:            [-1, +6, +6, -5, -11, +5],
  faramir:            [+2, -4, -2, +5, +6, -7],
  eowyn:              [+7, -7, -2, +4, +5, -7],
  eomer:              [+4, +4, +4, -4, -11, +3],
  theoden:            [-2, +3, +2, +1, -1, -3],
  bard:               [+0, -2, +6, +9, -4, -9],
  elendil:            [-2, +5, +5, -2, -9, +3],
  isildur:            [+2, +3, +5, -1, -10, +1],
  anarion:            [+1, +2, +2, +1, -4, -2],
  imrahil:            [+2, +0, -1, +2, +4, -7],
  denethor:           [-6, -2, +0, +4, +7, -3],
  madril:             [+2, -2, -2, +2, +3, -3],
  mablung:            [+1, +0, +3, +5, -4, -5],
  grimbold:           [-3, +6, +3, -5, -7, +6],
  irolas:             [+0, +2, -1, -1, -2, +2],
  wormtongue:         [+4, -11, -5, +6, +14, -8],
  alfrid:             [+3, -10, -4, +3, +14, -6],
  billferney:         [-2, +4, +2, -3, -6, +5],
  billferny:          [-2, +4, +2, -3, -6, +5],

  // Dwarves — immovable strength, heavy hits & booming shots, shorter skating stride
  gimli:              [-7, +7, +4, -3, -8, +7],
  dwalin:             [-6, +8, +4, -5, -9, +8],
  dainii:             [-6, +8, +5, -3, -10, +6],
  dainironfoot:       [-6, +8, +5, -3, -10, +6],
  thorin:             [-3, +5, +4, +1, -10, +3],
  thorinoakenshield:  [-3, +5, +4, +1, -10, +3],
  kili:               [+5, -3, +2, +7, +1, -12],
  balin:              [-5, +2, -2, +3, +6, -4],
  bofur:              [+1, +2, +0, +0, +2, -5],
  ori:                [+1, -4, -3, +4, +7, -5],
  oin:                [-5, +4, +1, +0, +2, -2],

  // Hobbits — darting speed & elusive puck control, low strength/power/checking
  frodo:              [+11, -11, -7, +3, +12, -8],
  frodobaggins:       [+11, -11, -7, +3, +12, -8],
  pippin:             [+10, -10, -5, +2, +10, -7],
  pippintook:         [+10, -10, -5, +2, +10, -7],
  bilbo:              [+7, -10, -5, +5, +12, -9],
  rosie:              [+8, -6, -4, +4, +6, -8],
  rosiecotton:        [+8, -6, -4, +4, +6, -8],
  smeagol:            [+12, -8, -8, +0, +11, -7],
  deagol:             [+7, -7, -5, +2, +7, -4],

  // Orcs & Uruk-hai — terrifying strength, checking & shot velocity, wilder accuracy & hands
  azog:               [-2, +8, +6, -6, -14, +8],
  lurtz:              [+0, +7, +6, -4, -16, +7],
  bolg:               [-3, +8, +5, -5, -12, +7],
  ugluk:              [-1, +6, +3, -5, -10, +7],
  torchorc:           [+6, +3, +5, -6, -12, +4],
  gorbag:             [+4, +2, +3, -2, -10, +3],
  grishnakh:          [+7, -4, -2, +1, +4, -6],
  snaga:              [+8, -6, -4, +1, +5, -4]
};

// Goalie zero-sum offsets `[reflexes, positioning, reboundCtrl, athleticism]`
export const GOALIE_SKILL_DELTAS = {
  sam:                [+2, +3, +2, -7],
  samwise:            [+2, +3, +2, -7],
  samgamgee:          [+2, +3, +2, -7],
  merry:              [+5, -2, -4, +1],
  merrybrandybuck:    [+5, -2, -4, +1],
  bombur:             [-6, +7, +7, -8],
  celeborn:           [-2, +5, +3, -6],
  fili:               [+7, -14, +0, +7],
  gloin:              [-3, +4, +3, -4],
  dori:               [-2, +3, +3, -4],
  bifur:              [+2, -2, +2, -2],
  nori:               [+6, -4, -5, +3],
  duriniv:            [-2, +4, +2, -4],
  beregrond:          [-1, +5, +2, -6],
  hama:               [+1, +2, +0, -3],
  gamling:            [-1, +3, +2, -4],
  theodred:           [+4, -2, -3, +1],
  mouthofsauron:      [+3, -3, -2, +2],
  shagrat:            [+2, +0, +1, -3],
  gothmog:            [-4, +2, +3, -1],
  smeagol:            [+9, -6, -8, +5],
  bilbo:              [+4, +2, -3, -3]
};

function normalizeMeanExact(baseOvr, deltas, lo = 46, hi = 99) {
  const n = deltas.length;
  const targetSum = Math.round(baseOvr * n);
  const vals = deltas.map(d => clamp(Math.round(baseOvr + d), lo, hi));
  let guard = 0;
  while (guard++ < 120) {
    const curSum = vals.reduce((a, b) => a + b, 0);
    const diff = targetSum - curSum;
    if (diff === 0) break;
    const step = diff > 0 ? 1 : -1;
    let moved = false;
    for (let i = 0; i < n; i++) {
      if ((step > 0 && vals[i] < hi) || (step < 0 && vals[i] > lo)) {
        vals[i] += step;
        moved = true;
        if (vals.reduce((a, b) => a + b, 0) === targetSum) break;
      }
    }
    if (!moved) break;
  }
  return vals;
}

export function resolvePlayerSkills(spec = {}) {
  const isVillager = Boolean(spec && spec.isEmergencyVillager);
  const minOvr = isVillager ? 20 : 50;
  const minAttr = isVillager ? 18 : 46;
  const ovr = clamp(Math.round(Number(spec.overall ?? spec.rating ?? 84)), minOvr, 99);
  const rawId = String(spec.player_id || spec.id || spec.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
  const rawName = String(spec.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
  const race = String(spec.race || 'man').toLowerCase().trim();
  const isGoalie = spec.isGoalie || spec.role === 'G' || String(spec.position || '').toLowerCase() === 'goalie';

  if (isGoalie) {
    const customGDelta = Array.isArray(spec.skillDeltas) && spec.skillDeltas.length === 4 ? spec.skillDeltas : null;
    const gDelta = customGDelta || GOALIE_SKILL_DELTAS[rawId] || GOALIE_SKILL_DELTAS[rawName] || (
      race === 'hobbit' ? [+5, -2, -4, +1] :
      race === 'dwarf' ? [-3, +3, +3, -3] :
      race === 'elf' ? [+2, +3, +1, -6] :
      [0, 0, 0, 0]
    );
    const [reflexes, positioning, reboundCtrl, athleticism] = normalizeMeanExact(ovr, gDelta, minAttr, 99);
    return { reflexes, positioning, reboundCtrl, athleticism };
  }

  if (isVillager) {
    const vDeltas =
      race === 'hobbit' ? [+3, -4, -3, +1, +4, -1] :
      race === 'dwarf' ? [-3, +4, +2, -1, -4, +2] :
      race === 'elf' ? [+3, -3, -1, +2, +2, -3] :
      race === 'orc' ? [+1, +4, +2, -2, -6, +1] :
      [+1, +1, -2, -1, +1, +0];
    const [speed, strength, shotPower, shotAccuracy, puckControl, checking] = normalizeMeanExact(ovr, vDeltas, 22, 38);
    return { speed, strength, shotPower, shotAccuracy, puckControl, checking };
  }

  const fallbackByRace =
    race === 'elf' ? [+4, -6, +1, +5, +4, -8] :
    race === 'dwarf' ? [-5, +6, +3, -1, -8, +5] :
    race === 'hobbit' ? [+9, -9, -5, +2, +9, -6] :
    race === 'orc' ? [+0, +6, +4, -4, -12, +6] :
    [0, 0, 0, 0, 0, 0];

  const customSDelta = Array.isArray(spec.skillDeltas) && spec.skillDeltas.length === 6 ? spec.skillDeltas : null;
  const deltas = customSDelta || PLAYER_SKILL_DELTAS[rawId] || PLAYER_SKILL_DELTAS[rawName] || fallbackByRace;
  const [speed, strength, shotPower, shotAccuracy, puckControl, checking] = normalizeMeanExact(ovr, deltas);
  return { speed, strength, shotPower, shotAccuracy, puckControl, checking };
}

export function syncRatingsFromSkills(p) {
  if (!p) return;
  const minOvr = p.isEmergencyVillager ? 20 : 50;
  const ovr = clamp(Math.round(Number(p.overall || (p.ratings && p.ratings.overall) || 84)), minOvr, 99);
  p.overall = ovr;
  p.skills = resolvePlayerSkills(p);
  if (p.isGoalie || p.role === 'G') {
    p.ratings = {
      overall: ovr,
      reflexes: p.skills.reflexes,
      positioning: p.skills.positioning,
      reboundCtrl: p.skills.reboundCtrl,
      athleticism: p.skills.athleticism
    };
  } else {
    p.ratings = {
      overall: ovr,
      skating: p.skills.speed,
      shooting: Math.round((p.skills.shotPower + p.skills.shotAccuracy) * 0.5),
      passing: p.skills.puckControl,
      defense: Math.round(p.skills.checking * 0.65 + p.skills.strength * 0.35),
      iq: Math.round(p.skills.puckControl * 0.55 + p.skills.shotAccuracy * 0.45)
    };
  }
}

/**
 * Returns a player's live effective skill:
 *  - +50% (`1.50x` original skill, up to 150!) for 10:00 after returning restored from Elrond's House of Healing (`healedBoostClock > 0`)
 *  - ~24% temporary reduction (`0.76x`) whenever `player.rattledTimer > 0` after a 10:00 Major Brawl
 *  - ~22% temporary reduction (`0.78x`) whenever `player.dazedTimer > 0` after Big Ben crashes through the glass
 */
export function getEffectiveSkill(p, skillName, fallback = 84) {
  const raw = (p && p.skills && typeof p.skills[skillName] === 'number')
    ? p.skills[skillName]
    : fallback;
  if (p && (p.healedBoostClock || 0) > 0) {
    return clamp(Math.round(raw * 1.50), 45, 150);
  }
  let mult = 1.0;
  if (p && (p.rattledTimer || 0) > 0) mult *= 0.76;
  if (p && (p.dazedTimer || 0) > 0) mult *= 0.78;
  if (mult < 0.999) {
    return clamp(Math.round(raw * mult), 24, 99);
  }
  return raw;
}

/**
 * Composite check-resistance & on-puck balance rating:
 * Combines Puck Control / Balance on the puck (46%), Physical Strength (38%),
 * and Edgework / Skating Agility (16%), plus an elusive-skater poise bonus.
 * Skilled stars slip/absorb checks without being easily flattened, while strong
 * skaters brace through contact and stay on their skates!
 */
export function getCheckResistance(p) {
  const pck = getEffectiveSkill(p, 'puckControl', (p && p.ratings && p.ratings.passing) || 84);
  const str = getEffectiveSkill(p, 'strength', 84);
  const spd = getEffectiveSkill(p, 'speed', (p && p.ratings && p.ratings.skating) || 84);
  const elusiveBonus = p && p.style === 'elusive' ? 3.5 : 0;
  return pck * 0.46 + str * 0.38 + spd * 0.16 + elusiveBonus;
}

// Permanent, lore-authentic sweater numbers for all 68 Middle-earth players (never change across seasons or slots!)
export const PLAYER_JERSEY_NUMBERS = {
  // Fellowship & Rangers
  aragorn: 87,        // "Eighty-seven!" — Aragorn's age on the march to Helm's Deep
  legolas: 17,        // Iconic sharp-shooting wing number (42 final count / 17 Woodland Prince)
  gimli: 43,          // "Forty-three!" — Gimli's winning tally at Helm's Deep
  boromir: 2,         // Eldest heir of Steward Denethor, classic physical leader #2
  frodo: 9,           // Nine Walkers of the Fellowship & September 22 birthday
  frodobaggins: 9,
  sam: 38,            // Faithful anchor in the crease
  samwise: 38,
  samgamgee: 38,
  merry: 36,          // Esquire of Rohan #36
  merrybrandybuck: 36,
  pippin: 29,         // Guard of the Citadel #29
  pippintook: 29,
  bilbo: 11,          // Eleventy-first (111th) birthday!

  // Elves of Rivendell, Lothlorien, Mirkwood & Lindon
  elrond: 7,          // Wise defenseman #7
  arwen: 21,          // Evenstar speedster #21
  haldir: 14,         // Marchwarden of Lorien #14
  tauriel: 16,        // Captain of the Woodland Guard #16
  thranduil: 88,      // Elvenking sniper #88
  celeborn: 35,       // Lord of Lorien classic butterfly #35
  celebrimbor: 3,     // Forger of the Three Elven Rings!
  lindir: 18,         // Minstrel playmaker #18
  rumil: 26,          // Silvan border guard #26

  // Men of Gondor, Numenor, Rohan, Dale & Bree
  elendil: 77,        // Seven Stars & Seven Stones of Numenor (#77)
  isildur: 10,        // High King #10
  anarion: 8,         // Co-ruler of Gondor #8
  faramir: 22,        // Captain of Ithilien #22
  imrahil: 12,        // Swan-Knight Prince of Dol Amroth #12
  denethor: 27,       // 26th/27th Ruling Steward #27
  beregrond: 31,      // White Company sentinel #31
  madril: 25,         // Ithilien lieutenant #25
  mablung: 23,        // Ranger scout #23
  irolas: 4,          // Minas Tirith stay-at-home defender #4
  eomer: 19,          // Third Marshal of the Riddermark — classic captain #19
  eowyn: 24,          // Shieldmaiden of Rohan #24
  theoden: 15,        // 17th King of Rohan / veteran captain #15
  theodred: 33,       // Prince of the Westfold #33
  hama: 32,           // Doorwarden of Meduseld #32
  gamling: 34,        // Defender of the Hornburg #34
  grimbold: 52,       // Heavy Westfold power forward #52
  bard: 97,           // Black Arrow sniper #97
  wormtongue: 13,     // Whispering #13
  alfrid: 61,         // Slippery counselor #61
  billferney: 44,     // Rough Bree bruiser #44
  billferny: 44,
  mouthofsauron: 39,  // Lieutenant of Barad-dur #39

  // Dwarves of Erebor, Iron Hills & Khazad-dum
  thorin: 1,          // King Under the Mountain #1 / #28 -> skater #28
  thorinoakenshield: 28,
  dainii: 55,         // Ironfoot heavy hitter #55
  dainironfoot: 55,
  dwalin: 5,          // Immovable #5 blueliner
  balin: 6,           // Venerable Lord of Moria #6
  kili: 91,           // Fleet young archer-captain #91
  fili: 30,           // Heir of Durin franchise netminder #30
  duriniv: 1,         // Immortal Durin #1 in the crease!
  gloin: 37,          // Veteran Erebor netminder #37
  bombur: 90,         // Massive frame #90 filling the net!
  bifur: 40,          // Wild boar-spear goalie #40
  bofur: 42,          // Steady miner defenseman #42
  dori: 30,           // Strongest brother in net #30
  nori: 41,           // Quick-handed burglar goalie #41
  ori: 15,            // Scribe winger #15
  oin: 20,            // Healer defenseman #20

  // Shire & River-folk
  rosie: 8,           // Green Dragon #8
  rosiecotton: 8,
  smeagol: 5,         // 500 years under the Misty Mountains (#5)
  deagol: 47,         // River finder #47

  // Orcs & Uruk-hai
  azog: 99,           // The Defiler #99
  bolg: 95,           // Spawn of Azog #95
  lurtz: 74,          // Firstborn Isengard enforcer #74
  ugluk: 66,          // Scout commander #66
  torchorc: 84,       // Blazing Helm's Deep Berserker #84
  gorbag: 71,         // Morgul captain #71
  shagrat: 70,        // Tower of Cirith Ungol keeper #70
  gothmog: 80,        // Pelennor commander #80
  grishnakh: 68,      // Mordor raider #68
  snaga: 58           // Tracker #58
};
PLAYER_JERSEY_NUMBERS.thorin = 28;

export function resolvePlayerNumber(spec = {}) {
  const rawId = String(spec.player_id || spec.id || spec.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
  const rawName = String(spec.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
  if (PLAYER_JERSEY_NUMBERS[rawId] !== undefined) return PLAYER_JERSEY_NUMBERS[rawId];
  if (PLAYER_JERSEY_NUMBERS[rawName] !== undefined) return PLAYER_JERSEY_NUMBERS[rawName];
  if (typeof spec.num === 'number' && spec.num > 0) return spec.num;
  // Deterministic fallback hash in [11..98] so even custom characters keep a permanent number
  let h = 0;
  const s = rawId || rawName || 'player';
  for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) >>> 0;
  return (spec.isGoalie || spec.role === 'G') ? (30 + (h % 10)) : (11 + (h % 86));
}

export function isPlayerPenalized(p) {
  return Boolean(p && p.penaltyState && (p.penaltyClock || 0) > 0);
}

export function isPlayerShatteredOnIce(p) {
  return Boolean(p && p.shatteredState === 'on_ice');
}

export function isPlayerPracticeInactive(p) {
  return Boolean(p && p.practiceInactive);
}

export function isPlayerUnavailable(p) {
  return Boolean(isPlayerPenalized(p) || isPlayerShatteredOnIce(p) || isPlayerPracticeInactive(p));
}

for (const teamKey of Object.keys(DEFAULT_TEAMS)) {
  for (const p of DEFAULT_TEAMS[teamKey].players) {
    const t = resolvePlayerTraits(p);
    p.hand = t.hand;
    p.style = t.style;
    p.num = resolvePlayerNumber(p);
    syncRatingsFromSkills(p);
  }
}

export function isLeftSide(side) {
  return side === 'left' || side === 'blue';
}

export function getAttackDir(side) {
  return isLeftSide(side) ? 1 : -1;
}

export function pointToSegmentDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-6) return Math.hypot(px - ax, py - ay);
  const t = clamp(((px - ax) * dx + (py - ay) * dy) / lenSq, 0, 1);
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

export function getOpponentGoalX(side) {
  return isLeftSide(side) ? RINK.GOAL_RIGHT_X : RINK.GOAL_LEFT_X;
}

export function getOwnGoalX(side) {
  return isLeftSide(side) ? RINK.GOAL_LEFT_X : RINK.GOAL_RIGHT_X;
}

export function isDefenderBackskating(p) {
  return Boolean(p && (p.isBackskating || (p._backskateGraceTimer || 0) > 0));
}

/**
 * Evaluates whether a defender (`role === 'D'`) should be skating backward:
 *   1. Live play, defending (neither the defender nor a teammate has puck possession)
 *   2. Defender is on their own half of the ice (`x < 100` for left, `x > 100` for right, with hysteresis)
 *   3. Defender is closer to their own net than the attacking opponent (`defDistToOwnNet < oppDistToOwnNet`)
 */
export function evaluateDefenderBackskate(p, state) {
  if (!p || !state || p.isGoalie || p.role !== 'D' || state.phase !== 'play') {
    return { active: false, refOpp: null };
  }
  if (
    isPlayerUnavailable(p) ||
    (p.knockdownTimer || 0) > 0 ||
    (p.slapWindupTimer || 0) > 0 ||
    (p.dazedTimer || 0) > 1.2
  ) {
    return { active: false, refOpp: null };
  }
  const puck = state.puck;
  if (!puck) return { active: false, refOpp: null };
  const owner = puck.owner;
  // Never backskate when carrying the puck or when own team has possession
  if (owner && (owner === p || owner.team === p.team)) {
    return { active: false, refOpp: null };
  }

  const leftTeam = isLeftSide(p.team);
  const wasBack = Boolean(p.isBackskating);
  const onOwnHalf = leftTeam
    ? p.x <= (wasBack ? 101.2 : 99.2)
    : p.x >= (wasBack ? 98.8 : 100.8);
  if (!onOwnHalf) {
    return { active: false, refOpp: null };
  }

  const ownGoalX = getOwnGoalX(p.team);
  let refOpp = null;
  if (owner && owner.team !== p.team && !owner.isGoalie && !isPlayerUnavailable(owner)) {
    refOpp = owner;
  } else if (Array.isArray(state.players)) {
    let bestScore = Infinity;
    for (const o of state.players) {
      if (!o || o.isGoalie || o.team === p.team || isPlayerUnavailable(o) || (o.knockdownTimer || 0) > 0) continue;
      const sc = Math.hypot(o.x - puck.x, o.y - puck.y) + Math.hypot(o.x - ownGoalX, o.y - 50) * 0.15;
      if (sc < bestScore) {
        bestScore = sc;
        refOpp = o;
      }
    }
  }
  if (!refOpp) {
    return { active: false, refOpp: null };
  }

  const defDist = Math.hypot(p.x - ownGoalX, p.y - 50);
  const oppDist = Math.hypot(refOpp.x - ownGoalX, refOpp.y - 50);

  // On an uncontested dump-in sitting behind the defender near their own end boards, pivot forward to retrieve it cleanly
  if (!owner) {
    const puckDistToOwnNet = Math.hypot(puck.x - ownGoalX, puck.y - 50);
    const defToPuck = Math.hypot(p.x - puck.x, p.y - puck.y);
    const oppToPuck = Math.hypot(refOpp.x - puck.x, refOpp.y - puck.y);
    if (puckDistToOwnNet < defDist - 7.0 && defToPuck < oppToPuck - 6.0) {
      return { active: false, refOpp: null };
    }
  }

  const closerToOwnNet = defDist < oppDist + (wasBack ? 1.15 : -0.75);
  if (!closerToOwnNet) {
    return { active: false, refOpp: null };
  }

  return { active: true, refOpp };
}

/**
 * Evaluates raw scoring danger (0–100) of an ice coordinate (x, y) based on
 * BOTH distance and shooting angle to the net. Locations way off to the side
 * of the net (sharp angles / corners) score very low!
 */
export function evaluateLocationScoringQuality(x, y, side) {
  const goalX = getOpponentGoalX(side);
  const attackDir = getAttackDir(side);
  const forwardDist = (goalX - x) * attackDir;
  if (forwardDist < 3.5 || forwardDist > 75) return 0;

  const dy = Math.abs(50 - y);
  const dist = Math.hypot(forwardDist, dy);
  if (dist > 74) return 0;

  const angleCos = forwardDist / Math.max(dist, 1);
  const angleFactor = Math.pow(angleCos, 2.35);
  const distFactor = clamp(1 - (dist - 11) / 48, 0, 1);
  const slotBonus = (dist < 32 && dy < 14 && angleCos > 0.78) ? 22 : 0;

  return clamp(Math.round((distFactor * 64 + 20) * angleFactor + slotBonus), 0, 100);
}

/**
 * True when `player` is on their forehand "off-wing" flank (stick blade facing inward toward
 * the slot for cleaner one-timers & flank corner-picking):
 *   - Attacking +X: Right Wing (y > 50) puts a Left-handed ('L') blade toward the center!
 *   - Attacking -X: Right Wing from shooter's perspective (y < 50) puts a Left-handed ('L') blade inward!
 */
export function isOnForehandFlank(x, y, side, hand = 'R') {
  const attackDir = getAttackDir(side);
  const lateral = (y - 50) * attackDir; // > 0 = shooter's right wing, < 0 = shooter's left wing
  return hand === 'L' ? lateral > 4.5 : lateral < -4.5;
}

export function isOffensiveMindedDefenseman(p) {
  if (!p || p.isGoalie || p.role !== 'D') return false;
  const style = p.style || 'balanced';
  if (style === 'playmaker' || style === 'sniper' || style === 'elusive') return true;
  const pck = getEffectiveSkill(p, 'puckControl', (p.ratings && p.ratings.passing) || 80);
  const acc = getEffectiveSkill(p, 'shotAccuracy', (p.ratings && p.ratings.shooting) || 80);
  const spd = getEffectiveSkill(p, 'speed', (p.ratings && p.ratings.skating) || 80);
  return (pck * 0.44 + acc * 0.34 + spd * 0.22) >= 84.5;
}

export function evaluateShotUtility(carrier, players) {
  const goalX = getOpponentGoalX(carrier.team);
  const attackDir = getAttackDir(carrier.team);
  const dx = goalX - carrier.x;
  const dy = 50 - carrier.y;
  const dist = Math.hypot(dx, dy);
  const style = carrier.style || 'balanced';
  const hand = carrier.hand || 'R';

  const inFrontOfNet = isLeftSide(carrier.team)
    ? carrier.x < goalX - 3.0
    : carrier.x > goalX + 3.0;
  if (!inFrontOfNet || dist > 74) return 0;

  const angleCos = Math.abs(dx) / Math.max(dist, 1);
  const minAngleCos = style === 'sniper' ? 0.41 : 0.48;
  const maxFlankY = style === 'sniper' ? 29 : 25;
  if (angleCos < minAngleCos || (Math.abs(dy) > maxFlankY && dist < 26)) return 8;

  // Snipers (e.g. Legolas) suffer less wide-angle drop-off so they can pick corners from the circles!
  const angleExp = style === 'sniper' ? 1.72 : 2.15;
  const angleFactor = Math.pow(angleCos, angleExp);
  const distScore = clamp(1 - (dist - 11) / 44, 0, 1) * 58 * (0.35 + 0.65 * angleFactor);
  const angleScore = angleFactor * 28;

  const defenders = players.filter(
    p => p.team !== carrier.team && !p.isGoalie && !(p.knockdownTimer > 0) && !isPlayerUnavailable(p)
  );
  const oppGoalie = players.find(p => p.team !== carrier.team && p.isGoalie && !isPlayerUnavailable(p));
  const goalieX = oppGoalie ? oppGoalie.x : goalX;
  const goalieY = oppGoalie ? oppGoalie.y : 50;

  let blockPenalty = 0;
  let nearestDef = 999;
  let defendersGoalSide = 0;
  for (const d of defenders) {
    const dToCarrier = Math.hypot(d.x - carrier.x, d.y - carrier.y);
    const dToGoalie = Math.hypot(d.x - goalieX, d.y - goalieY);
    const perp = pointToSegmentDist(d.x, d.y, carrier.x, carrier.y, goalX, 50);
    // Defenders right on the shooter's stick smother the release; defenders containing 8-13 ft out leave lanes around their legs & screen the goalie!
    if (perp < 3.9 && !(dist >= 26 && dToGoalie < 11.5 && dToCarrier > 15)) {
      const closeBlockFactor = clamp((13.5 - dToCarrier) / 8.0, 0.28, 1.0);
      blockPenalty += (3.9 - perp) * 6.4 * closeBlockFactor;
    }
    nearestDef = Math.min(nearestDef, dToCarrier);

    const isGoalSideX = attackDir === 1
      ? (d.x > carrier.x - 1.5 && d.x < goalX + 2)
      : (d.x < carrier.x + 1.5 && d.x > goalX - 2);
    if (isGoalSideX && Math.abs(d.y - 50) < 28) {
      defendersGoalSide++;
    }
  }

  // Detect net-front screen (teammate or tangled traffic taking away the goalie's eyes!)
  let screenQuality = 0;
  if (dist >= 25 && dist <= 58) {
    for (const other of players) {
      if (other === carrier || other.isGoalie || isPlayerUnavailable(other) || (other.knockdownTimer > 0)) continue;
      const dGoalie = Math.hypot(other.x - goalieX, other.y - goalieY);
      const dShooter = Math.hypot(other.x - carrier.x, other.y - carrier.y);
      if (dGoalie < 16.5 && dShooter > 12.0) {
        const rayOff = pointToSegmentDist(other.x, other.y, carrier.x, carrier.y, goalieX, goalieY);
        if (rayOff < 4.1) {
          const w = other.team === carrier.team ? 1.0 : 0.72;
          screenQuality = Math.max(screenQuality, clamp(((4.1 - rayOff) / 4.1) * w, 0.25, 1.0));
        }
      }
    }
  }

  const isBreakaway = defendersGoalSide === 0 && dist < 44 && angleCos > 0.68;
  const inHighDangerSlot = dist < 31 && Math.abs(dy) < 15.5 && angleCos > 0.75;
  const breakawayBonus = isBreakaway ? 26 : 0;
  const highDangerBonus = inHighDangerSlot ? 20 : (dist < 22 && angleCos > 0.72 ? 14 : 0);

  const accSkill = getEffectiveSkill(carrier, 'shotAccuracy', carrier.ratings.shooting || 84);
  const pwrSkill = getEffectiveSkill(carrier, 'shotPower', carrier.ratings.shooting || 84);
  const sniperBonus = ((accSkill * 0.6 + pwrSkill * 0.4) - 75) * 0.36;
  const onForehandWing = isOnForehandFlank(carrier.x, carrier.y, carrier.team, hand);
  const forehandBonus = onForehandWing && Math.abs(dy) > 6 ? (carrier.justReceivedTimer > 0 ? 4 : 2.5) : 0;

  const oneTimerBonus = carrier.justReceivedTimer > 0 && dist < 48 && angleCos > 0.64
    ? Math.round(22 * angleFactor)
    : 0;
  const slapLaneBonus = dist >= 27 && dist <= 58 && angleCos > 0.72 && nearestDef > 12.5 && blockPenalty < 4 ? 9 : 0;

  // Defenseman Point-Shot Discipline: look for screened seeing-eye point shots, avoid low-percentage unscreened point blasts into shins!
  let defensePointMod = 0;
  if (carrier.role === 'D' && dist >= 28) {
    const offQB = isOffensiveMindedDefenseman(carrier);
    if (screenQuality >= 0.28 && blockPenalty < 5.0 && angleCos > 0.68) {
      defensePointMod += Math.round((offQB ? 11.5 : 8.5) * screenQuality);
    } else if (dist > 39 && screenQuality < 0.15 && carrier.justReceivedTimer <= 0) {
      defensePointMod -= offQB ? 4 : 6;
    }
  }

  // Archetype shot-selection shaping
  let styleMod = 0;
  if (style === 'sniper') {
    if (dist >= 20 && dist <= 48 && blockPenalty < 4) styleMod += 4;
    if (nearestDef < 6.5) styleMod -= 2;
  } else if (style === 'playmaker') {
    if (blockPenalty > 2.0 || angleCos < 0.78) styleMod -= 3.5;
  } else if (style === 'grinder') {
    if (dist < 21) styleMod += 4.5;
    else if (dist > 36) styleMod -= 3;
  } else if (style === 'aggressive') {
    styleMod += 2.5;
  }

  return clamp(
    Math.round(
      2.8 + distScore + angleScore + breakawayBonus + highDangerBonus + sniperBonus +
      forehandBonus + oneTimerBonus + slapLaneBonus + defensePointMod + styleMod - blockPenalty
    ),
    0,
    99
  );
}

export function evaluatePassOptions(carrier, players) {
  const teammates = players.filter(
    p => p.team === carrier.team && !p.isGoalie && p.id !== carrier.id && !(p.knockdownTimer > 0) && !isPlayerUnavailable(p)
  );
  const defenders = players.filter(
    p => p.team !== carrier.team && !p.isGoalie && !(p.knockdownTimer > 0) && !isPlayerUnavailable(p)
  );
  const goalX = getOpponentGoalX(carrier.team);
  const attackDir = getAttackDir(carrier.team);
  const pckSkill = getEffectiveSkill(carrier, 'puckControl', carrier.ratings.passing || 84);
  const effIq = (carrier.healedBoostClock || 0) > 0 ? Math.min(140, (carrier.ratings.iq || 84) * 1.5) : (carrier.ratings.iq || 84);
  const iqFactor = clamp(effIq / 100, 0.25, 1.25);
  const carrierStyle = carrier.style || 'balanced';

  const forwardGoalDist = (goalX - carrier.x) * attackDir;
  const carrierDistToGoal = Math.hypot(goalX - carrier.x, 50 - carrier.y);
  const netDriveTargetX = goalX - attackDir * 14.5;
  const netDriveTargetY = clamp(lerp(carrier.y, 50, 0.72), 40, 60);

  let minDefDist = 999;
  let minAheadDefDist = 999;
  let defendersGoalSide = 0;
  let defendersPressuringCarrier = 0;
  let defenderBlockingAhead = false;
  let shotLaneBlockedForCarrier = false;
  for (const d of defenders) {
    const dd = Math.hypot(d.x - carrier.x, d.y - carrier.y);
    minDefDist = Math.min(minDefDist, dd);
    if (dd < 9.2) defendersPressuringCarrier++;
    // Only defenders actually AHEAD of the carrier (closer to opponent's goal line) count as goal-side!
    const fwdGap = (d.x - carrier.x) * attackDir;
    const isGoalSideX = fwdGap > 1.8 && (attackDir === 1 ? d.x < goalX + 2 : d.x > goalX - 2);
    if (isGoalSideX && (Math.abs(d.y - 50) < 30 || Math.abs(d.y - carrier.y) < 13)) {
      defendersGoalSide++;
    }
    if (fwdGap > 1.0) {
      minAheadDefDist = Math.min(minAheadDefDist, dd);
    }
    const driveLaneDist = pointToSegmentDist(d.x, d.y, carrier.x, carrier.y, netDriveTargetX, netDriveTargetY);
    if (
      (fwdGap > 1.0 && fwdGap < Math.min(18.0, Math.max(7.0, forwardGoalDist)) && driveLaneDist < 5.1) ||
      (fwdGap > 0.6 && fwdGap < 11.0 && Math.abs(d.y - carrier.y) < 5.0)
    ) {
      defenderBlockingAhead = true;
    }
    if (fwdGap > 0.5 && dd < 9.2 && pointToSegmentDist(d.x, d.y, carrier.x, carrier.y, goalX, 50) < 3.6) {
      shotLaneBlockedForCarrier = true;
    }
  }

  const carrierCovered = minDefDist < 9.5 || defenderBlockingAhead;
  const carrierFrontPressured = defenderBlockingAhead || minAheadDefDist < 9.5;
  // Heavily covered requires 2+ defenders swarming OR forward drive directly blocked at close quarters!
  // A single opponent chasing from behind or nearby on the flank is NOT heavily covered.
  const carrierHeavilyCovered =
    defendersPressuringCarrier >= 2 ||
    (defenderBlockingAhead && minAheadDefDist < 8.2 && minDefDist < 7.8);
  const carrierSpeed = Math.hypot(carrier.vx, carrier.vy);
  const carrierFwdSpeed = carrier.vx * attackDir;
  const carrierBehindNet = (goalX - carrier.x) * attackDir < 2.2 && Math.abs(carrier.x - goalX) < 13;
  const carrierLocQuality = evaluateLocationScoringQuality(carrier.x, carrier.y, carrier.team);

  const inOffZone = isLeftSide(carrier.team) ? carrier.x >= 128 : carrier.x <= 72;
  const inOwnDefZone = isLeftSide(carrier.team) ? carrier.x <= 75 : carrier.x >= 125;
  const onBreakaway = !carrierBehindNet && defendersGoalSide === 0 && forwardGoalDist > 8 && carrierDistToGoal < 88;
  const carrierHasClearNetPath =
    !carrierBehindNet &&
    forwardGoalDist > 9.0 &&
    (onBreakaway || !defenderBlockingAhead);

  const netCenterX = goalX + attackDir * 2.3;

  const options = teammates.map(tm => {
    if (tm.isEmergencyVillager && tm.readyForBenchSwap) {
      return { target: tm, score: 0, blocked: true, blockedByTraffic: false };
    }
    const passDist = Math.hypot(tm.x - carrier.x, tm.y - carrier.y);
    if (passDist < 14.5 || passDist > 128) {
      return { target: tm, score: 0, blocked: true, blockedByTraffic: false };
    }

    const leadX = clamp(tm.x + tm.vx * 0.30, 16, 184);
    const leadY = clamp(tm.y + tm.vy * 0.30, 10, 90);
    const leadDist = Math.max(1, Math.hypot(leadX - carrier.x, leadY - carrier.y));
    const passUx = (leadX - carrier.x) / leadDist;
    const passUy = (leadY - carrier.y) / leadDist;

    let minLaneClearance = 999;
    let targetOpenness = 999;
    let defendersNearTarget = 0;
    for (const d of defenders) {
      const alongPass = (d.x - carrier.x) * passUx + (d.y - carrier.y) * passUy;
      if (alongPass >= -1.0) {
        const laneD = pointToSegmentDist(d.x, d.y, carrier.x, carrier.y, leadX, leadY);
        minLaneClearance = Math.min(minLaneClearance, laneD);
      }
      // Measure openness against BOTH the recipient's current body and lead point ( plus 0.25s defender closing!)
      const dNow = Math.hypot(d.x - tm.x, d.y - tm.y);
      const dLead = Math.hypot(d.x - leadX, d.y - leadY);
      const dClosing = Math.hypot((d.x + (d.vx || 0) * 0.25) - leadX, (d.y + (d.vy || 0) * 0.25) - leadY);
      const td = Math.min(dNow, dLead, dClosing);
      targetOpenness = Math.min(targetOpenness, td);
      if (td < 16.5) defendersNearTarget++;
    }

    // Physical goal-cage obstruction check when passing from behind the net ("Gretzky's Office")
    let netObstructionPenalty = 0;
    let blockedByNet = false;
    if (carrierBehindNet) {
      const netDist = pointToSegmentDist(netCenterX, 50, carrier.x, carrier.y, leadX, leadY);
      if (netDist < 5.2) {
        netObstructionPenalty = (5.2 - netDist) * 14;
        if (netDist < 3.6) blockedByNet = true;
      }
    }

    const perceivedBlockPenalty = minLaneClearance < 8.5
      ? (8.5 - minLaneClearance) * lerp(6.5, 16.0, iqFactor)
      : 0;
    const recipientCoveredPenalty = targetOpenness < 12.5
      ? (12.5 - targetOpenness) * 5.2
      : 0;
    const openBonus = targetOpenness > 13.0
      ? clamp((targetOpenness - 13.0) * 1.35, 0, 18)
      : 0;

    const tmSpeed = Math.hypot(tm.vx, tm.vy);
    const tmFwdSpeed = tm.vx * attackDir;
    const rawBodyGain = (tm.x - carrier.x) * attackDir;
    const downIceGain = (leadX - carrier.x) * attackDir;
    const tmDistToGoal = Math.hypot(goalX - leadX, 50 - leadY);
    const targetForwardGoalDist = (goalX - leadX) * attackDir;
    const isBlueLineOrPointTarget =
      (tm.role === 'D' && targetForwardGoalDist > 34) ||
      (inOffZone && targetForwardGoalDist > 38) ||
      (Math.abs((isLeftSide(carrier.team) ? 128 : 72) - leadX) < 16);

    // Any pass that drops backward toward the blue line / own zone (including behind-the-net passes back out to the point,
    // or passes where the recipient's body is behind the carrier) is a backward pass!
    const isBackwardPass = carrierBehindNet
      ? (targetForwardGoalDist > 34 || tmDistToGoal > 36)
      : (downIceGain < -1.0 || rawBodyGain < -1.5 || tmDistToGoal > carrierDistToGoal + 1.8 || (isBlueLineOrPointTarget && downIceGain < 4.0));

    // Backward passes (especially toward the blue line / defender!) require:
    // 1. Meaningful separation (`passDist >= 22 ft`) — NEVER dump a short hospital pass to a nearby teammate!
    // 2. Recipient must be CONSIDERABLY more open than the carrier (`targetOpenness >= minDefDist + 8.5 ft` on point drops)
    //    AND wide open in absolute terms (`>= 21.5 ft` near the blue line / D, `>= 19.0 ft` elsewhere) with zero nearby checkers!
    const minBackwardSpacing = isBlueLineOrPointTarget ? 23.0 : 20.5;
    const minBackwardOpenness = isBlueLineOrPointTarget ? 21.5 : 19.0;
    const minOpennessAdvantage = isBlueLineOrPointTarget ? 8.5 : 6.5;
    const veryClearBackwardPass =
      passDist >= minBackwardSpacing &&
      minLaneClearance >= 12.0 &&
      targetOpenness >= minBackwardOpenness &&
      targetOpenness >= minDefDist + minOpennessAdvantage &&
      defendersNearTarget === 0;
    const tmLocQuality = evaluateLocationScoringQuality(leadX, leadY, carrier.team);

    // Short lateral / nearby passes (< 22 ft) that don't advance toward the net are hospital passes unless recipient is much more open!
    const crampedLateralNoGain =
      !isBackwardPass &&
      !carrierBehindNet &&
      passDist < 22.0 &&
      downIceGain < 5.0 &&
      (targetOpenness < 15.5 || targetOpenness < minDefDist + 5.0);

    let situationScore = 0;

    if (!inOffZone) {
      const teammateFlyingPast =
        !isBackwardPass &&
        tmFwdSpeed > carrierFwdSpeed + 5.5 &&
        tmFwdSpeed > 15.0 &&
        downIceGain >= 2.0 &&
        targetOpenness > 12.5;
      const escapeOutlet =
        isBackwardPass
          ? (carrierHeavilyCovered && !carrierHasClearNetPath && veryClearBackwardPass)
          : (carrierFrontPressured && !crampedLateralNoGain && targetOpenness >= 13.5 && minLaneClearance >= 7.5);

      if (!isBackwardPass && downIceGain >= 7) {
        situationScore += clamp(downIceGain * 0.70, 7, 26);
        if (tmFwdSpeed > 12) situationScore += 6;
      } else if (teammateFlyingPast) {
        situationScore += 18;
      } else if (escapeOutlet) {
        situationScore += isBackwardPass ? 4 : 16;
      } else {
        situationScore -= 34;
      }

      // DEFENSIVE-ZONE BREAKOUT CAUTION: Prefer breaking out up the side boards over center ice!
      if (inOwnDefZone) {
        const targetStillInBreakoutZone = isLeftSide(carrier.team) ? leadX < 98 : leadX > 102;
        const distFromCenterY = Math.abs(leadY - 50);
        const inCenterIceLane = targetStillInBreakoutZone && distFromCenterY < 19.5;
        const onSideBoardsLane = distFromCenterY >= 21.5 && downIceGain >= 3.0;
        const middleTrulyWideOpen = targetOpenness >= 20.5 && minLaneClearance >= 9.5 && defendersNearTarget === 0;

        if (inCenterIceLane && !middleTrulyWideOpen) {
          situationScore -= (targetOpenness < 14.5 || minLaneClearance < 7.8) ? 40 : 27;
        } else if (onSideBoardsLane) {
          situationScore += 11;
        }
      }
    } else if (carrierBehindNet) {
      if (!isBackwardPass && tmLocQuality >= 42 && targetOpenness > 10.5 && !blockedByNet) {
        situationScore += clamp(15 + (tmLocQuality - 40) * 0.35, 15, 29);
      } else if (!isBackwardPass && targetOpenness > 13.5 && tmLocQuality >= 28 && !blockedByNet) {
        situationScore += 11;
      } else if (isBackwardPass && veryClearBackwardPass && !blockedByNet) {
        situationScore += 6;
      } else {
        situationScore -= 24;
      }
    } else {
      const qualityDiff = tmLocQuality - carrierLocQuality;
      // Only reset/escape backward in the offensive zone when heavily covered with NO path to the net
      // AND the trailing defender/teammate + passing lane are CONSIDERABLY open!
      const escapeToOpenIce =
        isBackwardPass
          ? (carrierHeavilyCovered && !carrierHasClearNetPath && veryClearBackwardPass && tmLocQuality >= 22)
          : (carrierFrontPressured && !carrierHasClearNetPath && !crampedLateralNoGain && targetOpenness >= 13.5 && minLaneClearance >= 7.5 && tmLocQuality >= 24);

      if (!isBackwardPass && !crampedLateralNoGain && tmLocQuality >= 48 && qualityDiff >= 6 && targetOpenness > 11.5 && minLaneClearance >= 7.2) {
        situationScore += clamp(14 + qualityDiff * 0.45, 14, 28);
      } else if (escapeToOpenIce) {
        situationScore += isBackwardPass ? 6 : 15;
      } else if (crampedLateralNoGain) {
        situationScore -= 36;
      } else if (carrierLocQuality >= 48 && qualityDiff < -2) {
        situationScore -= 38;
      } else if (tmLocQuality < 26) {
        situationScore -= 22;
      } else {
        situationScore += clamp(qualityDiff * 0.45, -16, 12);
      }
    }

    // STRICT BACKWARD / BLUE-LINE PASS RULE:
    // Never pass backward on a breakaway, never pass backward when the carrier has a way to the net,
    // never dump a short backward pass to a nearby teammate, and ONLY pass backward toward the blue line
    // when the carrier is heavily covered AND the defender is considerably more open with plenty of space!
    let backwardPassPenalty = 0;
    let backwardBlocked = false;
    if (isBackwardPass) {
      const behindNetCleanPointReset = carrierBehindNet && veryClearBackwardPass && !blockedByNet;
      if (onBreakaway || (!behindNetCleanPointReset && (carrierHasClearNetPath || !carrierHeavilyCovered || !veryClearBackwardPass))) {
        backwardPassPenalty += 80;
        backwardBlocked = true;
      }
    }
    if (crampedLateralNoGain) {
      backwardPassPenalty += 45;
      if (targetOpenness < 13.0 || passDist < 18.0) backwardBlocked = true;
    }

    const pingPongPenalty = carrier.lastFromId === tm.id && carrier.lastFromTimer > 0 ? 40 : 0;
    const stationaryPenalty = (!carrierBehindNet && carrierSpeed < 10 && tmSpeed < 10) ? 24 : 0;
    const earlyDishPenalty = (carrier.holdTimer < 0.38 && !carrierCovered) ? 9 : 0;
    const breakawayPenalty = onBreakaway ? 70 : 0;
    const passSkill = (pckSkill - 75) * 0.30;
    const playmakerBonus = carrierStyle === 'playmaker' && !isBackwardPass && tmLocQuality >= 44 && targetOpenness > 11 ? 3 : 0;
    const tmForehandBonus = isOnForehandFlank(leadX, leadY, carrier.team, tm.hand || 'R') && tmLocQuality >= 46 ? 1.5 : 0;

    const raw =
      50.5 + situationScore + openBonus + passSkill + playmakerBonus + tmForehandBonus
      - perceivedBlockPenalty - recipientCoveredPenalty - netObstructionPenalty
      - pingPongPenalty - stationaryPenalty - earlyDishPenalty - breakawayPenalty - backwardPassPenalty;

    const blockedByTraffic = blockedByNet || minLaneClearance < 6.0;
    return {
      target: tm,
      passDist,
      leadX,
      leadY,
      tmDistToGoal,
      minLaneClearance,
      targetOpenness,
      isBackward: isBackwardPass,
      isBlueLinePoint: isBlueLineOrPointTarget,
      veryClear: veryClearBackwardPass,
      blockedByTraffic,
      score: clamp(Math.round(raw), 0, 96),
      blocked: blockedByTraffic || backwardBlocked
    };
  });

  options.sort((a, b) => b.score - a.score);
  return options;
}

export function executeShot(shooter, state, onLog, isSlapshot = false, shotVariant = null) {
  if (shooter && shooter.humanCtrl && !state._allowHumanAction) return;
  const goalX = getOpponentGoalX(shooter.team);
  const oppGoalie = state.players.find(p => p.team !== shooter.team && p.isGoalie && !isPlayerUnavailable(p));
  const style = shooter.style || 'balanced';
  const hand = shooter.hand || 'R';

  // Individual skill-based shot accuracy & shot power (scales down for 30-OVR villager subs and up to 150% after House of Healing!)
  const accSkill = getEffectiveSkill(shooter, 'shotAccuracy', shooter.ratings.shooting || 84);
  const pwrSkill = getEffectiveSkill(shooter, 'shotPower', shooter.ratings.shooting || 84);
  const pckSkill = getEffectiveSkill(shooter, 'puckControl', shooter.ratings.passing || 84);
  const accAbility = clamp((accSkill - 45) / 54, 0.05, 1.45);
  const pwrAbility = clamp(pwrSkill / 100, 0.34, 1.22);

  // Compute live cross-crease angular rate around the goal so skating across the net makes saves harder & unlocks five-hole / against-the-grain looks!
  const relGoalX = goalX - shooter.x;
  const relGoalY = 50 - shooter.y;
  const rawDistSq = Math.max(25, relGoalX * relGoalX + relGoalY * relGoalY);
  const signedCrossAngleRate = (relGoalX * (shooter.vy || 0) - relGoalY * (shooter.vx || 0)) / rawDistSq;
  const crossAngleRate = Math.abs(signedCrossAngleRate);
  const activeDekePower = Math.max(
    shooter.dekePulse || 0,
    (shooter.finesseTimer || 0) > 0 ? 0.92 : 0,
    shooter.humanCtrl
      ? Math.max(
          Math.abs(shooter.humanCtrl.dekeSide || 0),
          Math.abs(shooter.humanCtrl.dekeCommitSide || 0),
          (shooter.humanCtrl.recentDekeTimer || 0) > 0 ? 0.85 : 0
        )
      : 0
  );

  // Decide shot elevation & corner/five-hole intent BEFORE picking Y so top-corner snipes & five-hole darts both shine!
  const isSharpShooter = style === 'sniper' || accSkill >= 88;
  const zRoll = Math.random();
  let pickingTopCorner = false;
  let baseAimZ;
  if (shotVariant === 'deke') {
    if (zRoll < 0.42) {
      baseAimZ = 0.16 + Math.random() * 0.36; // Silky five-hole / low pad slip
    } else if (zRoll < 0.78) {
      pickingTopCorner = true;
      baseAimZ = 2.65 + Math.random() * 1.02; // Roofed over sprawling pad!
    } else {
      baseAimZ = 1.30 + Math.random() * 1.10;
    }
  } else if (shotVariant === 'across' || crossAngleRate > 0.45) {
    if (zRoll < 0.32) {
      baseAimZ = 0.16 + Math.random() * 0.40; // Low five-hole / sliding pad gap across the grain!
    } else if (zRoll < 0.74) {
      pickingTopCorner = true;
      baseAimZ = 2.72 + Math.random() * 0.92;
    } else {
      baseAimZ = 1.30 + Math.random() * 1.15;
    }
  } else if (isSharpShooter) {
    if (zRoll < 0.50) {
      pickingTopCorner = true;
      baseAimZ = 2.74 + Math.random() * 0.78; // 2.74..3.52 ft — hunting bar-down & upper-90!
    } else if (zRoll < 0.72) {
      baseAimZ = 1.72 + Math.random() * 0.92;
    } else {
      baseAimZ = 0.16 + Math.random() * 0.46; // Crisp ice-skimming five-hole / low-blocker dart!
    }
  } else if (isSlapshot) {
    if (zRoll < 0.38) {
      pickingTopCorner = true;
      baseAimZ = 2.65 + Math.random() * 0.86;
    } else if (zRoll < 0.68) {
      baseAimZ = 1.42 + Math.random() * 1.12;
    } else {
      baseAimZ = 0.18 + Math.random() * 0.50; // Heavy low slapper hunting five-hole / pad rebounds!
    }
  } else {
    if (zRoll < 0.40) {
      pickingTopCorner = true;
      baseAimZ = 2.70 + Math.random() * 0.82;
    } else if (zRoll < 0.68) {
      baseAimZ = 1.55 + Math.random() * 1.00;
    } else {
      baseAimZ = 0.16 + Math.random() * 0.46;
    }
  }

  // Check nearby defensive pressure, breakaway isolation & distance to net:
  const attackDir = isLeftSide(shooter.team) ? 1 : -1;
  const forwardGoalDist = (goalX - shooter.x) * attackDir;
  let nearestDef = 999;
  let defendersGoalSide = 0;
  for (const p of state.players) {
    if (p.team !== shooter.team && !p.isGoalie && !(p.knockdownTimer > 0) && !isPlayerUnavailable(p)) {
      const d = Math.hypot(p.x - shooter.x, p.y - shooter.y);
      nearestDef = Math.min(nearestDef, d);
      if ((goalX - p.x) * attackDir < forwardGoalDist - 1.5 && Math.abs(p.y - shooter.y) < 18.5) {
        defendersGoalSide++;
      }
    }
  }
  const rawDist = Math.hypot(goalX - shooter.x, 50 - shooter.y);
  const isBreakawayShot = Boolean(
    forwardGoalDist > 2.8 &&
    rawDist <= 32.0 &&
    defendersGoalSide === 0 &&
    nearestDef >= 7.2
  );

  const accNorm = accSkill <= 99
    ? clamp((accSkill - 58) / 41, -0.58, 1.0)
    : 1.0 + clamp((accSkill - 99) / 51, 0, 0.46);

  const puck = state.puck;
  const useBlade = puck.owner === shooter && Number.isFinite(puck.x) && Number.isFinite(puck.y);
  const startX = useBlade ? puck.x : shooter.x;
  const startY = useBlade ? puck.y : shooter.y;
  const goalieX = oppGoalie ? oppGoalie.x : goalX;
  const goalieY = oppGoalie ? oppGoalie.y : 50;
  // Project the goalie's arrival-time body center from the puck's true release position onto the goal line so cross-slot & angled shots pick the truly open corner!
  const dGoalX = Math.max(2.0, Math.abs(goalX - startX));
  const dGoalieX = clamp(Math.abs(goalieX - startX), 1.0, dGoalX);
  const estGoalieArriveY = goalieY + clamp((oppGoalie ? (oppGoalie.vy || 0) : 0) * 0.068, -1.25, 1.25);
  const projectedGoalieOnLineY = clamp(
    startY + (estGoalieArriveY - startY) * (dGoalX / dGoalieX),
    RINK.GOAL_Y_MIN - 2.0,
    RINK.GOAL_Y_MAX + 2.0
  );
  const topSpace = projectedGoalieOnLineY - RINK.GOAL_Y_MIN;
  const botSpace = RINK.GOAL_Y_MAX - projectedGoalieOnLineY;
  const postInset = isBreakawayShot
    ? lerp(2.42, 1.82, clamp(accNorm, 0, 1)) + (shotVariant === 'across' ? 0.35 : 0)
    : (pickingTopCorner ? (isSharpShooter ? 1.72 : 2.08) : (style === 'sniper' ? 1.92 : 2.34));

  const goalieMovingLat = oppGoalie ? Math.abs(oppGoalie.vy || 0) : 0;
  const goalieCenteredInFrame =
    projectedGoalieOnLineY > RINK.GOAL_Y_MIN + 1.85 &&
    projectedGoalieOnLineY < RINK.GOAL_Y_MAX - 1.85;
  const fiveHoleChance = (!pickingTopCorner && baseAimZ < 0.64 && goalieCenteredInFrame)
    ? clamp(
        0.28 +
        (goalieMovingLat > 4.2 ? 0.24 : 0) +
        (crossAngleRate > 0.36 ? 0.18 : 0) +
        (activeDekePower > 0.30 ? 0.22 : 0) +
        (shotVariant === 'deke' ? 0.16 : 0),
        0.24,
        0.82
      )
    : 0;
  const huntingFiveHole = fiveHoleChance > 0 && Math.random() < fiveHoleChance;

  // Against-the-grain corner choice ONLY when goalie is centered and sliding rapidly with the shooter (never shoot back into a lagging goalie!)
  const shootingAgainstGrain =
    !huntingFiveHole &&
    Math.abs(topSpace - botSpace) < 1.65 &&
    goalieMovingLat > 5.5 &&
    crossAngleRate > 0.44 &&
    Math.random() < 0.65;
  const grainPostY = (oppGoalie && (oppGoalie.vy || 0) > 0) ? RINK.GOAL_Y_MIN + postInset : RINK.GOAL_Y_MAX - postInset;

  let aimY = huntingFiveHole
    ? clamp(projectedGoalieOnLineY, RINK.GOAL_Y_MIN + 1.9, RINK.GOAL_Y_MAX - 1.9)
    : (shootingAgainstGrain
        ? grainPostY
        : (topSpace > botSpace ? RINK.GOAL_Y_MIN + postInset : RINK.GOAL_Y_MAX - postInset));
  if (shooter.humanCtrl) {
    if (shooter.humanCtrl.explicitAimSide) {
      aimY = shooter.humanCtrl.explicitAimSide < 0 ? RINK.GOAL_Y_MIN + postInset : RINK.GOAL_Y_MAX - postInset;
    } else if (!huntingFiveHole && shooter.humanCtrl.aimSide && Math.abs(topSpace - botSpace) < 1.35) {
      aimY = shooter.humanCtrl.aimSide < 0 ? RINK.GOAL_Y_MIN + postInset : RINK.GOAL_Y_MAX - postInset;
    }
  }

  const shooterSpd = Math.hypot(shooter.vx, shooter.vy);
  const distFactor = clamp(0.44 + Math.pow(rawDist / 38, 1.32) * 0.80, 0.52, 1.45);
  const pressureMult = nearestDef < 7.0 ? 1.28 : (nearestDef < 11.5 ? 1.10 : 1.0);
  const rushMult = (shooterSpd > 34.5 && !isBreakawayShot) ? 1.07 : 1.0;
  const slapMult = isSlapshot ? 1.16 : 1.0;
  const styleAcc = style === 'sniper' ? 0.84 : (style === 'aggressive' ? 1.06 : 1.0);
  const forehandAcc = isOnForehandFlank(shooter.x, shooter.y, shooter.team, hand) ? 0.93 : 1.0;
  const variantAcc = huntingFiveHole
    ? 0.62
    : (shotVariant === 'deke'
        ? 0.72
        : (shotVariant === 'across' ? 0.78 : (isBreakawayShot ? 0.82 : 1.0)));

  const backPress = clamp(shooter.backcheckPressure || 0, 0, 1);
  const backcheckAccMult = 1.0 + backPress * 0.58;
  const backcheckPwrMult = 1.0 - backPress * 0.19;

  // Triangular error distribution (`random() - random()`) clusters shots tightly around aim target according to skill!
  const baseSpreadY = Math.max(1.10, lerp(5.2, 2.05, accNorm));
  const maxErrorY = baseSpreadY * distFactor * pressureMult * rushMult * slapMult * styleAcc * forehandAcc * variantAcc * backcheckAccMult;
  aimY += (Math.random() - Math.random()) * maxErrorY;

  const dx = goalX - startX;
  const dy = aimY - startY;
  const angle = Math.atan2(dy, dx);
  const powerBoost = style === 'aggressive' ? 1.04 : 1.0;
  const variantSpd = shotVariant === 'deke' ? 0.88 : (shotVariant === 'across' ? 0.95 : 1.0);
  // Considerably faster physical shot speeds (+36%!) so wristers zip and slapshots rocket!
  const shotSpeed = (isSlapshot ? 194.0 : 150.0) * pwrAbility * powerBoost * variantSpd * backcheckPwrMult;

  const baseSpreadZ = Math.max(0.12, lerp(0.76, 0.23, accNorm));
  const maxErrorZ = baseSpreadZ * clamp(0.46 + distFactor * 0.58, 0.54, 1.26) * pressureMult * (isSlapshot ? 1.14 : 1.0) * (1.0 + backPress * 0.50);
  const aimZ = huntingFiveHole
    ? clamp(baseAimZ + (Math.random() - Math.random()) * maxErrorZ * 0.55, 0.08, 0.62)
    : Math.max(0.10, baseAimZ + (Math.random() - Math.random()) * maxErrorZ);

  // Exact analytical flight time accounting for exponential air drag (`drag = 0.58^dt`, k = -ln(0.58) ≈ 0.5447)
  // paired with aerodynamic shot gravity (14.0 ft/s²) so rising top-corner shots hit the net at exact `aimZ`!
  const distToLine = Math.max(6, Math.hypot(dx, dy));
  const dragK = 0.5447;
  const dragArg = clamp(1 - (dragK * distToLine) / Math.max(shotSpeed, 45), 0.22, 0.98);
  const estFlightT = clamp(-Math.log(dragArg) / dragK, 0.04, 1.25);
  const launchZ = 0.20;
  const SHOT_GRAVITY_Z = 14.0;
  const launchVz = (aimZ - launchZ) / estFlightT + 0.5 * SHOT_GRAVITY_Z * estFlightT;

  // Detect visual screen in front of opposing goalie (delays goalie reaction in Physics Mode!)
  let screenSeverity = 0;
  if (oppGoalie) {
    for (const other of state.players) {
      if (other === shooter || other === oppGoalie || other.isGoalie || isPlayerUnavailable(other)) continue;
      const distToGoalie = Math.hypot(other.x - oppGoalie.x, other.y - oppGoalie.y);
      if (distToGoalie < 16.5) {
        const rayOff = pointToSegmentDist(other.x, other.y, startX, startY, oppGoalie.x, oppGoalie.y);
        if (rayOff < 4.2) {
          screenSeverity = Math.max(screenSeverity, clamp((4.2 - rayOff) / 4.2, 0.25, 1.0));
        }
      }
    }
  }

  const spdSkill = getEffectiveSkill(shooter, 'speed', shooter.ratings.skating || 84);
  const pckNorm = clamp((pckSkill - 64) / 34, 0, 1.20);
  const spdNorm = clamp((spdSkill - 64) / 34, 0, 1.20);
  const shooterSkillNorm = clamp(((accSkill * 0.58 + pwrSkill * 0.42) - 64) / 34, 0, 1.25);
  const crossStressBonus = clamp(crossAngleRate * 0.22, 0, 0.30) + activeDekePower * 0.16;
  let rawDekeQ = 0;
  if (shotVariant === 'deke') {
    rawDekeQ = clamp(0.10 + 0.38 * pckNorm + (isBreakawayShot ? 0.04 : 0) + crossStressBonus * 0.45, 0.08, 0.62);
  } else if (shotVariant === 'across') {
    rawDekeQ = clamp(0.08 + 0.28 * ((pckNorm + spdNorm) * 0.5) + crossStressBonus * 0.65, 0.06, 0.54);
  } else if (isBreakawayShot) {
    rawDekeQ = clamp(0.06 + 0.28 * shooterSkillNorm + crossStressBonus * 0.50, 0.05, 0.48);
  } else if (crossStressBonus > 0.04) {
    rawDekeQ = clamp(crossStressBonus * (0.55 + 0.45 * pckNorm), 0, 0.44);
  }

  puck.owner = null;
  const launchOff = useBlade ? 0.45 : (shooter.r + RINK.PUCK_R + 0.85);
  puck.x = clamp(startX + Math.cos(angle) * launchOff, RINK.PUCK_R + 0.5, RINK.W - RINK.PUCK_R - 0.5);
  puck.y = clamp(startY + Math.sin(angle) * launchOff, RINK.PUCK_R + 0.5, RINK.H - RINK.PUCK_R - 0.5);
  puck.z = launchZ;
  puck.vx = Math.cos(angle) * shotSpeed;
  puck.vy = Math.sin(angle) * shotSpeed;
  puck.vz = launchVz;
  puck.aimY = aimY;
  puck.aimZ = aimZ;
  puck.aimTopCorner = pickingTopCorner;
  puck.aimFiveHole = Boolean(huntingFiveHole);
  puck.crossAngleRate = crossAngleRate;
  puck.shotOriginX = puck.x;
  puck.shotOriginY = puck.y;
  puck.shotOriginDist = Math.hypot(goalX - puck.x, 50 - puck.y);
  puck.shotFlightAge = 0;
  puck.shotScreen = screenSeverity;
  puck.goalieReadOffset = null;
  puck.isShot = true;
  puck.isSlapshot = Boolean(isSlapshot);
  puck.isBreakawayShot = isBreakawayShot;
  puck.shooterSkillNorm = shooterSkillNorm;
  puck.shotVariant = shotVariant || (isBreakawayShot ? 'snipe' : null);
  puck.dekeQuality = rawDekeQ * (1.0 - backPress * 0.55);
  puck.shotTeam = shooter.team;
  puck.sogCountedForShot = false;
  puck.missedWideLogged = false;
  puck.beatGoalieId = null;
  puck.leakyTrickle = false;
  puck.lastTouchTeam = shooter.team;
  puck.passTargetId = null;
  puck.lastPasserId = shooter.id;
  puck.lastShooterId = shooter.id;
  recordTeamTouch(puck, shooter);

  shooter.facing = angle;
  shooter.slapWindupTimer = 0;
  shooter.slapFollowTimer = isSlapshot ? 0.42 : 0.24;
  shooter.pickupCooldown = 0.45;
  shooter.breakawayPlan = null;
  const mph = Math.round(shotSpeed * 0.54);
  shooter.aiTag = isSlapshot
    ? 'SLAPSHOT!'
    : (shotVariant === 'deke'
        ? 'DEKE!'
        : (shotVariant === 'across'
            ? 'ACROSS CREASE!'
            : (huntingFiveHole ? 'FIVE-HOLE!' : (pickingTopCorner ? 'TOP CORNER!' : (style === 'sniper' ? 'SNIPE!' : 'SHOOT!')))));
  shooter.aiDetail = isSlapshot
    ? `Unleashes ${mph} mph slapshot!`
    : `Fires ${hand}-hand ${huntingFiveHole ? 'five-hole ' : (pickingTopCorner ? 'top-shelf ' : '')}${shotVariant || 'shot'} (${mph} mph)`;

  if (state.sfx) state.sfx.shot(shotSpeed, Boolean(isSlapshot));

  const distFt = Math.round(Math.hypot(dx, dy));
  const isWrapShot = (shooter.recentWrapTimer || 0) > 0 && distFt <= 24;
  const isOneTimerShot = Boolean(!isSlapshot && !shotVariant && !isWrapShot && shooter.justReceivedTimer > 0);
  puck.shotSeq = (puck.shotSeq || 0) + 1;
  puck.shotIsOneTimer = isOneTimerShot;
  puck.shotIsWrap = Boolean(isWrapShot);
  shooter.recentWrapTimer = 0;
  if (isSlapshot) {
    onLog(`BOOM! ${shooter.name} winds up and blasts a ${mph} mph slapshot${pickingTopCorner ? ' upstairs' : (huntingFiveHole ? ' low' : '')} from ${distFt} ft!`, shooter.team, true);
  } else if (shotVariant === 'deke') {
    onLog(`${shooter.name} fakes out the goalie and ${pickingTopCorner ? 'roofs' : (huntingFiveHole ? 'slips five-hole' : 'tucks')} a breakaway deke (${mph} mph)!`, shooter.team, true);
  } else if (shotVariant === 'across') {
    onLog(`${shooter.name} cuts across the crease and snaps a ${pickingTopCorner ? 'high ' : (huntingFiveHole ? 'five-hole ' : '')}lateral finish (${mph} mph)!`, shooter.team, true);
  } else if (isWrapShot) {
    shooter.aiTag = 'WRAPAROUND!';
    onLog(`${shooter.name} curls out from behind the net and tucks a wraparound shot (${mph} mph)!`, shooter.team, true);
  } else {
    const shotType = isOneTimerShot
      ? (pickingTopCorner ? 'rising one-timer' : 'one-timer')
      : (pickingTopCorner ? 'top-corner wrist shot' : (huntingFiveHole ? 'low five-hole snap shot' : 'wrist shot'));
    onLog(`${shooter.name} fires a ${shotType} (${mph} mph) from ${distFt} ft!`, shooter.team);
  }
}

export function executePenaltyKillClear(clearer, state, onLog) {
  if (clearer && clearer.humanCtrl && !state._allowHumanAction) return;
  const oppGoalX = getOpponentGoalX(clearer.team);
  const attackDir = getAttackDir(clearer.team);
  // Aim down the boards / far corner away from opposing goalie so the PK kills maximum clock!
  const opponents = state.players.filter(p => p.team !== clearer.team && !p.isGoalie && !isPlayerUnavailable(p));
  const testCorners = [14.5, 85.5];
  let bestCornerY = clearer.y < 50 ? 14.5 : 85.5;
  let bestClearance = -1;
  for (const cy of testCorners) {
    let minLane = 999;
    for (const d of opponents) {
      minLane = Math.min(minLane, pointToSegmentDist(d.x, d.y, clearer.x, clearer.y, oppGoalX, cy));
    }
    if (minLane > bestClearance) {
      bestClearance = minLane;
      bestCornerY = cy;
    }
  }
  const dx = (oppGoalX + attackDir * 6.0) - clearer.x;
  const dy = bestCornerY - clearer.y;
  const angle = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.08;
  const pwrSkill = getEffectiveSkill(clearer, 'shotPower', clearer.ratings.shooting || 84);
  const clearSpeed = lerp(108.0, 152.0, clamp((pwrSkill - 45) / 80, 0, 1));

  const puck = state.puck;
  puck.owner = null;
  puck.x = clearer.x + Math.cos(angle) * (clearer.r + RINK.PUCK_R + 0.9);
  puck.y = clearer.y + Math.sin(angle) * (clearer.r + RINK.PUCK_R + 0.9);
  puck.z = 0.25;
  puck.vx = Math.cos(angle) * clearSpeed;
  puck.vy = Math.sin(angle) * clearSpeed;
  puck.vz = 6.4; // High glass/lob clear over defenders' sticks!
  puck.isShot = false;
  puck.isSlapshot = false;
  puck.shotTeam = null;
  puck.passTargetId = null;
  puck.lastTouchTeam = clearer.team;
  puck.lastPasserId = clearer.id;

  clearer.facing = angle;
  clearer.slapWindupTimer = 0;
  clearer.slapFollowTimer = 0.30;
  clearer.pickupCooldown = 0.55;
  clearer.aiTag = 'PK ICE!';
  clearer.aiDetail = 'Shorthanded — icing puck 200 ft to kill penalty clock!';

  if (state.sfx) state.sfx.shot(clearSpeed * 0.88, false);
  if (onLog) {
    onLog(`PK CLEAR! ${clearer.name} fires the puck 200 ft down the ice to kill penalty time!`, clearer.team);
  }
}

export function executePass(passer, option, state, onLog) {
  if (passer && passer.humanCtrl && !state._allowHumanAction) return;
  const tm = option.target;
  const passCharge = clamp(Number(option.charge) || 0, 0, 1);
  const dist = Math.hypot(tm.x - passer.x, tm.y - passer.y);
  const style = passer.style || 'balanced';
  const goalX = getOpponentGoalX(passer.team);
  const attackDir = getAttackDir(passer.team);
  const fromBehindNet = (goalX - passer.x) * attackDir < 2.2 && Math.abs(passer.x - goalX) < 13;
  const pckSkill = getEffectiveSkill(passer, 'puckControl', passer.ratings.passing || 84);
  const passAbility = clamp(pckSkill / 100, 0.30, 1.32);
  const backPress = clamp(passer.backcheckPressure || 0, 0, 1);
  const basePassSpeed = 113.0 * passAbility * (1.0 - backPress * 0.12);
  // Quick click (passCharge = 0) keeps crisp baseline pass speed; ~1s hold (passCharge = 1) fires a 1.90x bullet pass!
  const chargeSpeedMult = 1.0 + 0.90 * Math.pow(passCharge, 1.08);
  const passSpeed = basePassSpeed * chargeSpeedMult;
  const flightTime = dist / passSpeed;

  const leadX = clamp(tm.x + tm.vx * flightTime * 0.65, 14, 186);
  const leadY = clamp(tm.y + tm.vy * flightTime * 0.65, 9, 91);

  let angle = Math.atan2(leadY - passer.y, leadX - passer.x);
  const maxAngleErr =
    Math.max(0.002, lerp(0.18, 0.008, clamp((passAbility - 0.25) / 0.85, 0, 1.15))) *
    (style === 'playmaker' ? 0.80 : 1.0) *
    (1.0 + backPress * 0.65) *
    (1.0 - passCharge * 0.28);
  angle += (Math.random() - 0.5) * 2 * maxAngleErr;

  const puck = state.puck;
  puck.owner = null;
  puck.x = passer.x + Math.cos(angle) * (passer.r + RINK.PUCK_R + 0.85);
  puck.y = passer.y + Math.sin(angle) * (passer.r + RINK.PUCK_R + 0.85);
  puck.vx = Math.cos(angle) * passSpeed;
  puck.vy = Math.sin(angle) * passSpeed;
  puck.isShot = false;
  puck.isSlapshot = false;
  puck.passCharge = passCharge;
  puck.shotVariant = null;
  puck.dekeQuality = 0;
  puck.sogCountedForShot = false;
  puck.missedWideLogged = false;
  puck.beatGoalieId = null;
  puck.lastTouchTeam = passer.team;
  puck.passTargetId = tm.id;
  puck.lastPasserId = passer.id;
  puck.passSeq = (puck.passSeq || 0) + 1;
  puck.passFromX = passer.x;
  puck.passFromY = passer.y;
  puck.passToX = tm.x;
  puck.passToY = tm.y;
  puck.passBehindNet = Boolean(fromBehindNet);
  recordTeamTouch(puck, passer);

  passer.facing = angle;
  passer.slapWindupTimer = 0;
  passer.passChargeRatio = 0;
  if (passCharge >= 0.45) {
    passer.slapFollowTimer = Math.max(passer.slapFollowTimer || 0, 0.20 + 0.12 * passCharge);
  }
  passer.pickupCooldown = 0.42;
  passer.breakawayPlan = null;
  passer.aiTag = fromBehindNet
    ? `CENTER -> ${tm.name}`
    : (passCharge >= 0.65 ? `BULLET PASS -> ${tm.name}` : `PASS -> ${tm.name}`);
  passer.aiDetail = fromBehindNet
    ? `Centering feed from behind the net to ${tm.name}!`
    : (passCharge >= 0.65 ? `Charged hard pass toward ${tm.name}!` : `Tape-to-tape pass toward ${tm.name}`);
  if (fromBehindNet && onLog) {
    onLog(`${passer.name} threads a centering pass from behind the net to ${tm.name}!`, passer.team);
  }

  tm.aiTag = 'RECEIVE';
  tm.aiDetail = `Receiving pass from ${passer.name}`;
  state.stats.passes[passer.team]++;
  if (state.sfx) state.sfx.pass(passSpeed);
}

function adjustTargetForOpenIce(tx, ty, self, teammates, opponents, oppRadius = 15, mateRadius = 26, allowBehindNet = false) {
  let rx = tx;
  let ry = ty;

  for (const o of opponents) {
    const dx = rx - o.x;
    const dy = ry - o.y;
    const d = Math.hypot(dx, dy);
    if (d < oppRadius && d > 0.1) {
      const push = (oppRadius - d) * 0.72;
      rx += (dx / d) * push;
      ry += (dy / d) * push;
    }
  }

  for (const m of teammates) {
    if (m.id === self.id) continue;
    const refX = (m.x + m.targetX) * 0.5;
    const refY = (m.y + m.targetY) * 0.5;
    const dx = rx - refX;
    const dy = ry - refY;
    const d = Math.hypot(dx, dy);
    if (d < mateRadius && d > 0.1) {
      const push = (mateRadius - d) * 0.7;
      rx += (dx / d) * push;
      ry += (dy / d) * push;
    }
  }

  const minX = allowBehindNet ? 4.5 : 18.5;
  const maxX = allowBehindNet ? 195.5 : 181.5;
  rx = clamp(rx, minX, maxX);
  ry = clamp(ry, 10.5, 89.5);

  if (allowBehindNet && tx < 9.2) {
    rx = clamp(rx, 4.5, 5.4);
  } else if (allowBehindNet && tx > 190.8) {
    rx = clamp(rx, 194.6, 195.5);
  } else if (rx > 8.2 && rx < 15.8 && ry > 40.4 && ry < 59.6) {
    // Keep target coordinates cleanly clear of the physical goal-cage exterior & side mesh
    ry = ry < 50 ? 37.4 : 62.6;
  } else if (rx > 184.2 && rx < 191.8 && ry > 40.4 && ry < 59.6) {
    ry = ry < 50 ? 37.4 : 62.6;
  }

  return { x: rx, y: ry };
}

/**
 * Evaluates candidate offensive ice pockets so off-puck skaters actively separate from
 * opposing defenders, pull higher into soft space when covered, or sneak backdoor!
 */
function findBestOpenOffensiveSpot(candidates, self, carrier, teammates, opponents) {
  let best = candidates[0];
  let bestVal = -999;

  for (const c of candidates) {
    let minOppD = 999;
    let minLaneD = 999;
    for (const o of opponents) {
      minOppD = Math.min(minOppD, Math.hypot(o.x - c.x, o.y - c.y));
      minLaneD = Math.min(minLaneD, pointToSegmentDist(o.x, o.y, carrier.x, carrier.y, c.x, c.y));
    }
    let minMateD = 999;
    for (const m of teammates) {
      if (m.id === self.id) continue;
      const mx = m.id === carrier.id ? m.x : (m.x + (m.targetX || m.x)) * 0.5;
      const my = m.id === carrier.id ? m.y : (m.y + (m.targetY || m.y)) * 0.5;
      minMateD = Math.min(minMateD, Math.hypot(mx - c.x, my - c.y));
    }
    const travelDist = Math.hypot(self.x - c.x, self.y - c.y);
    const opennessScore = clamp(minOppD, 0, 14.5) * 1.55;
    const laneScore = clamp(minLaneD, 0, 11.5) * 1.25;
    const spacingPenalty = minMateD < 18 ? (18 - minMateD) * 1.8 : 0;
    const travelPenalty = travelDist * 0.18;
    const val = (c.priority || 0) + opennessScore + laneScore - spacingPenalty - travelPenalty;
    if (val > bestVal) {
      bestVal = val;
      best = c;
    }
  }
  return best;
}

/**
 * Pairs active defenders to active attackers.
 * When `priorityCarrier` is closing in on the defended net, prioritizes a GOAL-SIDE skater
 * (even a Forward who rotated back!) over a beaten teammate chasing from behind, and weights
 * `role === 'D'` toward deeper threats rather than stay-at-home opponent defenders up-ice.
 */
function assignManToManDefense(defenders, attackers, priorityCarrier = null, state = null) {
  if (!defenders.length || !attackers.length) return [];

  const defTeam = defenders[0].team;
  const ownGoalX = getOwnGoalX(defTeam);
  const attackDir = getAttackDir(defTeam); // +1 if defending left goal (x=11), -1 if defending right goal (x=189)

  let remDef = [...defenders];
  let remAtk = [...attackers];
  const locked = [];

  if (priorityCarrier && remAtk.some(a => a.id === priorityCarrier.id)) {
    const standingDefs = remDef.filter(d => !(d.knockdownTimer > 0));
    const pool = standingDefs.length > 0 ? standingDefs : remDef;
    const carrierDistToOwnNet = Math.hypot(priorityCarrier.x - ownGoalX, priorityCarrier.y - 50);
    const carrierDeepInOppZone = carrierDistToOwnNet > 112;
    const hasNonDefOption = pool.some(s => s.role !== 'D');
    const angToOwnNet = Math.atan2(50 - priorityCarrier.y, ownGoalX - priorityCarrier.x);
    const interceptX = priorityCarrier.x + Math.cos(angToOwnNet) * 7.5;
    const interceptY = priorityCarrier.y + Math.sin(angToOwnNet) * 7.5;

    let closestDef = pool[0];
    let bestCost = Infinity;
    for (const d of pool) {
      const feudBonus = state ? Math.min(8, getPairFeud(state, d, priorityCarrier).heat * 0.14) : 0;
      // Positive signedGoalSide means `d` is between `priorityCarrier` and `ownGoalX` (goal-side!)
      const signedGoalSide = (priorityCarrier.x - d.x) * attackDir;
      const distToIntercept = Math.hypot(d.x - interceptX, d.y - interceptY);
      const deeperTeammates = pool.filter(
        tm => tm.id !== d.id && (d.x - tm.x) * attackDir > 3.5
      ).length;
      const isLastBackD = d.role === 'D' && deeperTeammates === 0;
      // Deep in the opponent's zone (>112 ft from ownGoalX), let Forwards forecheck the breakout carrier
      // while the last-man-back Defenseman holds the neutral/blue-line hinge!
      const forecheckHoldback = (carrierDeepInOppZone && isLastBackD && hasNonDefOption) ? 46.0 : 0;
      // Once the carrier leaves their deep zone, strongly penalize beaten chasers behind the carrier
      // so whichever skater (D or back-positioned Forward) is goal-side immediately steps up on the rush!
      const behindPenalty = (!carrierDeepInOppZone && signedGoalSide < -2.5)
        ? 21.0 + Math.min(28.0, (-signedGoalSide - 2.5) * 0.85)
        : (carrierDeepInOppZone && signedGoalSide < -22.0 ? 8.0 : 0);
      const dRoleBonus = (!carrierDeepInOppZone && d.role === 'D' && signedGoalSide >= -2.5) ? 3.5 : 0;
      const cost = distToIntercept + behindPenalty + forecheckHoldback - dRoleBonus - feudBonus;
      if (cost < bestCost) {
        bestCost = cost;
        closestDef = d;
      }
    }
    if (closestDef) {
      locked.push({
        defender: closestDef,
        attacker: priorityCarrier,
        emergencyBackcheck: closestDef.role !== 'D'
      });
      remDef = remDef.filter(d => d.id !== closestDef.id);
      remAtk = remAtk.filter(a => a.id !== priorityCarrier.id);
    }
  }

  if (remDef.length === 0) return locked;
  if (remAtk.length === 0) {
    for (const d of remDef) {
      locked.push({ defender: d, attacker: attackers[0], emergencyBackcheck: false });
    }
    return locked;
  }

  // Generate permutations for remaining 1..3 defenders vs 1..3 attackers
  const n = Math.max(remDef.length, remAtk.length);
  const indices = Array.from({ length: n }, (_, i) => i);
  const perms = [];
  const permute = (arr, m = []) => {
    if (arr.length === 0) {
      perms.push(m);
    } else {
      for (let i = 0; i < arr.length; i++) {
        const curr = arr.slice();
        const next = curr.splice(i, 1);
        permute(curr, m.concat(next));
      }
    }
  };
  permute(indices);

  let bestPerm = perms[0];
  let bestPermCost = Infinity;
  for (const perm of perms) {
    let cost = 0;
    for (let i = 0; i < remDef.length; i++) {
      const def = remDef[i];
      const atk = remAtk[perm[i]] || remAtk[0];
      if (def && atk) {
        const fHeat = state ? getPairFeud(state, def, atk).heat : 0;
        const feudPull = fHeat >= 20 ? Math.min(20, fHeat * 0.34) : 0;
        const atkDistToOwnGoal = Math.hypot(atk.x - ownGoalX, atk.y - 50);
        // Defensemen naturally prefer covering the deepest threat closest to our own net rather than an opponent's stay-at-home D
        const roleDepthBias = def.role === 'D' ? atkDistToOwnGoal * 0.34 : atkDistToOwnGoal * 0.08;
        cost += Math.hypot(def.x - atk.x, def.y - atk.y) + roleDepthBias - feudPull;
      }
    }
    if (cost < bestPermCost) {
      bestPermCost = cost;
      bestPerm = perm;
    }
  }

  for (let i = 0; i < remDef.length; i++) {
    locked.push({
      defender: remDef[i],
      attacker: remAtk[bestPerm[i]] || remAtk[0] || attackers[0],
      emergencyBackcheck: false
    });
  }

  return locked;
}

function chooseBreakawayPlan(owner, oppGoalie, oppGoalX, attackDir) {
  const sk = owner.skills || {};
  const pck = sk.puckControl || owner.ratings.passing || 84;
  const spd = sk.speed || owner.ratings.skating || 84;
  const pwr = sk.shotPower || owner.ratings.shooting || 84;
  const acc = sk.shotAccuracy || owner.ratings.shooting || 84;
  const style = owner.style || 'balanced';

  const lateralOffset = owner.y - 50;
  const absLat = Math.abs(lateralOffset);
  const goalieBiasY = oppGoalie ? (oppGoalie.y - 50) : 0;

  // Mix authentic breakaway finishes (forehand-backhand deke, cross-crease cut, close-in corner snipe)
  // weighted by player skills, approach angle & style so snipers like Boromir/Haldir don't become 100% predictable!
  let dekeAdv = 53 + (pck - 82) * 1.15 + (absLat < 16 ? 7 : -3)
    + (style === 'elusive' ? 10 : (style === 'playmaker' ? 7 : (style === 'sniper' ? 3 : 0)))
    + (Math.random() - 0.5) * 22.0;

  let acrossAdv = 51 + (spd - 82) * 1.05 + (pck - 82) * 0.55 + (absLat >= 9 ? 11 : 3)
    + (Math.abs(goalieBiasY) > 1.6 ? 6 : 0)
    + (style === 'elusive' || style === 'playmaker' ? 6 : 2)
    + (Math.random() - 0.5) * 22.0;

  let snipeAdv = 50 + ((pwr + acc) * 0.5 - 82) * 1.05 + (absLat < 19 ? 5 : -2)
    + (style === 'sniper' ? 7 : (style === 'aggressive' ? 6 : (style === 'grinder' ? 4 : 0)))
    + (Math.random() - 0.5) * 22.0;

  let type = 'snipe';
  if (dekeAdv >= acrossAdv && dekeAdv >= snipeAdv) {
    type = 'deke';
  } else if (acrossAdv >= snipeAdv) {
    type = 'across';
  }

  // Determine initial side (+1 = bottom/right of ice y>50, -1 = top/left y<50)
  const startSide = absLat > 3.5
    ? (lateralOffset > 0 ? 1 : -1)
    : (goalieBiasY > 0.5 ? 1 : (goalieBiasY < -0.5 ? -1 : (owner.hand === 'L' ? -1 : 1)));

  return {
    type,
    startSide,
    cutTriggered: false
  };
}

function resolveStableTopHalf(ent, deadband = 3.8) {
  if (!ent) return true;
  if (ent.y < 50 - deadband) ent._stableTop = true;
  else if (ent.y > 50 + deadband) ent._stableTop = false;
  else if (typeof ent._stableTop !== 'boolean') ent._stableTop = ent.y < 50;
  return ent._stableTop;
}

export function updateGoalieAI(g, state, onWhistle) {
  const puck = state.puck;
  const isLeft = isLeftSide(g.team);
  const homeX = getOwnGoalX(g.team);
  const forwardBase = isLeft ? 0 : Math.PI;
  // Hysteresis: once hugging the post, require the puck to clearly leave the sharp-angle zone before releasing
  const wasHugging = Boolean(g.postHugMode);
  const behindThresh = wasHugging ? -0.45 : 0.35;
  const puckBehindMyNet = isLeft ? puck.x < homeX - behindThresh : puck.x > homeX + behindThresh;

  const relAngleFromGoal = isLeft
    ? Math.atan2(puck.y - 50, puck.x - homeX)
    : Math.atan2(puck.y - 50, homeX - puck.x);
  const sharpCornerAngle =
    !puckBehindMyNet &&
    !puck.isShot &&
    Math.abs(puck.x - homeX) < (wasHugging ? 32.5 : 30.0) &&
    Math.abs(puck.y - 50) > (wasHugging ? 14.5 : 16.0) &&
    Math.abs(relAngleFromGoal) > Math.PI * (wasHugging ? 0.35 : 0.38);

  if ((puckBehindMyNet || sharpCornerAngle) && state.phase !== 'goal') {
    const puckTop = resolveStableTopHalf(puck, 3.0);
    const postY = puckTop ? RINK.GOAL_Y_MIN + 1.12 : RINK.GOAL_Y_MAX - 1.12;
    const postOffsetX = isLeft ? 0.98 : -0.98;
    const distToPost = Math.hypot(puck.x - homeX, puck.y - postY);
    const centeredBehind = puckBehindMyNet && Math.abs(puck.y - 50) < 3.2;

    g.targetX = homeX + postOffsetX;
    g.targetY = centeredBehind ? lerp(50, postY, 0.72) : postY;
    // RVH (Butterfly post-hug) when carrier/puck is tight to the cage/post; Stand-up post lean when deeper in corner!
    g.postHugMode = distToPost < 21.5 ? 'rvh' : 'stand';
    g.postHugSide = puckTop ? -1 : 1;
    // Slightly angle chest toward the active post without ever turning backward toward the net!
    const postYaw = (puckTop ? -1 : 1) * (isLeft ? 0.28 : -0.28);
    const curF = Number.isFinite(g.facing) ? g.facing : forwardBase;
    let pTurn = (forwardBase + postYaw) - curF;
    while (pTurn > Math.PI) pTurn -= Math.PI * 2;
    while (pTurn < -Math.PI) pTurn += Math.PI * 2;
    g.facing = curF + clamp(pTurn * 0.30, -0.11, 0.11);
  } else {
    g.postHugMode = null;
    g.postHugSide = 0;

    const maxAngle = Math.PI * 0.44;
    let clampedAngle;
    if (isLeft) {
      const angle = Math.atan2(puck.y - 50, Math.max(0.5, puck.x - homeX));
      clampedAngle = clamp(angle, -maxAngle, maxAngle);
    } else {
      let rel = Math.atan2(puck.y - 50, Math.max(0.5, homeX - puck.x));
      rel = clamp(rel, -maxAngle, maxAngle);
      clampedAngle = Math.PI - rel;
    }

    const posRating = (g.skills && g.skills.positioning) || g.ratings.positioning || 80;
    const refRating = (g.skills && g.skills.reflexes) || g.ratings.reflexes || 80;
    const athRating = (g.skills && g.skills.athleticism) || g.ratings.reflexes || 80;
    const posAbility = clamp(0.36 + (posRating - 62) / 56, 0.34, 0.96);
    const athAbility = clamp(0.36 + (athRating - 62) / 56, 0.34, 0.96);
    // Athletic, speed-based goalies with weaker positioning challenge aggressively & occasionally drift slightly off square angles
    const posInconsistency = clamp((84 - posRating) / 38, 0, 0.32);
    g.posDriftPhase = (g.posDriftPhase ?? ((g.num || 1) * 1.73)) + 0.032;
    const wanderY = posInconsistency > 0.02
      ? (Math.sin(g.posDriftPhase) * 0.24 + clamp((puck.vy || 0) * 0.012, -0.20, 0.20)) * posInconsistency
      : 0;
    const wanderDepth = posInconsistency > 0.02
      ? Math.cos(g.posDriftPhase * 0.72) * 0.24 * posInconsistency + (athRating >= 94 ? 0.28 : 0)
      : 0;

    const puckGoalDist = Math.hypot(puck.x - homeX, puck.y - 50);
    const carrier = puck.owner;
    const trackVx = carrier ? (carrier.vx || 0) : (puck.vx || 0);
    const trackVy = carrier ? (carrier.vy || 0) : (puck.vy || 0);
    // Angular velocity around the goal center: skating or passing across the royal road forces athletic T-pushes & lateral lag!
    const signedAngRate = ((puck.x - homeX) * trackVy - (puck.y - 50) * trackVx) / Math.max(36, puckGoalDist * puckGoalDist);
    const absAngRate = Math.abs(signedAngRate);
    g.lateralAngleStress = puckGoalDist < 54 ? clamp(absAngRate / 1.10, 0, 1.30) : 0;
    const lateralLagY = (!puck.isShot && puckGoalDist < 42 && absAngRate > 0.28)
      ? -Math.sign(trackVy || signedAngRate) *
        clamp((absAngRate - 0.26) * 0.68, 0, 0.82) *
        lerp(0.92, 0.34, posAbility * 0.52 + athAbility * 0.48)
      : 0;

    // Realistic breakaway & rush deke/fake bite: when an attacker (<34 ft) pulls a wide deke, toe-drag, or crease cut,
    // the goalie respects the initial fake and backs slightly deeper into the crease rather than telepathically mirroring carrier.y!
    let dekeBiteY = 0;
    let breakawayRetreat = 0;
    if (carrier && carrier.team !== g.team && !carrier.isGoalie && puckGoalDist < 34) {
      const cPck = getEffectiveSkill(carrier, 'puckControl', carrier.ratings.passing || 84);
      const cSpd = getEffectiveSkill(carrier, 'speed', carrier.ratings.skating || 84);
      const skillEdge = clamp(((cPck * 0.65 + cSpd * 0.35) - (posRating * 0.58 + refRating * 0.42) + 4) / 30, 0.06, 1.05);
      const aiPlan = carrier.breakawayPlan;
      if (aiPlan && aiPlan.cutTriggered) {
        const crossPastCenter = Math.max(0, (carrier.y - 50) * (-aiPlan.startSide));
        const biteFade = clamp(1.0 - crossPastCenter / 3.8, 0.10, 1.0);
        dekeBiteY = aiPlan.startSide * 0.44 * skillEdge * biteFade;
        breakawayRetreat = 0.24 * skillEdge;
      } else if (carrier.humanCtrl) {
        const hDeke =
          carrier.humanCtrl.dekeCommitSide ||
          carrier.humanCtrl.dekeSide ||
          ((carrier.humanCtrl.recentDekeTimer || 0) > 0 ? (carrier.humanCtrl.recentDekeSide || 0) : 0);
        const crossPastCenter = Math.abs(carrier.vy || 0) > 4.0 ? Math.max(0, (carrier.y - 50) * Math.sign(carrier.vy)) : 0;
        const biteFade = clamp(1.0 - crossPastCenter / 3.8, 0.10, 1.0);
        if (hDeke !== 0) {
          dekeBiteY = -Math.sign(hDeke) * 0.52 * skillEdge * biteFade;
          breakawayRetreat = 0.24 * skillEdge;
        } else if (Math.abs(carrier.vy || 0) > 8.8) {
          dekeBiteY = -Math.sign(carrier.vy) * 0.28 * skillEdge * biteFade;
          breakawayRetreat = 0.16 * skillEdge;
        }
      } else if ((carrier.finesseTimer || 0) > 0 && carrier.finesseDir) {
        dekeBiteY = -carrier.finesseDir * 0.40 * skillEdge;
        breakawayRetreat = 0.18 * skillEdge;
      }
    }

    const challengeBonus = puckGoalDist > 18 && puckGoalDist < 58 ? 0.25 : 0;
    const creaseDepth = clamp(lerp(4.55, 5.75, posAbility) + challengeBonus + wanderDepth - breakawayRetreat, 3.25, 6.25);
    // Square onto the true puck-to-net center bisector (instead of under-rotating by 3x at point-blank crease range!)
    const bisectorY = 50 + (puck.y - 50) * clamp(creaseDepth / Math.max(creaseDepth + 1.4, Math.abs(puck.x - homeX)), 0.10, 0.46);
    const arcY = 50 + Math.sin(clampedAngle) * (creaseDepth * 1.11);
    const closeCarrier = Boolean(carrier && carrier.team !== g.team && !carrier.isGoalie && (carrier.breakawayPlan || puckGoalDist < 25));
    const closeSquareBlend = closeCarrier ? clamp((24.0 - puckGoalDist) / 14.0, 0, 1) * (0.45 + 0.45 * posAbility) : 0;
    g.targetX = homeX + Math.cos(clampedAngle) * creaseDepth;
    g.targetY = clamp(
      lerp(arcY, bisectorY, closeSquareBlend) + wanderY + dekeBiteY + lateralLagY,
      RINK.GOAL_Y_MIN + 1.25,
      RINK.GOAL_Y_MAX - 1.25
    );

    // Goalies NEVER turn around backward to track a puck once it gets past them!
    const puckPastGoalie = isLeft ? puck.x <= g.x + 0.8 : puck.x >= g.x - 0.8;
    let desiredFacing;
    if (puck.owner === g) {
      // Holding/covering the puck: the held puck sits in the glove at an offset that depends on facing,
      // so aiming at it would chase itself (flicker). Hold the current angle, easing gently square to the play.
      desiredFacing = g.facing ?? forwardBase;
    } else if (state.phase === 'goal' || puckPastGoalie) {
      desiredFacing = forwardBase;
    } else if (isLeft) {
      desiredFacing = clamp(Math.atan2(puck.y - g.y, Math.max(2.4, puck.x - g.x)), -Math.PI * 0.38, Math.PI * 0.38);
    } else {
      const rel = clamp(Math.atan2(puck.y - g.y, Math.max(2.4, g.x - puck.x)), -Math.PI * 0.38, Math.PI * 0.38);
      desiredFacing = Math.PI - rel;
    }
    // Rate-limited, smoothed turning (no frame-to-frame snapping between angles)
    const curFacing = Number.isFinite(g.facing) ? g.facing : forwardBase;
    let turn = desiredFacing - curFacing;
    while (turn > Math.PI) turn -= Math.PI * 2;
    while (turn < -Math.PI) turn += Math.PI * 2;
    const step = clamp(turn * 0.30, -0.11, 0.11);
    g.facing = Math.abs(turn) < 0.004 ? desiredFacing : curFacing + step;
  }

  if (puck.owner === g) {
    g.postHugMode = null;
    if (!g.saveTimer || g.saveTimer <= 0) {
      g.aiTag = 'COVER PUCK';
    }
    g.aiDetail = `${g.name} holding onto puck for whistle`;
    if (g.holdTimer >= 0.68) {
      onWhistle(g);
    }
  } else if (!g.saveTimer || g.saveTimer <= 0) {
    if (g.postHugMode === 'rvh') {
      g.aiTag = 'RVH POST HUG';
      g.aiDetail = 'Butterfly RVH sealing short-side post & jam';
    } else if (g.postHugMode === 'stand') {
      g.aiTag = 'POST HUG';
      g.aiDetail = 'Stand-up post lean sealing near pipe';
    } else {
      g.aiTag = 'TRACKING';
      g.aiDetail = 'Square to puck at top of crease';
    }
  }
}

export function updateAIDecisions(state, dt, onLog, onWhistle) {
  const puck = state.puck;
  const owner = puck.owner;

  if (!state.teamDefenseMode) state.teamDefenseMode = {};
  if (!state.activeDefenseScheme) state.activeDefenseScheme = {};
  if (!state.defSchemeTimers) state.defSchemeTimers = {};

  for (const g of state.players.filter(p => p.isGoalie && !isPlayerUnavailable(p))) {
    updateGoalieAI(g, state, onWhistle);
  }

  if (owner && owner.isGoalie) {
    for (const s of state.players.filter(p => !p.isGoalie)) {
      if (s.humanCtrl || s.knockdownTimer > 0 || isPlayerUnavailable(s)) continue;
      s.targetX = s.x + s.vx * 0.1;
      s.targetY = s.y + s.vy * 0.1;
      s.aiTag = 'HOLD UP';
      s.aiDetail = 'Goalie covering puck for whistle';
      s.debugScores = { shoot: 0, pass: 0, carry: 0, passOptions: [] };
    }
    return;
  }

  const activeSides = Array.from(new Set(state.players.map(p => p.team)));
  const lightningStatues = state.players.filter(p => p.penaltyState === 'lightning' && (p.penaltyClock || 0) > 0);

  for (const team of activeSides) {
    const skaters = state.players.filter(p => p.team === team && !p.isGoalie && !isPlayerUnavailable(p));
    const opponents = state.players.filter(p => p.team !== team && !p.isGoalie && !isPlayerUnavailable(p));
    const activeOpponents = opponents.filter(p => !(p.knockdownTimer > 0));
    const iceObstacles = [...activeOpponents, ...lightningStatues];
    const oppGoalie = state.players.find(p => p.team !== team && p.isGoalie && !isPlayerUnavailable(p));
    const attackDir = getAttackDir(team);
    const oppGoalX = getOpponentGoalX(team);
    const ownGoalX = getOwnGoalX(team);

    if (skaters.length === 0) continue;

    for (const s of skaters) {
      if (puck.owner !== s) {
        s.breakawayPlan = null;
        s.breakawayAnnounced = false;
        s._breakawayVoiceCalled = false;
        s._possMaxGoalDist = 0;
        s.carrierStallTimer = 0;
        s._stallAnchorX = undefined;
        s._stallAnchorY = undefined;
        s.evadeLockTimer = 0;
        s.evadeDirY = 0;
        s.evadeMode = null;
        s.qbWalkTimer = 0;
        s.qbWalkSide = 0;
        s.closeContactTimer = 0;
      } else {
        const curGDist = Math.hypot(oppGoalX - s.x, 50 - s.y);
        s._possMaxGoalDist = Math.max(s._possMaxGoalDist || 0, curGDist);
      }
      s.routeTimer = (s.routeTimer || 0) - dt;
      if (s.routeTimer <= 0) {
        s.routeTimer = 2.6 + Math.random() * 0.8;
        s.routeBiasX = (Math.random() - 0.5) * 5;
        s.routeBiasY = (Math.random() - 0.5) * 5;
        s.driveStyle = Math.random();

        const st = s.style || 'balanced';
        const r = Math.random();
        if (s.role === 'D') {
          s.maneuverMode = st === 'sniper' ? 'flank_snipe' : 'drive';
        } else if (st === 'playmaker') {
          s.maneuverMode = r < 0.24 ? 'behind_net' : 'drive';
        } else if (st === 'elusive') {
          s.maneuverMode = r < 0.20 ? 'behind_net' : 'drive';
        } else if (st === 'sniper') {
          s.maneuverMode = r < 0.10 ? 'behind_net' : 'flank_snipe';
        } else if (st === 'grinder') {
          s.maneuverMode = r < 0.12 ? 'behind_net' : 'crash';
        } else {
          s.maneuverMode = r < 0.12 ? 'behind_net' : 'drive';
        }
      }
    }

    // ========================================================================
    // CASE A: OFFENSE — Clear-Path Net Drives, Possession Retention & Breakaways
    // ========================================================================
    if (owner && owner.team === team && !owner.isGoalie && !isPlayerUnavailable(owner)) {
      const offPuck = skaters.filter(p => p.id !== owner.id);
      let pointPlayer = offPuck.find(p => p.role === 'D') || offPuck[1];
      let weakSideWing = offPuck.find(p => p.id !== (pointPlayer && pointPlayer.id)) || offPuck[0];

      const inOffZone = isLeftSide(team) ? owner.x >= 126 : owner.x <= 74;
      const inOwnDefZoneForRoutes = isLeftSide(team) ? owner.x <= 75 : owner.x >= 125;
      const carrierBehindNet = (oppGoalX - owner.x) * attackDir < 2.2 && Math.abs(owner.x - oppGoalX) < 13;
      if ((owner.recentWrapTimer || 0) > 0) {
        owner.recentWrapTimer = Math.max(0, owner.recentWrapTimer - dt);
      }
      if (carrierBehindNet) {
        owner.behindNetTimer = (owner.behindNetTimer || 0) + dt;
      } else {
        owner.behindNetTimer = 0;
      }

      const carrierTop = resolveStableTopHalf(owner, 4.2);

      if (weakSideWing && !weakSideWing.humanCtrl && !(weakSideWing.knockdownTimer > 0)) {
        const wStyle = weakSideWing.style || 'balanced';
        const wHand = weakSideWing.hand || 'R';
        const favoredOffWingY = (wHand === 'L')
          ? (attackDir === 1 ? 64 : 36)
          : (attackDir === 1 ? 36 : 64);

        if (!inOffZone) {
          // On defensive-zone breakouts, present wide along the far-side boards (or stretch middle ONLY if wide open)
          const baseBreakoutY = inOwnDefZoneForRoutes ? (carrierTop ? 79 : 21) : (carrierTop ? 69 : 31);
          const targetWingY = clamp(baseBreakoutY + (weakSideWing.routeBiasY || 0) * 0.45, 13, 87);
          const targetWingX = clamp(owner.x + attackDir * (26 + (weakSideWing.routeBiasX || 0) * 0.5), 30, 170);
          const spaced = adjustTargetForOpenIce(targetWingX, targetWingY, weakSideWing, skaters, iceObstacles, 15, 22);
          weakSideWing.targetX = spaced.x;
          weakSideWing.targetY = spaced.y;
          weakSideWing.aiTag = inOwnDefZoneForRoutes ? 'BOARD OUTLET' : 'STREAK AHEAD';
          weakSideWing.aiDetail = inOwnDefZoneForRoutes
            ? 'Opening wide breakout lane along the side boards'
            : 'Sprinting up-ice into open breakout lane';
        } else {
          const weakY = carrierTop ? 61 : 39;
          const snipeWeakY = (carrierTop && favoredOffWingY > 50) || (!carrierTop && favoredOffWingY < 50)
            ? favoredOffWingY
            : (carrierTop ? 63 : 37);
          const candidates = [
            { x: oppGoalX - attackDir * 21, y: weakY, priority: 23 + (wStyle === 'aggressive' ? 4 : 0), tag: 'SLOT CUT', detail: 'Cutting to weak-side slot for one-timer' },
            { x: oppGoalX - attackDir * 25, y: snipeWeakY, priority: wStyle === 'sniper' ? 25 : 12, tag: 'SNIPE POCKET', detail: `Drifting to weak-side circle (${wHand}-shot)` },
            { x: oppGoalX - attackDir * 32, y: clamp(weakY + (carrierTop ? 7 : -7), 22, 78), priority: (wStyle === 'playmaker' || wStyle === 'elusive') ? 13 : 8, tag: 'GET OPEN', detail: 'Peeling higher away from defenders to open pass lane' },
            { x: oppGoalX - attackDir * 14, y: carrierTop ? 56 : 44, priority: wStyle === 'grinder' ? 24 : (carrierBehindNet ? 22 : 10), tag: wStyle === 'grinder' ? 'NET FRONT' : 'BACKDOOR', detail: 'Presenting target right on the doorstep' }
          ];
          const chosen = findBestOpenOffensiveSpot(candidates, weakSideWing, owner, skaters, activeOpponents);
          const spaced = adjustTargetForOpenIce(chosen.x, chosen.y, weakSideWing, skaters, iceObstacles, 13, 21);
          weakSideWing.targetX = spaced.x;
          weakSideWing.targetY = spaced.y;
          weakSideWing.aiTag = chosen.tag;
          weakSideWing.aiDetail = chosen.detail;
        }
        weakSideWing.debugScores = { shoot: 0, pass: 0, carry: 0, passOptions: [] };
      }

      if (pointPlayer && !pointPlayer.humanCtrl && !(pointPlayer.knockdownTimer > 0) && pointPlayer !== weakSideWing) {
        const pStyle = pointPlayer.style || 'balanced';
        const pHand = pointPlayer.hand || 'R';
        const isDefRole = pointPlayer.role === 'D';
        const isOffQB = isOffensiveMindedDefenseman(pointPlayer);
        const onPowerPlay = activeOpponents.length < skaters.length;
        const minOppToCarrier = activeOpponents.reduce(
          (best, o) => Math.min(best, Math.hypot(o.x - owner.x, o.y - owner.y)),
          999
        );
        const carrierContested = minOppToCarrier < 12.0;
        const maxOppReleaseDepth = activeOpponents.reduce(
          (mx, o) => Math.max(mx, (oppGoalX - o.x) * attackDir),
          0
        );
        const maxCherryPickerDepth = activeOpponents.reduce(
          (mx, o) => ((owner.x - o.x) * attackDir > 8 ? Math.max(mx, (oppGoalX - o.x) * attackDir) : mx),
          0
        );
        const forwardCoveringHigh = offPuck.some(
          tm => tm.id !== pointPlayer.id && (oppGoalX - tm.x) * attackDir >= 49
        );

        if (!inOffZone) {
          // Strong-side wall breakout outlet in own zone; responsible trailing safety hinge through neutral zone!
          const baseSupportY = inOwnDefZoneForRoutes
            ? (carrierTop ? 18 : 82)
            : (50 + (carrierTop ? 11 : -11));
          const baseY = clamp(baseSupportY + (pointPlayer.routeBiasY || 0) * 0.40, 14, 86);
          const rushLead = inOwnDefZoneForRoutes
            ? (isDefRole ? 5 : 14)
            : (isDefRole ? (isOffQB ? -14 : -19) : -9);
          let pointX = clamp(owner.x + attackDir * (rushLead + (pointPlayer.routeBiasX || 0) * 0.35), 24, 176);
          // Defenseman stays goal-side of any cherry-picking opponent forward leaking behind the rush!
          if (isDefRole && !onPowerPlay && !forwardCoveringHigh && !inOwnDefZoneForRoutes && maxCherryPickerDepth > 68) {
            const safeGuardX = oppGoalX - attackDir * clamp(maxCherryPickerDepth + 8, 74, 148);
            pointX = isLeftSide(team) ? Math.min(pointX, safeGuardX) : Math.max(pointX, safeGuardX);
          }
          const spaced = adjustTargetForOpenIce(pointX, baseY, pointPlayer, skaters, iceObstacles, 14, 24);
          pointPlayer.targetX = spaced.x;
          pointPlayer.targetY = spaced.y;
          pointPlayer.aiTag = inOwnDefZoneForRoutes ? 'WALL BREAKOUT' : 'HIGH SUPPORT';
          pointPlayer.aiDetail = inOwnDefZoneForRoutes
            ? 'Supporting breakout from goal-side hinge'
            : 'Trailing rush as safety defenseman & outlet';
        } else {
          const favoredPointY = (pHand === 'L')
            ? (attackDir === 1 ? 57 : 43)
            : (attackDir === 1 ? 43 : 57);
          const oppSide = isLeftSide(team) ? 'right' : 'left';
          const myScore = (state.score && state.score[team]) || 0;
          const oppScore = (state.score && state.score[oppSide]) || 0;
          const trailingLatePush = (state.period || 1) >= 3 && (state.clock || 999) < 360 && myScore < oppScore;

          const highThreatOpponent = maxOppReleaseDepth > 35;
          const lowDefendersCount = activeOpponents.filter(
            d => (oppGoalX - d.x) * attackDir < 25
          ).length;

          // Only pinch below the point when on a power play, trailing late with clean possession,
          // or when a forward is covering high / all opponents are pinned deep & carrier isn't about to turn it over!
          const canPinchCreep =
            onPowerPlay ||
            (trailingLatePush && !carrierContested && maxOppReleaseDepth < 43) ||
            (!carrierContested &&
              maxOppReleaseDepth < 33 &&
              (forwardCoveringHigh || (isOffQB && carrierBehindNet && lowDefendersCount >= 2)));

          // Offensive blue line is 64 ft from oppGoalX; keep D disciplined near the point to shut down counter-breakaways!
          const baseQbDepth = (carrierContested || highThreatOpponent)
            ? (isOffQB ? 54 : 58)
            : (isOffQB ? 48 : 53);
          const baseSafetyDepth = (carrierContested || highThreatOpponent)
            ? (isOffQB ? 59 : 63)
            : (isOffQB ? 54 : 59);
          const relevantHighOppDepth = maxOppReleaseDepth <= 78 ? maxOppReleaseDepth : 0;
          const guardDepth = (!onPowerPlay && !forwardCoveringHigh && relevantHighOppDepth > 36)
            ? clamp(relevantHighOppDepth + 8, 50, 64)
            : 0;
          const qbDepth = Math.max(baseQbDepth, guardDepth);
          const safetyDepth = Math.max(baseSafetyDepth, guardDepth > 0 ? Math.min(66, guardDepth + 3) : 0);

          const candidates = [
            {
              x: oppGoalX - attackDir * qbDepth,
              y: favoredPointY,
              priority: (!highThreatOpponent && !carrierContested && isOffQB) ? 19 : (pStyle === 'sniper' ? 17 : 15),
              tag: isOffQB ? 'QB BLUE LINE' : 'BLUE LINE',
              detail: isOffQB
                ? `Quarterbacking offensive blue line in ${pHand}-shot lane`
                : `Holding blue line in ${pHand}-shot lane`
            },
            {
              x: oppGoalX - attackDir * safetyDepth,
              y: lerp(50, carrierTop ? 60 : 40, 0.55),
              priority: (highThreatOpponent || carrierContested) ? 23 : (isOffQB ? 16 : 19),
              tag: 'POINT SAFETY',
              detail: 'Staying back at center-point hinge to prevent breakaways'
            }
          ];
          if (canPinchCreep) {
            candidates.push({
              x: oppGoalX - attackDir * (isOffQB ? 35 : 39),
              y: 50 + (carrierTop ? 10 : -10),
              priority: onPowerPlay ? 19 : 17,
              tag: 'PINCH IN!',
              detail: 'Calculated pinch into open high circle with safety cover'
            });
          }
          const chosen = findBestOpenOffensiveSpot(candidates, pointPlayer, owner, skaters, activeOpponents);
          const spaced = adjustTargetForOpenIce(chosen.x, chosen.y, pointPlayer, skaters, iceObstacles, 13, 23);
          pointPlayer.targetX = spaced.x;
          pointPlayer.targetY = spaced.y;
          pointPlayer.aiTag = chosen.tag;
          pointPlayer.aiDetail = chosen.detail;
        }
        pointPlayer.debugScores = { shoot: 0, pass: 0, carry: 0, passOptions: [] };
      }

      // Human-controlled puck carrier: NEVER make AI choices (windup, shoot, pass, clear, or target)!
      if (owner.humanCtrl) {
        owner.carrierStallTimer = 0;
        owner.behindNetTimer = 0;
        owner.breakawayPlan = null;
        owner.breakawayAnnounced = false;
        continue;
      }

      if (owner.slapWindupTimer > 0) {
        owner.slapWindupTimer -= dt;
        const aimAng = Math.atan2(50 - owner.y, oppGoalX - owner.x);
        owner.facing = aimAng;
        owner.targetX = owner.x + Math.cos(aimAng) * 8;
        owner.targetY = owner.y + Math.sin(aimAng) * 8;
        owner.aiTag = 'WINDUP!';
        owner.aiDetail = 'Stick raised high — loading up slapshot!';
        if (owner.slapWindupTimer <= 0) {
          executeShot(owner, state, onLog, true);
        }
        continue;
      }

      const shootScore = evaluateShotUtility(owner, state.players);
      const passOptions = evaluatePassOptions(owner, state.players);
      const bestPass = passOptions[0] || { score: 0, target: null };

      // Emergency Villager whose starter is healed & waiting at the bench: dish or dump puck immediately so they can skate off!
      if (owner.isEmergencyVillager && owner.readyForBenchSwap && (owner.holdTimer || 0) >= 0.14) {
        const cleanDish = passOptions.find(o => o.target && !o.blockedByTraffic && o.leadX !== undefined);
        if (cleanDish) {
          executePass(owner, cleanDish, state, onLog);
        } else {
          executePenaltyKillClear(owner, state, onLog);
        }
        continue;
      }

      const distToGoal = Math.hypot(oppGoalX - owner.x, 50 - owner.y);
      const forwardGoalDist = (oppGoalX - owner.x) * attackDir;
      const netDriveTargetX = oppGoalX - attackDir * 14.5;
      const netDriveTargetY = clamp(lerp(owner.y, 50, 0.72), 41, 59);

      let nearestDef = 999;
      let minAheadDefDist = 999;
      let closestDefObj = null;
      let defendersGoalSide = 0;
      let defendersPressuring = 0;
      let shotLaneBlocked = false;
      let defenderBlockingDrive = false;
      let blockingDefObj = null;

      for (const d of activeOpponents) {
        const dd = Math.hypot(d.x - owner.x, d.y - owner.y);
        const dBack = isDefenderBackskating(d);
        if (dd < nearestDef) {
          nearestDef = dd;
          closestDefObj = d;
        }
        if (dd < (dBack ? 9.8 : 9.2)) defendersPressuring++;
        const fwdToDef = (d.x - owner.x) * attackDir;
        if (fwdToDef > 1.0) {
          minAheadDefDist = Math.min(minAheadDefDist, dd);
        }
        if (fwdToDef > 0.5 && dd < (dBack ? 9.8 : 9.0) && pointToSegmentDist(d.x, d.y, owner.x, owner.y, oppGoalX, 50) < (dBack ? 3.85 : 3.6)) {
          shotLaneBlocked = true;
        }
        const laneDist = pointToSegmentDist(d.x, d.y, owner.x, owner.y, netDriveTargetX, netDriveTargetY);
        const blockLaneR = dBack ? 5.85 : 5.0;
        const blockLatR = dBack ? 5.65 : 4.8;
        const blockLookahead = dBack ? 22.0 : 18.0;
        if (
          (fwdToDef > 1.0 && fwdToDef < Math.min(blockLookahead, Math.max(7, forwardGoalDist)) && laneDist < blockLaneR) ||
          (fwdToDef > 0.6 && fwdToDef < (dBack ? 13.5 : 11.0) && Math.abs(d.y - owner.y) < blockLatR)
        ) {
          defenderBlockingDrive = true;
          if (!blockingDefObj || dd < Math.hypot(blockingDefObj.x - owner.x, blockingDefObj.y - owner.y)) {
            blockingDefObj = d;
          }
        }
        // Only defenders actually IN FRONT (closer to opponent's goal / crease than carrier) count as goal-side!
        // A chasing defender behind the carrier never cancels a breakaway or path to the net, whereas an inside
        // defender closer to (oppGoalX, 50) than a wide wing carrier IS goal-side protecting the net!
        const defDistToGoal = Math.hypot(oppGoalX - d.x, 50 - d.y);
        const radialGoalSide = distToGoal - defDistToGoal;
        const isGoalSideX =
          (fwdToDef > 1.8 || (radialGoalSide > 2.2 && fwdToDef > -3.5)) &&
          (attackDir === 1 ? d.x < oppGoalX + 2 : d.x > oppGoalX - 2);
        if (isGoalSideX && (Math.abs(d.y - 50) < 34 || Math.abs(d.y - owner.y) < (dBack ? 13.6 : 13.0))) {
          defendersGoalSide++;
        }
      }

      // Check if an immobilized Wizard-lightning statue is directly blocking the carrier's lane!
      let statueBlockingDrive = false;
      for (const st of lightningStatues) {
        if (st.id === owner.id) continue;
        const dStat = Math.hypot(st.x - owner.x, st.y - owner.y);
        const fwdStat = (st.x - owner.x) * attackDir;
        const laneStat = pointToSegmentDist(st.x, st.y, owner.x, owner.y, oppGoalX, clamp(owner.y, 38, 62));
        if ((fwdStat > -1.0 && fwdStat < 20 && laneStat < 5.6) || dStat < owner.r + st.r + 1.8) {
          statueBlockingDrive = true;
          if (!blockingDefObj || dStat < Math.hypot(blockingDefObj.x - owner.x, blockingDefObj.y - owner.y)) {
            blockingDefObj = st;
          }
        }
      }

      const ownerSpeedNow = Math.hypot(owner.vx || 0, owner.vy || 0);
      if (typeof owner._stallAnchorX !== 'number' || typeof owner._stallAnchorY !== 'number') {
        owner._stallAnchorX = owner.x;
        owner._stallAnchorY = owner.y;
      }
      const stallAnchorDisp = Math.hypot(owner.x - owner._stallAnchorX, owner.y - owner._stallAnchorY);
      if (stallAnchorDisp >= 7.2) {
        owner._stallAnchorX = owner.x;
        owner._stallAnchorY = owner.y;
        owner.carrierStallTimer = Math.max(0, (owner.carrierStallTimer || 0) - dt * 1.6);
      } else if (owner.holdTimer > 0.25 && ownerSpeedNow < 7.5 && (defenderBlockingDrive || statueBlockingDrive || nearestDef < 5.8)) {
        // Only accumulate stall timer when genuinely stopped/pinned — NEVER while skating with a defender chasing!
        owner.carrierStallTimer = (owner.carrierStallTimer || 0) + dt;
      } else {
        owner.carrierStallTimer = Math.max(0, (owner.carrierStallTimer || 0) - dt * 1.1);
      }
      const carrierStalled = (owner.carrierStallTimer || 0) > 0.68;

      if ((owner.evadeLockTimer || 0) > 0) {
        owner.evadeLockTimer = Math.max(0, owner.evadeLockTimer - dt);
      }
      if ((owner.qbWalkTimer || 0) > 0) {
        owner.qbWalkTimer = Math.max(0, owner.qbWalkTimer - dt);
      }

      const minTeammateDistToGoal = offPuck.reduce(
        (m, tm) => Math.min(m, Math.hypot(oppGoalX - tm.x, 50 - tm.y)),
        999
      );
      const closerToNetThanTeammates = distToGoal < minTeammateDistToGoal - 2.0;
      const carrierHeavilyCovered =
        defendersPressuring >= 2 ||
        ((defenderBlockingDrive || statueBlockingDrive) && minAheadDefDist < 8.2 && nearestDef < 7.8);

      const onBreakaway =
        !carrierBehindNet &&
        !statueBlockingDrive &&
        !carrierStalled &&
        defendersGoalSide === 0 &&
        distToGoal < 88 &&
        forwardGoalDist > 8;
      const hasClearPathToNet =
        !carrierBehindNet &&
        !statueBlockingDrive &&
        !carrierStalled &&
        forwardGoalDist > 9 &&
        (onBreakaway || (!defenderBlockingDrive && Math.abs(owner.y - 50) < 38));
      const badAngleSide = !carrierBehindNet && Math.abs(owner.y - 50) > 22 && distToGoal < 30;
      const ownerStyle = owner.style || 'balanced';
      const ownerHand = owner.hand || 'R';

      if (!onBreakaway) {
        owner.breakawayPlan = null;
        if (forwardGoalDist > 70) {
          owner.breakawayAnnounced = false;
        }
      } else {
        if (!owner.breakawayPlan) {
          owner.breakawayPlan = chooseBreakawayPlan(owner, oppGoalie, oppGoalX, attackDir);
        }
        const brokeInFromHigh = (owner._possMaxGoalDist || distToGoal) >= 47;
        if (
          !owner.breakawayAnnounced &&
          brokeInFromHigh &&
          distToGoal < 56 &&
          distToGoal > 24 &&
          ownerSpeedNow > 15 &&
          Math.abs(owner.y - 50) < 28 &&
          nearestDef > 9.5 &&
          minAheadDefDist > 14.0 &&
          onLog
        ) {
          owner.breakawayAnnounced = true;
          onLog(`${owner.name} has a breakaway in alone on goal!`, owner.team, true);
        }
      }

      const isOffQBOwner = owner.role === 'D' && isOffensiveMindedDefenseman(owner);
      const ownerCanDiveAsD =
        owner.role !== 'D' ||
        onBreakaway ||
        activeOpponents.length < skaters.length ||
        (isOffQBOwner &&
          hasClearPathToNet &&
          nearestDef > 20.5 &&
          (offPuck.some(tm => (oppGoalX - tm.x) * attackDir >= 48) ||
            !activeOpponents.some(d => (oppGoalX - d.x) * attackDir > 35)));
      const dHoldingPointHigh = owner.role === 'D' && inOffZone && !carrierBehindNet && !ownerCanDiveAsD;
      const dBreakoutMover = owner.role === 'D' && !inOffZone && !onBreakaway;
      const dStayBackCarry = dHoldingPointHigh || dBreakoutMover;

      const holdDecay = (!dStayBackCarry && (onBreakaway || (hasClearPathToNet && closerToNetThanTeammates)))
        ? 0
        : (dHoldingPointHigh
            ? Math.round(clamp((owner.holdTimer - 0.50) * 18, 0, 28))
            : (dBreakoutMover
                ? Math.round(clamp((owner.holdTimer - 0.45) * 16, 0, 24))
                : Math.round(clamp((owner.holdTimer - 1.15) * 9, 0, 14))));
      // Do not penalize carryScore for defenders chasing behind the carrier when the forward path to the net is open!
      const frontPressurePen = (hasClearPathToNet && !dStayBackCarry)
        ? 0
        : (minAheadDefDist > 15 ? 8 : -(15 - minAheadDefDist) * 1.45);
      const carryBase = onBreakaway
        ? 80
        : (dStayBackCarry
            ? (defenderBlockingDrive ? 45 : 53)
            : (hasClearPathToNet
                ? (closerToNetThanTeammates ? 72 : 66)
                : (carrierBehindNet ? 55 : (defenderBlockingDrive ? 46 : 54))));
      const carryScore = clamp(
        Math.round(
          carryBase
          + frontPressurePen
          + (distToGoal > 58 && !dStayBackCarry ? 7 : 0)
          - holdDecay
          - (carrierStalled ? 26 : 0)
        ),
        16,
        88
      );

      owner.debugScores = { shoot: shootScore, pass: bestPass.score, carry: carryScore, passOptions };

      // --- Human teammate called for the puck (stick tap). The AI carrier decides whether it is
      // actually an ADVANTAGE: never off a breakaway, never a short hospital pass to a covered/nearby caller,
      // and backward calls toward the blue line require the caller to be considerably open!
      if (owner.passCallFromId) {
        const callAge = (owner.holdTimer || 0) - (owner.passCallHold || 0);
        const callOpt = passOptions.find(o => o.target && o.target.id === owner.passCallFromId);
        if (callAge < 0 || callAge > 1.6 || !callOpt || !callOpt.target.humanCtrl) {
          owner.passCallFromId = null;
        } else if (callAge >= 0.08 && callOpt.leadX !== undefined && !callOpt.blockedByTraffic && !onBreakaway) {
          const callDist = callOpt.passDist || Math.hypot(callOpt.target.x - owner.x, callOpt.target.y - owner.y);
          const callerGain = (callOpt.leadX - owner.x) * attackDir;
          const callerCloserToNet = (callOpt.tmDistToGoal || 999) < distToGoal - 3.0;
          const worthIt = callDist >= 16.5 && (hasClearPathToNet
            ? (callerCloserToNet && callerGain > 5 && (callOpt.minLaneClearance || 0) >= 9.0 && (callOpt.targetOpenness || 0) >= 13.5)
            : (!callOpt.isBackward
                ? ((callOpt.minLaneClearance || 0) >= 8.0 && (callOpt.targetOpenness || 0) >= 12.5 && (callDist >= 21.0 || (callOpt.targetOpenness || 0) >= nearestDef + 4.5))
                : (Boolean(callOpt.veryClear) || (callDist >= 21.0 && (callOpt.minLaneClearance || 0) >= 10.5 && (callOpt.targetOpenness || 0) >= (callOpt.isBlueLinePoint ? 19.5 : 17.5) && (callOpt.targetOpenness || 0) >= nearestDef + 6.0))));
          if (worthIt) {
            owner.passCallFromId = null;
            executePass(owner, callOpt, state, onLog);
            continue;
          }
          owner.aiDetail = hasClearPathToNet ? 'Heard the call — lane to the net is open, driving!' : 'Heard the call — caller is covered/close, holding off!';
        }
      }

      let carryTag = onBreakaway ? 'BREAKAWAY!' : 'CARRY';
      let carryDetail = `Skating into scoring lane (Carry ${carryScore})`;

      const wantsBehindNet =
        inOffZone &&
        !onBreakaway &&
        !hasClearPathToNet &&
        !(owner.recentWrapTimer > 0 && !carrierBehindNet) &&
        (carrierBehindNet ||
          (owner.maneuverMode === 'behind_net' &&
            forwardGoalDist < 26 &&
            Math.abs(owner.y - 50) > 14 &&
            shootScore < 52));

      const rawProtectTrigger =
        defenderBlockingDrive ||
        statueBlockingDrive ||
        carrierStalled;

      const wantsPossessionProtect =
        !onBreakaway &&
        !hasClearPathToNet &&
        !wantsBehindNet &&
        (rawProtectTrigger || (owner.evadeLockTimer || 0) > 0);

      if (!wantsPossessionProtect) {
        owner.evadeLockTimer = 0;
        owner.evadeDirY = 0;
        owner.evadeMode = null;
      }

      if (!wantsBehindNet && !carrierBehindNet && forwardGoalDist > 5.0) {
        owner.behindNetExitSide = null;
      }

      if (onBreakaway && owner.breakawayPlan) {
        const plan = owner.breakawayPlan;
        let bx, by;
        if (plan.type === 'deke') {
          if (distToGoal > 24) {
            bx = oppGoalX - attackDir * 19;
            by = clamp(50 + plan.startSide * 6.2, 38, 62);
            carryTag = 'BREAKAWAY FAKE';
            carryDetail = 'Showing outside fake to freeze the goalie!';
          } else {
            plan.cutTriggered = true;
            bx = oppGoalX - attackDir * 12.2;
            by = clamp(50 - plan.startSide * 7.2, 39, 61);
            carryTag = 'DEKE MOVE!';
            carryDetail = 'Pulling forehand-backhand deke around the goalie!';
          }
        } else if (plan.type === 'across') {
          if (distToGoal > 28) {
            bx = oppGoalX - attackDir * 22;
            by = clamp(50 + plan.startSide * 8.5, 36, 64);
            carryTag = 'BREAKAWAY!';
            carryDetail = 'Approaching on the wing to cut across the crease!';
          } else {
            plan.cutTriggered = true;
            bx = oppGoalX - attackDir * 13.0;
            by = clamp(50 - plan.startSide * 8.8, 38, 62);
            carryTag = 'CUT ACROSS!';
            carryDetail = 'Cutting laterally across the crease to open the far post!';
          }
        } else {
          bx = oppGoalX - attackDir * 16.5;
          by = clamp(lerp(owner.y, 50 + plan.startSide * 3.5, 0.72), 41, 59);
          carryTag = 'BREAKAWAY SNIPE';
          carryDetail = 'Bearing down in full stride to pick a corner!';
        }
        const safeBreak = lightningStatues.length > 0
          ? adjustTargetForOpenIce(bx, by, owner, [], lightningStatues, 10, 0)
          : { x: bx, y: by };
        owner.targetX = safeBreak.x;
        owner.targetY = safeBreak.y;
      } else if (owner.role === 'D' && inOffZone && !carrierBehindNet && forwardGoalDist > 22 && !wantsPossessionProtect) {
        const isOffQB = isOffensiveMindedDefenseman(owner);
        const onPowerPlay = activeOpponents.length < skaters.length;
        const highThreatOpponent = activeOpponents.some(
          d => (oppGoalX - d.x) * attackDir > 35
        );
        const teammateCoveringHigh = offPuck.some(
          tm => (oppGoalX - tm.x) * attackDir >= 48
        );
        const canDiveIn =
          onPowerPlay ||
          (isOffQB &&
            hasClearPathToNet &&
            nearestDef > 20.5 &&
            (teammateCoveringHigh || !highThreatOpponent));

        if (canDiveIn) {
          const diveX = oppGoalX - attackDir * 28.5;
          const diveY = clamp(lerp(owner.y, 50, 0.55), 30, 70);
          const spaced = adjustTargetForOpenIce(diveX, diveY, owner, skaters, iceObstacles, 14, 21);
          owner.targetX = spaced.x;
          owner.targetY = spaced.y;
          carryTag = 'QB DIVE IN!';
          carryDetail = 'Offensive D stepping into open high circle with safety cover!';
        } else {
          // Walk the blue line laterally inside effective point-shot range while staying back to prevent breakaways!
          const walkDepth = isOffQB ? 44.0 : 47.5;
          const qbX = oppGoalX - attackDir * walkDepth;
          const reachedWalkEnd =
            (owner.qbWalkSide < 0 && owner.y < 31) ||
            (owner.qbWalkSide > 0 && owner.y > 69);
          if ((owner.qbWalkTimer || 0) <= 0 || !owner.qbWalkSide || reachedWalkEnd) {
            let topClear = 999;
            let botClear = 999;
            for (const d of iceObstacles) {
              topClear = Math.min(topClear, Math.hypot(d.x - qbX, d.y - 33));
              botClear = Math.min(botClear, Math.hypot(d.x - qbX, d.y - 67));
            }
            if (reachedWalkEnd) {
              owner.qbWalkSide = -owner.qbWalkSide;
            } else if (Math.abs(botClear - topClear) > 3.5) {
              owner.qbWalkSide = botClear >= topClear ? 1 : -1;
            } else {
              owner.qbWalkSide = owner.y < 48 ? 1 : (owner.y > 52 ? -1 : (ownerHand === 'L' ? 1 : -1));
            }
            owner.qbWalkTimer = 0.95;
          }
          const walkY = owner.qbWalkSide > 0 ? 67 : 33;
          const spaced = adjustTargetForOpenIce(qbX, walkY, owner, skaters, lightningStatues, 12, 18);
          owner.targetX = spaced.x;
          owner.targetY = spaced.y;
          carryTag = isOffQB ? 'QB WALK LINE' : 'HOLD POINT';
          carryDetail = isOffQB
            ? 'Walking the blue line to create space & look for screens/lanes'
            : 'Controlling the point & staying back for defensive transition';
        }
      } else if (hasClearPathToNet && !wantsPossessionProtect) {
        const dShouldPullUpHigh =
          owner.role === 'D' &&
          !onBreakaway &&
          forwardGoalDist < 74 &&
          activeOpponents.length >= skaters.length &&
          !offPuck.some(tm => (oppGoalX - tm.x) * attackDir >= 48);
        if (dShouldPullUpHigh) {
          const pullDepth = isOffensiveMindedDefenseman(owner) ? 44.0 : 48.0;
          const pullX = oppGoalX - attackDir * pullDepth;
          const pullY = clamp(lerp(owner.y, 50, 0.35), 24, 76);
          const spaced = adjustTargetForOpenIce(pullX, pullY, owner, skaters, iceObstacles, 13, 20);
          owner.targetX = spaced.x;
          owner.targetY = spaced.y;
          carryTag = 'GAIN BLUE LINE';
          carryDetail = 'Carrying across blue line & pulling up at point to prevent counter-breakaway';
        } else {
          // Clear lane to the net — forwards (and D on genuine breakaways / covered rushes) drive hard!
          const clearTargetX = oppGoalX - attackDir * 15.2;
          const clearTargetY = clamp(lerp(owner.y, 50, 0.74), 40, 60);
          const spaced = adjustTargetForOpenIce(clearTargetX, clearTargetY, owner, skaters, iceObstacles, 13, 20);
          owner.targetX = spaced.x;
          owner.targetY = spaced.y;
          carryTag = 'DRIVE NET!';
          carryDetail = 'Clear lane to the goal — driving straight to the net!';
        }
      } else if (wantsBehindNet) {
        if (!owner.behindNetExitSide) {
          // Pick whichever post has MORE open space away from opposing defenders and LOCK it for the whole visit!
          const postX = oppGoalX - attackDir * 4.5;
          let minTopDef = 999;
          let minBotDef = 999;
          for (const d of activeOpponents) {
            minTopDef = Math.min(minTopDef, Math.hypot(d.x - postX, d.y - 37.5));
            minBotDef = Math.min(minBotDef, Math.hypot(d.x - postX, d.y - 62.5));
          }
          if (Math.abs(minBotDef - minTopDef) > 3.5) {
            owner.behindNetExitSide = minBotDef >= minTopDef ? 1 : -1;
          } else {
            owner.behindNetExitSide = carrierTop ? 1 : -1;
          }
        }
        const exitSide = owner.behindNetExitSide;
        if ((owner.behindNetTimer || 0) < 0.85) {
          const behindX = isLeftSide(team) ? 195.2 : 4.8;
          const swayY = 50 + exitSide * 11.8;
          const spaced = adjustTargetForOpenIce(behindX, swayY, owner, skaters, iceObstacles, 10, 17, true);
          owner.targetX = spaced.x;
          owner.targetY = spaced.y;
          carryTag = 'BEHIND NET';
          carryDetail = 'Gliding behind the net to attack the open post!';
        } else {
          // Keep `owner.behindNetExitSide` LOCKED while curling out so `wrapY` NEVER flips across y=50!
          const wrapY = 50 + exitSide * 13.8;
          const wrapX = oppGoalX - attackDir * 17.5;
          owner.targetX = wrapX;
          owner.targetY = wrapY;
          owner.recentWrapTimer = 2.4;
          owner.maneuverMode = 'drive';
          carryTag = 'WRAPAROUND!';
          carryDetail = 'Curling out from behind the net to attack the front!';
        }
      } else if (wantsPossessionProtect) {
        // Committed evasion maneuver with hysteresis: cuts laterally forward around a single defender,
        // and only curls backward when genuinely heavily covered!
        const hitBoardWall =
          (owner.y < 14.5 && (owner.evadeDirY || 0) < 0) ||
          (owner.y > 85.5 && (owner.evadeDirY || 0) > 0);
        if ((owner.evadeLockTimer || 0) <= 0 || !owner.evadeDirY || !owner.evadeMode || hitBoardWall) {
          const allowCurl = carrierHeavilyCovered && !closerToNetThanTeammates;
          const modes = allowCurl ? ['cut', 'curl'] : ['cut'];
          let bestCand = null;
          let bestVal = -999;

          for (const dirY of [-1, 1]) {
            if (owner.y < 15.5 && dirY < 0) continue;
            if (owner.y > 84.5 && dirY > 0) continue;
            for (const mode of modes) {
              const candX = mode === 'curl'
                ? clamp(owner.x - attackDir * 11.5, 24, 176)
                : clamp(owner.x + attackDir * 7.8, 22, 178);
              const candY = clamp(owner.y + dirY * 22.5, 13.5, 86.5);
              const stepDist = Math.hypot(candX - owner.x, candY - owner.y);
              if (stepDist < 7.0) continue;

              let minPathD = 999;
              let minEndD = 999;
              for (const obs of iceObstacles) {
                minPathD = Math.min(minPathD, pointToSegmentDist(obs.x, obs.y, owner.x, owner.y, candX, candY));
                minEndD = Math.min(minEndD, Math.hypot(obs.x - candX, obs.y - candY));
              }
              const boardMargin = Math.min(candY - 10, 90 - candY);
              const modeBias = mode === 'cut'
                ? (forwardGoalDist >= 20 ? 3.2 : 0.8)
                : (forwardGoalDist < 20 && nearestDef < 8.2 ? 3.4 : 0);
              const momentumBias = (owner.vy || 0) * dirY > 1.5 ? 2.0 : 0;
              const val =
                clamp(minPathD, 0, 15) * 1.65 +
                clamp(minEndD, 0, 18) * 0.85 +
                clamp(boardMargin, 0, 14) * 0.35 +
                modeBias +
                momentumBias;
              if (val > bestVal) {
                bestVal = val;
                bestCand = { dirY, mode };
              }
            }
          }

          if (!bestCand) {
            bestCand = { dirY: owner.y < 50 ? 1 : -1, mode: 'cut' };
          }
          owner.evadeDirY = bestCand.dirY;
          owner.evadeMode = bestCand.mode;
          owner.evadeLockTimer = 0.82;

          // High-skill AI finesse repertoire (Toe-Drag, Wide Deke, or Spin-o-Rama) when cutting around pressure!
          const pckSkillHere = getEffectiveSkill(owner, 'puckControl', owner.ratings.passing || 84);
          if ((owner.finesseCooldown || 0) <= 0 && nearestDef < 14.5 && pckSkillHere >= 80) {
            const roll = Math.random();
            const isFinesseStar = pckSkillHere >= 88 || ownerStyle === 'elusive' || ownerStyle === 'playmaker' || ownerStyle === 'sniper';
            const spinSign = bestCand.dirY * attackDir >= 0 ? 1 : -1;
            if (isFinesseStar && nearestDef < 10.2 && ownerSpeedNow > 16 && roll < 0.20) {
              owner.finesseMove = 'spin_o_rama';
              owner.finesseTotal = 0.50;
              owner.finesseTimer = 0.50;
              owner.finesseDir = spinSign;
              owner.finesseCooldown = 2.4;
              owner.dekePulse = 0.95;
            } else if (roll < (isFinesseStar ? 0.68 : 0.44)) {
              owner.finesseMove = 'toe_drag';
              owner.finesseTotal = 0.44;
              owner.finesseTimer = 0.44;
              owner.finesseDir = spinSign;
              owner.finesseCooldown = 1.45;
              owner.dekePulse = 0.88;
            } else {
              owner.finesseMove = 'wide_deke';
              owner.finesseTotal = 0.40;
              owner.finesseTimer = 0.40;
              owner.finesseDir = spinSign;
              owner.finesseCooldown = 1.25;
              owner.dekePulse = 0.80;
            }
          }
        }

        const escapeDirY = owner.evadeDirY;
        const lateralCutY = clamp(owner.y + escapeDirY * 22.5, 13.5, 86.5);
        let safeX;
        if (owner.evadeMode === 'curl') {
          safeX = clamp(owner.x - attackDir * 11.5, 24, 176);
          carryTag = 'CURL & PROTECT';
          carryDetail = 'Curling away from defender into open space';
        } else {
          safeX = clamp(owner.x + attackDir * 7.8, 22, 178);
          carryTag = (owner.finesseTimer || 0) > 0
            ? (owner.finesseMove === 'spin_o_rama' ? 'SPIN-O-RAMA!' : (owner.finesseMove === 'toe_drag' ? 'TOE-DRAG!' : 'WIDE DEKE!'))
            : 'LATERAL CUT';
          carryDetail = (owner.finesseTimer || 0) > 0
            ? `Pulling ${owner.finesseMove.replace(/_/g, '-')} finesse move around defender!`
            : 'Cutting laterally around defender at full stride';
        }
        // Only space against teammates & frozen lightning statues so live opponent repulsion
        // never pushes the committed evasion target backward onto the carrier's own skates!
        const spaced = adjustTargetForOpenIce(safeX, lateralCutY, owner, skaters, lightningStatues, 12, 16);
        owner.targetX = spaced.x;
        owner.targetY = spaced.y;
      } else if (inOffZone && ownerStyle === 'sniper' && owner.maneuverMode === 'flank_snipe' && distToGoal > 24) {
        const snipeY = (ownerHand === 'L')
          ? (attackDir === 1 ? 63 : 37)
          : (attackDir === 1 ? 37 : 63);
        const snipeX = oppGoalX - attackDir * 24;
        const spaced = adjustTargetForOpenIce(snipeX, snipeY, owner, skaters, iceObstacles, 15, 22);
        owner.targetX = spaced.x;
        owner.targetY = spaced.y;
        carryTag = 'SNIPE LANE';
        carryDetail = 'Gliding to open circle to pick a corner';
      } else if (badAngleSide) {
        owner.targetX = oppGoalX - attackDir * 17;
        owner.targetY = clamp(lerp(owner.y, 50, 0.78), 38, 62);
      } else {
        const baseDriveY = inOwnDefZoneForRoutes ? (carrierTop ? 17 : 83) : (carrierTop ? 31 : 69);
        const laneY = clamp(baseDriveY + (owner.routeBiasY || 0) * 0.35, 13, 87);
        const driveX = inOwnDefZoneForRoutes
          ? clamp(owner.x + attackDir * 36, 26, 174)
          : (oppGoalX - attackDir * (22 + Math.abs(owner.routeBiasX || 0) * 0.4));
        const evasive = adjustTargetForOpenIce(driveX, laneY, owner, skaters, iceObstacles, 17, 23);
        owner.targetX = evasive.x;
        owner.targetY = evasive.y;
        if (inOwnDefZoneForRoutes) {
          carryTag = 'BOARD BREAKOUT';
          carryDetail = 'Skating puck up the side boards out of own zone';
        }
      }

      owner.thinkTimer -= dt;
      if (owner.thinkTimer <= 0 && owner.holdTimer > 0.16) {
        const iqAbility = clamp(owner.ratings.iq / 100, 0.25, 1.0);
        owner.thinkTimer = lerp(0.50, 0.15, iqAbility) * (0.85 + Math.random() * 0.30);

        // SHORTHANDED PENALTY-KILL ICING: If on PK in own zone without a clear lane out, ice the puck 200 ft!
        const isShorthanded = skaters.length < opponents.length;
        const inOwnDefZone = isLeftSide(team) ? owner.x < 74 : owner.x > 126;
        if (isShorthanded && inOwnDefZone) {
          let clearBreakoutSkate = nearestDef > 21.5 && !defenderBlockingDrive;
          if (clearBreakoutSkate) {
            for (const d of activeOpponents) {
              const ahead = (d.x - owner.x) * attackDir;
              if (ahead > -2 && ahead < 34 && Math.abs(d.y - owner.y) < 16) {
                clearBreakoutSkate = false;
                break;
              }
            }
          }
          const hasCleanBreakoutPass =
            bestPass.target &&
            !bestPass.blocked &&
            bestPass.score >= 60 &&
            (bestPass.leadX - owner.x) * attackDir > 18;
          if (!clearBreakoutSkate && !hasCleanBreakoutPass) {
            executePenaltyKillClear(owner, state, onLog);
            continue;
          }
        }

        // Specialized Breakaway Execution Trigger (Deke / Cut-Across / Stride Snipe)
        if (onBreakaway && owner.breakawayPlan) {
          const plan = owner.breakawayPlan;
          if (plan.type === 'deke' && distToGoal <= 18.8 && forwardGoalDist > 9.5) {
            executeShot(owner, state, onLog, false, 'deke');
            continue;
          }
          if (
            plan.type === 'across' &&
            forwardGoalDist > 9.5 &&
            ((distToGoal <= 21.5 && (owner.y - 50) * (-plan.startSide) >= 1.2) || distToGoal <= 15.8)
          ) {
            executeShot(owner, state, onLog, false, 'across');
            continue;
          }
          if (plan.type === 'snipe' && distToGoal <= 20.8 && distToGoal >= 13.0 && shootScore >= 52) {
            executeShot(owner, state, onLog, false, 'snipe');
            continue;
          }
          // Safety fallback if running out of room near goal line on any breakaway
          if (forwardGoalDist <= 13.5 && distToGoal <= 22) {
            executeShot(owner, state, onLog, false, plan.type === 'snipe' ? 'snipe' : plan.type);
            continue;
          }
          // Hold onto the puck during the breakaway setup until reaching the chosen finish spot!
          if (distToGoal > 17.5) {
            owner.aiTag = carryTag;
            owner.aiDetail = carryDetail;
            continue;
          }
        }

        // Deterministic, skill-true decision evaluation (zero random shoot/pass coin-flip jitter!)
        const effShoot = shootScore;
        const effPass = bestPass.score;
        const underHeavyPin = carrierStalled || (carrierHeavilyCovered && owner.holdTimer > 1.35);
        const passMinScore = underHeavyPin ? 40 : 52;

        const angleCos = Math.abs(oppGoalX - owner.x) / Math.max(distToGoal, 1);
        const isHighDangerShot =
          !carrierBehindNet &&
          ((distToGoal < 29 && angleCos > 0.70 && shootScore >= 53) ||
            (!shotLaneBlocked && distToGoal < 35 && angleCos > 0.65 && shootScore >= 51 && effPass <= effShoot + 5));
        const isWraparoundFinish =
          !carrierBehindNet && (owner.recentWrapTimer || 0) > 0 && distToGoal <= 23 && shootScore >= 44;

        const backwardPassAllowed =
          !bestPass.isBackward ||
          (!onBreakaway && !hasClearPathToNet && carrierHeavilyCovered && Boolean(bestPass.veryClear));

        if (isWraparoundFinish || isHighDangerShot || (!carrierBehindNet && effShoot >= effPass && effShoot >= carryScore && shootScore >= 49)) {
          const slapDistMin = ownerStyle === 'aggressive' ? 21 : 23;
          const canWindupSlap =
            !onBreakaway &&
            !(owner.recentWrapTimer > 0) &&
            distToGoal >= slapDistMin &&
            nearestDef > 8.8 &&
            (owner.backcheckPressure || 0) < 0.42 &&
            !(owner.justReceivedTimer > 0 && distToGoal < 30);
          if (canWindupSlap) {
            const shootAbility = clamp(owner.ratings.shooting / 100, 0.25, 1.0);
            const windupSecs = lerp(0.62, 0.32, shootAbility);
            owner.slapWindupTimer = windupSecs;
            owner.slapWindupTotal = windupSecs;
            owner.aiTag = 'WINDUP!';
            owner.aiDetail = 'Loading up heavy slapshot!';
          } else {
            executeShot(owner, state, onLog, false);
          }
        } else if (
          bestPass.target &&
          !bestPass.blocked &&
          !onBreakaway &&
          !(hasClearPathToNet && closerToNetThanTeammates && !(dStayBackCarry && !bestPass.isBackward)) &&
          backwardPassAllowed &&
          (effPass >= carryScore || carrierBehindNet || underHeavyPin || (defenderBlockingDrive && !bestPass.isBackward && bestPass.score >= passMinScore)) &&
          bestPass.score >= passMinScore &&
          (owner.holdTimer >= 0.34 || defenderBlockingDrive || carrierBehindNet || underHeavyPin)
        ) {
          executePass(owner, bestPass, state, onLog);
        } else if ((owner.carrierStallTimer || 0) >= 0.88 && offPuck.length > 0) {
          // Pinned / stalled carrier escape valve: NEVER throw a backward pass to a nearby or covered defender!
          // If in offensive/scoring range, put the puck toward the net; only pass backward if heavily covered & defender is considerably open!
          if (!carrierBehindNet && forwardGoalDist > 9 && distToGoal < 62 && shootScore >= 26) {
            executeShot(owner, state, onLog, false);
          } else if (bestPass.target && !bestPass.blocked && backwardPassAllowed && bestPass.score >= 38) {
            executePass(owner, bestPass, state, onLog);
          } else {
            // Only outlet to a teammate who has real spacing (>= 18 ft forward, >= 23 ft backward) AND is genuinely open!
            const viableMates = offPuck.filter(m => {
              const mDistGoal = Math.hypot(oppGoalX - m.x, 50 - m.y);
              const targetFwdGoalDist = (oppGoalX - m.x) * attackDir;
              const isPoint = (m.role === 'D' && targetFwdGoalDist > 34) || (inOffZone && targetFwdGoalDist > 38) || (Math.abs((isLeftSide(team) ? 128 : 72) - m.x) < 16);
              const isBack = (m.x - owner.x) * attackDir < -1.0 || mDistGoal > distToGoal + 1.8 || (isPoint && (m.x - owner.x) * attackDir < 4.0);
              const md = Math.hypot(m.x - owner.x, m.y - owner.y);
              if (md < (isBack ? (isPoint ? 23.0 : 20.5) : 17.5)) return false;
              const pUx = (m.x - owner.x) / md;
              const pUy = (m.y - owner.y) / md;
              const laneClear = activeOpponents.reduce((best, o) => {
                const along = (o.x - owner.x) * pUx + (o.y - owner.y) * pUy;
                return along >= -1.0 ? Math.min(best, pointToSegmentDist(o.x, o.y, owner.x, owner.y, m.x, m.y)) : best;
              }, 999);
              const openD = activeOpponents.reduce((best, o) => Math.min(best, Math.hypot(o.x - m.x, o.y - m.y)), 999);
              if (!isBack) return laneClear >= 7.5 && openD >= 13.0 && openD >= nearestDef + 3.5;
              const reqOpen = isPoint ? 21.5 : 19.0;
              const reqAdv = isPoint ? 8.5 : 6.5;
              return carrierHeavilyCovered && !hasClearPathToNet && laneClear >= 12.0 && openD >= reqOpen && openD >= nearestDef + reqAdv;
            });
            if (viableMates.length > 0) {
              const openMate = viableMates.sort((a, b) => {
                const dA = activeOpponents.reduce((m, o) => Math.min(m, Math.hypot(o.x - a.x, o.y - a.y)), 99);
                const dB = activeOpponents.reduce((m, o) => Math.min(m, Math.hypot(o.x - b.x, o.y - b.y)), 99);
                return dB - dA;
              })[0];
              const boardSideY = openMate.y <= 50 ? 16 : 84;
              executePass(
                owner,
                {
                  target: openMate,
                  leadX: clamp(lerp(owner.x + attackDir * 18, openMate.x, 0.65), 18, 182),
                  leadY: clamp(lerp(openMate.y, boardSideY, 0.38), 13, 87),
                  score: 46,
                  blocked: false
                },
                state,
                onLog
              );
            } else if (!carrierBehindNet && forwardGoalDist > 12) {
              // Keep driving forward toward the net / deep corner rather than throwing a turnover backward into traffic!
              owner.targetX = netDriveTargetX;
              owner.targetY = netDriveTargetY;
              owner.aiTag = 'DRIVE NET!';
              owner.aiDetail = 'Refusing backward pass into traffic — driving toward net!';
            }
          }
          owner.carrierStallTimer = 0;
        } else if (carrierBehindNet && (owner.behindNetTimer || 0) >= 1.85 && offPuck.length > 0) {
          // Escape valve: never stay trapped behind the cage — prefer an open forward near the slot/circle,
          // and NEVER pass back to a covered or too-close defender at the point!
          const validRimOpt = passOptions.find(o => o.target && !o.blocked && o.score >= 42);
          if (validRimOpt) {
            executePass(owner, validRimOpt, state, onLog);
          } else {
            // Curl out along the deep corner boards ourselves rather than forcing a blind pass back to a covered D!
            const rimSide = (owner.behindNetExitSide || (carrierTop ? 1 : -1)) > 0 ? 82 : 18;
            owner.targetX = clamp(oppGoalX - attackDir * 18, 22, 178);
            owner.targetY = rimSide;
            owner.maneuverMode = 'drive';
          }
          owner.behindNetTimer = 0;
          owner.behindNetExitSide = null;
          owner.recentWrapTimer = 2.0;
        } else {
          owner.aiTag = carryTag;
          owner.aiDetail = carryDetail;
        }
      }
    }

    // ========================================================================
    // CASE B: DEFENSE — Closest-Skater High-Danger Backcheck, 2-Man PK & Hybrid Zone/Man
    // ========================================================================
    else if (owner && owner.team !== team) {
      const ownerInOurDefZone = isLeftSide(team) ? owner.x <= 78 : owner.x >= 122;
      const ownerDistToOurNet = Math.hypot(owner.x - ownGoalX, owner.y - 50);
      const closingVel = ((ownGoalX - owner.x) * owner.vx + (50 - owner.y) * owner.vy) / Math.max(ownerDistToOurNet, 1);
      const standingTeamSkaters = skaters.filter(s => !(s.knockdownTimer > 0));
      const goalSideSkatersCount = standingTeamSkaters.filter(
        s => (owner.x - s.x) * attackDir >= -2.5
      ).length;
      const beatenSkatersCount = standingTeamSkaters.length - goalSideSkatersCount;
      const isHighDangerCarrier =
        ownerDistToOurNet < 110 ||
        (ownerDistToOurNet < 142 && closingVel > 5.5) ||
        (ownerDistToOurNet < 154 && (goalSideSkatersCount === 0 || beatenSkatersCount >= 2));
      const shorthandedPK = skaters.length < opponents.length && skaters.length <= 2;

      const carrierBehindOurNet = isLeftSide(team) ? owner.x < ownGoalX - 0.5 : owner.x > ownGoalX + 0.5;
      const ownerTop = resolveStableTopHalf(owner, 4.2);
      const ownerWindingUp = Boolean((owner.slapWindupTimer || 0) > 0 || owner.humanSlapCharging);

      // Helper: goal-side intercept cost so a back-positioned skater in front of the carrier always takes priority over a beaten chaser behind!
      const carrierInterceptCost = (s, feudWeight = 0.14) => {
        const ang = Math.atan2(50 - owner.y, ownGoalX - owner.x);
        const ix = owner.x + Math.cos(ang) * 7.0;
        const iy = owner.y + Math.sin(ang) * 7.0;
        const signedGS = (owner.x - s.x) * attackDir;
        const behindPen = signedGS < -2.5 ? 20.0 + Math.min(26.0, (-signedGS - 2.5) * 0.85) : 0;
        const feudB = Math.min(7.5, getPairFeud(state, s, owner).heat * feudWeight);
        return Math.hypot(s.x - ix, s.y - iy) + behindPen - feudB;
      };

      if (shorthandedPK) {
        // 2-on-3 Shorthanded Penalty Kill Box/Diamond:
        // Goal-side closest active skater contains the puck carrier; second skater guards royal-road slot!
        const sortedByCarrier = [...skaters].sort(
          (a, b) => carrierInterceptCost(a, 0) - carrierInterceptCost(b, 0)
        );
        const pkPresser = sortedByCarrier[0];
        const pkSlot = sortedByCarrier[1];

        if (pkPresser && !pkPresser.humanCtrl && !(pkPresser.knockdownTimer > 0)) {
          pkPresser.debugScores = { shoot: 0, pass: 0, carry: 0, passOptions: [] };
          if (carrierBehindOurNet) {
            pkPresser.targetX = ownGoalX + attackDir * 4.5;
            pkPresser.targetY = ownerTop ? 37.8 : 62.2;
            pkPresser.aiTag = 'PK CONTAIN';
            pkPresser.aiDetail = `Containing ${owner.name} at post (Penalty Kill)`;
          } else {
            const angToOwnNet = Math.atan2(50 - owner.y, ownGoalX - owner.x);
            pkPresser.targetX = owner.x + Math.cos(angToOwnNet) * 7.4;
            pkPresser.targetY = owner.y + Math.sin(angToOwnNet) * 7.4;
            pkPresser.aiTag = 'PK PRESS';
            pkPresser.aiDetail = `Angling ${owner.name} outside (Penalty Kill)`;
          }
        }
        if (pkSlot && !pkSlot.humanCtrl && !(pkSlot.knockdownTimer > 0)) {
          pkSlot.debugScores = { shoot: 0, pass: 0, carry: 0, passOptions: [] };
          const backdoorThreat = activeOpponents
            .filter(o => o.id !== owner.id)
            .sort((a, b) => Math.hypot(a.x - ownGoalX, a.y - 50) - Math.hypot(b.x - ownGoalX, b.y - 50))[0];
          const slotY = backdoorThreat ? lerp(50, backdoorThreat.y, 0.52) : (ownerTop ? 57 : 43);
          pkSlot.targetX = ownGoalX + attackDir * 16.5;
          pkSlot.targetY = clamp(slotY, 37, 63);
          pkSlot.aiTag = 'PK SLOT';
          pkSlot.aiDetail = 'Protecting slot & cross-crease seam (Penalty Kill)';
        }
        continue;
      }

      const modePref = state.teamDefenseMode[team] || 'auto';
      state.defSchemeTimers[team] = (state.defSchemeTimers[team] || 0) - dt;
      if (state.defSchemeTimers[team] <= 0 || !state.activeDefenseScheme[team]) {
        state.defSchemeTimers[team] = 8.0 + Math.random() * 4.5;
        const strategicCount = skaters.filter(s => s.style === 'playmaker' || s.style === 'balanced').length;
        const zoneChance = 0.32 + strategicCount * 0.06;
        state.activeDefenseScheme[team] = Math.random() < zoneChance ? 'zone' : 'man';
      }

      const useZone =
        modePref === 'zone' ||
        (modePref === 'auto' && ownerInOurDefZone && state.activeDefenseScheme[team] === 'zone');

      if (useZone && skaters.length >= 2) {
        // Goal-side closest skater (forward OR defenseman!) pressures/defends the closing puck carrier!
        const sortedByCarrier = [...skaters].sort((a, b) => carrierInterceptCost(a, 0.16) - carrierInterceptCost(b, 0.16));
        const presser = sortedByCarrier[0];
        const remaining = sortedByCarrier.slice(1);
        const lowAnchor = remaining.find(s => s.role === 'D' || s.style === 'grinder') || remaining[0];
        const highWing = remaining.find(s => s && s.id !== (lowAnchor && lowAnchor.id)) || remaining[1];
        const presserBeaten = presser ? ((owner.x - presser.x) * attackDir < -3.0) : true;

        if (presser && !presser.humanCtrl && !(presser.knockdownTimer > 0)) {
          presser.debugScores = { shoot: 0, pass: 0, carry: 0, passOptions: [] };
          const pressFeud = getPairFeud(state, presser, owner).heat;
          if (carrierBehindOurNet) {
            presser.targetX = ownGoalX + attackDir * 4.5;
            presser.targetY = ownerTop ? 37.8 : 62.2;
            presser.aiTag = 'ZONE CONTAIN';
            presser.aiDetail = `Containing ${owner.name} at the post (Zone)`;
          } else {
            const dPress = Math.hypot(owner.x - presser.x, owner.y - presser.y);
            const pChk = (presser.skills && presser.skills.checking) || presser.ratings.defense || 80;
            const pPhysical = presser.style === 'grinder' || presser.style === 'aggressive' || pressFeud >= 26;
            const nearSideBoards = Math.abs(owner.y - 50) > 27;
            const wantsBoardOrZoneHit =
              (presser.hitCooldown || 0) <= 0 &&
              ((ownerWindingUp && dPress < 17.5) ||
                (dPress < (pPhysical ? 12.6 : 10.2) &&
                  pChk >= (pPhysical ? 81 : 86) &&
                  ((pPhysical && (nearSideBoards || pressFeud >= 30)) || nearSideBoards)));
            if (wantsBoardOrZoneHit) {
              presser.targetX = owner.x + owner.vx * 0.10;
              presser.targetY = owner.y + owner.vy * 0.10;
              presser.aiTag = ownerWindingUp ? 'CHECK WINDUP!' : (pressFeud >= 30 ? 'HUNT RIVAL!' : 'LINE UP HIT');
              presser.aiDetail = ownerWindingUp
                ? `Stepping into check on ${owner.name} mid-slapshot windup!`
                : `Stepping into body check on ${owner.name} (Zone)`;
            } else {
              const angToOwnNet = Math.atan2(50 - owner.y, ownGoalX - owner.x);
              const pressGap = pressFeud >= 30 ? 6.8 : 7.8;
              presser.targetX = owner.x + Math.cos(angToOwnNet) * pressGap;
              presser.targetY = owner.y + Math.sin(angToOwnNet) * pressGap;
              presser.aiTag = pressFeud >= 30
                ? 'HUNT RIVAL!'
                : (presser.role !== 'D' && ownerDistToOurNet < 48 ? 'BACKCHECK!' : 'ZONE PRESS');
              presser.aiDetail = pressFeud >= 30
                ? `Targeting rival ${owner.name} (Heat ${Math.round(pressFeud)})!`
                : `Closest skater angling ${owner.name} (Zone)`;
            }
          }
        }

        if (lowAnchor && !lowAnchor.humanCtrl && !(lowAnchor.knockdownTimer > 0)) {
          lowAnchor.debugScores = { shoot: 0, pass: 0, carry: 0, passOptions: [] };
          if (presserBeaten && ownerDistToOurNet < 44 && !carrierBehindOurNet) {
            const angToOwnNet = Math.atan2(50 - owner.y, ownGoalX - owner.x);
            lowAnchor.targetX = owner.x + Math.cos(angToOwnNet) * 7.3;
            lowAnchor.targetY = owner.y + Math.sin(angToOwnNet) * 7.3;
            lowAnchor.aiTag = 'STEP UP SLOT!';
            lowAnchor.aiDetail = `Stepping up to stop uncontained ${owner.name} in the slot!`;
          } else {
            const seamY = ownerTop ? 60.5 : 39.5;
            lowAnchor.targetX = ownGoalX + attackDir * 17.5;
            lowAnchor.targetY = seamY;
            lowAnchor.aiTag = 'ZONE LOW';
            lowAnchor.aiDetail = 'Guarding backdoor & cross-crease seam (Zone)';
          }
        }

        if (highWing && !highWing.humanCtrl && !(highWing.knockdownTimer > 0)) {
          highWing.debugScores = { shoot: 0, pass: 0, carry: 0, passOptions: [] };
          if (presserBeaten && ownerDistToOurNet < 56 && !carrierBehindOurNet) {
            const angToOwnNet = Math.atan2(50 - owner.y, ownGoalX - owner.x);
            highWing.targetX = clamp(owner.x + Math.cos(angToOwnNet) * 8.4, 16, 184);
            highWing.targetY = clamp(lerp(owner.y + Math.sin(angToOwnNet) * 8.4, 50, 0.25), 18, 82);
            highWing.aiTag = 'COLLAPSE SLOT!';
            highWing.aiDetail = `Collapsing onto ${owner.name} instead of floating high!`;
          } else {
            const highY = ownerTop ? 36.5 : 63.5;
            highWing.targetX = ownGoalX + attackDir * 27.5;
            highWing.targetY = highY;
            highWing.aiTag = 'ZONE HIGH';
            highWing.aiDetail = 'Guarding high slot & circle lane (Zone)';
          }
        }
      } else {
        // Man-to-Man Defense with Goal-Side High-Danger Backcheck, Breakaway Collapse & Stay-at-Home D Awareness!
        const pairings = assignManToManDefense(
          skaters,
          opponents.length > 0 ? opponents : [owner],
          owner,
          state
        );
        const primaryPair = pairings.find(pr => pr.attacker && pr.attacker.id === owner.id) || null;
        const primaryDef = primaryPair ? primaryPair.defender : null;
        const primaryGoalSide = Boolean(primaryDef && (owner.x - primaryDef.x) * attackDir >= -2.5);
        const primaryDistToCarrier = primaryDef ? Math.hypot(primaryDef.x - owner.x, primaryDef.y - owner.y) : 999;
        const carrierUncontainedRush =
          ownerDistToOurNet < 142 &&
          (!primaryGoalSide ||
            goalSideSkatersCount === 0 ||
            (primaryDistToCarrier > 17.0 && (closingVel > 7.0 || ownerDistToOurNet < 76)));
        const deepestOppX = activeOpponents.reduce(
          (bestX, o) => (isLeftSide(team) ? Math.min(bestX, o.x) : Math.max(bestX, o.x)),
          owner.x
        );

        for (const { defender, attacker, emergencyBackcheck } of pairings) {
          if (!defender || defender.humanCtrl || defender.knockdownTimer > 0) continue;
          defender.debugScores = { shoot: 0, pass: 0, carry: 0, passOptions: [] };
          const dStyle = defender.style || 'balanced';
          const feudHeat = attacker ? getPairFeud(state, defender, attacker).heat : 0;
          const heatedRival = feudHeat >= 28;
          const isBrawler = dStyle === 'grinder' || dStyle === 'aggressive' || heatedRival;

          if (attacker && attacker.id === owner.id) {
            if (carrierBehindOurNet) {
              defender.targetX = ownGoalX + attackDir * 4.5;
              defender.targetY = ownerTop ? 37.8 : 62.2;
              defender.aiTag = 'CUT OFF POST';
              defender.aiDetail = `Cutting off ${owner.name} wraparound`;
              continue;
            }
            const dToCarrier = Math.hypot(owner.x - defender.x, owner.y - defender.y);
            const angToOwnNet = Math.atan2(50 - owner.y, ownGoalX - owner.x);
            const defGoalSide = isLeftSide(team) ? defender.x < owner.x - 2 : defender.x > owner.x + 2;
            const carrierSpeed = Math.hypot(owner.vx, owner.vy);
            const carrierClosingOnOurNet = (isLeftSide(team) ? -owner.vx : owner.vx) > 8.5;
            const deeperTeammates = skaters.filter(
              tm => tm.id !== defender.id && (isLeftSide(team) ? tm.x < defender.x - 3.5 : tm.x > defender.x + 3.5)
            ).length;
            const isLastManBack = deeperTeammates === 0;
            const dBackskating = isDefenderBackskating(defender);
            // Last-man-back D (or emergency goal-side backchecker) NEVER lunges up-ice for open-ice grudge hits
            // outside the defensive circles — stay goal-side in backwards-skating gap control!
            const recklessGrudgeLunge =
              feudHeat >= 46 && (dStyle === 'aggressive' || dStyle === 'grinder') && ownerDistToOurNet < 64;
            const protectAgainstRushBreakaway =
              !ownerWindingUp &&
              !recklessGrudgeLunge &&
              (defender.role === 'D' || emergencyBackcheck) &&
              isLastManBack &&
              ((ownerDistToOurNet > 68) || (ownerDistToOurNet > 34 && carrierClosingOnOurNet));

            const chkSkill = (defender.skills && defender.skills.checking) || defender.ratings.defense || 80;
            const nearSideBoards = Math.abs(owner.y - 50) > 26;
            const checkDist = (isBrawler ? 14.2 : 11.4) + (heatedRival && !isLastManBack ? 2.4 : 0) + (dBackskating ? 0.8 : 0);
            const minSpd = (isBrawler ? 13.8 : 16.8) - (heatedRival ? 2.5 : 0) - (dBackskating ? 2.0 : 0);
            const minDef = (isBrawler ? 78 : 85) - (heatedRival ? 6 : 0);
            const inCheckWindow =
              !protectAgainstRushBreakaway &&
              (defender.hitCooldown || 0) <= 0 &&
              ((ownerWindingUp && dToCarrier < 18.5) ||
                (defGoalSide &&
                  dToCarrier < checkDist &&
                  carrierSpeed > minSpd &&
                  chkSkill >= minDef &&
                  (isBrawler || nearSideBoards || (dBackskating && dToCarrier < 11.2))));
            if (inCheckWindow) {
              defender.targetX = owner.x + owner.vx * 0.10;
              defender.targetY = owner.y + owner.vy * 0.10;
              defender.aiTag = ownerWindingUp ? 'CHECK WINDUP!' : (heatedRival ? 'HUNT RIVAL!' : 'LINE UP HIT');
              defender.aiDetail = ownerWindingUp
                ? `Stepping up to check ${owner.name} mid-slapshot windup!`
                : (heatedRival
                    ? `Lining up grudge check on rival ${owner.name}!`
                    : `Stepping up to check ${owner.name}`);
            } else if (protectAgainstRushBreakaway) {
              if (ownerDistToOurNet > 90) {
                // Carrier is still in opponent/far-neutral ice: hold neutral-to-blue-line gap instead of over-committing!
                const holdDepth = clamp(ownerDistToOurNet * 0.58, 48.0, 76.0);
                defender.targetX = clamp(ownGoalX + attackDir * holdDepth, 18, 182);
                defender.targetY = clamp(lerp(50, owner.y, 0.50), 24, 76);
              } else {
                // Carrier entering our half/blue line: surf backward maintaining active stick gap!
                const surfGap = clamp(ownerDistToOurNet * 0.16, 7.6, 12.2);
                defender.targetX = clamp(owner.x + Math.cos(angToOwnNet) * surfGap, 18, 182);
                defender.targetY = clamp(lerp(owner.y + Math.sin(angToOwnNet) * surfGap, 50, 0.22), 16, 84);
              }
              defender.aiTag = 'GAP CONTROL';
              defender.aiDetail = `Maintaining goal-side gap to deny ${owner.name} breakaway lane`;
            } else {
              const gap = heatedRival ? 6.8 : (dStyle === 'aggressive' ? 7.4 : 8.2);
              defender.targetX = owner.x + Math.cos(angToOwnNet) * gap;
              defender.targetY = owner.y + Math.sin(angToOwnNet) * gap;
              defender.aiTag = heatedRival
                ? 'HOUND RIVAL!'
                : (emergencyBackcheck && ownerDistToOurNet < 85 ? 'BACKCHECK!' : 'PRESSURE');
              defender.aiDetail = heatedRival
                ? `Hounding rival ${owner.name} relentlessly!`
                : (emergencyBackcheck
                  ? `Goal-side forward stepping up on ${owner.name} rush!`
                  : `Angling puck carrier ${owner.name} (Man)`);
            }
          } else if (attacker) {
            const anchorX = ownGoalX + attackDir * 15.5;
            const isDefRole = defender.role === 'D';
            const inTransitionIce = ownerDistToOurNet > 62;
            const attackerDistToOurNet = Math.hypot(attacker.x - ownGoalX, attacker.y - 50);
            const defGoalSideOfOwner = (owner.x - defender.x) * attackDir >= -4.0;
            const attackerTrailingFarBack =
              attackerDistToOurNet > ownerDistToOurNet + 15 ||
              attackerDistToOurNet > 86;

            // 1. Emergency Breakaway / Uncontained Rush Override:
            // Never skate forward to mark an opponent's trailing/stay-at-home defender when the puck carrier is breaking in!
            if (carrierUncontainedRush && attackerTrailingFarBack) {
              const angToOwnNet = Math.atan2(50 - owner.y, ownGoalX - owner.x);
              if (defGoalSideOfOwner) {
                const cutGap = clamp(ownerDistToOurNet * 0.16, 7.0, 10.5);
                defender.targetX = clamp(owner.x + Math.cos(angToOwnNet) * cutGap, 16, 184);
                defender.targetY = clamp(lerp(owner.y + Math.sin(angToOwnNet) * cutGap, 50, 0.22), 16, 84);
              } else {
                // Chasing from behind: sprint straight back toward the goal-side slot intercept line!
                const recoverDepth = clamp(ownerDistToOurNet * 0.55, 11.5, 28.0);
                defender.targetX = clamp(ownGoalX + attackDir * recoverDepth, 16, 184);
                defender.targetY = clamp(lerp(50, owner.y, 0.52), 20, 80);
              }
              defender.aiTag = 'STOP BREAKAWAY!';
              defender.aiDetail = `Ignoring trailing ${attacker.name} to converge on breakaway carrier ${owner.name}!`;
              continue;
            }

            // 2. Stay-at-Home Opponent Defender Cap:
            // When the puck carrier is attacking in our half and `attacker` is hanging back in neutral/offensive ice
            // (e.g. a stay-at-home D), never skate out of our defensive zone to face-guard them — hold high-slot help!
            if (ownerDistToOurNet < 108 && attackerDistToOurNet > Math.max(76, ownerDistToOurNet + 22)) {
              const helpDepth = clamp(ownerDistToOurNet * 0.68, 19.0, 42.0);
              const helpX = ownGoalX + attackDir * helpDepth;
              const helpY = clamp(lerp(50, lerp(owner.y, attacker.y, 0.35), 0.52), 24, 76);
              const spacedHelp = adjustTargetForOpenIce(helpX, helpY, defender, skaters, lightningStatues, 11, 18);
              defender.targetX = spacedHelp.x;
              defender.targetY = spacedHelp.y;
              defender.aiTag = 'SLOT HELP';
              defender.aiDetail = `Holding defensive slot help on ${owner.name} instead of chasing stay-at-home ${attacker.name} up-ice`;
              continue;
            }

            const baseTightness = (isDefRole && inTransitionIce)
              ? (feudHeat >= 48 ? 0.66 : 0.48)
              : (heatedRival
                  ? 0.76
                  : (dStyle === 'aggressive' ? 0.68 : (dStyle === 'playmaker' ? 0.58 : 0.62)));
            let rawX = lerp(anchorX, attacker.x, baseTightness);
            const rawY = lerp(50, attacker.y, (isDefRole && inTransitionIce) ? 0.58 : (heatedRival ? 0.78 : 0.68));
            // Keep defenseman goal-side of the deepest active opponent in transition without over-retreating!
            if (isDefRole && inTransitionIce) {
              const maxDefHoldX = ownGoalX + attackDir * 78.0;
              rawX = isLeftSide(team)
                ? Math.min(rawX, maxDefHoldX, Math.max(24, deepestOppX - 10.5))
                : Math.max(rawX, maxDefHoldX, Math.min(176, deepestOppX + 10.5));
            }
            const spaced = adjustTargetForOpenIce(rawX, rawY, defender, skaters, lightningStatues, 12, 20);
            defender.targetX = spaced.x;
            defender.targetY = spaced.y;
            defender.aiTag = isDefRole && inTransitionIce
              ? 'DENY STRETCH'
              : (heatedRival ? `SHADOW ${attacker.name}` : `MARK ${attacker.name}`);
            defender.aiDetail = isDefRole && inTransitionIce
              ? `Staying back goal-side of ${attacker.name} to prevent breakaway`
              : (heatedRival
                ? `Shadowing rival ${attacker.name} tight!`
                : `Covering ${attacker.name} goal-side (Man)`);
          }
        }
      }
    }

    // ========================================================================
    // CASE C: LOOSE PUCK — 1 Chaser, 1 Wide Outlet Wing, 1 Deep Safety Defender
    // ========================================================================
    else {
      const chaserLeadX = puck.x + puck.vx * 0.20;
      const chaserLeadY = puck.y + puck.vy * 0.20;
      const puckInOffOrMid = isLeftSide(team) ? chaserLeadX > 82 : chaserLeadX < 118;
      const puckGoalDepth = (oppGoalX - chaserLeadX) * attackDir; // < 64 = inside offensive blue line
      const minOppToLoose = activeOpponents.reduce(
        (best, o) => Math.min(best, Math.hypot(o.x - chaserLeadX, o.y - chaserLeadY)),
        999
      );

      let designatedChaser = skaters.find(s => s.id === puck.passTargetId);
      if (!designatedChaser) {
        const chaserPool = skaters.filter(s => !(s.isEmergencyVillager && s.readyForBenchSwap));
        const pool = chaserPool.length > 0 ? chaserPool : skaters;
        const sorted = [...pool].sort(
          (a, b) => Math.hypot(a.x - chaserLeadX, a.y - chaserLeadY) - Math.hypot(b.x - chaserLeadX, b.y - chaserLeadY)
        );
        const closest = sorted[0];
        const closestFwd = sorted.find(s => s.role !== 'D');
        // Defenseman stays back on contested offensive/neutral loose pucks unless guaranteed to beat every opponent
        // or covered high by a back-rotated forward — NEVER pinches into a losing 50/50 race just because forwards are deep!
        if (
          closest &&
          closest.role === 'D' &&
          closestFwd &&
          puckInOffOrMid
        ) {
          const dDist = Math.hypot(closest.x - chaserLeadX, closest.y - chaserLeadY);
          const offPuckFwds = pool.filter(s => s.role !== 'D');
          const hasHighCover = offPuckFwds.some(
            f => (oppGoalX - f.x) * attackDir >= (oppGoalX - closest.x) * attackDir - 5.0
          );
          const onPowerPlay = activeOpponents.length < skaters.length;
          const isOffD = isOffensiveMindedDefenseman(closest);
          const deepInZone = puckGoalDepth < 43;
          const reqMargin = deepInZone
            ? 9.0
            : (onPowerPlay ? 3.2 : (isOffD ? 5.0 : 6.8));
          const maxPinchDist = deepInZone ? 14.0 : (isOffD ? 22.0 : 18.0);
          const cleanPinchKeepIn =
            (dDist < minOppToLoose - reqMargin && dDist < maxPinchDist) ||
            (hasHighCover && dDist < minOppToLoose - 2.2 && dDist < 25.0) ||
            (minOppToLoose > 34.0 && dDist < 21.0);
          designatedChaser = cleanPinchKeepIn ? closest : closestFwd;
        } else {
          designatedChaser = closest;
        }
      }
      if (!designatedChaser) continue;

      const others = skaters.filter(s => s.id !== designatedChaser.id);
      const safetyD = others.find(s => s.role === 'D') || others[0];
      const outletWing = others.find(s => s && s.id !== (safetyD && safetyD.id)) || others[1];

      // Target the ACTUAL reachable puck position all the way to the boards (never clamp y to 10.5..89.5!)
      // so opposing chasers never stop nose-to-nose 6-10 ft short of a board-side loose puck!
      const margin = (designatedChaser.r || RINK.SKATER_R) + 0.18;
      let cx = clamp(chaserLeadX, margin, RINK.W - margin);
      let cy = clamp(chaserLeadY, margin, RINK.H - margin);

      // Keep loose-puck chaser coordinates outside the physical goal-cage iron so skaters sweep cleanly behind the net!
      if (cx > 5.5 && cx < 15.2 && cy > 40.8 && cy < 59.2) {
        cx = cx < 11.8 ? 4.8 : 16.4;
      } else if (cx > 184.8 && cx < 194.5 && cy > 40.8 && cy < 59.2) {
        cx = cx > 188.2 ? 195.2 : 183.6;
      }

      // If an opposing skater is also converging right on the loose puck, add a small tangential
      // board-battle angle offset so the two chasers don't symmetrically wedge nose-to-nose!
      const distChaserToPuck = Math.hypot(cx - designatedChaser.x, cy - designatedChaser.y);
      const oppNearPuck = activeOpponents.find(o => Math.hypot(o.x - cx, o.y - cy) < 8.5);
      if (oppNearPuck && distChaserToPuck > 4.2 && Math.hypot(puck.vx, puck.vy) < 8.0) {
        const sideSign = isLeftSide(team) ? -1 : 1;
        const inwardY = cy < 12 ? 1.4 : (cy > 88 ? -1.4 : sideSign * 1.3);
        cx = clamp(cx + sideSign * 0.85, margin, RINK.W - margin);
        cy = clamp(cy + inwardY, margin, RINK.H - margin);
      }

      // Only detour around a Wizard lightning statue if it lies strictly BETWEEN chaser and puck
      for (const st of lightningStatues) {
        if (distChaserToPuck > 6.2) {
          const segD = pointToSegmentDist(st.x, st.y, designatedChaser.x, designatedChaser.y, cx, cy);
          const dToStat = Math.hypot(st.x - cx, st.y - cy);
          if (segD < 4.8 && dToStat > 4.8) {
            const detourSign = designatedChaser.y >= st.y ? 1 : -1;
            cy = clamp(st.y + detourSign * 7.2, margin, RINK.H - margin);
            cx = clamp(lerp(designatedChaser.x, cx, 0.65), margin, RINK.W - margin);
          }
        }
      }

      if (!designatedChaser.humanCtrl) {
        designatedChaser.targetX = cx;
        designatedChaser.targetY = cy;
        designatedChaser.aiTag = puck.passTargetId === designatedChaser.id
          ? 'RECEIVE'
          : (designatedChaser.role === 'D' && puckInOffOrMid ? 'KEEP IN!' : 'CHASE');
        designatedChaser.aiDetail = designatedChaser.role === 'D' && puckInOffOrMid
          ? 'Pinching cleanly at blue line to keep possession alive'
          : 'Skating to win loose puck';
        designatedChaser.debugScores = { shoot: 0, pass: 0, carry: 0, passOptions: [] };
      }

      const formX = clamp(chaserLeadX, 12, 188);
      const formY = clamp(chaserLeadY, 12, 88);
      if (outletWing && !outletWing.humanCtrl && outletWing !== safetyD) {
        const wideY = formY < 50 ? 76 : 24;
        outletWing.targetX = clamp(formX + attackDir * 14, 28, 172);
        outletWing.targetY = wideY;
        outletWing.aiTag = 'OUTLET';
        outletWing.aiDetail = 'Spreading wide as pass outlet';
        outletWing.debugScores = { shoot: 0, pass: 0, carry: 0, passOptions: [] };
      }

      if (safetyD && !safetyD.humanCtrl) {
        // Drop back goal-side of BOTH the loose puck and any cherry-picking opponent to prevent breakaways!
        let safetyX = formX - attackDir * 38;
        if (safetyD.role === 'D' && puckInOffOrMid && minOppToLoose < 20) {
          const blueLineGuardX = oppGoalX - attackDir * 60;
          safetyX = isLeftSide(team) ? Math.min(safetyX, blueLineGuardX) : Math.max(safetyX, blueLineGuardX);
        }
        for (const opp of activeOpponents) {
          const guardX = opp.x - attackDir * 14;
          safetyX = isLeftSide(team) ? Math.min(safetyX, guardX) : Math.max(safetyX, guardX);
        }
        safetyD.targetX = clamp(safetyX, 20, 180);
        safetyD.targetY = clamp(lerp(50, formY, 0.32), 26, 74);
        safetyD.aiTag = safetyD.role === 'D' ? 'DROP BACK' : 'SAFETY';
        safetyD.aiDetail = 'Dropping back goal-side to disrupt counter-rush & prevent breakaways';
        safetyD.debugScores = { shoot: 0, pass: 0, carry: 0, passOptions: [] };
      }
    }

    // Steer any off-puck AI emergency villager whose starter has finished healing directly to the bench door!
    for (const s of skaters) {
      if (!s.isEmergencyVillager || !s.readyForBenchSwap) continue;
      if (s.knockdownTimer > 0 || puck.owner === s || puck.passTargetId === s.id) continue;
      if (s.humanCtrl) {
        s.aiTag = '✨ HEALED AT BENCH';
        s.aiDetail = `Skate near bench (or wait for whistle) for ${s.replacedPlayerName || 'starter'} to return!`;
        continue;
      }
      s.targetX = isLeftSide(team) ? 78.0 : 122.0;
      s.targetY = 3.6;
      s.aiTag = '🔄 BENCH CHANGE';
      s.aiDetail = `Skating to bench so healed ${s.replacedPlayerName || 'starter'} can jump back on!`;
      s.debugScores = { shoot: 0, pass: 0, carry: 0, passOptions: [] };
    }
  }
}

/**
 * Updates each skater's dynamic Forehand (+1.0) <-> Backhand (-1.0) stick/puck lateral offset
 * (`p.puckHandleSide`) relative to their handedness (`handSign = p.hand === 'L' ? -1 : 1`).
 * - Off-puck skaters hold their stick out cleanly on their natural Forehand side (+1.0).
 * - Puck-carriers actively shift the puck between Forehand and Backhand while stickhandling/deking,
 *   and pull the puck across their body to whichever side shields it farthest from nearby defenders!
 */
export function updateAllSkaterStickSides(state, dt) {
  if (!state || !Array.isArray(state.players)) return;
  state._stickHandleClock = (state._stickHandleClock || 0) + dt;
  const clock = state._stickHandleClock;
  const carrier = state.puck ? state.puck.owner : null;

  for (const p of state.players) {
    if (p.isGoalie) continue;
    const handSign = p.hand === 'L' ? -1 : 1;
    if ((p.finesseCooldown || 0) > 0) p.finesseCooldown = Math.max(0, p.finesseCooldown - dt);
    if ((p.finesseTimer || 0) > 0) p.finesseTimer = Math.max(0, p.finesseTimer - dt);
    if ((p.dekePulse || 0) > 0) p.dekePulse = Math.max(0, p.dekePulse - dt * 1.65);

    if (carrier !== p || isPlayerUnavailable(p) || p.knockdownTimer > 0) {
      p.isShieldingPuck = false;
      p.finesseTimer = 0;
      p.puckHandleSide = lerp(p.puckHandleSide ?? 1.0, 1.0, clamp(dt * 8.5, 0, 1));
      p.puckHandleFwd = lerp(p.puckHandleFwd ?? 0.0, 0.0, clamp(dt * 10.0, 0, 1));
      continue;
    }

    // Slapshot windup always loads on the skater's natural Forehand side (+1.0)
    if (p.slapWindupTimer > 0) {
      p.isShieldingPuck = false;
      p.puckHandleSide = lerp(p.puckHandleSide ?? 1.0, 1.0, clamp(dt * 14.0, 0, 1));
      p.puckHandleFwd = lerp(p.puckHandleFwd ?? 0.0, -0.35, clamp(dt * 14.0, 0, 1));
      continue;
    }

    const reachScale = (p.build && p.build.reachScale) || 1.0;
    const fx = Math.cos(p.facing || 0);
    const fy = Math.sin(p.facing || 0);
    const rx = -fy; // Right-hand normal in 2D rink coordinates
    const ry = fx;

    const fwdDist = 3.55 * reachScale;
    const latDist = 2.55 * reachScale * handSign;

    // Candidate 2D puck pocket positions on Forehand (+1) vs Backhand (-1)
    const fhX = p.x + fx * fwdDist + rx * latDist;
    const fhY = p.y + fy * fwdDist + ry * latDist;
    const bhX = p.x + fx * fwdDist - rx * latDist * 0.95;
    const bhY = p.y + fy * fwdDist - ry * latDist * 0.95;

    let closestDef = null;
    let closestDist = 999;
    for (const other of state.players) {
      if (other.team === p.team || other.isGoalie || isPlayerUnavailable(other) || other.knockdownTimer > 0) continue;
      const d = Math.hypot(other.x - p.x, other.y - p.y);
      if (d < closestDist) {
        closestDist = d;
        closestDef = other;
      }
    }

    let targetSide = 1.0;
    let targetFwd = 0.0;
    let shielding = false;
    const spd = Math.hypot(p.vx || 0, p.vy || 0);
    const pckSkill = getEffectiveSkill(p, 'puckControl', (p.ratings && p.ratings.passing) || 84);
    const skillAmp = lerp(0.88, 1.32, clamp((pckSkill - 62) / 36, 0, 1));

    // 1. Strategic Puck Protection: keep puck wide on the side farthest from an approaching checker!
    if (closestDef && closestDist < 17.5) {
      const defLeadX = closestDef.x + (closestDef.vx || 0) * 0.14;
      const defLeadY = closestDef.y + (closestDef.vy || 0) * 0.14;
      const dFore = Math.hypot(defLeadX - fhX, defLeadY - fhY);
      const dBack = Math.hypot(defLeadX - bhX, defLeadY - bhY);
      const shieldExt = (p.humanCtrl && p.humanCtrl.protecting) ? 1.58 : 1.26;
      if (dBack - dFore > 0.75) {
        targetSide = -shieldExt;
        targetFwd = -0.22;
        shielding = true;
      } else if (dFore - dBack > 0.75) {
        targetSide = shieldExt;
        targetFwd = -0.22;
        shielding = true;
      }
    }

    // 2. Active Human Deke, Finesse Skill Move (Toe-Drag / Wide Deke / Spin-o-Rama), or Live Stickhandling Weave
    const hc = p.humanCtrl;
    const humanDeke = hc ? (hc.dekeSide || hc.dekeCommitSide || 0) : 0;
    const inFinesse = (p.finesseTimer || 0) > 0;
    const finProg = inFinesse ? clamp(1 - p.finesseTimer / Math.max(0.2, p.finesseTotal || 0.45), 0, 1) : 0;

    if (humanDeke !== 0) {
      // Sweeping wide lateral deke (with toe-drag curl back toward skates as it crosses midline!)
      const sweepSign = Math.sign(humanDeke) * handSign;
      const mag = Math.max(0.75, Math.abs(humanDeke));
      targetSide = sweepSign * 1.78 * mag;
      const midCross = 1.0 - clamp(Math.abs(p.puckHandleSide ?? 0) / 1.15, 0, 1);
      if (hc && hc.isToeDrag) {
        const tdProg = clamp(1 - (hc.toeDragTimer ?? 0.42) / 0.42, 0, 1);
        targetFwd = tdProg < 0.72
          ? -0.82 * Math.sin(clamp(tdProg / 0.72, 0, 1) * Math.PI * 0.78 + 0.35)
          : lerp(-0.42, 0.36, (tdProg - 0.72) / 0.28);
      } else {
        targetFwd = -0.42 * midCross + 0.36;
      }
      shielding = false;
      p.dekePulse = Math.max(p.dekePulse || 0, 0.90);
    } else if (inFinesse) {
      const fDir = (p.finesseDir || 1) * handSign;
      if (p.finesseMove === 'toe_drag') {
        // Pull puck in tight to the skates on the forehand toe, then snap wide across body!
        targetSide = finProg < 0.38 ? fDir * 1.15 : -fDir * 1.72;
        targetFwd = finProg < 0.55 ? -0.78 * Math.sin(finProg / 0.55 * Math.PI) : 0.42;
      } else if (p.finesseMove === 'spin_o_rama') {
        // Tuck puck firmly on the blade pocket close to center of rotation during 360 spin!
        targetSide = 0.85;
        targetFwd = -0.48;
      } else {
        targetSide = fDir * 1.70;
        targetFwd = 0.44 * Math.sin(finProg * Math.PI);
      }
      shielding = false;
    } else if (!shielding) {
      if (p.breakawayPlan && (p.breakawayPlan.type === 'deke' || p.breakawayPlan.type === 'across')) {
        const dekeWave = Math.sin(clock * 10.5 + (p.num || 7));
        targetSide = (dekeWave >= 0 ? 1.52 : -1.48) * clamp(skillAmp, 0.95, 1.22);
        targetFwd = Math.cos(clock * 10.5 + (p.num || 7)) * 0.38;
      } else if (spd > 5.0) {
        const handleFreq = lerp(5.8, 8.6, clamp((pckSkill - 60) / 38, 0, 1));
        const wave = Math.sin(clock * handleFreq + (p.num || 3) * 1.9);
        // Expressive fluid stickhandling cradle so sticks & pucks actively dance across the ice!
        targetSide = lerp(-1.08, 1.24, (wave + 1) * 0.5) * skillAmp;
        targetFwd = Math.cos(clock * handleFreq * 0.5 + (p.num || 3)) * 0.28;
      } else {
        const idleWave = Math.sin(clock * 4.2 + (p.num || 3));
        targetSide = idleWave > -0.35 ? 1.05 : -0.75;
        targetFwd = 0.0;
      }
    }

    // Keep blade/puck off glass collision if skating flush along side boards
    const testY = targetSide > 0 ? fhY : bhY;
    if (humanDeke === 0 && !inFinesse && (testY < 3.4 || testY > RINK.H - 3.4)) {
      targetSide = -targetSide;
    }

    p.isShieldingPuck = shielding;
    const isExpressiveMove = humanDeke !== 0 || inFinesse || Boolean(p.breakawayPlan);
    const slewRate = isExpressiveMove ? 26.0 : (shielding ? 14.5 : 13.5);
    const maxSide = isExpressiveMove ? 1.82 : (shielding ? 1.60 : 1.42);
    const fwdSlew = (hc && hc.isToeDrag) || inFinesse ? 28.0 : 18.0;
    p.puckHandleSide = clamp(lerp(p.puckHandleSide ?? 1.0, targetSide, clamp(dt * slewRate, 0, 1)), -maxSide, maxSide);
    p.puckHandleFwd = clamp(lerp(p.puckHandleFwd ?? 0.0, targetFwd, clamp(dt * fwdSlew, 0, 1)), -0.85, 0.85);
  }
}

// ============================================================================
// Clean Monster Hit -> House of Healing Destinations & 30-OVR Emergency Villagers
// ============================================================================
export const HEALING_DESTINATIONS = [
  {
    id: 'elrond_house',
    name: "Elrond's House of Healing",
    shortName: 'HOUSE OF HEALING',
    remedy: 'steaming Kingsfoil athelas & Elven restoration song',
    buffLabel: 'Elven Renewal',
    healerRobeHex: 0x3b82f6,
    healerTrimHex: 0xe2e8f0,
    auraHex: 0x34d399,
    weight: 0.56
  },
  {
    id: 'galadhrim_miruvor',
    name: "Lothlórien Miruvor Infirmary",
    shortName: 'MIRUVOR INFIRMARY',
    remedy: 'golden Galadhrim miruvor cordial & starlight mending',
    buffLabel: 'Starlight Vigor',
    healerRobeHex: 0xd97706,
    healerTrimHex: 0xfef08a,
    auraHex: 0xfbbf24,
    weight: 0.16
  },
  {
    id: 'erebor_mithril',
    name: 'Erebor Mithril Forge-Surgeons',
    shortName: 'MITHRIL SURGEONS',
    remedy: 'Dwarven Mithril joint-rivets & roaring Khazad forge-tonic',
    buffLabel: 'Mithril-Forged Might',
    healerRobeHex: 0x991b1b,
    healerTrimHex: 0xf59e0b,
    auraHex: 0x38bdf8,
    weight: 0.14
  },
  {
    id: 'fangorn_entdraught',
    name: 'Fangorn Ent-Draught Apothecary',
    shortName: 'ENT-DRAUGHT WARD',
    remedy: 'pure bubbling Ent-draught spring water from Methedras',
    buffLabel: 'Ent-Draught Surge',
    healerRobeHex: 0x15803d,
    healerTrimHex: 0xbef264,
    auraHex: 0x4ade80,
    weight: 0.14
  }
];

export function selectHealingDestination(victim = null) {
  const race = String((victim && victim.race) || 'man').toLowerCase();
  const r = Math.random();
  // Keep Elrond's House of Healing as the signature ~56%+ baseline while offering lore-fitting variations!
  if (r < 0.58) return HEALING_DESTINATIONS[0];
  if (race === 'dwarf' && Math.random() < 0.60) return HEALING_DESTINATIONS[2];
  if (race === 'elf' && Math.random() < 0.55) return HEALING_DESTINATIONS[1];
  const sub = r - 0.58;
  if (sub < 0.15) return HEALING_DESTINATIONS[1];
  if (sub < 0.29) return HEALING_DESTINATIONS[2];
  return HEALING_DESTINATIONS[3];
}

export const FRANCHISE_EMERGENCY_VILLAGERS = {
  buckland: [
    { name: 'Hob Hayseed', occupation: 'Buckland Turnip-Farmer', race: 'hobbit', hatStyle: 'straw', num: 99 },
    { name: 'Rory Ferry-Rope', occupation: 'Brandywine Dockhand', race: 'hobbit', hatStyle: 'cap', num: 98 }
  ],
  shire: [
    { name: 'Gaffer Turnipseed', occupation: 'Hobbiton Tater-Digger', race: 'hobbit', hatStyle: 'straw', num: 99 },
    { name: 'Milo Applebarrel', occupation: 'Bywater Cider-Presser', race: 'hobbit', hatStyle: 'cap', num: 98 }
  ],
  micheldelving: [
    { name: 'Nob Flour-Sack', occupation: 'Michel Delving Pie-Baker', race: 'hobbit', hatStyle: 'baker', num: 99 },
    { name: 'bingo Chalk-Dust'.replace(/^b/, 'B'), occupation: 'Mathom-House Broom-Boy', race: 'hobbit', hatStyle: 'cap', num: 98 }
  ],
  bree: [
    { name: 'Tom Applethwaite', occupation: 'Prancing Pony Stableboy', race: 'man', hatStyle: 'cap', num: 99 },
    { name: 'Willem Oat-Sack', occupation: 'Bree-Hill Cart-Driver', race: 'man', hatStyle: 'straw', num: 98 }
  ],
  rivendell: [
    { name: 'Erestil Dish-Rinser', occupation: 'Imladris Scullery Helper', race: 'elf', hatStyle: 'linen', num: 99 },
    { name: 'Calenor Scroll-Duster', occupation: 'Rivendell Library Clerk', race: 'elf', hatStyle: 'linen', num: 98 }
  ],
  lindon: [
    { name: 'Tathar Net-Mender', occupation: 'Grey Havens Rope-Coiler', race: 'elf', hatStyle: 'linen', num: 99 },
    { name: 'Nellas Sail-Patcher', occupation: 'Mithlond Pier Sweep', race: 'elf', hatStyle: 'linen', num: 98 }
  ],
  lothlorien: [
    { name: 'Orophil Leaf-Raker', occupation: 'Mallorn Courtyard Sweep', race: 'elf', hatStyle: 'linen', num: 99 },
    { name: 'Nimrodel Loom-Boy', occupation: 'Galadhrim Yarn-Spooler', race: 'elf', hatStyle: 'linen', num: 98 }
  ],
  mirkwood: [
    { name: 'Bregil Barrel-Cooper', occupation: 'Elvenking Cellar-Boy', race: 'elf', hatStyle: 'hood', num: 99 },
    { name: 'Galion Acorn-Picker', occupation: 'Woodland Pantry Clerk', race: 'elf', hatStyle: 'hood', num: 98 }
  ],
  minastirith: [
    { name: 'Perrin Cobblestone', occupation: 'First-Circle Bread-Vendor', race: 'man', hatStyle: 'baker', num: 99 },
    { name: 'Aldor Bucket-Carrier', occupation: 'Citadel Cistern Hauler', race: 'man', hatStyle: 'cap', num: 98 }
  ],
  gondor: [
    { name: 'Targon Olive-Presser', occupation: 'Pelargir Quay Porter', race: 'man', hatStyle: 'cap', num: 99 },
    { name: 'Halbar Turnip-Cart', occupation: 'Lossarnach Hay-Pitcher', race: 'man', hatStyle: 'straw', num: 98 }
  ],
  numenor: [
    { name: 'Aratan Barnacle-Scraper', occupation: 'Rómenna Hull-Scrubber', race: 'man', hatStyle: 'cap', num: 99 },
    { name: 'Valandor Salt-Hauler', occupation: 'Harbor Fish-Barrel Roller', race: 'man', hatStyle: 'baker', num: 98 }
  ],
  rohan: [
    { name: 'Wulfgar Hay-Fork', occupation: 'Edoras Stable-Shoveler', race: 'man', hatStyle: 'straw', num: 99 },
    { name: 'Cenric Thatch-Mender', occupation: 'Westfold Barn-Sweeper', race: 'man', hatStyle: 'cap', num: 98 }
  ],
  dale: [
    { name: 'Oswin Tin-Whistle', occupation: 'Dale Toymaker Apprentice', race: 'man', hatStyle: 'cap', num: 99 },
    { name: 'corwin Herring-Net'.replace(/^c/, 'C'), occupation: 'Long-Lake Oar-Whittler', race: 'man', hatStyle: 'straw', num: 98 }
  ],
  erebor: [
    { name: 'Bramli Coal-Bucket', occupation: 'Erebor Bellows-Pumper', race: 'dwarf', hatStyle: 'miner', num: 99 },
    { name: 'Grundi Slag-Shovel', occupation: 'Lonely Mountain Soot-Sweep', race: 'dwarf', hatStyle: 'miner', num: 98 }
  ],
  ironhills: [
    { name: 'Mardin Pig-Trough', occupation: 'Iron Hills Boar-Herder', race: 'dwarf', hatStyle: 'miner', num: 99 },
    { name: 'Dror Gravel-Sifter', occupation: 'Quarry Wheelbarrow Boy', race: 'dwarf', hatStyle: 'miner', num: 98 }
  ],
  moria: [
    { name: 'Narli Mushroom-Picker', occupation: 'Khazad-dûm Fungus-Farmer', race: 'dwarf', hatStyle: 'miner', num: 99 },
    { name: 'Flosi Lamp-Oiler', occupation: 'Deep-Delving Wick-Trimmer', race: 'dwarf', hatStyle: 'miner', num: 98 }
  ],
  thorinshall: [
    { name: 'Borin Ale-Tapper', occupation: 'Blue Mountains Keg-Roller', race: 'dwarf', hatStyle: 'miner', num: 99 },
    { name: 'Kori Anvil-Wiper', occupation: 'Ered Luin Charcoal-Boy', race: 'dwarf', hatStyle: 'miner', num: 98 }
  ],
  isengard: [
    { name: 'Lugdush Mud-Shoveler', occupation: 'Isengard Slag-Pit Hauler', race: 'orc', hatStyle: 'hood', num: 99 },
    { name: 'Mauhur Soot-Rag', occupation: 'Orthanc Furnace Stoker', race: 'orc', hatStyle: 'hood', num: 98 }
  ],
  mordor: [
    { name: 'Muzgash Grub-Cook', occupation: 'Gorgoroth Kettle-Scraper', race: 'orc', hatStyle: 'hood', num: 99 },
    { name: 'Radbug Ash-Sweeper', occupation: 'Barad-dûr Latrine-Digger', race: 'orc', hatStyle: 'hood', num: 98 }
  ]
};

export function pickEmergencyVillagerSpec(teamId, victimPlayer = null, seq = 0) {
  const rawKey = String(teamId || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
  let pool = FRANCHISE_EMERGENCY_VILLAGERS[rawKey];
  if (!pool) {
    for (const [k, list] of Object.entries(FRANCHISE_EMERGENCY_VILLAGERS)) {
      if (rawKey.includes(k) || k.includes(rawKey)) {
        pool = list;
        break;
      }
    }
  }
  if (!pool) {
    const vRace = String((victimPlayer && victimPlayer.race) || 'man').toLowerCase();
    pool =
      vRace === 'hobbit' ? FRANCHISE_EMERGENCY_VILLAGERS.buckland :
      vRace === 'dwarf' ? FRANCHISE_EMERGENCY_VILLAGERS.erebor :
      vRace === 'elf' ? FRANCHISE_EMERGENCY_VILLAGERS.rivendell :
      vRace === 'orc' ? FRANCHISE_EMERGENCY_VILLAGERS.mordor :
      FRANCHISE_EMERGENCY_VILLAGERS.bree;
  }
  const chosen = pool[Math.abs(seq) % pool.length];
  const race = chosen.race || 'man';
  const build =
    race === 'hobbit' ? { heightFt: 3.7, widthScale: 0.94, reachScale: 0.80, mass: 0.66 } :
    race === 'dwarf' ? { heightFt: 4.5, widthScale: 1.14, reachScale: 0.86, mass: 1.02 } :
    race === 'elf' ? { heightFt: 5.9, widthScale: 0.86, reachScale: 0.96, mass: 0.82 } :
    race === 'orc' ? { heightFt: 5.5, widthScale: 0.96, reachScale: 0.92, mass: 0.88 } :
    { heightFt: 5.7, widthScale: 0.92, reachScale: 0.92, mass: 0.86 };
  return {
    ...chosen,
    overall: 30,
    build,
    style: 'balanced'
  };
}

// ============================================================================
// CRAZINESS SETTING (0 = Regular Penalties, 1 = +Majors/Shatters/Healing, 2 = +Big Ben & RingDudes)
// ============================================================================
export const CRAZINESS_LEVELS = {
  0: { level: 0, shortLabel: '0 (Regular Penalties)', label: '0 — Regular Penalties Only' },
  1: { level: 1, shortLabel: '1 (Majors & Shatters)', label: '1 — 10-Min Majors + Shatter & Healing' },
  2: { level: 2, shortLabel: '2 (Full Chaos + Fans)', label: '2 — Full Craziness (Big Ben + RingDudes)' }
};

export function resolveCrazinessLevel(stateOrRules) {
  let raw = undefined;
  if (typeof stateOrRules === 'number') {
    raw = stateOrRules;
  } else if (stateOrRules && typeof stateOrRules === 'object') {
    if (stateOrRules.craziness !== undefined && stateOrRules.craziness !== null) {
      raw = stateOrRules.craziness;
    } else if (
      stateOrRules.gameRules &&
      stateOrRules.gameRules.craziness !== undefined &&
      stateOrRules.gameRules.craziness !== null
    ) {
      raw = stateOrRules.gameRules.craziness;
    } else if (
      stateOrRules.rules &&
      stateOrRules.rules.craziness !== undefined &&
      stateOrRules.rules.craziness !== null
    ) {
      raw = stateOrRules.rules.craziness;
    }
  }
  const n = Number(raw);
  if (!Number.isFinite(n)) return 2;
  return clamp(Math.round(n), 0, 2);
}

// ============================================================================
// THE RINGDUDES — 30-OVR Fan Kinship Invaders (Craziness Level 2)
// ============================================================================
export const RING_DUDES_ROSTER = [
  {
    key: 'jory',
    name: 'Jory',
    title: 'Kinship Leader • Minstrel',
    classRole: 'minstrel',
    race: 'hobbit',
    hand: 'R',
    num: 1,
    overall: 30,
    maxHits: 4,
    maxSpeed: 17.8,
    disruptBonus: 0.04,
    build: { heightFt: 4.06, widthScale: 1.22, reachScale: 0.78, mass: 0.90, radius: 2.86 },
    skills: { speed: 29, strength: 29, shotPower: 28, shotAccuracy: 31, puckControl: 34, checking: 29 },
    shouts: [
      '"FORM UP RINGDUDES! THIS IS SERIOUS!"',
      '"RESPECT THE KINSHIP LEADER!"',
      '"HEAR MY EPIC MINSTREL LUTE SOLO!"',
      '"STICK TO MY RAID PLAN, PEOPLE!"'
    ],
    hitReacts: [
      '"OW!! MY LUTE IS OUT OF TUNE—STILL STANDING!"',
      '"HEY!! YOU CAN\'T HIT THE KINSHIP LEADER!"',
      '"MINSTREL SELF-HEAL!! STILL IN THIS RAID!"'
    ],
    attackLog: (vic) => `🎵 Kinship leader Jory takes himself DEADLY seriously and blasts a pompous Minstrel lute chord right in ${vic.name}'s ear!`,
    shatterLog: (hit) => `💥🪕 POP! ${hit.name} trucks pompous Hobbit Minstrel Jory — Jory and his lute explode into pieces mid-ballad!`
  },
  {
    key: 'slymathee',
    name: 'Sly Mathee',
    title: 'Backstabbing Burglar',
    classRole: 'backstab_burglar',
    race: 'man',
    gender: 'female',
    hand: 'L',
    num: 7,
    overall: 30,
    maxHits: 4,
    maxSpeed: 20.6,
    disruptBonus: 0.14,
    build: { heightFt: 5.56, widthScale: 0.80, reachScale: 0.94, mass: 0.78, radius: 2.94 },
    skills: { speed: 34, strength: 25, shotPower: 28, shotAccuracy: 32, puckControl: 33, checking: 28 },
    shouts: [
      '"Never confront from the front..."',
      '"Sneak attack behind the back!"',
      '"Surprise from the blind spot!"'
    ],
    hitReacts: [
      '"UGH—SPOTTED! ROLLING BACK INTO STEALTH!"',
      '"EVADE COOLDOWN POPPED—STILL ALIVE!"',
      '"OOF! Almost out of burglar tricks..."'
    ],
    attackLog: (vic) => `🗡️ Burglar Sly Mathee circles around behind ${vic.name}'s back and lands a sneaky blind-side trip-poke!`,
    shatterLog: (hit) => `💥💨 CAUGHT IN STEALTH! ${hit.name} spins and levels burglar Sly Mathee into flying pieces!`
  },
  {
    key: 'odo',
    name: 'Odo',
    title: 'Spy Burglar • Trustworthy Fella',
    classRole: 'spy_burglar',
    race: 'man',
    hand: 'R',
    num: 13,
    overall: 30,
    maxHits: 4,
    maxSpeed: 19.8,
    disruptBonus: 0.08,
    build: { heightFt: 5.48, widthScale: 0.86, reachScale: 0.92, mass: 0.82, radius: 2.96 },
    skills: { speed: 33, strength: 27, shotPower: 27, shotAccuracy: 31, puckControl: 34, checking: 28 },
    shouts: [
      '"Trust me fella, I\'m totally friendly!"',
      '"Just a trustworthy guy doing spy stuff!"',
      '"Nothing to see here... YOINK!"'
    ],
    hitReacts: [
      '"WHOA FELLA! I\'m a trustworthy guy, take it easy!"',
      '"GOOD THING I WORE EXTRA SPY PADDING!"',
      '"OUCH! My spy cover is hanging by a thread!"'
    ],
    attackLog: (vic) => `🕵️ Trustworthy spy Odo smiles politely at ${vic.name} before pulling a sneaky burglar pickpocket swipe at their stick!`,
    shatterLog: (hit) => `💥🕵️ COVER BLOWN! ${hit.name} clobbers spy burglar Odo into seven scattered pieces across the ice!`
  },
  {
    key: 'sal',
    name: 'Sal',
    title: 'Hateful Trash-Talking Guardian',
    classRole: 'guardian',
    race: 'man',
    hand: 'R',
    num: 66,
    overall: 30,
    maxHits: 6,
    maxSpeed: 17.6,
    disruptBonus: 0.05,
    build: { heightFt: 5.95, widthScale: 1.14, reachScale: 0.98, mass: 0.96, radius: 3.16 },
    skills: { speed: 27, strength: 34, shotPower: 28, shotAccuracy: 26, puckControl: 29, checking: 36 },
    shouts: [
      '"YOU SKATE LIKE GARBAGE! TRASH!"',
      '"WORST TEAM IN MIDDLE-EARTH, LOSERS!"',
      '"PATHETIC! MY GRANDMA HITS HARDER!"',
      '"ABSOLUTE SCRUBS! UNINSTALL HOCKEY!"'
    ],
    hitReacts: [
      '"WEAK HIT, LOSER!! GUARDIAN ARMOR TANKED THAT!"',
      '"SHIELD WALL!! YOU HIT LIKE ABSOLUTE TRASH!"',
      '"CHEAP SHOT!! YOU STILL CAN\'T DROP ME, SCRUBS!"'
    ],
    bigBenScolds: [
      '😤 BIG BEN yells down at Sal from the glass: "DAMMIT SAL, SHUT YOUR MOUTH!! Even as raid leader I\'m sick of your trash talk — you\'re way out of line!"',
      '😤 Raid leader BIG BEN facepalms in his giant white hoodie: "SAL, SERIOUSLY?! Knock off the hateful garbage or I\'m kicking you out of the raid group!"',
      '😤 BIG BEN booms across the rink at Sal: "CHILL OUT, SAL!! You always say the worst things — even I can\'t put up with you anymore!"'
    ],
    attackLog: (vic) => `🛡️ Hateful Guardian Sal hurls a stream of unprintable insults and shield-bumps ${vic.name}!`,
    shatterLog: (hit) => `💥🛡️ KARMA!! ${hit.name} obliterates hateful Guardian Sal into pieces (and Big Ben nods approvingly from the stands)!`
  },
  {
    key: 'bigmouthshadow',
    name: 'Big Mouth Shadow',
    title: 'Oversharing Loudmouth Elf',
    classRole: 'yeller_elf',
    race: 'elf',
    hand: 'L',
    num: 99,
    overall: 30,
    maxHits: 4,
    maxSpeed: 20.2,
    disruptBonus: 0.05,
    build: { heightFt: 6.22, widthScale: 0.84, reachScale: 1.01, mass: 0.82, radius: 3.04 },
    skills: { speed: 34, strength: 26, shotPower: 30, shotAccuracy: 31, puckControl: 31, checking: 28 },
    shouts: [
      '"HEY EVERYONE, JORY CRIED IN MORIA!!"',
      '"I DIDN\'T WASH THIS JERSEY FOR A YEAR!!"',
      '"SAL GOT MUTED IN KINSHIP CHAT AGAIN!!"',
      '"ODO IS SECRETLY SPYING ON YOU GUYS—OOPS!"'
    ],
    hitReacts: [
      '"OWW!! ALSO FUN FACT I BRUISE SUPER EASILY!!"',
      '"STILL TALKING!! NOBODY CAN MUTE BIG MOUTH SHADOW!!"',
      '"HEY I WAS MID-SENTENCE!! ONE MORE HIT AND I POP!"'
    ],
    attackLog: (vic) => `📢 Elf loudmouth Big Mouth Shadow screams awkward things nobody needed to hear right into ${vic.name}'s ear!`,
    shatterLog: (hit) => `💥📢 FINALLY QUIET! ${hit.name} blasts Big Mouth Shadow mid-sentence into flying Elf pieces!`
  },
  {
    key: 'crazytal',
    name: 'Crazy Tal',
    title: 'Reckless Red-Bearded Dwarf',
    classRole: 'reckless_dwarf',
    race: 'dwarf',
    hand: 'R',
    num: 44,
    overall: 30,
    maxHits: 6,
    maxSpeed: 20.8,
    disruptBonus: 0.03,
    build: { heightFt: 4.95, widthScale: 1.28, reachScale: 0.89, mass: 0.98, radius: 3.16 },
    skills: { speed: 31, strength: 33, shotPower: 30, shotAccuracy: 26, puckControl: 27, checking: 33 },
    shouts: [
      '"FIGHT ME BIG GUY!! BARUK KHAZAD!!"',
      '"I\'LL SOLO YOUR WHOLE TEAM—UH OH!"',
      '"LEEROOOOY TAL!! WAIT HE\'S HUGE—"'
    ],
    hitReacts: [
      '"OOF—MY RED BEARD CUSHIONED THAT!! ROUND TWO!"',
      '"DWARF SKULL IS THICKER THAN ICE!! COME AT ME!"',
      '"WHOA OKAY MAYBE I BIT OFF TOO MUCH—STILL FIGHTING!"'
    ],
    attackLog: (vic) => `🪓 Red-bearded Dwarf Crazy Tal leaps recklessly into a fight with ${vic.name} that he is NOT prepared to finish!`,
    shatterLog: (hit) => `💥🪓 BITE OFF MORE THAN HE COULD CHEW! ${hit.name} flattens reckless Dwarf Crazy Tal — his big red beard goes flying across the rink!`
  },
  {
    key: 'pwnage',
    name: 'Pwnage',
    title: 'Sturdy Elf • Boots That Don\'t Stop',
    classRole: 'sturdy_boots_elf',
    race: 'elf',
    hand: 'R',
    num: 88,
    overall: 30,
    maxHits: 6,
    maxSpeed: 22.4,
    disruptBonus: 0.11,
    bootsNeverStop: true,
    build: { heightFt: 6.28, widthScale: 1.20, reachScale: 1.03, mass: 1.12, radius: 3.24 },
    skills: { speed: 35, strength: 36, shotPower: 29, shotAccuracy: 27, puckControl: 26, checking: 27 },
    shouts: [
      '"THESE BOOTS DON\'T STOP!!"',
      '"STURDY ELF COMING THROUGH—STOMP STOMP!"',
      '"CAN\'T STOP WON\'T STOP THESE BOOTS!"'
    ],
    hitReacts: [
      '"STURDY ELF!! KNOCKED DOWN BUT MY BOOTS KEEP MOVING!"',
      '"STILL STOMPING—THESE BOOTS LITERALLY DON\'T STOP!"',
      '"BUILT LIKE AN OAK TREE—STOMP STOMP!"'
    ],
    attackLog: (vic) => `🥾 Sturdy Elf Pwnage barrels straight into ${vic.name} with his legendary unstoppable stomping boots!`,
    shatterLog: (hit) => `💥🥾 SHATTERED—BUT LOOK AT HIS FEET! ${hit.name} blasts sturdy Elf Pwnage apart, yet his detached boots STILL won't stop churning on the ice!`
  }
];



