// ============================================================================
// commentary.js — Two-Announcer Broadcast Booth (Local Neural TTS + Storylines)
// ============================================================================
// Booth Pair:
//   - Halbarad (`pbp`)   : Crisp, energetic Play-by-Play Announcer (calls key action without spam)
//   - Bilbo    (`color`) : Color & Middle-earth Lore Analyst (tactics, player styles, standings & lore)
//
// Audio Engine:
//   1. Primary: Local Neural TTS (`/api/tts` powered by Piper ONNX VITS — two distinct neural voices)
//      decoded through Web Audio API with background Turn-2 pre-fetching for zero-gap conversation!
//   2. Fallback: Dual-voice browser `speechSynthesis` when running standalone without a Python backend.

import { PLAYER_STYLE_LABELS, isLeftSide } from './ai.js';
import { getArenaTheme } from './arena_lore.js';

const SPEAKER_META = {
  pbp:   { name: 'Halbarad', badge: 'PLAY-BY-PLAY', color: '#38bdf8' },
  color: { name: 'Bilbo',    badge: 'COLOR & LORE', color: '#fbbf24' }
};

// Iconic Middle-earth scouting & lore notes for Level-2 booth conversations
const CHARACTER_SPOTLIGHTS = {
  fili: [
    'Fili is widely considered the best goaltender in all of Middle-earth, though his style gives goalie coaches heart palpitations!',
    'His positioning is far from textbook and he will wander off his angles, yet his blinding athleticism and recovery speed let him make impossible lunging saves.'
  ],
  legolas: [
    'Watch Legolas drift into that weak-side circle with his left-handed release.',
    'Give the Woodland Realm sniper even a sliver of daylight inside the post and he will pick the top corner clean.'
  ],
  gimli: [
    'Nobody enjoys the heavy traffic in front of the crease quite like Gimli.',
    'Pure Dwarven granite on skates — banging bodies in the corners and parking right on the doorstep for rebounds.'
  ],
  aragorn: [
    'Aragorn logs heavy minutes in every zone without ever looking rattled.',
    'True Ranger poise. He reads the whole sheet of ice two passes ahead.'
  ],
  boromir: [
    'Boromir plays like a battering ram coming down the wing for Gondor.',
    'All power and urgency — heavy right-handed slapshots and thunderous step-up checks at the blue line.'
  ],
  faramir: [
    'Notice how differently Faramir plays compared to his brother Boromir.',
    'Shooting left and thinking like a tactician — he loves taking the puck behind the net to thread passes into the slot.'
  ],
  eowyn: [
    'Eowyn is one of the rare Shieldmaidens of Men shooting left-handed, and her edgework is electric.',
    'Defenders think they have her angled off, and she button-hooks into open ice in a blink.'
  ],
  eomer: [
    'When Eomer builds up a head of steam through the neutral zone, it looks like a cavalry charge across Rohan.',
    'Relentless north-south power — if you stand on the tracks at the blue line, you are going for a ride.'
  ],
  wormtongue: [
    'Wormtongue is the ultimate opportunist out there — slipping behind defenders when nobody is watching.',
    'He avoids every physical battle he can, yet somehow materializes on the backdoor with the puck on his tape!'
  ],
  azog: [
    'At over seven feet tall on skates, Azog casts a long shadow across the middle of the ice.',
    'Battle-scarred and mean — skaters definitely keep their heads on a swivel crossing his blue line.'
  ],
  lurtz: [
    'Lurtz wears the White Hand right across his brow, and he finishes every single check he starts.',
    'Built like a siege tower. He wants to turn this into a bruising alley fight along the boards.'
  ],
  thorin: [
    'Thorin Oakenshield carries that royal Erebor edge into every shift.',
    'Stubborn on the puck, fearless in the slot, and never backs down an inch.'
  ],
  arwen: [
    'Arwen glides effortlessly out there — left-handed stick, silk-smooth vision.',
    'She lures two defenders toward her and slips the puck right through the seam.'
  ],
  elrond: [
    'Three ages of wisdom show up in Elrond’s passing game.',
    'He never forces a bad angle when a cleaner setup behind the net is available.'
  ],
  frodo: [
    'Frodo might be one of the smallest skaters on the rink, yet poke-checking him is nearly impossible.',
    'Low Shire center of gravity! He darts out of tight corners before the big defensemen can pin him.'
  ],
  sam: [
    'You will not find a steadier presence in the crease than Samwise Gamgee.',
    'Calm, loyal, square to every shooter — he battles for every loose rebound like his life depends on it.'
  ],
  smeagol: [
    'Smeagol treats that vulcanized rubber puck like his own precious!',
    'Darting into every scramble — once he gets possession, good luck prying it off his stick.'
  ],
  bombur: [
    'Bombur takes up an awful lot of net between those pipes.',
    'Good luck finding daylight around those pads when he seals the bottom of the crease!'
  ],
  haldir: [
    'Haldir patrols the high slot like the borders of Lothlorien.',
    'Left-handed sniper release and disciplined defensive sticks.'
  ],
  dainii: [
    'Dain Ironfoot brings pure Iron Hills grit to center ice.',
    'Low, wide, impossible to knock off the puck, and he lives for net-front chaos.'
  ],
  torchorc: [
    'You cannot miss Torch Orc charging down the ice under that tall round White Hand helm.',
    'Skating full-tilt with a blazing torch and zero regard for his own safety — pure Isengard chaos!'
  ]
};

function normRelKey(raw) {
  const s = String(raw || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
  const aliases = {
    frodobaggins: 'frodo',
    samwise: 'sam',
    samgamgee: 'sam',
    merrybrandybuck: 'merry',
    pippintook: 'pippin',
    rosiecotton: 'rosie',
    dainironfoot: 'dainii',
    thorinoakenshield: 'thorin',
    billferny: 'billferney',
    witchkingofangmar: 'witchking',
    khamultheeasterling: 'khamul',
    gaffergamgee: 'gaffer'
  };
  return aliases[s] || s;
}

// Canonical Middle-earth Relationships (Marriages, Royal Heirs, Parents/Children, Siblings, Fellowship & Feuds!)
const MIDDLE_EARTH_RELATIONSHIPS = [
  {
    a: 'faramir', b: 'eowyn',
    same: [
      'Faramir and Eowyn skating on the same unit tonight — husband and wife of Ithilien running give-and-gos!',
      'Married off the ice and lethal together on it — the Steward of Gondor and the White Lady of Rohan read each other effortlessly.'
    ],
    opp: [
      'Look at that matchup — Faramir squaring off directly against his wife Eowyn tonight!',
      'Bragging rights at home in Ithilien are on the line every time those two battle for a loose puck in the slot.'
    ]
  },
  {
    a: 'aragorn', b: 'elendil',
    same: [
      'History on skates — Aragorn skating side by side with his forefather Elendil!',
      'Aragorn is Elendil’s direct heir across thirty-nine generations, and seeing both royal blades on the same shift is extraordinary.'
    ],
    opp: [
      'What a surreal generational clash — Aragorn is Elendil’s heir, and tonight he has to skate right past the founder of his own royal bloodline!',
      'Thirty-nine generations of Chieftains and Kings separate Elendil and Aragorn, and neither one is yielding an inch of center ice!'
    ]
  },
  {
    a: 'aragorn', b: 'isildur',
    same: [
      'Aragorn and his ancestor Isildur sharing the ice on the same Gondorian rush!',
      'Isildur’s heir skating alongside Isildur himself — two generations of Narsil and Andúril firepower.'
    ],
    opp: [
      'Aragorn going head-to-head against Isildur — the heir of Gondor testing himself directly against his own forefather!',
      'Aragorn spent his whole life redeeming Isildur’s legacy, and tonight he is trying to pick Isildur’s pocket at the blue line!'
    ]
  },
  {
    a: 'aragorn', b: 'arwen',
    same: [
      'Aragorn and Arwen out there together — King Elessar and the Evenstar of Rivendell!',
      'Married after the War of the Ring, and their chemistry moving the puck through the neutral zone is pure poetry.'
    ],
    opp: [
      'Aragorn facing his wife Arwen on opposite sides of the red line tonight!',
      'Even King Elessar has to be careful reaching in on Arwen — she will dangle right around him with that left-handed stick!'
    ]
  },
  {
    a: 'sam', b: 'rosie',
    same: [
      'Samwise Gamgee in the crease with his wife Rosie Cotton skating up front!',
      'Pride of Hobbiton right there — Rosie leads the rush while Samwise locks down the net for the family!'
    ],
    opp: [
      'Look who is crashing the crease — Rosie Cotton firing shots right on her husband Samwise Gamgee!',
      'Quiet dinner back at Bag End tonight if Samwise robs Rosie with the glove hand!'
    ]
  },
  {
    a: 'elendil', b: 'anarion',
    same: [
      'Father and son of Westernesse — High King Elendil and Anárion paired up on the same roster!',
      'They founded the realms in exile together, and their two-man cycle along the boards is rock solid.'
    ],
    opp: [
      'Father against son out there as Elendil locks horns with Anárion!',
      'Family pride of Númenor on full display in every corner battle.'
    ]
  },
  {
    a: 'elendil', b: 'isildur',
    same: [
      'Elendil and his eldest son Isildur skating together — towering Númenórean reach across the middle!',
      'Father and son bring serious size and heavy sticks to every shift.'
    ],
    opp: [
      'High King Elendil squaring off against his eldest son Isildur!',
      'Heavy-hitting family rivalry — neither father nor son backs down in front of the crease.'
    ]
  },
  {
    a: 'isildur', b: 'anarion',
    same: [
      'Brothers Isildur and Anárion reunited — just like the twin thrones of Gondor!',
      'Co-rulers of the South-kingdom moving the puck seamlessly from wing to center.'
    ],
    opp: [
      'Brother against brother as Isildur and Anárion collide in the neutral zone!',
      'Nobody knows your tendencies better than your own brother.'
    ]
  },
  {
    a: 'boromir', b: 'faramir',
    same: [
      'Brothers of Minas Tirith together — Boromir brings the heavy body checks while Faramir threads the passes!',
      'For all their father’s favoritism, Boromir and Faramir always had immense loyalty to one another.'
    ],
    opp: [
      'Sibling showdown between Boromir and his younger brother Faramir!',
      'Boromir wants to overpower the slot with pure strength, while Faramir uses patience and angles to counter him.'
    ]
  },
  {
    a: 'denethor', b: 'boromir',
    same: [
      'Steward Denethor skating alongside his prized eldest son Boromir!',
      'You know Denethor will look to feed Boromir on every single rush.'
    ],
    opp: [
      'Steward Denethor facing his own son Boromir across center ice!',
      'Even Denethor has to brace himself when Boromir comes thundering down the wing.'
    ]
  },
  {
    a: 'denethor', b: 'faramir',
    same: [
      'Denethor and his younger son Faramir sharing the ice — complicated family dynamics in Minas Tirith!',
      'Faramir just keeps making smart, unselfish plays every shift regardless.'
    ],
    opp: [
      'Faramir going head-to-head against his father Denethor tonight!',
      'Talk about extra motivation — Faramir would love nothing more than wiring one top shelf with his father watching.'
    ]
  },
  {
    a: 'theoden', b: 'theodred',
    same: [
      'King Théoden and his son Théodred united — royal pride of Edoras!',
      'Théodred guards the crease while his father leads the rush up ice.'
    ],
    opp: [
      'King Théoden firing shots on his own son Théodred in the opposing net!',
      'Emotional Riddermark family duel every time Théoden enters the slot.'
    ]
  },
  {
    a: 'theoden', b: 'eomer',
    same: [
      'King Théoden and his nephew and heir Éomer charging up the ice together!',
      'Two generations of Kings of the Mark — pure Rohirrim speed and grit.'
    ],
    opp: [
      'King Théoden matched up against his nephew Éomer across the dot!',
      'Théoden raised Éomer like a son in Meduseld, and neither one yields a millimeter along the boards.'
    ]
  },
  {
    a: 'theoden', b: 'eowyn',
    same: [
      'Uncle and niece together as King Théoden skates beside Éowyn!',
      'She rode to Pelennor to protect him, and tonight they are hunting goals together.'
    ],
    opp: [
      'Éowyn skating right against her uncle King Théoden!',
      'Fast edges from the Shieldmaiden testing the veteran King of Rohan.'
    ]
  },
  {
    a: 'eomer', b: 'eowyn',
    same: [
      'Brother and sister of the House of Eorl — Éomer and Éowyn flying down the wings!',
      'Raised side by side in Edoras, and they attack the offensive zone at breakneck pace.'
    ],
    opp: [
      'Sibling rivalry on skates — Éomer going stride for stride against his sister Éowyn!',
      'Éomer brings the heavy shoulder check, while Éowyn counters with lightning-quick edgework.'
    ]
  },
  {
    a: 'thranduil', b: 'legolas',
    same: [
      'Father and son of Mirkwood — Elvenking Thranduil and Prince Legolas together!',
      'Two lethal left-handed Woodland Realm snipers picking corners on the same shift.'
    ],
    opp: [
      'Prince Legolas facing his own father, Elvenking Thranduil!',
      'Both left-handed, both deadly accurate — an incredible Woodland Realm family shootout.'
    ]
  },
  {
    a: 'legolas', b: 'gimli',
    same: [
      'Legolas and Gimli reunited! The legendary Elf-and-Dwarf duo is keeping a live tally out there!',
      'Lightning Elven snipes paired with bruising Dwarven net-front screens — absolute perfection.'
    ],
    opp: [
      'Best friends turned rivals tonight — Legolas and Gimli going head to head!',
      'You know Gimli is reminding Legolas that forty-three beat forty-two at Helm’s Deep every time they bump in the slot!'
    ]
  },
  {
    a: 'gloin', b: 'gimli',
    same: [
      'Father and son Dwarves — Glóin minding the net behind his son Gimli!',
      'Proud Erebor bloodline holding down both ends of the rink.'
    ],
    opp: [
      'Gimli firing slapshots right at his own father Glóin in the crease!',
      'Glóin taught Gimli everything about Dwarven grit, and he is not letting his son score cheap ones tonight!'
    ]
  },
  {
    a: 'kili', b: 'tauriel',
    same: [
      'Look at Kili and Tauriel teaming up on the rush — the Erebor sharpshooter and the Mirkwood captain!',
      'Undeniable chemistry between those two — quick give-and-go passes right through the neutral zone.'
    ],
    opp: [
      'Kili and Tauriel on opposite benches tonight — star-crossed rivals across the blue line!',
      'Both love to attack with pace and hunt the upper corners.'
    ]
  },
  {
    a: 'thorin', b: 'kili',
    same: [
      'Thorin Oakenshield skating with his nephew Kili — royal pride of Durin’s Folk!',
      'Thorin clears the traffic in front while Kili hunts the top corner.'
    ],
    opp: [
      'Young Kili going up against his uncle Thorin Oakenshield!',
      'Youthful speed from Kili testing the iron stubbornness of his uncle Thorin.'
    ]
  },
  {
    a: 'thorin', b: 'fili',
    same: [
      'Thorin Oakenshield backed up in net by his eldest nephew and heir, Fili!',
      'House of Durin locked in from crease to center ice.'
    ],
    opp: [
      'Thorin Oakenshield winding up against his own nephew Fili in goal!',
      'Fili knows his uncle’s release by heart — no easy daylight there.'
    ]
  },
  {
    a: 'kili', b: 'fili',
    same: [
      'Brothers Kili and Fili together — inseparable nephews of Thorin!',
      'Fili anchors the crease while Kili leads the breakout.'
    ],
    opp: [
      'Brother versus brother — Kili ripping wrist shots right at his older brother Fili in net!',
      'Countless hours of backyard Erebor shinny led right up to this matchup!'
    ]
  },
  {
    a: 'thorin', b: 'dainii',
    same: [
      'Royal Dwarf cousins Thorin Oakenshield and Dáin Ironfoot on the same side — good luck moving either one!',
      'Erebor and the Iron Hills united in pure Dwarven muscle.'
    ],
    opp: [
      'Royal cousins colliding — Thorin Oakenshield against Dáin Ironfoot!',
      'Like two granite boulders crashing at center ice every shift!'
    ]
  },
  {
    a: 'balin', b: 'dwalin',
    same: [
      'Brothers Balin and Dwalin together — sons of Fundin who have watched each other’s backs for centuries!',
      'Balin supplies the calm veteran reads while Dwalin flattens everything in sight.'
    ],
    opp: [
      'Dwarf brothers Balin and Dwalin squaring off on opposite defenses!',
      'Crafty stick-work from Balin against the raw bone-crushing power of his brother Dwalin.'
    ]
  },
  {
    a: 'azog', b: 'thorin',
    same: [
      'Talk about the strangest bedfellows imaginable — sworn blood-enemies Azog and Thorin Oakenshield on the same line!',
      'After Azanulbizar you never thought you would see it, yet here they are terrorizing opponents together!'
    ],
    opp: [
      'Bitter blood-feud on the ice — Thorin Oakenshield against Azog the Defiler!',
      'From the gates of Moria to Ravenhill, there is no fiercer personal grudge in Middle-earth!'
    ]
  },
  {
    a: 'azog', b: 'balin',
    same: [
      'Only in this league do you see Balin, Lord of Moria, sharing a blue line with Azog the Defiler!',
      'Uneasy locker room in Khazad-dûm, though Balin keeps it strictly professional on the breakout!'
    ],
    opp: [
      'Balin facing Azog — deep Dwarven memory and Moria pride on every shift!',
      'Balin uses smart positioning to angle off the giant Gundabad warlord.'
    ]
  },
  {
    a: 'azog', b: 'bolg',
    same: [
      'Father and son Gundabad terrors — Azog and his spawn Bolg skating together!',
      'Terrifying size and nastiness when both of them forecheck at once.'
    ],
    opp: [
      'Azog colliding with his own son Bolg at center ice!',
      'Pure Orcish mayhem — neither one pulls up on a body check, even against family!'
    ]
  },
  {
    a: 'bilbo', b: 'frodo',
    same: [
      'Uncle and heir of Bag End — Bilbo Baggins and Frodo Baggins darting out there together!',
      'Two generations of Ring-bearers turning defensemen inside out with Shire quickness.'
    ],
    opp: [
      'Bag End family bragging rights — Frodo Baggins matching strides against his uncle Bilbo Baggins!',
      'Both tiny, elusive, and almost impossible to pin along the boards.'
    ]
  },
  {
    a: 'frodo', b: 'sam',
    same: [
      'Frodo Baggins in front of Samwise Gamgee — the heart and soul of the Shire reunited!',
      'They carried the burden to Mount Doom together, and Samwise still refuses to let anything get past him!'
    ],
    opp: [
      'How strange is this — Frodo Baggins trying to score on his faithful friend Samwise Gamgee!',
      'Even against Mister Frodo, Samwise stands tall at the top of the paint!'
    ]
  },
  {
    a: 'merry', b: 'pippin',
    same: [
      'Inseparable Shire cousins Merry Brandybuck and Pippin Took on the same squad!',
      'From Bucklebury Ferry to Isengard, those two cousins bring non-stop energy.'
    ],
    opp: [
      'Cousins Merry Brandybuck and Pippin Took squaring off tonight!',
      'Pippin sneaking into the slot to test his cousin Merry between the pipes!'
    ]
  },
  {
    a: 'smeagol', b: 'deagol',
    same: [
      'Cousins Sméagol and Déagol on the same defensive pair — hopefully sharing the puck goes better than sharing birthday presents!',
      'Scrappy river-folk energy out there along the boards.'
    ],
    opp: [
      'Uh-oh — cousins Sméagol and Déagol chasing the same black puck!',
      'Keep both referees alert after what happened back at the Gladden Fields!'
    ]
  },
  {
    a: 'elrond', b: 'arwen',
    same: [
      'Father and daughter of Rivendell — Lord Elrond and Arwen moving the puck with effortless Elven poise!',
      'Three thousand years of Imladris chemistry on display.'
    ],
    opp: [
      'Lord Elrond defending the rush against his own daughter Arwen!',
      'Silk-smooth skating from both — father against daughter in open space.'
    ]
  },
  {
    a: 'elrond', b: 'aragorn',
    same: [
      'Lord Elrond and his foster-son and son-in-law Aragorn working together!',
      'Raised in Rivendell and wedded to Arwen — total trust between those two.'
    ],
    opp: [
      'Aragorn attacking the zone defended by his father-in-law, Lord Elrond!',
      'Elrond set high standards before handing over the sceptre and his daughter’s hand — and he is still testing Aragorn tonight!'
    ]
  },
  {
    a: 'saruman', b: 'wormtongue',
    coachPair: true,
    lines: [
      'Look at Gríma Wormtongue skating right past Coach Saruman’s bench!',
      'Old master and scheming servant of Orthanc — Saruman knows every sneaky trick in Wormtongue’s book.'
    ]
  },
  {
    a: 'saruman', b: 'lurtz',
    coachPair: true,
    lines: [
      'Lurtz skating out there with his creator Saruman watching from behind the bench!',
      'Bred in the caverns of Isengard under the White Hand — Lurtz plays with extra snarl whenever Saruman is in the building.'
    ]
  },
  {
    a: 'galadriel', b: 'arwen',
    coachPair: true,
    lines: [
      'Special family connection behind the glass — Coach Galadriel guiding her own granddaughter Arwen!',
      'Generations of Elven royalty connecting bench and ice.'
    ]
  },
  {
    a: 'galadriel', b: 'celeborn',
    coachPair: true,
    lines: [
      'Lord Celeborn in the crease while his wife Lady Galadriel coaches across the rink!',
      'Ages of Lothlórien wisdom — neither one gives away anything cheap.'
    ]
  },
  {
    a: 'gaffer', b: 'sam',
    coachPair: true,
    lines: [
      'Coach Gaffer Gamgee watching his son Samwise mind the net tonight!',
      'Old Hamfast Gamgee taught Sam everything about hard honest work back on Bagshot Row.'
    ]
  },
  {
    a: 'sauron', b: 'celebrimbor',
    coachPair: true,
    lines: [
      'Talk about frosty history — Celebrimbor of Eregion skating right past Coach Sauron behind the bench!',
      'After the forging of the Rings of Power, there is zero love lost between those two!'
    ]
  },
  {
    a: 'gorbag', b: 'shagrat',
    same: [
      'Gorbag and Shagrat on the same club — let us hope the Morgul and Cirith Ungol captains do not brawl over a mithril sweater!',
      'Mean, physical edge from both Orc veterans.'
    ],
    opp: [
      'Old Cirith Ungol rivalry renewed — Gorbag firing pucks right at Shagrat!',
      'Those two Orc captains never needed an excuse to start swinging at each other!'
    ]
  }
];

export function findRelationshipTopics(state, usedTopics = new Set()) {
  if (!state || !Array.isArray(state.players)) return [];
  const results = [];
  const byNorm = new Map();
  for (const p of state.players) {
    if (p.isEmergencyVillager) continue;
    const k = normRelKey(p.player_id || p.name);
    if (k) byNorm.set(k, p);
  }
  const leftCoachKey = normRelKey(state.teamCoaches && state.teamCoaches.left);
  const rightCoachKey = normRelKey(state.teamCoaches && state.teamCoaches.right);

  for (const rel of MIDDLE_EARTH_RELATIONSHIPS) {
    const tid = `rel_${rel.a}_${rel.b}`;
    if (usedTopics.has(tid)) continue;

    if (rel.coachPair && rel.lines) {
      const coachPresent = leftCoachKey === rel.a || rightCoachKey === rel.a || leftCoachKey === rel.b || rightCoachKey === rel.b;
      const skaterKey = (leftCoachKey === rel.a || rightCoachKey === rel.a) ? rel.b : rel.a;
      if (coachPresent && byNorm.has(skaterKey)) {
        results.push({
          id: tid,
          weight: 12,
          turns: [
            { speaker: 'pbp', text: rel.lines[0], delayAfter: 240 },
            { speaker: 'color', text: rel.lines[1] }
          ]
        });
      }
      continue;
    }

    const pA = byNorm.get(rel.a);
    const pB = byNorm.get(rel.b);
    if (!pA || !pB) continue;
    const sameTeam = pA.team === pB.team;
    const pairLines = sameTeam ? rel.same : rel.opp;
    if (pairLines && pairLines.length >= 2) {
      results.push({
        id: tid,
        weight: 13,
        turns: [
          { speaker: 'pbp', text: pairLines[0], delayAfter: 240 },
          { speaker: 'color', text: pairLines[1] }
        ]
      });
    }
  }
  return results;
}

const _recentPickedLines = [];
const RECENT_PICK_WINDOW = 36;
function pick(arr) {
  if (!Array.isArray(arr) || arr.length === 0) return '';
  if (arr.length === 1) return arr[0];
  const fresh = arr.filter(item => !_recentPickedLines.includes(item));
  const last = _recentPickedLines[_recentPickedLines.length - 1];
  const pool = fresh.length > 0 ? fresh : arr.filter(item => item !== last);
  const chosen = pool[Math.floor(Math.random() * pool.length)];
  _recentPickedLines.push(chosen);
  if (_recentPickedLines.length > RECENT_PICK_WINDOW) _recentPickedLines.shift();
  return chosen;
}

const FEMALE_CHARACTER_KEYS = new Set([
  'eowyn', 'arwen', 'galadriel', 'rosie', 'rosiecotton', 'tauriel',
  'lobelia', 'shelob', 'ungoliant', 'goldberry', 'ioreth', 'dis',
  'slymathee', 'freda', 'morwen', 'luthien', 'idril', 'melian',
  'yavanna', 'varda', 'elwing', 'finduilas'
]);

function playerPronoun(player, cap = true) {
  if (!player) return cap ? 'He' : 'he';
  if (player.gender === 'female') return cap ? 'She' : 'she';
  const raw = String(player.player_id || player.name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z]/g, '');
  const isFem = FEMALE_CHARACTER_KEYS.has(raw);
  if (isFem) return cap ? 'She' : 'she';
  return cap ? 'He' : 'he';
}

