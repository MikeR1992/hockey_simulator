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
// presentation, sound effects, and box-score / NotebookLM log generation to
// `hockey_simulator`.

import {
  RINK,
  FACEOFF_DOTS,
  DEFAULT_TEAMS,
  TEAM_PALETTES,
  PLAYER_STYLE_LABELS,
  PLAYER_TRAITS,
  PLAYER_SKILL_DELTAS,
  GOALIE_SKILL_DELTAS,
  resolvePlayerTraits,
  resolvePlayerSkills,
  resolvePlayerNumber,
  syncRatingsFromSkills,
  registerTeamPalette,
  resolveCrazinessLevel,
  clamp,
  isLeftSide
} from './ai.js';
import {
  stepSimulation,
  ensurePlayerGameStats,
  ensureMatchReferee,
  applyPenaltyFaceoffOverrides,
  releasePowerPlayPenaltyOnGoal
} from './physics.js';
import {
  EXPANSION_FRANCHISE_TEAMS,
  LOTR_COLOR_TEAM_IDS,
  LEAGUE_DIVISIONS,
  DEFAULT_ENABLED_DIVISIONS,
  ALL_FRANCHISE_ORDER,
  normalizeDivisionId,
  getConflictingDivision,
  canSelectDivision,
  getAllNonConflictingDivisions,
  normalizeEnabledDivisions,
  getTeamIdsForDivisions,
  getDivisionForTeam
} from './divisions_rosters.js';

export {
  EXPANSION_FRANCHISE_TEAMS,
  LOTR_COLOR_TEAM_IDS,
  LEAGUE_DIVISIONS,
  DEFAULT_ENABLED_DIVISIONS,
  ALL_FRANCHISE_ORDER,
  normalizeDivisionId,
  getConflictingDivision,
  canSelectDivision,
  getAllNonConflictingDivisions,
  normalizeEnabledDivisions,
  getTeamIdsForDivisions,
  getDivisionForTeam
};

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
  'pippin took': './models/pippin.glb',
  faramir: './models/faramir.glb',
  eowyn: './models/eowyn.glb',
  arwen: './models/arwen.glb',
  haldir: './models/haldir.glb',
  eomer: './models/eomer.glb',
  azog: './models/azog.glb',
  balin: './models/balin.glb'
};

// ============================================================================
// Official 17 MEHL Franchises (Bundled for Standalone Play + MEHL Fallbacks)
// ============================================================================
export const MEHL_FRANCHISE_ORDER = [
  'breeland',
  'buckland',
  'dale',
  'erebor',
  'hobbiton',
  'ironhills',
  'laketown',
  'lindon',
  'lothlorien',
  'micheldelving',
  'minastirith',
  'mirkwood',
  'moria',
  'osgiliath',
  'rivendell',
  'rohan',
  'thorinshall'
];

export const MEHL_FRANCHISE_TEAMS = {
  breeland: {
    team_id: 'breeland', team_name: 'Brigands', home: 'Breeland', name: 'Breeland Brigands',
    short: 'BRE', conference: 'west', coach: 'Gaffer Gamgee', color_1: '194,135,20', logoUrl: './logos/breeland.png',
    players: [
      { player_id: 'imrahil', name: 'Imrahil', race: 'man', position: 'captain', rating: 88 },
      { player_id: 'eowyn', name: 'Eowyn', race: 'man', position: 'forward', rating: 88 },
      { player_id: 'madril', name: 'Madril', race: 'man', position: 'defender', rating: 86 },
      { player_id: 'nori', name: 'Nori', race: 'dwarf', position: 'goalie', rating: 84 }
    ]
  },
  buckland: {
    team_id: 'buckland', team_name: 'Bounders', home: 'Buckland', name: 'Buckland Bounders',
    short: 'BUK', conference: 'west', coach: 'Mr. Grubb', color_1: '29,28,20', logoUrl: './logos/buckland.png',
    players: [
      { player_id: 'boromir', name: 'Boromir', race: 'man', position: 'captain', rating: 93 },
      { player_id: 'haldir', name: 'Haldir', race: 'elf', position: 'forward', rating: 92 },
      { player_id: 'billferney', name: 'Bill Ferny', race: 'man', position: 'defender', rating: 81 },
      { player_id: 'fili', name: 'Fili', race: 'dwarf', position: 'goalie', rating: 92 }
    ]
  },
  dale: {
    team_id: 'dale', team_name: 'Traders', home: 'Dale', name: 'Dale Traders',
    short: 'DAL', conference: 'east', coach: 'Gandalf', color_1: '201,45,39', logoUrl: './logos/dale.png',
    players: [
      { player_id: 'gorbag', name: 'Gorbag', race: 'orc', position: 'captain', rating: 84 },
      { player_id: 'torchorc', name: 'Torch Orc', race: 'orc', position: 'forward', rating: 86 },
      { player_id: 'celebrimbor', name: 'Celebrimbor', race: 'elf', position: 'defender', rating: 86 },
      { player_id: 'theodred', name: 'Theodred', race: 'man', position: 'goalie', rating: 91 }
    ]
  },
  erebor: {
    team_id: 'erebor', team_name: 'Forge', home: 'Erebor', name: 'Erebor Forge',
    short: 'ERB', conference: 'east', coach: 'Galadriel', color_1: '255,128,0', logoUrl: './logos/erebor.png',
    players: [
      { player_id: 'faramir', name: 'Faramir', race: 'man', position: 'captain', rating: 90 },
      { player_id: 'arwen', name: 'Arwen', race: 'elf', position: 'forward', rating: 88 },
      { player_id: 'ugluk', name: 'Ugluk', race: 'orc', position: 'defender', rating: 85 },
      { player_id: 'duriniv', name: 'Durin IV', race: 'dwarf', position: 'goalie', rating: 88 }
    ]
  },
  hobbiton: {
    team_id: 'hobbiton', team_name: 'Harvesters', home: 'Hobbiton', name: 'Hobbiton Harvesters',
    short: 'HOB', conference: 'west', coach: 'King of the Dead', color_1: '81,209,83', logoUrl: './logos/hobbiton.png',
    players: [
      { player_id: 'lindir', name: 'Lindir', race: 'elf', position: 'captain', rating: 82 },
      { player_id: 'alfrid', name: 'Alfrid', race: 'man', position: 'forward', rating: 78 },
      { player_id: 'pippin', name: 'Pippin Took', race: 'hobbit', position: 'defender', rating: 79 },
      { player_id: 'mouthofsauron', name: 'Mouth of Sauron', race: 'man', position: 'goalie', rating: 82 }
    ]
  },
  ironhills: {
    team_id: 'ironhills', team_name: 'Breakers', home: 'Iron Hills', name: 'Iron Hills Breakers',
    short: 'IRH', conference: 'east', coach: 'Treebeard', color_1: '183,65,14', logoUrl: './logos/ironhills.png',
    players: [
      { player_id: 'thorin', name: 'Thorin Oakenshield', race: 'dwarf', position: 'captain', rating: 91 },
      { player_id: 'bard', name: 'Bard', race: 'man', position: 'forward', rating: 88 },
      { player_id: 'dwalin', name: 'Dwalin', race: 'dwarf', position: 'defender', rating: 93 },
      { player_id: 'shagrat', name: 'Shagrat', race: 'orc', position: 'goalie', rating: 84 }
    ]
  },
  laketown: {
    team_id: 'laketown', team_name: 'Piermen', home: 'Lake-Town', name: 'Lake-Town Piermen',
    short: 'LKT', conference: 'east', coach: 'Pallando', color_1: '50,100,102', logoUrl: './logos/laketown.png',
    players: [
      { player_id: 'isildur', name: 'Isildur', race: 'man', position: 'captain', rating: 96 },
      { player_id: 'grimbold', name: 'Grimbold', race: 'man', position: 'forward', rating: 85 },
      { player_id: 'smeagol', name: 'Smeagol', race: 'hobbit', position: 'defender', rating: 75 },
      { player_id: 'gamling', name: 'Gamling', race: 'man', position: 'goalie', rating: 85 }
    ]
  },
  lindon: {
    team_id: 'lindon', team_name: 'Voyagers', home: 'Lindon', name: 'Lindon Voyagers',
    short: 'LIN', conference: 'west', coach: 'Witch King of Angmar', color_1: '191,185,179', logoUrl: './logos/lindon.png',
    players: [
      { player_id: 'bilbo', name: 'Bilbo', race: 'hobbit', position: 'captain', rating: 82 },
      { player_id: 'ori', name: 'Ori', race: 'dwarf', position: 'forward', rating: 83 },
      { player_id: 'oin', name: 'Oin', race: 'dwarf', position: 'defender', rating: 80 },
      { player_id: 'celeborn', name: 'Celeborn', race: 'elf', position: 'goalie', rating: 90 }
    ]
  },
  lothlorien: {
    team_id: 'lothlorien', team_name: 'Mallorn', home: 'Lothlorien', name: 'Lothlorien Mallorn',
    short: 'LOR', conference: 'east', coach: 'Saruman', color_1: '252,249,4', logoUrl: './logos/lothlorien.png',
    players: [
      { player_id: 'elendil', name: 'Elendil', race: 'man', position: 'captain', rating: 98 },
      { player_id: 'anarion', name: 'Anarion', race: 'man', position: 'forward', rating: 93 },
      { player_id: 'frodo', name: 'Frodo Baggins', race: 'hobbit', position: 'defender', rating: 74 },
      { player_id: 'gothmog', name: 'Gothmog', race: 'orc', position: 'goalie', rating: 80 }
    ]
  },
  micheldelving: {
    team_id: 'micheldelving', team_name: 'Mathoms', home: 'Michel Delving', name: 'Michel Delving Mathoms',
    short: 'MDV', conference: 'west', coach: 'Beorn', color_1: '181,90,232', logoUrl: './logos/micheldelving.png',
    players: [
      { player_id: 'eomer', name: 'Eomer', race: 'man', position: 'captain', rating: 93 },
      { player_id: 'bolg', name: 'Bolg', race: 'orc', position: 'forward', rating: 92 },
      { player_id: 'snaga', name: 'Snaga', race: 'orc', position: 'defender', rating: 80 },
      { player_id: 'bifur', name: 'Bifur', race: 'dwarf', position: 'goalie', rating: 84 }
    ]
  },
  minastirith: {
    team_id: 'minastirith', team_name: 'Citadel', home: 'Minas Tirith', name: 'Minas Tirith Citadel',
    short: 'MTR', conference: 'east', coach: 'Will Whitfoot', color_1: '222,217,205', logoUrl: './logos/minastirith.png',
    players: [
      { player_id: 'dainii', name: 'Dain Ironfoot', race: 'dwarf', position: 'captain', rating: 91 },
      { player_id: 'denethor', name: 'Denethor', race: 'man', position: 'forward', rating: 78 },
      { player_id: 'deagol', name: 'Deagol', race: 'hobbit', position: 'defender', rating: 74 },
      { player_id: 'beregrond', name: 'Beregrond', race: 'man', position: 'goalie', rating: 85 }
    ]
  },
  mirkwood: {
    team_id: 'mirkwood', team_name: 'Shadows', home: 'Mirkwood', name: 'Mirkwood Shadows',
    short: 'MRK', conference: 'east', coach: 'Radagast', color_1: '50,79,50', logoUrl: './logos/mirkwood.png',
    players: [
      { player_id: 'legolas', name: 'Legolas', race: 'elf', position: 'captain', rating: 93 },
      { player_id: 'rumil', name: 'Rumil', race: 'elf', position: 'forward', rating: 90 },
      { player_id: 'irolas', name: 'Irolas', race: 'man', position: 'defender', rating: 82 },
      { player_id: 'dori', name: 'Dori', race: 'dwarf', position: 'goalie', rating: 83 }
    ]
  },
  moria: {
    team_id: 'moria', team_name: 'Miners', home: 'Moria', name: 'Moria Miners',
    short: 'MOR', conference: 'west', coach: 'Alatar', color_1: '252,0,0', logoUrl: './logos/moria.png',
    players: [
      { player_id: 'azog', name: 'Azog', race: 'orc', position: 'captain', rating: 95 },
      { player_id: 'grishnakh', name: 'Grishnakh', race: 'orc', position: 'forward', rating: 78 },
      { player_id: 'balin', name: 'Balin', race: 'dwarf', position: 'defender', rating: 84 },
      { player_id: 'merry', name: 'Merry Brandybuck', race: 'hobbit', position: 'goalie', rating: 80 }
    ]
  },
  osgiliath: {
    team_id: 'osgiliath', team_name: 'Bridgeguard', home: 'Osgiliath', name: 'Osgiliath Bridgeguard',
    short: 'OSG', conference: 'east', coach: 'Khamul the Easterling', color_1: '3,101,217', logoUrl: './logos/osgiliath.png',
    players: [
      { player_id: 'aragorn', name: 'Aragorn', race: 'man', position: 'captain', rating: 95 },
      { player_id: 'wormtongue', name: 'Wormtongue', race: 'man', position: 'forward', rating: 80 },
      { player_id: 'lurtz', name: 'Lurtz', race: 'orc', position: 'defender', rating: 91 },
      { player_id: 'bombur', name: 'Bombur', race: 'dwarf', position: 'goalie', rating: 82 }
    ]
  },
  rivendell: {
    team_id: 'rivendell', team_name: 'Arrows', home: 'Rivendell', name: 'Rivendell Arrows',
    short: 'RIV', conference: 'west', coach: 'Cirdan', color_1: '0,252,252', logoUrl: './logos/rivendell.png',
    players: [
      { player_id: 'kili', name: 'Kili', race: 'dwarf', position: 'captain', rating: 92 },
      { player_id: 'tauriel', name: 'Tauriel', race: 'elf', position: 'forward', rating: 90 },
      { player_id: 'mablung', name: 'Mablung', race: 'man', position: 'defender', rating: 88 },
      { player_id: 'samwise', name: 'Sam Gamgee', race: 'hobbit', position: 'goalie', rating: 85 }
    ]
  },
  rohan: {
    team_id: 'rohan', team_name: 'Riders', home: 'Rohan', name: 'Rohan Riders',
    short: 'ROH', conference: 'east', coach: 'Gwaihir', color_1: '71,125,89', logoUrl: './logos/rohan.png',
    players: [
      { player_id: 'gimli', name: 'Gimli', race: 'dwarf', position: 'captain', rating: 93 },
      { player_id: 'thranduil', name: 'Thranduil', race: 'elf', position: 'forward', rating: 92 },
      { player_id: 'bofur', name: 'Bofur', race: 'dwarf', position: 'defender', rating: 86 },
      { player_id: 'hama', name: 'Hama', race: 'man', position: 'goalie', rating: 85 }
    ]
  },
  thorinshall: {
    team_id: 'thorinshall', team_name: 'Hammers', home: "Thorin's Hall", name: "Thorin's Hall Hammers",
    short: 'THH', conference: 'west', coach: 'Sauron', color_1: '16,42,62', logoUrl: './logos/thorinshall.png',
    players: [
      { player_id: 'theoden', name: 'Theoden', race: 'man', position: 'captain', rating: 86 },
      { player_id: 'rosie', name: 'Rosie Cotton', race: 'hobbit', position: 'forward', rating: 74 },
      { player_id: 'elrond', name: 'Elrond', race: 'elf', position: 'defender', rating: 94 },
      { player_id: 'gloin', name: 'Gloin', race: 'dwarf', position: 'goalie', rating: 86 }
    ]
  }
};

