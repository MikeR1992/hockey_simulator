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
    skater: 0x2563eb, goalie: 0x1d4ed8, helmet: 0x1e40af, pants: 0x0f172a,
    hex: '#2563eb', goalieHex: '#1d4ed8', textHex: '#ffffff', strokeHex: '#ffffff',
    pillBorder: 'transparent', lineRgba: 'rgba(37, 99, 235, 0.34)', dotHex: '#2563eb'
  },
  red: {
    label: 'Team Red', short: 'RED',
    skater: 0xdc2626, goalie: 0xb91c1c, helmet: 0x991b1b, pants: 0x18181b,
    hex: '#dc2626', goalieHex: '#b91c1c', textHex: '#ffffff', strokeHex: '#ffffff',
    pillBorder: 'transparent', lineRgba: 'rgba(220, 38, 38, 0.34)', dotHex: '#dc2626'
  },
  green: {
    label: 'Team Green', short: 'GREEN',
    skater: 0x16a34a, goalie: 0x15803d, helmet: 0x166534, pants: 0x0f1f14,
    hex: '#16a34a', goalieHex: '#15803d', textHex: '#ffffff', strokeHex: '#ffffff',
    pillBorder: 'transparent', lineRgba: 'rgba(22, 163, 74, 0.34)', dotHex: '#16a34a'
  },
  yellow: {
    label: 'Team Yellow', short: 'YELLOW',
    skater: 0xeab308, goalie: 0xca8a04, helmet: 0xa16207, pants: 0x1c1917,
    hex: '#eab308', goalieHex: '#ca8a04', textHex: '#0f172a', strokeHex: '#1e293b',
    pillBorder: 'transparent', lineRgba: 'rgba(202, 138, 4, 0.42)', dotHex: '#eab308'
  },
  cyan: {
    label: 'Team Cyan', short: 'CYAN',
    skater: 0x06b6d4, goalie: 0x0891b2, helmet: 0x0e7490, pants: 0x0f172a,
    hex: '#06b6d4', goalieHex: '#0891b2', textHex: '#0f172a', strokeHex: '#ffffff',
    pillBorder: 'transparent', lineRgba: 'rgba(8, 145, 178, 0.38)', dotHex: '#06b6d4'
  },
  purple: {
    label: 'Team Purple', short: 'PURPLE',
    skater: 0x9333ea, goalie: 0x7e22ce, helmet: 0x6b21a8, pants: 0x181124,
    hex: '#9333ea', goalieHex: '#7e22ce', textHex: '#ffffff', strokeHex: '#ffffff',
    pillBorder: 'transparent', lineRgba: 'rgba(147, 51, 234, 0.34)', dotHex: '#9333ea'
  },
  black: {
    label: 'Team Black', short: 'BLACK',
    skater: 0x1f242d, goalie: 0x151921, helmet: 0x11141b, pants: 0x090b0f,
    hex: '#1f242d', goalieHex: '#151921', textHex: '#f8fafc', strokeHex: '#cbd5e1',
    pillBorder: '#475569', lineRgba: 'rgba(30, 41, 59, 0.42)', dotHex: '#475569'
  },
  white: {
    label: 'Team White', short: 'WHITE',
    skater: 0xf8fafc, goalie: 0xf1f5f9, helmet: 0xe2e8f0, pants: 0x1e293b,
    hex: '#f1f5f9', goalieHex: '#e2e8f0', secondaryHex: '#334155', textHex: '#0f172a', strokeHex: '#334155',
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

export function registerTeamPalette(teamId, spec = {}) {
  if (!teamId) return TEAM_PALETTES.blue;
  const primaryInt = parseHexToInt(spec.primary || spec.hex || '#2563eb', 0x2563eb);
  const goalieInt = spec.goalie ? parseHexToInt(spec.goalie, darkenHex(primaryInt, 0.86)) : darkenHex(primaryInt, 0.86);
  const helmetInt = spec.helmet ? parseHexToInt(spec.helmet, darkenHex(primaryInt, 0.76)) : darkenHex(primaryInt, 0.76);
  const pantsInt = spec.pants ? parseHexToInt(spec.pants, 0x0f172a) : 0x0f172a;
  const lum = hexLuminance(primaryInt);
  const isLight = lum > 0.64;
  const isVeryDark = lum < 0.14;
  const r = (primaryInt >> 16) & 255;
  const g = (primaryInt >> 8) & 255;
  const b = primaryInt & 255;

  const entry = {
    label: spec.label || spec.name || String(teamId),
    short: (spec.short || spec.abbrev || String(teamId).slice(0, 4)).toUpperCase(),
    skater: primaryInt,
    goalie: goalieInt,
    helmet: helmetInt,
    pants: pantsInt,
    hex: intToHexStr(primaryInt),
    goalieHex: intToHexStr(goalieInt),
    secondaryHex: spec.secondary || spec.secondaryHex || (isLight ? '#1e293b' : '#fbbf24'),
    textHex: spec.textHex || (isLight ? '#0f172a' : '#ffffff'),
    strokeHex: spec.strokeHex || (isLight ? '#334155' : '#ffffff'),
    pillBorder: isLight ? '#94a3b8' : (isVeryDark ? '#475569' : 'transparent'),
    lineRgba: isLight ? 'rgba(71, 85, 105, 0.40)' : `rgba(${r}, ${g}, ${b}, 0.38)`,
    dotHex: isVeryDark ? '#64748b' : intToHexStr(primaryInt),
    logoUrl: spec.logo || spec.logoUrl || null
  };
  TEAM_PALETTES[teamId] = entry;
  return entry;
}

export function getTeamPalette(teamId) {
  return TEAM_PALETTES[teamId] || TEAM_PALETTES.blue;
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

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;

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

export function evaluateShotUtility(carrier, players) {
  const goalX = getOpponentGoalX(carrier.team);
  const attackDir = getAttackDir(carrier.team);
  const dx = goalX - carrier.x;
  const dy = 50 - carrier.y;
  const dist = Math.hypot(dx, dy);

  const inFrontOfNet = isLeftSide(carrier.team)
    ? carrier.x < goalX - 3.2
    : carrier.x > goalX + 3.2;
  if (!inFrontOfNet || dist > 74) return 0;

  const angleCos = Math.abs(dx) / Math.max(dist, 1);
  if (angleCos < 0.48 || (Math.abs(dy) > 25 && dist < 28)) return 8;

  const angleFactor = Math.pow(angleCos, 2.15);
  const distScore = clamp(1 - (dist - 11) / 44, 0, 1) * 58 * (0.35 + 0.65 * angleFactor);
  const angleScore = angleFactor * 28;

  const defenders = players.filter(p => p.team !== carrier.team && !p.isGoalie && !(p.knockdownTimer > 0));
  let blockPenalty = 0;
  let nearestDef = 999;
  let defendersGoalSide = 0;
  for (const d of defenders) {
    const perp = pointToSegmentDist(d.x, d.y, carrier.x, carrier.y, goalX, 50);
    if (perp < 4.8) blockPenalty += (4.8 - perp) * 8.8;
    nearestDef = Math.min(nearestDef, Math.hypot(d.x - carrier.x, d.y - carrier.y));

    const isGoalSideX = attackDir === 1
      ? (d.x > carrier.x - 1.5 && d.x < goalX + 2)
      : (d.x < carrier.x + 1.5 && d.x > goalX - 2);
    if (isGoalSideX && Math.abs(d.y - 50) < 28) {
      defendersGoalSide++;
    }
  }

  const isBreakaway = defendersGoalSide === 0 && dist < 44 && angleCos > 0.68;
  const inHighDangerSlot = dist < 31 && Math.abs(dy) < 15.5 && angleCos > 0.75;
  const breakawayBonus = isBreakaway ? 26 : 0;
  const highDangerBonus = inHighDangerSlot ? 20 : (dist < 22 && angleCos > 0.72 ? 14 : 0);

  // Linear shooting rating bonus across [0, 100]
  const sniperBonus = (carrier.ratings.shooting - 75) * 0.36;
  const oneTimerBonus = carrier.justReceivedTimer > 0 && dist < 48 && angleCos > 0.68
    ? Math.round(22 * angleFactor)
    : 0;
  const slapLaneBonus = dist >= 27 && dist <= 58 && angleCos > 0.72 && nearestDef > 12.5 && blockPenalty < 4 ? 9 : 0;

  return clamp(
    Math.round(distScore + angleScore + breakawayBonus + highDangerBonus + sniperBonus + oneTimerBonus + slapLaneBonus - blockPenalty),
    0,
    99
  );
}

export function evaluatePassOptions(carrier, players) {
  const teammates = players.filter(
    p => p.team === carrier.team && !p.isGoalie && p.id !== carrier.id && !(p.knockdownTimer > 0)
  );
  const defenders = players.filter(p => p.team !== carrier.team && !p.isGoalie && !(p.knockdownTimer > 0));
  const goalX = getOpponentGoalX(carrier.team);
  const attackDir = getAttackDir(carrier.team);
  const iqFactor = clamp(carrier.ratings.iq / 100, 0, 1);

  let minDefDist = 999;
  let defendersGoalSide = 0;
  for (const d of defenders) {
    minDefDist = Math.min(minDefDist, Math.hypot(d.x - carrier.x, d.y - carrier.y));
    const isGoalSideX = attackDir === 1
      ? (d.x > carrier.x - 1.5 && d.x < goalX + 2)
      : (d.x < carrier.x + 1.5 && d.x > goalX - 2);
    if (isGoalSideX && Math.abs(d.y - 50) < 28) defendersGoalSide++;
  }

  const carrierCovered = minDefDist < 10.5;
  const carrierDistToGoal = Math.hypot(goalX - carrier.x, 50 - carrier.y);
  const carrierSpeed = Math.hypot(carrier.vx, carrier.vy);
  const carrierFwdSpeed = carrier.vx * attackDir;
  const carrierLocQuality = evaluateLocationScoringQuality(carrier.x, carrier.y, carrier.team);

  const inOffZone = isLeftSide(carrier.team) ? carrier.x >= 128 : carrier.x <= 72;
  const onBreakaway = defendersGoalSide === 0 && carrierDistToGoal < 52;

  const options = teammates.map(tm => {
    const passDist = Math.hypot(tm.x - carrier.x, tm.y - carrier.y);
    if (passDist < 15 || passDist > 128) {
      return { target: tm, score: 5, blocked: false };
    }

    const leadX = clamp(tm.x + tm.vx * 0.30, 16, 184);
    const leadY = clamp(tm.y + tm.vy * 0.30, 10, 90);

    let minLaneClearance = 999;
    let targetOpenness = 999;
    for (const d of defenders) {
      const laneD = pointToSegmentDist(d.x, d.y, carrier.x, carrier.y, leadX, leadY);
      minLaneClearance = Math.min(minLaneClearance, laneD);
      targetOpenness = Math.min(targetOpenness, Math.hypot(d.x - leadX, d.y - leadY));
    }

    const perceivedBlockPenalty = minLaneClearance < 7.8
      ? (7.8 - minLaneClearance) * lerp(5.5, 14.5, iqFactor)
      : 0;
    const recipientCoveredPenalty = targetOpenness < 9.5
      ? (9.5 - targetOpenness) * 4.2
      : 0;
    const openBonus = targetOpenness > 11.5
      ? clamp((targetOpenness - 11.5) * 1.35, 0, 18)
      : 0;

    const tmSpeed = Math.hypot(tm.vx, tm.vy);
    const tmFwdSpeed = tm.vx * attackDir;
    const downIceGain = (leadX - carrier.x) * attackDir;
    const tmLocQuality = evaluateLocationScoringQuality(leadX, leadY, carrier.team);

    let situationScore = 0;

    if (!inOffZone) {
      const teammateFlyingPast = tmFwdSpeed > carrierFwdSpeed + 5.5 && tmFwdSpeed > 15.0 && downIceGain > -13;
      const escapeOutlet = carrierCovered && targetOpenness > 13.5;

      if (downIceGain >= 7) {
        situationScore += clamp(downIceGain * 0.70, 7, 26);
        if (tmFwdSpeed > 12) situationScore += 6;
      } else if (teammateFlyingPast) {
        situationScore += 18;
      } else if (escapeOutlet) {
        situationScore += 12;
      } else {
        situationScore -= 32;
      }
    } else {
      const qualityDiff = tmLocQuality - carrierLocQuality;
      const escapeToOpenIce = minDefDist < 8.2 && targetOpenness > 14.0 && tmLocQuality >= 28;

      if (tmLocQuality >= 48 && qualityDiff >= 6 && targetOpenness > 10.5) {
        situationScore += clamp(14 + qualityDiff * 0.45, 14, 28);
      } else if (carrierLocQuality >= 52 && qualityDiff < -4 && !escapeToOpenIce) {
        situationScore -= 38;
      } else if (tmLocQuality < 28 && !escapeToOpenIce) {
        situationScore -= 24;
      } else if (escapeToOpenIce) {
        situationScore += 13;
      } else {
        situationScore += clamp(qualityDiff * 0.45, -14, 14);
      }
    }

    const pingPongPenalty = carrier.lastFromId === tm.id && carrier.lastFromTimer > 0 ? 40 : 0;
    const stationaryPenalty = (carrierSpeed < 10 && tmSpeed < 10) ? 24 : 0;
    const earlyDishPenalty = (carrier.holdTimer < 0.38 && !carrierCovered) ? 9 : 0;
    const breakawayPenalty = onBreakaway ? 45 : 0;
    const passSkill = (carrier.ratings.passing - 75) * 0.28;

    const raw =
      53 + situationScore + openBonus + passSkill
      - perceivedBlockPenalty - recipientCoveredPenalty - pingPongPenalty - stationaryPenalty - earlyDishPenalty - breakawayPenalty;

    return {
      target: tm,
      leadX,
      leadY,
      score: clamp(Math.round(raw), 0, 96),
      blocked: minLaneClearance < 5.6
    };
  });

  options.sort((a, b) => b.score - a.score);
  return options;
}

export function executeShot(shooter, state, onLog, isSlapshot = false) {
  const goalX = getOpponentGoalX(shooter.team);
  const oppGoalie = state.players.find(p => p.team !== shooter.team && p.isGoalie);

  const goalieY = oppGoalie ? oppGoalie.y : 50;
  const topSpace = goalieY - RINK.GOAL_Y_MIN;
  const botSpace = RINK.GOAL_Y_MAX - goalieY;
  let aimY = topSpace > botSpace ? RINK.GOAL_Y_MIN + 2.0 : RINK.GOAL_Y_MAX - 2.0;

  // Linear ability scale [0, 1] from shooter's rating
  const shootAbility = clamp(shooter.ratings.shooting / 100, 0.25, 1.0);
  const accuracyScale = isSlapshot ? 1.12 : 1.0;
  const maxErrorY = lerp(11.5, 1.35, shootAbility) * accuracyScale;
  aimY += (Math.random() - 0.5) * 2 * maxErrorY;

  const dx = goalX - shooter.x;
  const dy = aimY - shooter.y;
  const angle = Math.atan2(dy, dx);
  // Direct linear proportionality to shooting rating
  const shotSpeed = isSlapshot
    ? 146.0 * shootAbility
    : 112.0 * shootAbility;

  const puck = state.puck;
  puck.owner = null;
  puck.x = shooter.x + Math.cos(angle) * (shooter.r + RINK.PUCK_R + 0.85);
  puck.y = shooter.y + Math.sin(angle) * (shooter.r + RINK.PUCK_R + 0.85);
  puck.vx = Math.cos(angle) * shotSpeed;
  puck.vy = Math.sin(angle) * shotSpeed;
  puck.isShot = true;
  puck.isSlapshot = Boolean(isSlapshot);
  puck.shotTeam = shooter.team;
  puck.sogCountedForShot = false;
  puck.beatGoalieId = null;
  puck.lastTouchTeam = shooter.team;
  puck.passTargetId = null;
  puck.lastPasserId = shooter.id;
  puck.lastShooterId = shooter.id;
  recordTeamTouch(puck, shooter);

  shooter.facing = angle;
  shooter.slapWindupTimer = 0;
  shooter.slapFollowTimer = isSlapshot ? 0.42 : 0.24;
  shooter.pickupCooldown = 0.45;
  const mph = Math.round(shotSpeed * 0.72);
  shooter.aiTag = isSlapshot ? 'SLAPSHOT!' : 'SHOOT!';
  shooter.aiDetail = isSlapshot
    ? `Unleashes ${mph} mph slapshot!`
    : `Fires shot (${mph} mph)`;

  if (state.sfx) state.sfx.shot(shotSpeed, Boolean(isSlapshot));

  const distFt = Math.round(Math.hypot(dx, dy));
  if (isSlapshot) {
    onLog(`BOOM! ${shooter.name} winds up and blasts a ${mph} mph slapshot from ${distFt} ft!`, shooter.team, true);
  } else {
    const shotType = shooter.justReceivedTimer > 0 ? 'one-timer' : 'wrist shot';
    onLog(`${shooter.name} fires a ${shotType} (${mph} mph) from ${distFt} ft!`, shooter.team);
  }
}

export function executePass(passer, option, state, onLog) {
  const tm = option.target;
  const dist = Math.hypot(tm.x - passer.x, tm.y - passer.y);
  // Direct linear proportionality to passing rating
  const passAbility = clamp(passer.ratings.passing / 100, 0.25, 1.0);
  const passSpeed = 98.0 * passAbility;
  const flightTime = dist / passSpeed;

  const leadX = clamp(tm.x + tm.vx * flightTime * 0.65, 14, 186);
  const leadY = clamp(tm.y + tm.vy * flightTime * 0.65, 9, 91);

  let angle = Math.atan2(leadY - passer.y, leadX - passer.x);
  const maxAngleErr = lerp(0.15, 0.008, passAbility);
  angle += (Math.random() - 0.5) * 2 * maxAngleErr;

  const puck = state.puck;
  puck.owner = null;
  puck.x = passer.x + Math.cos(angle) * (passer.r + RINK.PUCK_R + 0.85);
  puck.y = passer.y + Math.sin(angle) * (passer.r + RINK.PUCK_R + 0.85);
  puck.vx = Math.cos(angle) * passSpeed;
  puck.vy = Math.sin(angle) * passSpeed;
  puck.isShot = false;
  puck.isSlapshot = false;
  puck.sogCountedForShot = false;
  puck.beatGoalieId = null;
  puck.lastTouchTeam = passer.team;
  puck.passTargetId = tm.id;
  puck.lastPasserId = passer.id;
  recordTeamTouch(puck, passer);

  passer.facing = angle;
  passer.slapWindupTimer = 0;
  passer.pickupCooldown = 0.42;
  passer.aiTag = `PASS -> ${tm.name}`;
  passer.aiDetail = `Tape-to-tape pass toward ${tm.name}`;

  tm.aiTag = 'RECEIVE';
  tm.aiDetail = `Receiving pass from ${passer.name}`;
  state.stats.passes[passer.team]++;
  if (state.sfx) state.sfx.pass(passSpeed);
}

function adjustTargetForOpenIce(tx, ty, self, teammates, opponents, oppRadius = 15, mateRadius = 26) {
  let rx = tx;
  let ry = ty;

  for (const o of opponents) {
    const dx = rx - o.x;
    const dy = ry - o.y;
    const d = Math.hypot(dx, dy);
    if (d < oppRadius && d > 0.1) {
      const push = (oppRadius - d) * 0.65;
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

  return { x: clamp(rx, 19, 181), y: clamp(ry, 11, 89) };
}

function assignManToManDefense(defenders, attackers) {
  const perms = [
    [0, 1, 2], [0, 2, 1],
    [1, 0, 2], [1, 2, 0],
    [2, 0, 1], [2, 1, 0]
  ];
  let bestPerm = perms[0];
  let bestCost = Infinity;

  for (const perm of perms) {
    let cost = 0;
    for (let i = 0; i < 3; i++) {
      const def = defenders[i];
      const atk = attackers[perm[i]];
      if (def && atk) {
        cost += Math.hypot(def.x - atk.x, def.y - atk.y);
      }
    }
    if (cost < bestCost) {
      bestCost = cost;
      bestPerm = perm;
    }
  }

  return defenders.map((def, i) => ({
    defender: def,
    attacker: attackers[bestPerm[i]] || attackers[0]
  }));
}

export function updateGoalieAI(g, state, onWhistle) {
  const puck = state.puck;
  const homeX = getOwnGoalX(g.team);
  const angle = Math.atan2(puck.y - 50, puck.x - homeX);
  const maxAngle = Math.PI * 0.44;

  let clampedAngle = angle;
  if (isLeftSide(g.team)) {
    clampedAngle = clamp(angle, -maxAngle, maxAngle);
  } else {
    let rel = Math.atan2(puck.y - 50, homeX - puck.x);
    rel = clamp(rel, -maxAngle, maxAngle);
    clampedAngle = Math.PI - rel;
  }

  // Linear crease positioning depth from positioning rating
  const posAbility = clamp((g.ratings.positioning || 80) / 100, 0.25, 1.0);
  const creaseDepth = lerp(2.8, 5.6, posAbility);
  g.targetX = homeX + Math.cos(clampedAngle) * creaseDepth;
  g.targetY = clamp(
    50 + Math.sin(clampedAngle) * (creaseDepth * 1.15),
    RINK.GOAL_Y_MIN + 1.8,
    RINK.GOAL_Y_MAX - 1.8
  );
  g.facing = Math.atan2(puck.y - g.y, puck.x - g.x);

  if (puck.owner === g) {
    if (!g.saveTimer || g.saveTimer <= 0) {
      g.aiTag = 'COVER PUCK';
    }
    g.aiDetail = `${g.name} holding onto puck for whistle`;
    if (g.holdTimer >= 0.68) {
      onWhistle(g);
    }
  } else if (!g.saveTimer || g.saveTimer <= 0) {
    g.aiTag = 'TRACKING';
    g.aiDetail = 'Square to puck at top of crease';
  }
}

export function updateAIDecisions(state, dt, onLog, onWhistle) {
  const puck = state.puck;
  const owner = puck.owner;

  for (const g of state.players.filter(p => p.isGoalie)) {
    updateGoalieAI(g, state, onWhistle);
  }

  if (owner && owner.isGoalie) {
    for (const s of state.players.filter(p => !p.isGoalie)) {
      if (s.knockdownTimer > 0) continue;
      s.targetX = s.x + s.vx * 0.1;
      s.targetY = s.y + s.vy * 0.1;
      s.aiTag = 'HOLD UP';
      s.aiDetail = 'Goalie covering puck for whistle';
      s.debugScores = { shoot: 0, pass: 0, carry: 0, passOptions: [] };
    }
    return;
  }

  const activeSides = Array.from(new Set(state.players.map(p => p.team)));

  for (const team of activeSides) {
    const skaters = state.players.filter(p => p.team === team && !p.isGoalie);
    const opponents = state.players.filter(p => p.team !== team && !p.isGoalie);
    const activeOpponents = opponents.filter(p => !(p.knockdownTimer > 0));
    const attackDir = getAttackDir(team);
    const oppGoalX = getOpponentGoalX(team);
    const ownGoalX = getOwnGoalX(team);

    for (const s of skaters) {
      s.routeTimer = (s.routeTimer || 0) - dt;
      if (s.routeTimer <= 0) {
        s.routeTimer = 2.4 + Math.random() * 1.9;
        s.routeBiasX = (Math.random() - 0.5) * 14;
        s.routeBiasY = (Math.random() - 0.5) * 14;
        s.driveStyle = Math.random();
      }
    }

    // ========================================================================
    // CASE A: OFFENSE — Prime Slot Cuts + Varied Entries + Smart Decisions
    // ========================================================================
    if (owner && owner.team === team && !owner.isGoalie) {
      const offPuck = skaters.filter(p => p.id !== owner.id);
      let pointPlayer = offPuck.find(p => p.role === 'D') || offPuck[1];
      let weakSideWing = offPuck.find(p => p.id !== (pointPlayer && pointPlayer.id)) || offPuck[0];

      const inOffZone = isLeftSide(team) ? owner.x >= 126 : owner.x <= 74;

      if (weakSideWing && !(weakSideWing.knockdownTimer > 0)) {
        const carrierTop = owner.y < 50;
        let targetWingX, targetWingY;
        if (!inOffZone) {
          targetWingY = clamp((carrierTop ? 68 : 32) + (weakSideWing.routeBiasY || 0) * 0.6, 18, 82);
          targetWingX = clamp(owner.x + attackDir * (26 + (weakSideWing.routeBiasX || 0) * 0.5), 30, 170);
          weakSideWing.aiTag = 'STREAK AHEAD';
          weakSideWing.aiDetail = 'Sprinting up-ice as down-ice breakout target';
        } else {
          targetWingY = clamp((carrierTop ? 61 : 39) + (weakSideWing.routeBiasY || 0) * 0.45, 32, 68);
          targetWingX = clamp(oppGoalX - attackDir * (22 + Math.abs(weakSideWing.routeBiasX || 0) * 0.7), 28, 172);
          weakSideWing.aiTag = 'SLOT CUT';
          weakSideWing.aiDetail = 'Cutting into prime weak-side slot for one-timer';
        }
        const spaced = adjustTargetForOpenIce(targetWingX, targetWingY, weakSideWing, skaters, activeOpponents, 13, 22);
        weakSideWing.targetX = spaced.x;
        weakSideWing.targetY = spaced.y;
        weakSideWing.debugScores = { shoot: 0, pass: 0, carry: 0, passOptions: [] };
      }

      if (pointPlayer && !(pointPlayer.knockdownTimer > 0)) {
        const baseY = clamp(50 + (owner.y < 50 ? 11 : -11) + (pointPlayer.routeBiasY || 0) * 0.6, 26, 74);
        const pointX = inOffZone
          ? clamp(oppGoalX - attackDir * (42 + (pointPlayer.routeBiasX || 0) * 0.5), 36, 164)
          : clamp(owner.x + attackDir * (14 + (pointPlayer.routeBiasX || 0) * 0.6), 30, 170);
        const spaced = adjustTargetForOpenIce(pointX, baseY, pointPlayer, skaters, activeOpponents, 13, 24);
        pointPlayer.targetX = spaced.x;
        pointPlayer.targetY = spaced.y;
        pointPlayer.aiTag = inOffZone ? 'HIGH SLOT' : 'SUPPORT RUSH';
        pointPlayer.aiDetail = inOffZone ? 'Shifting high for open slapshot lane' : 'Joining rush with speed';
        pointPlayer.debugScores = { shoot: 0, pass: 0, carry: 0, passOptions: [] };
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

      let nearestDef = 999;
      let defendersGoalSide = 0;
      for (const d of activeOpponents) {
        nearestDef = Math.min(nearestDef, Math.hypot(d.x - owner.x, d.y - owner.y));
        const isGoalSideX = attackDir === 1
          ? (d.x > owner.x - 1.5 && d.x < oppGoalX + 2)
          : (d.x < owner.x + 1.5 && d.x > oppGoalX - 2);
        if (isGoalSideX && Math.abs(d.y - 50) < 28) defendersGoalSide++;
      }
      const distToGoal = Math.hypot(oppGoalX - owner.x, 50 - owner.y);
      const onBreakaway = defendersGoalSide === 0 && distToGoal < 62;
      const badAngleSide = Math.abs(owner.y - 50) > 22 && distToGoal < 30;

      const holdDecay = onBreakaway ? 0 : Math.round(clamp((owner.holdTimer - 1.05) * 11, 0, 16));
      const carryScore = clamp(
        Math.round(
          (onBreakaway ? 66 : (badAngleSide ? 60 : 53))
          + (nearestDef > 15 ? 11 : -(15 - nearestDef) * 1.6)
          + (distToGoal > 58 ? 8 : -2)
          - holdDecay
        ),
        18,
        82
      );

      owner.debugScores = { shoot: shootScore, pass: bestPass.score, carry: carryScore, passOptions };

      if (onBreakaway || badAngleSide) {
        owner.targetX = oppGoalX - attackDir * 16;
        owner.targetY = clamp(lerp(owner.y, 50, 0.78), 39, 61);
      } else {
        const style = owner.driveStyle ?? 0.5;
        let laneY;
        if (style < 0.36) {
          laneY = clamp(50 + (owner.routeBiasY || 0) * 0.7, 36, 64);
        } else if (distToGoal > 48) {
          laneY = clamp((owner.y < 50 ? 29 : 71) + (owner.routeBiasY || 0) * 0.4, 20, 80);
        } else {
          laneY = clamp((owner.y < 50 ? 40 : 60) + (owner.routeBiasY || 0) * 0.35, 34, 66);
        }
        const driveX = oppGoalX - attackDir * (19 + Math.abs(owner.routeBiasX || 0) * 0.4);
        const evasive = adjustTargetForOpenIce(driveX, laneY, owner, skaters, activeOpponents, 16, 23);
        owner.targetX = evasive.x;
        owner.targetY = evasive.y;
      }

      owner.thinkTimer -= dt;
      if (owner.thinkTimer <= 0 && owner.holdTimer > 0.16) {
        const iqAbility = clamp(owner.ratings.iq / 100, 0.25, 1.0);
        owner.thinkTimer = lerp(0.55, 0.16, iqAbility) * (0.85 + Math.random() * 0.30);

        const jitterS = (Math.random() - 0.5) * 8;
        const jitterP = (Math.random() - 0.5) * 8;
        const effShoot = shootScore + jitterS;
        const effPass = bestPass.score + jitterP;

        const angleCos = Math.abs(oppGoalX - owner.x) / Math.max(distToGoal, 1);
        const isHighDangerShot = (distToGoal < 30 && angleCos > 0.72 && shootScore >= 56) || (onBreakaway && distToGoal < 30 && shootScore >= 58);

        if (isHighDangerShot || (effShoot >= effPass && effShoot >= carryScore && shootScore >= 52)) {
          const canWindupSlap = !onBreakaway && distToGoal >= 23 && nearestDef > 8.5 && !(owner.justReceivedTimer > 0 && distToGoal < 30);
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
          effPass >= carryScore &&
          bestPass.score >= 54 &&
          (owner.holdTimer >= 0.45 || nearestDef < 9.5)
        ) {
          executePass(owner, bestPass, state, onLog);
        } else {
          owner.aiTag = onBreakaway ? 'BREAKAWAY!' : 'CARRY';
          owner.aiDetail = onBreakaway
            ? 'Driving straight in on goal!'
            : `Skating into scoring lane (Carry ${carryScore})`;
        }
      }
    }

    // ========================================================================
    // CASE B: DEFENSE — Man-to-Man Leverage + Rare Open-Ice Step-Up Check
    // ========================================================================
    else if (owner && owner.team !== team) {
      const pairings = assignManToManDefense(skaters, opponents);

      for (const { defender, attacker } of pairings) {
        if (defender.knockdownTimer > 0) continue;
        defender.debugScores = { shoot: 0, pass: 0, carry: 0, passOptions: [] };

        if (attacker.id === owner.id) {
          const dToCarrier = Math.hypot(owner.x - defender.x, owner.y - defender.y);
          const angToOwnNet = Math.atan2(50 - owner.y, ownGoalX - owner.x);
          const defGoalSide = isLeftSide(team) ? defender.x < owner.x - 2 : defender.x > owner.x + 2;
          const carrierSpeed = Math.hypot(owner.vx, owner.vy);
          const inCheckWindow = defGoalSide && dToCarrier < 17 && carrierSpeed > 20 && (defender.hitCooldown || 0) <= 0 && defender.ratings.defense >= 78;
          if (inCheckWindow) {
            defender.targetX = owner.x + owner.vx * 0.12;
            defender.targetY = owner.y + owner.vy * 0.12;
            defender.aiTag = 'LINE UP HIT';
            defender.aiDetail = `Stepping up to check ${owner.name}`;
          } else {
            defender.targetX = owner.x + Math.cos(angToOwnNet) * 4.6;
            defender.targetY = owner.y + Math.sin(angToOwnNet) * 4.6;
            defender.aiTag = 'PRESSURE';
            defender.aiDetail = `Angling puck carrier ${owner.name}`;
          }
        } else {
          const anchorX = ownGoalX + attackDir * 16;
          const rawX = lerp(anchorX, attacker.x, 0.72);
          const rawY = lerp(50, attacker.y, 0.78);
          const spaced = adjustTargetForOpenIce(rawX, rawY, defender, skaters, [], 0, 20);
          defender.targetX = spaced.x;
          defender.targetY = spaced.y;
          defender.aiTag = `MARK ${attacker.name}`;
          defender.aiDetail = `Covering ${attacker.name} goal-side`;
        }
      }
    }

    // ========================================================================
    // CASE C: LOOSE PUCK — 1 Chaser, 1 Wide Outlet Wing, 1 Deep Safety Defender
    // ========================================================================
    else {
      const predX = clamp(puck.x + puck.vx * 0.28, 10, 190);
      const predY = clamp(puck.y + puck.vy * 0.28, 10, 90);

      let designatedChaser = skaters.find(s => s.id === puck.passTargetId);
      if (!designatedChaser) {
        designatedChaser = [...skaters].sort(
          (a, b) => Math.hypot(a.x - predX, a.y - predY) - Math.hypot(b.x - predX, b.y - predY)
        )[0];
      }

      const others = skaters.filter(s => s.id !== designatedChaser.id);
      const safetyD = others.find(s => s.role === 'D') || others[0];
      const outletWing = others.find(s => s.id !== (safetyD && safetyD.id)) || others[1];

      designatedChaser.targetX = predX;
      designatedChaser.targetY = predY;
      designatedChaser.aiTag = puck.passTargetId === designatedChaser.id ? 'RECEIVE' : 'CHASE';
      designatedChaser.aiDetail = 'Skating to win loose puck';
      designatedChaser.debugScores = { shoot: 0, pass: 0, carry: 0, passOptions: [] };

      if (outletWing) {
        const wideY = predY < 50 ? 76 : 24;
        outletWing.targetX = clamp(predX + attackDir * 14, 28, 172);
        outletWing.targetY = wideY;
        outletWing.aiTag = 'OUTLET';
        outletWing.aiDetail = 'Spreading wide as pass outlet';
        outletWing.debugScores = { shoot: 0, pass: 0, carry: 0, passOptions: [] };
      }

      if (safetyD) {
        safetyD.targetX = clamp(predX - attackDir * 36, 22, 178);
        safetyD.targetY = clamp(lerp(50, predY, 0.35), 26, 74);
        safetyD.aiTag = 'SAFETY';
        safetyD.aiDetail = 'Holding defensive side';
        safetyD.debugScores = { shoot: 0, pass: 0, carry: 0, passOptions: [] };
      }
    }
  }
}
