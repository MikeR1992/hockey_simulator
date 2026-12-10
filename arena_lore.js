// ============================================================================
// arena_lore.js — Home Arena Names, Mascots, Concourse Fare & Broadcast Metadata
// ============================================================================
// Pure ES module (zero DOM / Three.js imports) shared by `arena_environments.js`,
// `pregame.js`, `cutscenes.js`, and `commentary.js`.

export const ARENA_THEMES = {
  moria: {
    id: 'moria',
    arenaName: 'Khazad-dûm Pillared Coliseum',
    region: 'Dwarrowdelf • Misty Mountains',
    capacity: '19,400',
    arch: 'dwarven_pillars',
    wallHex: 0x161922,
    pillarHex: 0x2c3240,
    accentHex: 0xfbbf24,
    glowHex: 0xf97316,
    skyTopHex: 0x090d1a,
    groundHex: 0x1e2430,
    waterHex: 0x0f2942,
    skyIntroPbp: 'Live high above the Misty Mountains, welcome inside the cavernous stone gates of Khazad-dûm Pillared Coliseum in Moria!',
    skyIntroColor: 'Carved straight into living mountain rock — those towering Dwarven pillars behind the benches trap every ounce of crowd noise right on the ice!',
    mascot: {
      name: 'Durin the Cave-Badger',
      shortBadge: 'DURIN THE BADGER',
      kind: 'badger',
      furHex: 0x334155,
      accentHex: 0xfbbf24
    },
    food: {
      standLabel: "DURIN'S DEEP HEARTH PIES",
      signatureItem: 'Smoked Cavern-Mushroom & Malt-Braised Mutton Hand-Pies',
      menuSub: 'HOT HEARTH PIES • DARK STOUT',
      interiorPbp: 'Inside the bowl, home mascot Durin the Cave-Badger is firing up the glass seats right in front of Durin’s Deep Hearth Pies!',
      interiorColor: 'You have not lived until you have tried their smoked cavern-mushroom and malt-braised mutton hand-pies fresh out of the stone ovens between periods!'
    }
  },
  erebor: {
    id: 'erebor',
    arenaName: 'Great Forge Arena of Erebor',
    region: 'The Lonely Mountain • Rhovanion',
    capacity: '20,200',
    arch: 'dwarven_forge',
    wallHex: 0x1c1917,
    pillarHex: 0x3b332b,
    accentHex: 0xf59e0b,
    glowHex: 0xf97316,
    skyTopHex: 0x0c1428,
    groundHex: 0x292524,
    waterHex: 0x164e63,
    skyIntroPbp: 'From the shadow of the Lonely Mountain, welcome to the Great Forge Arena of Erebor!',
    skyIntroColor: 'You can feel the heat of the royal smelters in the concourse while keeping a fast, crisp sheet of ice down in the bowl.',
    mascot: {
      name: 'Clink the Golden Raven',
      shortBadge: 'CLINK THE RAVEN',
      kind: 'raven',
      furHex: 0x1e293b,
      accentHex: 0xf59e0b
    },
    food: {
      standLabel: 'ROYAL SMELTER SMOKEHOUSE',
      signatureItem: 'Cram-Crusted Honey-Glazed Boar Ribs',
      menuSub: 'FORGE RIBS • SPICED CRAM',
      interiorPbp: 'There is Erebor mascot Clink the Golden Raven flapping along the glass below the Royal Smelter Smokehouse!',
      interiorColor: 'Fans line up two tiers deep for those cram-crusted honey-glazed boar ribs — smoked right over Lonely Mountain forge coals!'
    }
  },
  thorinshall: {
    id: 'thorinshall',
    arenaName: "Thorin's Hall Hammer Rink",
    region: 'Ered Luin • Blue Mountains',
    capacity: '17,800',
    arch: 'dwarven_pillars',
    wallHex: 0x0f1e2e,
    pillarHex: 0x263c54,
    accentHex: 0xcbd5e1,
    glowHex: 0xf59e0b,
    skyTopHex: 0x0b172a,
    groundHex: 0x1e293b,
    waterHex: 0x1d4ed8,
    skyIntroPbp: "High in the Blue Mountains of western Eriador, welcome to Thorin's Hall Hammer Rink!",
    skyIntroColor: 'Silver-inlaid Ered Luin stone pillars surround every seat in the house — one of the toughest road buildings in the league.',
    mascot: {
      name: 'Bram the Blue-Mountain Ram',
      shortBadge: 'BRAM THE RAM',
      kind: 'ram',
      furHex: 0x94a3b8,
      accentHex: 0x38bdf8
    },
    food: {
      standLabel: 'SILVER-VEIN PASTY CO.',
      signatureItem: 'Ered Luin Pepper-Beef Pasties & Hot Spiced Mead',
      menuSub: 'MINER PASTIES • HOT MEAD',
      interiorPbp: 'Down by the plexiglass, Thorin’s Hall mascot Bram the Blue-Mountain Ram is banging his foam hammer right beneath Silver-Vein Pasty Company!',
      interiorColor: 'Those Ered Luin pepper-beef pasties with a mug of hot spiced mead are mandatory winter hockey fuel up here in the Blue Mountains.'
    }
  },
  ironhills: {
    id: 'ironhills',
    arenaName: 'Ironworks Foundry Coliseum',
    region: 'The Iron Hills • Eastern Rhovanion',
    capacity: '18,600',
    arch: 'dwarven_forge',
    wallHex: 0x211510,
    pillarHex: 0x43281c,
    accentHex: 0xd97706,
    glowHex: 0xef4444,
    skyTopHex: 0x161118,
    groundHex: 0x3b2316,
    waterHex: 0x1e293b,
    skyIntroPbp: 'Live from the rugged eastern crags of the Iron Hills, welcome to Ironworks Foundry Coliseum!',
    skyIntroColor: 'Riveted iron girders and glowing foundry braziers overhead — built for bruising, heavy-checking hockey.',
    mascot: {
      name: 'Grimhorn the Iron War-Boar',
      shortBadge: 'GRIMHORN WAR-BOAR',
      kind: 'boar',
      furHex: 0x78350f,
      accentHex: 0xf59e0b
    },
    food: {
      standLabel: 'FOUNDRY SKILLET GRILL',
      signatureItem: 'Cast-Iron Skillet Sausages & Forge-Charred Onions',
      menuSub: 'SKILLET BRATS • CHARRED ONIONS',
      interiorPbp: 'Inside Ironworks Coliseum, mascot Grimhorn the Iron War-Boar is pumping up the lower bowl beneath the Foundry Skillet Grill!',
      interiorColor: 'You can smell those sizzling cast-iron skillet sausages and forge-charred onions all the way up here in the broadcast gondola!'
    }
  },
  rivendell: {
    id: 'rivendell',
    arenaName: 'Imladris Waterfall Pavilion',
    region: 'Valley of Rivendell • Bruinen Gorge',
    capacity: '16,500',
    arch: 'elven_sanctuary',
    wallHex: 0x0f2537,
    pillarHex: 0x94a3b8,
    accentHex: 0x38bdf8,
    glowHex: 0xe0f2fe,
    skyTopHex: 0x0c1e38,
    groundHex: 0x14332b,
    waterHex: 0x0284c7,
    skyIntroPbp: 'Sweeping down through the misty waterfalls of the Bruinen gorge, welcome to Imladris Waterfall Pavilion in Rivendell!',
    skyIntroColor: 'Graceful Elven colonnades and starlight rafters — arguably the most breathtaking hockey venue anywhere in Middle-earth.',
    mascot: {
      name: 'Starwing the Silver Stag',
      shortBadge: 'STARWING THE STAG',
      kind: 'stag',
      furHex: 0xcbd5e1,
      accentHex: 0x38bdf8
    },
    food: {
      standLabel: 'HOMELY HOUSE CONFECTIONS',
      signatureItem: 'Warm Honey-Fig Tartlets & Sparkling Miruvor Cordial',
      menuSub: 'FIG TARTLETS • MIRUVOR TONIC',
      interiorPbp: 'A look inside the pavilion at Rivendell’s mascot Starwing the Silver Stag greeting fans below Homely House Confections!',
      interiorColor: 'No greasy stadium nachos in Elrond’s building — warm honey-fig tartlets and sparkling Miruvor cordial keep this crowd energized!'
    }
  },
  lindon: {
    id: 'lindon',
    arenaName: 'Grey Havens Silver Harbor Rink',
    region: 'Gulf of Lune • Lindon Coast',
    capacity: '17,100',
    arch: 'elven_sanctuary',
    wallHex: 0x132238,
    pillarHex: 0xcbd5e1,
    accentHex: 0x60a5fa,
    glowHex: 0xf8fafc,
    skyTopHex: 0x0b1d3a,
    groundHex: 0x1e293b,
    waterHex: 0x0369a1,
    skyIntroPbp: 'Along the shimmering silver shores of the Gulf of Lune, welcome to Grey Havens Silver Harbor Rink in Lindon!',
    skyIntroColor: 'Sea-stone Elven arches and swan-ship rafters right beside the harbor — fast ice and crisp coastal air tonight.',
    mascot: {
      name: 'Pipper the Sea-Swan',
      shortBadge: 'PIPPER SEA-SWAN',
      kind: 'swan',
      furHex: 0xf1f5f9,
      accentHex: 0x38bdf8
    },
    food: {
      standLabel: 'HARBOR QUAY SEAFOOD',
      signatureItem: 'Crisp Gulf-of-Lune Sea-Salted Cod & Lemon Herb Flatbread',
      menuSub: 'CRISPY HARBOR COD • HERB BREAD',
      interiorPbp: 'Checking inside the harbor bowl — Lindon mascot Pipper the Sea-Swan is waving to the faithful beneath Harbor Quay Seafood!',
      interiorColor: 'Right off Círdan’s fishing boats — crisp Gulf-of-Lune sea-salted cod on warm lemon-herb flatbread is the undisputed fan favorite here.'
    }
  },
  lothlorien: {
    id: 'lothlorien',
    arenaName: 'Caras Galadhon Mallorn Dome',
    region: 'Heart of the Golden Wood • Lothlórien',
    capacity: '17,900',
    arch: 'woodland_canopy',
    wallHex: 0x13261b,
    pillarHex: 0x9ca3af,
    accentHex: 0xfacc15,
    glowHex: 0xfef08a,
    skyTopHex: 0x0e1f26,
    groundHex: 0x2d3a19,
    waterHex: 0x0ea5e9,
    skyIntroPbp: 'Soaring above the golden canopy of Lothlórien, welcome to the Caras Galadhon Mallorn Dome!',
    skyIntroColor: 'Living silver Mallorn trunks rise behind the seating bowl to support a golden-leafed stadium roof — pure magic on skates.',
    mascot: {
      name: 'Mallorny the Golden Squirrel',
      shortBadge: 'MALLORNY SQUIRREL',
      kind: 'squirrel',
      furHex: 0xd97706,
      accentHex: 0xfacc15
    },
    food: {
      standLabel: 'GALADHRIM WAYBREAD BAKERY',
      signatureItem: 'Toasted Cinnamon Lembas Waffles & Golden-Wood Nectar',
      menuSub: 'LEMBAS WAFFLES • GOLD NECTAR',
      interiorPbp: 'Down by the glass, Lothlórien’s beloved mascot Mallorny the Golden Squirrel is dancing beneath the Galadhrim Waybread Bakery!',
      interiorColor: 'One bite of those toasted cinnamon Lembas waffles allegedly sustains a hockey fan through quadruple overtime, yet everybody still orders two!'
    }
  },
  mirkwood: {
    id: 'mirkwood',
    arenaName: 'Woodland Realm Cavern Gardens',
    region: 'Northern Greenwood • Mirkwood',
    capacity: '17,200',
    arch: 'woodland_canopy',
    wallHex: 0x102116,
    pillarHex: 0x4a3520,
    accentHex: 0x84cc16,
    glowHex: 0xf59e0b,
    skyTopHex: 0x081712,
    groundHex: 0x132a18,
    waterHex: 0x0f766e,
    skyIntroPbp: 'Deep beneath the misty boughs of Northern Greenwood, welcome to Woodland Realm Cavern Gardens in Mirkwood!',
    skyIntroColor: 'Ancient carved oak arches and glowing woodland lanterns — visiting skaters say the shadows play tricks on your peripheral vision!',
    mascot: {
      name: 'Thistle the White Hart',
      shortBadge: 'THISTLE WHITE HART',
      kind: 'stag',
      furHex: 0xf8fafc,
      accentHex: 0x84cc16
    },
    food: {
      standLabel: "THRANDUIL'S CELLAR GRILL",
      signatureItem: 'Rosemary Woodland Venison Skewers & Dorwinion Red Cider',
      menuSub: 'VENISON SKEWERS • DORWINION CIDER',
      interiorPbp: 'Inside the Cavern Gardens, Mirkwood mascot Thistle the White Hart leaps along the boards in front of Thranduil’s Cellar Grill!',
      interiorColor: 'Roasted rosemary venison skewers paired with a goblet of vintage Dorwinion red cider — Thranduil insists on top-shelf concessions!'
    }
  },
  minastirith: {
    id: 'minastirith',
    arenaName: 'White Tower Citadel Coliseum',
    region: 'Minas Tirith • Pelennor, Gondor',
    capacity: '21,500',
    arch: 'gondor_citadel',
    wallHex: 0x172030,
    pillarHex: 0xd6d3d1,
    accentHex: 0xe2e8f0,
    glowHex: 0x93c5fd,
    skyTopHex: 0x0b162c,
    groundHex: 0x293529,
    waterHex: 0x1d4ed8,
    skyIntroPbp: 'From the gleaming seven-tiered walls beneath Mount Mindolluin, welcome to White Tower Citadel Coliseum in Minas Tirith!',
    skyIntroColor: 'Soaring white marble Numenorean arches and the banners of the Stewards and Kings — the grandest cathedral of hockey in Gondor.',
    mascot: {
      name: 'Pinnacle the White Eagle',
      shortBadge: 'PINNACLE EAGLE',
      kind: 'eagle',
      furHex: 0xe2e8f0,
      accentHex: 0xfbbf24
    },
    food: {
      standLabel: 'CITADEL STEAK & PRETZEL',
      signatureItem: 'Pelennor Garlic-Butter Steak Sandwiches & White-Tree Pretzels',
      menuSub: 'GARLIC STEAK ROLLS • SALT PRETZELS',
      interiorPbp: 'Inside the Citadel bowl, Minas Tirith mascot Pinnacle the White Eagle spreads his wings below Citadel Steak and Pretzel!',
      interiorColor: 'Those Pelennor garlic-butter steak sandwiches and giant salted pretzels shaped like the White Tree of Gondor sell out every single night!'
    }
  },
  osgiliath: {
    id: 'osgiliath',
    arenaName: 'Dome of Stars Riverfront Arena',
    region: 'Osgiliath • Great River Anduin',
    capacity: '19,000',
    arch: 'gondor_citadel',
    wallHex: 0x0f1d33,
    pillarHex: 0x94a3b8,
    accentHex: 0x3b82f6,
    glowHex: 0xfbbf24,
    skyTopHex: 0x0a162b,
    groundHex: 0x1e293b,
    waterHex: 0x0284c7,
    skyIntroPbp: 'Right on the banks of the Great River Anduin, welcome to the Dome of Stars Riverfront Arena in Osgiliath!',
    skyIntroColor: 'Great stone bridge arches frame the upper concourse under a starry vaulted dome — electric atmosphere on the river tonight.',
    mascot: {
      name: 'Astor the Star-Hound',
      shortBadge: 'ASTOR STAR-HOUND',
      kind: 'hound',
      furHex: 0x64748b,
      accentHex: 0x60a5fa
    },
    food: {
      standLabel: 'DOME OF STARS KITCHEN',
      signatureItem: 'Crisp Anduin Peppered Trout Rolls & Ithilien Herb Fries',
      menuSub: 'ANDUIN TROUT ROLLS • HERB FRIES',
      interiorPbp: 'Down rinkside in Osgiliath, mascot Astor the Star-Hound leads the chant right in front of the Dome of Stars Kitchen!',
      interiorColor: 'Fresh Anduin peppered river-trout rolls with crispy Ithilien rosemary-sage fries — easily the finest riverfront fare in Gondor!'
    }
  },
  rohan: {
    id: 'rohan',
    arenaName: 'Meduseld Golden Hall Pavilion',
    region: 'Edoras • Plains of the Riddermark',
    capacity: '18,400',
    arch: 'rohan_meadhall',
    wallHex: 0x162419,
    pillarHex: 0x92622a,
    accentHex: 0xeab308,
    glowHex: 0xfde047,
    skyTopHex: 0x0d1d22,
    groundHex: 0x263f1e,
    waterHex: 0x0369a1,
    skyIntroPbp: 'Atop the windswept green hill of Edoras, welcome to Meduseld Golden Hall Pavilion in Rohan!',
    skyIntroColor: 'Thatched golden roof trusses and carved horse-lord pillars — when this Riddermark crowd stomps their boots, the whole timber hall shakes!',
    mascot: {
      name: 'Thunderhoof the Golden Stallion',
      shortBadge: 'THUNDERHOOF',
      kind: 'stallion',
      furHex: 0xf59e0b,
      accentHex: 0x16a34a
    },
    food: {
      standLabel: 'MEDUSELD ROAST HOUSE',
      signatureItem: 'Westfold Smoked Brisket Trenchers & Golden Hall Honey-Ale',
      menuSub: 'SMOKED BRISKET • HONEY-ALE',
      interiorPbp: 'Inside the Golden Hall, Rohan mascot Thunderhoof the Stallion is stomping up a storm below the Meduseld Roast House!',
      interiorColor: 'Thick-sliced Westfold smoked brisket served on sourdough trenchers with Golden Hall honey-ale — pure Riddermark comfort food!'
    }
  },
  hobbiton: {
    id: 'hobbiton',
    arenaName: 'Bywater Shire Barn Pavilion',
    region: 'Hobbiton • Westfarthing, The Shire',
    capacity: '14,800',
    arch: 'shire_pavilion',
    wallHex: 0x1a2617,
    pillarHex: 0x6b4423,
    accentHex: 0x4ade80,
    glowHex: 0xfbbf24,
    skyTopHex: 0x0f2128,
    groundHex: 0x22471d,
    waterHex: 0x0284c7,
    skyIntroPbp: 'Nestled among the lush green hills and round doors of the Westfarthing, welcome to Bywater Shire Barn Pavilion in Hobbiton!',
    skyIntroColor: 'Warm oak rafters, festive lanterns, and round green suite doors — plus the finest intermission pies anywhere in the league!',
    mascot: {
      name: 'Barnaby the Bywater Hedgehog',
      shortBadge: 'BARNABY HEDGEHOG',
      kind: 'hedgehog',
      furHex: 0x92400e,
      accentHex: 0x4ade80
    },
    food: {
      standLabel: 'GREEN DRAGON PANTRY',
      signatureItem: 'Second-Breakfast Bacon & Cheddar Seed-Cakes with Hot Cider',
      menuSub: 'BACON SEED-CAKES • APPLE CIDER',
      interiorPbp: 'Look inside the Shire Barn — Hobbiton mascot Barnaby the Hedgehog is waving to the crowd beneath the Green Dragon Pantry!',
      interiorColor: 'Hobbits treat every intermission like second dinner — warm bacon-and-cheddar seed-cakes with spiced Bywater cider are unbeatable!'
    }
  },
  buckland: {
    id: 'buckland',
    arenaName: 'Brandyhall Riverbank Rink',
    region: 'Buckland • Brandywine River',
    capacity: '15,200',
    arch: 'shire_pavilion',
    wallHex: 0x1c1a14,
    pillarHex: 0x5c3d1e,
    accentHex: 0xeab308,
    glowHex: 0xf59e0b,
    skyTopHex: 0x101c24,
    groundHex: 0x1e3a1a,
    waterHex: 0x0369a1,
    skyIntroPbp: 'Just across the Brandywine River beside the Old Forest hedge, welcome to Brandyhall Riverbank Rink in Buckland!',
    skyIntroColor: 'Tight sightlines right on top of the glass — the Bounders faithful pack those timber bleachers to the rafters.',
    mascot: {
      name: 'Ferryman Bucky the Otter',
      shortBadge: 'BUCKY THE OTTER',
      kind: 'otter',
      furHex: 0x78350f,
      accentHex: 0xfacc15
    },
    food: {
      standLabel: 'BRANDYWINE MUSHROOM GRILL',
      signatureItem: "Farmer Maggot's Butter-Fried Mushrooms & Buckland Cheddar Melts",
      menuSub: 'FRIED MUSHROOMS • CHEDDAR MELTS',
      interiorPbp: 'Inside Brandyhall Rink, Buckland mascot Ferryman Bucky the Otter is firing up the bleachers below the Brandywine Mushroom Grill!',
      interiorColor: 'Farmer Maggot supplies the concourse personally — skillets of butter-fried mushrooms piled onto toasted Buckland cheddar melts!'
    }
  },
  micheldelving: {
    id: 'micheldelving',
    arenaName: 'White Downs Mathom Coliseum',
    region: 'Michel Delving • Westfarthing',
    capacity: '15,900',
    arch: 'shire_pavilion',
    wallHex: 0x1e1829,
    pillarHex: 0xcbd5e1,
    accentHex: 0xa855f7,
    glowHex: 0xfde047,
    skyTopHex: 0x13162b,
    groundHex: 0x2b3d22,
    waterHex: 0x0284c7,
    skyIntroPbp: 'From the chalk-white hills of the Shire capital, welcome to White Downs Mathom Coliseum in Michel Delving!',
    skyIntroColor: 'Chalk-stone Shire arches and royal violet banners — always a lively crowd in the Mayor’s hometown building.',
    mascot: {
      name: 'Mayor Pips the Chalk-Downs Rabbit',
      shortBadge: 'MAYOR PIPS RABBIT',
      kind: 'rabbit',
      furHex: 0xe2e8f0,
      accentHex: 0xa855f7
    },
    food: {
      standLabel: "MAYOR'S BANQUET PIES",
      signatureItem: 'White Downs Double-Crust Steak & Ale Pot-Pies',
      menuSub: 'DOUBLE-CRUST PIES • SHIRE CUSTARD',
      interiorPbp: 'Checking inside Mathom Coliseum — mascot Mayor Pips the Rabbit tips his purple top-hat in front of Mayor’s Banquet Pies!',
      interiorColor: 'Nobody leaves Michel Delving hungry — their flaky double-crust steak and ale pot-pies are practically a civic institution!'
    }
  },
  breeland: {
    id: 'breeland',
    arenaName: 'Prancing Pony Crossroads Rink',
    region: 'Bree-hill • Great East Road',
    capacity: '16,100',
    arch: 'shire_pavilion',
    wallHex: 0x211912,
    pillarHex: 0x694320,
    accentHex: 0xd97706,
    glowHex: 0xfbbf24,
    skyTopHex: 0x121824,
    groundHex: 0x28331e,
    waterHex: 0x1e3a5f,
    skyIntroPbp: 'At the bustling crossroads of the Greenway and the Great East Road, welcome to Prancing Pony Crossroads Rink in Breeland!',
    skyIntroColor: 'Men, Hobbits, Dwarves, and Rangers packed shoulder-to-shoulder under heavy tavern-timber rafters — rowdy Bree hockey weather!',
    mascot: {
      name: 'Bill the Prancing Pony',
      shortBadge: 'BILL THE PONY',
      kind: 'stallion',
      furHex: 0x9a3412,
      accentHex: 0xfbbf24
    },
    food: {
      standLabel: 'PRANCING PONY CONCESSIONS',
      signatureItem: "Barliman's Cheddar Ploughman's Loaf & Pint-Sized Blackberry Tarts",
      menuSub: 'PLOUGHMAN LOAF • PONY PINTS',
      interiorPbp: 'Inside Crossroads Rink, Breeland mascot Bill the Prancing Pony gets the crowd roaring beneath Prancing Pony Concessions!',
      interiorColor: 'Barliman Butterbur runs the arena kitchen himself — warm cheddar ploughman’s loaves and yes, it comes in pints!'
    }
  },
  dale: {
    id: 'dale',
    arenaName: 'Royal Bell-Tower Ice Hall',
    region: 'Kingdom of Dale • Beneath Erebor',
    capacity: '18,100',
    arch: 'laketown_guildhall',
    wallHex: 0x241416,
    pillarHex: 0x7c4d2b,
    accentHex: 0xef4444,
    glowHex: 0xfbbf24,
    skyTopHex: 0x111829,
    groundHex: 0x292d24,
    waterHex: 0x0369a1,
    skyIntroPbp: 'With the golden market bells ringing in the valley below Erebor, welcome to Royal Bell-Tower Ice Hall in Dale!',
    skyIntroColor: 'Steep guildhall balconies and crimson royal banners — Dale’s rebuilt arena is a jewel of the North.',
    mascot: {
      name: 'Bells the Song-Thrush',
      shortBadge: 'BELLS THE THRUSH',
      kind: 'thrush',
      furHex: 0x78350f,
      accentHex: 0xef4444
    },
    food: {
      standLabel: 'BELL-TOWER MARKET SWEETS',
      signatureItem: 'Warm Honey-Spiced Cram Cakes & Roasted Toymaker Almonds',
      menuSub: 'HONEY CRAM CAKES • ROAST ALMONDS',
      interiorPbp: 'Inside the Ice Hall, Dale’s mascot Bells the Song-Thrush rings the rally bell right below Bell-Tower Market Sweets!',
      interiorColor: 'The whole upper concourse smells like warm honey-spiced cram cakes and cinnamon-roasted almonds straight from Dale’s famous market!'
    }
  },
  laketown: {
    id: 'laketown',
    arenaName: 'Esgaroth Long-Lake Pier Gardens',
    region: 'Lake-Town • Waters of the Long Lake',
    capacity: '16,800',
    arch: 'laketown_guildhall',
    wallHex: 0x0f2226,
    pillarHex: 0x5c4028,
    accentHex: 0x14b8a6,
    glowHex: 0xf59e0b,
    skyTopHex: 0x091a26,
    groundHex: 0x13333d,
    waterHex: 0x0e7490,
    skyIntroPbp: 'Built on giant oak pilings right out over the misty waters of the Long Lake, welcome to Esgaroth Pier Gardens in Lake-Town!',
    skyIntroColor: 'Ship-timber trusses and glowing oil lanterns swaying above the rink — there is no waterfront barn quite like Lake-Town!',
    mascot: {
      name: 'Barnacle the Long-Lake Walrus',
      shortBadge: 'BARNACLE WALRUS',
      kind: 'walrus',
      furHex: 0x64748b,
      accentHex: 0x14b8a6
    },
    food: {
      standLabel: 'PIER 7 CHOWDER HOUSE',
      signatureItem: 'Steaming Smoked Lake-Salmon Chowder in Sourdough Bread Bowls',
      menuSub: 'SALMON CHOWDER • BREAD BOWLS',
      interiorPbp: 'Look rinkside at Esgaroth Pier Gardens — mascot Barnacle the Long-Lake Walrus waves his flippers beneath Pier 7 Chowder House!',
      interiorColor: 'On a chilly night over the Long Lake, nothing beats a steaming sourdough bread bowl of smoked Esgaroth salmon chowder!'
    }
  }
};

