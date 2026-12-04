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

const SPEAKER_META = {
  pbp:   { name: 'Halbarad', badge: 'PLAY-BY-PLAY', color: '#38bdf8' },
  color: { name: 'Bilbo',    badge: 'COLOR & LORE', color: '#fbbf24' }
};

// Iconic Middle-earth scouting & lore notes for Level-2 booth conversations
const CHARACTER_SPOTLIGHTS = {
  legolas: [
    'Watch Legolas drift into that weak-side circle with his left-handed release, Halbarad.',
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
  ]
};

const pick = arr => arr[Math.floor(Math.random() * arr.length)];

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

    // Neural TTS status: null = unknown, true = verified, false = fallback to speechSynthesis
    this.neuralAvailable = null;
    this.bufferCache = new Map();
    this.inflightFetches = new Map();

    this.currentSpeech = null;     // { priority, isBanter, cancelFn }
    this.queue = [];               // Queued turns: { speaker, text, priority, isBanter, delayAfter }
    this.pendingTimers = new Set();

    // Pacing & anti-spam cooldowns (real-time seconds)
    this.timeSinceAnySpeech = 99;
    this.pbpFlowCooldown = 0;
    this.pbpExciteCooldown = 0;
    this.banterCooldown = 8.0;
    this.breakawayCallCooldown = 0;
    this.behindNetCallCooldown = 0;

    // Per-game memory so announcers never repeat the same storyline twice in a match
    this.usedTopics = new Set();
    this.lastMatchId = null;

    this._probeNeuralTTS();
    this._installAudioUnlock();
  }

  _installAudioUnlock() {
    if (typeof window === 'undefined') return;
    const unlock = () => {
      if (this.mode === 'voice') this._ensureVoiceContext();
    };
    ['pointerdown', 'keydown', 'touchstart'].forEach(ev => {
      window.addEventListener(ev, unlock, { passive: true });
    });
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
    try {
      const resp = await fetch(`${this.ttsEndpoint}/status`, { cache: 'no-store' });
      if (resp.ok) {
        const data = await resp.json();
        this.neuralAvailable = Boolean(data && data.available !== false);
      } else {
        this.neuralAvailable = false;
      }
    } catch (_) {
      this.neuralAvailable = false;
    }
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
    this._stopCurrentAudioOnly();
    if (clearSubtitle && this.onSubtitle) {
      this.onSubtitle(null);
    }
  }

  _stopCurrentAudioOnly() {
    if (this.currentSpeech && this.currentSpeech.cancelFn) {
      const fn = this.currentSpeech.cancelFn;
      this.currentSpeech = null;
      try { fn(); } catch (_) {}
    }
    if (this.activeSource) {
      try { this.activeSource.stop(); } catch (_) {}
      this.activeSource = null;
    }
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
    const key = `${speaker}|${text}`;
    if (this.bufferCache.has(key)) return this.bufferCache.get(key);
    if (this.inflightFetches.has(key)) return this.inflightFetches.get(key);

    const ctx = this._ensureVoiceContext();
    if (!ctx || this.neuralAvailable === false) return null;

    const promise = (async () => {
      try {
        const resp = await fetch(this.ttsEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ speaker, text })
        });
        if (!resp.ok) {
          if (resp.status === 404 || resp.status === 405) this.neuralAvailable = false;
          return null;
        }
        this.neuralAvailable = true;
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

  _prefetchNextInQueue() {
    if (this.mode !== 'voice' || this.neuralAvailable === false || this.queue.length === 0) return;
    const next = this.queue[0];
    if (next && next.text) {
      this._fetchNeuralAudioBuffer(next.speaker, next.text);
    }
  }

  _speakTurn(turn) {
    if (this.mode === 'off' || !turn || !turn.text) {
      this._advanceQueue();
      return;
    }

    const meta = SPEAKER_META[turn.speaker] || SPEAKER_META.pbp;
    this.timeSinceAnySpeech = 0;
    if (this.onSubtitle) {
      this.onSubtitle({
        speaker: turn.speaker,
        name: meta.name,
        badge: meta.badge,
        color: meta.color,
        text: turn.text
      });
    }

    // Captions-only mode: display subtitle for natural reading duration, then advance
    if (this.mode === 'captions') {
      const readMs = Math.min(5200, Math.max(1800, turn.text.length * 48));
      let cancelled = false;
      this.currentSpeech = {
        priority: turn.priority,
        isBanter: Boolean(turn.isBanter),
        cancelFn: () => { cancelled = true; }
      };
      this._scheduleTimeout(() => {
        if (cancelled) return;
        this.currentSpeech = null;
        this._advanceQueue(turn.delayAfter || 220);
      }, readMs);
      return;
    }

    // Voice mode: Neural TTS first, fallback to browser Web Speech API
    let cancelled = false;
    this.currentSpeech = {
      priority: turn.priority,
      isBanter: Boolean(turn.isBanter),
      cancelFn: () => {
        cancelled = true;
        if (this.activeSource) {
          try { this.activeSource.stop(); } catch (_) {}
          this.activeSource = null;
        }
        if (typeof window !== 'undefined' && window.speechSynthesis) {
          try { window.speechSynthesis.cancel(); } catch (_) {}
        }
      }
    };

    // Kick off pre-fetching of the follow-up turn immediately!
    this._prefetchNextInQueue();

    (async () => {
      const audioBuf = await this._fetchNeuralAudioBuffer(turn.speaker, turn.text);
      if (cancelled) return;

      if (audioBuf && this.audioCtx) {
        if (this.audioCtx.state === 'suspended') {
          await this.audioCtx.resume().catch(() => {});
        }
        if (cancelled) return;

        if (this.sfx && this.sfx.setCommentaryDucking) {
          this.sfx.setCommentaryDucking(true);
        }
        // Re-trigger prefetch in case queue populated while awaiting
        this._prefetchNextInQueue();

        const src = this.audioCtx.createBufferSource();
        src.buffer = audioBuf;
        src.connect(this._voiceInput || this.audioCtx.destination);
        this.activeSource = src;
        src.onended = () => {
          if (this.activeSource === src) this.activeSource = null;
          if (cancelled) return;
          this.currentSpeech = null;
          if (this.sfx && this.sfx.setCommentaryDucking && this.queue.length === 0) {
            this.sfx.setCommentaryDucking(false);
          }
          this._advanceQueue(turn.delayAfter ?? 240);
        };
        src.start(0);
        return;
      }

      // Fallback: Browser Web Speech API with two distinct voice profiles
      if (typeof window !== 'undefined' && window.speechSynthesis && typeof SpeechSynthesisUtterance !== 'undefined') {
        const utter = new SpeechSynthesisUtterance(turn.text);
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
          if (cancelled) return;
          this.currentSpeech = null;
          if (this.sfx && this.sfx.setCommentaryDucking && this.queue.length === 0) {
            this.sfx.setCommentaryDucking(false);
          }
          this._advanceQueue(turn.delayAfter ?? 240);
        };
        utter.onerror = () => {
          if (cancelled) return;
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
        if (cancelled) return;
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
      this._scheduleTimeout(() => this._speakTurn(next), delayMs);
    }
  }

  /**
   * Enqueues one or more turns `[ { speaker, text, priority, isBanter, delayAfter } ]`
   * with live hockey broadcast interrupt rules!
   */
  enqueueExchange(turns, priority = 1, isBanter = false) {
    if (this.mode === 'off' || !Array.isArray(turns) || turns.length === 0) return;

    const busy = Boolean(this.currentSpeech);
    const curPrio = this.currentSpeech ? this.currentSpeech.priority : 0;
    const curBanter = this.currentSpeech ? this.currentSpeech.isBanter : false;

    // Hard interrupt if:
    //  - Priority >= 3 (Goal / Overtime Winner / Final Horn), OR
    //  - Priority >= 2 (Big Save / Breakaway / Huge Hit) interrupting casual Level-2 banter!
    if (busy && (priority >= 3 || (priority >= 2 && curBanter && curPrio < 2))) {
      const wasBanter = curBanter;
      this._stopCurrentAudioOnly();
      this.queue = this.queue.filter(q => q.priority >= priority);
      if (wasBanter && priority === 2 && turns[0].speaker === 'pbp' && !/^hold|^wait|^look out/i.test(turns[0].text)) {
        turns[0] = { ...turns[0], text: `${pick(['Hold that thought—', 'Wait a second—', 'Look out in front—'])} ${turns[0].text}` };
      }
      for (const t of turns) {
        this.queue.push({ ...t, priority, isBanter });
      }
      this._advanceQueue(40);
      return;
    }

    // If booth is already talking at equal/higher priority:
    if (busy) {
      if (priority <= 1 || isBanter) return; // Drop low-priority filler rather than talking 5 seconds behind the play!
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
  // High-Level Game Lifecycle & Play-by-Play Hooks
  // ==========================================================================

  resetForNewMatch(state) {
    this.stopAll(true);
    this.usedTopics.clear();
    this.lastMatchId = state.gameId || `${state.matchup.left}_vs_${state.matchup.right}`;
    this.pbpFlowCooldown = 2.0;
    this.pbpExciteCooldown = 1.0;
    this.banterCooldown = 7.5;
    this.timeSinceAnySpeech = 99;

    const away = state.teamNames.left;
    const home = state.teamNames.right;
    const ctx = (state.gameMeta && state.gameMeta.commentaryContext) || {};
    const aRec = ctx.teamRecords && ctx.teamRecords[state.matchup.left];
    const hRec = ctx.teamRecords && ctx.teamRecords[state.matchup.right];

    let introPbp = `Welcome inside the arena! ${away} visiting ${home}, and we are set for the opening puck drop!`;
    if (state.gameMeta && state.gameMeta.isPlayoff && state.gameMeta.seriesBanner) {
      introPbp = `Playoff hockey in Middle-earth! ${away} at ${home} — ${state.gameMeta.seriesBanner}!`;
    }

    let introColor = `Great to be with you, Halbarad. Plenty of speed and skill on the ice tonight — let's see who sets the tone early.`;
    if (aRec && hRec && (aRec.gp > 0 || hRec.gp > 0)) {
      introColor = `Great matchup tonight, Halbarad. ${away} comes in at ${aRec.record} while ${home} sits at ${hRec.record} on home ice.`;
    } else if (state.teamCoaches && state.teamCoaches.left && state.teamCoaches.right) {
      introColor = `Coach ${state.teamCoaches.left} against Coach ${state.teamCoaches.right} behind the benches tonight, Halbarad. Should be a beauty.`;
    }

    this.enqueueExchange(
      [
        { speaker: 'pbp', text: introPbp, delayAfter: 260 },
        { speaker: 'color', text: introColor, delayAfter: 300 }
      ],
      2,
      false
    );
  }

  onGoal(state, ev, scoringSide) {
    if (this.mode === 'off' || !ev || !ev.scorer) return;
    this._stopCurrentAudioOnly();
    this.queue.length = 0;

    const teamName = state.teamNames[scoringSide];
    const scorerName = ev.scorer.name;
    const awayS = state.score.left;
    const homeS = state.score.right;
    const leadTeam = awayS > homeS ? state.teamNames.left : (homeS > awayS ? state.teamNames.right : null);
    const scorePhrase = awayS === homeS
      ? `we are tied ${awayS} to ${homeS}!`
      : `${leadTeam} leads ${Math.max(awayS, homeS)} to ${Math.min(awayS, homeS)}!`;

    const scorerObj = state.players.find(p => p.id === ev.scorer.id || p.name === scorerName);
    const playerGoalsTonight = scorerObj && scorerObj.gameStats ? scorerObj.gameStats.goals : 1;
    const style = (scorerObj && scorerObj.style) || 'balanced';

    let pbpLine;
    if (state.isOvertime || ev.isOTWinner) {
      pbpLine = `SCORES! ${scorerName} ends it in sudden-death overtime! ${teamName} wins it ${awayS} to ${homeS}!`;
    } else if (playerGoalsTonight === 3) {
      pbpLine = `SCORES! HAT TRICK FOR ${scorerName}! Three goals tonight, and ${scorePhrase}`;
    } else if (playerGoalsTonight > 3) {
      pbpLine = `HE SCORES AGAIN! Goal number ${playerGoalsTonight} tonight for ${scorerName}! ${scorePhrase}`;
    } else {
      const callExclaim = pick([
        `SCORES! ${scorerName} buries it for ${teamName}!`,
        `HE SCORES! ${scorerName} lights the lamp!`,
        `GOAL! ${scorerName} finds the back of the net!`
      ]);
      pbpLine = `${callExclaim} ${scorePhrase[0].toUpperCase() + scorePhrase.slice(1)}`;
    }

    let colorLine;
    if (state.isOvertime || ev.isOTWinner) {
      colorLine = `One shot, sudden death, and ${scorerName} made no mistake! What a finish in Middle-earth!`;
    } else if (playerGoalsTonight === 2) {
      colorLine = `That is two goals tonight for ${scorerName}, Halbarad — officially on hat-trick watch now!`;
    } else if (playerGoalsTonight >= 3) {
      colorLine = `Throw the helmets onto the ice! Defense simply has no answer for ${scorerName} tonight.`;
    } else if (ev.assists && ev.assists.length > 0) {
      const primary = ev.assists[0].name;
      colorLine = pick([
        `Beautiful vision by ${primary} to set that up — ${scorerName} didn't miss from there.`,
        `Give ${primary} huge credit on the pass! Opened up the goalie and gave ${scorerName} half the net.`,
        `Textbook three-on-three puck movement. ${primary} threads the seam and ${scorerName} finishes it off.`
      ]);
    } else if (style === 'sniper') {
      colorLine = `Pure sniper's finish by ${scorerName} — picked his spot right inside the iron before the goalie could set.`;
    } else if (style === 'grinder') {
      colorLine = `Hard-working goal right on the doorstep! ${scorerName} paid the price in front and cashed in.`;
    } else {
      colorLine = `Unassisted effort by ${scorerName} — created his own lane and beat the goaltender clean.`;
    }

    // Let the arena goal horn blast for ~0.48s first so Halbarad rides right over the crowd roar!
    this._scheduleTimeout(() => {
      this.enqueueExchange(
        [
          { speaker: 'pbp', text: pbpLine, delayAfter: 260 },
          { speaker: 'color', text: colorLine, delayAfter: 320 }
        ],
        3,
        false
      );
      this.banterCooldown = Math.max(this.banterCooldown, 12.0);
    }, 480);
  }

  onPeriodEnd(state, endedPeriodNum, regPeriods = 3) {
    if (this.mode === 'off') return;
    const away = state.teamNames.left;
    const home = state.teamNames.right;
    const aG = state.score.left;
    const hG = state.score.right;
    const aSog = state.stats.sog.left;
    const hSog = state.stats.sog.right;

    const pName = endedPeriodNum === 1 ? 'first period' : (endedPeriodNum === 2 ? 'second period' : 'regulation');
    const scoreDesc = aG === hG
      ? `deadlocked at ${aG} apiece`
      : (aG > hG ? `${away} out in front ${aG} to ${hG}` : `${home} leading ${hG} to ${aG}`);

    const pbpLine = `There goes the horn to end the ${pName}, with ${scoreDesc}.`;
    let colorLine = `Shots on goal sit at ${aSog} for ${away} and ${hSog} for ${home}.`;
    if (endedPeriodNum >= regPeriods && aG === hG) {
      colorLine = `Next goal wins it, Halbarad! Sudden-death three-on-three overtime coming right up.`;
    } else if (Math.abs(aSog - hSog) >= 6) {
      const tiltTeam = aSog > hSog ? away : home;
      colorLine = `${tiltTeam} has tilted the ice ${Math.max(aSog, hSog)} to ${Math.min(aSog, hSog)} in shots — big period ahead.`;
    }

    this.enqueueExchange(
      [
        { speaker: 'pbp', text: pbpLine, delayAfter: 250 },
        { speaker: 'color', text: colorLine, delayAfter: 300 }
      ],
      2,
      false
    );
    this.banterCooldown = 11.0;
  }

  onGameFinal(state, result) {
    if (this.mode === 'off' || !result) return;
    // If overtime winner already triggered a celebration call, don't talk over it immediately
    if (state.isOvertime) return;

    const away = result.teams.away;
    const home = result.teams.home;
    const winTeam = away.goals > home.goals ? away : home;
    const loseTeam = away.goals > home.goals ? home : away;
    const star1 = result.threeStars && result.threeStars[0];

    const pbpLine = `And there is the final horn! ${winTeam.name} takes it ${winTeam.goals} to ${loseTeam.goals} over ${loseTeam.name}!`;
    const colorLine = star1
      ? `First star of the night goes to ${star1.name} — outstanding performance from start to finish.`
      : `Hard-fought contest right down to the wire, Halbarad.`;

    this.enqueueExchange(
      [
        { speaker: 'pbp', text: pbpLine, delayAfter: 260 },
        { speaker: 'color', text: colorLine, delayAfter: 300 }
      ],
      3,
      false
    );
  }

  /**
   * Filters raw emergent Play-by-Play text lines from `physics.js` / `ai.js` so ONLY
   * genuinely exciting moments are spoken aloud (never overwhelming!).
   */
  onLogEvent(state, text, side, isHighlight) {
    if (this.mode === 'off' || !text || state.phase === 'final') return;

    // Goals & Period Ends are handled by dedicated structured hooks
    if (/^GOAL!|^OVERTIME WINNER!|^End of /i.test(text)) return;

    // 1. Metallic Post / Crossbar Ping!
    if (/PING!|post|crossbar|iron/i.test(text) && this.pbpExciteCooldown <= 0) {
      this.pbpExciteCooldown = 3.5;
      const shooter = (text.match(/^([A-Za-zÀ-ÿ' -]+?) /) || [])[1] || '';
      this.enqueueExchange(
        [{ speaker: 'pbp', text: shooter ? `Off the iron! ${shooter} rings it off the post!` : `Ping! Right off the goalpost!` }],
        2,
        false
      );
      return;
    }

    // 2. Desperation Saves / Robbery!
    if (/ROBBERY|windmill|two-pad stack|sprawling|diving save|highway robbery/i.test(text) && this.pbpExciteCooldown <= 0) {
      this.pbpExciteCooldown = 3.8;
      const goalieMatch = text.match(/([A-Za-zÀ-ÿ' .-]+?) (?:flashes|throws|dives|rob|makes|sprawls|stacks)/i);
      const gName = goalieMatch ? goalieMatch[1].trim() : 'the goaltender';
      const turns = [{ speaker: 'pbp', text: pick([`WHAT A SAVE BY ${gName}!`, `LARCENY IN THE CREASE BY ${gName}!`, `UNBELIEVABLE STOP BY ${gName}!`]), delayAfter: 220 }];
      if (Math.random() < 0.55) {
        turns.push({ speaker: 'color', text: pick([`That had goal written all over it, Halbarad!`, `Pure desperation reflexes to keep that puck out!`]) });
      }
      this.enqueueExchange(turns, 2, false);
      return;
    }

    // 3. Heavy Body Checks / Knockdowns!
    if (/CRUSHES|FLATTENS|DECKS|levels|blasts .+ into the boards|sends .+ flying/i.test(text) && this.pbpExciteCooldown <= 0) {
      this.pbpExciteCooldown = 4.2;
      const hitter = (text.split(/ CRUSHES| FLATTENS| DECKS| levels| blasts| sends/i)[0] || '').replace(/^BOOM!\s*/i, '').trim();
      this.enqueueExchange(
        [{ speaker: 'pbp', text: hitter ? `OH! Big hit along the boards by ${hitter}!` : `Heavy body check shakes the glass!` }],
        2,
        false
      );
      return;
    }

    // 4. Booming Slapshots, Wraparounds & Corner-Picking Snipes (paced gently!)
    if (this.pbpFlowCooldown <= 0 && !this.currentSpeech) {
      if (/wraparound/i.test(text)) {
        const who = text.split(' curls')[0].trim();
        this.pbpFlowCooldown = 5.0;
        this.enqueueExchange([{ speaker: 'pbp', text: `${who} tries the wraparound at the far post!` }], 2, false);
      } else if (/BOOM! (.+?) winds up/i.test(text)) {
        const m = text.match(/BOOM! (.+?) winds up/i);
        this.pbpFlowCooldown = 5.5;
        this.enqueueExchange([{ speaker: 'pbp', text: `${m[1]} winds up and hammers a slapshot!` }], 1, false);
      } else if (/corner-picking wrist shot/i.test(text) && Math.random() < 0.55) {
        const who = text.split(' fires')[0].trim();
        this.pbpFlowCooldown = 5.8;
        this.enqueueExchange([{ speaker: 'pbp', text: `${who} steps into the circle and snaps one toward the corner!` }], 1, false);
      } else if (/centering pass from behind the net to (.+?)!/i.test(text) && this.behindNetCallCooldown <= 0) {
        const passer = text.split(' threads')[0].trim();
        this.pbpFlowCooldown = 5.8;
        this.behindNetCallCooldown = 14.0;
        this.enqueueExchange([{ speaker: 'pbp', text: `${passer} feeds it out front from behind the net!` }], 1, false);
      } else if (isHighlight && /snags|pad save|blocker/i.test(text) && Math.random() < 0.45) {
        this.pbpFlowCooldown = 5.5;
        this.enqueueExchange([{ speaker: 'pbp', text: `Sharp save in tight to turn that aside.` }], 1, false);
      }
    }
  }

  // ==========================================================================
  // Continuous Live Tick: Breakaways + Level-2 Storyline & Lore Conversations
  // ==========================================================================

  tick(state, dt) {
    if (this.mode === 'off' || state.paused || state.phase === 'final') return;

    this.timeSinceAnySpeech += dt;
    if (this.pbpFlowCooldown > 0) this.pbpFlowCooldown = Math.max(0, this.pbpFlowCooldown - dt);
    if (this.pbpExciteCooldown > 0) this.pbpExciteCooldown = Math.max(0, this.pbpExciteCooldown - dt);
    if (this.banterCooldown > 0) this.banterCooldown = Math.max(0, this.banterCooldown - dt);
    if (this.breakawayCallCooldown > 0) this.breakawayCallCooldown = Math.max(0, this.breakawayCallCooldown - dt);
    if (this.behindNetCallCooldown > 0) this.behindNetCallCooldown = Math.max(0, this.behindNetCallCooldown - dt);

    const owner = state.puck && state.puck.owner;

    // Live Breakaway Alert! (Interrupts casual banter immediately!)
    if (state.phase === 'play' && owner && !owner.isGoalie && owner.aiTag === 'BREAKAWAY!' && this.breakawayCallCooldown <= 0) {
      this.breakawayCallCooldown = 9.0;
      this.pbpExciteCooldown = 3.2;
      this.enqueueExchange(
        [{ speaker: 'pbp', text: `${owner.name} breaks in all alone on goal!` }],
        2,
        false
      );
      return;
    }

    // Trigger Level-2 Two-Announcer Conversation during natural lulls:
    //  - Whistle / Faceoff / Calm neutral-zone possession (> 5.5s of quiet, puck not in immediate scoring danger)
    if (!this.currentSpeech && this.queue.length === 0 && this.banterCooldown <= 0 && this.timeSinceAnySpeech >= 5.2) {
      const isStoppage = state.phase === 'whistle' || state.phase === 'faceoff';
      const puckSafeInNeutral = state.phase === 'play' && state.puck && Math.abs(state.puck.x - 100) < 42 && !state.puck.isShot;
      if (isStoppage || puckSafeInNeutral) {
        const topic = this._pickNextConversationTopic(state);
        if (topic) {
          this.usedTopics.add(topic.id);
          this.banterCooldown = 18.0 + Math.random() * 6.0;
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

    // 1. Individual Player Season Storylines from MEHL `roster.csv`!
    if (ctx.playerSeasonStats) {
      for (const p of skaters) {
        const st = ctx.playerSeasonStats[p.player_id];
        if (!st || st.gp <= 0) continue;
        const tid = `season_form_${p.player_id}`;
        if (this.usedTopics.has(tid)) continue;

        if (st.goals >= 4) {
          candidates.push({
            id: tid,
            weight: 10,
            turns: [
              { speaker: 'pbp', text: `${p.name} entered tonight with ${st.goals} goals and ${st.points} points already this season, Bilbo.`, delayAfter: 250 },
              { speaker: 'color', text: `Playing with total confidence right now — every time ${p.name} touches the puck in the offensive zone, defenders back right off.` }
            ]
          });
        } else if (st.gp >= 2 && st.goals === 0 && st.shots >= 8) {
          candidates.push({
            id: tid,
            weight: 9,
            turns: [
              { speaker: 'pbp', text: `Hard to believe ${p.name} came into tonight still looking for goal number one despite ${st.shots} shots on net.`, delayAfter: 250 },
              { speaker: 'color', text: `Getting the chances is what matters, Halbarad. With that kind of volume, the floodgates are bound to open.` }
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

    // 2. League-Wide Scoring Race & Out-of-Town Headlines (`pointLeaders`, `recentHeadlines`)
    if (!this.usedTopics.has('league_leaders') && Array.isArray(ctx.pointLeaders) && ctx.pointLeaders.length > 0) {
      const top = ctx.pointLeaders[0];
      candidates.push({
        id: 'league_leaders',
        weight: 8,
        turns: [
          { speaker: 'pbp', text: `Checking around the league leaderboard — ${top.name} paces the M. E. H. L. right now with ${top.points} points and ${top.goals} goals.`, delayAfter: 260 },
          { speaker: 'color', text: `The scoring pace across Middle-earth this season has been sensational, Halbarad. Every point in the standings already feels huge.` }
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
    const leftShooters = skaters.filter(p => p.hand === 'L');
    if (leftShooters.length > 0 && !this.usedTopics.has('handedness_read')) {
      const lp = pick(leftShooters);
      candidates.push({
        id: 'handedness_read',
        weight: 7,
        turns: [
          { speaker: 'pbp', text: `Watch how ${lp.name} sets up on that left-handed stick when working the flank, Bilbo.`, delayAfter: 250 },
          { speaker: 'color', text: `Having that blade turned toward the middle of the rink opens up one-timer angles the goalie has to respect right away.` }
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
          { speaker: 'pbp', text: `Notice ${zTeam} dropping into a compact one-two zone look in their own end.`, delayAfter: 250 },
          { speaker: 'color', text: `Smart adjustment, Halbarad. Instead of chasing behind the net, they are protecting both slot seams and forcing perimeter shots.` }
        ]
      });
    }

    // 5. Live In-Game Storylines (Goalie Duel, Physicality, Tight 3rd Period)
    for (const g of goalies) {
      const gs = g.gameStats;
      const tid = `goalie_clinic_${g.id}`;
      if (gs && gs.saves >= 7 && gs.goalsAgainst <= 1 && !this.usedTopics.has(tid)) {
        candidates.push({
          id: tid,
          weight: 11,
          turns: [
            { speaker: 'pbp', text: `${g.name} has been a brick wall tonight — ${gs.saves} saves already for ${state.teamNames[g.team]}.`, delayAfter: 250 },
            { speaker: 'color', text: `Tracking pucks cleanly through traffic and sealing both posts when the play goes behind the net. Textbook goaltending.` }
          ]
        });
      }
    }

    const totalHits = (state.stats.hits.left || 0) + (state.stats.hits.right || 0);
    if (totalHits >= 5 && !this.usedTopics.has('physical_game')) {
      candidates.push({
        id: 'physical_game',
        weight: 9,
        turns: [
          { speaker: 'pbp', text: `The physicality has really ramped up out there — ${totalHits} heavy body checks already between ${awayName} and ${homeName}!`, delayAfter: 250 },
          { speaker: 'color', text: `Neither club is giving an inch of free ice. You have to keep your head up coming across the middle tonight.` }
        ]
      });
    }

    if (state.period === 3 && state.clock < 480 && Math.abs(state.score.left - state.score.right) <= 1 && !this.usedTopics.has('clutch_time')) {
      candidates.push({
        id: 'clutch_time',
        weight: 12,
        turns: [
          { speaker: 'pbp', text: `Crunch time in the third period — one bounce or one mistake could decide this whole game.`, delayAfter: 250 },
          { speaker: 'color', text: `Look for the playmakers to use the space behind the net rather than forcing low-percentage turnovers at the blue line.` }
        ]
      });
    }

    // 6. Coaching Matchup behind the glass
    if (state.teamCoaches && state.teamCoaches.left && state.teamCoaches.right && !this.usedTopics.has('coaches_duel')) {
      candidates.push({
        id: 'coaches_duel',
        weight: 6,
        turns: [
          { speaker: 'pbp', text: `Both benches are animated across the ice — ${state.teamCoaches.left} and ${state.teamCoaches.right} barking out adjustments.`, delayAfter: 250 },
          { speaker: 'color', text: `A chess match within the game, Halbarad — trying to get the right style matchups out there in open three-on-three space.` }
        ]
      });
    }

    if (candidates.length === 0) return null;
    candidates.sort((a, b) => (b.weight + Math.random() * 4) - (a.weight + Math.random() * 4));
    return candidates[0];
  }
}