export class CommentaryDirector {
  /**
   * @param {object} opts
   * @param {object} [opts.sfx] - HockeyAudioEngine instance (for ducking & shared unlock)
   * @param {string} [opts.ttsEndpoint] - Defaults to '/api/tts'
   * @param {(line: { speaker: string, name: string, badge: string, color: string, text: string } | null) => void} [opts.onSubtitle]
   */
  constructor(opts = {}) {
    this.sfx = opts.sfx || null;
    this.ttsEndpoint = opts.ttsEndpoint || '/api/tts';
    this.onSubtitle = opts.onSubtitle || null;

    // 'voice' | 'captions' | 'off'
    this.mode = 'voice';
    this.volume = 0.96;

    this.audioCtx = null;
    this.voiceGain = null;
    this.activeSource = null;
    this._activeSources = new Set();
    this._speechSeq = 0;

    // Neural TTS status: defaults to false until /api/tts/status explicitly responds 200 OK
    this.neuralAvailable = false;
    this.neuralReady = false;
    this._reprobeTimer = null;
    this.bufferCache = new Map();
    this.inflightFetches = new Map();

    this.currentSpeech = null;     // { priority, isBanter, cancelFn }
    this.queue = [];               // Queued turns: { speaker, text, priority, isBanter, delayAfter }
    this.pendingTimers = new Set();

    // Pacing & anti-spam cooldowns (real-time seconds)
    this.timeSinceAnySpeech = 99;
    this.timeSinceBanter = 14;
    this.pbpFlowCooldown = 0;
    this.pbpExciteCooldown = 0;
    this.microCallCooldown = 0;
    this.zoneEntryCooldown = 0;
    this.banterCooldown = 8.0;
    this.breakawayCallCooldown = 0;
    this.behindNetCallCooldown = 0;

    // Live puck sequence trackers for instant AI & human pass/shot micro-calls
    this._lastPassSeqSeen = null;
    this._lastShotSeqSeen = null;
    this._shotCalledSeq = 0;
    this._passCalledSeq = 0;
    this._prevOwnerId = null;
    this._prevOwnerX = null;

    // Per-game memory so announcers never repeat the same storyline twice in a match
    this.usedTopics = new Set();
    this.lastMatchId = null;
    this.scoreTracker = this._createFreshScoreTracker();

    this._probeNeuralTTS();
    this._installAudioUnlock();
  }

  _createFreshScoreTracker() {
    return {
      timeline: [],
      maxLead: { left: 0, right: 0 },
      streakSide: null,
      streakCount: 0,
      leadChanges: 0,
      prevLeader: null,
      firstScorerSide: null
    };
  }

  _installAudioUnlock() {
    if (typeof window === 'undefined') return;
    this._userGestureSeen = false;
    const unlock = () => {
      this._userGestureSeen = true;
      if (this.mode === 'voice') this.unlockAudio();
    };
    ['pointerdown', 'click', 'keydown', 'touchstart'].forEach(ev => {
      window.addEventListener(ev, unlock, { passive: true });
    });
  }

  unlockAudio() {
    const ctx = this._ensureVoiceContext();
    if (this.sfx && typeof this.sfx.ensureContext === 'function') {
      this.sfx.ensureContext();
    }
    if (this._suspendedRemoteLine) {
      const pending = this._suspendedRemoteLine;
      this._suspendedRemoteLine = null;
      if (this.mode === 'voice' && Date.now() - pending.at < 6500 && !this.currentSpeech) {
        if (ctx && ctx.state === 'suspended') {
          ctx.resume().then(() => {
            if (!this.currentSpeech && this.mode === 'voice') this._playRemoteTurn(pending.line);
          }).catch(() => {});
        } else {
          this._playRemoteTurn(pending.line);
        }
      }
    }
    return ctx;
  }

  isAudioLocked() {
    if (this.mode !== 'voice') return false;
    if (this.audioCtx) return this.audioCtx.state === 'suspended';
    if (this.sfx && this.sfx.ctx) return this.sfx.ctx.state === 'suspended';
    return !this._userGestureSeen;
  }