// Map standalone Test/Preset team keys to fitting Middle-earth arenas
const STANDALONE_ARENA_ALIASES = {
  gondor: 'minastirith',
  shire: 'hobbiton',
  isengard: 'ironhills',
  mordor: 'moria',
  blue: 'rivendell',
  red: 'minastirith',
  green: 'rohan',
  gold: 'lothlorien',
  purple: 'moria',
  orange: 'erebor',
  teal: 'laketown',
  white: 'lindon'
};

export function getArenaTheme(teamIdRaw) {
  const key = String(teamIdRaw || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
  if (ARENA_THEMES[key]) return ARENA_THEMES[key];
  const mapped = STANDALONE_ARENA_ALIASES[key];
  if (mapped && ARENA_THEMES[mapped]) return ARENA_THEMES[mapped];
  return ARENA_THEMES.minastirith;
}

function normVipKey(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '');
}

export const VIP_SUITE_CANDIDATES = [
  {
    id: 'bombadil_goldberry',
    title: 'Tom Bombadil & Goldberry',
    guestA: 'Tom Bombadil',
    guestB: 'Goldberry',
    badge: 'IN ATTENDANCE TONIGHT',
    pbp: 'Hold on — our camera crew just caught a familiar sight up in the crowd! Is that Tom Bombadil and Goldberry up in Section 204?',
    color: 'Bright blue coat, feathered hat, and clapping along to every rush — Old Tom just wandered in from the Old Forest to catch a hockey game!'
  },
  {
    id: 'thorin_dwalin',
    title: 'Thorin Oakenshield & Dwalin',
    guestA: 'Thorin Oakenshield',
    guestB: 'Dwalin',
    badge: 'OFF-DUTY SCOUTING',
    pbp: 'Wait a second — look who our cameraman just spotted up in the upper deck: Thorin Oakenshield and Dwalin taking in tonight’s matchup on their off-night!',
    color: 'Pure business from those two — arms crossed watching the neutral zone, quietly scouting tendencies ahead of their next game.'
  },
  {
    id: 'elrond_legolas',
    title: 'Lord Elrond & Legolas',
    guestA: 'Elrond',
    guestB: 'Legolas',
    badge: 'UPPER DECK',
    pbp: 'Well look who slipped into the stands tonight — our cameras just found Lord Elrond and Legolas watching from up high above center ice!',
    color: 'With Elven eyesight from way up there, they do not miss a single stick-lift or cross-ice seam pass.'
  },
  {
    id: 'galadriel_cirdan',
    title: 'Lady Galadriel & Círdan',
    guestA: 'Galadriel',
    guestB: 'Cirdan',
    badge: 'IN ATTENDANCE TONIGHT',
    pbp: 'Hold everything — panning across the upper stands, our crew just spotted Lady Galadriel and Círdan the Shipwright quietly taking in the action!',
    color: 'When the Ring-bearers of Middle-earth sneak into the arena to watch a game, you know this is the ticket in town.'
  },
  {
    id: 'gimli_boromir',
    title: 'Gimli & Boromir',
    guestA: 'Gimli',
    guestB: 'Boromir',
    badge: 'OFF-NIGHT IN THE STANDS',
    pbp: 'Ha! Look who our camera just picked out in the audience — Gimli and Boromir enjoying a rare night off with a pair of frosty mugs!',
    color: 'You can bet Gimli is keeping a loud personal tally of every heavy body check thrown down below!'
  },
  {
    id: 'maggot_butterbur',
    title: 'Farmer Maggot & Barliman Butterbur',
    guestA: 'Farmer Maggot',
    guestB: 'Barliman Butterbur',
    badge: 'SECTION 204',
    pbp: 'Look who just popped up on the broadcast monitor — Farmer Maggot and Prancing Pony innkeeper Barliman Butterbur raising foaming tankards in the crowd!',
    color: 'Looks like they smuggled in a whole basket of Shire mushrooms and two giant pints — having themselves a night up there!'
  },
  {
    id: 'treebeard_beorn',
    title: 'Treebeard & Beorn',
    guestA: 'Treebeard',
    guestB: 'Beorn',
    badge: 'UPPER DECK',
    pbp: 'Well, hard to miss these two when the camera pans the upper deck — Treebeard the Ent and Beorn are squeezed into the stands tonight!',
    color: 'Good thing the engineers reinforced that upper level — nobody sitting behind them is seeing over those shoulders!'
  },
  {
    id: 'lobelia_whitfoot',
    title: 'Lobelia Sackville-Baggins & Mayor Whitfoot',
    guestA: 'Lobelia Sackville-Baggins',
    guestB: 'Will Whitfoot',
    badge: 'IN ATTENDANCE TONIGHT',
    pbp: 'Oh my — our camera operator just found Lobelia Sackville-Baggins and Mayor Will Whitfoot up in the stands critiquing every single call!',
    color: 'Lobelia still has that umbrella clutched tight — heaven help anyone who bumps into her on the way to the concession stand!'
  },
  {
    id: 'sauron_witchking',
    title: 'Lord Sauron & the Witch-king',
    guestA: 'Sauron',
    guestB: 'Witch-king',
    badge: 'UPPER DECK',
    pbp: 'Uh-oh — look who our camera just stumbled onto up in the shadows of the upper deck: Lord Sauron and the Witch-king of Angmar watching silently!',
    color: 'Talk about intimidating spectators — nobody wants to cough up a turnover at the blue line with the Lidless Eye watching from the stands!'
  },
  {
    id: 'gandalf_radagast',
    title: 'Gandalf the Grey & Radagast',
    guestA: 'Gandalf',
    guestB: 'Radagast',
    badge: 'OFF-DUTY IN THE STANDS',
    pbp: 'Look up in Section 204 — no referee stripes tonight, our camera just spotted Gandalf the Grey and Radagast the Brown casually taking in the game!',
    color: 'Nice for the Wizards to blend into the crowd and enjoy three periods without having to zap anybody for once!'
  }
];