// Bespoke lore-authentic secondary colors, trim highlights & sweater striping templates per franchise!
export const MEHL_FRANCHISE_JERSEY_ACCENTS = {
  breeland:      { secondary: '#3f2a14', trim: '#fef3c7', pattern: 'heritage_triple' }, // Prancing Pony tavern amber + dark ale brown + cream
  buckland: {
    // Custom-drawn Buckland Bounders sweater: charcoal-black body, Brandywine pine-spruce V-collar,
    // adjacent pine-spruce + oatmeal-cream waist & elbow bands, clean cuffs
    primary: '#181915',
    secondary: '#253f37',
    trim: '#b5ac94',
    collar: '#253f37',
    helmet: '#181915',
    pants: '#121310',
    numberFill: '#cfc7b2',
    numberStroke: '#253f37',
    pattern: 'buckland_bounders'
  },
  dale:          { secondary: '#f59e0b', trim: '#fef3c7', pattern: 'royal_yoke' },      // Royal crimson + Dragon-hoard gold + ivory
  erebor: {
    // Custom-drawn Erebor Forge sweater: burnt forge orange clean body (no yoke/hem band),
    // black + orange two-tone V-collar, bold jet-black + molten-gold mid-sleeve bands
    primary: '#de5b09',
    secondary: '#161513',
    trim: '#d6932a',
    collar: '#161513',
    helmet: '#181715',
    pants: '#141413',
    numberFill: '#161513',
    numberStroke: '#d6932a',
    pattern: 'erebor_forge'
  },
  hobbiton:      { secondary: '#facc15', trim: '#14532d', pattern: 'classic_twin' },    // Meadow green + harvest wheat gold + deep pine
  ironhills: {
    // Custom-drawn Iron Hills Breakers sweater: deep iron-crimson red body (no shoulder yoke),
    // dark iron-charcoal V-collar, single wide dark charcoal sleeve & waist bands, antique gold crest/numbers
    primary: '#8a0d08',
    secondary: '#2b1f1b',
    trim: '#c8a452',
    collar: '#2f2420',
    helmet: '#780a06',
    pants: '#211815',
    numberFill: '#cfa954',
    numberStroke: '#2b1f1b',
    pattern: 'ironhills_breakers'
  },
  laketown:      { secondary: '#e2e8f0', trim: '#d97706', pattern: 'heritage_triple' }, // Long Lake teal + mist silver + lantern amber
  lindon: {
    // Custom-drawn Lindon Voyagers sweater: warm silver-grey body, deep nautical navy shoulder yoke,
    // cerulean sea-blue V-collar, single deep navy waist band, solid deep navy wrist cuffs
    primary: '#b2aea6',
    secondary: '#0e2947',
    trim: '#226896',
    collar: '#226896',
    helmet: '#0e2947',
    pants: '#0b1f36',
    numberFill: '#0e2947',
    numberStroke: '#f5f3ee',
    pattern: 'lindon_voyagers'
  },
  lothlorien: {
    // Custom-drawn Lothlórien Mallorns sweater: 100% pure clean monochromatic golden Mallorn yellow
    // from collar to cuffs & hem (zero stripes), paired with dark Caras Galadhon slate & silver numbers
    primary: '#e0a810',
    secondary: '#232d36',
    trim: '#e5e7eb',
    collar: '#d69e0b',
    helmet: '#d89f0c',
    pants: '#232d36',
    numberFill: '#f8fafc',
    numberStroke: '#232d36',
    pattern: 'lothlorien_gold'
  },
  micheldelving: { secondary: '#fde047', trim: '#f8fafc', pattern: 'chest_sash' },      // Mathom royal violet + chalk-downs gold + white
  minastirith:   { secondary: '#0f172a', trim: '#94a3b8', pattern: 'royal_yoke' },      // White City stone + Citadel black + mithril silver
  mirkwood:      { secondary: '#a3e635', trim: '#d97706', pattern: 'chevron_band' },    // Woodland deep green + sylvan leaf + autumn bronze
  moria:         { secondary: '#111827', trim: '#fbbf24', pattern: 'armor_trim' },      // Balrog flame red + Khazad-dum obsidian + mithril gold
  osgiliath:     { secondary: '#e2e8f0', trim: '#fbbf24', pattern: 'classic_twin' },    // Anduin sapphire + Gondor silver + starlight gold
  rivendell:     { secondary: '#1e3a8a', trim: '#f8fafc', pattern: 'chest_sash' },      // Bruinen cyan + Elven sapphire + star-silver
  rohan: {
    // Custom-drawn Rohan Riders sweater: deep Riddermark forest green body & V-collar (no shoulder yoke),
    // adjacent dark saddle-brown + warm antique khaki-gold bands on sleeves & waist
    primary: '#114b21',
    secondary: '#332112',
    trim: '#8e783e',
    collar: '#0f421d',
    helmet: '#114b21',
    pants: '#1f150c',
    numberFill: '#d6cbb4',
    numberStroke: '#332112',
    pattern: 'rohan_riders'
  },
  thorinshall:   { secondary: '#cbd5e1', trim: '#f59e0b', pattern: 'armor_trim' }       // Ered Luin deep navy + silver-steel + forge amber
};

