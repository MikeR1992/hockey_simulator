// ============================================================================
// divisions_rosters.js — Multi-Division Franchise & Roster Registry (48 Expansion
//                        Teams / 192 Players across Futurama, Star Trek, Medical,
//                        and Land of Ooo) + Division Selection Helpers
// ============================================================================
// Note: Middle-earth (LOTR) remains the default enabled division (17 franchises
// defined in `mehl_bridge.js` as `MEHL_FRANCHISE_TEAMS` / `MEHL_FRANCHISE_ORDER`).

export const LOTR_FRANCHISE_IDS = Object.freeze([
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
]);

export const LOTR_COLOR_TEAM_IDS = Object.freeze([
  'blue',
  'red',
  'green',
  'yellow',
  'cyan',
  'purple',
  'black',
  'white'
]);

export const EXPANSION_FRANCHISE_TEAMS = {
  // ==========================================================================
  // DIVISION 2: FUTURAMA (12 Teams, 48 Players)
  // ==========================================================================
  planet_express: {
    team_id: 'planet_express',
    csv_team_id: 1,
    division: 'futurama',
    conference: 'Futurama',
    show: 'Futurama',
    name: 'Planet Express Pioneers',
    team_name: 'Planet Express Pioneers',
    home: 'New New York',
    short: 'PEX',
    coach: 'Hypnotoad',
    team_colors: 'Green and red',
    color_1: '#10b981',
    jersey: { primary: '#0f9d76', secondary: '#dc2626', trim: '#fef08a', pattern: 'chest_sash' },
    emblem: 'rocket',
    optional_expansion: false,
    team_notes: 'Leela carries the team, Bender plays dirty, Fry occasionally gets lucky, and Zoidberg has surprisingly effective claws.',
    players: [
      {
        player_id: 'turanga_leela', name: 'Turanga Leela', position: 'captain', rating: 92, num: 11,
        hand: 'R', style: 'sniper', skillDeltas: [+3, +2, +3, +8, +1, -17],
        special_ability: 'One-Eyed Precision', ability_effect: 'Consistently accurate shots.',
        look: { kind: 'cyclops', skin: 0xf4c7a8, hair: 0x7e22ce, ponytail: true }
      },
      {
        player_id: 'philip_j_fry', name: 'Philip J. Fry', position: 'forward', rating: 78, num: 19,
        hand: 'R', style: 'sniper', skillDeltas: [+2, -4, +3, +6, -1, -6],
        special_ability: 'Dumb Luck', ability_effect: 'Occasional enormous shooting accuracy boost.',
        look: { kind: 'human', skin: 0xf4c7a8, hair: 0xd9531e, spikyFront: true }
      },
      {
        player_id: 'bender', name: 'Bender', position: 'defender', rating: 90, num: 22,
        hand: 'R', style: 'grinder', skillDeltas: [-2, +7, +4, -3, -13, +7],
        special_ability: 'Bite My Shiny Metal Ass', ability_effect: 'Increased checking power.',
        look: { kind: 'robot', metal: 0x94a3b8, visor: 0xfef08a, antenna: true }
      },
      {
        player_id: 'dr_zoidberg', name: 'Dr. Zoidberg', position: 'goalie', rating: 81, num: 33,
        hand: 'L', style: 'elusive', skillDeltas: [+7, -6, -5, +4],
        special_ability: 'Why Not Zoidberg?', ability_effect: 'Unpredictable but spectacular saves.',
        look: { kind: 'zoidberg', skin: 0xef4444 }
      }
    ]
  },

  omicronians: {
    team_id: 'omicronians',
    csv_team_id: 2,
    division: 'futurama',
    conference: 'Futurama',
    show: 'Futurama',
    name: 'Omicronian Obliterators',
    team_name: 'Omicronian Obliterators',
    home: 'Omicron Persei 8',
    short: 'OMI',
    coach: 'Drrr',
    team_colors: 'Purple and black',
    color_1: '#6b21a8',
    jersey: { primary: '#581c87', secondary: '#0f172a', trim: '#a3e635', pattern: 'armor_trim' },
    emblem: 'alien',
    optional_expansion: false,
    team_notes: 'Physically imposing alien team; Morbo joins as a guest player and despises humans.',
    players: [
      {
        player_id: 'lrrr', name: 'Lrrr', position: 'captain', rating: 94, num: 8,
        hand: 'R', style: 'aggressive', skillDeltas: [-3, +5, +5, +0, -12, +5],
        build: { heightFt: 6.95, widthScale: 1.34, reachScale: 1.12, mass: 1.44, radius: 3.70 },
        look: { kind: 'alien_horned', skin: 0x65a30d, cape: 0x7e22ce }
      },
      {
        player_id: 'jrrr', name: 'Jrrr', position: 'forward', rating: 83, num: 18,
        hand: 'R', style: 'elusive', skillDeltas: [+6, -6, -2, +3, +5, -6],
        build: { heightFt: 4.65, widthScale: 0.90, reachScale: 0.86, mass: 0.86, radius: 2.95 },
        look: { kind: 'alien_horned', skin: 0x84cc16 }
      },
      {
        player_id: 'ndnd', name: 'Ndnd', position: 'defender', rating: 91, num: 88,
        hand: 'R', style: 'grinder', skillDeltas: [-1, +6, +3, +1, -15, +6],
        build: { heightFt: 6.72, widthScale: 1.24, reachScale: 1.08, mass: 1.34, radius: 3.60 },
        look: { kind: 'alien_horned', skin: 0x65a30d, crown: 0xfacc15 }
      },
      {
        player_id: 'morbo', name: 'Morbo', position: 'goalie', rating: 88, num: 38,
        hand: 'L', style: 'aggressive', skillDeltas: [+1, +4, +2, -7],
        build: { heightFt: 6.50, widthScale: 1.26, reachScale: 1.06, mass: 1.30, radius: 3.55 },
        look: { kind: 'morbo', skin: 0x4ade80 }
      }
    ]
  },

  star_command: {
    team_id: 'star_command',
    csv_team_id: 3,
    division: 'futurama',
    conference: 'Futurama',
    show: 'Futurama',
    name: 'Earthican Star Command',
    team_name: 'Earthican Star Command',
    home: 'DOOP Headquarters',
    short: 'DOOP',
    coach: 'Glab',
    team_colors: 'Gold and white',
    color_1: '#eab308',
    jersey: { primary: '#d97706', secondary: '#f8fafc', trim: '#dc2626', pattern: 'royal_yoke' },
    emblem: 'starfleet',
    optional_expansion: false,
    team_notes: 'Zapp believes he is the greatest captain despite being statistically one of the worst.',
    players: [
      {
        player_id: 'zapp_brannigan', name: 'Zapp Brannigan', position: 'captain', rating: 71, num: 25,
        hand: 'R', style: 'aggressive', skillDeltas: [-4, +3, +6, -5, -4, +4],
        special_ability: 'Strategic Genius', ability_effect: "Occasionally reduces his own team's effectiveness.",
        look: { kind: 'human', skin: 0xf2c29b, hair: 0xfacc15 }
      },
      {
        player_id: 'richard_nixon', name: 'Richard Nixon', position: 'forward', rating: 77, num: 37,
        hand: 'R', style: 'grinder', skillDeltas: [-3, +4, +3, +1, -9, +4],
        look: { kind: 'jar_head', skin: 0xe8b496, hair: 0x1e293b }
      },
      {
        player_id: 'url_bot', name: 'URL', position: 'defender', rating: 87, num: 42,
        hand: 'R', style: 'grinder', skillDeltas: [-1, +7, +3, -2, -14, +7],
        look: { kind: 'robot', metal: 0x64748b, visor: 0x38bdf8, siren: true }
      },
      {
        player_id: 'smitty_cop', name: 'Smitty', position: 'goalie', rating: 79, num: 31,
        hand: 'L', style: 'balanced', skillDeltas: [+1, +2, +1, -4],
        look: { kind: 'human', skin: 0xf2c6a6, hair: 0x593315 }
      }
    ]
  },

  mars_vegas: {
    team_id: 'mars_vegas',
    csv_team_id: 4,
    division: 'futurama',
    conference: 'Futurama',
    show: 'Futurama',
    name: 'Mars Vegas High Rollers',
    team_name: 'Mars Vegas High Rollers',
    home: 'Mars',
    short: 'MAR',
    coach: 'Blind Joe',
    team_colors: 'Gold and maroon',
    color_1: '#7f1d1d',
    jersey: { primary: '#7f1d1d', secondary: '#eab308', trim: '#fef3c7', pattern: 'heritage_triple' },
    emblem: 'planet',
    optional_expansion: false,
    team_notes: "Wealthy franchise; Kif's flexible, boneless physiology makes him an excellent goalie.",
    players: [
      {
        player_id: 'leo_wong', name: 'Leo Wong', position: 'captain', rating: 80, num: 77,
        hand: 'R', style: 'playmaker', skillDeltas: [-3, +0, +2, +3, +4, -6],
        look: { kind: 'human', skin: 0xebc098, hair: 0x94a3b8, hat: 0xf8fafc }
      },
      {
        player_id: 'amy_wong', name: 'Amy Wong', position: 'forward', rating: 85, num: 9,
        hand: 'L', style: 'elusive', skillDeltas: [+6, -6, +0, +4, +5, -9],
        look: { kind: 'human', skin: 0xebc098, hair: 0x111827 }
      },
      {
        player_id: 'inez_wong', name: 'Inez Wong', position: 'defender', rating: 79, num: 28,
        hand: 'R', style: 'balanced', skillDeltas: [-2, +2, +1, +1, +0, -2],
        look: { kind: 'human', skin: 0xebc098, hair: 0x1f2937 }
      },
      {
        player_id: 'kif_kroker', name: 'Kif Kroker', position: 'goalie', rating: 88, num: 30,
        hand: 'L', style: 'elusive', skillDeltas: [+6, +1, -4, -3],
        build: { heightFt: 5.55, widthScale: 0.78, reachScale: 1.06, mass: 0.76, radius: 3.55 },
        look: { kind: 'alien_smooth', skin: 0x86efac }
      }
    ]
  },

  nny_kneecappers: {
    team_id: 'nny_kneecappers',
    csv_team_id: 5,
    division: 'futurama',
    conference: 'Futurama',
    show: 'Futurama',
    name: 'New New York Kneecappers',
    team_name: 'New New York Kneecappers',
    home: 'Robot Mafia',
    short: 'NNY',
    coach: 'Fanny',
    team_colors: 'Black and burgundy',
    color_1: '#18181b',
    jersey: { primary: '#18181b', secondary: '#881337', trim: '#fbbf24', pattern: 'armor_trim' },
    emblem: 'robot',
    optional_expansion: false,
    team_notes: 'Aggressive and indifferent to the rulebook; Roberto joins as a volatile free agent.',
    players: [
      {
        player_id: 'donbot', name: 'Donbot', position: 'captain', rating: 88, num: 10,
        hand: 'R', style: 'aggressive', skillDeltas: [-4, +6, +5, +1, -12, +4],
        build: { heightFt: 6.45, widthScale: 1.24, reachScale: 1.04, mass: 1.32, radius: 3.55 },
        look: { kind: 'robot', metal: 0x78716c, visor: 0xfbbf24, crown: 0xd97706 }
      },
      {
        player_id: 'roberto', name: 'Roberto', position: 'forward', rating: 86, num: 56,
        hand: 'L', style: 'aggressive', skillDeltas: [+6, +1, +4, -3, -12, +4],
        look: { kind: 'robot', metal: 0xb45309, visor: 0xfef08a }
      },
      {
        player_id: 'clamps', name: 'Clamps', position: 'defender', rating: 93, num: 44,
        hand: 'R', style: 'grinder', skillDeltas: [+0, +6, +3, -4, -11, +6],
        special_ability: 'The Clamps', ability_effect: 'Powerful body checks.',
        look: { kind: 'robot', metal: 0xa16207, visor: 0xfde047 }
      },
      {
        player_id: 'joey_mousepad', name: 'Joey Mousepad', position: 'goalie', rating: 82, num: 35,
        hand: 'R', style: 'grinder', skillDeltas: [-3, +4, +4, -5],
        build: { heightFt: 6.35, widthScale: 1.30, reachScale: 1.04, mass: 1.35, radius: 3.55 },
        look: { kind: 'robot', metal: 0x64748b, visor: 0xfef08a }
      }
    ]
  },

  momcorp: {
    team_id: 'momcorp',
    csv_team_id: 6,
    division: 'futurama',
    conference: 'Futurama',
    show: 'Futurama',
    name: 'MomCorp Magnates',
    team_name: 'MomCorp Magnates',
    home: 'MomCorp Headquarters',
    short: 'MOM',
    coach: 'Hubert',
    team_colors: 'Pink and black',
    color_1: '#ec4899',
    jersey: { primary: '#db2777', secondary: '#111827', trim: '#fbcfe8', pattern: 'royal_yoke' },
    emblem: 'crown',
    optional_expansion: false,
    team_notes: "Mom's strategic brilliance is undermined by her sons' incompetence.",
    players: [
      {
        player_id: 'mom_corp', name: 'Mom', position: 'captain', rating: 92, num: 1,
        hand: 'R', style: 'playmaker', skillDeltas: [+1, -4, +3, +6, +6, -12],
        look: { kind: 'human', skin: 0xf1c7ad, hair: 0xe2e8f0, heartHair: true }
      },
      {
        player_id: 'walt_momcorp', name: 'Walt', position: 'forward', rating: 81, num: 12,
        hand: 'R', style: 'balanced', skillDeltas: [+1, +0, +1, +2, +1, -5],
        look: { kind: 'human', skin: 0xf1c7ad, hair: 0x1e293b }
      },
      {
        player_id: 'larry_momcorp', name: 'Larry', position: 'defender', rating: 77, num: 14,
        hand: 'R', style: 'balanced', skillDeltas: [-1, +1, +0, -1, +0, +1],
        look: { kind: 'human', skin: 0xf1c7ad, hair: 0x78350f }
      },
      {
        player_id: 'igner_momcorp', name: 'Igner', position: 'goalie', rating: 70, num: 30,
        hand: 'L', style: 'balanced', skillDeltas: [-2, -2, +2, +2],
        look: { kind: 'human', skin: 0xf1c7ad, hair: 0x92400e }
      }
    ]
  },

  farnsworth_anomalies: {
    team_id: 'farnsworth_anomalies',
    csv_team_id: 7,
    division: 'futurama',
    conference: 'Futurama',
    show: 'Futurama',
    name: 'Farnsworth Anomalies',
    team_name: 'Farnsworth Anomalies',
    home: 'Farnsworth Laboratory',
    short: 'LAB',
    coach: 'Pazuzu',
    team_colors: 'White and lime green',
    color_1: '#f8fafc',
    jersey: { primary: '#f1f5f9', secondary: '#65a30d', trim: '#0f172a', pattern: 'chest_sash' },
    emblem: 'atom',
    optional_expansion: false,
    team_notes: 'Intellectually brilliant but physically unimpressive, saved by Nibbler.',
    players: [
      {
        player_id: 'professor_farnsworth', name: 'Professor Farnsworth', position: 'captain', rating: 79, num: 160,
        hand: 'R', style: 'playmaker', skillDeltas: [-6, -9, +2, +8, +12, -7],
        special_ability: 'Good News, Everyone!', ability_effect: 'Random temporary team boost.',
        look: { kind: 'glasses_bald', skin: 0xead0bc, glasses: 0xbae6fd }
      },
      {
        player_id: 'cubert_farnsworth', name: 'Cubert Farnsworth', position: 'forward', rating: 74, num: 13,
        hand: 'R', style: 'elusive', skillDeltas: [+5, -8, -3, +4, +8, -6],
        build: { heightFt: 4.45, widthScale: 0.88, reachScale: 0.82, mass: 0.80, radius: 2.85 },
        look: { kind: 'human', skin: 0xf4c7a8, hair: 0xea580c }
      },
      {
        player_id: 'dr_wernstrom', name: 'Dr. Wernstrom', position: 'defender', rating: 82, num: 99,
        hand: 'L', style: 'playmaker', skillDeltas: [-2, +1, +2, +3, +3, -7],
        look: { kind: 'human', skin: 0xead0bc, hair: 0xd1d5db }
      },
      {
        player_id: 'nibbler', name: 'Nibbler', position: 'goalie', rating: 95, num: 3,
        hand: 'L', style: 'elusive', skillDeltas: [+4, +2, -3, -3],
        special_ability: 'Ancient Intelligence', ability_effect: 'Extraordinary reaction speed.',
        build: { heightFt: 3.90, widthScale: 0.82, reachScale: 0.88, mass: 1.35, radius: 3.55 },
        look: { kind: 'nibbler', skin: 0x18181b }
      }
    ]
  },

  robot_hell: {
    team_id: 'robot_hell',
    csv_team_id: 8,
    division: 'futurama',
    conference: 'Futurama',
    show: 'Futurama',
    name: 'Robot Hell Inferno',
    team_name: 'Robot Hell Inferno',
    home: 'Robot Hell',
    short: 'RHI',
    coach: 'Preacherbot',
    team_colors: 'Red and black',
    color_1: '#dc2626',
    jersey: { primary: '#b91c1c', secondary: '#090b0f', trim: '#f59e0b', pattern: 'chevron_band' },
    emblem: 'flame',
    optional_expansion: false,
    team_notes: 'Supernatural and holiday-themed misfits; championship favorites.',
    players: [
      {
        player_id: 'robot_devil', name: 'Robot Devil', position: 'captain', rating: 96, num: 66,
        hand: 'L', style: 'sniper', skillDeltas: [+2, -1, +1, +3, +3, -8],
        special_ability: 'Deal with the Devil', ability_effect: 'Enhanced performance when losing.',
        look: { kind: 'robot_horns', metal: 0xdc2626, visor: 0xfef08a }
      },
      {
        player_id: 'chanukah_zombie', name: 'Chanukah Zombie', position: 'forward', rating: 88, num: 8,
        hand: 'L', style: 'elusive', skillDeltas: [+4, +1, +2, +3, +1, -11],
        look: { kind: 'zombie', skin: 0x65a30d, hair: 0x334155 }
      },
      {
        player_id: 'kwanzaa_bot', name: 'Kwanzaa-bot', position: 'defender', rating: 85, num: 7,
        hand: 'R', style: 'grinder', skillDeltas: [-1, +5, +3, -1, -11, +5],
        look: { kind: 'robot', metal: 0xb45309, visor: 0xfef08a }
      },
      {
        player_id: 'robot_santa', name: 'Robot Santa', position: 'goalie', rating: 94, num: 25,
        hand: 'R', style: 'aggressive', skillDeltas: [+3, +2, -2, -3],
        special_ability: 'Everyone Is Naughty', ability_effect: 'Extreme aggression.',
        build: { heightFt: 6.55, widthScale: 1.34, reachScale: 1.06, mass: 1.42, radius: 3.55 },
        look: { kind: 'robot_santa', metal: 0x94a3b8 }
      }
    ]
  },

  sewer_mutants: {
    team_id: 'sewer_mutants',
    csv_team_id: 9,
    division: 'futurama',
    conference: 'Futurama',
    show: 'Futurama',
    name: 'Sewer City Mutants',
    team_name: 'Sewer City Mutants',
    home: 'New New York Underground',
    short: 'MUT',
    coach: 'Dwayne',
    team_colors: 'Olive and brown',
    color_1: '#4d7c0f',
    jersey: { primary: '#4d7c0f', secondary: '#451a03', trim: '#bef264', pattern: 'heritage_triple' },
    emblem: 'alien',
    optional_expansion: false,
    team_notes: 'Unconventional anatomy provides surprising advantages.',
    players: [
      {
        player_id: 'turanga_morris', name: 'Turanga Morris', position: 'captain', rating: 82, num: 15,
        hand: 'R', style: 'grinder', skillDeltas: [-1, +4, +2, +1, -10, +4],
        look: { kind: 'cyclops', skin: 0xf2c6a6, hair: 0x7e22ce }
      },
      {
        player_id: 'vyolet', name: 'Vyolet', position: 'forward', rating: 84, num: 21,
        hand: 'L', style: 'elusive', skillDeltas: [+3, -2, +1, +3, +3, -8],
        look: { kind: 'alien_smooth', skin: 0x93c5fd, hair: 0x4c1d95 }
      },
      {
        player_id: 'raoul_mutant', name: 'Raoul', position: 'defender', rating: 88, num: 33,
        hand: 'R', style: 'playmaker', skillDeltas: [-1, +4, +1, +1, +3, -8],
        build: { heightFt: 6.20, widthScale: 1.06, reachScale: 1.10, mass: 1.10, radius: 3.42 },
        look: { kind: 'human', skin: 0xd6b89c, hair: 0x475569 }
      },
      {
        player_id: 'turanga_munda', name: 'Turanga Munda', position: 'goalie', rating: 86, num: 36,
        hand: 'L', style: 'balanced', skillDeltas: [+3, +2, +1, -6],
        build: { heightFt: 5.95, widthScale: 0.96, reachScale: 1.08, mass: 0.98, radius: 3.55 },
        look: { kind: 'cyclops', skin: 0xf2c6a6, hair: 0x9333ea }
      }
    ]
  },

  barbados_bureaucrats: {
    team_id: 'barbados_bureaucrats',
    csv_team_id: 10,
    division: 'futurama',
    conference: 'Futurama',
    show: 'Futurama',
    name: 'Barbados Bureaucrats',
    team_name: 'Barbados Bureaucrats',
    home: 'Central Bureaucracy',
    short: 'BUR',
    coach: 'Number 1.0',
    team_colors: 'Yellow and green',
    color_1: '#eab308',
    jersey: { primary: '#eab308', secondary: '#15803d', trim: '#111827', pattern: 'classic_twin' },
    emblem: 'shield_star',
    optional_expansion: false,
    team_notes: 'Elite limbo athletes Hermes and Barbados Slim have a locker-room rivalry.',
    players: [
      {
        player_id: 'hermes_conrad', name: 'Hermes Conrad', position: 'captain', rating: 86, num: 36,
        hand: 'R', style: 'elusive', skillDeltas: [+6, -2, -2, +3, +7, -12],
        special_ability: 'Limbo Master', ability_effect: 'Exceptional ability to evade checks.',
        look: { kind: 'human', skin: 0x7c4a27, hair: 0x111827 }
      },
      {
        player_id: 'barbados_slim', name: 'Barbados Slim', position: 'forward', rating: 93, num: 1,
        hand: 'R', style: 'sniper', skillDeltas: [+5, +3, +3, +4, +2, -17],
        build: { heightFt: 6.38, widthScale: 1.06, reachScale: 1.05, mass: 1.10, radius: 3.40 },
        look: { kind: 'human', skin: 0x6b3e20, hair: 0x111827 }
      },
      {
        player_id: 'labarbara_conrad', name: 'LaBarbara Conrad', position: 'defender', rating: 82, num: 24,
        hand: 'R', style: 'balanced', skillDeltas: [+2, +2, +0, +0, +0, -4],
        look: { kind: 'human', skin: 0x7c4a27, hair: 0x18181b }
      },
      {
        player_id: 'dwight_conrad', name: 'Dwight Conrad', position: 'goalie', rating: 74, num: 34,
        hand: 'R', style: 'elusive', skillDeltas: [+4, -2, -3, +1],
        build: { heightFt: 4.80, widthScale: 0.86, reachScale: 0.86, mass: 0.82, radius: 3.55 },
        look: { kind: 'human', skin: 0x7c4a27, hair: 0x111827 }
      }
    ]
  },

  hollywood_holobots: {
    team_id: 'hollywood_holobots',
    csv_team_id: 11,
    division: 'futurama',
    conference: 'Futurama',
    show: 'Futurama',
    name: 'Hollywood Holobots',
    team_name: 'Hollywood Holobots',
    home: 'New New York Entertainment District',
    short: 'HOL',
    coach: 'Boxy',
    team_colors: 'Silver and purple',
    color_1: '#cbd5e1',
    jersey: { primary: '#cbd5e1', secondary: '#7e22ce', trim: '#f59e0b', pattern: 'royal_yoke' },
    emblem: 'robot',
    optional_expansion: false,
    team_notes: 'Calculon celebrates every goal dramatically; Hedonismbot barely moves.',
    players: [
      {
        player_id: 'calculon', name: 'Calculon', position: 'captain', rating: 88, num: 10,
        hand: 'R', style: 'sniper', skillDeltas: [+1, +2, +4, +4, +2, -13],
        special_ability: 'Dramatic Performance', ability_effect: 'Exaggerated reactions to penalties.',
        look: { kind: 'robot', metal: 0xd97706, visor: 0xfef08a, antenna: true }
      },
      {
        player_id: 'flexo', name: 'Flexo', position: 'forward', rating: 87, num: 23,
        hand: 'L', style: 'balanced', skillDeltas: [+1, +4, +3, +0, -11, +3],
        look: { kind: 'robot', metal: 0x94a3b8, visor: 0xfef08a, antenna: true, goatee: true }
      },
      {
        player_id: 'hedonismbot', name: 'Hedonismbot', position: 'defender', rating: 72, num: 69,
        hand: 'R', style: 'playmaker', skillDeltas: [-12, +8, -1, +2, +3, +0],
        build: { heightFt: 5.85, widthScale: 1.42, reachScale: 0.96, mass: 1.48, radius: 3.65 },
        look: { kind: 'robot', metal: 0xf59e0b, visor: 0xfef3c7, crown: 0x16a34a }
      },
      {
        player_id: 'elzar', name: 'Elzar', position: 'goalie', rating: 85, num: 40,
        hand: 'L', style: 'elusive', skillDeltas: [+5, +1, +2, -8],
        build: { heightFt: 6.15, widthScale: 1.04, reachScale: 1.12, mass: 1.06, radius: 3.55 },
        look: { kind: 'alien_smooth', skin: 0xa855f7 }
      }
    ]
  },

  luna_miners: {
    team_id: 'luna_miners',
    csv_team_id: 12,
    division: 'futurama',
    conference: 'Futurama',
    show: 'Futurama',
    name: 'Luna Lunar Miners',
    team_name: 'Luna Lunar Miners',
    home: 'The Moon',
    short: 'LUN',
    coach: 'Lunar Farmer',
    team_colors: 'Navy and silver',
    color_1: '#1e3a8a',
    jersey: { primary: '#1e3a8a', secondary: '#cbd5e1', trim: '#38bdf8', pattern: 'heritage_triple' },
    emblem: 'moon',
    optional_expansion: false,
    team_notes: 'Blue-collar misfits; Crushinator is a formidable defender and Scruffy is unfazed by everything.',
    players: [
      {
        player_id: 'scruffy', name: 'Scruffy', position: 'captain', rating: 84, num: 4,
        hand: 'R', style: 'balanced', skillDeltas: [-2, +3, +2, +2, +1, -6],
        special_ability: "Scruffy Doesn't Care", ability_effect: 'Immune to morale penalties.',
        look: { kind: 'human', skin: 0xe7bc9b, hair: 0x94a3b8, mustache: true }
      },
      {
        player_id: 'tinny_tim', name: 'Tinny Tim', position: 'forward', rating: 66, num: 5,
        hand: 'R', style: 'elusive', skillDeltas: [+4, -14, -4, +6, +12, -4],
        special_ability: 'Oh, Dear', ability_effect: 'Extremely vulnerable to body checks.',
        build: { heightFt: 4.15, widthScale: 0.72, reachScale: 0.78, mass: 0.66, radius: 2.75 },
        look: { kind: 'robot', metal: 0x9ca3af, visor: 0xfef08a }
      },
      {
        player_id: 'the_crushinator', name: 'The Crushinator', position: 'defender', rating: 95, num: 95,
        hand: 'R', style: 'grinder', skillDeltas: [-4, +4, +4, -2, -6, +4],
        build: { heightFt: 6.95, widthScale: 1.48, reachScale: 1.08, mass: 1.58, radius: 3.80 },
        look: { kind: 'robot', metal: 0xf472b6, visor: 0xfef08a }
      },
      {
        player_id: 'hattie_mcdoogal', name: 'Hattie McDoogal', position: 'goalie', rating: 76, num: 32,
        hand: 'R', style: 'balanced', skillDeltas: [-2, +3, +2, -3],
        look: { kind: 'human', skin: 0xead0bc, hair: 0xd1d5db }
      }
    ]
  },

  // ==========================================================================
  // DIVISION 3: STAR TREK (18 Teams, 72 Players)
  // ==========================================================================
  constitution_trailblazers: {
    team_id: 'constitution_trailblazers',
    csv_team_id: 13,
    division: 'star_trek',
    conference: 'Star Trek',
    show: 'The Original Series',
    name: 'Constitution Trailblazers',
    team_name: 'Constitution Trailblazers',
    home: 'USS Enterprise (Constitution class)',
    short: 'TOS',
    coach: 'Leonard McCoy',
    team_colors: 'Gold and royal blue',
    color_1: '#eab308',
    jersey: { primary: '#d97706', secondary: '#1d4ed8', trim: '#0f172a', pattern: 'royal_yoke' },
    emblem: 'starfleet',
    optional_expansion: false,
    team_notes: 'Kirk is aggressive and reckless, Spock calculates defensive strategy, and Scotty makes impossible saves.',
    players: [
      {
        player_id: 'james_t_kirk', name: 'James T. Kirk', position: 'captain', rating: 90, num: 17,
        hand: 'R', style: 'aggressive', skillDeltas: [+2, +3, +4, +3, -15, +3],
        special_ability: 'Kobayashi Maru', ability_effect: 'Improved performance in seemingly hopeless situations.',
        look: { kind: 'human', skin: 0xf2c6a6, hair: 0x854d0e }
      },
      {
        player_id: 'hikaru_sulu', name: 'Hikaru Sulu', position: 'forward', rating: 84, num: 9,
        hand: 'L', style: 'elusive', skillDeltas: [+6, -4, +0, +4, +5, -11],
        look: { kind: 'human', skin: 0xebc098, hair: 0x111827 }
      },
      {
        player_id: 'spock', name: 'Spock', position: 'defender', rating: 92, num: 2,
        hand: 'L', style: 'playmaker', skillDeltas: [+0, +3, +1, +4, +5, -13],
        look: { kind: 'vulcan', skin: 0xecd2b0, hair: 0x0f172a }
      },
      {
        player_id: 'montgomery_scott', name: 'Montgomery Scott', position: 'goalie', rating: 81, num: 39,
        hand: 'R', style: 'grinder', skillDeltas: [+2, +3, +2, -7],
        look: { kind: 'human', skin: 0xf2c6a6, hair: 0x334155, mustache: true }
      }
    ]
  },

  enterprise_sovereigns: {
    team_id: 'enterprise_sovereigns',
    csv_team_id: 14,
    division: 'star_trek',
    conference: 'Star Trek',
    show: 'The Next Generation',
    name: 'Enterprise Sovereigns',
    team_name: 'Enterprise Sovereigns',
    home: 'USS Enterprise',
    short: 'TNG',
    coach: 'Geordi La Forge',
    team_colors: 'Burgundy and black',
    color_1: '#9f1239',
    jersey: { primary: '#9f1239', secondary: '#0f172a', trim: '#fbbf24', pattern: 'royal_yoke' },
    emblem: 'starfleet',
    optional_expansion: false,
    team_notes: "Data's reactions and Worf's strength make scoring extremely difficult.",
    players: [
      {
        player_id: 'jean_luc_picard', name: 'Jean-Luc Picard', position: 'captain', rating: 88, num: 59,
        hand: 'R', style: 'playmaker', skillDeltas: [+0, -2, +1, +5, +7, -11],
        special_ability: 'Make It So', ability_effect: 'Improved team coordination.',
        look: { kind: 'bald', skin: 0xf2c6a6, hair: 0xcbd5e1 }
      },
      {
        player_id: 'william_riker', name: 'William Riker', position: 'forward', rating: 86, num: 1,
        hand: 'R', style: 'balanced', skillDeltas: [+1, +3, +3, +2, -11, +2],
        build: { heightFt: 6.32, widthScale: 1.04, reachScale: 1.03, mass: 1.08, radius: 3.40 },
        look: { kind: 'human', skin: 0xf2c6a6, hair: 0x29180b, beard: true }
      },
      {
        player_id: 'worf', name: 'Worf', position: 'defender', rating: 93, num: 40,
        hand: 'R', style: 'grinder', skillDeltas: [-1, +6, +4, -3, -12, +6],
        special_ability: 'Klingon Rage', ability_effect: 'Powerful body checks.',
        build: { heightFt: 6.38, widthScale: 1.18, reachScale: 1.05, mass: 1.26, radius: 3.55 },
        look: { kind: 'klingon', skin: 0x7c4a2b, hair: 0x111827 }
      },
      {
        player_id: 'data_android', name: 'Data', position: 'goalie', rating: 94, num: 30,
        hand: 'R', style: 'balanced', skillDeltas: [+5, +2, +1, -8],
        special_ability: 'Positronic Processing', ability_effect: 'Exceptional reaction time.',
        look: { kind: 'android', skin: 0xe6d9a2, hair: 0x111827 }
      }
    ]
  },

  bajoran_guardians: {
    team_id: 'bajoran_guardians',
    csv_team_id: 15,
    division: 'star_trek',
    conference: 'Star Trek',
    show: 'Deep Space Nine',
    name: 'Bajoran Wormhole Guardians',
    team_name: 'Bajoran Wormhole Guardians',
    home: 'Deep Space Nine',
    short: 'DS9',
    coach: "Miles O'Brien",
    team_colors: 'Burgundy and bronze',
    color_1: '#881337',
    jersey: { primary: '#881337', secondary: '#b45309', trim: '#cbd5e1', pattern: 'heritage_triple' },
    emblem: 'planet',
    optional_expansion: false,
    team_notes: 'Sisko loves competitive sports; Odo can reshape himself to cover the net.',
    players: [
      {
        player_id: 'benjamin_sisko', name: 'Benjamin Sisko', position: 'captain', rating: 91, num: 9,
        hand: 'R', style: 'aggressive', skillDeltas: [+1, +3, +4, +3, -13, +2],
        special_ability: 'The Emissary', ability_effect: 'Increased playoff performance.',
        look: { kind: 'bald', skin: 0x5c361e, hair: 0x111827, beard: true }
      },
      {
        player_id: 'kira_nerys', name: 'Kira Nerys', position: 'forward', rating: 87, num: 19,
        hand: 'R', style: 'aggressive', skillDeltas: [+4, +0, +3, +3, -12, +2],
        look: { kind: 'human', skin: 0xf2c6a6, hair: 0xb45309 }
      },
      {
        player_id: 'jadzia_dax', name: 'Jadzia Dax', position: 'defender', rating: 85, num: 7,
        hand: 'L', style: 'playmaker', skillDeltas: [+2, -2, +0, +3, +6, -9],
        look: { kind: 'human', skin: 0xf5d0b5, hair: 0x29180b }
      },
      {
        player_id: 'odo_ds9', name: 'Odo', position: 'goalie', rating: 94, num: 1,
        hand: 'R', style: 'elusive', skillDeltas: [+3, +4, +1, -8],
        special_ability: 'Shapeshifter', ability_effect: 'Increased net coverage.',
        build: { heightFt: 6.20, widthScale: 1.06, reachScale: 1.12, mass: 1.08, radius: 3.55 },
        look: { kind: 'changeling', skin: 0xe6c39c, hair: 0xb45309 }
      }
    ]
  },

  delta_wanderers: {
    team_id: 'delta_wanderers',
    csv_team_id: 16,
    division: 'star_trek',
    conference: 'Star Trek',
    show: 'Voyager',
    name: 'Delta Quadrant Wanderers',
    team_name: 'Delta Quadrant Wanderers',
    home: 'USS Voyager',
    short: 'VOY',
    coach: 'Chakotay',
    team_colors: 'Navy and silver',
    color_1: '#1e3a8a',
    jersey: { primary: '#172554', secondary: '#cbd5e1', trim: '#ef4444', pattern: 'royal_yoke' },
    emblem: 'starfleet',
    optional_expansion: false,
    team_notes: 'Resilient team; Janeway refuses to concede defeat.',
    players: [
      {
        player_id: 'kathryn_janeway', name: 'Kathryn Janeway', position: 'captain', rating: 89, num: 74,
        hand: 'R', style: 'balanced', skillDeltas: [+3, +1, +2, +3, +3, -12],
        special_ability: 'Coffee, Black', ability_effect: 'Increased stamina.',
        look: { kind: 'human', skin: 0xf2c6a6, hair: 0x7c2d12 }
      },
      {
        player_id: 'tom_paris', name: 'Tom Paris', position: 'forward', rating: 88, num: 12,
        hand: 'L', style: 'elusive', skillDeltas: [+6, -3, +2, +3, +4, -12],
        look: { kind: 'human', skin: 0xf2c6a6, hair: 0xeab308 }
      },
      {
        player_id: 'tuvok', name: 'Tuvok', position: 'defender', rating: 90, num: 16,
        hand: 'R', style: 'playmaker', skillDeltas: [-1, +3, +1, +3, +4, -10],
        look: { kind: 'vulcan', skin: 0x5c361e, hair: 0x0f172a }
      },
      {
        player_id: 'seven_of_nine', name: 'Seven of Nine', position: 'goalie', rating: 94, num: 7,
        hand: 'R', style: 'balanced', skillDeltas: [+3, +4, +2, -9],
        special_ability: 'Perfection', ability_effect: 'Extremely low error rate.',
        look: { kind: 'borg_human', skin: 0xf5d0b5, hair: 0xfacc15 }
      }
    ]
  },

  nx01_pathfinders: {
    team_id: 'nx01_pathfinders',
    csv_team_id: 17,
    division: 'star_trek',
    conference: 'Star Trek',
    show: 'Enterprise',
    name: 'NX-01 Pathfinders',
    team_name: 'NX-01 Pathfinders',
    home: 'Enterprise NX-01',
    short: 'NX01',
    coach: 'Charles Tucker III',
    team_colors: 'Blue and copper',
    color_1: '#1d4ed8',
    jersey: { primary: '#1e40af', secondary: '#c2410c', trim: '#e2e8f0', pattern: 'classic_twin' },
    emblem: 'starfleet',
    optional_expansion: false,
    team_notes: 'Dependable and well-rounded, but technologically outmatched by later-era teams.',
    players: [
      {
        player_id: 'jonathan_archer', name: 'Jonathan Archer', position: 'captain', rating: 86, num: 1,
        hand: 'R', style: 'balanced', skillDeltas: [+1, +2, +1, +2, +1, -7],
        look: { kind: 'human', skin: 0xf2c6a6, hair: 0x4b2c15 }
      },
      {
        player_id: 'travis_mayweather', name: 'Travis Mayweather', position: 'forward', rating: 85, num: 14,
        hand: 'R', style: 'elusive', skillDeltas: [+5, -1, +1, +2, +3, -10],
        look: { kind: 'human', skin: 0x6b3e20, hair: 0x111827 }
      },
      {
        player_id: 'malcolm_reed', name: 'Malcolm Reed', position: 'defender', rating: 84, num: 5,
        hand: 'R', style: 'sniper', skillDeltas: [-1, +1, +4, +3, -9, +2],
        look: { kind: 'human', skin: 0xf2c6a6, hair: 0x29180b }
      },
      {
        player_id: 'tpol', name: "T'Pol", position: 'goalie', rating: 90, num: 32,
        hand: 'L', style: 'balanced', skillDeltas: [+3, +4, +2, -9],
        look: { kind: 'vulcan', skin: 0xecd2b0, hair: 0x29180b }
      }
    ]
  },

  qonos_warriors: {
    team_id: 'qonos_warriors',
    csv_team_id: 18,
    division: 'star_trek',
    conference: 'Star Trek',
    show: 'Multiple Star Trek series',
    name: "Qo'noS Blood Warriors",
    team_name: "Qo'noS Blood Warriors",
    home: 'Klingon Empire',
    short: 'KLG',
    coach: 'Kahless',
    team_colors: 'Dark red and black',
    color_1: '#7f1d1d',
    jersey: { primary: '#7f1d1d', secondary: '#090b0f', trim: '#cbd5e1', pattern: 'armor_trim' },
    emblem: 'klingon',
    optional_expansion: false,
    team_notes: 'Extremely physical team that prizes honorable and violent games.',
    players: [
      {
        player_id: 'martok', name: 'Martok', position: 'captain', rating: 93, num: 18,
        hand: 'R', style: 'aggressive', skillDeltas: [-1, +6, +4, -1, -14, +6],
        build: { heightFt: 6.25, widthScale: 1.18, reachScale: 1.04, mass: 1.24, radius: 3.50 },
        look: { kind: 'klingon', skin: 0x8b5a3c, hair: 0x64748b }
      },
      {
        player_id: 'gowron', name: 'Gowron', position: 'forward', rating: 88, num: 44,
        hand: 'R', style: 'aggressive', skillDeltas: [+2, +4, +4, -2, -12, +4],
        look: { kind: 'klingon', skin: 0x8b5a3c, hair: 0x18181b, bigEyes: true }
      },
      {
        player_id: 'kor_klingon', name: 'Kor', position: 'defender', rating: 90, num: 55,
        hand: 'R', style: 'grinder', skillDeltas: [-2, +6, +3, -2, -11, +6],
        look: { kind: 'klingon', skin: 0x8b5a3c, hair: 0x94a3b8 }
      },
      {
        player_id: 'belanna_torres', name: "B'Elanna Torres", position: 'goalie', rating: 86, num: 35,
        hand: 'L', style: 'aggressive', skillDeltas: [+3, +1, -1, -3],
        look: { kind: 'klingon', skin: 0xd4a382, hair: 0x3b1f0e }
      }
    ]
  },

  unimatrix_assimilators: {
    team_id: 'unimatrix_assimilators',
    csv_team_id: 19,
    division: 'star_trek',
    conference: 'Star Trek',
    show: 'Multiple Star Trek series',
    name: 'Unimatrix Assimilators',
    team_name: 'Unimatrix Assimilators',
    home: 'Borg Collective',
    short: 'BORG',
    coach: 'Locutus',
    team_colors: 'Black and neon green',
    color_1: '#0f172a',
    jersey: { primary: '#0b1018', secondary: '#22c55e', trim: '#86efac', pattern: 'armor_trim' },
    emblem: 'borg',
    optional_expansion: false,
    team_notes: "Highly coordinated, adapting to their opponents' playing styles.",
    players: [
      {
        player_id: 'borg_queen', name: 'Borg Queen', position: 'captain', rating: 94, num: 1,
        hand: 'L', style: 'playmaker', skillDeltas: [+1, +1, +2, +4, +4, -12],
        special_ability: 'Assimilation', ability_effect: 'Gradually adapts to opponents.',
        look: { kind: 'borg', skin: 0xcbd5ce }
      },
      {
        player_id: 'icheb', name: 'Icheb', position: 'forward', rating: 86, num: 4,
        hand: 'R', style: 'playmaker', skillDeltas: [+2, -1, +1, +3, +4, -9],
        look: { kind: 'borg_human', skin: 0xe2d5c8, hair: 0x3b2312 }
      },
      {
        player_id: 'one_borg', name: 'One', position: 'defender', rating: 94, num: 29,
        hand: 'R', style: 'balanced', skillDeltas: [+2, +4, +2, +1, -12, +3],
        build: { heightFt: 6.32, widthScale: 1.12, reachScale: 1.05, mass: 1.18, radius: 3.45 },
        look: { kind: 'borg', skin: 0xcbd5ce }
      },
      {
        player_id: 'hugh_borg', name: 'Hugh', position: 'goalie', rating: 90, num: 35,
        hand: 'R', style: 'balanced', skillDeltas: [+2, +4, +2, -8],
        look: { kind: 'borg', skin: 0xdbe0dc }
      }
    ]
  },

  dominion_enforcers: {
    team_id: 'dominion_enforcers',
    csv_team_id: 20,
    division: 'star_trek',
    conference: 'Star Trek',
    show: 'Deep Space Nine',
    name: 'Dominion Enforcers',
    team_name: 'Dominion Enforcers',
    home: 'Gamma Quadrant',
    short: 'DOM',
    coach: 'Keevan',
    team_colors: 'Purple and silver',
    color_1: '#6b21a8',
    jersey: { primary: '#581c87', secondary: '#cbd5e1', trim: '#c084fc', pattern: 'armor_trim' },
    emblem: 'shield_star',
    optional_expansion: false,
    team_notes: "Jem'Hadar skaters compensate for Weyoun, who negotiates with the referee.",
    players: [
      {
        player_id: 'female_changeling', name: 'Female Changeling', position: 'captain', rating: 92, num: 10,
        hand: 'L', style: 'playmaker', skillDeltas: [+3, -2, +1, +4, +5, -11],
        look: { kind: 'changeling', skin: 0xe6c39c, hair: 0x9a5b25 }
      },
      {
        player_id: 'ometiklan', name: "Omet'iklan", position: 'forward', rating: 92, num: 22,
        hand: 'R', style: 'aggressive', skillDeltas: [+2, +5, +4, +0, -16, +5],
        build: { heightFt: 6.38, widthScale: 1.18, reachScale: 1.04, mass: 1.24, radius: 3.50 },
        look: { kind: 'alien_horned', skin: 0x94a3b8 }
      },
      {
        player_id: 'remataklan', name: "Remata'Klan", position: 'defender', rating: 90, num: 24,
        hand: 'R', style: 'grinder', skillDeltas: [+0, +6, +3, -2, -13, +6],
        build: { heightFt: 6.32, widthScale: 1.16, reachScale: 1.03, mass: 1.22, radius: 3.48 },
        look: { kind: 'alien_horned', skin: 0x9ca3af }
      },
      {
        player_id: 'weyoun', name: 'Weyoun', position: 'goalie', rating: 76, num: 6,
        hand: 'L', style: 'elusive', skillDeltas: [-1, +3, -2, +0],
        look: { kind: 'vulcan', skin: 0xded4db, hair: 0x1e293b }
      }
    ]
  },

  cardassian_order: {
    team_id: 'cardassian_order',
    csv_team_id: 21,
    division: 'star_trek',
    conference: 'Star Trek',
    show: 'Deep Space Nine',
    name: 'Cardassian Iron Order',
    team_name: 'Cardassian Iron Order',
    home: 'Cardassia Prime',
    short: 'CAR',
    coach: 'Gul Madred',
    team_colors: 'Bronze and charcoal',
    color_1: '#92400e',
    jersey: { primary: '#92400e', secondary: '#1f2937', trim: '#fbbf24', pattern: 'armor_trim' },
    emblem: 'shield_star',
    optional_expansion: false,
    team_notes: "Cunning and manipulative; Dukat blames teammates and Garak knows opponents' strategies.",
    players: [
      {
        player_id: 'gul_dukat', name: 'Gul Dukat', position: 'captain', rating: 88, num: 11,
        hand: 'R', style: 'aggressive', skillDeltas: [+1, +2, +4, +3, -12, +2],
        special_ability: 'Cardassian Pride', ability_effect: 'Refuses to accept responsibility for losses.',
        look: { kind: 'cardassian', skin: 0xb8b5ae, hair: 0x0f172a }
      },
      {
        player_id: 'damar', name: 'Damar', position: 'forward', rating: 83, num: 17,
        hand: 'R', style: 'grinder', skillDeltas: [+0, +4, +3, +0, -10, +3],
        look: { kind: 'cardassian', skin: 0xb8b5ae, hair: 0x18181b }
      },
      {
        player_id: 'enabran_tain', name: 'Enabran Tain', position: 'defender', rating: 79, num: 4,
        hand: 'L', style: 'playmaker', skillDeltas: [-6, +0, -1, +4, +7, -4],
        look: { kind: 'cardassian', skin: 0xb8b5ae, hair: 0x475569 }
      },
      {
        player_id: 'elim_garak', name: 'Elim Garak', position: 'goalie', rating: 86, num: 33,
        hand: 'L', style: 'elusive', skillDeltas: [+4, +4, -2, -6],
        special_ability: 'Plain, Simple Tailor', ability_effect: 'Unpredictable defensive maneuvers.',
        look: { kind: 'cardassian', skin: 0xb8b5ae, hair: 0x1e293b }
      }
    ]
  },

  ferenginar_profiteers: {
    team_id: 'ferenginar_profiteers',
    csv_team_id: 22,
    division: 'star_trek',
    conference: 'Star Trek',
    show: 'Deep Space Nine',
    name: 'Ferenginar Profiteers',
    team_name: 'Ferenginar Profiteers',
    home: 'Ferengi Alliance',
    short: 'FER',
    coach: 'Grand Nagus Zek',
    team_colors: 'Orange and gold',
    color_1: '#ea580c',
    jersey: { primary: '#ea580c', secondary: '#eab308', trim: '#1c1917', pattern: 'chest_sash' },
    emblem: 'crown',
    optional_expansion: false,
    team_notes: 'Profit comes before winning; Quark charges spectators extra for overtime.',
    players: [
      {
        player_id: 'quark', name: 'Quark', position: 'captain', rating: 74, num: 285,
        hand: 'R', style: 'playmaker', skillDeltas: [+3, -8, -4, +4, +11, -6],
        special_ability: 'Rules of Acquisition', ability_effect: 'Attempts to draw penalties through deception.',
        build: { heightFt: 5.20, widthScale: 0.92, reachScale: 0.90, mass: 0.88, radius: 3.10 },
        look: { kind: 'ferengi', skin: 0xd98a5f }
      },
      {
        player_id: 'nog_ferengi', name: 'Nog', position: 'forward', rating: 81, num: 19,
        hand: 'R', style: 'elusive', skillDeltas: [+6, -6, +0, +4, +5, -9],
        build: { heightFt: 5.05, widthScale: 0.88, reachScale: 0.88, mass: 0.84, radius: 3.05 },
        look: { kind: 'ferengi', skin: 0xd98a5f }
      },
      {
        player_id: 'rom_ferengi', name: 'Rom', position: 'defender', rating: 76, num: 23,
        hand: 'L', style: 'balanced', skillDeltas: [-1, -2, +0, +2, +4, -3],
        build: { heightFt: 5.22, widthScale: 0.94, reachScale: 0.90, mass: 0.90, radius: 3.12 },
        look: { kind: 'ferengi', skin: 0xd98a5f }
      },
      {
        player_id: 'morn', name: 'Morn', position: 'goalie', rating: 84, num: 30,
        hand: 'R', style: 'grinder', skillDeltas: [-5, +7, +6, -8],
        special_ability: 'Silent Wall', ability_effect: 'High passive blocking ability.',
        build: { heightFt: 6.10, widthScale: 1.40, reachScale: 0.98, mass: 1.48, radius: 3.55 },
        look: { kind: 'alien_smooth', skin: 0xa89f91 }
      }
    ]
  },

  romulan_shadow: {
    team_id: 'romulan_shadow',
    csv_team_id: 23,
    division: 'star_trek',
    conference: 'Star Trek',
    show: 'Multiple Star Trek series',
    name: 'Romulan Shadow Fleet',
    team_name: 'Romulan Shadow Fleet',
    home: 'Romulan Star Empire',
    short: 'ROM',
    coach: 'Shinzon',
    team_colors: 'Emerald and silver',
    color_1: '#047857',
    jersey: { primary: '#065f46', secondary: '#cbd5e1', trim: '#10b981', pattern: 'chevron_band' },
    emblem: 'romulan',
    optional_expansion: false,
    team_notes: 'Specializes in deception, interceptions and counterattacks.',
    players: [
      {
        player_id: 'tomalak', name: 'Tomalak', position: 'captain', rating: 86, num: 14,
        hand: 'L', style: 'playmaker', skillDeltas: [+1, +0, +2, +4, +4, -11],
        look: { kind: 'vulcan', skin: 0xdec6ab, hair: 0x334155 }
      },
      {
        player_id: 'sela_romulan', name: 'Sela', position: 'forward', rating: 84, num: 18,
        hand: 'L', style: 'sniper', skillDeltas: [+3, -4, +2, +6, +3, -10],
        look: { kind: 'vulcan', skin: 0xf0d2b4, hair: 0xfacc15 }
      },
      {
        player_id: 'donatra', name: 'Donatra', position: 'defender', rating: 88, num: 8,
        hand: 'L', style: 'balanced', skillDeltas: [+2, +1, +1, +2, +3, -9],
        look: { kind: 'vulcan', skin: 0xdec6ab, hair: 0x29180b }
      },
      {
        player_id: 'narissa', name: 'Narissa', position: 'goalie', rating: 86, num: 31,
        hand: 'L', style: 'elusive', skillDeltas: [+4, +2, -1, -5],
        look: { kind: 'vulcan', skin: 0xe8cfb4, hair: 0x111827 }
      }
    ]
  },

  pikes_rangers: {
    team_id: 'pikes_rangers',
    csv_team_id: 24,
    division: 'star_trek',
    conference: 'Star Trek',
    show: 'Strange New Worlds',
    name: "Pike's Frontier Rangers",
    team_name: "Pike's Frontier Rangers",
    home: 'USS Enterprise (Pike era)',
    short: 'SNW',
    coach: "Joseph M'Benga",
    team_colors: 'Gold and navy',
    color_1: '#eab308',
    jersey: { primary: '#eab308', secondary: '#172554', trim: '#f8fafc', pattern: 'royal_yoke' },
    emblem: 'starfleet',
    optional_expansion: false,
    team_notes: 'Combat training and genetically enhanced physiology make the team highly athletic.',
    players: [
      {
        player_id: 'christopher_pike', name: 'Christopher Pike', position: 'captain', rating: 89, num: 17,
        hand: 'R', style: 'balanced', skillDeltas: [+2, +2, +2, +2, +2, -10],
        look: { kind: 'human', skin: 0xf2c6a6, hair: 0xcbd5e1, spikyFront: true }
      },
      {
        player_id: 'laan_noonien_singh', name: "La'an Noonien-Singh", position: 'forward', rating: 90, num: 21,
        hand: 'R', style: 'aggressive', skillDeltas: [+3, +3, +3, +3, -15, +3],
        look: { kind: 'human', skin: 0xebc098, hair: 0x111827 }
      },
      {
        player_id: 'una_chin_riley', name: 'Una Chin-Riley', position: 'defender', rating: 92, num: 1,
        hand: 'R', style: 'balanced', skillDeltas: [+2, +4, +2, +1, -12, +3],
        look: { kind: 'human', skin: 0xf2c6a6, hair: 0x1e293b }
      },
      {
        player_id: 'erica_ortegas', name: 'Erica Ortegas', position: 'goalie', rating: 86, num: 34,
        hand: 'L', style: 'elusive', skillDeltas: [+5, +1, -3, -3],
        look: { kind: 'human', skin: 0xe6b89c, hair: 0x18181b }
      }
    ]
  },

  discovery_riders: {
    team_id: 'discovery_riders',
    csv_team_id: 25,
    division: 'star_trek',
    conference: 'Star Trek',
    show: 'Discovery',
    name: 'Discovery Spore Riders',
    team_name: 'Discovery Spore Riders',
    home: 'USS Discovery',
    short: 'DSC',
    coach: 'Sylvia Tilly',
    team_colors: 'Blue and metallic gold',
    color_1: '#1e40af',
    jersey: { primary: '#1e3a8a', secondary: '#d97706', trim: '#93c5fd', pattern: 'chevron_band' },
    emblem: 'starfleet',
    optional_expansion: false,
    team_notes: "Saru's height, reach and enhanced abilities make him formidable.",
    players: [
      {
        player_id: 'michael_burnham', name: 'Michael Burnham', position: 'captain', rating: 89, num: 10,
        hand: 'R', style: 'elusive', skillDeltas: [+4, -1, +2, +4, +3, -12],
        look: { kind: 'human', skin: 0x6b3e20, hair: 0x111827 }
      },
      {
        player_id: 'cleveland_booker', name: 'Cleveland Booker', position: 'forward', rating: 87, num: 31,
        hand: 'R', style: 'balanced', skillDeltas: [+2, +3, +3, +1, -11, +2],
        look: { kind: 'human', skin: 0x5c361e, hair: 0x111827, beard: true }
      },
      {
        player_id: 'saru', name: 'Saru', position: 'defender', rating: 92, num: 3,
        hand: 'L', style: 'elusive', skillDeltas: [+5, -1, +0, +2, +4, -10],
        build: { heightFt: 6.75, widthScale: 0.86, reachScale: 1.15, mass: 0.96, radius: 3.30 },
        look: { kind: 'alien_smooth', skin: 0xe6b89c }
      },
      {
        player_id: 'paul_stamets', name: 'Paul Stamets', position: 'goalie', rating: 82, num: 30,
        hand: 'L', style: 'balanced', skillDeltas: [+1, +4, +2, -7],
        look: { kind: 'human', skin: 0xf2c6a6, hair: 0xd97706 }
      }
    ]
  },

  cerritos_deckers: {
    team_id: 'cerritos_deckers',
    csv_team_id: 26,
    division: 'star_trek',
    conference: 'Star Trek',
    show: 'Lower Decks',
    name: 'Cerritos Bottom Deckers',
    team_name: 'Cerritos Bottom Deckers',
    home: 'USS Cerritos',
    short: 'LD',
    coach: 'Carol Freeman',
    team_colors: 'Yellow and blue',
    color_1: '#facc15',
    jersey: { primary: '#eab308', secondary: '#2563eb', trim: '#f8fafc', pattern: 'classic_twin' },
    emblem: 'starfleet',
    optional_expansion: false,
    team_notes: "Mariner ignores Boimler's strategies; Tendi is unexpectedly formidable.",
    players: [
      {
        player_id: 'brad_boimler', name: 'Brad Boimler', position: 'captain', rating: 78, num: 7,
        hand: 'R', style: 'playmaker', skillDeltas: [+2, -6, -2, +3, +7, -4],
        special_ability: 'Starfleet Regulations', ability_effect: 'Rarely commits penalties.',
        look: { kind: 'human', skin: 0xf4c7a8, hair: 0x7e22ce }
      },
      {
        player_id: 'beckett_mariner', name: 'Beckett Mariner', position: 'forward', rating: 90, num: 80,
        hand: 'L', style: 'aggressive', skillDeltas: [+5, +1, +3, +4, +3, -16],
        special_ability: 'Uninsubordination', ability_effect: 'Exceptional independent offensive play.',
        look: { kind: 'human', skin: 0x7c4a27, hair: 0x111827 }
      },
      {
        player_id: 'sam_rutherford', name: 'Sam Rutherford', position: 'defender', rating: 84, num: 15,
        hand: 'R', style: 'balanced', skillDeltas: [+1, +2, +1, +2, +1, -7],
        look: { kind: 'borg_human', skin: 0xc28f68, hair: 0x111827 }
      },
      {
        player_id: 'dvana_tendi', name: "D'Vana Tendi", position: 'goalie', rating: 90, num: 38,
        hand: 'L', style: 'elusive', skillDeltas: [+5, +1, +1, -7],
        look: { kind: 'human', skin: 0x4ade80, hair: 0x15803d }
      }
    ]
  },

  la_sirena: {
    team_id: 'la_sirena',
    csv_team_id: 27,
    division: 'star_trek',
    conference: 'Star Trek',
    show: 'Picard',
    name: 'La Sirena Renegades',
    team_name: 'La Sirena Renegades',
    home: 'La Sirena',
    short: 'SIR',
    coach: 'Agnes Jurati',
    team_colors: 'Black and crimson',
    color_1: '#18181b',
    jersey: { primary: '#18181b', secondary: '#dc2626', trim: '#e2e8f0', pattern: 'chest_sash' },
    emblem: 'rocket',
    optional_expansion: false,
    team_notes: 'Talented individuals with inconsistent chemistry.',
    players: [
      {
        player_id: 'cristobal_rios', name: 'Cristóbal Rios', position: 'captain', rating: 84, num: 10,
        hand: 'R', style: 'balanced', skillDeltas: [+2, +1, +2, +2, +1, -8],
        look: { kind: 'human', skin: 0xdfa885, hair: 0x18181b, beard: true }
      },
      {
        player_id: 'elnor', name: 'Elnor', position: 'forward', rating: 90, num: 11,
        hand: 'L', style: 'sniper', skillDeltas: [+6, -4, +2, +6, +3, -13],
        look: { kind: 'vulcan', skin: 0xf2c6a6, hair: 0x1e293b }
      },
      {
        player_id: 'raffi_musiker', name: 'Raffi Musiker', position: 'defender', rating: 81, num: 22,
        hand: 'R', style: 'grinder', skillDeltas: [+0, +2, +1, +1, -6, +2],
        look: { kind: 'human', skin: 0x7c4a27, hair: 0x334155 }
      },
      {
        player_id: 'soji_asha', name: 'Soji Asha', position: 'goalie', rating: 93, num: 37,
        hand: 'R', style: 'balanced', skillDeltas: [+5, +2, +1, -8],
        look: { kind: 'human', skin: 0xf2c6a6, hair: 0x451a03 }
      }
    ]
  },

  protostar_comets: {
    team_id: 'protostar_comets',
    csv_team_id: 28,
    division: 'star_trek',
    conference: 'Star Trek',
    show: 'Prodigy',
    name: 'Protostar Comets',
    team_name: 'Protostar Comets',
    home: 'USS Protostar',
    short: 'PRO',
    coach: 'Hologram Janeway',
    team_colors: 'Cyan and white',
    color_1: '#06b6d4',
    jersey: { primary: '#0891b2', secondary: '#f8fafc', trim: '#f97316', pattern: 'chevron_band' },
    emblem: 'starfleet',
    optional_expansion: false,
    team_notes: 'Inexperienced team with unusual alien abilities.',
    players: [
      {
        player_id: 'dal_rel', name: "Dal R'El", position: 'captain', rating: 79, num: 17,
        hand: 'R', style: 'elusive', skillDeltas: [+5, -3, +1, +2, +3, -8],
        look: { kind: 'human', skin: 0xa855f7, hair: 0x581c87, spikyFront: true }
      },
      {
        player_id: 'gwyndala', name: 'Gwyndala', position: 'forward', rating: 86, num: 8,
        hand: 'L', style: 'playmaker', skillDeltas: [+4, -4, +0, +4, +6, -10],
        look: { kind: 'alien_smooth', skin: 0x94a3b8, hair: 0xe2e8f0 }
      },
      {
        player_id: 'rok_tahk', name: 'Rok-Tahk', position: 'defender', rating: 92, num: 88,
        hand: 'R', style: 'grinder', skillDeltas: [-4, +7, +4, -3, -10, +6],
        build: { heightFt: 6.80, widthScale: 1.44, reachScale: 1.08, mass: 1.54, radius: 3.75 },
        look: { kind: 'alien_horned', skin: 0xef4444 }
      },
      {
        player_id: 'zero_medusan', name: 'Zero', position: 'goalie', rating: 88, num: 0,
        hand: 'L', style: 'balanced', skillDeltas: [+4, +4, +1, -9],
        look: { kind: 'robot', metal: 0xe2e8f0, visor: 0x38bdf8 }
      }
    ]
  },

  risa_anomalies: {
    team_id: 'risa_anomalies',
    csv_team_id: 29,
    division: 'star_trek',
    conference: 'Star Trek',
    show: 'Multiple Star Trek series',
    name: 'Risa Cosmic Anomalies',
    team_name: 'Risa Cosmic Anomalies',
    home: 'Independent supernatural franchise',
    short: 'QCA',
    coach: 'Kevin Uxbridge',
    team_colors: 'Violet and gold',
    color_1: '#7c3aed',
    jersey: { primary: '#6d28d9', secondary: '#eab308', trim: '#fef08a', pattern: 'royal_yoke' },
    emblem: 'cosmic',
    optional_expansion: true,
    team_notes: 'Q limits his powers for amusement but occasionally forgets.',
    players: [
      {
        player_id: 'q_continuum', name: 'Q', position: 'captain', rating: 94, num: 99,
        hand: 'R', style: 'playmaker', skillDeltas: [+3, -1, +2, +4, +5, -13],
        special_ability: 'Omnipotence', ability_effect: 'Random, enormous performance boosts.',
        look: { kind: 'human', skin: 0xf2c6a6, hair: 0x334155, crown: 0xd97706 }
      },
      {
        player_id: 'trelane', name: 'Trelane', position: 'forward', rating: 93, num: 13,
        hand: 'L', style: 'sniper', skillDeltas: [+4, -3, +2, +5, +5, -13],
        look: { kind: 'human', skin: 0xf2c6a6, hair: 0x475569 }
      },
      {
        player_id: 'the_traveler', name: 'The Traveler', position: 'defender', rating: 92, num: 42,
        hand: 'L', style: 'elusive', skillDeltas: [+5, -3, +0, +3, +6, -11],
        look: { kind: 'alien_smooth', skin: 0xdec6ab }
      },
      {
        player_id: 'guinan', name: 'Guinan', position: 'goalie', rating: 90, num: 10,
        hand: 'L', style: 'balanced', skillDeltas: [+3, +5, +2, -10],
        look: { kind: 'human', skin: 0x5c361e, hair: 0x111827, hat: 0x7e22ce }
      }
    ]
  },

  ceti_alpha_exiles: {
    team_id: 'ceti_alpha_exiles',
    csv_team_id: 30,
    division: 'star_trek',
    conference: 'Star Trek',
    show: 'Multiple Star Trek series',
    name: 'Ceti Alpha Exiles',
    team_name: 'Ceti Alpha Exiles',
    home: 'Independent antagonists',
    short: 'KHAN',
    coach: 'Nero',
    team_colors: 'Black and burnt orange',
    color_1: '#18181b',
    jersey: { primary: '#141417', secondary: '#c2410c', trim: '#fbbf24', pattern: 'armor_trim' },
    emblem: 'skull',
    optional_expansion: true,
    team_notes: 'Powerful individuals with almost nonexistent chemistry; the Doctor complains about his assignment.',
    players: [
      {
        player_id: 'khan_noonien_singh', name: 'Khan Noonien Singh', position: 'captain', rating: 94, num: 1,
        hand: 'R', style: 'aggressive', skillDeltas: [+3, +4, +4, +3, -17, +3],
        special_ability: 'Superior Intellect', ability_effect: 'Anticipates opposition movements.',
        look: { kind: 'human', skin: 0xd9a882, hair: 0x94a3b8 }
      },
      {
        player_id: 'lore_android', name: 'Lore', position: 'forward', rating: 94, num: 13,
        hand: 'R', style: 'sniper', skillDeltas: [+4, +3, +3, +4, -17, +3],
        look: { kind: 'android', skin: 0xe6d9a2, hair: 0x111827 }
      },
      {
        player_id: 'the_gorn_captain', name: 'The Gorn Captain', position: 'defender', rating: 92, num: 77,
        hand: 'R', style: 'grinder', skillDeltas: [-4, +7, +4, -3, -11, +7],
        build: { heightFt: 6.85, widthScale: 1.38, reachScale: 1.08, mass: 1.48, radius: 3.72 },
        look: { kind: 'gorn', skin: 0x3f6212 }
      },
      {
        player_id: 'the_emh_doctor', name: 'The EMH Doctor', position: 'goalie', rating: 88, num: 33,
        hand: 'R', style: 'balanced', skillDeltas: [+2, +4, +3, -9],
        special_ability: 'Emergency Hockey Hologram', ability_effect: 'Immune to physical injury.',
        look: { kind: 'bald', skin: 0xf2c6a6, hair: 0x475569 }
      }
    ]
  },

  // ==========================================================================
  // DIVISION 4: MEDICAL — HOUSE M.D. & SCRUBS (6 Teams, 24 Players)
  // ==========================================================================
  princeton_diagnosticians: {
    team_id: 'princeton_diagnosticians',
    csv_team_id: 31,
    division: 'medical',
    conference: 'Medical',
    show: 'House M.D.',
    name: 'Princeton Diagnosticians',
    team_name: 'Princeton Diagnosticians',
    home: 'Princeton-Plainsboro',
    short: 'PPTH',
    coach: 'Stacy Warner',
    team_colors: 'Navy and white',
    color_1: '#1e3a8a',
    jersey: { primary: '#1e3a8a', secondary: '#f8fafc', trim: '#38bdf8', pattern: 'classic_twin' },
    emblem: 'caduceus',
    optional_expansion: false,
    team_notes: 'House is physically limited but an extraordinary tactician; Foreman is the backbone of the team.',
    players: [
      {
        player_id: 'gregory_house', name: 'Gregory House', position: 'captain', rating: 82, num: 11,
        hand: 'R', style: 'playmaker', skillDeltas: [-9, -4, +3, +8, +10, -8],
        special_ability: 'Everybody Lies', ability_effect: "Gradually identifies opponents' weaknesses.",
        look: { kind: 'human', skin: 0xf2c6a6, hair: 0x475569, beard: true }
      },
      {
        player_id: 'robert_chase', name: 'Robert Chase', position: 'forward', rating: 85, num: 14,
        hand: 'L', style: 'sniper', skillDeltas: [+4, -3, +2, +5, +3, -11],
        look: { kind: 'human', skin: 0xf2c6a6, hair: 0xfacc15 }
      },
      {
        player_id: 'eric_foreman', name: 'Eric Foreman', position: 'defender', rating: 88, num: 8,
        hand: 'R', style: 'balanced', skillDeltas: [+1, +3, +1, +1, +1, -7],
        special_ability: 'Professionalism', ability_effect: 'Extremely consistent performance.',
        look: { kind: 'bald', skin: 0x5c361e, hair: 0x111827 }
      },
      {
        player_id: 'allison_cameron', name: 'Allison Cameron', position: 'goalie', rating: 81, num: 30,
        hand: 'L', style: 'balanced', skillDeltas: [+2, +3, +1, -6],
        look: { kind: 'human', skin: 0xf5d0b5, hair: 0x451a03 }
      }
    ]
  },

  plainsboro_admins: {
    team_id: 'plainsboro_admins',
    csv_team_id: 32,
    division: 'medical',
    conference: 'Medical',
    show: 'House M.D.',
    name: 'Plainsboro Administrators',
    team_name: 'Plainsboro Administrators',
    home: 'Princeton-Plainsboro',
    short: 'PLA',
    coach: 'Edward Vogler',
    team_colors: 'Burgundy and gold',
    color_1: '#881337',
    jersey: { primary: '#881337', secondary: '#eab308', trim: '#fef3c7', pattern: 'royal_yoke' },
    emblem: 'caduceus',
    optional_expansion: false,
    team_notes: 'Disciplined and balanced; Wilson is distracted by House, and Thirteen drives the offense.',
    players: [
      {
        player_id: 'lisa_cuddy', name: 'Lisa Cuddy', position: 'captain', rating: 85, num: 1,
        hand: 'R', style: 'playmaker', skillDeltas: [+2, -1, +1, +3, +4, -9],
        look: { kind: 'human', skin: 0xf2c6a6, hair: 0x1e293b }
      },
      {
        player_id: 'remy_thirteen_hadley', name: 'Remy "Thirteen" Hadley', position: 'forward', rating: 87, num: 13,
        hand: 'L', style: 'elusive', skillDeltas: [+5, -4, +2, +5, +4, -12],
        look: { kind: 'human', skin: 0xf2c6a6, hair: 0x3b2312 }
      },
      {
        player_id: 'chris_taub', name: 'Chris Taub', position: 'defender', rating: 78, num: 4,
        hand: 'R', style: 'balanced', skillDeltas: [-1, -2, +0, +2, +3, -2],
        build: { heightFt: 5.50, widthScale: 0.94, reachScale: 0.93, mass: 0.92, radius: 3.18 },
        look: { kind: 'human', skin: 0xeac0a2, hair: 0x475569 }
      },
      {
        player_id: 'james_wilson', name: 'James Wilson', position: 'goalie', rating: 82, num: 32,
        hand: 'R', style: 'balanced', skillDeltas: [+1, +3, +3, -7],
        special_ability: 'Unconditional Support', ability_effect: "Improves struggling teammates' morale.",
        look: { kind: 'human', skin: 0xf2c6a6, hair: 0x3b2312 }
      }
    ]
  },

  princeton_cutthroats: {
    team_id: 'princeton_cutthroats',
    csv_team_id: 33,
    division: 'medical',
    conference: 'Medical',
    show: 'House M.D.',
    name: 'Princeton Cutthroats',
    team_name: 'Princeton Cutthroats',
    home: 'Former diagnostic fellowship candidates',
    short: 'CUT',
    coach: 'Michael Tritter',
    team_colors: 'Black and crimson',
    color_1: '#18181b',
    jersey: { primary: '#18181b', secondary: '#dc2626', trim: '#f8fafc', pattern: 'chevron_band' },
    emblem: 'caduceus',
    optional_expansion: false,
    team_notes: 'Amber is ruthlessly competitive, Kutner attempts trick shots, and Masters follows rules too closely.',
    players: [
      {
        player_id: 'amber_volakis', name: 'Amber Volakis', position: 'captain', rating: 89, num: 24,
        hand: 'R', style: 'aggressive', skillDeltas: [+3, +1, +3, +5, +2, -14],
        special_ability: 'Cutthroat Bitch', ability_effect: 'Increased performance in close games.',
        look: { kind: 'human', skin: 0xf5d0b5, hair: 0xeab308 }
      },
      {
        player_id: 'lawrence_kutner', name: 'Lawrence Kutner', position: 'forward', rating: 84, num: 6,
        hand: 'R', style: 'sniper', skillDeltas: [+3, -3, +3, +5, +4, -12],
        special_ability: 'Unconventional Thinking', ability_effect: 'Occasional spectacular trick shots.',
        look: { kind: 'human', skin: 0xb87b52, hair: 0x111827 }
      },
      {
        player_id: 'chi_park', name: 'Chi Park', position: 'defender', rating: 80, num: 18,
        hand: 'L', style: 'grinder', skillDeltas: [+1, +1, +1, +0, +0, -3],
        build: { heightFt: 5.25, widthScale: 0.88, reachScale: 0.90, mass: 0.86, radius: 3.10 },
        look: { kind: 'human', skin: 0xebc098, hair: 0x111827 }
      },
      {
        player_id: 'martha_masters', name: 'Martha Masters', position: 'goalie', rating: 78, num: 35,
        hand: 'R', style: 'balanced', skillDeltas: [-1, +4, +2, -5],
        look: { kind: 'human', skin: 0xf5d0b5, hair: 0x9a3412 }
      }
    ]
  },

  sacred_heart_dreamers: {
    team_id: 'sacred_heart_dreamers',
    csv_team_id: 34,
    division: 'medical',
    conference: 'Medical',
    show: 'Scrubs',
    name: 'Sacred Heart Dreamers',
    team_name: 'Sacred Heart Dreamers',
    home: 'Sacred Heart Hospital',
    short: 'SHD',
    coach: 'Rowdy',
    team_colors: 'Sky blue and white',
    color_1: '#0ea5e9',
    jersey: { primary: '#0284c7', secondary: '#f8fafc', trim: '#0f172a', pattern: 'classic_twin' },
    emblem: 'medical_cross',
    optional_expansion: false,
    team_notes: 'Turk carries the team, J.D. daydreams, Carla effectively leads, and Elliot is inconsistent.',
    players: [
      {
        player_id: 'john_jd_dorian', name: 'John "J.D." Dorian', position: 'captain', rating: 77, num: 10,
        hand: 'R', style: 'playmaker', skillDeltas: [+3, -7, -2, +3, +7, -4],
        special_ability: 'Daydreaming', ability_effect: 'Occasionally stops moving entirely.',
        look: { kind: 'human', skin: 0xf2c6a6, hair: 0x29180b, spikyFront: true }
      },
      {
        player_id: 'christopher_turk', name: 'Christopher Turk', position: 'forward', rating: 91, num: 23,
        hand: 'R', style: 'elusive', skillDeltas: [+6, +2, +2, +3, +4, -17],
        special_ability: 'Chocolate Bear', ability_effect: 'Exceptional speed and agility.',
        look: { kind: 'bald', skin: 0x6b3e20, hair: 0x111827 }
      },
      {
        player_id: 'carla_espinosa', name: 'Carla Espinosa', position: 'defender', rating: 84, num: 8,
        hand: 'R', style: 'balanced', skillDeltas: [+2, +0, +0, +2, +4, -8],
        look: { kind: 'human', skin: 0xc28f68, hair: 0x18181b }
      },
      {
        player_id: 'elliot_reid', name: 'Elliot Reid', position: 'goalie', rating: 79, num: 29,
        hand: 'L', style: 'elusive', skillDeltas: [+5, -3, -3, +1],
        special_ability: 'Frick!', ability_effect: 'Highly variable goaltending performance.',
        look: { kind: 'human', skin: 0xf5d0b5, hair: 0xfde047 }
      }
    ]
  },

  sacred_heart_enforcers: {
    team_id: 'sacred_heart_enforcers',
    csv_team_id: 35,
    division: 'medical',
    conference: 'Medical',
    show: 'Scrubs',
    name: 'Sacred Heart Enforcers',
    team_name: 'Sacred Heart Enforcers',
    home: 'Senior hospital staff',
    short: 'SHE',
    coach: 'Dr. Beardfacé',
    team_colors: 'Dark green and black',
    color_1: '#14532d',
    jersey: { primary: '#14532d', secondary: '#0f172a', trim: '#86efac', pattern: 'armor_trim' },
    emblem: 'medical_cross',
    optional_expansion: false,
    team_notes: 'Cox is fiercely competitive, Janitor schemes against J.D., and Kelso does the minimum.',
    players: [
      {
        player_id: 'perry_cox', name: 'Perry Cox', position: 'captain', rating: 92, num: 24,
        hand: 'R', style: 'aggressive', skillDeltas: [+2, +3, +4, +3, -15, +3],
        special_ability: 'The Rant', ability_effect: 'Temporarily boosts teammates through verbal abuse.',
        look: { kind: 'human', skin: 0xf0be9c, hair: 0x9a3412 }
      },
      {
        player_id: 'jordan_sullivan', name: 'Jordan Sullivan', position: 'forward', rating: 86, num: 9,
        hand: 'L', style: 'sniper', skillDeltas: [+2, -2, +3, +5, +2, -10],
        look: { kind: 'human', skin: 0xf5d0b5, hair: 0xeab308 }
      },
      {
        player_id: 'the_janitor', name: 'The Janitor', position: 'defender', rating: 94, num: 55,
        hand: 'R', style: 'grinder', skillDeltas: [+0, +4, +3, -2, -10, +5],
        special_ability: 'Knife-Wrench', ability_effect: 'Unpredictable defensive interference.',
        build: { heightFt: 6.50, widthScale: 1.08, reachScale: 1.08, mass: 1.16, radius: 3.48 },
        look: { kind: 'human', skin: 0xf2c6a6, hair: 0x334155 }
      },
      {
        player_id: 'bob_kelso', name: 'Bob Kelso', position: 'goalie', rating: 74, num: 68,
        hand: 'R', style: 'balanced', skillDeltas: [-4, +4, +3, -3],
        special_ability: 'Who Has Two Thumbs?', ability_effect: 'Completely immune to embarrassment after conceding goals.',
        look: { kind: 'human', skin: 0xead0bc, hair: 0x94a3b8 }
      }
    ]
  },

  sacred_heart_casualties: {
    team_id: 'sacred_heart_casualties',
    csv_team_id: 36,
    division: 'medical',
    conference: 'Medical',
    show: 'Scrubs',
    name: 'Sacred Heart Casualties',
    team_name: 'Sacred Heart Casualties',
    home: 'Hospital support staff and misfits',
    short: 'SHC',
    coach: 'Hooch',
    team_colors: 'Purple and yellow',
    color_1: '#7e22ce',
    jersey: { primary: '#7e22ce', secondary: '#facc15', trim: '#f8fafc', pattern: 'heritage_triple' },
    emblem: 'medical_cross',
    optional_expansion: false,
    team_notes: 'The Todd celebrates excessively, Doug worsens defensive situations, and Ted fears incoming shots.',
    players: [
      {
        player_id: 'laverne_roberts', name: 'Laverne Roberts', position: 'captain', rating: 81, num: 7,
        hand: 'R', style: 'balanced', skillDeltas: [-2, +3, +1, +2, +1, -5],
        look: { kind: 'human', skin: 0x6b3e20, hair: 0x1e293b }
      },
      {
        player_id: 'todd_the_todd_quinlan', name: 'Todd "The Todd" Quinlan', position: 'forward', rating: 88, num: 5,
        hand: 'R', style: 'aggressive', skillDeltas: [+3, +4, +5, +0, -16, +4],
        special_ability: 'Hockey Five!', ability_effect: 'Celebrates excessively after scoring.',
        look: { kind: 'human', skin: 0xe7b48e, hair: 0x111827, bandana: 0x16a34a }
      },
      {
        player_id: 'doug_murphy', name: 'Doug Murphy', position: 'defender', rating: 65, num: 13,
        hand: 'L', style: 'elusive', skillDeltas: [+3, -5, -2, -4, +6, +2],
        special_ability: 'Malpractice', ability_effect: 'Occasionally scores on his own net.',
        look: { kind: 'human', skin: 0xf5d0b5, hair: 0x854d0e }
      },
      {
        player_id: 'ted_buckland', name: 'Ted Buckland', position: 'goalie', rating: 62, num: 1,
        hand: 'R', style: 'balanced', skillDeltas: [-3, -2, +3, +2],
        special_ability: 'Debilitating Anxiety', ability_effect: 'Performance deteriorates under pressure.',
        look: { kind: 'bald', skin: 0xf2c6a6, hair: 0x475569 }
      }
    ]
  },

  // ==========================================================================
  // DIVISION 5: LAND OF OOO — ADVENTURE TIME (12 Teams, 48 Players)
  // ==========================================================================
  ooo_treehouse: {
    team_id: 'ooo_treehouse',
    csv_team_id: 37,
    division: 'land_of_ooo',
    conference: 'Land of Ooo',
    show: 'Adventure Time',
    name: 'Ooo Treehouse Champions',
    team_name: 'Ooo Treehouse Champions',
    home: 'Grass Lands',
    short: 'OOO',
    coach: 'Shelby',
    team_colors: 'Sky blue and green',
    color_1: '#0ea5e9',
    jersey: { primary: '#0284c7', secondary: '#16a34a', trim: '#f8fafc', pattern: 'chest_sash' },
    emblem: 'sword',
    optional_expansion: false,
    team_notes: 'Courageous captain, stretchy defender and enthusiastic undersized goalie.',
    players: [
      {
        player_id: 'finn_the_human', name: 'Finn the Human', position: 'captain', rating: 94, num: 12,
        hand: 'R', style: 'aggressive', skillDeltas: [+3, +2, +3, +2, -13, +3],
        special_ability: 'Mathematical!', ability_effect: 'Increased performance when trailing.',
        look: { kind: 'finn_hat', skin: 0xf5d0b5 }
      },
      {
        player_id: 'lady_rainicorn', name: 'Lady Rainicorn', position: 'forward', rating: 89, num: 7,
        hand: 'L', style: 'elusive', skillDeltas: [+6, -4, +1, +3, +5, -11],
        look: { kind: 'unicorn', skin: 0xf472b6, hair: 0xfde047 }
      },
      {
        player_id: 'jake_the_dog', name: 'Jake the Dog', position: 'defender', rating: 96, num: 28,
        hand: 'R', style: 'playmaker', skillDeltas: [+0, +3, +1, -1, +3, -6],
        special_ability: 'Stretchy Powers', ability_effect: 'Extraordinary defensive reach.',
        build: { heightFt: 5.75, widthScale: 1.16, reachScale: 1.24, mass: 1.24, radius: 3.55 },
        look: { kind: 'jake_dog', skin: 0xf59e0b }
      },
      {
        player_id: 'bmo', name: 'BMO', position: 'goalie', rating: 74, num: 64,
        hand: 'R', style: 'elusive', skillDeltas: [+6, -4, -4, +2],
        special_ability: 'Football', ability_effect: 'Occasionally misunderstands which sport is being played.',
        build: { heightFt: 3.95, widthScale: 0.86, reachScale: 0.80, mass: 0.78, radius: 3.55 },
        look: { kind: 'bmo', metal: 0x14b8a6 }
      }
    ]
  },

  candy_kingdom: {
    team_id: 'candy_kingdom',
    csv_team_id: 38,
    division: 'land_of_ooo',
    conference: 'Land of Ooo',
    show: 'Adventure Time',
    name: 'Candy Kingdom Royal Guard',
    team_name: 'Candy Kingdom Royal Guard',
    home: 'Candy Kingdom',
    short: 'CNDY',
    coach: 'Uncle Gumbald',
    team_colors: 'Pink and white',
    color_1: '#ec4899',
    jersey: { primary: '#ec4899', secondary: '#f8fafc', trim: '#a855f7', pattern: 'royal_yoke' },
    emblem: 'crown',
    optional_expansion: false,
    team_notes: 'Bubblegum optimizes strategy scientifically; Rattleballs excels and Banana Guard struggles.',
    players: [
      {
        player_id: 'princess_bubblegum', name: 'Princess Bubblegum', position: 'captain', rating: 92, num: 18,
        hand: 'L', style: 'playmaker', skillDeltas: [+2, -3, +1, +5, +6, -11],
        special_ability: 'Scientific Method', ability_effect: 'Gradually improves team coordination.',
        look: { kind: 'princess', skin: 0xf9a8d4, hair: 0xdb2777, crown: 0xfacc15 }
      },
      {
        player_id: 'peppermint_butler', name: 'Peppermint Butler', position: 'forward', rating: 87, num: 13,
        hand: 'R', style: 'sniper', skillDeltas: [+3, -3, +2, +5, +4, -11],
        build: { heightFt: 4.55, widthScale: 0.94, reachScale: 0.86, mass: 0.88, radius: 2.95 },
        look: { kind: 'alien_smooth', skin: 0xf8fafc }
      },
      {
        player_id: 'rattleballs', name: 'Rattleballs', position: 'defender', rating: 95, num: 1,
        hand: 'R', style: 'elusive', skillDeltas: [+3, +1, +0, +1, +4, -9],
        special_ability: 'Swordsmanship', ability_effect: 'Exceptional puck handling and interceptions.',
        look: { kind: 'robot', metal: 0xe2e8f0, visor: 0xef4444 }
      },
      {
        player_id: 'banana_guard', name: 'Banana Guard', position: 'goalie', rating: 71, num: 33,
        hand: 'R', style: 'balanced', skillDeltas: [-2, -2, +2, +2],
        look: { kind: 'alien_smooth', skin: 0xfde047 }
      }
    ]
  },

  ice_kingdom: {
    team_id: 'ice_kingdom',
    csv_team_id: 39,
    division: 'land_of_ooo',
    conference: 'Land of Ooo',
    show: 'Adventure Time',
    name: 'Ice Kingdom Penguins',
    team_name: 'Ice Kingdom Penguins',
    home: 'Ice Kingdom',
    short: 'ICE',
    coach: 'Iceclops',
    team_colors: 'Ice blue and white',
    color_1: '#38bdf8',
    jersey: { primary: '#0284c7', secondary: '#e0f2fe', trim: '#1e3a8a', pattern: 'chevron_band' },
    emblem: 'snowflake',
    optional_expansion: false,
    team_notes: 'Great home-ice advantage; Ice King tries to befriend opponents and hates being checked.',
    players: [
      {
        player_id: 'ice_king', name: 'Ice King', position: 'captain', rating: 81, num: 99,
        hand: 'L', style: 'playmaker', skillDeltas: [+1, -6, +4, +4, +5, -8],
        special_ability: 'Frozen Solid', ability_effect: 'Temporarily slows opposing players.',
        look: { kind: 'ice_king', skin: 0x7dd3fc, crown: 0xfacc15 }
      },
      {
        player_id: 'betty_grof', name: 'Betty Grof', position: 'forward', rating: 92, num: 19,
        hand: 'L', style: 'sniper', skillDeltas: [+4, -3, +2, +5, +5, -13],
        look: { kind: 'human', skin: 0xf5d0b5, hair: 0x9a3412 }
      },
      {
        player_id: 'gunter', name: 'Gunter', position: 'defender', rating: 88, num: 4,
        hand: 'R', style: 'elusive', skillDeltas: [+5, -2, +2, +3, +5, -13],
        special_ability: 'Orgalorg', ability_effect: 'Rare, enormous performance boost.',
        build: { heightFt: 4.10, widthScale: 0.90, reachScale: 0.84, mass: 0.94, radius: 2.85 },
        look: { kind: 'penguin' }
      },
      {
        player_id: 'snow_golem', name: 'Snow Golem', position: 'goalie', rating: 87, num: 30,
        hand: 'R', style: 'grinder', skillDeltas: [-4, +6, +5, -7],
        build: { heightFt: 6.60, widthScale: 1.38, reachScale: 1.08, mass: 1.46, radius: 3.55 },
        look: { kind: 'alien_smooth', skin: 0xf8fafc }
      }
    ]
  },

  fire_kingdom: {
    team_id: 'fire_kingdom',
    csv_team_id: 40,
    division: 'land_of_ooo',
    conference: 'Land of Ooo',
    show: 'Adventure Time',
    name: 'Fire Kingdom Inferno',
    team_name: 'Fire Kingdom Inferno',
    home: 'Fire Kingdom',
    short: 'FIRE',
    coach: 'Bun Bun',
    team_colors: 'Orange and crimson',
    color_1: '#f97316',
    jersey: { primary: '#ea580c', secondary: '#991b1b', trim: '#fef08a', pattern: 'chevron_band' },
    emblem: 'flame',
    optional_expansion: false,
    team_notes: 'Aggressive offense and dependable Cinnamon Bun; arena requires extra refrigeration.',
    players: [
      {
        player_id: 'flame_princess', name: 'Flame Princess', position: 'captain', rating: 94, num: 15,
        hand: 'R', style: 'sniper', skillDeltas: [+4, +0, +4, +4, +1, -13],
        special_ability: 'Emotional Combustion', ability_effect: 'Increased aggression when losing.',
        look: { kind: 'flame_elemental', skin: 0xfdba74, hair: 0xf97316 }
      },
      {
        player_id: 'flambo', name: 'Flambo', position: 'forward', rating: 79, num: 6,
        hand: 'R', style: 'elusive', skillDeltas: [+6, -7, -1, +3, +6, -7],
        build: { heightFt: 4.15, widthScale: 0.84, reachScale: 0.80, mass: 0.76, radius: 2.80 },
        look: { kind: 'flame_elemental', skin: 0xf97316, hair: 0xfef08a }
      },
      {
        player_id: 'cinnamon_bun', name: 'Cinnamon Bun', position: 'defender', rating: 88, num: 22,
        hand: 'R', style: 'grinder', skillDeltas: [-2, +5, +3, -1, -10, +5],
        build: { heightFt: 5.90, widthScale: 1.24, reachScale: 0.98, mass: 1.26, radius: 3.50 },
        look: { kind: 'alien_smooth', skin: 0xd97706 }
      },
      {
        player_id: 'flame_king', name: 'Flame King', position: 'goalie', rating: 90, num: 31,
        hand: 'R', style: 'aggressive', skillDeltas: [+2, +3, +1, -6],
        build: { heightFt: 6.50, widthScale: 1.22, reachScale: 1.06, mass: 1.26, radius: 3.55 },
        look: { kind: 'flame_elemental', skin: 0xef4444, hair: 0xf59e0b, crown: 0xfacc15 }
      }
    ]
  },

  nightosphere: {
    team_id: 'nightosphere',
    csv_team_id: 41,
    division: 'land_of_ooo',
    conference: 'Land of Ooo',
    show: 'Adventure Time',
    name: 'Nightosphere Hellraisers',
    team_name: 'Nightosphere Hellraisers',
    home: 'Nightosphere',
    short: 'NGHT',
    coach: 'Schwabl',
    team_colors: 'Black and dark purple',
    color_1: '#18181b',
    jersey: { primary: '#141418', secondary: '#581c87', trim: '#dc2626', pattern: 'armor_trim' },
    emblem: 'vampire',
    optional_expansion: false,
    team_notes: 'Talented but dysfunctional; Marceline takes games lightly, Hunson wants souls, and Ash is disliked.',
    players: [
      {
        player_id: 'marceline', name: 'Marceline', position: 'captain', rating: 95, num: 13,
        hand: 'L', style: 'elusive', skillDeltas: [+4, -2, +2, +3, +4, -11],
        special_ability: 'Vampire Queen', ability_effect: 'Exceptional speed and stamina.',
        look: { kind: 'vampire', skin: 0xcbd5ce, hair: 0x0f172a }
      },
      {
        player_id: 'ash_nightosphere', name: 'Ash', position: 'forward', rating: 83, num: 17,
        hand: 'L', style: 'sniper', skillDeltas: [+3, -4, +2, +4, +4, -9],
        look: { kind: 'vampire', skin: 0xc7d2fe, hair: 0xe2e8f0 }
      },
      {
        player_id: 'hunson_abadeer', name: 'Hunson Abadeer', position: 'defender', rating: 96, num: 66,
        hand: 'R', style: 'aggressive', skillDeltas: [+1, +3, +3, +0, -10, +3],
        special_ability: 'Soul Sucker', ability_effect: "Reduces opposing players' stamina.",
        build: { heightFt: 6.75, widthScale: 1.18, reachScale: 1.10, mass: 1.28, radius: 3.60 },
        look: { kind: 'vampire', skin: 0xcbd5ce, hair: 0x0f172a }
      },
      {
        player_id: 'maja_the_sky_witch', name: 'Maja the Sky Witch', position: 'goalie', rating: 89, num: 34,
        hand: 'L', style: 'elusive', skillDeltas: [+4, +2, +0, -6],
        look: { kind: 'vampire', skin: 0x86efac, hair: 0x581c87 }
      }
    ]
  },

  vampire_court: {
    team_id: 'vampire_court',
    csv_team_id: 42,
    division: 'land_of_ooo',
    conference: 'Land of Ooo',
    show: 'Adventure Time',
    name: 'Vampire Court Predators',
    team_name: 'Vampire Court Predators',
    home: 'Ancient Vampire Court',
    short: 'VAMP',
    coach: 'The Fool',
    team_colors: 'Black and blood red',
    color_1: '#090b0f',
    jersey: { primary: '#090b0f', secondary: '#991b1b', trim: '#fbbf24', pattern: 'royal_yoke' },
    emblem: 'vampire',
    optional_expansion: false,
    team_notes: 'Supernatural speed, strength and regeneration make them formidable in playoffs.',
    players: [
      {
        player_id: 'vampire_king', name: 'Vampire King', position: 'captain', rating: 96, num: 1,
        hand: 'R', style: 'aggressive', skillDeltas: [+2, +3, +3, +1, -12, +3],
        build: { heightFt: 6.70, widthScale: 1.22, reachScale: 1.08, mass: 1.32, radius: 3.58 },
        look: { kind: 'vampire', skin: 0xd97706, hair: 0xfef08a, crown: 0xfacc15 }
      },
      {
        player_id: 'the_empress', name: 'The Empress', position: 'forward', rating: 93, num: 9,
        hand: 'L', style: 'sniper', skillDeltas: [+4, -3, +1, +5, +5, -12],
        look: { kind: 'vampire', skin: 0xe2e8f0, hair: 0x1e293b }
      },
      {
        player_id: 'the_hierophant', name: 'The Hierophant', position: 'defender', rating: 94, num: 4,
        hand: 'R', style: 'grinder', skillDeltas: [+1, +4, +2, +0, -11, +4],
        look: { kind: 'vampire', skin: 0x64748b, hair: 0x0f172a }
      },
      {
        player_id: 'the_moon_vampire', name: 'The Moon', position: 'goalie', rating: 95, num: 30,
        hand: 'L', style: 'balanced', skillDeltas: [+3, +4, +2, -9],
        look: { kind: 'vampire', skin: 0xbae6fd, hair: 0xfef08a }
      }
    ]
  },

  ooo_princesses: {
    team_id: 'ooo_princesses',
    csv_team_id: 43,
    division: 'land_of_ooo',
    conference: 'Land of Ooo',
    show: 'Adventure Time',
    name: 'Ooo Princess Alliance',
    team_name: 'Ooo Princess Alliance',
    home: 'Independent kingdoms',
    short: 'PRNC',
    coach: 'Tree Trunks',
    team_colors: 'Purple and gold',
    color_1: '#9333ea',
    jersey: { primary: '#9333ea', secondary: '#eab308', trim: '#f8fafc', pattern: 'royal_yoke' },
    emblem: 'crown',
    optional_expansion: false,
    team_notes: 'LSP blames teammates, Muscle Princess does the hard work, and Slime Princess covers the net.',
    players: [
      {
        player_id: 'lumpy_space_princess', name: 'Lumpy Space Princess', position: 'captain', rating: 68, num: 99,
        hand: 'R', style: 'aggressive', skillDeltas: [-4, +3, +2, -2, +0, +1],
        special_ability: 'Oh My Glob!', ability_effect: 'Blames teammates after conceding goals.',
        build: { heightFt: 5.20, widthScale: 1.32, reachScale: 0.90, mass: 1.24, radius: 3.45 },
        look: { kind: 'princess', skin: 0xc084fc, hair: 0xa855f7, crown: 0xfde047 }
      },
      {
        player_id: 'wildberry_princess', name: 'Wildberry Princess', position: 'forward', rating: 79, num: 14,
        hand: 'L', style: 'elusive', skillDeltas: [+4, -5, -1, +3, +5, -6],
        build: { heightFt: 4.55, widthScale: 1.08, reachScale: 0.84, mass: 0.92, radius: 3.00 },
        look: { kind: 'princess', skin: 0xf43f5e, hair: 0xbe123c, crown: 0xfacc15 }
      },
      {
        player_id: 'muscle_princess', name: 'Muscle Princess', position: 'defender', rating: 90, num: 55,
        hand: 'R', style: 'grinder', skillDeltas: [-1, +8, +5, -3, -16, +7],
        build: { heightFt: 6.45, widthScale: 1.36, reachScale: 1.06, mass: 1.44, radius: 3.65 },
        look: { kind: 'princess', skin: 0x4ade80, hair: 0x166534, crown: 0xfacc15 }
      },
      {
        player_id: 'slime_princess', name: 'Slime Princess', position: 'goalie', rating: 85, num: 32,
        hand: 'L', style: 'balanced', skillDeltas: [+2, +3, +4, -9],
        look: { kind: 'princess', skin: 0xa3e635, hair: 0x65a30d, crown: 0xfacc15 }
      }
    ]
  },

  castle_lemongrab: {
    team_id: 'castle_lemongrab',
    csv_team_id: 44,
    division: 'land_of_ooo',
    conference: 'Land of Ooo',
    show: 'Adventure Time',
    name: 'Castle Lemongrab Sourheads',
    team_name: 'Castle Lemongrab Sourheads',
    home: 'Lemongrab',
    short: 'LEMN',
    coach: 'Lemon Camel',
    team_colors: 'Yellow and black',
    color_1: '#fde047',
    jersey: { primary: '#facc15', secondary: '#18181b', trim: '#fef9c3', pattern: 'heritage_triple' },
    emblem: 'lemon',
    optional_expansion: false,
    team_notes: 'Every adverse call is unacceptable; enormous goalie, poor locker-room morale.',
    players: [
      {
        player_id: 'earl_of_lemongrab', name: 'Earl of Lemongrab', position: 'captain', rating: 76, num: 12,
        hand: 'R', style: 'aggressive', skillDeltas: [+2, +0, +4, +1, -10, +3],
        special_ability: 'UNACCEPTABLE!', ability_effect: 'Extremely high likelihood of unsportsmanlike conduct penalties.',
        look: { kind: 'lemon', skin: 0xfde047 }
      },
      {
        player_id: 'lemonhope', name: 'Lemonhope', position: 'forward', rating: 81, num: 7,
        hand: 'L', style: 'elusive', skillDeltas: [+6, -6, -1, +4, +6, -9],
        build: { heightFt: 4.65, widthScale: 0.84, reachScale: 0.86, mass: 0.80, radius: 2.90 },
        look: { kind: 'lemon', skin: 0xfef08a }
      },
      {
        player_id: 'lemongrab_2', name: 'Lemongrab 2', position: 'defender', rating: 80, num: 2,
        hand: 'R', style: 'balanced', skillDeltas: [+0, +2, +1, +0, -5, +2],
        look: { kind: 'lemon', skin: 0xfde047 }
      },
      {
        player_id: 'lemonjon', name: 'Lemonjon', position: 'goalie', rating: 92, num: 99,
        hand: 'R', style: 'grinder', skillDeltas: [-5, +6, +5, -6],
        build: { heightFt: 7.05, widthScale: 1.46, reachScale: 1.12, mass: 1.56, radius: 3.55 },
        look: { kind: 'lemon', skin: 0xfacc15 }
      }
    ]
  },

  wizard_city: {
    team_id: 'wizard_city',
    csv_team_id: 45,
    division: 'land_of_ooo',
    conference: 'Land of Ooo',
    show: 'Adventure Time',
    name: 'Wizard City Spellcasters',
    team_name: 'Wizard City Spellcasters',
    home: 'Wizard City',
    short: 'WIZ',
    coach: 'Grand Master Wizard',
    team_colors: 'Violet and silver',
    color_1: '#7c3aed',
    jersey: { primary: '#6d28d9', secondary: '#cbd5e1', trim: '#fde047', pattern: 'chest_sash' },
    emblem: 'wizard',
    optional_expansion: false,
    team_notes: 'Magic Man sabotages his own team, Huntress Wizard excels, and Abracadaniel is ineffective.',
    players: [
      {
        player_id: 'magic_man', name: 'Magic Man', position: 'captain', rating: 93, num: 13,
        hand: 'R', style: 'elusive', skillDeltas: [+5, -3, +2, +4, +6, -14],
        special_ability: 'Magical Mischief', ability_effect: 'Randomly helps or disadvantages either team.',
        look: { kind: 'wizard', skin: 0x86efac, hat: 0xfacc15 }
      },
      {
        player_id: 'huntress_wizard', name: 'Huntress Wizard', position: 'forward', rating: 92, num: 17,
        hand: 'L', style: 'sniper', skillDeltas: [+5, -3, +2, +7, +3, -14],
        look: { kind: 'alien_horned', skin: 0x86efac, hair: 0x16a34a }
      },
      {
        player_id: 'abracadaniel', name: 'Abracadaniel', position: 'defender', rating: 66, num: 3,
        hand: 'L', style: 'playmaker', skillDeltas: [+1, -8, -4, +3, +10, -2],
        special_ability: 'Rainbow Magic', ability_effect: 'Visually impressive but largely ineffective.',
        look: { kind: 'wizard', skin: 0xfbcfe8, hat: 0xa855f7 }
      },
      {
        player_id: 'bufo_wizard', name: 'Bufo', position: 'goalie', rating: 86, num: 30,
        hand: 'R', style: 'balanced', skillDeltas: [+2, +4, +2, -8],
        look: { kind: 'wizard', skin: 0x4ade80, hat: 0x581c87 }
      }
    ]
  },

  cosmic_eternities: {
    team_id: 'cosmic_eternities',
    csv_team_id: 46,
    division: 'land_of_ooo',
    conference: 'Land of Ooo',
    show: 'Adventure Time',
    name: 'Cosmic Dimension Eternities',
    team_name: 'Cosmic Dimension Eternities',
    home: 'Cosmic realms',
    short: 'COSM',
    coach: 'GOLB',
    team_colors: 'Indigo and gold',
    color_1: '#312e81',
    jersey: { primary: '#312e81', secondary: '#eab308', trim: '#f472b6', pattern: 'royal_yoke' },
    emblem: 'cosmic',
    optional_expansion: false,
    team_notes: 'Cosmic beings play out of boredom; Prismo studies games from alternate timelines.',
    players: [
      {
        player_id: 'prismo', name: 'Prismo', position: 'captain', rating: 96, num: 9,
        hand: 'L', style: 'playmaker', skillDeltas: [+2, -3, +1, +3, +3, -6],
        special_ability: 'Wish Master', ability_effect: 'Occasionally reverses a disadvantageous situation.',
        look: { kind: 'alien_smooth', skin: 0xf472b6 }
      },
      {
        player_id: 'party_god', name: 'Party God', position: 'forward', rating: 88, num: 99,
        hand: 'R', style: 'aggressive', skillDeltas: [+3, +3, +4, +1, -14, +3],
        look: { kind: 'jake_dog', skin: 0xe2e8f0, hat: 0xdc2626 }
      },
      {
        player_id: 'death_ooo', name: 'Death', position: 'defender', rating: 96, num: 0,
        hand: 'R', style: 'balanced', skillDeltas: [+1, +2, +1, +1, +1, -6],
        look: { kind: 'lich_skull', skin: 0xf8fafc, hat: 0xd4a84f }
      },
      {
        player_id: 'cosmic_owl', name: 'Cosmic Owl', position: 'goalie', rating: 94, num: 33,
        hand: 'L', style: 'balanced', skillDeltas: [+4, +4, +1, -9],
        build: { heightFt: 6.45, widthScale: 1.18, reachScale: 1.10, mass: 1.18, radius: 3.55 },
        look: { kind: 'alien_smooth', skin: 0xfacc15 }
      }
    ]
  },

  ooo_dungeon: {
    team_id: 'ooo_dungeon',
    csv_team_id: 47,
    division: 'land_of_ooo',
    conference: 'Land of Ooo',
    show: 'Adventure Time',
    name: 'Ooo Dungeon Destroyers',
    team_name: 'Ooo Dungeon Destroyers',
    home: 'Darklands',
    short: 'LICH',
    coach: 'Billy',
    team_colors: 'Charcoal and sickly green',
    color_1: '#1f2937',
    jersey: { primary: '#18202c', secondary: '#84cc16', trim: '#bef264', pattern: 'armor_trim' },
    emblem: 'skull',
    optional_expansion: false,
    team_notes: 'The Lich wants all opponents to cease existing; Me-Mow is tiny and fast.',
    players: [
      {
        player_id: 'the_lich', name: 'The Lich', position: 'captain', rating: 96, num: 13,
        hand: 'R', style: 'aggressive', skillDeltas: [-1, +3, +3, +2, -10, +3],
        special_ability: 'Fall', ability_effect: "Temporarily reduces opposing players' effectiveness.",
        build: { heightFt: 6.85, widthScale: 1.16, reachScale: 1.12, mass: 1.28, radius: 3.58 },
        look: { kind: 'lich_skull', skin: 0xd6d3d1, crown: 0x27272a }
      },
      {
        player_id: 'me_mow', name: 'Me-Mow', position: 'forward', rating: 87, num: 2,
        hand: 'L', style: 'elusive', skillDeltas: [+10, -11, -3, +5, +9, -10],
        build: { heightFt: 3.90, widthScale: 0.72, reachScale: 0.76, mass: 0.66, radius: 2.70 },
        look: { kind: 'jake_dog', skin: 0xf8fafc }
      },
      {
        player_id: 'ricardio', name: 'Ricardio', position: 'defender', rating: 83, num: 14,
        hand: 'L', style: 'playmaker', skillDeltas: [+0, +1, +1, +3, +4, -9],
        look: { kind: 'alien_smooth', skin: 0xdc2626 }
      },
      {
        player_id: 'scorcher', name: 'Scorcher', position: 'goalie', rating: 91, num: 31,
        hand: 'R', style: 'aggressive', skillDeltas: [+4, +3, +0, -7],
        look: { kind: 'flame_elemental', skin: 0x18181b, hair: 0xef4444 }
      }
    ]
  },

  founders_island: {
    team_id: 'founders_island',
    csv_team_id: 48,
    division: 'land_of_ooo',
    conference: 'Land of Ooo',
    show: 'Adventure Time',
    name: 'Founders Island Survivors',
    team_name: 'Founders Island Survivors',
    home: 'Human Islands',
    short: 'FNDR',
    coach: 'Dr. Gross',
    team_colors: 'Navy and turquoise',
    color_1: '#1e3a8a',
    jersey: { primary: '#1e3a8a', secondary: '#14b8a6', trim: '#f8fafc', pattern: 'classic_twin' },
    emblem: 'shield_star',
    optional_expansion: false,
    team_notes: 'Susan is athletic, Minerva anticipates shots computationally, and Martin may abandon the team.',
    players: [
      {
        player_id: 'susan_strong', name: 'Susan Strong', position: 'captain', rating: 92, num: 44,
        hand: 'R', style: 'grinder', skillDeltas: [+1, +7, +4, -2, -16, +6],
        build: { heightFt: 6.50, widthScale: 1.30, reachScale: 1.06, mass: 1.38, radius: 3.60 },
        look: { kind: 'finn_hat', skin: 0xf5d0b5, hatHex: 0x374151 }
      },
      {
        player_id: 'frieda_island', name: 'Frieda', position: 'forward', rating: 84, num: 19,
        hand: 'L', style: 'elusive', skillDeltas: [+4, -3, +1, +3, +4, -9],
        look: { kind: 'human', skin: 0xdfa885, hair: 0x1f2937 }
      },
      {
        player_id: 'martin_mertens', name: 'Martin Mertens', position: 'defender', rating: 72, num: 13,
        hand: 'R', style: 'elusive', skillDeltas: [+5, -3, +0, +1, +5, -8],
        special_ability: 'Abandonment', ability_effect: 'Occasionally disappears from play.',
        look: { kind: 'human', skin: 0xf2c6a6, hair: 0xfacc15, beard: true }
      },
      {
        player_id: 'minerva_campbell', name: 'Minerva Campbell', position: 'goalie', rating: 88, num: 30,
        hand: 'L', style: 'balanced', skillDeltas: [+3, +5, +2, -10],
        look: { kind: 'human', skin: 0xf5d0b5, hair: 0xfacc15 }
      }
    ]
  }
};

