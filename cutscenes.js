// ============================================================================
// cutscenes.js — 3D Broadcast Reaction & Major Brawl Cutscenes
// ============================================================================
// Renders skippable TV reaction vignettes during stoppages:
//   1. `major_brawl`     : Comedic 10:00 Major attack (~1x/game: Over-the-Glass Crowd Toss,
//                          Helicopter Slam, Sky Uppercut, Sneaky Lumberjack Stick-Chop From Behind,
//                          Can-Opener Flip, or Flying Backpack Drum-Solo!) + full team & ref outrage!
//   2. `penalty_anger`   : Offender argues with the striped referee & slams stick before entering the box
//                          (Standard Referees ONLY — Wizard minor lightning strikes stay 100% live!)
//   3. `ice_argument`    : Two opposing skaters jaw & shove nose-to-nose while the 2 refs skate in
//   4. `frustrated_play` : Skater tilts head skyward & slams stick after ringing iron, missing wide, or getting robbed
//
// Zero gameplay/RNG mutation: produces a pure visual `renderState` clone while holding `simDt = 0`.

import { clamp, lerp } from './ai.js';
import { getArenaTheme, pickMatchVipSuiteGuests } from './arena_lore.js';

export class CutsceneController {
  /**
   * @param {object} opts
   * @param {(hud: object | null) => void} [opts.onHudChange]
   * @param {object} [opts.commentary]
   */
  constructor(opts = {}) {
    this.onHudChange = opts.onHudChange || null;
    this.commentary = opts.commentary || null;

    this.enabled = true;
    try {
      if (typeof localStorage !== 'undefined') {
        const saved = localStorage.getItem('hsim_cutscenes_enabled');
        if (saved === '0') this.enabled = false;
      }
    } catch (_) {}

    this.activeScene = null;
    this.cooldown = 0;
    this.cutSeq = 0;
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('hsim_cutscenes_enabled', this.enabled ? '1' : '0');
      }
    } catch (_) {}
    if (!this.enabled && this.activeScene) {
      this.skip();
    }
  }

  toggleEnabled() {
    this.setEnabled(!this.enabled);
    return this.enabled;
  }

  getButtonLabel() {
    return this.enabled ? 'Cutscenes: On' : 'Cutscenes: Off';
  }

  get isActive() {
    return Boolean(this.activeScene);
  }

  cancel() {
    if (!this.activeScene) return;
    const cb = this.activeScene.onFinish;
    this.activeScene = null;
    if (this.onHudChange) this.onHudChange(null);
    if (typeof cb === 'function') cb();
  }

  skip() {
    if (!this.activeScene) return;
    const cb = this.activeScene.onFinish;
    this.activeScene = null;
    this.cooldown = Math.max(this.cooldown, 8.0);
    if (this.onHudChange) this.onHudChange(null);
    if (typeof cb === 'function') cb();
  }

  tickCooldown(dt) {
    if (this.cooldown > 0) {
      this.cooldown = Math.max(0, this.cooldown - dt);
    }
  }

  /**
   * Triggers a reaction cutscene if enabled and not on cooldown.
   */
  trigger(state, event) {
    if (!this.enabled || !state || !event) return false;

    // Post-Game Locker Room Aftermath (Winning Celebration + Losing Frustration!)
    if (event.kind === 'postgame_locker') {
      this.cutSeq++;
      const lScore = (state.score && state.score.left) || 0;
      const rScore = (state.score && state.score.right) || 0;
      const winSide = lScore >= rScore ? 'left' : 'right';
      const loseSide = winSide === 'left' ? 'right' : 'left';
      const winName = (state.teamNames && state.teamNames[winSide]) || 'Winners';
      const loseName = (state.teamNames && state.teamNames[loseSide]) || 'Opponents';
      const winCoach = (state.teamCoaches && state.teamCoaches[winSide]) || 'Head Coach';
      const loseCoach = (state.teamCoaches && state.teamCoaches[loseSide]) || 'Head Coach';
      const scoreLine = `${Math.max(lScore, rScore)}-${Math.min(lScore, rScore)}`;

      this.activeScene = {
        kind: 'postgame_locker',
        timer: 0,
        duration: 6.8,
        winSide,
        loseSide,
        winName,
        loseName,
        winCoach,
        loseCoach,
        scoreLine,
        onFinish: typeof event.onFinish === 'function' ? event.onFinish : null,
        kicker: `🏆 POST-GAME LOCKER ROOM AFTERMATH • ${scoreLine} FINAL`,
        title: `Inside ${winName}'s jubilant victory celebration — and ${loseName}'s frustrated dressing room!`
      };
      if (this.commentary && typeof this.commentary.enqueueExchange === 'function') {
        this._postIdx = (this._postIdx || 0) + 1;
        const postLines = [
          [
            {
              speaker: 'pbp',
              text: `Look inside the ${winName} dressing room — pure jubilation around Coach ${winCoach} after sealing a ${scoreLine} victory!`,
              delayAfter: 200
            },
            {
              speaker: 'color',
              text: `And down the hall in the ${loseName} locker room, total frustration and heavy shoulders as Coach ${loseCoach}'s club lets this one slip away.`
            }
          ],
          [
            {
              speaker: 'pbp',
              text: `Sticks in the air inside the ${winName} locker room — listen to that victory roar after closing it out ${scoreLine}!`,
              delayAfter: 200
            },
            {
              speaker: 'color',
              text: `Meanwhile across the corridor, ${loseName} players are staring at the floor in disbelief — you can feel the sting of that defeat.`
            }
          ]
        ];
        this.commentary.enqueueExchange(postLines[this._postIdx % postLines.length], 2, false);
      }
      this._emitHud();
      return true;
    }

    // Monster Clean Hit -> Stretcher Crew to Elrond's House of Healing + 30-OVR Emergency Villager Sub!
    if (event.kind === 'stretcher_healing' && event.victim) {
      this.cutSeq++;
      const vic = event.victim;
      const meta = event.meta || vic.shatteredMeta || {};
      const dest = meta.destination || {
        id: 'elrond_house',
        name: "Elrond's House of Healing",
        shortName: 'HOUSE OF HEALING',
        remedy: 'steaming Kingsfoil athelas & Elven restoration song',
        buffLabel: 'Elven Renewal',
        healerRobeHex: 0x3b82f6,
        healerTrimHex: 0xe2e8f0,
        auraHex: 0x34d399
      };
      const vSpec = meta.villagerSpec || {
        name: 'Hob Hayseed',
        occupation: 'Hometown Turnip-Farmer',
        num: 99
      };
      const pieces = Array.isArray(vic.shatterPieces) && vic.shatterPieces.length > 0
        ? vic.shatterPieces.map(p => ({ ...p }))
        : [
            { part: 'torso', x: vic.x, y: vic.y, z: 0.9, rx: 0, ry: 0, rz: 0 },
            { part: 'head', x: vic.x + 2.5, y: vic.y + 1.4, z: 0.7, rx: 0, ry: 0, rz: 0 },
            { part: 'armL', x: vic.x - 2.2, y: vic.y - 1.6, z: 0.44, rx: 0, ry: 0, rz: 0 },
            { part: 'armR', x: vic.x + 1.8, y: vic.y - 2.1, z: 0.44, rx: 0, ry: 0, rz: 0 },
            { part: 'legL', x: vic.x - 2.6, y: vic.y + 1.8, z: 0.5, rx: 0, ry: 0, rz: 0 },
            { part: 'legR', x: vic.x + 0.8, y: vic.y + 2.5, z: 0.5, rx: 0, ry: 0, rz: 0 },
            { part: 'stick', x: vic.x + 3.4, y: vic.y - 0.8, z: 0.22, rx: 0, ry: 0, rz: 0 }
          ];
      const torsoP = pieces.find(p => p.part === 'torso') || pieces[0];
      const cx = clamp(torsoP ? torsoP.x : vic.x, 26, 174);
      const cy = clamp(torsoP ? torsoP.y : vic.y, 16, 82);

      this.activeScene = {
        kind: 'stretcher_healing',
        timer: 0,
        duration: 5.2,
        victimId: vic.id,
        victimName: meta.victimName || vic.name,
        hitterName: meta.hitterName || 'Defender',
        destination: dest,
        villagerSpec: vSpec,
        initialPieces: pieces,
        cx,
        cy,
        gateX: clamp(lerp(cx, 100, 0.55), 56, 144),
        gateY: 7.5,
        onFinish: typeof event.onFinish === 'function' ? event.onFinish : null,
        kicker: `🏥 STRETCHER TO ${dest.shortName} • 100% CLEAN LEGAL HIT`,
        title: `Healers load ${meta.victimName || vic.name}'s scattered pieces onto a stretcher bound for ${dest.name}!`
      };
      this._emitHud();
      return true;
    }

    // Major Brawls override any minor cutscene or cooldown!
    if (event.kind === 'major_brawl' && event.attacker && event.victim) {
      this.cutSeq++;
      const atk = event.attacker;
      const vic = event.victim;
      const ref = event.referee || (state.referees && state.referees[0]) || state.referee;
      const moveId = (event.moveSpec && event.moveSpec.id) || 'stick_bonk_behind';
      const shortCall = (event.moveSpec && event.moveSpec.shortCall) || event.callName || 'Major Roughing';
      const cx = clamp(event.iceX ?? 100, 28, 172);
      const cy = moveId === 'glass_yeet' ? 14.5 : clamp(event.iceY ?? 50, 20, 80);

      this.cooldown = 28.0;
      this.activeScene = {
        kind: 'major_brawl',
        moveId,
        refType: event.refType || (ref && ref.type) || 'standard',
        timer: 0,
        duration: moveId === 'glass_yeet' ? 7.55 : 5.95,
        grabSfxPlayed: false,
        impactPlayed: false,
        reactionSfxPlayed: false,
        wizardZapPlayed: false,
        cx,
        cy,
        attackerId: atk.id,
        victimId: vic.id,
        refId: ref ? ref.id : null,
        kicker: `💥 10:00 MAJOR PENALTY • ${String(shortCall).toUpperCase()}`,
        title: `#${atk.num || ''} ${atk.name} unleashes ${shortCall} on #${vic.num || ''} ${vic.name} (${vic.name} rattled during 10:00 major)!`.trim()
      };
      this._emitHud();
      return true;
    }

    if (this.activeScene) return false;

    // Never interrupt Wizard minor lightning penalties!
    const isPostGoalCut = event.kind === 'coach_upset' || (event.kind === 'fan_reaction' && event.postGoal);
    if (event.kind === 'penalty_anger') {
      if (event.referee && event.referee.type === 'wizard') return false;
    } else if (this.cooldown > 0 && !isPostGoalCut) {
      return false;
    } else if (isPostGoalCut && this.cooldown > 6.0) {
      return false;
    }

    this.cutSeq++;
    const cx = clamp(event.iceX ?? 100, 22, 178);
    const cy = clamp(event.iceY ?? 50, 18, 82);

    // Opposing Coach Fuming on the Bench (after conceding a goal or taking a bad penalty!)
    if (event.kind === 'coach_upset') {
      const side = event.coachSide === 'right' ? 'right' : 'left';
      const teamName = (state.teamNames && state.teamNames[side]) || 'Club';
      const coachName = (state.teamCoaches && state.teamCoaches[side]) || 'Head Coach';
      const styles = ['arm_flail', 'bark_point', 'facepalm'];
      this._coachIdx = (this._coachIdx || 0) + 1;
      const tantrumStyle = styles[this._coachIdx % styles.length];
      const reasonKind = event.reasonKind || 'goal';
      const offName = event.offender ? event.offender.name : '';
      const callName = event.callName || 'Roughing';

      const kicker = reasonKind === 'penalty'
        ? `🤬 BENCH REACTION CAM • UNDISCIPLINED ${String(callName).toUpperCase()}`
        : `🤬 BENCH REACTION CAM • ${teamName.toUpperCase()} BENCH`;
      const title = reasonKind === 'penalty'
        ? `${teamName} Coach ${coachName} is livid behind the bench after ${offName || 'his skater'}'s ${callName} penalty!`
        : `${teamName} Coach ${coachName} boils over behind the bench after giving up that goal!`;

      this.cooldown = 22.0;
      this.activeScene = {
        kind: 'coach_upset',
        coachSide: side,
        tantrumStyle,
        reasonKind,
        timer: 0,
        duration: 2.85,
        kicker,
        title
      };
      if (
        this.commentary &&
        typeof this.commentary.isBusy === 'function' &&
        !this.commentary.isBusy()
      ) {
        const coachLines = reasonKind === 'penalty'
          ? [
              [
                {
                  speaker: 'pbp',
                  text: `Look at Coach ${coachName} on the ${teamName} bench — absolutely livid over ${offName ? `${offName}'s` : 'that'} ${callName} penalty!`,
                  delayAfter: 170
                },
                {
                  speaker: 'color',
                  text: `Coaches hate undisciplined penalties in three-on-three space, and ${coachName} is letting the whole bench hear it!`
                }
              ],
              [
                {
                  speaker: 'pbp',
                  text: `Steam coming off the ${teamName} bench — Coach ${coachName} is barking up a storm after that whistle!`,
                  delayAfter: 170
                },
                {
                  speaker: 'color',
                  text: `You cannot hand over free power-play ice like that and expect ${coachName} to stay quiet.`
                }
              ]
            ]
          : [
              [
                {
                  speaker: 'pbp',
                  text: `Camera catches Coach ${coachName} behind the ${teamName} bench — visibly upset after watching that puck end up in their net!`,
                  delayAfter: 170
                },
                {
                  speaker: 'color',
                  text: `Missed defensive assignments right in front of your own crease will drive any coach up a wall!`
                }
              ],
              [
                {
                  speaker: 'pbp',
                  text: `Oh, Coach ${coachName} is reading the riot act on the ${teamName} bench after conceding that goal!`,
                  delayAfter: 170
                },
                {
                  speaker: 'color',
                  text: `Demanding sharper coverage immediately — ${coachName} wants a response on this very next shift.`
                }
              ]
            ];
        this.commentary.enqueueExchange(coachLines[this._coachIdx % coachLines.length], 1, false);
      }
      this._emitHud();
      return true;
    }

    // Upper-Deck Royal Luxury Suite Cam (Special Middle-earth VIPs or Off-Duty Stars Watching!)
    if (event.kind === 'vip_suite_cam') {
      if (!state.vipSuiteGuests) {
        state.vipSuiteGuests = pickMatchVipSuiteGuests(state);
      }
      const vip = state.vipSuiteGuests;
      if (!vip) return false;
      state._vipSuiteShownCount = (state._vipSuiteShownCount || 0) + 1;
      this.cooldown = 48.0;
      this.activeScene = {
        kind: 'vip_suite_cam',
        timer: 0,
        duration: 3.85,
        kicker: `🎥 SPOTTED IN THE CROWD • ${vip.badge}`,
        title: `${vip.title} — caught in the stands taking in tonight's game`
      };
      if (
        this.commentary &&
        typeof this.commentary.isBusy === 'function' &&
        !this.commentary.isBusy()
      ) {
        this.commentary.enqueueExchange(
          [
            { speaker: 'pbp', text: vip.pbp, delayAfter: 185 },
            { speaker: 'color', text: vip.color }
          ],
          1,
          true
        );
      }
      this._emitHud();
      return true;
    }

    if (event.kind === 'penalty_anger' && event.offender) {
      const off = event.offender;
      const ref = event.referee || (state.referees && state.referees[0]) || state.referee;
      const refName = (ref && ref.name) || 'Referee';
      const callName = event.callName || 'Roughing';
      this.cooldown = 16.0;
      this.activeScene = {
        kind: 'penalty_anger',
        timer: 0,
        duration: 3.25,
        slamPlayed: false,
        cx,
        cy,
        offenderId: off.id,
        refId: ref ? ref.id : null,
        kicker: `🔥 HEATED REACTION • 7:00 ${String(callName).toUpperCase()}`,
        title: `#${off.num || ''} ${off.name} furiously argues the call with Ref ${refName}!`.trim()
      };
      this._emitHud();
      return true;
    }

    if (
      event.kind === 'ice_argument' &&
      event.playerA &&
      event.playerB &&
      !event.playerA.isEmergencyVillager &&
      !event.playerB.isEmergencyVillager
    ) {
      const pA = event.playerA;
      const pB = event.playerB;
      const feudHeat = Number(event.feudHeat) || 0;
      this.cooldown = 36.0;
      this._argIdx = (this._argIdx || 0) + 1;
      const argTitles = [
        `#${pA.num || ''} ${pA.name} & #${pB.num || ''} ${pB.name} jaw nose-to-nose as officials step in!`,
        `Bad blood brewing! #${pA.num || ''} ${pA.name} and #${pB.num || ''} ${pB.name} lock horns after the whistle!`,
        `Sparks fly in the crease — #${pA.num || ''} ${pA.name} & #${pB.num || ''} ${pB.name} have to be pried apart!`
      ];
      this.activeScene = {
        kind: 'ice_argument',
        timer: 0,
        duration: 3.35,
        bumpPlayed: false,
        cx,
        cy,
        playerAId: pA.id,
        playerBId: pB.id,
        kicker: feudHeat >= 32
          ? '🔥 GROWING RIVALRY • BOILING POINT AFTER THE WHISTLE'
          : '🥊 POST-WHISTLE SCRUM • TEMPEST ON THE ICE',
        title: argTitles[this._argIdx % argTitles.length].trim()
      };
      if (
        this.commentary &&
        typeof this.commentary.isBusy === 'function' &&
        !this.commentary.isBusy()
      ) {
        const argExchanges = feudHeat >= 30
          ? [
              [
                {
                  speaker: 'pbp',
                  text: `Here we go again — ${pA.name} and ${pB.name} have been going at each other all game and they're nose-to-nose after the whistle!`,
                  delayAfter: 170
                },
                {
                  speaker: 'color',
                  text: `That rivalry is reaching a boiling point! Every shift these two share the ice, they're hunting each other.`
                }
              ],
              [
                {
                  speaker: 'pbp',
                  text: `More bad blood between ${pA.name} and ${pB.name} — shoving right in front of the officials!`,
                  delayAfter: 170
                },
                {
                  speaker: 'color',
                  text: `Neither one is backing down an inch. Keep an eye on those two the rest of the way!`
                }
              ],
              [
                {
                  speaker: 'pbp',
                  text: `${pA.name} and ${pB.name} tangle up yet again at the whistle as both refs wedge between them!`,
                  delayAfter: 170
                },
                {
                  speaker: 'color',
                  text: `They've been trading hits and slashes for periods now — there is zero love lost there.`
                }
              ]
            ]
          : [
              [
                {
                  speaker: 'pbp',
                  text: `Tempers flaring after the whistle — ${pA.name} and ${pB.name} are right in each other's faces!`,
                  delayAfter: 180
                },
                {
                  speaker: 'color',
                  text: `Both officials skate right in to separate them before the gloves come off!`
                }
              ],
              [
                {
                  speaker: 'pbp',
                  text: `A little extra curricular pushing and shoving between ${pA.name} and ${pB.name} after the play stops!`,
                  delayAfter: 175
                },
                {
                  speaker: 'color',
                  text: `Just letting each other know nobody gets a free inch near the crease tonight.`
                }
              ],
              [
                {
                  speaker: 'pbp',
                  text: `Words exchanged at close range — ${pA.name} and ${pB.name} give each other an earful at the whistle!`,
                  delayAfter: 175
                },
                {
                  speaker: 'color',
                  text: `That's how personal feuds get started — remember those two numbers on the next shift!`
                }
              ],
              [
                {
                  speaker: 'pbp',
                  text: `Collar-grabbing in traffic! ${pA.name} takes exception to ${pB.name} and the stripes step right in!`,
                  delayAfter: 175
                },
                {
                  speaker: 'color',
                  text: `Physical, chippy hockey — you can feel the temperature rising out there.`
                }
              ]
            ];
        this.commentary.enqueueExchange(
          argExchanges[this._argIdx % argExchanges.length],
          2,
          false
        );
      }
      this._emitHud();
      return true;
    }

    if (event.kind === 'frustrated_play' && event.player) {
      const fp = event.player;
      const reason = event.reason || 'So close to cashing in!';
      const cleanReason = reason.toLowerCase().replace(/!$/, '');
      this.cooldown = 26.0;
      this._frustIdx = (this._frustIdx || 0) + 1;

      const hudVerbs = [
        `#${fp.num || ''} ${fp.name} looks to the rafters in disbelief — ${reason}`,
        `#${fp.num || ''} ${fp.name} slams the blade on the ice — ${reason}`,
        `#${fp.num || ''} ${fp.name} shakes their head after coming up empty — ${reason}`,
        `#${fp.num || ''} ${fp.name} can't believe that didn't go — ${reason}`
      ];

      this.activeScene = {
        kind: 'frustrated_play',
        timer: 0,
        duration: 2.95,
        slamPlayed: false,
        cx,
        cy,
        playerId: fp.id,
        kicker: '😤 FRUSTRATION ON THE ICE • REACTION CAM',
        title: hudVerbs[this._frustIdx % hudVerbs.length].trim()
      };
      if (
        this.commentary &&
        typeof this.commentary.isBusy === 'function' &&
        !this.commentary.isBusy()
      ) {
        const isIron = /iron|post|crossbar|clang/i.test(reason);
        const isRobbed = /robbed|save|glove|pad|stonewall|denied/i.test(reason);
        const generalLines = [
          `Oh, ${fp.name} is staring straight up at the rafters after that one — ${cleanReason}, and they cannot believe it stayed out!`,
          `You can read the body language on ${fp.name} from up here — ${cleanReason}, and they know that was a golden look!`,
          `A two-handed whack against the ice from ${fp.name}! ${reason} Just millimeters away from lighting the lamp.`,
          `${fp.name} shakes their head all the way back up ice — ${cleanReason}, and opportunities that clean don't come around often.`,
          `Pure agony on the reaction cam for ${fp.name} — ${cleanReason}, and they're letting that stick hear all about it!`,
          `${fp.name} had the opening they wanted — ${cleanReason}, and you can see how badly they want that shot back.`,
          `Frustration boiling over for ${fp.name} after ${cleanReason} — slapping the ice and barking at nobody in particular!`,
          `Look at ${fp.name} tilt the helmet skyward — ${cleanReason}! Sometimes this game is a game of fractions of an inch.`
        ];
        const ironLines = [
          `${fp.name} is still staring at the goalpost in disbelief — ${cleanReason}, half an inch inward and we're celebrating!`,
          `Nothing hurts a shooter more than hearing solid iron! ${fp.name} slams the ice knowing they had the goalie beat clean.`
        ];
        const robbedLines = [
          `${fp.name} gives the ice a frustrated chop after ${cleanReason} — did everything right except beat the goaltender!`,
          `${fp.name} just stares into the crease shaking their head — ${cleanReason}, absolute larceny in net!`
        ];
        const pool = isIron
          ? ironLines.concat(generalLines)
          : isRobbed
            ? robbedLines.concat(generalLines)
            : generalLines;
        const chosen = pool[this._frustIdx % pool.length];
        this.commentary.enqueueExchange(
          [
            {
              speaker: this._frustIdx % 3 === 0 ? 'pbp' : 'color',
              text: chosen
            }
          ],
          1,
          false
        );
      }
      this._emitHud();
      return true;
    }

    if (event.kind === 'arena_mascot' || event.kind === 'arena_mascot_food') {
      const homeId = event.homeTeamId || (state.matchup && state.matchup.right) || 'minastirith';
      const theme = getArenaTheme(homeId);
      const mascotName = (theme.mascot && theme.mascot.name) || 'Home Mascot';
      const allRoutines = ['tshirt_cannon', 'drum_chant', 'glass_boogie', 'stick_guitar'];
      const routine = allRoutines.includes(event.routine)
        ? event.routine
        : allRoutines[this.cutSeq % allRoutines.length];

      const routineMeta = {
        tshirt_cannon: {
          kicker: '🐾 IN-ARENA MASCOT CAM • T-SHIRT CANNON',
          title: `${mascotName} blasts free team tees high into the upper bowl!`,
          pbp: `Look behind the glass — ${mascotName} has the T-shirt launcher out and is firing souvenirs straight into the upper deck!`,
          color: `Nothing wakes up the home faithful on a whistle quite like free gear flying into the rafters.`
        },
        drum_chant: {
          kicker: '🐾 IN-ARENA MASCOT CAM • WAR-DRUM RALLY',
          title: `${mascotName} pounds the giant rally drum to get the home crowd roaring!`,
          pbp: `${mascotName} is hammering away on the big war-drum on the concourse stage, leading the whole lower bowl in a chant!`,
          color: `You can feel that rhythm vibrating right through the broadcast booth!`
        },
        glass_boogie: {
          kicker: '🐾 IN-ARENA MASCOT CAM • STAGE SPIN & BOOGIE',
          title: `${mascotName} busts out a full 360 spin move behind the glass!`,
          pbp: `${mascotName} is putting on a dance clinic behind the glass — full spin move and moonwalk for the home fans!`,
          color: `Honestly, that footwork might be smoother than half the defensemen on the ice tonight.`
        },
        stick_guitar: {
          kicker: '🐾 IN-ARENA MASCOT CAM • AIR-STICK SOLO',
          title: `${mascotName} shreds an air-guitar solo on an oversized hockey stick!`,
          pbp: `There goes ${mascotName} on the mascot stage, shredding an air-guitar solo on a giant twig!`,
          color: `Top-tier showmanship during the stoppage — the home section is loving every second of it.`
        }
      }[routine];

      this.cooldown = 44.0;
      this.activeScene = {
        kind: 'arena_mascot',
        routine,
        timer: 0,
        duration: 3.45,
        cx: 155,
        cy: -14.2,
        kicker: routineMeta.kicker,
        title: routineMeta.title
      };
      if (
        this.commentary &&
        typeof this.commentary.isBusy === 'function' &&
        !this.commentary.isBusy()
      ) {
        this.commentary.enqueueExchange(
          [
            { speaker: 'pbp', text: routineMeta.pbp, delayAfter: 180 },
            { speaker: 'color', text: routineMeta.color }
          ],
          1,
          true
        );
      }
      this._emitHud();
      return true;
    }

    if (event.kind === 'fan_reaction') {
      this.cooldown = 36.0;
      this._fanIdx = (this._fanIdx || 0) + 1;
      const homeName = (state.teamNames && state.teamNames.right) || 'Home';
      const awayName = (state.teamNames && state.teamNames.left) || 'Visitors';
      const mood = event.mood || 'home_hype'; // 'home_goal' | 'away_goal' | 'home_hype'
      const signs = Array.isArray(state.fanSignTexts) && state.fanSignTexts.length >= 3
        ? state.fanSignTexts
        : [`LET'S GO ${homeName.toUpperCase()}!`, `YOU SHALL NOT SCORE!`, `ALL THE WAY FROM ${awayName.toUpperCase()}!`];
      const featuredHomeSign = signs[this._fanIdx % 2].split(' (')[0].split(' — ')[0];

      let kicker;
      let title;
      let pbpLine;
      let colorLine;

      if (mood === 'away_goal') {
        kicker = `🪧 CROWD REACTION • LONE ${awayName.toUpperCase()} ROAD SUPPORTER`;
        title = `One traveling ${awayName} fan pumps their "${signs[2]}" sign while ${homeName} superfans slump in disbelief!`;
        pbpLine = `Look down along the lower-bowl glass — that lone ${awayName} road supporter is jumping out of their boots waving that "${signs[2]}" poster!`;
        colorLine = `Surrounded by stunned ${homeName} superfans lowering their signs in total silence — you have to respect the courage in enemy territory!`;
      } else if (mood === 'home_goal') {
        kicker = `🪧 LOWER BOWL BEDLAM • ${homeName.toUpperCase()} SUPERFAN SECTION`;
        title = `${homeName} superfans pump their "${featuredHomeSign}" signs & foam finger along the glass!`;
        pbpLine = `Listen to this building erupt — the ${homeName} front-row superfans are pumping their "${featuredHomeSign}" signs right up against the glass!`;
        colorLine = `Foam fingers flying while that poor ${awayName} fan at the end of the row wants to hide behind their poster!`;
      } else {
        kicker = `🪧 FAN SIGN CAM • ${homeName.toUpperCase()} GLASS-SIDE SUPERFANS`;
        title = `Front-row fans wave "${featuredHomeSign}" & Middle-earth signs right behind the glass!`;
        const whistlePairs = [
          [
            `Check out the hand-painted signs down in the front row — "${featuredHomeSign}" getting a workout tonight!`,
            `Plus one brave ${awayName} fan right beside them holding up "${signs[2]}" — great atmosphere in the lower bowl!`
          ],
          [
            `Camera catches the lower-bowl sign crew on their feet waving foam fingers and "${featuredHomeSign}"!`,
            `Supporters brought their best poster board from every corner of Middle-earth for this matchup.`
          ]
        ];
        const pair = whistlePairs[this._fanIdx % whistlePairs.length];
        pbpLine = pair[0];
        colorLine = pair[1];
      }

      this.activeScene = {
        kind: 'fan_reaction',
        timer: 0,
        duration: 2.85,
        mood,
        kicker,
        title
      };

      if (
        this.commentary &&
        typeof this.commentary.isBusy === 'function' &&
        (!this.commentary.isBusy() || event.postGoal)
      ) {
        this.commentary.enqueueExchange(
          [
            { speaker: 'pbp', text: pbpLine, delayAfter: 175 },
            { speaker: 'color', text: colorLine }
          ],
          event.postGoal ? 2 : 1,
          !event.postGoal
        );
      }
      this._emitHud();
      return true;
    }

    return false;
  }

  _emitHud() {
    if (!this.onHudChange) return;
    if (!this.activeScene) {
      this.onHudChange(null);
      return;
    }
    const sc = this.activeScene;
    let kicker = sc.kicker;
    let title = sc.title;
    if (sc.kind === 'postgame_locker') {
      const isDefeatHalf = sc.timer >= sc.duration * 0.5;
      kicker = isDefeatHalf
        ? `😤 POST-GAME AFTERMATH • ${String(sc.loseName).toUpperCase()} LOCKER ROOM`
        : `🏆 POST-GAME AFTERMATH • ${String(sc.winName).toUpperCase()} VICTORY ROOM`;
      title = isDefeatHalf
        ? `Frustration & heavy shoulders in the ${sc.loseName} dressing room after falling ${sc.scoreLine}.`
        : `Pure jubilation! ${sc.winName} players celebrate their ${sc.scoreLine} victory with Coach ${sc.winCoach}!`;
    } else if (sc.kind === 'stretcher_healing') {
      const prog = sc.timer / Math.max(0.1, sc.duration);
      if (prog >= 0.56) {
        kicker = `🌾 10:00 EMERGENCY VILLAGER SUB • #${sc.villagerSpec.num || 99} ${String(sc.villagerSpec.name).toUpperCase()} (30 OVR)`;
        title = `${sc.villagerSpec.name} (${sc.villagerSpec.occupation}, 30 OVR) subs in for 10:00 while ${sc.victimName} heals at ${sc.destination.name}!`;
      }
    }
    this.onHudChange({
      kind: sc.kind,
      kicker,
      title,
      progress: clamp(sc.timer / Math.max(0.1, sc.duration), 0, 1)
    });
  }

  /**
   * Advances active cutscene and returns `{ renderState }` (holding live `simDt = 0`), or `null` when idle.
   */
  update(rawDt, state) {
    if (!this.activeScene) {
      this.tickCooldown(rawDt);
      return null;
    }

    const sc = this.activeScene;
    if (!state.paused || sc.kind === 'postgame_locker') {
      sc.timer += rawDt;
      if (sc.timer >= sc.duration) {
        const cb = sc.onFinish;
        this.activeScene = null;
        if (this.onHudChange) this.onHudChange(null);
        if (typeof cb === 'function') cb();
        return null;
      }

      if (sc.kind === 'major_brawl') {
        const isYeet = sc.moveId === 'glass_yeet';
        const impactAt = isYeet ? 3.22 : 1.18;
        const whistleAt = isYeet ? 4.45 : 2.85;
        const zapAt = isYeet ? 6.25 : 4.65;
        if (isYeet && !sc.grabSfxPlayed && sc.timer >= 0.52) {
          sc.grabSfxPlayed = true;
          if (state.sfx && state.sfx.bump) state.sfx.bump();
        }
        if (!sc.impactPlayed && sc.timer >= impactAt) {
          sc.impactPlayed = true;
          if (state.sfx && state.sfx.bodyCheck) state.sfx.bodyCheck(55, true);
        }
        if (!sc.reactionSfxPlayed && sc.timer >= whistleAt) {
          sc.reactionSfxPlayed = true;
          if (state.sfx && state.sfx.whistle) {
            state.sfx.whistle();
          }
        }
        if (sc.refType === 'wizard' && !sc.wizardZapPlayed && sc.timer >= zapAt) {
          sc.wizardZapPlayed = true;
          if (state.sfx && state.sfx.lightningStrike) {
            state.sfx.lightningStrike();
          }
        }
      } else if ((sc.kind === 'penalty_anger' || sc.kind === 'frustrated_play') && !sc.slamPlayed && sc.timer >= 1.15) {
        sc.slamPlayed = true;
        if (state.sfx && state.sfx.stickTap) state.sfx.stickTap();
      } else if (sc.kind === 'ice_argument' && !sc.bumpPlayed && sc.timer >= 0.85) {
        sc.bumpPlayed = true;
        if (state.sfx && state.sfx.bump) state.sfx.bump();
      }
    }

    this._emitHud();
    return {
      renderState: this._buildCutsceneRenderState(state, sc)
    };
  }

  _buildCutsceneRenderState(state, sc) {
    const t = sc.timer;
    const prog = clamp(t / Math.max(0.1, sc.duration), 0, 1);
    const brawlActionEnd = sc.moveId === 'glass_yeet' ? 4.55 : 2.95;
    const subTag = (sc.kind === 'major_brawl' && t >= brawlActionEnd)
      ? 'react'
      : ((sc.kind === 'postgame_locker' && t >= sc.duration * 0.5) ? 'lose' : 'act');
    const cutKey = `cutscene_${this.cutSeq}_${sc.kind}_${subTag}`;

    let clonedPlayers = state.players;
    let clonedRefs = Array.isArray(state.referees) ? state.referees.map(r => ({ ...r })) : [];
    let cutsceneCamera = null;
    let crowdExcitement = undefined;
    let crowdSplash = null;
    let overrideBolt = sc.kind === 'major_brawl' ? null : state.lightningBolt;

    if (sc.kind === 'major_brawl') {
      crowdExcitement = 1.0;
      const move = sc.moveId;
      const cx = sc.cx;
      const cy = sc.cy;
      const actionEnd = brawlActionEnd;
      const wizZapAt = move === 'glass_yeet' ? 6.25 : 4.65;

      // Phase 1 (0..actionEnd): The ridiculous cartoon attack!
      // Phase 2 (actionEnd..wizZapAt): Outraged reaction from BOTH teams, coaches & referees (Wizard Ref raises staff)!
      // Finale  (wizZapAt..duration): Wizard Referee blasts the offender with a 10:00 Major Lightning Bolt right at the end!
      const isReactionPhase = t >= actionEnd;
      const isWizardZapFinale = sc.refType === 'wizard' && t >= wizZapAt;

      let atkX = cx - 2.2, atkY = cy, atkLiftY = 0, atkFacing = 0, atkEmote = 'argue', atkHideStick = false;
      let vicX = cx + 2.2, vicY = cy, vicLiftY = 0, vicFacing = Math.PI, vicEmote = 'argue', vicHideStick = false;
      let vicPitch = 0, vicRoll = 0;

      if (move === 'glass_yeet') {
        const atkObj = state.players.find(p => p.id === sc.attackerId);
        const atkHScale = (((atkObj && atkObj.build && atkObj.build.heightFt) || 6.0) / 6.0);
        // Since `vicRoll = 1.52` pivots around y=0, `brawlLiftY` IS the world Y of the horizontal body:
        // ~8.9 * atkHScale places the opponent cleanly ABOVE the carrier's helmet right in both raised hands!
        const carryHeight = clamp(atkHScale * 8.95, 7.15, 10.35);
        const startX = cx > 100 ? clamp(cx - 18.0, 32, 168) : clamp(cx + 18.0, 32, 168);
        const startY = 41.5;
        const throwY = 11.5;
        const carryHeading = Math.atan2(throwY - (startY + 2.6), cx - startX);

        if (t < 1.20) {
          // Stage 1: Attacker bends knees & back deep down (0..0.52s) reaching forward to grab victim, then hoists OVERHEAD (0.52..1.20s)!
          atkX = startX;
          atkY = startY + 2.6;
          atkEmote = 'squat_hoist';
          atkHideStick = true;
          vicHideStick = true;

          if (t < 0.52) {
            const grabP = clamp(t / 0.52, 0, 1);
            atkFacing = -Math.PI * 0.5;
            vicX = startX;
            vicY = startY - 0.85;
            vicLiftY = 0.05;
            vicRoll = lerp(0, 0.22, grabP);
            vicFacing = Math.PI * 0.5; // Facing the attacker grabbing their waist!
            vicEmote = 'argue';
          } else {
            const u = clamp((t - 0.52) / 0.68, 0, 1);
            const pressEase = u * u * (3 - 2 * u);
            atkFacing = lerp(-Math.PI * 0.5, carryHeading, pressEase);
            vicX = lerp(startX, atkX, pressEase);
            vicY = lerp(startY - 0.85, atkY, pressEase);
            vicLiftY = lerp(0.20, carryHeight, pressEase);
            vicRoll = lerp(0.22, 1.52, pressEase);
            vicFacing = atkFacing + Math.PI * 0.5;
            vicEmote = 'flail_air';
          }
        } else if (t < 2.95) {
          // Stage 2: Skates ~35 ft across the ice toward the plexiglass holding the flailing opponent HIGH OVER THEIR HEAD!
          const su = clamp((t - 1.20) / 1.75, 0, 1);
          const skateEase = su * su * (3 - 2 * su);
          const turnToGlass = clamp((su - 0.72) / 0.28, 0, 1);
          const strideBob = Math.abs(Math.sin((t - 1.20) * 14.5)) * 0.22;

          atkX = lerp(startX, cx, skateEase);
          atkY = lerp(startY + 2.6, throwY, skateEase);
          atkFacing = lerp(carryHeading, -Math.PI * 0.5, turnToGlass);
          atkEmote = 'overhead_carry_skate';
          atkHideStick = true;

          vicX = atkX;
          vicY = atkY;
          vicLiftY = carryHeight + strideBob;
          vicRoll = 1.52;
          vicFacing = atkFacing + Math.PI * 0.5;
          vicEmote = 'flail_air';
          vicHideStick = true;
        } else if (t < 4.55) {
          // Stage 3: Brakes at the glass, cocks back (2.95..3.22s), and hurls opponent right over the plexiglass into the crowd!
          atkX = cx;
          atkY = throwY;
          atkFacing = -Math.PI * 0.5;
          vicHideStick = true;

          if (t < 3.22) {
            const windP = clamp((t - 2.95) / 0.27, 0, 1);
            atkEmote = 'overhead_hurl';
            atkHideStick = true;
            vicX = cx;
            vicY = throwY + windP * 1.1;
            vicLiftY = carryHeight + 0.18 * windP;
            vicRoll = 1.52;
            vicFacing = 0;
            vicEmote = 'flail_air';
          } else {
            const flyP = clamp((t - 3.22) / 1.33, 0, 1);
            atkY = throwY + 0.35;
            atkEmote = t < 3.58 ? 'overhead_hurl' : 'gloat_flex';
            atkHideStick = t < 3.58;
            vicX = cx + flyP * 3.5;
            vicY = lerp(throwY + 0.6, -20.5, flyP); // Sails over z=0 plexiglass right into Row 1/2 at z=-20.5!
            vicLiftY = lerp(carryHeight, 4.4, flyP) + Math.sin(flyP * Math.PI) * 7.8;
            vicPitch = flyP * Math.PI * 2.2;
            vicRoll = 1.25;
            vicEmote = 'flail_air';
            if (flyP > 0.56) {
              crowdSplash = { x: vicX, y: 5.0, z: -19.5, intensity: 1.35 };
            }
          }
        } else {
          // Dazed victim sprawled near the boards after scrambling back while teams & refs erupt!
          atkX = cx - 2.8;
          atkY = cy + 4.5;
          atkFacing = Math.PI * 0.35;
          atkEmote = isWizardZapFinale ? 'zapped_freeze' : 'angry_slam';
          vicX = cx + 4.2;
          vicY = 6.5;
          vicLiftY = 0;
          vicRoll = 1.35;
          vicEmote = 'dazed_flat';
          crowdSplash = { x: cx + 3.5, y: 5.0, z: -19.5, intensity: clamp(1 - (t - actionEnd) * 0.6, 0, 1) };
        }
      } else if (move === 'helicopter_slam') {
        if (t < 2.35) {
          // Lift horizontally overhead and spin like a helicopter rotor!
          const spinAng = t * 14.5;
          atkX = cx;
          atkY = cy;
          atkFacing = spinAng;
          atkEmote = 'overhead_heave';
          vicX = cx + Math.cos(spinAng) * 0.9;
          vicY = cy + Math.sin(spinAng) * 0.9;
          vicLiftY = lerp(1.5, 6.8, clamp(t / 0.45, 0, 1));
          vicRoll = 1.54;
          vicFacing = spinAng + Math.PI * 0.5;
          vicEmote = 'flail_air';
        } else {
          // Pancake slam onto the ice!
          const slamP = clamp((t - 2.35) / 0.25, 0, 1);
          atkX = cx - 2.5;
          atkY = cy;
          atkFacing = 0.2;
          atkEmote = isWizardZapFinale ? 'zapped_freeze' : 'gloat_flex';
          vicX = cx + 2.6;
          vicY = cy + 0.6;
          vicLiftY = lerp(6.6, 0, slamP);
          vicRoll = 1.48;
          vicEmote = 'dazed_flat';
        }
      } else if (move === 'haymaker_uppercut') {
        if (t < 1.08) {
          // Rapid shoving match + massive windup!
          atkX = cx - 2.1;
          atkY = cy;
          atkFacing = 0;
          atkEmote = 'haymaker_windup';
          vicX = cx + 2.1;
          vicY = cy;
          vicFacing = Math.PI;
          vicEmote = 'argue';
        } else if (t < 2.75) {
          // Launched 12 ft straight into the air doing a full backflip!
          const airP = clamp((t - 1.08) / 1.67, 0, 1);
          atkX = cx - 1.6;
          atkY = cy;
          atkFacing = 0;
          atkEmote = 'gloat_flex';
          vicX = lerp(cx + 2.1, cx + 8.5, airP);
          vicY = cy;
          vicLiftY = Math.sin(airP * Math.PI) * 12.4;
          vicPitch = -airP * Math.PI * 2.0;
          vicRoll = airP > 0.88 ? 1.42 : 0;
          vicEmote = 'flail_air';
        } else {
          atkX = cx - 2.2;
          atkY = cy;
          atkFacing = 0.35;
          atkEmote = isWizardZapFinale ? 'zapped_freeze' : 'angry_slam';
          vicX = cx + 8.5;
          vicY = cy;
          vicRoll = 1.45;
          vicEmote = 'dazed_flat';
        }
      } else if (move === 'stick_bonk_behind') {
        if (t < 1.18) {
          // Sneaky tiptoe behind unsuspecting victim + huge two-handed lumberjack stick raise!
          const creepP = clamp(t / 1.18, 0, 1);
          vicX = cx + 2.2;
          vicY = cy;
          vicFacing = 0; // Looking the other way!
          vicEmote = 'unsuspecting';
          atkX = lerp(cx - 8.5, cx - 1.5, creepP);
          atkY = cy;
          atkFacing = 0;
          atkEmote = 'lumberjack_windup';
        } else if (t < 2.75) {
          // WHACK! Victim wobbles stiff as a board and topples forward ("TIMBER!!")
          const fallP = clamp((t - 1.18) / 1.35, 0, 1);
          atkX = cx - 1.8;
          atkY = cy;
          atkFacing = 0.25;
          atkEmote = 'lumberjack_chop';
          vicX = cx + 2.4 + Math.pow(fallP, 2) * 2.6;
          vicY = cy + (fallP < 0.35 ? Math.sin(t * 28) * 0.35 : 0);
          vicFacing = 0;
          vicPitch = Math.pow(fallP, 2.2) * 1.52; // Stiff forward tree-felling faceplant!
          vicEmote = 'dazed_flat';
        } else {
          atkX = cx - 2.4;
          atkY = cy;
          atkFacing = Math.PI * 0.4;
          atkEmote = isWizardZapFinale ? 'zapped_freeze' : 'sneaky_shrug';
          vicX = cx + 5.0;
          vicY = cy;
          vicFacing = 0;
          vicPitch = 1.50;
          vicEmote = 'dazed_flat';
        }
      } else if (move === 'can_opener_flip') {
        if (t < 1.12) {
          const creepP = clamp(t / 1.12, 0, 1);
          vicX = cx + 2.0;
          vicY = cy;
          vicFacing = 0;
          vicEmote = 'unsuspecting';
          atkX = lerp(cx - 7.5, cx - 1.3, creepP);
          atkY = cy;
          atkFacing = 0;
          atkEmote = 'can_opener_yank';
        } else if (t < 2.70) {
          const flipP = clamp((t - 1.12) / 1.45, 0, 1);
          atkX = cx - 2.0;
          atkY = cy;
          atkFacing = 0.15;
          atkEmote = 'sneaky_shrug';
          vicX = cx + 2.2;
          vicY = cy;
          vicLiftY = Math.sin(flipP * Math.PI) * 7.8;
          vicPitch = -flipP * Math.PI * 1.5;
          vicRoll = flipP > 0.85 ? 1.45 : 0;
          vicEmote = 'flail_air';
        } else {
          atkX = cx - 2.4;
          atkY = cy;
          atkFacing = Math.PI * 0.4;
          atkEmote = isWizardZapFinale ? 'zapped_freeze' : 'sneaky_shrug';
          vicX = cx + 2.4;
          vicY = cy;
          vicRoll = 1.46;
          vicEmote = 'dazed_flat';
        }
      } else {
        // 'backpack_drum_solo': Smaller skater leaps onto giant's shoulders and drums helmet!
        if (t < 2.55) {
          const spinAng = t * 9.5;
          vicX = cx + Math.cos(spinAng) * 1.4;
          vicY = cy + Math.sin(spinAng) * 1.4;
          vicFacing = spinAng;
          vicEmote = 'flail_air';
          atkX = vicX - Math.cos(spinAng) * 0.95;
          atkY = vicY - Math.sin(spinAng) * 0.95;
          atkLiftY = 4.35 + Math.abs(Math.sin(t * 16)) * 0.45;
          atkFacing = spinAng;
          atkEmote = 'helmet_drum';
        } else {
          atkX = cx - 2.6;
          atkY = cy;
          atkFacing = Math.PI * 0.35;
          atkEmote = isWizardZapFinale ? 'zapped_freeze' : 'gloat_flex';
          vicX = cx + 2.6;
          vicY = cy;
          vicRoll = 1.46;
          vicEmote = 'dazed_flat';
        }
      }

      // Stage EVERY player on the ice: Attacker, Victim, and Outraged Teammates rushing in during Phase 2!
      const rushIn = clamp((t - (actionEnd - 0.60)) / 1.35, 0, 1);
      let mateSlot = 0;
      clonedPlayers = state.players.map(p => {
        if (p.id === sc.attackerId) {
          const zappedNow = isWizardZapFinale;
          return {
            ...p,
            penaltyState: zappedNow ? 'lightning' : null,
            penaltyClock: zappedNow ? 600 : 0,
            x: atkX,
            y: atkY,
            vx: 0,
            vy: 0,
            facing: atkFacing,
            brawlLiftY: atkLiftY,
            hideStick: atkHideStick,
            cutsceneEmote: atkEmote,
            cutsceneTimer: t,
            aiTag: zappedNow ? '⚡ 10:00 ZAPPED!' : (isReactionPhase ? '🟥 10:00 MAJOR!' : 'MAYHEM!!')
          };
        }
        if (p.id === sc.victimId) {
          return {
            ...p,
            penaltyState: null,
            x: vicX,
            y: vicY,
            vx: 0,
            vy: 0,
            facing: vicFacing,
            brawlLiftY: vicLiftY,
            brawlPitch: vicPitch,
            brawlRoll: vicRoll,
            hideStick: vicHideStick,
            cutsceneEmote: vicEmote,
            cutsceneTimer: t,
            aiTag: '💫 RATTLED!'
          };
        }
        if (p.isGoalie || p.penaltyState === 'box') return p;

        // Active teammates from BOTH clubs watch from outside the carry lane, then sprint in waving sticks in outrage!
        const slotIdx = mateSlot++;
        const ringAngles = [-2.35, -0.85, 0.85, 2.35];
        const ringAng = ringAngles[slotIdx % ringAngles.length];
        const destX = clamp(cx + Math.cos(ringAng) * 9.2, 20, 180);
        const destY = clamp(Math.max(12, cy) + Math.sin(ringAng) * 7.2, 12, 86);
        let baseX = p.x;
        let baseY = p.y;
        if (move === 'glass_yeet') {
          // Keep bystanders clear of the skating-carry & camera corridor during Stage 1-3!
          const standOffX = slotIdx % 2 === 0 ? -24 : 24;
          baseX = clamp(cx + standOffX, 18, 182);
          baseY = 30 + (slotIdx % 3) * 12;
        }
        const curX = lerp(baseX, destX, rushIn);
        const curY = lerp(baseY, destY, rushIn);
        return {
          ...p,
          x: curX,
          y: curY,
          vx: 0,
          vy: 0,
          facing: Math.atan2((rushIn > 0.2 ? cy : atkY) - curY, (rushIn > 0.2 ? cx : atkX) - curX),
          cutsceneEmote: rushIn > 0.25 ? 'team_outrage' : null,
          cutscenePhase: slotIdx * 1.3,
          cutsceneTimer: t,
          aiTag: rushIn > 0.35 ? 'HEY!!' : p.aiTag
        };
      });

      // Stage BOTH Referees skating urgently in & signaling the 10:00 Major (or Wizard Staff Bolt at the Finale!)
      const refRush = clamp((t - (actionEnd - 1.15)) / 1.25, 0, 1);
      clonedRefs = clonedRefs.map((r, idx) => {
        if (r.type === 'wizard') {
          const raisingStaff = t >= (wizZapAt - 1.20) && idx === 0;
          return {
            ...r,
            castTimer: raisingStaff ? 1.8 : 0,
            facing: Math.atan2(atkY - r.y, atkX - r.x),
            cutsceneBanner: isWizardZapFinale
              ? '⚡ 10:00 MAJOR BOLT!'
              : (raisingStaff ? '⚡ RAISING STAFF...' : (isReactionPhase ? 'WHISTLE!!' : 'WATCHING!'))
          };
        }
        const destX = clamp(cx + (idx === 0 ? -5.6 : 5.6), 20, 180);
        const destY = clamp(Math.max(10, cy - 5.2), 8, 82);
        const rx = lerp(r.x, destX, refRush);
        const ry = lerp(r.y, destY, refRush);
        return {
          ...r,
          onIceCutscene: true,
          pointSinBin: isReactionPhase && idx === 0,
          breakScrum: !isReactionPhase || idx === 1,
          cutsceneBanner: isReactionPhase ? '🟥 10:00 MAJOR!!' : 'WHISTLE!!',
          cutsceneTimer: t,
          x: rx,
          y: ry,
          facing: Math.atan2(atkY - ry, atkX - rx)
        };
      });

      if (isWizardZapFinale) {
        const wRef = clonedRefs[0] || { x: 80, y: 5.5 };
        overrideBolt = {
          fromX: wRef.x,
          fromY: wRef.y,
          x: atkX,
          y: atkY,
          targetId: sc.attackerId,
          timer: clamp(sc.duration - t, 0, 1.3),
          maxTimer: 1.3
        };
      }

      if (!isReactionPhase) {
        if (move === 'glass_yeet') {
          // Tracking 3/4 side-profile ice camera: frames deep knee-bend & lift, glides alongside the skating carry, then frames the crowd toss!
          const sideSign = cx > 100 ? 1 : -1;
          if (t < 2.95) {
            const trackP = clamp(t / 2.95, 0, 1);
            cutsceneCamera = {
              cutKey,
              pos: {
                x: clamp(atkX + sideSign * lerp(20.5, 16.5, trackP), 18, 182),
                y: lerp(7.6, 13.5, trackP),
                z: clamp(atkY + lerp(10.5, 21.5, trackP), 32.5, 62.0)
              },
              look: {
                x: (atkX + vicX) * 0.5,
                y: clamp(3.2 + vicLiftY * 0.46, 3.0, 7.8),
                z: (atkY + vicY) * 0.5 - 1.0
              },
              lerpSpeed: 8.5
            };
          } else {
            const throwCamP = clamp((t - 2.95) / 1.60, 0, 1);
            cutsceneCamera = {
              cutKey,
              pos: {
                x: clamp(cx + sideSign * lerp(16.5, 11.5, throwCamP), 18, 182),
                y: lerp(13.5, 14.8, throwCamP),
                z: 34.5
              },
              look: {
                x: lerp(atkX, vicX, 0.55),
                y: clamp(3.8 + vicLiftY * 0.44, 3.8, 10.8),
                z: lerp(atkY, Math.max(-14.0, vicY), 0.62)
              },
              lerpSpeed: 8.0
            };
          }
        } else {
          // Shot 1: Tight dynamic action framing on the cartoon attack!
          const lookY = clamp(Math.max(3.4, vicLiftY * 0.72 + 3.0), 3.2, 15.5);
          cutsceneCamera = {
            cutKey,
            pos: {
              x: clamp(cx + lerp(-12.5, 9.5, t / 2.95), 18, 182),
              y: 8.2,
              z: clamp(cy + 21.5, 24, 95)
            },
            look: { x: (atkX + vicX) * 0.5, y: lookY, z: cy },
            lerpSpeed: 7.5
          };
        }
      } else {
        // Shot 2: Wide dramatic bench/scrum angle capturing outraged teammates, coaches & both officials!
        const reactP = clamp((t - actionEnd) / 2.8, 0, 1);
        cutsceneCamera = {
          cutKey,
          pos: {
            x: clamp(cx + lerp(13.0, -10.0, reactP), 18, 182),
            y: 11.2,
            z: clamp(Math.max(26, cy + 25.5), 26, 96)
          },
          look: { x: cx, y: 3.8, z: Math.max(8, cy - 2.0) },
          lerpSpeed: 6.5
        };
      }
    } else if (sc.kind === 'penalty_anger') {
      const refX = clamp(sc.cx + (sc.cx > 100 ? -8.2 : 8.2), 20, 180);
      const refY = clamp(sc.cy - 4.2, 12, 76);

      clonedPlayers = state.players.map(p => {
        if (p.id !== sc.offenderId) return p;
        return {
          ...p,
          penaltyState: null,
          x: sc.cx,
          y: sc.cy,
          vx: 0,
          vy: 0,
          facing: Math.atan2(refY - sc.cy, refX - sc.cx),
          cutsceneEmote: 'angry_slam',
          cutsceneTimer: t,
          aiTag: 'FURIOUS!',
          aiDetail: 'Arguing penalty call!'
        };
      });

      clonedRefs = clonedRefs.map((r, idx) => {
        const isCalling = sc.refId ? r.id === sc.refId : idx === 0;
        if (!isCalling) return r;
        return {
          ...r,
          onIceCutscene: true,
          pointSinBin: true,
          cutsceneTimer: t,
          x: refX,
          y: refY,
          facing: Math.atan2(sc.cy - refY, sc.cx - refX)
        };
      });

      const midX = (sc.cx + refX) * 0.5;
      const midZ = (sc.cy + refY) * 0.5;
      cutsceneCamera = {
        cutKey,
        pos: {
          x: clamp(midX + lerp(-9.5, 6.5, prog), 18, 182),
          y: lerp(6.6, 5.8, prog),
          z: clamp(midZ + 17.5, 18, 92)
        },
        look: { x: midX, y: 3.4, z: midZ },
        lerpSpeed: 8.5
      };
    } else if (sc.kind === 'ice_argument') {
      const shoveOsc = Math.sin(t * 9.5) * 0.45;
      const ax = sc.cx - 2.35 + shoveOsc * 0.5;
      const bx = sc.cx + 2.35 - shoveOsc * 0.5;
      const ay = sc.cy + 0.35;
      const by = sc.cy - 0.35;

      clonedPlayers = state.players.map(p => {
        if (p.id === sc.playerAId) {
          return {
            ...p,
            x: ax,
            y: ay,
            vx: 0,
            vy: 0,
            facing: Math.atan2(by - ay, bx - ax),
            cutsceneEmote: 'argue',
            cutscenePhase: 0,
            cutsceneTimer: t,
            aiTag: 'SCRUM!',
            aiDetail: 'Post-whistle exchange!'
          };
        }
        if (p.id === sc.playerBId) {
          return {
            ...p,
            x: bx,
            y: by,
            vx: 0,
            vy: 0,
            facing: Math.atan2(ay - by, ax - bx),
            cutsceneEmote: 'argue',
            cutscenePhase: Math.PI * 0.85,
            cutsceneTimer: t,
            aiTag: 'SCRUM!',
            aiDetail: 'Standing ground!'
          };
        }
        return p;
      });

      const skateIn = clamp(t / 1.35, 0, 1);
      clonedRefs = clonedRefs.map((r, idx) => {
        const destX = sc.cx + (idx === 0 ? -4.8 : 4.8);
        const destY = sc.cy - 4.4;
        const rx = lerp(clamp(sc.cx + (idx === 0 ? -16 : 16), 20, 180), destX, skateIn);
        const ry = lerp(Math.max(8, sc.cy - 16), destY, skateIn);
        return {
          ...r,
          onIceCutscene: true,
          breakScrum: true,
          cutsceneTimer: t,
          x: rx,
          y: ry,
          facing: Math.atan2(sc.cy - ry, sc.cx - rx)
        };
      });

      cutsceneCamera = {
        cutKey,
        pos: {
          x: clamp(sc.cx + lerp(-11.0, 9.0, prog), 18, 182),
          y: 6.4,
          z: clamp(sc.cy + 18.2, 20, 92)
        },
        look: { x: sc.cx, y: 3.3, z: sc.cy - 0.8 },
        lerpSpeed: 8.5
      };
    } else if (sc.kind === 'frustrated_play') {
      clonedPlayers = state.players.map(p => {
        if (p.id !== sc.playerId) return p;
        return {
          ...p,
          x: sc.cx,
          y: sc.cy,
          vx: 0,
          vy: 0,
          facing: Math.PI * 0.42,
          cutsceneEmote: 'frustrated',
          cutsceneTimer: t,
          aiTag: 'FRUSTRATED!',
          aiDetail: 'Slams stick after close miss!'
        };
      });

      cutsceneCamera = {
        cutKey,
        pos: {
          x: clamp(sc.cx + lerp(-6.5, 5.5, prog), 18, 182),
          y: lerp(6.1, 5.4, prog),
          z: clamp(sc.cy + 14.8, 18, 92)
        },
        look: { x: sc.cx, y: 3.3, z: sc.cy },
        lerpSpeed: 8.5
      };
    } else if (sc.kind === 'arena_mascot' || sc.kind === 'arena_mascot_food') {
      crowdExcitement = 0.88;
      cutsceneCamera = {
        cutKey,
        pos: {
          x: lerp(146.5, 162.5, prog),
          y: lerp(10.6, 9.2, prog),
          z: lerp(11.5, 4.8, prog)
        },
        look: { x: 155.0, y: 8.8, z: -15.5 },
        lerpSpeed: 6.5
      };
    } else if (sc.kind === 'coach_upset') {
      const side = sc.coachSide === 'right' ? 'right' : 'left';
      const benchX = side === 'left' ? 76.0 : 124.0;
      const panDir = side === 'left' ? 1 : -1;
      // Nudge referees away from the bench sightline so Coach & red (FUMING!) sign are 100% unobstructed!
      clonedRefs = clonedRefs.map((r, idx) => ({
        ...r,
        x: side === 'left' ? 132 + idx * 14 : 68 - idx * 14,
        y: 18.0
      }));
      cutsceneCamera = {
        cutKey,
        pos: {
          x: benchX + panDir * lerp(9.5, 3.2, prog),
          y: lerp(9.8, 8.9, prog),
          z: lerp(22.5, 17.5, prog)
        },
        look: { x: benchX, y: 7.8, z: -4.2 },
        lerpSpeed: 7.5
      };
    } else if (sc.kind === 'vip_suite_cam') {
      crowdExcitement = 0.72;
      // Organic broadcast find: camera pans across the upper crowd and zooms in once the cameraman spots them!
      const easeFind = 1 - Math.pow(1 - clamp(prog * 1.15, 0, 1), 2.2);
      cutsceneCamera = {
        cutKey,
        pos: {
          x: lerp(83.0, 102.0, easeFind),
          y: lerp(18.0, 19.6, easeFind),
          z: lerp(3.5, -13.6, easeFind)
        },
        look: {
          x: lerp(87.5, 100.0, easeFind),
          y: lerp(17.8, 19.4, easeFind),
          z: -36.0
        },
        lerpSpeed: 6.4
      };
    } else if (sc.kind === 'fan_reaction') {
      crowdExcitement = sc.mood === 'away_goal' ? 0.55 : 0.92;
      clonedRefs = clonedRefs.map(r => (r.x < 68 ? { ...r, x: 72 } : r));
      cutsceneCamera = {
        cutKey,
        pos: {
          x: lerp(39.0, 51.0, prog),
          y: lerp(10.3, 9.1, prog),
          z: lerp(9.8, 3.8, prog)
        },
        look: { x: 45.2, y: 8.0, z: -15.4 },
        lerpSpeed: 6.5
      };
    } else if (sc.kind === 'postgame_locker') {
      const isDefeatHalf = t >= sc.duration * 0.5;
      const activeSide = isDefeatHalf ? sc.loseSide : sc.winSide;
      const subProg = isDefeatHalf
        ? clamp((t - sc.duration * 0.5) / (sc.duration * 0.5), 0, 1)
        : clamp(t / (sc.duration * 0.5), 0, 1);

      const victorySpots = [
        [93.2, 48.2],
        [97.4, 51.6],
        [102.6, 51.6],
        [106.8, 48.2]
      ];
      const defeatSpots = [
        [90.2, 48.5],
        [94.2, 51.2],
        [105.8, 51.2],
        [109.8, 48.5]
      ];
      let slotIdx = 0;
      clonedPlayers = state.players.map(p => {
        if (p.team !== activeSide) {
          return { ...p, penaltyState: null, vx: 0, vy: 0 };
        }
        const idx = slotIdx++;
        const spot = (isDefeatHalf ? defeatSpots : victorySpots)[idx % 4];
        const faceTargetZ = isDefeatHalf ? 56.5 : 58.0;
        return {
          ...p,
          penaltyState: null,
          penaltyClock: 0,
          x: spot[0],
          y: spot[1],
          vx: 0,
          vy: 0,
          facing: Math.atan2(faceTargetZ - spot[1], 100 - spot[0]),
          lockerPose: isDefeatHalf ? 'postgame_defeat' : 'postgame_victory',
          lockerIdx: idx,
          lockerTimer: t,
          aiTag: isDefeatHalf ? 'DEJECTED' : 'VICTORY!'
        };
      });

      cutsceneCamera = {
        cutKey,
        pos: {
          x: isDefeatHalf ? lerp(104.5, 95.5, subProg) : lerp(94.5, 105.5, subProg),
          y: isDefeatHalf ? lerp(7.8, 7.1, subProg) : lerp(7.6, 6.8, subProg),
          z: isDefeatHalf ? lerp(65.2, 62.5, subProg) : lerp(63.5, 59.5, subProg)
        },
        look: {
          x: 100,
          y: isDefeatHalf ? 4.8 : 4.6,
          z: isDefeatHalf ? 43.5 : 44.0
        },
        lerpSpeed: 6.5
      };
    }

    let stretcherCutscene = null;
    if (sc.kind === 'stretcher_healing') {
      crowdExcitement = 0.68;
      // 3-Act Choreography:
      //  Act 1 (0.00..0.24): Healers rush from tunnel gate to scattered pieces at (cx, cy)
      //  Act 2 (0.24..0.56): Healers lower stretcher, all 7 scattered components arc neatly onto stretcher bed
      //  Act 3 (0.56..1.00): Healers lift & carry loaded stretcher briskly toward gate bound for House of Healing!
      let stX = sc.cx;
      let stY = sc.cy;
      let stFacing = Math.atan2(sc.gateY - sc.cy, sc.gateX - sc.cx);
      let bedHeight = 2.45;
      let isWalking = false;

      if (prog < 0.24) {
        const f = clamp(prog / 0.24, 0, 1);
        const ease = 1 - Math.pow(1 - f, 2);
        stX = lerp(sc.gateX, sc.cx, ease);
        stY = lerp(sc.gateY, sc.cy, ease);
        stFacing = Math.atan2(sc.cy - sc.gateY, sc.cx - sc.gateX);
        isWalking = f < 0.96;
      } else if (prog < 0.56) {
        const f = clamp((prog - 0.24) / 0.32, 0, 1);
        stX = sc.cx;
        stY = sc.cy;
        // Smooth dip down to 1.48 ft while gathering components, then lift to 2.52 ft!
        bedHeight = f < 0.65 ? lerp(2.45, 1.48, Math.sin((f / 0.65) * Math.PI * 0.5)) : lerp(1.48, 2.52, (f - 0.65) / 0.35);
        stFacing = Math.atan2(sc.gateY - sc.cy, sc.gateX - sc.cx);
        isWalking = false;
      } else {
        const f = clamp((prog - 0.56) / 0.44, 0, 1);
        const ease = f * f * (3 - 2 * f);
        stX = lerp(sc.cx, sc.gateX, ease);
        stY = lerp(sc.cy, sc.gateY, ease);
        bedHeight = 2.52;
        stFacing = Math.atan2(sc.gateY - sc.cy, sc.gateX - sc.cx);
        isWalking = true;
      }

      const cosF = Math.cos(stFacing);
      const sinF = Math.sin(stFacing);
      // Local resting slots on top of the 6.2 x 2.5 stretcher bed (+fwd toward front pillow, +lat across bed)
      const bedSlots = {
        head:  { fwd: 2.18,  lat: 0.0,   zOff: 0.66, rx: -0.25, rz: 0.0 },
        torso: { fwd: 0.35,  lat: 0.0,   zOff: 0.62, rx: Math.PI * 0.5, rz: 0.0 },
        armL:  { fwd: 0.30,  lat: -0.86, zOff: 0.46, rx: Math.PI * 0.5, rz: 0.15 },
        armR:  { fwd: 0.30,  lat: 0.86,  zOff: 0.46, rx: Math.PI * 0.5, rz: -0.15 },
        legL:  { fwd: -1.55, lat: -0.46, zOff: 0.48, rx: Math.PI * 0.5, rz: 0.05 },
        legR:  { fwd: -1.55, lat: 0.46,  zOff: 0.48, rx: Math.PI * 0.5, rz: -0.05 },
        stick: { fwd: -0.20, lat: 1.12,  zOff: 0.36, rx: 0.0, rz: Math.PI * 0.5 }
      };

      const loadFrac = clamp((prog - 0.22) / 0.30, 0, 1);
      const smoothLoad = loadFrac * loadFrac * (3 - 2 * loadFrac);
      const liftArc = Math.sin(smoothLoad * Math.PI) * 1.65;

      const animatedPieces = sc.initialPieces.map(ip => {
        const slot = bedSlots[ip.part] || bedSlots.torso;
        const targetX = stX + cosF * slot.fwd - sinF * slot.lat;
        const targetY = stY + sinF * slot.fwd + cosF * slot.lat;
        const targetZ = (bedHeight / 1.12) + slot.zOff;
        return {
          part: ip.part,
          x: lerp(ip.x, targetX, smoothLoad),
          y: lerp(ip.y, targetY, smoothLoad),
          z: lerp(ip.z || 0.5, targetZ, smoothLoad) + liftArc,
          rx: lerp(ip.rx || 0, slot.rx, smoothLoad),
          ry: lerp(ip.ry || 0, stFacing, smoothLoad),
          rz: lerp(ip.rz || 0, slot.rz, smoothLoad),
          sx: ip.sx || 1,
          sy: ip.sy || 1,
          sz: ip.sz || 1
        };
      });

      // Keep bystanders respectfully cleared back 11+ ft from the stretcher path
      clonedPlayers = clonedPlayers.map(p => {
        if (p.id === sc.victimId) {
          return {
            ...p,
            x: stX,
            y: stY,
            vx: 0,
            vy: 0,
            onStretcher: smoothLoad > 0.5,
            shatteredState: 'on_ice',
            shatterPieces: animatedPieces
          };
        }
        const d = Math.hypot(p.x - stX, p.y - stY);
        if (!p.isGoalie && d < 11.5 && d > 0.01) {
          const push = (11.5 - d);
          return {
            ...p,
            x: clamp(p.x + ((p.x - stX) / d) * push, 16, 184),
            y: clamp(p.y + ((p.y - stY) / d) * push, 12, 88),
            vx: 0,
            vy: 0,
            facing: Math.atan2(stY - p.y, stX - p.x)
          };
        }
        return {
          ...p,
          vx: 0,
          vy: 0,
          facing: p.isGoalie ? p.facing : Math.atan2(stY - p.y, stX - p.x)
        };
      });

      stretcherCutscene = {
        active: true,
        x: stX,
        y: stY,
        facing: stFacing,
        bedHeight,
        isWalking,
        walkPhase: t * 11.5,
        healerRobeHex: sc.destination.healerRobeHex || 0x3b82f6,
        healerTrimHex: sc.destination.healerTrimHex || 0xe2e8f0,
        auraHex: sc.destination.auraHex || 0x34d399
      };

      const camOffX = stX < 100 ? 15.5 : -15.5;
      cutsceneCamera = {
        cutKey,
        pos: {
          x: clamp(stX + camOffX, 16, 184),
          y: lerp(12.2, 10.4, prog),
          z: clamp(stY + 23.5, 28, 96)
        },
        look: {
          x: stX,
          y: 2.6,
          z: stY
        },
        lerpSpeed: 5.8
      };
    }

    const isMascotCut = sc.kind === 'arena_mascot' || sc.kind === 'arena_mascot_food';
    const isCoachCut = sc.kind === 'coach_upset';
    const isFanCut = sc.kind === 'fan_reaction';
    const isLockerCut = sc.kind === 'postgame_locker';
    const isDefeatHalf = isLockerCut && t >= sc.duration * 0.5;

    return {
      ...state,
      isCutscene: true,
      stretcherCutscene,
      isMascotSpotlight: isMascotCut,
      isVipSuiteSpotlight: sc.kind === 'vip_suite_cam',
      isFanSignSpotlight: isFanCut,
      fanReactionMood: isFanCut ? sc.mood : null,
      isLockerRoomShot: isLockerCut,
      lockerRoomTeamSide: isLockerCut ? (isDefeatHalf ? sc.loseSide : sc.winSide) : null,
      lockerRoomMood: isLockerCut ? (isDefeatHalf ? 'defeat' : 'victory') : null,
      coachCutsceneSide: isCoachCut ? sc.coachSide : null,
      coachCutsceneStyle: isCoachCut ? sc.tantrumStyle : null,
      mascotRoutine: isMascotCut ? (sc.routine || 'tshirt_cannon') : null,
      mascotRoutineProgress: isMascotCut ? prog : 0,
      showOverlay: false,
      crowdExcitement,
      crowdSplash,
      lightningBolt: overrideBolt,
      players: clonedPlayers,
      referees: clonedRefs,
      referee: clonedRefs[0] || state.referee,
      cutsceneCamera
    };
  }
}