// Bespoke Secondary / Alternate Jerseys per franchise — worn ONLY when two opponents' Main sweaters clash!
export const MEHL_FRANCHISE_ALT_JERSEYS = {
  breeland: {
    // Prancing Pony Tavern Espresso & Cream Alternate (contrasts sharply against Gold/Orange teams!)
    primary: '#3b2412', secondary: '#f5efe2', trim: '#c28714', collar: '#c28714',
    helmet: '#29180b', pants: '#1f1208', numberFill: '#fef3c7', numberStroke: '#c28714', pattern: 'heritage_triple'
  },
  buckland: {
    // Brandywine Oatmeal-Parchment Cream Alternate (contrasts sharply against Dark/Black/Navy/Green teams!)
    primary: '#dfd8c5', secondary: '#253f37', trim: '#181915', collar: '#253f37',
    helmet: '#253f37', pants: '#181915', numberFill: '#181915', numberStroke: '#253f37', pattern: 'buckland_bounders'
  },
  dale: {
    // Bard's Golden-Ivory & River-Navy Heritage Alternate (contrasts sharply against Red/Orange teams!)
    primary: '#f6eedb', secondary: '#1e3a5f', trim: '#c92d27', collar: '#1e3a5f',
    helmet: '#1e3a5f', pants: '#172554', numberFill: '#1e3a5f', numberStroke: '#c92d27', pattern: 'royal_yoke'
  },
  erebor: {
    // Lonely Mountain Mithril-Stone & Forge-Black Alternate (contrasts sharply against Orange/Red/Gold teams!)
    primary: '#ece6d8', secondary: '#161513', trim: '#de5b09', collar: '#161513',
    helmet: '#161513', pants: '#141413', numberFill: '#161513', numberStroke: '#de5b09', pattern: 'erebor_forge'
  },
  hobbiton: {
    // Party-Tree Sunny Primrose-Cream Alternate (contrasts sharply against Green/Teal teams!)
    primary: '#fef3c7', secondary: '#15803d', trim: '#b45309', collar: '#15803d',
    helmet: '#14532d', pants: '#14532d', numberFill: '#14532d', numberStroke: '#d97706', pattern: 'classic_twin'
  },
  ironhills: {
    // Forged Pale Iron-Stone & Bronze Alternate (contrasts sharply against Red/Crimson & Dark teams!)
    primary: '#e5dec9', secondary: '#2b1f1b', trim: '#8a0d08', collar: '#2b1f1b',
    helmet: '#2b1f1b', pants: '#211815', numberFill: '#8a0d08', numberStroke: '#2b1f1b', pattern: 'ironhills_breakers'
  },
  laketown: {
    // Esgaroth Lantern-Cream & Harbor-Amber Alternate (contrasts sharply against Teal/Green/Blue teams!)
    primary: '#f8f2e4', secondary: '#b45309', trim: '#326466', collar: '#326466',
    helmet: '#1f4244', pants: '#162e30', numberFill: '#1f4244', numberStroke: '#d97706', pattern: 'heritage_triple'
  },
  lindon: {
    // Gulf of Lune Deep Nautical Navy Alternate (contrasts sharply against Stone-White/Silver teams!)
    primary: '#0e2947', secondary: '#cfc9be', trim: '#38bdf8', collar: '#226896',
    helmet: '#0e2947', pants: '#091a2e', numberFill: '#f5f3ee', numberStroke: '#226896', pattern: 'lindon_voyagers'
  },
  lothlorien: {
    // Caras Galadhon Starlight Midnight-Slate Alternate (contrasts sharply against Gold/Amber/Yellow teams!)
    primary: '#1e293b', secondary: '#e0a810', trim: '#f8fafc', collar: '#e0a810',
    helmet: '#1e293b', pants: '#0f172a', numberFill: '#fde047', numberStroke: '#f8fafc', pattern: 'royal_yoke'
  },
  micheldelving: {
    // White Downs Chalk-Ivory & Violet Alternate
    primary: '#f8fafc', secondary: '#6b21a8', trim: '#eab308', collar: '#6b21a8',
    helmet: '#581c87', pants: '#2e1065', numberFill: '#581c87', numberStroke: '#eab308', pattern: 'chest_sash'
  },
  minastirith: {
    // Citadel Tower-Guard Obsidian & Silver-Tree Alternate (contrasts sharply against Silver/Stone/Light teams!)
    primary: '#111827', secondary: '#e2e8f0', trim: '#94a3b8', collar: '#cbd5e1',
    helmet: '#0f172a', pants: '#090d16', numberFill: '#f8fafc', numberStroke: '#64748b', pattern: 'royal_yoke'
  },
  mirkwood: {
    // Woodland Realm Autumn-Birch & Copper Alternate (contrasts sharply against Green & Dark teams!)
    primary: '#f3e5ab', secondary: '#324f32', trim: '#b45309', collar: '#324f32',
    helmet: '#263d26', pants: '#1b2e1b', numberFill: '#263d26', numberStroke: '#b45309', pattern: 'chevron_band'
  },
  moria: {
    // Mithril-Vein Silver & Obsidian Alternate (contrasts sharply against Red/Orange/Crimson teams!)
    primary: '#e2e8f0', secondary: '#111827', trim: '#dc2626', collar: '#111827',
    helmet: '#111827', pants: '#090d16', numberFill: '#111827', numberStroke: '#dc2626', pattern: 'armor_trim'
  },
  osgiliath: {
    // Dome of Stars Marble-White & Gold Alternate (contrasts sharply against Blue/Navy/Cyan teams!)
    primary: '#f1f5f9', secondary: '#0365d9', trim: '#d97706', collar: '#0365d9',
    helmet: '#1e3a8a', pants: '#0f172a', numberFill: '#0365d9', numberStroke: '#d97706', pattern: 'classic_twin'
  },
  rivendell: {
    // Last Homely House Deep Elven Indigo Alternate (contrasts sharply against Cyan/Light-Blue teams!)
    primary: '#1e3a8a', secondary: '#67e8f9', trim: '#fbbf24', collar: '#67e8f9',
    helmet: '#172554', pants: '#0f172a', numberFill: '#f8fafc', numberStroke: '#38bdf8', pattern: 'chest_sash'
  },
  rohan: {
    // Golden Hall of Meduseld Flax-Parchment & Gold Alternate (contrasts sharply against Green & Dark teams!)
    primary: '#e8dec3', secondary: '#114b21', trim: '#8e783e', collar: '#114b21',
    helmet: '#114b21', pants: '#1f150c', numberFill: '#114b21', numberStroke: '#8e783e', pattern: 'rohan_riders'
  },
  thorinshall: {
    // Blue Mountains Silver-Steel & Forge-Amber Alternate (contrasts sharply against Dark/Black/Navy/Blue teams!)
    primary: '#dce4ec', secondary: '#102a3e', trim: '#d97706', collar: '#102a3e',
    helmet: '#102a3e', pants: '#0c1e2e', numberFill: '#102a3e', numberStroke: '#d97706', pattern: 'armor_trim'
  }
};