export const FUTURAMA_FRANCHISE_IDS = Object.freeze(
  Object.keys(EXPANSION_FRANCHISE_TEAMS).filter(id => EXPANSION_FRANCHISE_TEAMS[id].division === 'futurama')
);
export const STAR_TREK_FRANCHISE_IDS = Object.freeze(
  Object.keys(EXPANSION_FRANCHISE_TEAMS).filter(id => EXPANSION_FRANCHISE_TEAMS[id].division === 'star_trek')
);
export const MEDICAL_FRANCHISE_IDS = Object.freeze(
  Object.keys(EXPANSION_FRANCHISE_TEAMS).filter(id => EXPANSION_FRANCHISE_TEAMS[id].division === 'medical')
);
export const LAND_OF_OOO_FRANCHISE_IDS = Object.freeze(
  Object.keys(EXPANSION_FRANCHISE_TEAMS).filter(id => EXPANSION_FRANCHISE_TEAMS[id].division === 'land_of_ooo')
);

export const LEAGUE_DIVISIONS = Object.freeze([
  Object.freeze({
    id: 'middle_earth',
    label: 'Middle-earth (LOTR)',
    short: 'LOTR',
    icon: '💍',
    defaultEnabled: true,
    mutuallyExclusiveWith: 'lotr_colors',
    teamIds: LOTR_FRANCHISE_IDS
  }),
  Object.freeze({
    id: 'lotr_colors',
    label: 'LOTR Color Teams',
    short: 'CLR',
    icon: '🎨',
    defaultEnabled: false,
    mutuallyExclusiveWith: 'middle_earth',
    teamIds: LOTR_COLOR_TEAM_IDS
  }),
  Object.freeze({
    id: 'futurama',
    label: 'Futurama',
    short: 'FUT',
    icon: '🚀',
    defaultEnabled: false,
    teamIds: FUTURAMA_FRANCHISE_IDS
  }),
  Object.freeze({
    id: 'star_trek',
    label: 'Star Trek',
    short: 'TREK',
    icon: '🖖',
    defaultEnabled: false,
    teamIds: STAR_TREK_FRANCHISE_IDS
  }),
  Object.freeze({
    id: 'medical',
    label: 'Medical (House & Scrubs)',
    short: 'MED',
    icon: '🩺',
    defaultEnabled: false,
    teamIds: MEDICAL_FRANCHISE_IDS
  }),
  Object.freeze({
    id: 'land_of_ooo',
    label: 'Land of Ooo (Adventure Time)',
    short: 'OOO',
    icon: '⚔️',
    defaultEnabled: false,
    teamIds: LAND_OF_OOO_FRANCHISE_IDS
  })
]);