  _ensureVoiceContext() {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      this.audioCtx = new Ctx();
      this.voiceGain = this.audioCtx.createGain();
      this.voiceGain.gain.value = this.volume;

      // Subtle broadcast booth presence EQ (clear midrange intelligibility)
      const presence = this.audioCtx.createBiquadFilter();
      presence.type = 'peaking';
      presence.frequency.value = 2600;
      presence.Q.value = 0.9;
      presence.gain.value = 2.2;

      presence.connect(this.voiceGain);
      this.voiceGain.connect(this.audioCtx.destination);
      this._voiceInput = presence;
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  async _probeNeuralTTS() {
    if (typeof fetch === 'undefined') {
      this.neuralAvailable = false;
      return;
    }
    if (
      typeof window !== 'undefined' &&
      this.ttsEndpoint === '/api/tts' &&
      (window.location.protocol === 'file:' || /\.github\.io$/i.test(window.location.hostname))
    ) {
      this.neuralAvailable = false;
      return;
    }
    try {
      const resp = await fetch(`${this.ttsEndpoint}/status`, { cache: 'no-store' });
      if (resp.ok) {
        const data = await resp.json();
        this.neuralAvailable = Boolean(data && data.available !== false);
        // Voices still downloading / loading (e.g. first launch of the game server):
        // keep checking so Halbarad & Bilbo take over as soon as they're warm.
        this.neuralReady = Boolean(this.neuralAvailable && data.ready !== false);
        if (this.neuralAvailable && !this.neuralReady) this._scheduleNeuralReprobe();
      } else {
        this.neuralAvailable = false;
      }
    } catch (_) {
      this.neuralAvailable = false;
    }
  }

  _scheduleNeuralReprobe(ms = 4000) {
    if (this._reprobeTimer || typeof setTimeout === 'undefined') return;
    this._reprobeTimer = setTimeout(() => {
      this._reprobeTimer = null;
      this._probeNeuralTTS();
    }, ms);
  }

  setMode(nextMode) {
    this.mode = ['voice', 'captions', 'off'].includes(nextMode) ? nextMode : 'voice';
    if (this.mode === 'off') {
      this.stopAll(true);
    } else if (this.mode === 'captions') {
      this._stopCurrentAudioOnly();
    } else {
      this._ensureVoiceContext();
    }
  }

  cycleMode() {
    const order = ['voice', 'captions', 'off'];
    const next = order[(order.indexOf(this.mode) + 1) % order.length];
    this.setMode(next);
    return this.mode;
  }

  getModeLabel() {
    if (this.mode === 'voice') return 'Booth: Voice';
    if (this.mode === 'captions') return 'Booth: Captions';
    return 'Booth: Off';
  }

  stopAll(clearSubtitle = false) {
    for (const tid of this.pendingTimers) clearTimeout(tid);
    this.pendingTimers.clear();
    this.queue.length = 0;
    if (this.remoteQueue) this.remoteQueue.length = 0;
    this._suspendedRemoteLine = null;
    this._stopCurrentAudioOnly();
    if (clearSubtitle && this.sfx && typeof this.sfx.stopQuoteClips === 'function') {
      this.sfx.stopQuoteClips();
    }
    if (clearSubtitle && this.onSubtitle) {
      this.onSubtitle(null);
    }
  }

  _stopCurrentAudioOnly() {
    this._speechSeq = (this._speechSeq || 0) + 1;
    for (const tid of this.pendingTimers) clearTimeout(tid);
    this.pendingTimers.clear();
    if (this.currentSpeech && this.currentSpeech.cancelFn) {
      const fn = this.currentSpeech.cancelFn;
      this.currentSpeech = null;
      try { fn(); } catch (_) {}
    } else {
      this.currentSpeech = null;
    }
    if (this._activeSources && this._activeSources.size > 0) {
      for (const s of this._activeSources) {
        try { s.onended = null; } catch (_) {}
        try { s.stop(); } catch (_) {}
        try { s.disconnect(); } catch (_) {}
      }
      this._activeSources.clear();
    }
    if (this.activeSource) {
      try { this.activeSource.onended = null; } catch (_) {}
      try { this.activeSource.stop(); } catch (_) {}
      try { this.activeSource.disconnect(); } catch (_) {}
      this.activeSource = null;
    }
    this._activeBufferEndsAt = 0;
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
    if (this.sfx && this.sfx.setCommentaryDucking) {
      this.sfx.setCommentaryDucking(false);
    }
  }

  _scheduleTimeout(fn, ms) {
    const id = setTimeout(() => {
      this.pendingTimers.delete(id);
      fn();
    }, ms);
    this.pendingTimers.add(id);
    return id;
  }

  async _fetchNeuralAudioBuffer(speaker, text) {
    const spokenText = this._prepareSpeechText(text);
    const key = `${speaker}|${spokenText}`;
    if (this.bufferCache.has(key)) return this.bufferCache.get(key);
    if (this.inflightFetches.has(key)) return this.inflightFetches.get(key);

    const ctx = this._ensureVoiceContext();
    if (!ctx || this.neuralAvailable === false) return null;

    const promise = (async () => {
      try {
        const resp = await fetch(this.ttsEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ speaker, text: spokenText })
        });
        if (!resp.ok) {
          if (resp.status === 404 || resp.status === 405) this.neuralAvailable = false;
          else if (resp.status === 503 || resp.status === 502) {
            this.neuralReady = false;
            this._scheduleNeuralReprobe();
          }
          return null;
        }
        this.neuralAvailable = true;
        this.neuralReady = true;
        const arr = await resp.arrayBuffer();
        const audioBuf = await ctx.decodeAudioData(arr.slice(0));
        if (this.bufferCache.size >= 80) {
          const oldest = this.bufferCache.keys().next().value;
          this.bufferCache.delete(oldest);
        }
        this.bufferCache.set(key, audioBuf);
        return audioBuf;
      } catch (_) {
        return null;
      } finally {
        this.inflightFetches.delete(key);
      }
    })();

    this.inflightFetches.set(key, promise);
    return promise;
  }

  formatRecordForSpeech(recStr) {
    return String(recStr || '')
      .replace(/\b(\d+)-(\d+)-(\d+)\b/g, '$1, $2, and $3')
      .replace(/\b(\d+)-(\d+)\b/g, '$1 and $2');
  }

  _stripPartnerVocative(rawText) {
    return String(rawText || '')
      .replace(/,\s*(?:Halbarad|Bilbo)(?=[.!?,;—\s]|$)/gi, '')
      .replace(/\b(?:Halbarad|Bilbo),\s+/gi, '');
  }

  _prepareSpeechText(rawText) {
    return this._stripPartnerVocative(rawText)
      // Convert W-L-OTL records like "2-1-1" -> "2, 1, and 1" (never "dash"!)
      .replace(/\b(\d+)-(\d+)-(\d+)\b/g, '$1, $2, and $3')
      // Convert 2-number scores/series like "4-2" -> "4 to 2" (while preserving hyphenated words like "three-on-two")
      .replace(/\b(\d+)-(\d+)\b/g, '$1 to $2');
  }

  _prefetchNextInQueue() {
    if (this.mode !== 'voice' || this.neuralAvailable === false || this.queue.length === 0) return;
    const next = this.queue[0];
    if (next && next.text) {
      this._fetchNeuralAudioBuffer(next.speaker, next.text);
    }
  }

  /**
   * Speaks a synchronized commentary subtitle received by an online multiplayer guest
   * from the host (`net.on('sub', ...)`), using the server's cached Piper neural voices
   * (or falling back to dual-voice browser Web Speech API when neural voices are unavailable).
   */
  speakRemoteSubtitle(line) {
    if (!line || !line.text) {
      if (this.remoteQueue) this.remoteQueue.length = 0;
      this._suspendedRemoteLine = null;
      this._stopCurrentAudioOnly();
      return;
    }
    if (this.mode !== 'voice') return;

    const spk = line.speaker === 'color' ? 'color' : 'pbp';
    const cleanText = String(line.text).trim();
    if (!cleanText) return;

    const nowMs = Date.now();
    const dedupKey = `${spk}|${cleanText}`;
    if (this._lastRemoteKey === dedupKey && nowMs - (this._lastRemoteAt || 0) < 1500) {
      return;
    }
    this._lastRemoteKey = dedupKey;
    this._lastRemoteAt = nowMs;

    if (!this.remoteQueue) this.remoteQueue = [];
    const item = { speaker: spk, text: cleanText, major: Boolean(line.major) };

    if (this.currentSpeech) {
      const remSec = (this.audioCtx && this._activeBufferEndsAt)
        ? Math.max(0, this._activeBufferEndsAt - this.audioCtx.currentTime)
        : 0;
      // Interrupt immediately on major calls (Goal, 10-Min Major, Big Ben, RingDudes) or if host interrupted mid-sentence
      if (item.major || remSec > 1.15) {
        this.remoteQueue.length = 0;
        this._stopCurrentAudioOnly();
      } else {
        // Turn 2 arrived slightly before Turn 1 finished on the guest: prefetch & chain seamlessly!
        if (this.remoteQueue.length >= 2) this.remoteQueue.shift();
        this.remoteQueue.push(item);
        if (this.neuralAvailable !== false) {
          this._fetchNeuralAudioBuffer(item.speaker, item.text);
        }
        return;
      }
    }

    this._playRemoteTurn(item);
  }

  _advanceRemoteQueue() {
    if (!this.remoteQueue || this.remoteQueue.length === 0) return;
    const next = this.remoteQueue.shift();
    this._playRemoteTurn(next);
  }

  _playRemoteTurn(turn) {
    if (this.mode !== 'voice' || !turn || !turn.text) {
      this._advanceRemoteQueue();
      return;
    }

    // Enforce hard single-announcer audio mutex before starting any remote turn
    this._stopCurrentAudioOnly();
    const seq = ++this._speechSeq;
    let cancelled = false;
    this.currentSpeech = {
      seq,
      priority: turn.major ? 4 : 2,
      isBanter: false,
      cancelFn: () => {
        cancelled = true;
      }
    };

    (async () => {
      const ctx = this._ensureVoiceContext();
      if (ctx && ctx.state === 'suspended') {
        await ctx.resume().catch(() => {});
      }
      if (cancelled || seq !== this._speechSeq) return;

      // If browser autoplay still holds AudioContext suspended (guest hasn't clicked the tab yet),
      // save this fresh line so the guest's first click/keypress plays it instead of hanging the queue!
      if (ctx && ctx.state === 'suspended') {
        this._suspendedRemoteLine = { line: turn, at: Date.now() };
        if (this.neuralAvailable !== false) {
          this._fetchNeuralAudioBuffer(turn.speaker, turn.text).catch(() => {});
        }
        if (seq === this._speechSeq) this.currentSpeech = null;
        return;
      }

      const audioBuf = await this._fetchNeuralAudioBuffer(turn.speaker, turn.text);
      if (cancelled || seq !== this._speechSeq) return;

      if (audioBuf && this.audioCtx && this.audioCtx.state === 'running') {
        if (typeof window !== 'undefined' && window.speechSynthesis) {
          try { window.speechSynthesis.cancel(); } catch (_) {}
        }
        if (this.sfx && this.sfx.setCommentaryDucking) {
          this.sfx.setCommentaryDucking(true);
        }
        const src = this.audioCtx.createBufferSource();
        src.buffer = audioBuf;
        src.connect(this._voiceInput || this.audioCtx.destination);
        this.activeSource = src;
        this._activeSources.add(src);
        this._activeBufferEndsAt = this.audioCtx.currentTime + (audioBuf.duration || 0);
        src.onended = () => {
          this._activeSources.delete(src);
          if (this.activeSource === src) {
            this.activeSource = null;
            this._activeBufferEndsAt = 0;
          }
          if (cancelled || seq !== this._speechSeq) return;
          this.currentSpeech = null;
          if (this.sfx && this.sfx.setCommentaryDucking && (!this.remoteQueue || this.remoteQueue.length === 0)) {
            this.sfx.setCommentaryDucking(false);
          }
          this._advanceRemoteQueue();
        };
        src.start(0);
        return;
      }

      const neuralWarming = this.neuralAvailable && !this.neuralReady;
      if (!neuralWarming && typeof window !== 'undefined' && window.speechSynthesis && typeof SpeechSynthesisUtterance !== 'undefined') {
        try { window.speechSynthesis.cancel(); } catch (_) {}
        const utter = new SpeechSynthesisUtterance(this._prepareSpeechText(turn.text));
        const voices = window.speechSynthesis.getVoices() || [];
        const enVoices = voices.filter(v => /^en/i.test(v.lang));
        if (turn.speaker === 'color') {
          utter.voice = enVoices.find(v => /GB|UK|Daniel|Arthur|George|Oliver/i.test(v.name + v.lang)) || enVoices[1] || enVoices[0] || null;
          utter.rate = 1.0;
          utter.pitch = 0.94;
        } else {
          utter.voice = enVoices.find(v => /US|Guy|Ryan|Alex|David|Google US/i.test(v.name + v.lang)) || enVoices[0] || null;
          utter.rate = 1.08;
          utter.pitch = 1.04;
        }
        if (this.sfx && this.sfx.setCommentaryDucking) this.sfx.setCommentaryDucking(true);
        utter.onend = () => {
          if (cancelled || seq !== this._speechSeq) return;
          this.currentSpeech = null;
          if (this.sfx && this.sfx.setCommentaryDucking && (!this.remoteQueue || this.remoteQueue.length === 0)) {
            this.sfx.setCommentaryDucking(false);
          }
          this._advanceRemoteQueue();
        };
        utter.onerror = () => {
          if (cancelled || seq !== this._speechSeq) return;
          this.currentSpeech = null;
          if (this.sfx && this.sfx.setCommentaryDucking) this.sfx.setCommentaryDucking(false);
          this._advanceRemoteQueue();
        };
        window.speechSynthesis.speak(utter);
        return;
      }

      if (seq === this._speechSeq) {
        this.currentSpeech = null;
        this._advanceRemoteQueue();
      }
    })();
  }

  _speakTurn(turn) {
    if (this.mode === 'off' || !turn || !turn.text) {
      this._advanceQueue(0);
      return;
    }

    // Hard mutex: stop any active source, Web Speech utterance, or pending inter-turn timer first!
    this._stopCurrentAudioOnly();
    const seq = ++this._speechSeq;

    const cleanText = this._stripPartnerVocative(turn.text);
    this.lastSpokenTurnText = cleanText;
    const meta = SPEAKER_META[turn.speaker] || SPEAKER_META.pbp;
    this.timeSinceAnySpeech = 0;
    if (turn.isBanter) {
      this.timeSinceBanter = 0;
    }
    if (this.onSubtitle) {
      this.onSubtitle({
        speaker: turn.speaker,
        name: meta.name,
        badge: meta.badge,
        color: meta.color,
        text: cleanText,
        major: Boolean((turn.priority || 0) >= 4)
      });
    }

    // Captions-only mode: display subtitle for natural reading duration, then advance
    if (this.mode === 'captions') {
      const isQuickMicro = !turn.isBanter && turn.text.length <= 32;
      const readMs = isQuickMicro
        ? Math.max(880, turn.text.length * 44)
        : Math.min(5200, Math.max(1800, turn.text.length * 48));
      let cancelled = false;
      this.currentSpeech = {
        seq,
        priority: turn.priority,
        isBanter: Boolean(turn.isBanter),
        cancelFn: () => { cancelled = true; }
      };
      this._scheduleTimeout(() => {
        if (cancelled || seq !== this._speechSeq) return;
        this.currentSpeech = null;
        this._advanceQueue(turn.delayAfter ?? (isQuickMicro ? 90 : 220));
      }, readMs);
      return;
    }

    // Voice mode: Neural TTS first, fallback to browser Web Speech API
    let cancelled = false;
    this.currentSpeech = {
      seq,
      priority: turn.priority,
      isBanter: Boolean(turn.isBanter),
      cancelFn: () => {
        cancelled = true;
      }
    };

    // Kick off pre-fetching of the follow-up turn immediately!
    this._prefetchNextInQueue();

    (async () => {
      const audioBuf = await this._fetchNeuralAudioBuffer(turn.speaker, turn.text);
      if (cancelled || seq !== this._speechSeq) return;

      if (audioBuf && this.audioCtx) {
        if (this.audioCtx.state === 'suspended') {
          await this.audioCtx.resume().catch(() => {});
        }
        if (cancelled || seq !== this._speechSeq) return;

        // Ensure browser speechSynthesis is never left talking from an earlier warmup fallback!
        if (typeof window !== 'undefined' && window.speechSynthesis) {
          try { window.speechSynthesis.cancel(); } catch (_) {}
        }

        if (this.sfx && this.sfx.setCommentaryDucking) {
          this.sfx.setCommentaryDucking(true);
        }
        // Re-trigger prefetch in case queue populated while awaiting
        this._prefetchNextInQueue();

        const src = this.audioCtx.createBufferSource();
        src.buffer = audioBuf;
        src.connect(this._voiceInput || this.audioCtx.destination);
        this.activeSource = src;
        this._activeSources.add(src);
        this._activeBufferEndsAt = this.audioCtx.currentTime + (audioBuf.duration || 0);
        src.onended = () => {
          this._activeSources.delete(src);
          if (this.activeSource === src) {
            this.activeSource = null;
            this._activeBufferEndsAt = 0;
          }
          if (cancelled || seq !== this._speechSeq) return;
          this.currentSpeech = null;
          if (this.sfx && this.sfx.setCommentaryDucking && this.queue.length === 0) {
            this.sfx.setCommentaryDucking(false);
          }
          this._advanceQueue(turn.delayAfter ?? 240);
        };
        src.start(0);
        return;
      }

      // Fallback: Browser Web Speech API with two distinct voice profiles — only when
      // neural voices are truly unavailable (not while they are still warming up).
      const neuralWarming = this.neuralAvailable && !this.neuralReady;
      if (!neuralWarming && typeof window !== 'undefined' && window.speechSynthesis && typeof SpeechSynthesisUtterance !== 'undefined') {
        try { window.speechSynthesis.cancel(); } catch (_) {}
        const utter = new SpeechSynthesisUtterance(this._prepareSpeechText(turn.text));
        const voices = window.speechSynthesis.getVoices() || [];
        const enVoices = voices.filter(v => /^en/i.test(v.lang));
        if (turn.speaker === 'color') {
          utter.voice = enVoices.find(v => /GB|UK|Daniel|Arthur|George|Oliver/i.test(v.name + v.lang)) || enVoices[1] || enVoices[0] || null;
          utter.rate = 1.0;
          utter.pitch = 0.94;
        } else {
          utter.voice = enVoices.find(v => /US|Guy|Ryan|Alex|David|Google US/i.test(v.name + v.lang)) || enVoices[0] || null;
          utter.rate = 1.08;
          utter.pitch = 1.04;
        }
        if (this.sfx && this.sfx.setCommentaryDucking) this.sfx.setCommentaryDucking(true);
        utter.onend = () => {
          if (cancelled || seq !== this._speechSeq) return;
          this.currentSpeech = null;
          if (this.sfx && this.sfx.setCommentaryDucking && this.queue.length === 0) {
            this.sfx.setCommentaryDucking(false);
          }
          this._advanceQueue(turn.delayAfter ?? 240);
        };
        utter.onerror = () => {
          if (cancelled || seq !== this._speechSeq) return;
          this.currentSpeech = null;
          if (this.sfx && this.sfx.setCommentaryDucking) this.sfx.setCommentaryDucking(false);
          this._advanceQueue(150);
        };
        window.speechSynthesis.speak(utter);
        return;
      }

      // Pure caption fallback if audio completely unavailable
      const fallbackMs = Math.min(4500, Math.max(1800, turn.text.length * 46));
      this._scheduleTimeout(() => {
        if (cancelled || seq !== this._speechSeq) return;
        this.currentSpeech = null;
        this._advanceQueue(220);
      }, fallbackMs);
    })();
  }

  _advanceQueue(delayMs = 200) {
    if (this.queue.length === 0) return;
    const next = this.queue.shift();
    if (delayMs <= 0) {
      this._speakTurn(next);
    } else {
      // Hold `this.currentSpeech` active across the inter-turn breath so routine micro-calls or banter
      // can NEVER sneak into the 200ms pause between Halbarad and Bilbo and cause overlapping speech!
      const waitSeq = ++this._speechSeq;
      let cancelled = false;
      this.currentSpeech = {
        seq: waitSeq,
        priority: next.priority,
        isBanter: Boolean(next.isBanter),
        isInterTurnPause: true,
        cancelFn: () => { cancelled = true; }
      };
      this._scheduleTimeout(() => {
        if (cancelled || waitSeq !== this._speechSeq) return;
        this._speakTurn(next);
      }, delayMs);
    }
  }

  /**
   * Enqueues one or more turns `[ { speaker, text, priority, isBanter, delayAfter } ]`
   * while NEVER cutting off Level-2 context / lore / stats commentary (`isBanter: true`) for in-play events!
   */
  enqueueExchange(turns, priority = 1, isBanter = false, opts = {}) {
    if (this.mode === 'off' || !Array.isArray(turns) || turns.length === 0) return;

    const firstLead = this._stripPartnerVocative(turns[0] && turns[0].text);
    if (priority <= 2 && firstLead && firstLead === this.lastSpokenTurnText && this.timeSinceAnySpeech < 25.0) {
      return;
    }

    const busy = Boolean(this.currentSpeech);
    const curPrio = this.currentSpeech ? this.currentSpeech.priority : 0;
    const curBanter = Boolean(this.currentSpeech && this.currentSpeech.isBanter);
    const queuedBanter = this.queue.some(q => q.isBanter);
    const banterActive = curBanter || queuedBanter;

    // Major Events ONLY (Goals & 10-Minute Majors: priority >= 4 / opts.majorInterrupt) immediately interrupt
    // active speech — even mid-banter — while all routine plays, minor penalties, and whistles still respect non-interruption!
    if ((opts && opts.majorInterrupt) || priority >= 4) {
      if (opts && opts.majorInterrupt) {
        this._stopCurrentAudioOnly();
        this.queue.length = 0;
      } else {
        if (busy && curPrio < 4) {
          this._stopCurrentAudioOnly();
        }
        this.queue = this.queue.filter(q => q.priority >= 4);
      }
      for (const t of turns) {
        this.queue.push({ ...t, priority: Math.max(priority, 4), isBanter: false });
      }
      if (!this.currentSpeech) {
        this._advanceQueue(20);
      } else {
        this._prefetchNextInQueue();
      }
      return;
    }

    // Protect rich Level-2 context commentary (`banterActive`) from being cut off by routine in-play events!
    if (banterActive) {
      if (priority >= 3) {
        // Final Horn / Period End while context banter is active: let the current speaker finish their sentence cleanly,
        // drop unstarted low-priority turns, and speak the Period/Final call immediately next!
        this.queue = this.queue.filter(q => q.priority >= 3);
        for (const t of turns) {
          this.queue.push({ ...t, priority, isBanter: false });
        }
        if (!busy) this._advanceQueue(0);
        else this._prefetchNextInQueue();
        return;
      }
      if (opts && opts.queueAfterBanter && this.queue.length < 4) {
        // Minor penalty occurred during context banter: let the context story finish, then call the penalty!
        for (const t of turns) {
          this.queue.push({ ...t, priority, isBanter: false });
        }
        this._prefetchNextInQueue();
      }
      return;
    }

    // Hard interrupt for Priority === 3 (Final Horn) over routine PBP calls
    if (busy && priority >= 3) {
      this._stopCurrentAudioOnly();
      this.queue = this.queue.filter(q => q.priority >= priority);
      for (const t of turns) {
        this.queue.push({ ...t, priority, isBanter });
      }
      this._advanceQueue(25);
      return;
    }

    // If booth is already talking at equal/higher non-banter priority:
    if (busy) {
      if (opts && opts.queueAfterBanter && this.queue.length < 3) {
        for (const t of turns) this.queue.push({ ...t, priority, isBanter });
        this._prefetchNextInQueue();
        return;
      }
      if (priority <= 1 || isBanter) return; // Drop low-priority filler rather than talking behind the play!
      if (this.queue.length < 2 && priority > curPrio) {
        for (const t of turns) this.queue.push({ ...t, priority, isBanter });
        this._prefetchNextInQueue();
      }
      return;
    }

    for (const t of turns) {
      this.queue.push({ ...t, priority, isBanter });
    }
    this._advanceQueue(0);
  }

  // ==========================================================================
  // High-Level Game Lifecycle & Snappy Live Play-by-Play Hooks
  // ==========================================================================

  isBusy() {
    return Boolean(this.currentSpeech || this.queue.length > 0);
  }

  playPreGameChapter(turns) {
    if (this.mode === 'off' || !Array.isArray(turns) || turns.length === 0) return;
    for (const tid of this.pendingTimers) clearTimeout(tid);
    this.pendingTimers.clear();
    // Only hard-stop if user clicked Next/Skip manually while speech was active
    if (this.currentSpeech) {
      this._stopCurrentAudioOnly();
    }
    this.queue.length = 0;

    for (const t of turns) {
      this.queue.push({ ...t, priority: 2, isBanter: false });
    }
    this._advanceQueue(0);
    // Pre-fetch Turn 2 right away while Turn 1 decodes so Halbarad -> Bilbo handoff is instant!
    this._prefetchNextInQueue();
  }

  onPreGamePuckDrop(state) {
    if (this.mode === 'off') return;
    this.pbpFlowCooldown = 2.2;
    this.pbpExciteCooldown = 1.0;
    this.banterCooldown = 10.0;
    this.timeSinceAnySpeech = 0;

    const away = state.teamNames.left;
    const home = state.teamNames.right;
    const dropTurn = {
      speaker: 'pbp',
      text: pick([
        `Puck is down — ${away} and ${home} are underway!`,
        `Opening faceoff — game on!`,
        `Centers tie up at center ice — we are underway!`,
        `The puck drops, and ${away} and ${home} are off and skating!`,
        `Opening draw is down — let us play some hockey!`
      ])
    };

    // If warmup chapter was manually skipped mid-sentence, clear cleanly; if finishing naturally, never clip!
    if (this.currentSpeech || this.queue.length > 0) {
      for (const tid of this.pendingTimers) clearTimeout(tid);
      this.pendingTimers.clear();
      this._stopCurrentAudioOnly();
      this.queue.length = 0;
    }
    this.enqueueExchange([dropTurn], 2, false);
  }

  resetForNewMatch(state, opts = {}) {
    this.stopAll(true);
    this.usedTopics.clear();
    this.scoreTracker = this._createFreshScoreTracker();
    this.lastMatchId = state.gameId || `${state.matchup.left}_vs_${state.matchup.right}`;
    this.pbpFlowCooldown = 2.0;
    this.pbpExciteCooldown = 1.0;
    this.microCallCooldown = 1.5;
    this.zoneEntryCooldown = 2.5;
    this.banterCooldown = 7.5;
    this.timeSinceAnySpeech = 99;
    this.timeSinceBanter = 14;
    this._lastPassSeqSeen = (state.puck && state.puck.passSeq) || 0;
    this._lastShotSeqSeen = (state.puck && state.puck.shotSeq) || 0;
    this._shotCalledSeq = 0;
    this._passCalledSeq = 0;
    this._prevOwnerId = null;
    this._prevOwnerX = null;

    if (opts && opts.deferIntroForPreGame) return;

    const away = state.teamNames.left;
    const home = state.teamNames.right;
    const ctx = (state.gameMeta && state.gameMeta.commentaryContext) || {};
    const aRec = ctx.teamRecords && ctx.teamRecords[state.matchup.left];
    const hRec = ctx.teamRecords && ctx.teamRecords[state.matchup.right];

    let introPbp = pick([
      `${away} at ${home} — game on!`,
      `${away} visits ${home} — we are underway!`,
      `Puck drops between ${away} and ${home}!`
    ]);
    if (state.gameMeta && state.gameMeta.isPlayoff && state.gameMeta.seriesBanner) {
      introPbp = `${away} at ${home} — ${state.gameMeta.seriesBanner}!`;
    }

    let introColor = pick([
      `Great to be with you — fast ice ahead tonight.`,
      `Wide-open three-on-three space ahead — buckle up for a fast one.`,
      `Fresh sheet of ice and plenty of speed on both benches tonight.`
    ]);
    if (aRec && hRec && (aRec.gp > 0 || hRec.gp > 0)) {
      const aSpoken = this.formatRecordForSpeech(aRec.record);
      const hSpoken = this.formatRecordForSpeech(hRec.record);
      introColor = `${away} comes in at ${aSpoken}, facing ${home} at ${hSpoken}.`;
    } else if (state.teamCoaches && state.teamCoaches.left && state.teamCoaches.right) {
      introColor = `Coach ${state.teamCoaches.left} against Coach ${state.teamCoaches.right} behind the benches tonight.`;
    }

    this.enqueueExchange(
      [
        { speaker: 'pbp', text: introPbp, delayAfter: 180 },
        { speaker: 'color', text: introColor, delayAfter: 240 }
      ],
      2,
      false
    );
  }

  onGoal(state, ev, scoringSide) {
    if (this.mode === 'off' || !ev || !ev.scorer) return;
    // Goals are major events and immediately interrupt active commentary (including active banter)!
    this._stopCurrentAudioOnly();
    this.queue.length = 0;

    const st = this.scoreTracker || (this.scoreTracker = this._createFreshScoreTracker());
    const oppSide = scoringSide === 'left' ? 'right' : 'left';
    const teamName = state.teamNames[scoringSide];
    const oppTeamName = state.teamNames[oppSide];
    const scorerName = ev.scorer.name;
    const awayS = state.score.left;
    const homeS = state.score.right;
    const myScore = state.score[scoringSide];
    const oppScore = state.score[oppSide];
    const prevMyScore = Math.max(0, myScore - 1);
    const maxDeficitFaced = st.maxLead[oppSide] || 0;

    if (!st.firstScorerSide) st.firstScorerSide = scoringSide;
    if (st.streakSide === scoringSide) {
      st.streakCount += 1;
    } else {
      st.streakSide = scoringSide;
      st.streakCount = 1;
    }

    const newLeader = awayS > homeS ? 'left' : (homeS > awayS ? 'right' : null);
    let justChangedLead = false;
    if (newLeader && st.prevLeader && newLeader !== st.prevLeader) {
      st.leadChanges += 1;
      justChangedLead = true;
    }
    if (newLeader) st.prevLeader = newLeader;

    st.maxLead.left = Math.max(st.maxLead.left, awayS - homeS);
    st.maxLead.right = Math.max(st.maxLead.right, homeS - awayS);
    st.timeline.push({
      side: scoringSide,
      teamName,
      scorerName,
      period: state.period || 1,
      leftScore: awayS,
      rightScore: homeS,
      streakCount: st.streakCount,
      maxDeficitFaced
    });

    const leadTeam = awayS > homeS ? state.teamNames.left : (homeS > awayS ? state.teamNames.right : null);
    const shortScore = awayS === homeS
      ? pick([
          `We are tied ${awayS} to ${homeS}!`,
          `All knotted up at ${awayS}!`,
          `Brand-new hockey game at ${awayS} apiece!`
        ])
      : pick([
          `${Math.max(awayS, homeS)} to ${Math.min(awayS, homeS)} ${leadTeam}!`,
          `${leadTeam} leads ${Math.max(awayS, homeS)} to ${Math.min(awayS, homeS)}!`,
          `It is ${Math.max(awayS, homeS)} to ${Math.min(awayS, homeS)} for ${leadTeam}!`
        ]);

    const scorerObj = state.players.find(p => p.id === ev.scorer.id || p.name === scorerName);
    const isVillagerScorer = Boolean(scorerObj && scorerObj.isEmergencyVillager);
    const playerGoalsTonight = (!isVillagerScorer && scorerObj && scorerObj.gameStats) ? scorerObj.gameStats.goals : 1;
    const style = (scorerObj && scorerObj.style) || 'balanced';
    const goalElev = (state.puck && typeof state.puck.lastGoalElevation === 'number') ? state.puck.lastGoalElevation : 0;

    const numWordsCap = { 2: 'Two', 3: 'Three', 4: 'Four', 5: 'Five', 6: 'Six', 7: 'Seven', 8: 'Eight' };
    const numWordsLow = { 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight' };
    const gWord = numWordsCap[playerGoalsTonight] || String(playerGoalsTonight);
    const gWordLow = numWordsLow[playerGoalsTonight] || String(playerGoalsTonight);
    const runWordCap = numWordsCap[st.streakCount] || String(st.streakCount);
    const runWordLow = numWordsLow[st.streakCount] || String(st.streakCount);
    const defWordLow = numWordsLow[maxDeficitFaced] || String(maxDeficitFaced);

    const isComebackLead = myScore > oppScore && prevMyScore <= oppScore && maxDeficitFaced >= 2;
    const isComebackTie = myScore === oppScore && maxDeficitFaced >= 2;
    const isUnansweredRun = st.streakCount >= 3;
    const isClawingBack = myScore < oppScore && st.streakCount >= 2 && maxDeficitFaced >= 3;
    const isSeesawLeadChange = justChangedLead && st.leadChanges >= 2;

    let pbpLine;
    if (state.isOvertime || ev.isOTWinner) {
      pbpLine = pick([
        `SCORES! ${scorerName} wins it in overtime for ${teamName}!`,
        `GAME OVER! ${scorerName} buries the overtime winner for ${teamName}!`,
        `SUDDEN DEATH WINNER! ${scorerName} ends it for ${teamName}!`
      ]);
    } else if (isComebackLead) {
      pbpLine = pick([
        `SCORES! ${scorerName} completes the comeback! ${teamName} trailed by ${defWordLow} and now leads ${myScore} to ${oppScore}!`,
        `WHAT A COMEBACK! ${scorerName} puts ${teamName} in front after erasing a ${defWordLow}-goal deficit!`,
        `THE RALLY IS COMPLETE! ${scorerName} buries it and ${teamName} storms all the way back on top, ${myScore} to ${oppScore}!`
      ]);
    } else if (isComebackTie) {
      pbpLine = pick([
        `TIE GAME! ${scorerName} erases a ${defWordLow}-goal deficit for ${teamName}! ${shortScore}`,
        `ALL THE WAY BACK! ${scorerName} knots it up after ${teamName} trailed by ${defWordLow}!`,
        `SCORES! ${scorerName} completes the rally to tie this game at ${myScore}!`
      ]);
    } else if (playerGoalsTonight === 3) {
      pbpLine = pick([
        `SCORES! ${scorerName} completes the hat trick! ${shortScore}`,
        `HAT TRICK! ${scorerName} buries goal number three! ${shortScore}`,
        `CAPS ON THE ICE! ${scorerName} has the hat trick! ${shortScore}`
      ]);
    } else if (playerGoalsTonight >= 4) {
      pbpLine = pick([
        `SCORES! ${scorerName} has ${gWordLow} goals tonight! ${shortScore}`,
        `UNSTOPPABLE! That is ${gWordLow} goals tonight for ${scorerName}! ${shortScore}`,
        `ANOTHER ONE! ${scorerName} makes it ${gWordLow} on the night! ${shortScore}`
      ]);
    } else if (goalElev >= 3.42) {
      pbpLine = pick([
        `BAR DOWN! ${scorerName} roofs it! ${shortScore}`,
        `OFF THE IRON AND IN! ${scorerName} goes bar down! ${shortScore}`,
        `ROOF JOB! ${scorerName} wires it right under the bar! ${shortScore}`
      ]);
    } else if (goalElev >= 2.75) {
      pbpLine = pick([
        `TOP SHELF! ${scorerName} picks the upper corner! ${shortScore}`,
        `SNIPE! ${scorerName} buries it top corner! ${shortScore}`,
        `UPSTAIRS! ${scorerName} goes high glove side and scores! ${shortScore}`
      ]);
    } else {
      pbpLine = pick([
        `SCORES! ${scorerName}! ${shortScore}`,
        `GOAL! ${scorerName} lights the lamp! ${shortScore}`,
        `HE SCORES — ${scorerName} buries it for ${teamName}! ${shortScore}`,
        `IN THE BACK OF THE NET! ${scorerName} cashes in! ${shortScore}`,
        `BANG! ${scorerName} finds the twine! ${shortScore}`,
        `SCORES! ${scorerName} finishes it off! ${shortScore}`
      ]);
    }

    const scorerOvr = (scorerObj && scorerObj.overall) || 84;
    const oppGoalie = state.players.find(p => p.isGoalie && p.team !== scoringSide);
    const oppGoalieOvr = (oppGoalie && oppGoalie.overall) || 84;
    const villJob = (scorerObj && scorerObj.villagerOccupation) || 'local villager';

    let colorLine;
    if (isVillagerScorer) {
      colorLine = pick([
        `DO YOU BELIEVE IN MIRACLES?! ${scorerName} — an emergency substitute ${villJob} pulled straight out of town — just scored a goal in the M. E. H. L.!`,
        `HOLD EVERYTHING! ${scorerName} isn't even on the season roster — that's the temporary emergency ${villJob} cashing in while filling in off the street!`,
        `Every tavern back home is going to tell this story forever — emergency backup ${scorerName} the ${villJob} just beat ${oppGoalie ? oppGoalie.name : 'a pro goaltender'}!`
      ]);
    } else if (state.isOvertime || ev.isOTWinner) {
      colorLine = isComebackLead
        ? pick([
            `From down ${defWordLow} goals earlier in regulation all the way to an overtime victory — an unforgettable comeback by ${teamName}!`,
            `${oppTeamName} had total control earlier up by ${defWordLow}, and ${teamName} just refused to quit until ${scorerName} ended it in overtime!`
          ])
        : scorerOvr <= 80
          ? pick([
              `What an improbable overtime hero — nobody had ${scorerName} circled as the superstar, yet what a clutch winner!`,
              `Of all the skaters on the ice, the unsung underdog ${scorerName} delivers the sudden-death dagger!`
            ])
          : pick([
              `Sudden-death dagger by ${scorerName} — cold-blooded finish with the game on the line!`,
              `One mistake in three-on-three overtime and ${scorerName} makes them pay immediately!`
            ]);
    } else if (isComebackLead) {
      colorLine = pick([
        `${oppTeamName} jumped out early by ${defWordLow}, and since then ${teamName} has rattled off ${runWordLow} unanswered goals to flip this game completely upside down!`,
        `Look at the momentum swing — down by ${defWordLow} earlier, ${teamName} chipped away shift by shift and now holds the lead!`,
        `Total stunner for ${oppTeamName}! They built a ${defWordLow}-goal cushion, let the foot off the gas, and ${teamName} just stormed right past them.`
      ]);
    } else if (isComebackTie) {
      colorLine = pick([
        `${runWordCap} straight unanswered goals for ${teamName} after falling behind by ${defWordLow} — all the momentum is on their bench right now!`,
        `${oppTeamName} owned the early portion of this game up by ${defWordLow}, and ${teamName} has clawed all the way back to square one!`,
        `Resilience personified by ${teamName} — down ${defWordLow} goals earlier, and now we have a brand-new game!`
      ]);
    } else if (isUnansweredRun) {
      colorLine = pick([
        `That is ${runWordLow} unanswered goals in a row now for ${teamName} — once the floodgates opened, ${oppTeamName} has had no answer!`,
        `${runWordCap} straight goals without a reply! ${teamName} is tilting the ice completely in their favor right now.`,
        `Count them — ${runWordLow} consecutive goals by ${teamName}, turning this scoreboard into an avalanche!`
      ]);
    } else if (isClawingBack) {
      const remDef = oppScore - myScore;
      colorLine = pick([
        `Don't touch that dial — that's ${runWordLow} straight goals for ${teamName} to trim the deficit to ${remDef === 1 ? 'just one' : remDef}!`,
        `${teamName} is waking right up! ${runWordCap} in a row now after trailing big, and suddenly ${oppTeamName} is gripping the sticks tight.`
      ]);
    } else if (isSeesawLeadChange) {
      colorLine = pick([
        `Another lead change in a wild back-and-forth affair — neither side has been able to hold onto front-runner status tonight!`,
        `First one team punches ahead, then the other answers right back — pure seesaw hockey from start to finish!`
      ]);
    } else if (st.streakCount === 2 && myScore > oppScore && prevMyScore === oppScore && st.firstScorerSide === oppSide) {
      colorLine = pick([
        `${oppTeamName} struck first tonight, and ${teamName} has answered right back with two straight goals to seize their first lead!`,
        `Back-to-back goals for ${teamName} after conceding the opener — complete momentum reversal!`
      ]);
    } else if (ev.isPowerPlayGoal) {
      colorLine = pick([
        `${teamName} cashes in on the power play — crisp puck movement to pull the penalty kill apart!`,
        `Clinical three-on-two execution by ${teamName} to convert with the man advantage!`,
        `Make a mistake taking a penalty against ${teamName}, and that power-play unit makes you pay.`
      ]);
    } else if (playerGoalsTonight === 2) {
      colorLine = scorerOvr <= 80
        ? pick([
            `Two goals tonight for ${scorerName}! Completely unexpected offensive outburst from an unsung grinder!`,
            `Multi-goal night for ${scorerName} — nobody saw that coming on the pre-game scouting report!`
          ])
        : pick([
            `Second goal tonight for ${scorerName} — officially on hat-trick watch now.`,
            `${scorerName} is feeling it tonight — two goals already and hunting for a third!`,
            `Every time ${scorerName} touches the puck in the slot tonight, it looks dangerous.`
          ]);
    } else if (playerGoalsTonight === 3) {
      colorLine = pick([
        `Three goals tonight — ${scorerName} has been completely unstoppable in the offensive zone!`,
        `A clinic in finishing — three goals on the board for ${scorerName}!`
      ]);
    } else if (playerGoalsTonight >= 4) {
      colorLine = pick([
        `${gWord} goals tonight for ${scorerName} — an unforgettable individual performance!`,
        `${gWord} goals in a single game! Defenders simply have no answer for ${scorerName} tonight.`
      ]);
    } else if (scorerOvr <= 80 && (oppGoalieOvr >= 88 || Math.random() < 0.72)) {
      colorLine = pick([
        `What an unexpected bonus for ${teamName} — ${scorerName} is not known around the league as a headline scorer, yet buries that chance!`,
        `Surprise finish there! Nobody expected ${scorerName} to outduel ${oppGoalie ? oppGoalie.name : 'the goalie'} clean like that!`,
        `Depth scoring makes all the difference — ${scorerName} steps up way above expectations on that release!`
      ]);
    } else if (scorerOvr >= 92 && Math.random() < 0.48) {
      colorLine = pick([
        `Right on script — everyone knows ${scorerName} is one of the premier talents in Middle-earth, and you cannot leave a star like that open!`,
        `Zero surprise there — when a world-class finisher like ${scorerName} gets time in the slot, it is in the back of the net.`,
        `Superstars do superstar things — give ${scorerName} half a stride of room and the red light is coming on.`
      ]);
    } else if (goalElev >= 2.85) {
      colorLine = pick([
        `Picked that top corner clean where the goalie had zero chance.`,
        `Postage-stamp snipe right under the bar by ${scorerName}!`,
        `No goaltender in Middle-earth is catching that — laser beam into the top shelf.`,
        `Head up all the way, saw daylight above the shoulder, and roofed it.`
      ]);
    } else if (ev.assists && ev.assists.length > 0) {
      const primary = ev.assists[0].name;
      colorLine = pick([
        `Crisp setup from ${primary} right on the tape.`,
        `Great pass by ${primary} to open up the net.`,
        `${primary} threads the seam, and ${scorerName} makes no mistake.`,
        `Vision from ${primary} drew the defense over and left ${scorerName} wide open.`,
        `Picture-perfect give-and-go — ${primary} put that pass on a silver platter.`,
        `Goalie had to respect ${primary}, and that cross-ice feed froze the crease.`
      ]);
    } else if (style === 'sniper') {
      colorLine = pick([
        `${scorerName} picked that corner with a lightning-quick release.`,
        `Off the blade in a blink — classic sniper's finish from ${scorerName}.`,
        `Used the defender as a screen and snapped it past the blocker.`
      ]);
    } else if (style === 'grinder') {
      colorLine = pick([
        `Hard-working finish right on the doorstep.`,
        `Won the body position in the blue paint and muscled it home.`,
        `Greasy, determined goal right in the trenches by ${scorerName}.`
      ]);
    } else {
      colorLine = pick([
        `All ${scorerName} on the unassisted individual effort.`,
        `Created the turnover, drove the lane, and finished it solo.`,
        `Pure speed and determination from ${scorerName} to cash that one in.`,
        `Patient hands in tight to wait out the goaltender and tuck it home.`
      ]);
    }

    // Brief 160ms gap for the initial horn blast, then immediate major-event call!
    this._scheduleTimeout(() => {
      this.enqueueExchange(
        [
          { speaker: 'pbp', text: pbpLine, delayAfter: 180 },
          { speaker: 'color', text: colorLine, delayAfter: 240 }
        ],
        4,
        false,
        { majorInterrupt: true }
      );
      this.banterCooldown = Math.max(this.banterCooldown, 11.0);
    }, 160);
  }

  /**
   * Dedicated 2-announcer commentary for penalties (Major Brawls, Wizard Lightning, Delayed Call & Sin Bin)!
   */
  onPenalty(state, info) {
    if (this.mode === 'off' || !info || !info.offender) return;
    const offenderName = info.offender.name;
    const refName = (info.referee && info.referee.name) || 'the referee';
    const callLower = String(info.callName || 'roughing').toLowerCase();
    const oppSide = isLeftSide(info.offender.team) ? 'right' : 'left';
    const ppTeam = (state.teamNames && state.teamNames[oppSide]) || 'the opposing club';

    if (info.stage === 'major_brawl') {
      const victimName = (info.victim && info.victim.name) || 'the opponent';
      const moveId = (info.moveSpec && info.moveSpec.id) || 'stick_bonk_behind';
      const just = info.justification || {};
      const reasonKind = just.reasonKind || 'agitator_chaos';
      this.pbpExciteCooldown = 5.5;
      this.banterCooldown = Math.max(this.banterCooldown, 15.0);

      let pbpBrawl;
      if (moveId === 'glass_yeet') {
        pbpBrawl = pick([
          `OH MY GOODNESS! ${offenderName} bends down, hoists ${victimName} overhead, skates right up to the boards, and throws them into the crowd!`,
          `ARE YOU KIDDING ME?! ${offenderName} scoops ${victimName} high above their helmet, carries them across the ice, and launches them into the first row!`,
          `STOP THE PRESSES! ${offenderName} deadlifts ${victimName} overhead, skates straight to the plexiglass, and hurls them into the audience!`
        ]);
      } else if (moveId === 'helicopter_slam') {
        pbpBrawl = pick([
          `COMPLETE PANDEMONIUM! ${offenderName} spins ${victimName} overhead like a helicopter and slams them to the ice!`,
          `UTTER BEDLAM! ${offenderName} twirls ${victimName} overhead like a propeller before slamming them flat!`,
          `WRESTLING RING ON ICE! ${offenderName} airplane-spins ${victimName} above the helmets and drops them!`
        ]);
      } else if (moveId === 'haymaker_uppercut') {
        pbpBrawl = pick([
          `GLOVES ARE OFF! ${offenderName} launches ${victimName} sky-high with a massive uppercut!`,
          `WHAT A HAYMAKER! ${offenderName} sends ${victimName} flipping through the air!`,
          `BOOM! ${offenderName} uncorks a wind-up uppercut that sends ${victimName} airborne!`
        ]);
      } else if (moveId === 'stick_bonk_behind') {
        pbpBrawl = pick([
          `WHAT A CHEAP SHOT! ${offenderName} sneaks up behind ${victimName} with a two-handed stick chop — timber!`,
          `OUTRAGEOUS! ${offenderName} tiptoes behind ${victimName} and levels them like a felled oak tree!`,
          `DIRTY POOL! ${offenderName} creeps up from behind and whacks ${victimName} flat onto the ice!`
        ]);
      } else if (moveId === 'can_opener_flip') {
        pbpBrawl = pick([
          `UNBELIEVABLE! ${offenderName} hooks the skates from behind and flips ${victimName} heels over head!`,
          `SNEAK ATTACK! ${offenderName} yanks the skates right out from under ${victimName}!`,
          `SHAMELESS! ${offenderName} slips the blade between ${victimName}'s skates and upends them completely!`
        ]);
      } else {
        pbpBrawl = pick([
          `PURE MAYHEM! ${offenderName} leaps onto ${victimName}'s shoulders and pounds on the helmet!`,
          `ABSOLUTE CIRCUS ON ICE! ${offenderName} climbs right onto ${victimName}'s back like a wild goblin!`,
          `MADNESS OUT THERE! ${offenderName} jumps piggyback onto ${victimName} swinging both gloves!`
        ]);
      }

      let whyLine;
      if (reasonKind === 'payback_for_penalties') {
        whyLine = pick([
          `That bad blood has been simmering ever since ${victimName} took a penalty on ${offenderName} earlier — ${offenderName} kept a mental receipt and finally came to collect!`,
          `${offenderName} was still seething over getting fouled by ${victimName} earlier in the game, and that simmering resentment just boiled right over!`,
          `Remember that penalty ${victimName} committed on ${offenderName} earlier? ${offenderName} never let it go and waited for the chance to retaliate!`
        ]);
      } else if (reasonKind === 'payback_for_hits') {
        whyLine = pick([
          `You could feel that retaliation coming — ${victimName} rocked ${offenderName} earlier in the game, and ${offenderName} has been hunting payback ever since!`,
          `That was pure score-settling! ${offenderName} never forgot taking a heavy body check from ${victimName} earlier and finally lost all composure.`,
          `${offenderName} took exception to getting flattened by ${victimName} on an earlier shift and decided to exact revenge the ugly way!`,
          `Bad blood from those earlier collisions! ${victimName} had ${offenderName}'s number physically, and ${offenderName} just boiled right over.`
        ]);
      } else if (reasonKind === 'boiling_feud') {
        whyLine = pick([
          `Those two have been chirping, slashing, and shoving all night long — that personal feud between ${offenderName} and ${victimName} finally exploded!`,
          `Every shift ${offenderName} and ${victimName} shared the ice you could see the hatred building, and the lid just blew clean off!`,
          `No mystery why ${offenderName} singled out ${victimName} — they have been locked in a running battle since the opening period!`
        ]);
      } else if (reasonKind === 'pocket_picked_rage') {
        whyLine = pick([
          `Pure embarrassment boiling over! ${victimName} picked ${offenderName}'s pocket multiple times tonight, and ${offenderName} completely snapped out of frustration!`,
          `${victimName} has been stripping the puck off ${offenderName}'s blade all game, and ${offenderName} clearly got sick of getting shown up!`,
          `When you get Pickpocketed over and over by ${victimName}, tempers fray — and ${offenderName} took the frustration out in the worst way possible!`
        ]);
      } else if (reasonKind === 'targeting_hot_scorer') {
        whyLine = pick([
          `No coincidence on the target — ${victimName} has been torching them on the scoresheet tonight, and ${offenderName} went headhunting to slow ${victimName} down!`,
          `Cynical, calculated goonery there: ${victimName} has been dominating this game, so ${offenderName} decided to take a liberty at their best weapon!`,
          `${offenderName} saw ${victimName} taking over the game offensively and crossed every line in the rulebook trying to intimidate them!`
        ]);
      } else if (reasonKind === 'scoreboard_frustration') {
        whyLine = pick([
          `Scoreboard frustration at its worst — trailing by ${just.trailingBy || 2}, ${offenderName} lost their cool and took it all out on ${victimName}!`,
          `Down on the scoreboard and tired of chasing the puck, ${offenderName} let the frustration boil over right onto ${victimName}!`,
          `Classic meltdown when things aren't going your way — ${offenderName} couldn't buy a break tonight and snapped on ${victimName}!`
        ]);
      } else if (reasonKind === 'crease_battle_snap') {
        whyLine = pick([
          `That started with chippy cross-checks in front of the crease after the whistle, and ${offenderName}'s temper went from zero to a hundred in a blink!`,
          `One extra shove in the post-whistle scrum was all it took for a hothead like ${offenderName} to completely lose it on ${victimName}!`,
          `Neither one wanted to yield an inch at the whistle, and ${offenderName} escalated a routine scrum into total mayhem!`
        ]);
      } else if (reasonKind === 'sneaky_opportunist') {
        whyLine = pick([
          `Classic sneaky opportunist move from ${offenderName} — waited until ${victimName} wasn't looking and pulled the dirtiest trick in the book!`,
          `True to reputation, ${offenderName} never wanted a fair fight — saw ${victimName}'s back turned and couldn't resist a cheap shot!`,
          `Nobody is shocked to see ${offenderName} resort to skullduggery — waited for the sneaky angle on ${victimName} and struck!`
        ]);
      } else {
        whyLine = pick([
          `With a ruthless agitator like ${offenderName}, sometimes chaos needs no invitation — saw ${victimName} within reach and chose pure violence!`,
          `${offenderName} has a notorious mean streak across Middle-earth, and ${victimName} just happened to skate into the crosshairs!`,
          `Zero discipline from a known bruiser — ${offenderName} wanted to send a brutal message and targeted ${victimName} out of nowhere!`
        ]);
      }

      const verdictLine = info.refType === 'wizard'
        ? pick([
            `Wizard Referee ${refName} finishes it with a ten-minute major lightning bolt on ${offenderName}, while ${victimName} stays in at reduced speed trying to shake off the cobwebs!`,
            `Ten-minute major! ${refName} zaps ${offenderName} solid with the staff, though ${victimName} looks noticeably rattled heading onto this power play!`,
            `Both benches are livid as ${refName} freezes ${offenderName} for a full ten minutes — and ${victimName} is clearly laboring after absorbing that shot!`
          ])
        : pick([
            `${refName} hands ${offenderName} a ten-minute major in the box, while a shaken-up ${victimName} guts it out at reduced strength on this power play!`,
            `Automatic ten-minute major from ${refName}! ${offenderName} is locked away, though ${victimName} is visibly dinged up after taking the brunt of that attack!`,
            `Both benches are still barking as ${refName} books ${offenderName} for ten minutes, and ${victimName} looks wobbly skating to the dot!`
          ]);

      // 10-Minute Majors are headline cinematic events and immediately interrupt active commentary!
      this._stopCurrentAudioOnly();
      this.enqueueExchange(
        [
          { speaker: 'pbp', text: pbpBrawl, delayAfter: 190 },
          { speaker: 'color', text: whyLine, delayAfter: 190 },
          { speaker: 'pbp', text: verdictLine }
        ],
        4,
        false,
        { majorInterrupt: true }
      );
      return;
    }

    if (info.stage === 'lightning') {
      this.pbpExciteCooldown = 4.2;
      this.banterCooldown = Math.max(this.banterCooldown, 11.0);
      this.enqueueExchange(
        [
          {
            speaker: 'pbp',
            text: pick([
              `Penalty! Wizard Referee ${refName} strikes ${offenderName} with lightning for ${callLower}!`,
              `Lightning from ${refName}! ${offenderName} is zapped in place — seven minutes for ${callLower}!`,
              `CRACK OF THUNDER! ${refName} zaps ${offenderName} right on the spot for ${callLower}!`,
              `Staff goes up and ${offenderName} gets hit with a seven-minute lightning bolt for ${callLower}!`
            ]),
            delayAfter: 200
          },
          {
            speaker: 'color',
            text: pick([
              `${offenderName} cannot move a muscle out there — ${ppTeam} goes to a three-on-two power play!`,
              `Frozen solid right on the ice! Huge seven-minute power play chance for ${ppTeam}.`,
              `You do not argue with a Wizard official — ${offenderName} is a statue on the ice for seven minutes!`,
              `Now skaters have to weave right around ${offenderName} while ${ppTeam} works the man advantage!`
            ])
          }
        ],
        2,
        false,
        { queueAfterBanter: true }
      );
      return;
    }

    if (info.stage === 'delayed') {
      this.pbpExciteCooldown = 3.0;
      this.enqueueExchange(
        [
          {
            speaker: 'pbp',
            text: pick([
              `Arm is up from ${refName} — delayed ${callLower} penalty coming on ${offenderName}!`,
              `Delayed call coming! ${refName} has ${offenderName} pegged for ${callLower}!`,
              `Referee's arm goes straight up — ${offenderName} is getting called for ${callLower} on the touch!`
            ])
          }
        ],
        2,
        false,
        { queueAfterBanter: true }
      );
      return;
    }

    if (info.stage === 'box') {
      this.pbpExciteCooldown = 4.2;
      this.banterCooldown = Math.max(this.banterCooldown, 11.0);
      this.enqueueExchange(
        [
          {
            speaker: 'pbp',
            text: pick([
              `Whistle blows! ${refName} sends ${offenderName} to the penalty box — seven minutes for ${callLower}!`,
              `Penalty call by ${refName}! ${offenderName} gets seven minutes in the box for ${callLower}!`,
              `There is the whistle — ${offenderName} heads to the sin bin for seven minutes on the ${callLower} call!`,
              `${refName} makes it official: seven minutes in the box for ${offenderName} for ${callLower}!`
            ]),
            delayAfter: 200
          },
          {
            speaker: 'color',
            text: pick([
              `${offenderName} is furious with that call, slamming the stick — ${ppTeam} gets a huge three-on-two power play!`,
              `${offenderName} is barking at the officials all the way to the box. Big power play ahead for ${ppTeam}!`,
              `Undisciplined stick there by ${offenderName}, and now ${ppTeam} has tons of open ice on the man advantage.`,
              `Coach is shaking his head on the bench — tough time to hand ${ppTeam} a seven-minute power play.`
            ])
          }
        ],
        2,
        false,
        { queueAfterBanter: true }
      );
    }
  }

  onShatterEvent(state, info) {
    if (this.mode === 'off' || !info) return;
    const stage = info.stage;

    if (stage === 'live_hit') {
      const meta = info.meta || {};
      const hitterName = (info.hitter && info.hitter.name) || meta.hitterName || 'The defender';
      const victimName = (info.victim && info.victim.name) || meta.victimName || 'the skater';
      const vicTeam = meta.victimTeamName || ((state.teamNames && info.victim && state.teamNames[info.victim.team]) || 'their team');
      const dKind = meta.destructionKind || (info.victim && info.victim.destructionKind) || 'classic_shatter';

      let pbpLine;
      if (dKind === 'pancake_flatten') {
        pbpLine = pick([
          `FLATTENED LIKE A PANCAKE!! ${hitterName} just steamrolled right over ${victimName} and squashed ${victimName} paper-thin against the ice!`,
          `OH MY WORD — STEAMROLLER!! ${hitterName} flattens ${victimName} into a human pancake decal right on the rink surface!`,
          `PANCAKED!! ${hitterName} runs clean over ${victimName} like an Oliphaunt — ${victimName} is pressed flat as parchment on the ice!`
        ]);
      } else if (dKind === 'sky_launch') {
        pbpLine = pick([
          `WE HAVE LIFTOFF!! ${hitterName} catches ${victimName} low and launches ${victimName} twenty-five feet straight up toward the arena rafters!`,
          `INTO ORBIT!! What a hip check by ${hitterName} — ${victimName} goes pinwheeling end-over-end toward the scoreboard and bursts apart on landing!`,
          `SKY-HIGH COLLISION!! ${hitterName} sends ${victimName} soaring into the rafters before crashing back down in pieces across the ice!`
        ]);
      } else if (dKind === 'ice_drill_bury') {
        pbpLine = pick([
          `PLANTED IN THE ICE!! ${hitterName} drives ${victimName} upside-down head-first straight into an ice crater — only ${victimName}'s skates are sticking up kicking!`,
          `LAWN-DARTED!! ${hitterName} drills ${victimName} helmet-first right into the frozen sheet like a fencepost with both legs twitching in the air!`,
          `BURIED!! What a hit by ${hitterName} — ${victimName} is wedged upside-down in the ice like an ostrich until we get a whistle!`
        ]);
      } else if (dKind === 'tornado_yard_sale') {
        pbpLine = pick([
          `CYCLONE YARD SALE!! ${hitterName} clips ${victimName} at full speed, spins ${victimName} like a whirling top, and flings gear and limbs in every direction!`,
          `TORNADO HIT!! ${hitterName} sends ${victimName} spinning across the zone until ${victimName} detonates into a full three-sixty yard sale!`,
          `WHIRLWIND COLLISION!! ${hitterName} spins ${victimName} like a top and scatters ${victimName} across every square foot of ice!`
        ]);
      } else {
        pbpLine = pick([
          `OH MY GOODNESS!! ${hitterName} just detonated ${victimName} with a monster shoulder check — ${victimName} literally broke apart into head, torso, arms, and legs across the ice!`,
          `KABOOM!! What an earth-shattering hit by ${hitterName}! ${victimName} just exploded into separate pieces sliding all over the ice!`,
          `MERCIFUL VALAR!! ${hitterName} steps up and levels ${victimName} so hard that ${victimName}'s head, torso, and limbs have come completely apart on the ice!`,
          `THUNDEROUS COLLISION! ${hitterName} obliterates ${victimName} in open ice — ${victimName} has shattered like armor plates across the rink!`
        ]);
      }
      const colorLine = pick([
        `And look at the referees — neither arm is up! That looked completely clean, so play keeps rolling while ${vicTeam} is down a skater until the next whistle!`,
        `No whistle and no penalty! ${victimName} is completely destroyed on the ice and out of the play until we get a stoppage!`,
        `Play continues right around the wreckage — the officials saw a clean legal check, so we play on until the whistle!`
      ]);

      this.pbpExciteCooldown = 4.5;
      this.banterCooldown = Math.max(this.banterCooldown, 12.0);
      this._stopCurrentAudioOnly();
      this.enqueueExchange(
        [
          { speaker: 'pbp', text: pbpLine, delayAfter: 185 },
          { speaker: 'color', text: colorLine }
        ],
        4,
        false,
        { majorInterrupt: true }
      );
      return;
    }

    if (stage === 'big_ben_chase_punch') {
      const dn = (info.dude && info.dude.name) || 'the RingDude';
      const pbpLine = pick([
        `MEGATON PUNCH!! BIG BEN FINALLY CATCHES ${dn.toUpperCase()} AND UNLOADS A HAYMAKER — ${dn} JUST EXPLODED INTO PIECES ALL OVER THE RINK!!`,
        `HE GOT HIM!! Big Ben corners ${dn} and lands the right hook of the century — there are RingDude pieces ricocheting off every board in the building!!`,
        `KA-POW!! One punch from Big Ben and ${dn} is in seven pieces flying in seven different directions!!`
      ]);
      const colorLine = pick([
        `Heads up on the benches! Those pieces are coming off the boards like pinballs!`,
        `I've seen raid bosses go down slower than that! Big Ben does NOT miss!`,
        `${dn} had the wheels, but you can only outrun a raid leader for so long!`
      ]);
      this.pbpExciteCooldown = 4.5;
      this.banterCooldown = Math.max(this.banterCooldown, 10.0);
      this._stopCurrentAudioOnly();
      this.enqueueExchange(
        [
          { speaker: 'pbp', text: pbpLine, delayAfter: 170 },
          { speaker: 'color', text: colorLine }
        ],
        4,
        false,
        { majorInterrupt: true }
      );
      return;
    }

    if (stage === 'big_ben_chase_exit') {
      this.enqueueExchange(
        [
          {
            speaker: 'pbp',
            text: pick([
              `And Big Ben hurdles right back over the glass into the crowd like nothing happened! Job done!`,
              `Big Ben vaults back into the stands and takes his seat — the crowd is giving him a standing ovation!`
            ])
          }
        ],
        2,
        false
      );
      return;
    }

    if (stage === 'big_ben_chase_ko') {
      const now = Date.now();
      if (this._lastBigBenKoAt && now - this._lastBigBenKoAt < 2500) return;
      this._lastBigBenKoAt = now;
      const vn = (info.victim && info.victim.name) || 'A skater';
      this.enqueueExchange(
        [
          {
            speaker: 'pbp',
            text: pick([
              `OH! ${vn} skated right into Big Ben and bounced off like a pinball — he's out cold on the ice!`,
              `${vn} gets in Big Ben's way and pays for it — flattened! He's down and he's not getting up anytime soon!`,
              `Don't get between Big Ben and his target! ${vn} just got knocked clean out!`
            ])
          }
        ],
        3,
        false
      );
      return;
    }

    if (stage === 'big_ben_banging') {
      const variant = (info.bigBen && info.bigBen.variant) || 'glass_crash';
      let pbpLine;
      let colorLine;
      if (variant === 'ring_dude_chase') {
        const dn = (info.bigBen && info.bigBen.chaseDude && info.bigBen.chaseDude.name) || 'a RingDude';
        pbpLine = pick([
          `WHAT IN MIDDLE-EARTH — BIG BEN JUST PICKED UP ${dn.toUpperCase()} IN THE STANDS AND HURLED 'EM OVER THE GLASS ONTO THE ICE!!`,
          `BIG BEN HAS HAD ENOUGH!! He grabs RingDude ${dn} out of the crowd and THROWS him onto the rink — and now Big Ben is jumping the glass after 'em!!`
        ]);
        colorLine = pick([
          `Run, ${dn}, RUN!! He's quicker than Big Ben but Big Ben does not get tired!`,
          `Everybody stay OUT of Big Ben's way — anyone who bumps into him is going to get flattened!`
        ]);
        this._stopCurrentAudioOnly();
        this.enqueueExchange(
          [
            { speaker: 'pbp', text: pbpLine, delayAfter: 140 },
            { speaker: 'color', text: colorLine }
          ],
          4,
          false,
          { majorInterrupt: true }
        );
        return;
      }
      if (variant === 'cannonball_splash') {
        pbpLine = pick([
          `HOLD EVERYTHING — LOOK UP IN THE RAFTERS!! Giant superfan BIG BEN in the huge white hoodie just lost his balance on the upper catwalk yelling CANNONBALL!`,
          `HEADS UP ON THE ICE!! Big Ben is teetering up on the scoreboard catwalk in that giant white hoodie and there is a massive shadow growing on the rink!`
        ]);
        colorLine = pick([
          `Look at the target shadow expanding on the ice — everybody get out of the landing zone before Big Ben drops out of the sky!!`,
          `That catwalk railing was NOT rated for a warrior the size of Big Ben — watch out below!!`
        ]);
      } else if (variant === 'runaway_cart') {
        pbpLine = pick([
          `WAIT A SECOND — THE RINK GATE JUST FLEW OPEN!! It's BIG BEN in the giant white hoodie sprinting onto the ice after a spilled bucket of nachos and he's losing his footing!`,
          `RUNAWAY BIG BEN!! Big Ben just burst through the zamboni gate chasing his arena nachos at full speed and his sneakers have zero traction on the ice!`
        ]);
        colorLine = pick([
          `Once a man four times normal size starts tumbling on fresh ice, folks, he becomes a four-ton human bowling ball!!`,
          `Somebody clear the lane — Big Ben has hit the ice at full stride and he cannot stop!!`
        ]);
      } else if (variant === 'bench_crowd_surf') {
        pbpLine = pick([
          `UH-OH — LOOK AT THE BOARDS!! Big Ben climbed up onto the dasher rail in his giant white hoodie trying to lead the wave and take a selfie!`,
          `WHOA BIG BEN!! Arena legend Big Ben is perched way up on the rail waving both giant arms over the top of the glass!`
        ]);
        colorLine = pick([
          `He's way above the top edge of the glass — one wobble forward and Big Ben is going clean over the plexiglass onto the ice!`,
          `Put the phone away, Big Ben, you're leaning past the top of the glass!!`
        ]);
      } else {
        pbpLine = pick([
          `Hold on — look down by the plexiglass! That is BIG BEN in the giant white hoodie hammering both massive fists against the glass!`,
          `Uh-oh, look behind the boards — arena legend BIG BEN, about four times the size of a normal fan in that huge white hoodie, is pounding away on the glass!`,
          `Listen to that plexiglass rattle! Big Ben is leaning his whole massive chubby frame into the glass and banging away right behind the play!`
        ]);
        colorLine = pick([
          `That tempered glass was built for slapshots, NOT for Big Ben leaning his full weight into it! Look at the pane flexing!`,
          `You can barely see his face under that oversized white hood except the five-o'clock shadow — easy on the glass, Big Ben!!`
        ]);
      }
      this.enqueueExchange(
        [
          { speaker: 'pbp', text: pbpLine, delayAfter: 140 },
          { speaker: 'color', text: colorLine }
        ],
        3,
        false
      );
      return;
    }

    if (stage === 'big_ben_crash') {
      const meta = info.meta || {};
      const variant = (info.bigBen && info.bigBen.variant) || meta.variant || 'glass_crash';
      const sh = Array.isArray(meta.shatteredNames) ? meta.shatteredNames : [];
      const dz = Array.isArray(meta.dazedNames) ? meta.dazedNames : [];
      const aftermath = sh.length > 0
        ? `${sh.join(' and ')} got completely destroyed on impact${dz.length > 0 ? `, and ${dz.join(', ')} are wobbling around dazed` : ''}!`
        : (dz.length > 0
            ? `The shockwave just left ${dz.join(', ')} wobbling around completely dazed!`
            : `Big Ben is sprawled right across the ice in the middle of live play!`);

      let pbpLine;
      if (variant === 'cannonball_splash') {
        pbpLine = pick([
          `CANNONBALL FROM THE RAFTERS!! BIG BEN DROPS STRAIGHT OUT OF THE SKY ONTO THE ICE!! What a crater impact in that giant white hoodie — ${aftermath}`,
          `KABOOM FROM ABOVE!! Big Ben tucked his knees and cannonballed thirty feet onto the rink — ${aftermath}`
        ]);
      } else if (variant === 'runaway_cart') {
        pbpLine = pick([
          `STRIKE!! BIG BEN TRIPS AND BARREL-ROLLS ACROSS THE RINK LIKE A GIANT WHITE BOWLING BALL!! Skaters are flying everywhere — ${aftermath}`,
          `HUMAN AVALANCHE!! Big Ben somersaulted fifty feet across the ice chasing his nachos — ${aftermath}`
        ]);
      } else if (variant === 'bench_crowd_surf') {
        pbpLine = pick([
          `OVER THE TOP OF THE GLASS!! Big Ben vaults clean over the intact plexiglass and lands in a SEISMIC BUTT-DROP on the ice — ${aftermath}`,
          `EARTHQUAKE ON THE RINK!! Big Ben flipped right over the top of the glass into a monster seat-drop — ${aftermath}`
        ]);
      } else {
        pbpLine = pick([
          `OH NO!! BIG BEN JUST FELL RIGHT THROUGH THE GLASS!! The entire plexiglass panel exploded and Big Ben belly-flopped onto the ice — ${aftermath}`,
          `CRASH!! DOWN GOES THE GLASS AND DOWN GOES BIG BEN!! That giant white hoodie just came crashing straight onto the ice surface — ${aftermath}`,
          `SWEET MERCY!! Big Ben pounded one time too many and toppled clean through the tempered glass onto the rink — ${aftermath}`
        ]);
      }
      const colorLine = pick([
        `And the referees are keeping their whistles in their pockets! Play continues right around Big Ben on the ice until the next stoppage!`,
        `No whistle! Skaters are literally having to stickhandle around Big Ben's giant white hoodie until we get a stoppage of play!`
      ]);
      this.pbpExciteCooldown = 4.5;
      this.banterCooldown = Math.max(this.banterCooldown, 12.0);
      this._stopCurrentAudioOnly();
      this.enqueueExchange(
        [
          { speaker: 'pbp', text: pbpLine, delayAfter: 185 },
          { speaker: 'color', text: colorLine }
        ],
        4,
        false,
        { majorInterrupt: true }
      );
      return;
    }

    if (stage === 'big_ben_cleanup') {
      const aff = Array.isArray(info.affectedNames) ? info.affectedNames : [];
      const reas = Array.isArray(info.reassembledNames) ? info.reassembledNames : [];
      const variant = info.variant || (info.meta && info.meta.variant) || 'glass_crash';
      if (aff.length === 0) return;
      let pbpLine;
      if (variant === 'glass_crash') {
        pbpLine = reas.length > 0
          ? `The ice crew has hauled Big Ben back into the stands, popped in a fresh sheet of glass, and put ${reas.join(' and ')} back together!`
          : `Arena maintenance finally got Big Ben off the ice and locked a brand-new plexiglass panel into the stanchions!`;
      } else {
        pbpLine = reas.length > 0
          ? `The arena crew has finally escorted Big Ben off the ice, patched up the dents, and put ${reas.join(' and ')} back together!`
          : `Arena security finally helped Big Ben up off the ice and back to his seat before the faceoff!`;
      }
      const colorLine = `Everyone caught in Big Ben's impact zone — ${aff.join(', ')} — still has stars spinning around their helmets and is going to be dazed for the next couple minutes!`;
      this.enqueueExchange(
        [
          { speaker: 'pbp', text: pbpLine, delayAfter: 165 },
          { speaker: 'color', text: colorLine }
        ],
        3,
        false
      );
      return;
    }

    if (stage === 'ring_dudes_invasion') {
      const rd = info.ringDudes || {};
      const cheer = rd.cheerTeamName || 'their favorite team';
      const opp = rd.oppTeamName || 'the opposing team';
      const pbpLine = pick([
        `WAIT A SECOND — FANS ON THE ICE!! It's THE RINGDUDES! Kinship leader Jory, Sly Mathee, Odo, Sal, Big Mouth Shadow, Crazy Tal, and Pwnage just hopped the boards in ${cheer} jerseys and scarves, and they are going right after ${opp}!`,
        `OH MY GOODNESS, WE HAVE A FAN INVASION! Here come THE RINGDUDES wearing ${cheer} colors! Blonde Hobbit minstrel Jory is leading Crazy Tal, Pwnage's unstoppable boots, and the whole kinship straight at ${opp}!`,
        `HOLD EVERYTHING — THE RINGDUDES HAVE BROKEN ONTO THE ICE!! Seven die-hard ${cheer} kinship fans led by Jory and red-bearded Crazy Tal are swarming ${opp} right in the middle of live play!`
      ]);
      const colorLine = pick([
        `They're only about thirty overall, though these RingDudes are stubborn — it takes four to six solid hits before one of them finally bursts into pieces, and watch Sly Mathee sneaking behind ${opp}'s backs!`,
        `Look at Pwnage's boots churning non-stop, Big Mouth Shadow yelling through a megaphone, and Crazy Tal picking a fight he definitely cannot finish!`
      ]);
      this.pbpExciteCooldown = 4.0;
      this.banterCooldown = Math.max(this.banterCooldown, 11.0);
      this._stopCurrentAudioOnly();
      this.enqueueExchange(
        [
          { speaker: 'pbp', text: pbpLine, delayAfter: 175 },
          { speaker: 'color', text: colorLine }
        ],
        4,
        false,
        { majorInterrupt: true }
      );
      return;
    }

    if (stage === 'big_ben_scolds_sal') {
      const pbpLine = pick([
        `Listen to the stands — even BIG BEN, great warrior and raid leader in that giant white hoodie, is bellowing down at Guardian Sal because Sal's hateful trash-talk is way out of line!`,
        `Big Ben is visibly fed up in the front row! Raid leader Big Ben is yelling at Sal to cut out the toxic remarks — you know Sal is way out of line when Big Ben loses patience with him!`
      ]);
      const colorLine = pick([
        `Big Ben runs a tight raid, folks, and hateful Guardian Sal has pushed every last one of his buttons tonight!`,
        `When a warrior and raid leader the size of Big Ben tells you to watch your mouth, Sal, you really ought to listen!`
      ]);
      this.enqueueExchange(
        [
          { speaker: 'pbp', text: pbpLine, delayAfter: 150 },
          { speaker: 'color', text: colorLine }
        ],
        3,
        false
      );
      return;
    }

    if (stage === 'ring_dude_hit') {
      const nowMs = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
      if (this.currentSpeech || this.microCallCooldown > 0) return;
      if (this._lastRingDudeHitCallAt && (nowMs - this._lastRingDudeHitCallAt) < 4200) return;
      this._lastRingDudeHitCallAt = nowMs;
      const dude = info.dude || {};
      const hitterName = (info.hitter && info.hitter.name) ? info.hitter.name : 'Big hit';
      const hitsLeft = Number(info.hitsLeft) || 1;
      const dName = dude.name || 'that RingDude';
      const pbpLine = hitsLeft === 1
        ? pick([
            `${hitterName} sends ${dName} flying — one more hit and they burst!`,
            `Big check on ${dName} — hanging on by one hit!`,
            `${dName} gets knocked down — one hit left!`
          ])
        : pick([
            `${hitterName} knocks ${dName} across the ice — still scrambling back up!`,
            `Heavy hit on ${dName}, and ${dName} shakes it off!`
          ]);
      this.microCallCooldown = 1.8;
      this.enqueueExchange([{ speaker: 'pbp', text: pbpLine, delayAfter: 90 }], 1.6, false);
      return;
    }

    if (stage === 'ring_dude_shattered') {
      const nowMs = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
      if (this._lastRingDudeShatterCallAt && (nowMs - this._lastRingDudeShatterCallAt) < 5500) {
        return;
      }
      this._lastRingDudeShatterCallAt = nowMs;
      const dude = info.dude || {};
      const hitterName = (info.hitter && info.hitter.name) ? info.hitter.name : 'a thunderous hit';
      const key = dude.ringDudeKey || '';
      let pbpLine;
      if (key === 'pwnage') {
        pbpLine = `BOOM! ${hitterName} blasts sturdy Elf Pwnage into seven pieces — and look at the ice, Pwnage's famous boots STILL won't stop moving!!`;
      } else if (key === 'crazytal') {
        pbpLine = `WHAM!! Crazy Tal jumped beard-first into ${hitterName}, a fight he was NOT prepared to finish, and shattered across the rink!`;
      } else if (key === 'jory') {
        pbpLine = `CRUNCH! Kinship leader Jory took himself way too seriously and ${hitterName} just sent him and his lute flying into seven pieces!`;
      } else if (key === 'sal') {
        pbpLine = `KABOOM! ${hitterName} obliterates hateful Guardian Sal into pieces — and Big Ben up in the white hoodie isn't shedding a single tear!`;
      } else if (key === 'slymathee') {
        pbpLine = `CAUGHT IN THE ACT! Sly Mathee tried sneaking behind ${hitterName}'s back and got shattered into pieces on contact!`;
      } else if (key === 'bigmouthshadow') {
        pbpLine = `SMASH! ${hitterName} explodes Big Mouth Shadow into pieces — and somehow he was STILL yelling something nobody needed to hear!`;
      } else {
        pbpLine = `BOOM! ${hitterName} trucks thirty-overall RingDude ${dude.name || 'Odo'} and shatters him into pieces right on the ice!`;
      }
      this.enqueueExchange([{ speaker: 'pbp', text: pbpLine }], 3, false);
      return;
    }

    if (stage === 'stoppage_replay') {
      const meta = info.meta || {};
      if (meta.isBigBen) {
        const variant = meta.variant || 'glass_crash';
        let pbpLine;
        let colorLine;
        if (variant === 'cannonball_splash') {
          pbpLine = `Now that we have a whistle, roll the replay of Big Ben dropping straight out of the arena rafters in a cannonball!`;
          colorLine = `Look at the shadow grow on the ice — thirty feet down in that giant white hoodie and play just kept rolling right around the crater!`;
        } else if (variant === 'runaway_cart') {
          pbpLine = `Whistle on the play — let's see the instant replay of Big Ben barrel-rolling across the ice like a giant bowling ball!`;
          colorLine = `He came flying out of the gate chasing his spilled nachos, lost an edge, and somersaulted right through live traffic!`;
        } else if (variant === 'bench_crowd_surf') {
          pbpLine = `Stoppage in play — watch the replay of Big Ben vaulting clean over the top of the glass into that seismic butt-drop!`;
          colorLine = `Didn't even break a pane of glass — cleared all eight feet of plexiglass and rattled every skate blade in the building!`;
        } else {
          pbpLine = pick([
            `Now that we finally have a stoppage, let's roll the instant replay of Big Ben crashing straight through the arena glass!`,
            `Whistle on the play — take another look at the moment Big Ben leaned too hard and brought the entire plexiglass panel down onto the ice!`
          ]);
          colorLine = pick([
            `Watch the glass flex — one pound, two pounds, and then three-plus-times-human-sized Big Ben in that big white hoodie comes belly-flopping right onto the rink!`,
            `That is pure chaos — tempered glass flying everywhere, skaters shattered and dazed, and play just kept right on rolling around Big Ben!`
          ]);
        }
        this._stopCurrentAudioOnly();
        this.enqueueExchange(
          [
            { speaker: 'pbp', text: pbpLine, delayAfter: 180 },
            { speaker: 'color', text: colorLine }
          ],
          4,
          false,
          { majorInterrupt: true }
        );
        return;
      }
      const hitterName = meta.hitterName || 'the hitter';
      const victimName = meta.victimName || 'the puck carrier';
      const dKind = meta.destructionKind || 'classic_shatter';

      const replayDesc = dKind === 'pancake_flatten'
        ? `steamrolled ${victimName} flat as a pancake`
        : (dKind === 'sky_launch'
            ? `launched ${victimName} sky-high toward the rafters`
            : (dKind === 'ice_drill_bury'
                ? `planted ${victimName} upside-down in the ice`
                : (dKind === 'tornado_yard_sale'
                    ? `spun ${victimName} into a cyclone yard sale`
                    : `shattered ${victimName}`)));

      const pbpLine = pick([
        `Now that we have a whistle, take another look on the replay at the freight-train collision where ${hitterName} ${replayDesc}!`,
        `Stoppage in play — let's roll the replay of that seismic hit by ${hitterName} that ${replayDesc}!`,
        `Here is the slow-motion replay of ${hitterName} stepping into ${victimName} — watch the moment of impact!`
      ]);
      const colorLine = pick([
        `Watch the skates and the shoulder — elbow tucked, blades flat on the ice, shoulder straight through the chest! That is a one hundred percent textbook, totally legal hit.`,
        `As wild as the aftermath looks on the ice, that is completely clean hockey! Glided into contact, no charge, no head contact — totally legal check by ${hitterName}.`,
        `You cannot draw up a cleaner heavy body check than that — ${hitterName} timed it to perfection, stayed completely within the rules, and took ${victimName} right out of the play!`
      ]);

      this._stopCurrentAudioOnly();
      this.enqueueExchange(
        [
          { speaker: 'pbp', text: pbpLine, delayAfter: 180 },
          { speaker: 'color', text: colorLine }
        ],
        4,
        false,
        { majorInterrupt: true }
      );
      return;
    }

    if (stage === 'stretcher_and_villager') {
      const meta = info.meta || {};
      const victimName = meta.victimName || 'the injured star';
      const vicTeam = meta.victimTeamName || 'the bench';
      const dest = meta.destination || { name: "Elrond's House of Healing", remedy: 'Kingsfoil athelas and Elven song' };
      const vSpec = meta.villagerSpec || { name: 'Hob Hayseed', occupation: 'local turnip-farmer' };

      const pbpLine = pick([
        `Out comes the stretcher crew! They are stacking ${victimName}'s head, torso, and limbs onto the stretcher to rush them straight to ${dest.name}!`,
        `The healers have gathered all of ${victimName}'s components onto the stretcher — off to ${dest.name} for ten minutes of ${dest.remedy}!`,
        `Careful with the head on the pillow there — ${victimName} is being carried off on a stretcher to ${dest.name} to be put back together!`
      ]);
      const colorLine = pick([
        `And for the next ten minutes, ${vicTeam} has pulled emergency backup villager ${vSpec.name} — a thirty-overall ${vSpec.occupation} — right out of town! Hang on tight, ${vSpec.name}!`,
        `Look who just hopped over the boards in an oversized sweater: ${vSpec.name}, a local ${vSpec.occupation}! Thirty overall skill, barely able to stop on both edges, filling in for ten minutes!`,
        `Emergency villager rule in effect! ${vSpec.name}, a thirty-overall ${vSpec.occupation} from ${vicTeam} territory, has to survive ten minutes of pro hockey while ${victimName} heals!`
      ]);

      this.banterCooldown = Math.max(this.banterCooldown, 14.0);
      this.enqueueExchange(
        [
          { speaker: 'pbp', text: pbpLine, delayAfter: 190 },
          { speaker: 'color', text: colorLine }
        ],
        3,
        false
      );
      return;
    }

    if (stage === 'healed_return') {
      const pl = info.player;
      if (!pl) return;
      const heroName = pl.name;
      const villagerName = info.villagerName || 'the emergency villager';
      const destName = (info.destination && info.destination.name) || "Elrond's House of Healing";
      const buffLabel = (info.destination && info.destination.buffLabel) || 'Elven Renewal';

      const pbpLine = pick([
        `LOOK WHO IS BACK! Ten minutes are up — ${villagerName} scrambles off to the bench and ${heroName} storms back onto the ice fresh from ${destName}!`,
        `THE RETURN OF ${heroName.toUpperCase()}! ${villagerName}'s emergency shift is over, and ${heroName} is reassembled and flying back onto the ice from ${destName}!`,
        `ROAR FROM THE BENCH! ${villagerName} heads off in relief as ${heroName} leaps back onto the ice completely restored from ${destName}!`
      ]);
      const colorLine = pick([
        `Whatever ${destName} gave them worked wonders — ${heroName} is glowing with ${buffLabel}, skating and shooting at a hundred and fifty percent of their normal skill for the next ten minutes!`,
        `Not just healed, supercharged! After ten minutes in ${destName}, ${heroName}'s speed, shot power, and strength are boosted to one hundred fifty percent for the next ten minutes!`,
        `Watch the burst on those strides — ${destName} restored ${heroName} beyond full health, giving them a fifty percent skill boost across the board for the next ten minutes!`
      ]);

      this.pbpExciteCooldown = 4.5;
      this.banterCooldown = Math.max(this.banterCooldown, 12.0);
      this._stopCurrentAudioOnly();
      this.enqueueExchange(
        [
          { speaker: 'pbp', text: pbpLine, delayAfter: 185 },
          { speaker: 'color', text: colorLine }
        ],
        4,
        false,
        { majorInterrupt: true }
      );
    }
  }

  onPeriodEnd(state, endedPeriodNum, regPeriods = 3) {
    if (this.mode === 'off') return;
    const away = state.teamNames.left;
    const home = state.teamNames.right;
    const aG = state.score.left;
    const hG = state.score.right;
    const aSog = state.stats.sog.left;
    const hSog = state.stats.sog.right;

    const pName = endedPeriodNum === 1 ? 'first' : (endedPeriodNum === 2 ? 'second' : 'third');
    const scoreDesc = aG === hG
      ? `tied ${aG} to ${hG}`
      : (aG > hG ? `${away} up ${aG} to ${hG}` : `${home} up ${hG} to ${aG}`);

    const pbpLine = pick([
      `Horn sounds to end the ${pName} period, ${scoreDesc}.`,
      `End of the ${pName}, ${scoreDesc}.`,
      `That will do it for the ${pName} period — ${scoreDesc}.`
    ]);
    let colorLine = pick([
      `Shots on goal stand at ${aSog} for ${away} and ${hSog} for ${home}.`,
      `Shot counter reads ${aSog} to ${hSog} heading to the break.`,
      `Fast pace that frame — shots are ${aSog} to ${hSog}.`
    ]);
    if (endedPeriodNum >= regPeriods && aG === hG) {
      colorLine = pick([
        `Regulation solves nothing — next goal wins it in sudden-death overtime!`,
        `Buckle up — sudden-death overtime is coming right up!`,
        `No margin for error now — next puck past the goal line ends it!`
      ]);
    }

    this.enqueueExchange(
      [
        { speaker: 'pbp', text: pbpLine, delayAfter: 180 },
        { speaker: 'color', text: colorLine, delayAfter: 220 }
      ],
      3,
      false
    );
    this.banterCooldown = 10.0;
  }

  onGameFinal(state, result) {
    if (this.mode === 'off' || !result) return;
    if (state.isOvertime) return;

    const away = result.teams.away;
    const home = result.teams.home;
    const winTeam = away.goals > home.goals ? away : home;
    const loseTeam = away.goals > home.goals ? home : away;
    const star1 = result.threeStars && result.threeStars[0];

    const pbpLine = pick([
      `Final horn! ${winTeam.name} wins ${winTeam.goals} to ${loseTeam.goals}!`,
      `There is the horn! ${winTeam.name} takes it ${winTeam.goals} to ${loseTeam.goals}!`,
      `Ballgame! ${winTeam.name} closes out a ${winTeam.goals} to ${loseTeam.goals} victory!`
    ]);
    const colorLine = star1
      ? pick([
          `Well-earned first star tonight goes to ${star1.name}.`,
          `${star1.name} takes home first-star honors after a standout night.`,
          `Headline performance from ${star1.name} to seal it for ${winTeam.name}.`
        ])
      : `Hard-fought win for ${winTeam.name}.`;

    this.enqueueExchange(
      [
        { speaker: 'pbp', text: pbpLine, delayAfter: 200 },
        { speaker: 'color', text: colorLine, delayAfter: 250 }
      ],
      3,
      false
    );
  }

  onReplayAngle2(meta) {
    if (this.mode === 'off' || this.currentSpeech || this.queue.length > 0 || !meta) return;
    const line = meta.kind === 'save'
      ? pick([
          `Look at the full extension from the crease angle!`,
          `Track that glove and pad work in slow motion.`,
          `What a desperation stop from the reverse angle!`,
          `Watch the lateral push across the blue paint right here.`,
          `Kept his eyes locked on the release the entire way.`,
          `Robbed a sure goal — look how close that came to crossing the line!`
        ])
      : pick([
          `Look at that release from the crease angle.`,
          `Watch how fast that puck finds daylight on the replay.`,
          `Great look from the goal line — beat him clean.`,
          `Zero wasted motion on the stick blade — off the tape and in.`,
          `From behind the net you can see just how small that window was.`,
          `Watch the goalie bite on the initial look right before the finish.`
        ]);
    this.enqueueExchange([{ speaker: 'color', text: line }], 1, true);
  }

  _shouldHoldMicroForLoreBanter(state) {
    if (!state || state.phase !== 'play' || !state.puck || state.puck.isShot) return false;
    const puckInNeutral = Math.abs(state.puck.x - 100) < 38;
    return puckInNeutral && this.banterCooldown <= 0 && (this.timeSinceBanter || 0) >= 22.0;
  }

  _tryCallLiveShot(state) {
    const puck = state && state.puck;
    if (!puck || !puck.shotSeq || puck.shotSeq === this._lastShotSeqSeen) return false;
    this._lastShotSeqSeen = puck.shotSeq;
    if (state.phase !== 'play' || !puck.lastShooterId || this.pbpFlowCooldown > 0) return false;

    const shooter = state.players && state.players.find(p => p.id === puck.lastShooterId);
    if (!shooter) return false;

    const oppGoalX = isLeftSide(shooter.team) ? 189 : 11;
    const sx = Number.isFinite(puck.shotOriginX) ? puck.shotOriginX : shooter.x;
    const sy = Number.isFinite(puck.shotOriginY) ? puck.shotOriginY : shooter.y;
    const rawXDist = Math.abs(oppGoalX - sx);
    const lat = Math.abs(sy - 50);
    const isFromPoint = rawXDist >= 42 || (shooter.role === 'D' && rawXDist >= 35);
    const isFromSlot = !isFromPoint && rawXDist <= 33 && lat <= 16.5;
    const Pro = playerPronoun(shooter, true);

    let shotLine;
    if (puck.shotIsWrap) {
      shotLine = pick([
        `${shooter.name} tries the wraparound!`,
        `Wraps it out front!`,
        `${Pro} tucks the wraparound!`
      ]);
    } else if (puck.shotVariant === 'deke') {
      shotLine = pick([
        `${Pro} dekes to the open side!`,
        `${shooter.name} makes a move in tight!`,
        `Quick deke by ${shooter.name}!`
      ]);
    } else if (puck.shotVariant === 'across') {
      shotLine = pick([
        `${Pro} cuts across the crease!`,
        `${shooter.name} drags it across the goal mouth!`
      ]);
    } else if (puck.isSlapshot && isFromPoint) {
      shotLine = pick([
        `${Pro} blasts it from the point!`,
        `${shooter.name} blasts it from the point!`,
        `${Pro} hammers one from the blue line!`,
        `Big blast from the point!`,
        `${Pro} unloads from the point!`
      ]);
    } else if (puck.isSlapshot) {
      shotLine = pick([
        `${Pro} blasts a slapshot!`,
        `${shooter.name} unloads a heavy clapper!`,
        `${Pro} hammers it on goal!`,
        `Big slapshot from ${shooter.name}!`
      ]);
    } else if (puck.shotIsOneTimer && isFromPoint) {
      shotLine = pick([
        `One-timer from the point!`,
        `${Pro} blasts a one-timer from the point!`,
        `${shooter.name} one-times it from the blue line!`
      ]);
    } else if (puck.shotIsOneTimer) {
      shotLine = pick([
        `One-timer!`,
        `${Pro} blasts the one-timer!`,
        `${shooter.name} fires one-time!`,
        `Quick one-timer by ${shooter.name}!`
      ]);
    } else if (isFromPoint) {
      shotLine = pick([
        `${Pro} fires it from the point!`,
        `Wrist shot from the point!`,
        `${shooter.name} throws it on net from the blue line!`,
        `Quick shot from the point!`
      ]);
    } else if (isFromSlot) {
      shotLine = pick([
        `${Pro} rips it from the slot!`,
        `Quick shot from the slot!`,
        `${shooter.name} fires from the slot!`,
        `${Pro} snaps it on goal!`
      ]);
    } else {
      shotLine = pick([
        `${Pro} fires from the circle!`,
        `Snaps one off the wing!`,
        `${shooter.name} lets it fly!`,
        `Quick wrister by ${shooter.name}!`
      ]);
    }

    this._shotCalledSeq = puck.shotSeq;
    this._lastMicroPassTargetId = null;
    this.pbpFlowCooldown = 1.95;
    this.microCallCooldown = Math.max(this.microCallCooldown, 1.30);
    this.enqueueExchange([{ speaker: 'pbp', text: shotLine, delayAfter: 85 }], 1.5, false);
    return true;
  }

  _tryCallLivePass(state) {
    const puck = state && state.puck;
    if (!puck || !puck.passSeq || puck.passSeq === this._lastPassSeqSeen) return false;
    this._lastPassSeqSeen = puck.passSeq;
    if (state.phase !== 'play' || !puck.passTargetId) return false;
    if (this._shouldHoldMicroForLoreBanter(state)) return false;
    if (this.microCallCooldown > 0 || this.currentSpeech || this.queue.length > 0) return false;

    const tm = state.players && state.players.find(p => p.id === puck.passTargetId);
    if (!tm) return false;
    if (!puck.passBehindNet && this._lastMicroPassTargetId === tm.id && this.timeSinceAnySpeech < 4.0) {
      return false;
    }
    const passer = puck.lastPasserId && state.players
      ? state.players.find(p => p.id === puck.lastPasserId)
      : null;

    const oppGoalX = isLeftSide(tm.team) ? 189 : 11;
    const attackDir = isLeftSide(tm.team) ? 1 : -1;
    const toX = Number.isFinite(puck.passToX) ? puck.passToX : tm.x;
    const toY = Number.isFinite(puck.passToY) ? puck.passToY : tm.y;
    const fromX = Number.isFinite(puck.passFromX) ? puck.passFromX : (passer ? passer.x : 100);
    const fromY = Number.isFinite(puck.passFromY) ? puck.passFromY : (passer ? passer.y : 50);
    const tmDistGoal = Math.abs(oppGoalX - toX);
    const upIce = (toX - fromX) * attackDir;
    const crossLat = Math.abs(toY - fromY);
    const isPointPass = (tm.role === 'D' || upIce < -4.5) && tmDistGoal >= 40 && tmDistGoal <= 78;

    let passLine;
    if (puck.passBehindNet) {
      passLine = pick([
        `Centers to ${tm.name}!`,
        `Out front to ${tm.name}!`,
        `${passer ? `${passer.name} feeds` : 'Feed to'} ${tm.name} in front!`
      ]);
    } else if (isPointPass) {
      passLine = pick([
        `Back to ${tm.name}!`,
        `To ${tm.name} at the point!`,
        `Drop pass to ${tm.name}.`,
        `Out high to ${tm.name}.`
      ]);
    } else if ((puck.passCharge || 0) >= 0.60) {
      passLine = pick([
        `Hard pass to ${tm.name}!`,
        `Crisp pass to ${tm.name}!`,
        `Rifles it to ${tm.name}!`
      ]);
    } else if (crossLat >= 26 && tmDistGoal < 78) {
      passLine = pick([
        `Cross-ice to ${tm.name}!`,
        `Across to ${tm.name}!`,
        `Over to ${tm.name}!`
      ]);
    } else if (upIce >= 27) {
      passLine = pick([
        `Up to ${tm.name}!`,
        `Ahead to ${tm.name}.`,
        `Stretch pass to ${tm.name}!`
      ]);
    } else {
      passLine = pick([
        `To ${tm.name}!`,
        `To ${tm.name}.`,
        `Over to ${tm.name}.`,
        `Now ${tm.name}.`,
        `Finds ${tm.name}!`
      ]);
    }

    this._passCalledSeq = puck.passSeq;
    this._lastMicroPassTargetId = tm.id;
    this.microCallCooldown = 1.65;
    this.enqueueExchange([{ speaker: 'pbp', text: passLine, delayAfter: 75 }], 1, false);
    return true;
  }

  /**
   * Filters raw emergent Play-by-Play text lines from `physics.js` / `ai.js` into short,
   * real-time 2–6 word calls so the announcer finishes while the play is still happening!
   */
  onLogEvent(state, text, side, isHighlight) {
    if (this.mode === 'off' || !text || state.phase === 'final') return;

    // Goals, Period Ends & Direct Penalty Hooks are handled by dedicated structured methods
    if (/^GOAL!|^OVERTIME WINNER!|^Horn sounds|^Tied \d|^End of |^⚡ ZAP!!|^✋ DELAYED PENALTY!|^🟨 Whistle!/i.test(text)) return;

    // Instant spatial Shot & Pass micro-calls if puck sequence just advanced on this step
    if (state.puck && state.puck.shotSeq && state.puck.shotSeq !== this._lastShotSeqSeen) {
      if (this._tryCallLiveShot(state)) return;
    }
    if (state.puck && state.puck.passSeq && state.puck.passSeq !== this._lastPassSeqSeen) {
      if (this._tryCallLivePass(state)) return;
    }

    // 0. Penalty Expiration -> Back to Full Strength!
    const penBoxOut = text.match(/^(.+?)\s+bursts out of the penalty box/i);
    const penSpellOut = text.match(/^The lightning spell fades —\s+(.+?)\s+can move again/i);
    const returnedSkater = (penBoxOut && penBoxOut[1]) || (penSpellOut && penSpellOut[1]);
    if (returnedSkater && this.pbpFlowCooldown <= 0) {
      const rName = returnedSkater.trim();
      this.pbpFlowCooldown = 3.5;
      this.enqueueExchange(
        [
          {
            speaker: 'pbp',
            text: pick([
              `${rName} is back — teams are at full strength!`,
              `Penalty is over — ${rName} rejoins the play at even strength!`,
              `${rName} is loose again — we are back to three on three!`
            ])
          }
        ],
        2,
        false
      );
      return;
    }

    // 0b. Penalty Kill Shorthanded Icing / Clear!
    const pkClearMatch = text.match(/^(?:🧊 )?PK CLEAR!\s+(.+?)\s+(?:ices|fires) the puck/i);
    if (pkClearMatch && this.pbpFlowCooldown <= 0) {
      this.pbpFlowCooldown = 3.6;
      const clearer = pkClearMatch[1].trim();
      this.enqueueExchange(
        [
          {
            speaker: 'pbp',
            text: pick([
              `${clearer} ices it down the rink!`,
              `Shorthanded clear by ${clearer}!`,
              `${clearer} fires it all the way down to kill precious seconds!`,
              `Big penalty-kill clear off the stick of ${clearer}!`
            ])
          }
        ],
        2,
        false
      );
      return;
    }

    // 1. Metallic Post / Crossbar Ping!
    if (/^CLANG!|rings the crossbar/i.test(text) && this.pbpExciteCooldown <= 0) {
      this.pbpExciteCooldown = 3.0;
      const lastId = state.puck && state.puck.lastShooterId;
      const shooter = lastId && state.players.find(p => p.id === lastId);
      const line = shooter
        ? pick([
            `${shooter.name} rings the crossbar!`,
            `Off the crossbar by ${shooter.name}!`,
            `${shooter.name} rattles the upper iron!`,
            `Crossbar denies ${shooter.name}!`
          ])
        : pick([`Off the crossbar!`, `Rattles the crossbar!`]);
      this.enqueueExchange([{ speaker: 'pbp', text: line }], 2, false);
      return;
    }
    if (/^PING!|off the iron/i.test(text) && this.pbpExciteCooldown <= 0) {
      this.pbpExciteCooldown = 3.0;
      const lastId = state.puck && state.puck.lastShooterId;
      const shooter = lastId && state.players.find(p => p.id === lastId);
      const line = shooter
        ? pick([
            `${shooter.name} hits the post!`,
            `${shooter.name} rings it off the iron!`,
            `Post! ${shooter.name} beat the goalie cleanly!`,
            `Loud ping off the pipe on ${shooter.name}'s shot!`
          ])
        : pick([`That one rings off the post!`, `Ping off the goal pipe!`]);
      this.enqueueExchange([{ speaker: 'pbp', text: line }], 2, false);
      return;
    }

    // 2. Desperation Saves — natural subject-first phrasing!
    const despMatch = text.match(/^(?:HIGHLIGHT REEL|DESPERATION SAVE|WHAT A STOP|DESPERATION LUNGE|UNBELIEVABLE)!\s+(.+?)\s+(?:drops|dives|throws|kicks)/i);
    if (despMatch && this.pbpExciteCooldown <= 0) {
      this.pbpExciteCooldown = 3.2;
      const gName = despMatch[1].trim();
      this.enqueueExchange(
        [
          {
            speaker: 'pbp',
            text: pick([
              `${gName} makes a huge save!`,
              `${gName} robs him blind!`,
              `${gName} flashes out to stop it!`,
              `What a desperation lunge by ${gName}!`,
              `Larceny in the crease by ${gName}!`,
              `Spectacular stop from ${gName}!`,
              `${gName} stretches across to keep it out!`
            ])
          }
        ],
        2,
        false
      );
      return;
    }

    // 3. Body Checks — concise "Who hits Who"
    const hitBoards = text.match(/^CRUNCH!\s+(.+?)\s+rattles the boards with a huge check on\s+(.+?)!/i);
    const hitOpen = text.match(/^BOOM!\s+(.+?)\s+levels\s+(.+?)\s+with a (?:heavy|clean)/i);
    const hitHeavy = text.match(/^(.+?)\s+finishes a heavy body check on\s+(.+?)!/i);
    const hitPair = hitBoards || hitOpen || hitHeavy;
    if (hitPair && this.pbpExciteCooldown <= 0) {
      this.pbpExciteCooldown = 3.0;
      const hitter = hitPair[1].trim();
      const target = hitPair[2].trim();
      this.enqueueExchange(
        [
          {
            speaker: 'pbp',
            text: pick([
              `${hitter} levels ${target}!`,
              `Heavy body check by ${hitter} on ${target}!`,
              `${hitter} finishes a booming hit on ${target}!`,
              `${hitter} pastes ${target} along the boards!`,
              `${hitter} steps up and flattens ${target}!`,
              `${hitter} separates ${target} from the puck!`
            ])
          }
        ],
        2,
        false
      );
      return;
    }

    // 3b. Quick Routine Saves & Goalie Freezes (can follow right behind a 1.5 shot call!)
    const canCallRoutineSave =
      this.pbpExciteCooldown <= 0 &&
      (!this.currentSpeech ||
        (this.currentSpeech.priority <= 1.5 && !this.currentSpeech.isBanter && this.queue.length === 0 && Math.random() < 0.60));
    if (canCallRoutineSave) {
      const gloveM = text.match(/^FLASHING GLOVE!\s+(.+?)\s+snags/i);
      const chestM = text.match(/^BODY SAVE!\s+(.+?)\s+absorbs/i);
      const blockerM = text.match(/^Blocker SAVE by\s+(.+?)\s+—/i);
      const kickM = text.match(/^Kick SAVE by\s+(.+?)\s+—/i);
      const bflyM = text.match(/^Butterfly SAVE by\s+(.+?)\s+—/i) || text.match(/^(.+?)\s+drops into a wide butterfly/i);
      const freezeM = text.match(/^Whistle!\s+(.+?)\s+holds onto the puck/i);
      let saveLine = null;
      if (gloveM) {
        const g = gloveM[1].trim();
        saveLine = pick([`Glove save by ${g}!`, `${g} flashes the leather!`, `Snagged out of mid-air by ${g}!`, `Caught cleanly in the glove by ${g}!`]);
      } else if (chestM) {
        const g = chestM[1].trim();
        saveLine = pick([`Absorbed in the chest by ${g} — no rebound!`, `Right into the breadbasket of ${g}!`, `${g} swallows that shot up in the chest!`]);
      } else if (blockerM) {
        const g = blockerM[1].trim();
        saveLine = pick([`Blockered aside by ${g}!`, `Blocker save, ${g}!`, `Punched into the corner by ${g}!`]);
      } else if (kickM) {
        const g = kickM[1].trim();
        saveLine = pick([`Kick save by ${g}!`, `${g} kicks it aside!`, `Pad stop by ${g}!`]);
      } else if (bflyM) {
        const g = bflyM[1].trim();
        saveLine = pick([`Turned aside by ${g}!`, `Pad save by ${g}!`, `Stopped by ${g}!`]);
      } else if (freezeM) {
        const g = freezeM[1].trim();
        saveLine = pick([`${g} hangs on for the whistle.`, `Covered up by ${g}.`, `${g} freezes it.`]);
      }
      if (saveLine) {
        this.pbpExciteCooldown = 2.4;
        this.microCallCooldown = Math.max(this.microCallCooldown, 1.4);
        this.enqueueExchange([{ speaker: 'pbp', text: saveLine, delayAfter: 80 }], 1.8, false);
        return;
      }
    }

    // 3c. Quick Micro-Calls: Faceoffs, Poke Checks, Pass Interceptions, Backchecks, Shot Blocks
    if (!this.currentSpeech && this.queue.length === 0 && this.microCallCooldown <= 0 && !this._shouldHoldMicroForLoreBanter(state)) {
      const foBackM = text.match(/^(.+?)\s+(?:times the drop and )?wins the draw (?:cleanly )?back to\s+(.+?)\s*\(/i);
      const foWingM = text.match(/^(.+?)\s+snaps the faceoff over to\s+(.+?)\s+on the wing/i);
      const foFwdM = text.match(/^(.+?)\s+(?:pushes|chips) the faceoff forward/i);
      const pokeM =
        text.match(/^(.+?)\s+pokes the puck off\s+(.+?)'s blade/i) ||
        text.match(/^(.+?)\s+battles\s+.+?\s+and pokes the puck free/i);
      const intM = text.match(/^(.+?)\s+intercepts the pass!/i);
      const backM = text.match(/^(.+?)\s+overtakes\s+.+?\s+on the backcheck/i);
      const muscleM = text.match(/^(.+?)\s+muscles\s+.+?\s+off the puck/i);
      const blockM = text.match(/^(.+?)\s+sacrifices the body to block/i);
      const digM = text.match(/^(.+?)\s+digs the pinned puck free/i);

      let microLine = null;
      let prio = 1;
      if (foBackM) {
        const c = foBackM[1].trim();
        const d = foBackM[2].trim();
        microLine = pick([`${c} wins the draw!`, `Draw won by ${c}.`, `${c} wins it back to ${d}!`]);
      } else if (foWingM) {
        const c = foWingM[1].trim();
        const w = foWingM[2].trim();
        microLine = pick([`${c} wins it over to ${w}!`, `${c} wins the draw!`]);
      } else if (foFwdM) {
        const c = foFwdM[1].trim();
        microLine = pick([`${c} wins the draw forward!`, `${c} pushes the draw ahead!`]);
      } else if (intM) {
        const d = intM[1].trim();
        microLine = pick([`Intercepted by ${d}!`, `${d} picks it off!`, `Picked off by ${d}!`]);
        prio = 1.2;
      } else if (pokeM) {
        const d = pokeM[1].trim();
        microLine = pick([`Poked away by ${d}!`, `Good stick by ${d}!`, `${d} pokes it free!`]);
      } else if (backM) {
        const d = backM[1].trim();
        microLine = pick([`Great backcheck by ${d}!`, `${d} breaks it up!`]);
      } else if (muscleM) {
        const d = muscleM[1].trim();
        microLine = pick([`Stolen by ${d}!`, `${d} strips it away!`, `${d} wins the battle!`]);
      } else if (blockM) {
        const d = blockM[1].trim();
        microLine = pick([`Blocked by ${d}!`, `Big shot block by ${d}!`, `${d} steps in front of it!`]);
        prio = 1.3;
      } else if (digM && Math.random() < 0.55) {
        const d = digM[1].trim();
        microLine = pick([`${d} digs it free!`, `Loose puck won by ${d}.`]);
      }

      if (microLine) {
        this.microCallCooldown = 1.7;
        this.enqueueExchange([{ speaker: 'pbp', text: microLine, delayAfter: 75 }], prio, false);
        return;
      }
    }

    // 4. Short, natural subject-first active-play fallback flow calls
    const shotAlreadyCalled = Boolean(state.puck && state.puck.shotSeq && this._shotCalledSeq === state.puck.shotSeq);
    const passAlreadyCalled = Boolean(state.puck && state.puck.passSeq && this._passCalledSeq === state.puck.passSeq);
    if (this.pbpFlowCooldown <= 0 && !this.currentSpeech) {
      if (!shotAlreadyCalled && /curls out from behind the net and tucks a wraparound/i.test(text)) {
        const who = text.split(' curls')[0].trim();
        this.pbpFlowCooldown = 3.6;
        this.enqueueExchange(
          [
            {
              speaker: 'pbp',
              text: pick([
                `${who} tries the wraparound!`,
                `${who} wraps it out front!`,
                `${who} curls around the post and jams at it!`
              ])
            }
          ],
          1.5,
          false
        );
      } else if (!shotAlreadyCalled && /fakes out the goalie and (?:roofs|tucks) a breakaway deke/i.test(text)) {
        const who = text.split(' fakes')[0].trim();
        this.pbpFlowCooldown = 3.4;
        this.enqueueExchange(
          [
            {
              speaker: 'pbp',
              text: pick([
                `${who} dekes to the open side!`,
                `${who} sells the fake and tucks it!`,
                `Silky forehand-backhand move by ${who}!`
              ])
            }
          ],
          1.5,
          false
        );
      } else if (!shotAlreadyCalled && /cuts across the crease and snaps/i.test(text)) {
        const who = text.split(' cuts')[0].trim();
        this.pbpFlowCooldown = 3.4;
        this.enqueueExchange(
          [
            {
              speaker: 'pbp',
              text: pick([
                `${who} cuts across the crease!`,
                `${who} drags it laterally across the blue paint!`,
                `${who} walks right across the goal mouth!`
              ])
            }
          ],
          1.5,
          false
        );
      } else if (!shotAlreadyCalled && /^BOOM! (.+?) winds up/i.test(text)) {
        const m = text.match(/^BOOM! (.+?) winds up/i);
        this.pbpFlowCooldown = 3.4;
        this.enqueueExchange(
          [
            {
              speaker: 'pbp',
              text: pick([
                `${m[1]} blasts a slapshot!`,
                `${m[1]} unloads a heavy clapper!`,
                `${m[1]} hammers one toward the cage!`
              ])
            }
          ],
          1.5,
          false
        );
      } else if (!shotAlreadyCalled && /fires a (?:rising )?one-timer/i.test(text)) {
        const who = text.split(' fires')[0].trim();
        this.pbpFlowCooldown = 3.2;
        this.enqueueExchange(
          [
            {
              speaker: 'pbp',
              text: pick([
                `One-timer!`,
                `${who} fires a one-timer!`,
                `Quick one-time blast from ${who}!`
              ])
            }
          ],
          1.5,
          false
        );
      } else if (!shotAlreadyCalled && /(?:top-corner |corner-picking )?wrist shot/i.test(text)) {
        const who = text.split(' fires')[0].trim();
        this.pbpFlowCooldown = 3.2;
        this.enqueueExchange(
          [
            {
              speaker: 'pbp',
              text: pick([
                `${who} snaps a quick wrister!`,
                `${who} wires a wrist shot on goal!`,
                `Quick release by ${who}!`
              ])
            }
          ],
          1.5,
          false
        );
      } else if (/sails wide of the net/i.test(text) && Math.random() < 0.55) {
        const m = text.match(/^WIDE!\s+(.+?)'s shot sails wide/i);
        this.pbpFlowCooldown = 2.6;
        if (m) {
          this.enqueueExchange(
            [
              {
                speaker: 'pbp',
                text: pick([
                  `Just wide!`,
                  `${m[1]} misses just wide!`,
                  `Wide of the post from ${m[1]}!`
                ])
              }
            ],
            1,
            false
          );
        }
      } else if (/sails high over the crossbar/i.test(text) && Math.random() < 0.55) {
        const m = text.match(/^HIGH!\s+(.+?)'s shot sails high/i);
        this.pbpFlowCooldown = 2.6;
        if (m) {
          this.enqueueExchange(
            [
              {
                speaker: 'pbp',
                text: pick([
                  `High over the net!`,
                  `${m[1]} sails it over the crossbar!`,
                  `Too high from ${m[1]}!`
                ])
              }
            ],
            1,
            false
          );
        }
      } else if (!passAlreadyCalled && /threads a centering pass from behind the net to (.+?)!/i.test(text) && this.behindNetCallCooldown <= 0) {
        const m = text.match(/^(.+?) threads a centering pass from behind the net to (.+?)!/i);
        this.pbpFlowCooldown = 3.2;
        this.behindNetCallCooldown = 8.0;
        if (m) {
          this.enqueueExchange(
            [
              {
                speaker: 'pbp',
                text: pick([
                  `Centers to ${m[2]}!`,
                  `${m[1]} centers out front to ${m[2]}!`,
                  `Out front to ${m[2]}!`
                ])
              }
            ],
            1,
            false
          );
        }
      }
    }
  }

  // ==========================================================================
  // Continuous Live Tick: Quick Micro-Calls + Breakaways + Level-2 Lore Banter
  // ==========================================================================

  tick(state, dt) {
    if (this.mode === 'off' || state.paused || state.phase === 'final') return;

    this.timeSinceAnySpeech += dt;
    this.timeSinceBanter = (this.timeSinceBanter || 0) + dt;
    if (this.pbpFlowCooldown > 0) this.pbpFlowCooldown = Math.max(0, this.pbpFlowCooldown - dt);
    if (this.pbpExciteCooldown > 0) this.pbpExciteCooldown = Math.max(0, this.pbpExciteCooldown - dt);
    if (this.microCallCooldown > 0) this.microCallCooldown = Math.max(0, this.microCallCooldown - dt);
    if (this.zoneEntryCooldown > 0) this.zoneEntryCooldown = Math.max(0, this.zoneEntryCooldown - dt);
    if (this.banterCooldown > 0) this.banterCooldown = Math.max(0, this.banterCooldown - dt);
    if (this.breakawayCallCooldown > 0) this.breakawayCallCooldown = Math.max(0, this.breakawayCallCooldown - dt);
    if (this.behindNetCallCooldown > 0) this.behindNetCallCooldown = Math.max(0, this.behindNetCallCooldown - dt);

    const puck = state.puck;
    if (puck) {
      if (this._lastShotSeqSeen === null) this._lastShotSeqSeen = puck.shotSeq || 0;
      if (this._lastPassSeqSeen === null) this._lastPassSeqSeen = puck.passSeq || 0;
    }

    const owner = puck && puck.owner;

    // 1. Live Breakaway Alert! Natural subject-first phrasing ("Player has a breakaway!") — once per possession & only at speed!
    if (
      state.phase === 'play' &&
      owner &&
      !owner.isGoalie &&
      !owner._breakawayVoiceCalled &&
      Math.hypot(owner.vx || 0, owner.vy || 0) > 14.0 &&
      (owner.aiTag === 'BREAKAWAY!' || owner.aiTag === 'DEKE!' || owner.aiTag === 'ACROSS CREASE!') &&
      this.breakawayCallCooldown <= 0
    ) {
      owner._breakawayVoiceCalled = true;
      this.breakawayCallCooldown = 9.0;
      this.pbpExciteCooldown = 2.8;
      this._prevOwnerId = owner.id;
      this._prevOwnerX = owner.x;
      this.enqueueExchange(
        [
          {
            speaker: 'pbp',
            text: pick([
              `${owner.name} has a breakaway!`,
              `${owner.name} is in all alone!`,
              `Clear breakaway for ${owner.name}!`,
              `${owner.name} bursts free behind the defense!`,
              `Nobody between ${owner.name} and the goaltender!`,
              `Here comes ${owner.name} in alone on goal!`
            ])
          }
        ],
        2,
        false
      );
      return;
    }

    // 2. Live Shot & Pass Micro-Calls ("To Kili!", "He blasts it from the point!", etc.)
    if (puck && puck.shotSeq && puck.shotSeq !== this._lastShotSeqSeen) {
      if (this._tryCallLiveShot(state)) {
        this._prevOwnerId = owner && !owner.isGoalie ? owner.id : null;
        this._prevOwnerX = owner && !owner.isGoalie ? owner.x : null;
        return;
      }
    }
    if (puck && puck.passSeq && puck.passSeq !== this._lastPassSeqSeen) {
      if (this._tryCallLivePass(state)) {
        this._prevOwnerId = owner && !owner.isGoalie ? owner.id : null;
        this._prevOwnerX = owner && !owner.isGoalie ? owner.x : null;
        return;
      }
    }

    // 3. Quick Offensive-Zone Entry Micro-Calls ("Kili carries it in!")
    if (state.phase === 'play' && owner && !owner.isGoalie) {
      if (this._prevOwnerId === owner.id && this._prevOwnerX !== null) {
        const goingRight = isLeftSide(owner.team);
        const crossedBlue = goingRight
          ? (this._prevOwnerX < 125 && owner.x >= 125)
          : (this._prevOwnerX > 75 && owner.x <= 75);
        if (
          crossedBlue &&
          Math.hypot(owner.vx || 0, owner.vy || 0) > 15.0 &&
          this.zoneEntryCooldown <= 0 &&
          this.microCallCooldown <= 0 &&
          !this.currentSpeech &&
          this.queue.length === 0 &&
          !this._shouldHoldMicroForLoreBanter(state)
        ) {
          this.zoneEntryCooldown = 6.5;
          this.microCallCooldown = 1.65;
          this._prevOwnerId = owner.id;
          this._prevOwnerX = owner.x;
          const entryLine = pick([
            `${owner.name} carries it in!`,
            `${owner.name} gains the zone!`,
            `Into the zone with speed!`,
            `${owner.name} across the blue line!`
          ]);
          this.enqueueExchange([{ speaker: 'pbp', text: entryLine, delayAfter: 75 }], 1, false);
          return;
        }
      }
      this._prevOwnerId = owner.id;
      this._prevOwnerX = owner.x;
    } else {
      this._prevOwnerId = null;
      this._prevOwnerX = null;
    }

    // 4. Trigger Level-2 Two-Announcer Lore & Storyline Conversation during natural lulls:
    //  - Whistle / Faceoff / Calm neutral-zone possession (preserved alongside the new quick play-by-play updates!)
    const isStoppage = state.phase === 'whistle' || state.phase === 'faceoff';
    const puckSafeInNeutral = state.phase === 'play' && puck && Math.abs(puck.x - 100) < 42 && !puck.isShot;
    const quietReq = isStoppage ? 2.5 : (this.timeSinceBanter >= 22.0 ? 3.1 : 4.6);
    if (!this.currentSpeech && this.queue.length === 0 && this.banterCooldown <= 0 && this.timeSinceAnySpeech >= quietReq) {
      if (isStoppage || puckSafeInNeutral) {
        const topic = this._pickNextConversationTopic(state);
        if (topic) {
          this.usedTopics.add(topic.id);
          this.banterCooldown = 18.0 + Math.random() * 6.0;
          this.timeSinceBanter = 0;
          this.enqueueExchange(topic.turns, 1, true);
        } else {
          this.banterCooldown = 12.0;
        }
      }
    }
  }

  _pickNextConversationTopic(state) {
    const candidates = [];
    const ctx = (state.gameMeta && state.gameMeta.commentaryContext) || {};
    const awayName = state.teamNames.left;
    const homeName = state.teamNames.right;
    const skaters = state.players.filter(p => !p.isGoalie);
    const goalies = state.players.filter(p => p.isGoalie);

    // 0. Canonical Middle-earth Player & Coach Relationships (Marriages, Royal Heirs, Siblings & Feuds!)
    const relTopics = findRelationshipTopics(state, this.usedTopics);
    for (const rt of relTopics) {
      candidates.push(rt);
    }

    // 1. Individual Player Season Storylines from MEHL `roster.csv`!
    if (ctx.playerSeasonStats) {
      for (const p of skaters) {
        if (p.isEmergencyVillager) continue;
        const st = ctx.playerSeasonStats[p.player_id];
        if (!st || st.gp <= 0) continue;
        const tid = `season_form_${p.player_id}`;
        if (this.usedTopics.has(tid)) continue;

        if (st.goals >= 4) {
          candidates.push({
            id: tid,
            weight: 10,
            turns: [
              { speaker: 'pbp', text: `${p.name} entered tonight with ${st.goals} goals and ${st.points} points already this season.`, delayAfter: 250 },
              { speaker: 'color', text: `Playing with total confidence right now — every time ${p.name} touches the puck in the offensive zone, defenders back right off.` }
            ]
          });
        } else if (st.gp >= 2 && st.goals === 0 && st.shots >= 8) {
          candidates.push({
            id: tid,
            weight: 9,
            turns: [
              { speaker: 'pbp', text: `Hard to believe ${p.name} came into tonight still looking for goal number one despite ${st.shots} shots on net.`, delayAfter: 250 },
              { speaker: 'color', text: `Getting the chances is what matters. With that kind of volume, the floodgates are bound to open.` }
            ]
          });
        } else if (st.assists >= 4) {
          candidates.push({
            id: tid,
            weight: 8,
            turns: [
              { speaker: 'pbp', text: `${p.name} has been an assist machine lately — ${st.assists} helpers coming into tonight.`, delayAfter: 250 },
              { speaker: 'color', text: `Unselfish puck distribution. Teammates know if they get open on the weak side, the pass will find their tape.` }
            ]
          });
        }
      }
    }

    // 1b. Active Emergency Villager Substitute Storyline (never confused with a season player!)
    for (const p of skaters) {
      if (!p.isEmergencyVillager) continue;
      const vTopicId = `villager_sub_story_${p.id}_${p.player_id || p.name}`;
      if (this.usedTopics.has(vTopicId)) continue;
      const tName = state.teamNames[p.team];
      const job = p.villagerOccupation || 'local villager';
      const starName = p.replacedPlayerName || (p.originalIdentity && p.originalIdentity.name) || 'their injured regular';
      const destName = (p.healingDestination && p.healingDestination.name) || "Elrond's House of Healing";
      candidates.push({
        id: vTopicId,
        weight: 12,
        turns: [
          {
            speaker: 'pbp',
            text: pick([
              `Keep an eye on emergency substitute ${p.name} — the local ${job} filling in for ${tName} while ${starName} recovers at ${destName}.`,
              `Still surreal seeing ${p.name} the ${job} taking regular shifts out there as ${tName}'s temporary emergency backup for ${starName}!`
            ]),
            delayAfter: 250
          },
          {
            speaker: 'color',
            text: pick([
              `${p.name} wasn't even on a league roster this morning — just keep two hands on the stick, chip the puck to safety, and survive until ${starName} gets back!`,
              `Going from working as a ${job} straight into three-on-three pro hockey is a tall order, so every simple clear by ${p.name} feels like a victory for the bench.`
            ])
          }
        ]
      });
    }

    // 2. League-Wide Scoring Race & Out-of-Town Headlines (`pointLeaders`, `recentHeadlines`)
    if (!this.usedTopics.has('league_leaders') && Array.isArray(ctx.pointLeaders) && ctx.pointLeaders.length > 0) {
      const top = ctx.pointLeaders[0];
      candidates.push({
        id: 'league_leaders',
        weight: 8,
        turns: [
          { speaker: 'pbp', text: `Checking around the league leaderboard — ${top.name} paces the M. E. H. L. right now with ${top.points} points and ${top.goals} goals.`, delayAfter: 260 },
          { speaker: 'color', text: `The scoring pace across Middle-earth this season has been sensational. Every point in the standings already feels huge.` }
        ]
      });
    }

    if (!this.usedTopics.has('recent_headline') && Array.isArray(ctx.recentHeadlines) && ctx.recentHeadlines.length > 0) {
      const latest = ctx.recentHeadlines[ctx.recentHeadlines.length - 1];
      candidates.push({
        id: 'recent_headline',
        weight: 7,
        turns: [
          { speaker: 'pbp', text: `Looking at the out-of-town scoreboard from around the league: ${latest}`, delayAfter: 260 },
          { speaker: 'color', text: `No easy nights anywhere on the schedule — every franchise from the Shire to Mordor came to play this year.` }
        ]
      });
    }

    // 3. Character Lore & Middle-earth Scouting Spotlights
    for (const p of state.players) {
      if (p.isEmergencyVillager) continue;
      const lore = CHARACTER_SPOTLIGHTS[p.player_id];
      const tid = `lore_${p.player_id}`;
      if (lore && !this.usedTopics.has(tid)) {
        candidates.push({
          id: tid,
          weight: 9,
          turns: [
            { speaker: 'pbp', text: lore[0], delayAfter: 260 },
            { speaker: 'color', text: lore[1] }
          ]
        });
      }
    }

    // 4. Tactical Style, Left/Right Handedness & Zone Defense Observations
    const leftShooters = skaters.filter(p => p.hand === 'L' && !p.isEmergencyVillager);
    if (leftShooters.length > 0 && !this.usedTopics.has('handedness_read')) {
      const lp = pick(leftShooters);
      candidates.push({
        id: 'handedness_read',
        weight: 7,
        turns: [
          {
            speaker: 'pbp',
            text: pick([
              `Watch how ${lp.name} sets up on that left-handed stick when working the flank.`,
              `Notice ${lp.name} opening the hips along the half-wall with that left-shot blade.`
            ]),
            delayAfter: 250
          },
          {
            speaker: 'color',
            text: pick([
              `Having that blade turned toward the middle of the rink opens up one-timer angles the goalie has to respect right away.`,
              `It disguises the release point — defenders never know whether the pass or the snap shot is coming.`
            ])
          }
        ]
      });
    }

    const zoneSide = ['left', 'right'].find(
      s => (state.teamDefenseMode && state.teamDefenseMode[s] === 'zone') || (state.activeDefenseScheme && state.activeDefenseScheme[s] === 'zone')
    );
    if (zoneSide && !this.usedTopics.has(`zone_def_${zoneSide}`)) {
      const zTeam = state.teamNames[zoneSide];
      candidates.push({
        id: `zone_def_${zoneSide}`,
        weight: 8,
        turns: [
          {
            speaker: 'pbp',
            text: pick([
              `Notice ${zTeam} dropping into a compact one-two zone look in their own end.`,
              `${zTeam} is collapsing tight around the slot instead of chasing into the corners.`
            ]),
            delayAfter: 250
          },
          {
            speaker: 'color',
            text: pick([
              `Smart adjustment. Instead of chasing behind the net, they are protecting both slot seams and forcing perimeter shots.`,
              `Keep everything to the outside and let your goaltender see the release — textbook defensive discipline.`
            ])
          }
        ]
      });
    }

    // 5. Home Arena Architecture & Partisan Crowd Atmosphere (NO food mentions mid-game — food is strictly Pre-Game!)
    const homeId = (state.matchup && state.matchup.right) || 'minastirith';
    const homeTheme = getArenaTheme(homeId);
    if (homeTheme && !this.usedTopics.has(`arena_vibe_${homeTheme.id}`)) {
      candidates.push({
        id: `arena_vibe_${homeTheme.id}`,
        weight: 7,
        turns: [
          {
            speaker: 'pbp',
            text: pick([
              `You can really feel the home-ice energy inside ${homeTheme.arenaName || (homeName + ' Arena')} tonight.`,
              `Great atmosphere under the rafters here for ${homeName} — every rush up ice gets this building buzzing.`
            ]),
            delayAfter: 250
          },
          {
            speaker: 'color',
            text: pick([
              `This crowd knows its hockey — dead quiet when the visitors threaten, and ready to blow the roof off whenever ${homeName} attacks.`,
              `Home-ice advantage in Middle-earth is real, especially with how loud these lower-bowl sections get on momentum swings.`
            ])
          }
        ]
      });
    }

    // 6. Player Skill Reputation vs. Expected / Unexpected Performance (Never Speaking Raw Rating Numbers!)
    for (const p of skaters) {
      if (p.isEmergencyVillager) continue;
      const gs = p.gameStats || {};
      const ovr = p.overall || 84;
      const ptsTonight = (gs.goals || 0) + (gs.assists || 0);
      const tName = state.teamNames[p.team];

      // 6a. Unheralded underdog delivering a surprise game!
      const surpId = `skill_surprise_tonight_${p.id}`;
      if (ovr <= 80 && ((gs.goals || 0) >= 1 || ptsTonight >= 2) && !this.usedTopics.has(surpId)) {
        candidates.push({
          id: surpId,
          weight: 13,
          turns: [
            {
              speaker: 'pbp',
              text: pick([
                `How about the night ${p.name} is putting together for ${tName} — ${ptsTonight} ${ptsTonight === 1 ? 'point' : 'points'} already!`,
                `Give credit where it is due — ${p.name} is making a huge impact on the scoresheet tonight for ${tName}!`
              ]),
              delayAfter: 250
            },
            {
              speaker: 'color',
              text: pick([
                `Completely unexpected! Around the league ${p.name} is known more as a gritty role-player than a star, yet tonight ${p.name} is outplaying much bigger names!`,
                `Nobody had ${p.name} circled as the offensive catalyst coming in, which makes this performance an enormous lift for ${tName}.`
              ])
            }
          ]
        });
      }

      // 6b. Known superstar dominating right on cue!
      const expStarId = `skill_expected_star_${p.id}`;
      if (ovr >= 91 && ptsTonight >= 2 && !this.usedTopics.has(expStarId)) {
        candidates.push({
          id: expStarId,
          weight: 11,
          turns: [
            {
              speaker: 'pbp',
              text: pick([
                `${p.name} already has ${ptsTonight} points tonight for ${tName}, taking complete command of this game.`,
                `Another multi-point clinic tonight from ${tName} standout ${p.name} with ${ptsTonight} points so far.`
              ]),
              delayAfter: 250
            },
            {
              speaker: 'color',
              text: pick([
                `No surprise whatsoever — everybody in Middle-earth knows ${p.name} is an elite superstar, and this is exactly the dominance you expect.`,
                `Living right up to the billing — when an all-world talent like ${p.name} smells blood in open ice, good luck slowing that line down.`
              ])
            }
          ]
        });
      }

      // 6c. Known superstar surprisingly held quiet late in the game!
      const quietStarId = `skill_quiet_star_${p.id}`;
      if (ovr >= 91 && state.period >= 2 && ptsTonight === 0 && !this.usedTopics.has(quietStarId)) {
        const oppName = state.teamNames[isLeftSide(p.team) ? 'right' : 'left'];
        candidates.push({
          id: quietStarId,
          weight: 11,
          turns: [
            {
              speaker: 'pbp',
              text: pick([
                `Surprisingly quiet night on the scoresheet so far for ${tName} star ${p.name}, still held without a point.`,
                `Still zeros across the scoresheet tonight for ${p.name} — not something you say very often.`
              ]),
              delayAfter: 250
            },
            {
              speaker: 'color',
              text: pick([
                `Considering ${p.name}'s reputation as one of the premier players in the game, ${oppName} deserves huge credit for bottling up every rush.`,
                `They have taken away time and space every time ${p.name} crosses the blue line — terrific defensive gameplan by ${oppName}.`
              ])
            }
          ]
        });
      }

      // 6d. Season-long overachiever or underachiever relative to league reputation
      const st = ctx.playerSeasonStats && ctx.playerSeasonStats[p.player_id];
      const seaExpId = `skill_season_exp_${p.player_id}`;
      if (st && st.gp >= 2 && !this.usedTopics.has(seaExpId)) {
        const ppg = st.points / st.gp;
        if (ovr <= 80 && ppg >= 1.5) {
          candidates.push({
            id: seaExpId,
            weight: 12,
            turns: [
              {
                speaker: 'pbp',
                text: `${p.name} has been one of the biggest surprises of the season with ${st.points} points in ${st.gp} games for ${tName}.`,
                delayAfter: 250
              },
              {
                speaker: 'color',
                text: `Nobody expected offensive numbers like that from an unsung underdog — ${p.name} is shattering every pre-season scouting report!`
              }
            ]
          });
        } else if (ovr >= 90 && ppg < 0.85) {
          candidates.push({
            id: seaExpId,
            weight: 11,
            turns: [
              {
                speaker: 'pbp',
                text: `Unusual stat line entering tonight — ${p.name} has just ${st.points} ${st.points === 1 ? 'point' : 'points'} through ${st.gp} games.`,
                delayAfter: 250
              },
              {
                speaker: 'color',
                text: `Given how widely respected ${p.name} is as an all-world talent, that slow start is a shock, though stars like that always break through eventually.`
              }
            ]
          });
        }
      }
    }

    // 7. Live In-Game Goalie Storylines (Compared Against League Starters & Tonight's Opposing Netminder)
    for (const g of goalies) {
      const gs = g.gameStats;
      if (!gs || (gs.shotsAgainst || 0) < 6) continue;
      const sa = gs.shotsAgainst;
      const svPct = gs.saves / sa;
      const gOvr = g.overall || 84;
      const isFili = String(g.player_id || '').toLowerCase() === 'fili';
      const oppG = goalies.find(o => o.team !== g.team) || null;
      const oppGs = oppG ? oppG.gameStats : null;
      const oppSv = oppGs && (oppGs.shotsAgainst || 0) >= 4 ? oppGs.saves / oppGs.shotsAgainst : null;

      const greatId = `goalie_clinic_${g.id}`;
      const roughId = `goalie_rough_${g.id}`;

      if (svPct >= 0.925 && !this.usedTopics.has(greatId)) {
        const duelPhrase = oppG && oppSv !== null && svPct - oppSv >= 0.06
          ? `, clearly winning the goaltending duel over ${oppG.name} so far`
          : '';
        candidates.push({
          id: greatId,
          weight: 12,
          turns: [
            {
              speaker: 'pbp',
              text: `${g.name} has been sensational tonight — turning aside ${gs.saves} of ${sa} shots for ${state.teamNames[g.team]}${duelPhrase}!`,
              delayAfter: 250
            },
            {
              speaker: 'color',
              text: isFili
                ? `Classic Fili! Even when his positioning wanders a bit wide, his elite speed and athleticism snap right back across the crease to rob shooters!`
                : (gOvr <= 81
                  ? `What an unexpected clinic — ${g.name} is not billed as one of the league's superstar netminders, yet is outplaying almost every starter in Middle-earth tonight!`
                  : `That is top-of-the-league goaltending right there — stacking up with the very best crease performances we see anywhere in the MEHL.`)
            }
          ]
        });
      } else if (svPct < 0.875 && gs.goalsAgainst >= 3 && !this.usedTopics.has(roughId)) {
        const oppEdgeNote = oppG && oppSv !== null && oppSv >= 0.90
          ? ` while ${oppG.name} has been much steadier at the other end`
          : '';
        candidates.push({
          id: roughId,
          weight: 10,
          turns: [
            {
              speaker: 'pbp',
              text: `Tough sledding in the crease for ${g.name} tonight — ${gs.goalsAgainst} goals allowed on ${sa} shots${oppEdgeNote}.`,
              delayAfter: 250
            },
            {
              speaker: 'color',
              text: isFili
                ? `That is the one risk with Fili's ultra-athletic style — when his positioning gets loose against crisp passing, even his speed cannot catch every puck.`
                : (gOvr >= 89
                  ? `Very uncharacteristic off-night for a netminder of ${g.name}'s lofty reputation — usually ${g.name} ranks right alongside the stingiest goalies in the league.`
                  : `Well off the pace of top starters around the league tonight, so ${state.teamNames[g.team]} really needs to tighten up slot coverage in front.`)
            }
          ]
        });
      }
    }

    // 8. Shot-Volume Disparity & Possession Tilt
    const aShots = (state.stats && state.stats.sog && state.stats.sog.left) || 0;
    const hShots = (state.stats && state.stats.sog && state.stats.sog.right) || 0;
    if (aShots + hShots >= 10 && Math.abs(aShots - hShots) >= 5 && !this.usedTopics.has('shot_tilt_story')) {
      const shotLeader = aShots > hShots ? awayName : homeName;
      const hiS = Math.max(aShots, hShots);
      const loS = Math.min(aShots, hShots);
      candidates.push({
        id: 'shot_tilt_story',
        weight: 9,
        turns: [
          {
            speaker: 'pbp',
            text: `Look at the shot clock right now — ${shotLeader} holds a ${hiS} to ${loS} edge in shots on goal.`,
            delayAfter: 250
          },
          {
            speaker: 'color',
            text: pick([
              `Sustained offensive-zone time is wearing down the defense — eventually that volume creates rebounds in the paint.`,
              `They are winning the loose-puck races along the boards and funneling everything toward the crease.`
            ])
          }
        ]
      });
    }

    // 9. Three-on-Three Transition Speed & Odd-Man Rush Discipline
    if (state.period >= 1 && (aShots + hShots) >= 6 && !this.usedTopics.has('pace_3v3_transition')) {
      candidates.push({
        id: 'pace_3v3_transition',
        weight: 7,
        turns: [
          {
            speaker: 'pbp',
            text: pick([
              `Breakneck pace in this three-on-three format — one missed shot or blocked pass turns into an instant counterattack the other way.`,
              `There is nowhere to hide in three-on-three hockey — every turnover at the offensive blue line becomes a footrace.`
            ]),
            delayAfter: 250
          },
          {
            speaker: 'color',
            text: pick([
              `Puck management is everything. Circle back and keep possession if the lane closes rather than forcing a pass into shin pads.`,
              `Watch the third skater high in the zone — whoever reads the transition fastest controls the middle of the ice.`
            ])
          }
        ]
      });
    }

    // 10. Net-Front Crease Battles & Rebound Control
    if (state.period >= 2 && !this.usedTopics.has('crease_rebound_detail')) {
      candidates.push({
        id: 'crease_rebound_detail',
        weight: 7,
        turns: [
          {
            speaker: 'pbp',
            text: pick([
              `Both clubs are working hard to get inside position right at the top of the blue paint.`,
              `Watch the battle for sticks right in front of the crease whenever a point shot comes through.`
            ]),
            delayAfter: 250
          },
          {
            speaker: 'color',
            text: pick([
              `First shots from distance rarely beat good goaltenders clean — it is all about taking away the eyes and hunting second chances.`,
              `Tie up the stick blade first, clear the body second — that is how defensemen win the slot.`
            ])
          }
        ]
      });
    }

    const totalHits = (state.stats.hits.left || 0) + (state.stats.hits.right || 0);
    if (totalHits >= 5 && !this.usedTopics.has('physical_game')) {
      candidates.push({
        id: 'physical_game',
        weight: 9,
        turns: [
          {
            speaker: 'pbp',
            text: pick([
              `The physicality has really ramped up out there — ${totalHits} heavy body checks already between ${awayName} and ${homeName}!`,
              `Boards are rattling tonight — ${totalHits} big hits logged already in this matchup!`
            ]),
            delayAfter: 250
          },
          {
            speaker: 'color',
            text: pick([
              `Neither club is giving an inch of free ice. You have to keep your head up coming across the middle tonight.`,
              `Heavy playoff-style hockey — every trip into the corner comes with a price tag.`
            ])
          }
        ]
      });
    }

    // 11. Score Progression, Comebacks, Unanswered Goal Runs & Goal-Ordering Context!
    const st = this.scoreTracker;
    if (st && Array.isArray(st.timeline) && st.timeline.length >= 2) {
      const wordsLow = { 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven' };
      const aScore = state.score.left || 0;
      const hScore = state.score.right || 0;

      // 11a. Comeback rally (erased 2+ goal deficit to tie or lead)
      for (const side of ['left', 'right']) {
        const opp = side === 'left' ? 'right' : 'left';
        const myNow = state.score[side] || 0;
        const oppNow = state.score[opp] || 0;
        const maxDef = st.maxLead[opp] || 0;
        const cbId = `score_flow_comeback_${side}`;
        if (maxDef >= 2 && myNow >= oppNow && !this.usedTopics.has(cbId)) {
          const cbTeam = state.teamNames[side];
          const earlyTeam = state.teamNames[opp];
          const defW = wordsLow[maxDef] || String(maxDef);
          const statusPhrase = myNow > oppNow
            ? `all the way into a ${myNow} to ${oppNow} lead`
            : `all the way back to even at ${myNow} apiece`;
          candidates.push({
            id: cbId,
            weight: 14,
            turns: [
              {
                speaker: 'pbp',
                text: pick([
                  `Take a step back and look at how this game has unfolded — ${earlyTeam} built a ${defW}-goal cushion early, and ${cbTeam} has climbed ${statusPhrase}!`,
                  `What a storyline on the scoreboard tonight: ${cbTeam} stared down a ${defW}-goal hole earlier and battled ${statusPhrase}!`
                ]),
                delayAfter: 250
              },
              {
                speaker: 'color',
                text: pick([
                  `Instead of panicking and cheating for offense, ${cbTeam} just started winning one shift at a time until the dam broke.`,
                  `Momentum in hockey is a funny thing — once ${cbTeam} got one back, you could see the confidence surge right down the bench.`
                ])
              }
            ]
          });
        }
      }

      // 11b. Unanswered Goal Run (3+ straight goals by one club)
      if (st.streakSide && st.streakCount >= 3) {
        const runId = `score_flow_run_${st.streakSide}_${st.streakCount}`;
        if (!this.usedTopics.has(runId)) {
          const runTeam = state.teamNames[st.streakSide];
          const coldTeam = state.teamNames[st.streakSide === 'left' ? 'right' : 'left'];
          const runW = wordsLow[st.streakCount] || String(st.streakCount);
          const firstInRun = st.timeline[st.timeline.length - st.streakCount];
          const latestInRun = st.timeline[st.timeline.length - 1];
          candidates.push({
            id: runId,
            weight: 13,
            turns: [
              {
                speaker: 'pbp',
                text: pick([
                  `Look at the scoring summary — ${runTeam} has now rattled off ${runW} unanswered goals in a row, starting with ${firstInRun.scorerName} and capped most recently by ${latestInRun.scorerName}!`,
                  `It has been one-way traffic on the scoreboard lately: ${runW} consecutive goals for ${runTeam} without a single answer from ${coldTeam}!`
                ]),
                delayAfter: 250
              },
              {
                speaker: 'color',
                text: pick([
                  `${coldTeam} desperately needs a clean defensive shift just to stop the bleeding and reset the tempo.`,
                  `Wave after wave of pressure — once ${runTeam} smelled blood, they kept their foot pressed flat on the accelerator.`
                ])
              }
            ]
          });
        }
      }

      // 11c. Goal-Ordering & Seesaw Lead-Change Context (3+ total goals)
      const orderId = `score_flow_ordering_${st.timeline.length >= 5 ? 'late' : 'mid'}`;
      if (st.timeline.length >= 3 && !this.usedTopics.has(orderId)) {
        const opener = st.timeline[0];
        const latest = st.timeline[st.timeline.length - 1];
        const firstTeam = opener.teamName;
        if (st.leadChanges >= 2) {
          candidates.push({
            id: orderId,
            weight: 12,
            turns: [
              {
                speaker: 'pbp',
                text: `Track the ordering of goals tonight — ${opener.scorerName} opened the scoring for ${firstTeam}, and we have already seen ${wordsLow[st.leadChanges] || st.leadChanges} lead changes on the way to ${Math.max(aScore, hScore)} to ${Math.min(aScore, hScore)}!`,
                delayAfter: 250
              },
              {
                speaker: 'color',
                text: `Every time one bench celebrates taking command, the other club answers right back on the very next push. Neither lead has been safe!`
              }
            ]
          });
        } else if (st.firstScorerSide && ((st.firstScorerSide === 'left' && hScore > aScore) || (st.firstScorerSide === 'right' && aScore > hScore))) {
          const nowLeadTeam = hScore > aScore ? homeName : awayName;
          candidates.push({
            id: orderId,
            weight: 11,
            turns: [
              {
                speaker: 'pbp',
                text: `Remember how this game started — ${firstTeam} struck first courtesy of ${opener.scorerName}, yet ${nowLeadTeam} has controlled the scoring since, capped by ${latest.scorerName}.`,
                delayAfter: 250
              },
              {
                speaker: 'color',
                text: `Scoring first is great, but ${nowLeadTeam} adjusted their forecheck after that early wake-up call and completely flipped the script.`
              }
            ]
          });
        }
      }
    }

    // 12. Growing On-Ice Player-vs-Player Feuds!
    if (state.feuds && typeof state.feuds === 'object') {
      let hottest = null;
      let hottestKey = null;
      for (const [k, f] of Object.entries(state.feuds)) {
        if (f && f.heat >= 30 && (!hottest || f.heat > hottest.heat)) {
          hottest = f;
          hottestKey = k;
        }
      }
      const feudTopicId = hottestKey ? `live_feud_${hottestKey}` : null;
      if (hottest && feudTopicId && !this.usedTopics.has(feudTopicId)) {
        const pA = skaters.find(p => p.id === hottest.aId);
        const pB = skaters.find(p => p.id === hottest.bId);
        if (pA && pB && !pA.isEmergencyVillager && !pB.isEmergencyVillager) {
          candidates.push({
            id: feudTopicId,
            weight: 13,
            turns: [
              {
                speaker: 'pbp',
                text: pick([
                  `Keep your eyes on ${pA.name} and ${pB.name} away from the puck — the bad blood between those two has been building shift after shift!`,
                  `There is a serious personal rivalry brewing out there tonight between ${pA.name} and ${pB.name}!`
                ]),
                delayAfter: 250
              },
              {
                speaker: 'color',
                text: pick([
                  `After trading heavy checks and penalties earlier, they are actively hunting each other every time their blades touch the ice!`,
                  `You can see the dislike growing shift by shift — if nobody cools them down, sparks are going to fly later in this game!`
                ])
              }
            ]
          });
        }
      }
    }

    if (state.period === 3 && state.clock < 480 && Math.abs(state.score.left - state.score.right) <= 1 && !this.usedTopics.has('clutch_time')) {
      candidates.push({
        id: 'clutch_time',
        weight: 12,
        turns: [
          {
            speaker: 'pbp',
            text: pick([
              `Crunch time in the third period — one bounce or one mistake could decide this whole game.`,
              `Tight hockey down the stretch of the third — every faceoff and every clear looms huge now.`
            ]),
            delayAfter: 250
          },
          {
            speaker: 'color',
            text: pick([
              `Look for the playmakers to use the space behind the net rather than forcing low-percentage turnovers at the blue line.`,
              `Short shifts, smart sticks, and get pucks deep behind the defensemen — championship habits right here.`
            ])
          }
        ]
      });
    }

    // 11. Coaching Matchup behind the glass
    if (state.teamCoaches && state.teamCoaches.left && state.teamCoaches.right && !this.usedTopics.has('coaches_duel')) {
      candidates.push({
        id: 'coaches_duel',
        weight: 6,
        turns: [
          {
            speaker: 'pbp',
            text: pick([
              `Both benches are animated across the ice — ${state.teamCoaches.left} and ${state.teamCoaches.right} barking out adjustments.`,
              `Glance over at the benches — ${state.teamCoaches.left} and ${state.teamCoaches.right} are working the whiteboard on every whistle.`
            ]),
            delayAfter: 250
          },
          {
            speaker: 'color',
            text: pick([
              `A chess match within the game — trying to get the right style matchups out there in open three-on-three space.`,
              `Both coaches want last change on the defensive-zone draws to keep their top checker matched against the primary sniper.`
            ])
          }
        ]
      });
    }

    if (candidates.length === 0) return null;
    candidates.sort((a, b) => (b.weight + Math.random() * 4) - (a.weight + Math.random() * 4));
    return candidates[0];
  }
}