// Pre-register all 17 MEHL franchise palettes (+ secondary clash alternates) and build a player->race lookup map
const KNOWN_PLAYER_RACES = {};
for (const tid of MEHL_FRANCHISE_ORDER) {
  const ft = MEHL_FRANCHISE_TEAMS[tid];
  const acc = MEHL_FRANCHISE_JERSEY_ACCENTS[tid] || {};
  const alt = MEHL_FRANCHISE_ALT_JERSEYS[tid] || null;
  registerTeamPalette(
    tid,
    {
      label: ft.name,
      short: ft.short,
      primary: acc.primary || ft.color_1,
      secondary: acc.secondary,
      trim: acc.trim,
      collar: acc.collar || null,
      helmet: acc.helmet || null,
      pants: acc.pants || null,
      numberFill: acc.numberFill || null,
      numberStroke: acc.numberStroke || null,
      jerseyPattern: acc.pattern,
      logoUrl: ft.logoUrl
    },
    alt
  );
  for (const p of ft.players) {
    KNOWN_PLAYER_RACES[p.player_id.toLowerCase()] = p.race;
    KNOWN_PLAYER_RACES[p.name.toLowerCase()] = p.race;
  }
}
const KNOWN_PLAYER_BUILDS = {
  elendil: { heightFt: 6.60, widthScale: 1.06, reachScale: 1.06, mass: 1.16, radius: 3.50 },
  isildur: { heightFt: 6.30, widthScale: 1.02, reachScale: 1.03, mass: 1.08, radius: 3.40 },
  anarion: { heightFt: 6.25, widthScale: 1.01, reachScale: 1.02, mass: 1.06, radius: 3.38 },
  imrahil: { heightFt: 6.28, widthScale: 1.00, reachScale: 1.02, mass: 1.04, radius: 3.38 },
  denethor: { heightFt: 6.08, widthScale: 0.91, reachScale: 0.99, mass: 0.94, radius: 3.25 },
  beregrond: { heightFt: 6.10, widthScale: 1.02, reachScale: 1.01, mass: 1.04, radius: 3.55 },
  irolas: { heightFt: 6.00, widthScale: 0.99, reachScale: 1.00, mass: 1.00, radius: 3.35 },
  madril: { heightFt: 6.02, widthScale: 0.93, reachScale: 1.00, mass: 0.95, radius: 3.28 },
  mablung: { heightFt: 6.00, widthScale: 0.94, reachScale: 1.00, mass: 0.96, radius: 3.28 },
  bard: { heightFt: 6.12, widthScale: 0.94, reachScale: 1.02, mass: 0.97, radius: 3.30 },
  theoden: { heightFt: 5.95, widthScale: 1.00, reachScale: 0.99, mass: 1.00, radius: 3.35 },
  theodred: { heightFt: 6.10, widthScale: 1.04, reachScale: 1.01, mass: 1.06, radius: 3.55 },
  hama: { heightFt: 6.00, widthScale: 1.00, reachScale: 1.00, mass: 1.00, radius: 3.55 },
  gamling: { heightFt: 6.00, widthScale: 1.02, reachScale: 1.00, mass: 1.02, radius: 3.55 },
  grimbold: { heightFt: 6.08, widthScale: 1.06, reachScale: 1.01, mass: 1.08, radius: 3.40 },
  wormtongue: { heightFt: 5.75, widthScale: 0.80, reachScale: 0.94, mass: 0.80, radius: 3.00 },
  alfrid: { heightFt: 5.80, widthScale: 0.84, reachScale: 0.95, mass: 0.84, radius: 3.05 },
  billferney: { heightFt: 5.92, widthScale: 0.89, reachScale: 0.98, mass: 0.92, radius: 3.20 },
  billferny: { heightFt: 5.92, widthScale: 0.89, reachScale: 0.98, mass: 0.92, radius: 3.20 },
  mouthofsauron: { heightFt: 6.42, widthScale: 0.96, reachScale: 1.05, mass: 1.06, radius: 3.55 },
  elrond: { heightFt: 6.25, widthScale: 0.86, reachScale: 1.02, mass: 0.92, radius: 3.18 },
  thranduil: { heightFt: 6.32, widthScale: 0.85, reachScale: 1.03, mass: 0.91, radius: 3.18 },
  tauriel: { heightFt: 5.95, widthScale: 0.77, reachScale: 0.96, mass: 0.81, radius: 3.02 },
  celeborn: { heightFt: 6.25, widthScale: 0.85, reachScale: 1.02, mass: 0.90, radius: 3.55 },
  celebrimbor: { heightFt: 6.18, widthScale: 0.93, reachScale: 1.01, mass: 0.98, radius: 3.26 },
  rumil: { heightFt: 6.10, widthScale: 0.88, reachScale: 1.00, mass: 0.92, radius: 3.18 },
  lindir: { heightFt: 6.02, widthScale: 0.80, reachScale: 0.98, mass: 0.85, radius: 3.08 },
  thorin: { heightFt: 5.18, widthScale: 1.24, reachScale: 0.92, mass: 1.25, radius: 3.50 },
  thorinoakenshield: { heightFt: 5.18, widthScale: 1.24, reachScale: 0.92, mass: 1.25, radius: 3.50 },
  dainii: { heightFt: 5.08, widthScale: 1.36, reachScale: 0.91, mass: 1.36, radius: 3.58 },
  dainironfoot: { heightFt: 5.08, widthScale: 1.36, reachScale: 0.91, mass: 1.36, radius: 3.58 },
  dwalin: { heightFt: 5.15, widthScale: 1.38, reachScale: 0.93, mass: 1.38, radius: 3.58 },
  kili: { heightFt: 5.12, widthScale: 1.12, reachScale: 0.91, mass: 1.14, radius: 3.38 },
  fili: { heightFt: 5.00, widthScale: 1.20, reachScale: 0.90, mass: 1.20, radius: 3.55 },
  bofur: { heightFt: 5.00, widthScale: 1.22, reachScale: 0.90, mass: 1.22, radius: 3.45 },
  bifur: { heightFt: 5.00, widthScale: 1.26, reachScale: 0.90, mass: 1.26, radius: 3.55 },
  bombur: { heightFt: 5.00, widthScale: 1.48, reachScale: 0.90, mass: 1.52, radius: 3.65 },
  gloin: { heightFt: 5.00, widthScale: 1.32, reachScale: 0.90, mass: 1.32, radius: 3.55 },
  oin: { heightFt: 4.98, widthScale: 1.24, reachScale: 0.89, mass: 1.24, radius: 3.45 },
  ori: { heightFt: 4.92, widthScale: 1.14, reachScale: 0.88, mass: 1.14, radius: 3.38 },
  dori: { heightFt: 5.00, widthScale: 1.24, reachScale: 0.90, mass: 1.24, radius: 3.55 },
  nori: { heightFt: 5.00, widthScale: 1.20, reachScale: 0.90, mass: 1.20, radius: 3.55 },
  duriniv: { heightFt: 5.08, widthScale: 1.34, reachScale: 0.91, mass: 1.34, radius: 3.55 },
  bilbo: { heightFt: 4.02, widthScale: 0.82, reachScale: 0.77, mass: 0.76, radius: 2.78 },
  rosie: { heightFt: 3.92, widthScale: 0.76, reachScale: 0.75, mass: 0.70, radius: 2.72 },
  rosiecotton: { heightFt: 3.92, widthScale: 0.76, reachScale: 0.75, mass: 0.70, radius: 2.72 },
  smeagol: { heightFt: 3.88, widthScale: 0.68, reachScale: 0.79, mass: 0.66, radius: 2.70 },
  deagol: { heightFt: 3.98, widthScale: 0.78, reachScale: 0.76, mass: 0.72, radius: 2.75 },
  bolg: { heightFt: 6.62, widthScale: 1.24, reachScale: 1.07, mass: 1.34, radius: 3.60 },
  lurtz: { heightFt: 6.85, widthScale: 1.34, reachScale: 1.12, mass: 1.42, radius: 3.70 },
  ugluk: { heightFt: 6.12, widthScale: 1.16, reachScale: 1.02, mass: 1.22, radius: 3.48 },
  gothmog: { heightFt: 5.92, widthScale: 1.20, reachScale: 0.99, mass: 1.22, radius: 3.60 },
  gorbag: { heightFt: 5.88, widthScale: 1.04, reachScale: 1.00, mass: 1.08, radius: 3.38 },
  shagrat: { heightFt: 6.12, widthScale: 1.18, reachScale: 1.03, mass: 1.24, radius: 3.60 },
  grishnakh: { heightFt: 5.62, widthScale: 0.98, reachScale: 1.09, mass: 1.02, radius: 3.32 },
  torchorc: { heightFt: 6.18, widthScale: 1.16, reachScale: 1.03, mass: 1.24, radius: 3.50 },
  snaga: { heightFt: 5.68, widthScale: 0.95, reachScale: 0.98, mass: 0.96, radius: 3.28 }
};
for (const key of Object.keys(DEFAULT_TEAMS)) {
  for (const p of DEFAULT_TEAMS[key].players) {
    const lowName = p.name.toLowerCase();
    const normPid = lowName.replace(/[^a-z0-9_]+/g, '');
    if (p.race) KNOWN_PLAYER_RACES[lowName] = p.race;
    if (p.build) {
      KNOWN_PLAYER_BUILDS[lowName] = p.build;
      KNOWN_PLAYER_BUILDS[normPid] = p.build;
    }
  }
}