export function pickMatchVipSuiteGuests(state) {
  if (!state) return null;
  const busyKeys = new Set();
  if (Array.isArray(state.players)) {
    for (const p of state.players) {
      busyKeys.add(normVipKey(p.player_id || ''));
      busyKeys.add(normVipKey(p.name || ''));
    }
  }
  if (state.teamCoaches) {
    busyKeys.add(normVipKey(state.teamCoaches.left || ''));
    busyKeys.add(normVipKey(state.teamCoaches.right || ''));
  }
  const refs = Array.isArray(state.referees) ? state.referees : (state.referee ? [state.referee] : []);
  for (const r of refs) {
    if (r && r.name) busyKeys.add(normVipKey(r.name));
  }
  busyKeys.delete('');

  const conflict = name => {
    const k = normVipKey(name);
    for (const bk of busyKeys) {
      if (bk && (bk.includes(k) || k.includes(bk))) return true;
    }
    return false;
  };

  const eligible = VIP_SUITE_CANDIDATES.filter(c => !conflict(c.guestA) && !conflict(c.guestB));
  if (eligible.length === 0) return null;

  const seedStr =
    String(state.gameId || '') +
    '|' +
    String((state.matchup && state.matchup.left) || '') +
    '|' +
    String((state.matchup && state.matchup.right) || '');
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const u = Math.abs(h);
  if (!state._forceVipSuite && (u % 100) < 18) return null;
  return eligible[u % eligible.length];
}