export const DEFAULT_ENABLED_DIVISIONS = Object.freeze(['middle_earth']);

export const ALL_FRANCHISE_ORDER = Object.freeze(
  LEAGUE_DIVISIONS.flatMap(d => d.teamIds)
);

const _DIV_BY_ID = new Map(LEAGUE_DIVISIONS.map(d => [d.id, d]));
const _DIV_BY_TEAM = new Map();
for (const d of LEAGUE_DIVISIONS) {
  for (const tid of d.teamIds) _DIV_BY_TEAM.set(tid, d);
}

const _DIV_ALIASES = {
  lotr: 'middle_earth',
  'middle-earth': 'middle_earth',
  middleearth: 'middle_earth',
  middle_earth: 'middle_earth',
  lotr_colors: 'lotr_colors',
  'lotr-colors': 'lotr_colors',
  lotrcolors: 'lotr_colors',
  fellowship_colors: 'lotr_colors',
  color_teams: 'lotr_colors',
  colors: 'lotr_colors',
  futurama: 'futurama',
  startrek: 'star_trek',
  'star-trek': 'star_trek',
  star_trek: 'star_trek',
  medical: 'medical',
  ooo: 'land_of_ooo',
  'land-of-ooo': 'land_of_ooo',
  landofooo: 'land_of_ooo',
  land_of_ooo: 'land_of_ooo',
  adventure_time: 'land_of_ooo'
};