// Register all 48 Expansion Franchises (Futurama, Star Trek, Medical, Land of Ooo)
// while keeping `MEHL_FRANCHISE_ORDER` strictly as the 17 Middle-earth (LOTR) franchises!
for (const [tid, ft] of Object.entries(EXPANSION_FRANCHISE_TEAMS)) {
  MEHL_FRANCHISE_TEAMS[tid] = ft;
  const j = ft.jersey || {};
  MEHL_FRANCHISE_JERSEY_ACCENTS[tid] = {
    primary: j.primary || ft.color_1,
    secondary: j.secondary || '#fbbf24',
    trim: j.trim || '#f8fafc',
    pattern: j.pattern || 'royal_yoke'
  };
  registerTeamPalette(tid, {
    label: ft.name,
    short: ft.short,
    primary: j.primary || ft.color_1,
    secondary: j.secondary || '#fbbf24',
    trim: j.trim || '#f8fafc',
    jerseyPattern: j.pattern || 'royal_yoke',
    logoUrl: ft.logoUrl || null
  });
  for (const p of ft.players) {
    const pidRaw = String(p.player_id || p.name || '').toLowerCase();
    const pidClean = pidRaw.replace(/[^a-z0-9]+/g, '');
    const pidUnder = pidRaw.replace(/[^a-z0-9_]+/g, '');
    if (p.race) {
      KNOWN_PLAYER_RACES[pidUnder] = p.race;
      KNOWN_PLAYER_RACES[pidClean] = p.race;
    }
    if (p.build) {
      KNOWN_PLAYER_BUILDS[pidUnder] = p.build;
      KNOWN_PLAYER_BUILDS[pidClean] = p.build;
    }
    if (p.hand || p.style) {
      const tr = { hand: p.hand || 'R', style: p.style || 'balanced' };
      PLAYER_TRAITS[pidClean] = tr;
      PLAYER_TRAITS[pidUnder] = tr;
    }
    if (Array.isArray(p.skillDeltas)) {
      if (String(p.position || '').toLowerCase() === 'goalie' && p.skillDeltas.length === 4) {
        GOALIE_SKILL_DELTAS[pidClean] = p.skillDeltas;
        GOALIE_SKILL_DELTAS[pidUnder] = p.skillDeltas;
      } else if (p.skillDeltas.length === 6) {
        PLAYER_SKILL_DELTAS[pidClean] = p.skillDeltas;
        PLAYER_SKILL_DELTAS[pidUnder] = p.skillDeltas;
      }
    }
  }
}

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
  // Accept a built-in team key string ('rivendell', 'moria', 'blue', 'red', ...)
  if (typeof teamSpec === 'string') {
    const k = teamSpec.toLowerCase().trim();
    if (MEHL_FRANCHISE_TEAMS[k]) {
      return normalizeTeamSpec(MEHL_FRANCHISE_TEAMS[k], fallbackKey);
    }
    const base = DEFAULT_TEAMS[k] || DEFAULT_TEAMS[fallbackKey];
    const pal = TEAM_PALETTES[base.id] || TEAM_PALETTES.blue;
    return {
      teamId: base.id,
      name: base.name,
      short: base.short || pal.short || base.id.toUpperCase(),
      division: 'lotr_colors',
      coach: '',
      logoUrl: pal.logoUrl || null,
      palette: pal,
      players: base.players.map(p => {
        const pid = (p.player_id || p.name).toLowerCase().replace(/[^a-z0-9]+/g, '');
        const isGoalie = p.role === 'G';
        const plObj = {
          player_id: pid,
          name: p.name,
          role: p.role,
          isGoalie,
          position: p.role === 'C' ? 'captain' : (p.role === 'F' ? 'forward' : (p.role === 'D' ? 'defender' : 'goalie')),
          isCaptain: Boolean(p.isCaptain),
          num: p.num || 10,
          race: p.race || 'man',
          overall: p.overall || 85,
          model: p.model || CHARACTER_MODEL_MAP[p.name.toLowerCase()] || null,
          title: p.title || `${p.role} (${p.overall || 85} OVR)`,
          build: { ...p.build },
          ratings: { ...p.ratings }
        };
        plObj.skills = resolvePlayerSkills(plObj);
        syncRatingsFromSkills(plObj);
        return plObj;
      })
    };
  }

  const teamId = String(teamSpec.team_id || teamSpec.teamId || teamSpec.id || fallbackKey).toLowerCase().trim();
  const bundledFranchise = MEHL_FRANCHISE_TEAMS[teamId] || null;
  const bundledColorTeam = DEFAULT_TEAMS[teamId] || null;

  let computedName = teamSpec.name;
  if (!computedName && teamSpec.team_name) {
    if (teamSpec.home && teamSpec.home !== 'Misty Mountains' && !String(teamSpec.team_name).startsWith(teamSpec.home)) {
      computedName = `${teamSpec.home} ${teamSpec.team_name}`;
    } else {
      computedName = teamSpec.team_name;
    }
  }
  const name = String(computedName || (bundledFranchise && bundledFranchise.name) || (bundledColorTeam && bundledColorTeam.name) || teamId.toUpperCase()).trim();

  const short = String(
    teamSpec.short ||
    teamSpec.abbreviation ||
    teamSpec.abbrev ||
    (bundledFranchise && bundledFranchise.short) ||
    (bundledColorTeam && bundledColorTeam.short) ||
    (TEAM_PALETTES[teamId] && TEAM_PALETTES[teamId].short) ||
    name.split(/\s+/).map(w => w[0]).join('').slice(0, 3) ||
    teamId.slice(0, 3)
  ).toUpperCase();

  const coach = String(teamSpec.coach || (bundledFranchise && bundledFranchise.coach) || '').trim();

  const colors = teamSpec.colors || {};
  const primaryColorSpec = colors.primary || colors.hex || teamSpec.color_1 || (bundledFranchise && bundledFranchise.color_1) || null;
  const logoUrl =
    teamSpec.logo ||
    teamSpec.logoUrl ||
    colors.logo ||
    (teamSpec.palette && teamSpec.palette.logoUrl) ||
    (bundledFranchise && bundledFranchise.logoUrl) ||
    null;

  let palette;
  if (primaryColorSpec || logoUrl || !TEAM_PALETTES[teamId]) {
    const existingPal = teamSpec.palette || TEAM_PALETTES[teamId] || {};
    const acc = MEHL_FRANCHISE_JERSEY_ACCENTS[teamId] || {};
    palette = registerTeamPalette(teamId, {
      label: name,
      short,
      primary: acc.primary || colors.primary || colors.hex || primaryColorSpec || existingPal.hex || '#2563eb',
      secondary: colors.secondary || acc.secondary || existingPal.secondaryHex || null,
      trim: colors.trim || acc.trim || existingPal.trimHex || null,
      collar: colors.collar || acc.collar || existingPal.collarHex || null,
      jerseyPattern: teamSpec.jerseyPattern || acc.pattern || existingPal.jerseyPattern || null,
      goalie: colors.goalie || existingPal.goalieHex || null,
      helmet: colors.helmet || acc.helmet || existingPal.helmet || null,
      pants: colors.pants || acc.pants || existingPal.pants || null,
      numberFill: colors.numberFill || acc.numberFill || existingPal.numberFill || null,
      numberStroke: colors.numberStroke || acc.numberStroke || existingPal.numberStroke || null,
      textHex: colors.text || colors.textHex || existingPal.textHex || null,
      logoUrl
    });
  } else {
    palette = TEAM_PALETTES[teamId];
  }

  // Support `players`/`roster` array OR MEHL's `{ captain, forward, defender, goalie }` object slots
  const slotPlayers = [teamSpec.captain, teamSpec.forward, teamSpec.defender, teamSpec.goalie].filter(Boolean);
  let rawPlayers;
  if (Array.isArray(teamSpec.players || teamSpec.roster) && (teamSpec.players || teamSpec.roster).length > 0) {
    rawPlayers = teamSpec.players || teamSpec.roster;
  } else if (slotPlayers.length > 0) {
    rawPlayers = slotPlayers;
  } else if (bundledFranchise) {
    rawPlayers = bundledFranchise.players;
  } else {
    rawPlayers = DEFAULT_TEAMS[fallbackKey].players;
  }

  const divObj = getDivisionForTeam(teamId);
  const divisionId = teamSpec.division || (bundledFranchise && bundledFranchise.division) || (divObj ? divObj.id : null);
  const showName = teamSpec.show || (bundledFranchise && bundledFranchise.show) || null;

  // Map players and ensure exact 4-player MEHL lineup slots: C, F, D, G
  const mapped = rawPlayers.slice(0, 4).map((rp, i) => {
    const norm = normalizeRole(rp.role || rp.position);
    const pName = String(rp.name || rp.player_name || rp.player_id || `Player ${i + 1}`).trim();
    const pid = String(rp.player_id || rp.id || pName).toLowerCase().replace(/[^a-z0-9_]+/g, '');
    const isGoalie = norm.role === 'G';
    const ovr = clamp(Number(rp.rating ?? rp.overall ?? (rp.ratings && rp.ratings.overall) ?? 84), 40, 99);
    const race = String(
      rp.race ||
      KNOWN_PLAYER_RACES[pid] ||
      KNOWN_PLAYER_RACES[pName.toLowerCase()] ||
      'man'
    ).toLowerCase().trim();
    const autoModel = rp.model || CHARACTER_MODEL_MAP[pid] || CHARACTER_MODEL_MAP[pName.toLowerCase()] || null;
    const knownBuild = rp.build || KNOWN_PLAYER_BUILDS[pid] || KNOWN_PLAYER_BUILDS[pName.toLowerCase()] || null;
    const build = buildForRaceAndRole(race, isGoalie, knownBuild);
    const traits = resolvePlayerTraits({ player_id: pid, name: pName, race, hand: rp.hand || rp.shoots, style: rp.style });
    const permNum = resolvePlayerNumber({ player_id: pid, name: pName, isGoalie, num: rp.num });
    const specialAbility = rp.special_ability ? String(rp.special_ability).trim() : null;
    const abilityEffect = rp.ability_effect ? String(rp.ability_effect).trim() : null;
    const abilitySuffix = specialAbility ? ` • ★ ${specialAbility}` : '';
    const plObj = {
      player_id: pid,
      name: pName,
      role: norm.role,
      isGoalie,
      position: String(rp.position || norm.posLabel.toLowerCase()),
      isCaptain: rp.isCaptain !== undefined ? Boolean(rp.isCaptain) : norm.isCaptain,
      num: permNum,
      race,
      hand: traits.hand,
      style: traits.style,
      overall: ovr,
      model: autoModel,
      special_ability: specialAbility,
      ability_effect: abilityEffect,
      skillDeltas: Array.isArray(rp.skillDeltas) ? [...rp.skillDeltas] : null,
      look: rp.look || null,
      title: rp.title || `#${permNum} ${norm.posLabel} (${ovr} OVR • ${traits.hand} • ${PLAYER_STYLE_LABELS[traits.style] || traits.style}${abilitySuffix})`,
      build,
      ratings: buildRatingsFromSpec(ovr, isGoalie, rp.ratings)
    };
    plObj.skills = rp.skills ? { ...rp.skills } : resolvePlayerSkills(plObj);
    syncRatingsFromSkills(plObj);
    return plObj;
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
        open.skills = resolvePlayerSkills(open);
        syncRatingsFromSkills(open);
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
    coach,
    division: divisionId,
    show: showName,
    logoUrl,
    palette,
    players: mapped
  };
}

export function normalizeMatchupInput(rawInput = {}) {
  const awaySpec = rawInput.away || rawInput.awayTeam || rawInput.away_team || rawInput.left || 'red';
  const homeSpec = rawInput.home || rawInput.homeTeam || rawInput.home_team || rawInput.right || 'blue';
  const away = normalizeTeamSpec(awaySpec, 'red');
  const home = normalizeTeamSpec(homeSpec, 'blue');

  const rules = rawInput.rules || {};
  const hasExplicitDuration = Boolean(rules.periodDurationSec || rawInput.periodDurationSec);
  const periodDurationSec = clamp(Number(rules.periodDurationSec || rawInput.periodDurationSec || 1200), 30, 1200);
  const defaultRate = (!hasExplicitDuration || periodDurationSec >= 900) ? 20 : 1;
  const clockRate = clamp(Number(rules.clockRate || rawInput.clockRate || defaultRate), 0.25, 30);
  const regulationPeriods = clamp(Number(rules.periods || rawInput.periods || 3), 1, 5);
  const overtimeEnabled = rules.overtime !== undefined ? Boolean(rules.overtime) : true;
  const overtimeDurationSec = clamp(Number(rules.overtimeDurationSec || periodDurationSec), 30, 1200);
  const rawCraziness = rules.craziness !== undefined
    ? rules.craziness
    : (rawInput.craziness !== undefined ? rawInput.craziness : 2);
  const craziness = resolveCrazinessLevel({ craziness: rawCraziness });

  const practice = (rawInput.practice && typeof rawInput.practice === 'object')
    ? {
        enabled: Boolean(rawInput.practice.enabled),
        inactive: {
          left: Array.isArray(rawInput.practice.inactive && rawInput.practice.inactive.left)
            ? rawInput.practice.inactive.left.map(Number).filter(Number.isFinite)
            : [],
          right: Array.isArray(rawInput.practice.inactive && rawInput.practice.inactive.right)
            ? rawInput.practice.inactive.right.map(Number).filter(Number.isFinite)
            : []
        },
        freeClock: Boolean(rawInput.practice.freeClock),
        noPenalties: Boolean(rawInput.practice.noPenalties)
      }
    : null;

  return {
    gameId: rawInput.gameId || rawInput.game_id || `mehl-${Date.now()}`,
    meta: rawInput.meta || {},
    practice,
    away,
    home,
    rules: {
      regulationPeriods,
      periodDurationSec,
      clockRate,
      overtimeEnabled,
      overtimeDurationSec,
      craziness,
      freePracticeClock: Boolean(rules.freePracticeClock || (practice && practice.enabled && practice.freeClock)),
      noPenalties: Boolean(rules.noPenalties || (practice && practice.enabled && practice.noPenalties))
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

export function recordGoalWithAssists(state, scoringSide, isPowerPlayGoal = false) {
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
    scorer =
      teamPlayers.find(p => !p.isGoalie && !p.practiceInactive && p.role === 'C') ||
      teamPlayers.find(p => !p.isGoalie && !p.practiceInactive) ||
      teamPlayers.find(p => p.role === 'C') ||
      teamPlayers[0];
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
  const ppTag = isPowerPlayGoal ? ' [PPG]' : '';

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
    isPowerPlayGoal: Boolean(isPowerPlayGoal),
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
    summaryText: `${periodCode} ${clockStr} — ${teamName}: ${scorer.name} (${assistText})${ppTag}`
  };

  if (!Array.isArray(state.goalEvents)) state.goalEvents = [];
  state.goalEvents.push(event);

  // Reset assist chain for next center-ice faceoff
  puck.assistChain = [];
  puck.assistTeam = null;

  return event;
}

// Formats a broadcast-quality plain-text game recap for `seasons/<season>/game_logs/<game_name>g.txt` & NotebookLM
export function buildMEHLGameLogText(state, result) {
  const meta = state.gameMeta || {};
  const away = result.teams.away;
  const home = result.teams.home;
  const awayCoach = (state.teamCoaches && state.teamCoaches.left) || meta.awayCoach || '';
  const homeCoach = (state.teamCoaches && state.teamCoaches.right) || meta.homeCoach || '';

  const lines = [];
  lines.push('========================================================================');
  lines.push(`MIDDLE-EARTH HOCKEY LEAGUE (MEHL) — OFFICIAL GAME LOG`);
  if (meta.season) {
    lines.push(`Season: ${meta.season}${meta.seriesBanner ? ` | ${meta.seriesBanner}` : ''}`);
  } else if (meta.seriesBanner) {
    lines.push(meta.seriesBanner);
  }
  lines.push(`Matchup: ${away.name} (Away) at ${home.name} (Home Ice)`);
  if (awayCoach || homeCoach) {
    lines.push(`Coaches: ${away.name} — ${awayCoach || 'N/A'} | ${home.name} — ${homeCoach || 'N/A'}`);
  }
  if (state.referee && state.referee.name) {
    const refRole = state.referee.type === 'wizard' ? 'Istari Wizard Official (Lightning Enforcement)' : 'League Striped Official (Penalty Box)';
    lines.push(`Referee: ${state.referee.name} — ${refRole}`);
  }
  lines.push('========================================================================');
  lines.push('');

  const fmtRoster = side =>
    result.playerStats
      .filter(p => p.side === side)
      .map(p => `  - ${p.name} (${p.position.toUpperCase()}, ${p.race}, ${p.rating} OVR)`)
      .join('\n');

  lines.push(`${away.name.toUpperCase()} STARTING LINEUP:`);
  lines.push(fmtRoster('away'));
  lines.push('');
  lines.push(`${home.name.toUpperCase()} STARTING LINEUP:`);
  lines.push(fmtRoster('home'));
  lines.push('');

  const pbp = Array.isArray(state.chronologicalLogs) && state.chronologicalLogs.length > 0
    ? state.chronologicalLogs
    : (Array.isArray(state.logs) ? [...state.logs].reverse().map(l => `[${l.timeStr}] ${l.text}`) : []);
  if (pbp.length > 0) {
    lines.push('------------------------------------------------------------------------');
    lines.push('PLAY-BY-PLAY BROADCAST FEED');
    lines.push('------------------------------------------------------------------------');
    for (const entry of pbp) {
      lines.push(entry);
    }
    lines.push('');
  }

  lines.push('------------------------------------------------------------------------');
  lines.push(`FINAL SCORE (${result.finalStatus}): ${away.name} ${away.goals} — ${home.name} ${home.goals}`);
  lines.push('------------------------------------------------------------------------');

  const pCols = away.periodBreakdown || [];
  if (pCols.length > 0) {
    lines.push(
      `Period Splits: ` +
      pCols.map((p, i) => `${p.period} (${away.name} ${p.goals} - ${home.name} ${home.periodBreakdown[i].goals})`).join(' | ')
    );
  }
  lines.push(
    `Team Totals: SOG (${away.name} ${away.shotsOnGoal}, ${home.name} ${home.shotsOnGoal}) | ` +
    `Hits (${away.name} ${away.hits}, ${home.name} ${home.hits}) | ` +
    `Takeaways (${away.name} ${away.takeaways}, ${home.name} ${home.takeaways}) | ` +
    `PIM (${away.name} ${away.pim || 0}, ${home.name} ${home.pim || 0})`
  );
  lines.push('');

  lines.push('SCORING SUMMARY:');
  if (!result.scoringSummary || result.scoringSummary.length === 0) {
    lines.push('  (No goals scored)');
  } else {
    for (const g of result.scoringSummary) {
      const aStr = g.assists.length > 0 ? `Assists: ${g.assists.map(a => a.name).join(', ')}` : 'Unassisted';
      const ppBadge = g.isPowerPlayGoal ? ' [PPG]' : '';
      const tag = g.isOTWinner ? ' [OT WINNER]' : (g.isGWG ? ' [GWG]' : '');
      lines.push(`  ${g.periodCode} ${g.clock} — ${g.teamName}: ${g.scorer.name} (${aStr}) -> ${g.scoreAfter.away}-${g.scoreAfter.home}${ppBadge}${tag}`);
    }
  }
  lines.push('');

  const fmtBoxSide = (side, teamTitle) => {
    lines.push(`${teamTitle.toUpperCase()} BOX SCORE:`);
    for (const ps of result.playerStats.filter(x => x.side === side)) {
      if (ps.role === 'G') {
        lines.push(
          `  [G] ${ps.name}: ${ps.saves} SV / ${ps.shots_against} SA, ${ps.goals_against} GA, SV% ${(ps.save_pct ?? 1).toFixed(3)}${ps.shutout ? ' (SHUTOUT)' : ''}`
        );
      } else {
        const pimSuffix = ps.pim ? `, ${ps.pim} PIM` : '';
        lines.push(
          `  [${ps.role}] ${ps.name}: ${ps.goals} G, ${ps.assists} A, ${ps.points} PTS, ${ps.shots_taken} SOG, ${ps.hits} HIT, ${ps.takeaways} TK${pimSuffix}`
        );
      }
    }
    lines.push('');
  };
  fmtBoxSide('away', away.name);
  fmtBoxSide('home', home.name);

  if (Array.isArray(result.healingEvents) && result.healingEvents.length > 0) {
    lines.push('HOUSE OF HEALING & EMERGENCY VILLAGER SUBS:');
    for (const he of result.healingEvents) {
      lines.push(
        `  • P${he.period} (${formatClockMMSS(he.clock || 0)}): ${he.victimName} shattered by ${he.hitterName}'s clean hit -> ${he.destinationName}; 30-OVR ${he.villagerName} (${he.villagerOccupation}) subbed 10:00 -> ${he.buffLabel} (150% skill)`
      );
    }
    lines.push('');
  }

  if (result.threeStars && result.threeStars.length > 0) {
    lines.push('THREE STARS OF THE GAME:');
    for (const st of result.threeStars) {
      lines.push(`  #${st.rank} Star: ${st.name} (${st.team_name}) — ${st.statLine}`);
    }
  }

  return lines.join('\n') + '\n';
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
    const ident = p.originalIdentity || p;
    const gs = ensurePlayerGameStats(p);
    const sideLabel = isLeftSide(p.team) ? 'away' : 'home';
    const oppScore = isLeftSide(p.team) ? homeGoals : awayGoals;
    const myScore = isLeftSide(p.team) ? awayGoals : homeGoals;
    const isGoalieShutout = Boolean(p.isGoalie && myScore > oppScore && oppScore === 0);
    const svPct = p.isGoalie && gs.shotsAgainst > 0
      ? Number((gs.saves / gs.shotsAgainst).toFixed(3))
      : (p.isGoalie ? 1.0 : null);
    const pid = ident.player_id || ident.name.toLowerCase().replace(/[^a-z0-9]+/g, '');
    const turnovers = gs.turnovers || 0;
    const shotsAgainst = p.isGoalie ? gs.shotsAgainst : 0;
    return {
      player_id: pid,
      sim_id: p.id,
      name: ident.name,
      player_name: ident.name,
      team_id: p.teamId,
      team_name: isLeftSide(p.team) ? awayName : homeName,
      side: sideLabel,
      position: p.position || (p.role === 'C' ? 'captain' : (p.role === 'F' ? 'forward' : (p.role === 'D' ? 'defender' : 'goalie'))),
      role: p.role,
      race: ident.race || 'man',
      rating: ident.overall || (ident.ratings && ident.ratings.overall) || 85,
      skills: ident.skills ? { ...ident.skills } : null,
      goals: gs.goals,
      assists: gs.assists,
      primary_assists: gs.primaryAssists,
      secondary_assists: gs.secondaryAssists,
      points: gs.points,
      shots_taken: gs.shots,
      hits: gs.hits,
      takeaways: gs.takeaways,
      turnovers,
      pim: gs.pim || 0,
      penalties: gs.penalties || 0,
      num_scoring_opportunities: p.isGoalie ? 0 : (gs.shots + turnovers),
      num_failed_scoring_opportunities: p.isGoalie ? 0 : turnovers,
      saves: p.isGoalie ? gs.saves : 0,
      shots_seen: shotsAgainst,
      shots_against: shotsAgainst,
      goals_against: p.isGoalie ? gs.goalsAgainst : 0,
      save_pct: svPct,
      shutout: isGoalieShutout ? 1 : 0,
      is_gwg: Boolean(gwgEvent && gwgEvent.scorer.id === p.id)
    };
  });

  // Compute Three Stars of the Game (Goalies anchored around .900 SV%: .900 good, .925+ great, < .900 mediocre/negative)
  const starCandidates = playerStats.map(ps => {
    let score = 0;
    if (ps.role === 'G') {
      const sa = ps.shots_against || 0;
      const svPct = sa > 0 ? ps.saves / sa : 0;
      const won = ps.side === winnerSide;
      const volScale = clamp(sa / 14, 0.45, 1.25);
      if (sa <= 0) {
        score = 0.5;
      } else if (svPct >= 0.925) {
        // Well above 90% (.925+ / shutout): Great to elite performance — contends strongly for 1st/2nd Star!
        score =
          6.0 +
          (svPct - 0.925) * 135 * volScale +
          (won ? 1.8 : 0.4) +
          Math.min(2.2, ps.saves * 0.10) +
          (ps.shutout && sa >= 5 ? 4.4 : 0);
      } else if (svPct >= 0.900) {
        // 90.0% to 92.4% (.900–.924): Good, solid night — earns respect without eclipsing multi-point/GWG skaters
        score =
          3.4 +
          (svPct - 0.900) * 95 * volScale +
          (won ? 1.3 : 0) +
          Math.min(1.3, ps.saves * 0.06);
      } else {
        // Below 90% (< .900): Mediocre to negative performance — sub-.900 goalies never take Stars from skaters!
        score = (svPct - 0.900) * 55 - ps.goals_against * 0.35;
      }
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
  const awayPim = playerStats.filter(ps => ps.side === 'away').reduce((s, p) => s + (p.pim || 0), 0);
  const homePim = playerStats.filter(ps => ps.side === 'home').reduce((s, p) => s + (p.pim || 0), 0);

  const finalStatus = wentToOT
    ? (otPeriods === 1 ? 'FINAL/OT' : `FINAL/${otPeriods}OT`)
    : 'FINAL';

  const result = {
    schemaVersion: '1.2',
    gameId: state.gameId || `mehl-${Date.now()}`,
    meta: state.gameMeta || {},
    completedAt: new Date().toISOString(),
    finalStatus,
    regulationPeriods: regPeriods,
    periodDurationSec: (state.gameRules && state.gameRules.periodDurationSec) || 180,
    wentToOvertime: wentToOT,
    went_overtime: wentToOT,
    overtimePeriods: otPeriods,
    score_away: awayGoals,
    score_home: homeGoals,
    winner: winnerSide,
    winnerTeamId,
    loserTeamId,
    otLossTeamId: wentToOT ? loserTeamId : null,
    isShutout,
    healingEvents: Array.isArray(state.healingHistory) ? state.healingHistory.map(h => ({ ...h })) : [],
    referee: state.referee
      ? { name: state.referee.name, type: state.referee.type, race: state.referee.race }
      : null,
    referees: Array.isArray(state.referees)
      ? state.referees.map(r => ({ name: r.name, type: r.type, race: r.race }))
      : (state.referee ? [{ name: state.referee.name, type: state.referee.type, race: state.referee.race }] : []),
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
        pim: awayPim,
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
        pim: homePim,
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

  result.log_text = buildMEHLGameLogText(state, result);
  return result;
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
      hand: tpl.hand || 'R',
      style: tpl.style || 'balanced',
      isCaptain: tpl.isCaptain,
      num: tpl.num,
      isGoalie: tpl.role === 'G',
      build: { ...tpl.build },
      r: tpl.role === 'G' ? RINK.GOALIE_R : (tpl.build.radius || RINK.SKATER_R),
      x: 100, y: 50, vx: 0, vy: 0, facing: side === 'left' ? 0 : Math.PI,
      targetX: 100, targetY: 50,
      ratings: { ...tpl.ratings },
      skills: tpl.skills ? { ...tpl.skills } : null,
      thinkTimer: 0.2, pickupCooldown: 0, checkCooldown: 0, hitCooldown: 0, hitAnimTimer: 0,
      knockdownTimer: 0, holdTimer: 0, slapWindupTimer: 0, slapWindupTotal: 0.45, slapFollowTimer: 0,
      saveType: null, saveTimer: 0, saveSide: 1,
      routeTimer: 0, routeBiasX: 0, routeBiasY: 0, driveStyle: 0.5,
      justReceivedTimer: 0, lastFromId: null, lastFromTimer: 0,
      aiTag: 'FACEOFF', aiDetail: '', debugScores: { shoot: 0, pass: 0, carry: 0, passOptions: [] }
    };
    if (!p.skills) p.skills = resolvePlayerSkills(p);
    syncRatingsFromSkills(p);
    ensurePlayerGameStats(p);
    return p;
  };

  const state = {
    sfx: null,
    gameId: config.gameId,
    gameMeta: config.meta || {},
    craziness: options.craziness !== undefined
      ? resolveCrazinessLevel({ craziness: options.craziness })
      : config.rules.craziness,
    gameRules: config.rules,
    shotModel: options.shotModel || 'physics',
    refereeForceType: options.refereeType || null,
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
    teamCoaches: { left: config.away.coach || '', right: config.home.coach || '' },
    score: { left: 0, right: 0 },
    stats: {
      sog: { left: 0, right: 0 },
      passes: { left: 0, right: 0 },
      steals: { left: 0, right: 0 },
      hits: { left: 0, right: 0 },
      pim: { left: 0, right: 0 }
    },
    currentPeriodGoals: { left: 0, right: 0 },
    currentPeriodShots: { left: 0, right: 0 },
    periodHistory: [],
    goalEvents: [],
    chronologicalLogs: [],
    players: [
      ...config.away.players.map((t, i) => makePlayer('left', config.away, t, i)),
      ...config.home.players.map((t, i) => makePlayer('right', config.home, t, i))
    ],
    puck: { x: 100, y: 50, z: 0, vx: 0, vy: 0, vz: 0, owner: null, isShot: false, isSlapshot: false, assistChain: [], assistTeam: null, trail: [] }
  };
  if (config.practice && config.practice.enabled && config.practice.inactive) {
    state.isPracticeMode = true;
    const offL = new Set(config.practice.inactive.left || []);
    const offR = new Set(config.practice.inactive.right || []);
    state.players.filter(p => p.team === 'left').forEach((p, idx) => { p.practiceInactive = offL.has(idx); });
    state.players.filter(p => p.team === 'right').forEach((p, idx) => { p.practiceInactive = offR.has(idx); });
  }
  ensureMatchReferee(state);

  const pushHeadlessLog = (text) => {
    const pCode = getShortPeriodCode(state.period, config.rules.regulationPeriods);
    state.chronologicalLogs.push(`[${pCode} ${formatClockMMSS(state.clock)}] ${text}`);
    if (state.chronologicalLogs.length > 420) {
      state.chronologicalLogs.shift();
    }
  };

  const setupFaceoff = (dot = FACEOFF_DOTS.center) => {
    state.nextFaceoffDot = dot;
    const fx = dot.x, fy = dot.y;
    state._faceoffWingSign = (dot === FACEOFF_DOTS.center && Math.random() < 0.45) ? -1 : 1;
    for (const p of state.players) {
      if (!p || p.isRingDude) continue;
      p.vx = 0; p.vy = 0;
      p.facing = isLeftSide(p.team) ? 0 : Math.PI;
      p.pickupCooldown = 0; p.checkCooldown = 0; p.hitCooldown = 0; p.hitAnimTimer = 0;
      if (!(p.knockedOutByBigBen && p.knockdownTimer > 0)) p.knockdownTimer = 0;
      p.holdTimer = 0; p.slapWindupTimer = 0; p.slapFollowTimer = 0;
    }
    applyPenaltyFaceoffOverrides(state);
    Object.assign(state.puck, {
      x: fx, y: fy, z: 0, vx: 0, vy: 0, vz: 0, owner: null,
      isShot: false, isSlapshot: false, sogCountedForShot: false, missedWideLogged: false, beatGoalieId: null, passTargetId: null, trail: []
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
    const wasPPG = releasePowerPlayPenaltyOnGoal(state, scoringSide, pushHeadlessLog);
    const ev = recordGoalWithAssists(state, scoringSide, wasPPG);
    const aText = ev.assists.length > 0 ? `Assists: ${ev.assists.map(a => a.name).join(', ')}` : 'Unassisted';
    const ppLabel = wasPPG ? ' [POWER-PLAY GOAL]' : '';
    if (state.isOvertime) {
      pushHeadlessLog(`OVERTIME WINNER! ${ev.scorer.name} (${aText}) wins it for ${state.teamNames[scoringSide]}!${ppLabel} (${state.score.left}-${state.score.right})`);
      archiveCurrentPeriod();
      state.phase = 'final';
      return;
    }
    pushHeadlessLog(`GOAL! ${ev.scorer.name} scores for ${state.teamNames[scoringSide]} (${aText})!${ppLabel} (${state.score.left}-${state.score.right})`);
    state.phase = 'goal';
    state.phaseTimer = 0.25;
  };

  const onPeriodEnd = () => {
    const reg = config.rules.regulationPeriods;
    pushHeadlessLog(`End of ${getPeriodLabel(state.period, reg)} — Score: ${state.teamNames.left} ${state.score.left}, ${state.teamNames.right} ${state.score.right}.`);
    archiveCurrentPeriod();
    if (state.period < reg) {
      state.period++;
      state.clock = config.rules.periodDurationSec;
      setupFaceoff(FACEOFF_DOTS.center);
    } else if (state.score.left === state.score.right && config.rules.overtimeEnabled && (state.period - reg) < maxOvertimePeriods) {
      state.period++;
      state.isOvertime = true;
      state.clock = config.rules.overtimeDurationSec;
      pushHeadlessLog(`Sudden-death Overtime begins at Center Ice!`);
      setupFaceoff(FACEOFF_DOTS.center);
    } else {
      state.phase = 'final';
    }
  };

  setupFaceoff(FACEOFF_DOTS.center);
  const refsNames = Array.isArray(state.referees) && state.referees.length > 0
    ? state.referees.map(r => r.name).join(' & ')
    : (state.referee ? state.referee.name : 'Officials');
  pushHeadlessLog(`Puck drops at Center Ice: ${config.away.name} at ${config.home.name}! (Refs: ${refsNames})`);

  let safetySteps = 0;
  const maxSteps = 60 * 60 * 45; // Safety ceiling
  while (state.phase !== 'final' && safetySteps < maxSteps) {
    stepSimulation(state, dt, {
      onLog: (txt, _side, isHi) => {
        if (isHi || state.chronologicalLogs.length < 380) pushHeadlessLog(txt);
      },
      onGoal,
      setupFaceoff,
      onPeriodEnd
    });
    safetySteps++;
  }

  return buildMEHLGameResult(state);
}

// ============================================================================
// Sample MEHL Season Matchups (using authentic MEHL franchises, colors & logos)
// ============================================================================
export const SAMPLE_MEHL_MATCHUPS = {
  bounders_at_arrows: {
    gameId: 'mehl-s1-r1-w1',
    meta: { season: 'MEHL Playoffs', seriesBanner: 'Western Conference R1 • Bounders @ Arrows' },
    rules: { periods: 3, periodDurationSec: 1200, clockRate: 20, overtime: true },
    away: MEHL_FRANCHISE_TEAMS.buckland,
    home: MEHL_FRANCHISE_TEAMS.rivendell
  },
  breakers_at_riders: {
    gameId: 'mehl-s1-r1-e1',
    meta: { season: 'MEHL Playoffs', seriesBanner: 'Eastern Conference R1 • Breakers @ Riders' },
    rules: { periods: 3, periodDurationSec: 1200, clockRate: 20, overtime: true },
    away: MEHL_FRANCHISE_TEAMS.ironhills,
    home: MEHL_FRANCHISE_TEAMS.rohan
  },
  miners_at_breakers: {
    gameId: 'mehl-s1-finals',
    meta: { season: 'MEHL Finals', seriesBanner: 'MEHL Cup Final • Moria Miners vs Iron Hills Breakers' },
    rules: { periods: 3, periodDurationSec: 1200, clockRate: 20, overtime: true },
    away: MEHL_FRANCHISE_TEAMS.ironhills,
    home: MEHL_FRANCHISE_TEAMS.moria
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

  // Notify parent / opener window (if embedded in MEHL Playoff Center) that sim is ready
  const notifyTarget = window.opener || (window.parent !== window ? window.parent : null);
  if (notifyTarget) {
    try {
      notifyTarget.postMessage({ type: 'MEHL_SIM_READY', version: '1.1' }, '*');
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
    if (matchupParam.startsWith('http://') || matchupParam.startsWith('https://') || matchupParam.startsWith('./') || matchupParam.startsWith('/')) {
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

export function resolveTeamAbbreviation(teamIdRaw, fallbackName = '') {
  const tid = String(teamIdRaw || '').toLowerCase().trim();
  if (tid) {
    const mehl = MEHL_FRANCHISE_TEAMS[tid];
    if (mehl && mehl.short) return String(mehl.short).toUpperCase();
    const def = DEFAULT_TEAMS[tid];
    if (def && def.short) return String(def.short).toUpperCase();
    const pal = TEAM_PALETTES[tid];
    if (pal && pal.short) return String(pal.short).toUpperCase();
  }
  const cleanName = String(fallbackName || '').trim();
  if (cleanName) {
    const words = cleanName.split(/\s+/).filter(w => w.toUpperCase() !== 'TEAM');
    if (words.length >= 2) return words.map(w => w[0]).join('').slice(0, 4).toUpperCase();
    if (words.length === 1) return words[0].slice(0, 3).toUpperCase();
  }
  return tid ? tid.slice(0, 3).toUpperCase() : 'TM';
}

/**
 * Computes the live Playoff Series scoreboard banner state (`SERIES 0-0`, `SERIES TIED 1-1`,
 * `<ABBR> LEADS 1-0`, `<ABBR> WINS 4-2`, etc.) for Play Hub Playoffs, Franchise Playoffs,
 * Multiplayer Guests, and MEHL Playoff games. Returns `null` for non-playoff games.
 */
export function resolvePlayoffSeriesHudInfo(state) {
  if (!state || state.isPracticeMode) return null;
  const meta = state.gameMeta;
  if (!meta || typeof meta !== 'object') return null;
  const ps = meta.playoffSeries && typeof meta.playoffSeries === 'object' ? meta.playoffSeries : null;
  const isPlayoff = Boolean(
    ps ||
    meta.kind === 'playoffs' ||
    meta.isPlayoff === true
  );
  if (!isPlayoff) return null;

  const leftKey = state.matchup && state.matchup.left ? state.matchup.left : '';
  const rightKey = state.matchup && state.matchup.right ? state.matchup.right : '';
  const awayAbbr = String(
    (ps && ps.awayAbbr) ||
    resolveTeamAbbreviation(leftKey, state.teamNames && state.teamNames.left)
  ).toUpperCase();
  const homeAbbr = String(
    (ps && ps.homeAbbr) ||
    resolveTeamAbbreviation(rightKey, state.teamNames && state.teamNames.right)
  ).toUpperCase();

  let awayWins = Math.max(0, Math.floor(Number(ps ? ps.awayWins : meta.playoffAwayWins) || 0));
  let homeWins = Math.max(0, Math.floor(Number(ps ? ps.homeWins : meta.playoffHomeWins) || 0));
  const winsNeeded = Math.max(1, Math.floor(Number((ps && ps.winsNeeded) || meta.winsNeeded || 4) || 4));
  const seriesLength = Math.max(1, Math.floor(Number((ps && ps.seriesLength) || (winsNeeded * 2 - 1)) || 7));
  const baseGameNum = Math.max(1, Math.floor(Number((ps && ps.seriesGame) || meta.seriesGame || meta.gameNumber || (awayWins + homeWins + 1)) || 1));

  // Once the final horn / OT winner settles this playoff game, reflect the updated series tally live!
  if (state.phase === 'final' && state.score && state.score.left !== state.score.right) {
    if (state.score.left > state.score.right) awayWins += 1;
    else homeWins += 1;
  }

  let standingText;
  let leaderSide = null;
  let leaderAbbr = null;
  let leaderColor = null;
  let clinched = false;

  if (awayWins === 0 && homeWins === 0) {
    standingText = 'SERIES 0-0';
  } else if (awayWins === homeWins) {
    standingText = `SERIES TIED ${awayWins}-${homeWins}`;
  } else {
    leaderSide = awayWins > homeWins ? 'left' : 'right';
    leaderAbbr = leaderSide === 'left' ? awayAbbr : homeAbbr;
    const hiW = Math.max(awayWins, homeWins);
    const loW = Math.min(awayWins, homeWins);
    clinched = hiW >= winsNeeded;
    standingText = clinched ? `${leaderAbbr} WINS ${hiW}-${loW}` : `${leaderAbbr} LEADS ${hiW}-${loW}`;
    const pal = TEAM_PALETTES[leaderSide === 'left' ? leftKey : rightKey];
    leaderColor = (pal && (pal.dotHex || pal.hex)) || (leaderSide === 'left' ? '#38bdf8' : '#fbbf24');
  }

  const rawRound = String((ps && ps.roundName) || meta.roundName || 'PLAYOFFS').trim().toUpperCase();
  const gameTag = seriesLength === 1 ? 'SINGLE GAME' : `GM ${baseGameNum}`;
  const contextText = `${rawRound} • ${gameTag}`;

  return {
    isPlayoff: true,
    roundName: rawRound,
    seriesGame: baseGameNum,
    seriesLength,
    winsNeeded,
    awayAbbr,
    homeAbbr,
    awayWins,
    homeWins,
    leaderSide,
    leaderAbbr,
    leaderColor,
    clinched,
    contextText,
    standingText,
    fullText: `${contextText} • ${standingText}`
  };
}