export function normalizeDivisionId(raw) {
  const k = String(raw || '').toLowerCase().trim();
  const mapped = _DIV_ALIASES[k] || k;
  return _DIV_BY_ID.has(mapped) ? mapped : null;
}

export function getConflictingDivision(divId) {
  const id = normalizeDivisionId(divId);
  const obj = id ? _DIV_BY_ID.get(id) : null;
  return (obj && obj.mutuallyExclusiveWith) || null;
}

export function canSelectDivision(activeDivs, candidateId) {
  const normId = normalizeDivisionId(candidateId);
  if (!normId) return { allowed: false, blockedBy: null, blockedByLabel: null };
  const enabled = new Set(normalizeEnabledDivisions(activeDivs));
  const conflict = getConflictingDivision(normId);
  if (conflict && enabled.has(conflict)) {
    const cObj = _DIV_BY_ID.get(conflict);
    return {
      allowed: false,
      blockedBy: conflict,
      blockedByLabel: cObj ? cObj.label : conflict
    };
  }
  return { allowed: true, blockedBy: null, blockedByLabel: null };
}

/**
 * Returns all non-conflicting divisions (keeping whichever LOTR variant is currently active,
 * defaulting to `middle_earth`, plus all expansion divisions) so "All Divisions" never duplicates LOTR players.
 */
export function getAllNonConflictingDivisions(currentDivs = DEFAULT_ENABLED_DIVISIONS) {
  const cur = new Set(normalizeEnabledDivisions(currentDivs));
  const lotrChoice = cur.has('lotr_colors') && !cur.has('middle_earth') ? 'lotr_colors' : 'middle_earth';
  return LEAGUE_DIVISIONS
    .filter(d => (d.id !== 'middle_earth' && d.id !== 'lotr_colors') || d.id === lotrChoice)
    .map(d => d.id);
}

/**
 * Normalizes an array of division IDs in canonical `LEAGUE_DIVISIONS` order.
 * Enforces mutual exclusion between `middle_earth` and `lotr_colors` (never allowing both simultaneously)
 * and guarantees at least one division is enabled — falling back to `['middle_earth']` (LOTR only).
 */
export function normalizeEnabledDivisions(divIds, fallback = DEFAULT_ENABLED_DIVISIONS) {
  const set = new Set();
  if (Array.isArray(divIds)) {
    for (const raw of divIds) {
      const id = normalizeDivisionId(raw);
      if (id) set.add(id);
    }
  }
  // Enforce mutual exclusion: original Middle-earth (LOTR) and LOTR Color Teams share players, so both cannot be active at once
  if (set.has('middle_earth') && set.has('lotr_colors')) {
    set.delete('lotr_colors');
  }
  if (set.size === 0 && Array.isArray(fallback)) {
    for (const raw of fallback) {
      const id = normalizeDivisionId(raw);
      if (id) set.add(id);
    }
    if (set.has('middle_earth') && set.has('lotr_colors')) {
      set.delete('lotr_colors');
    }
  }
  if (set.size === 0) set.add('middle_earth');
  return LEAGUE_DIVISIONS.filter(d => set.has(d.id)).map(d => d.id);
}

export function getTeamIdsForDivisions(divIds) {
  const enabled = new Set(normalizeEnabledDivisions(divIds));
  const out = [];
  for (const d of LEAGUE_DIVISIONS) {
    if (enabled.has(d.id)) out.push(...d.teamIds);
  }
  return out;
}

export function getDivisionForTeam(teamId) {
  return _DIV_BY_TEAM.get(String(teamId || '').toLowerCase().trim()) || null;
}

export const EXPANSION_PLAYER_LOOKS = {};
for (const ft of Object.values(EXPANSION_FRANCHISE_TEAMS)) {
  for (const p of ft.players) {
    const k1 = String(p.player_id || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
    const k2 = String(p.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
    if (p.look) {
      if (k1) EXPANSION_PLAYER_LOOKS[k1] = p.look;
      if (k2 && !EXPANSION_PLAYER_LOOKS[k2]) EXPANSION_PLAYER_LOOKS[k2] = p.look;
    }
  }
}
