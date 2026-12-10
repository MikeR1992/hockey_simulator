// ============================================================================
// pregame.js — 3D Pre-Game Broadcast Show: Warmups, Coaches & Stat Spotlights
// ============================================================================
// Runs a ~45-second TV-style pre-game broadcast before Period 1 opening faceoff:
//   1. Arena Warmups & Matchup Tale of the Tape (both teams running half-ice drills)
//   2. Behind the Benches (panning across Away & Home Head Coaches behind the glass)
//   3. Away Warmup Spotlight (close-up on a featured Skater or Goalie + Good/Bad stats)
//   4. Home Warmup Spotlight (close-up on a featured Skater or Goalie + Good/Bad stats)
//   5. Starting Lineups & Skate-In to Center Ice -> seamless Period 1 Puck Drop
//
// Zero gameplay/RNG impact: produces a pure visual `renderState` while live clock
// stays at 20:00 until warmups complete or the user clicks "Skip to Puck Drop".

import { RINK, PLAYER_STYLE_LABELS, clamp, lerp } from './ai.js';
import { getArenaTheme } from './arena_lore.js';

function lerpAngle(a, b, t) {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

function fmtPct(v) {
  const num = Number(v) || 0;
  return `${(num * 100).toFixed(1)}%`;
}

function fmtSvPct(v) {
  const num = Number(v) || 0;
  if (num <= 0) return '.000';
  if (num >= 1) return '1.000';
  return num.toFixed(3).replace(/^0/, '');
}

const SAVE_TYPES = ['glove', 'sprawl', 'pad', 'windmill'];

function escHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderPreGameCardHtml(card, getCrestUrl) {
  if (!card) return '';
  const crest = tid => (typeof getCrestUrl === 'function' ? escHtml(getCrestUrl(tid)) : '');

  if (card.type === 'arena_skyview') {
    return `
      <div class="pg-kicker-row">
        <span>🚁 ${escHtml(card.kicker)}</span>
        <span style="color:#38bdf8">SELLOUT CAPACITY • ${escHtml(card.capacity)}</span>
      </div>
      <div class="pg-spotlight-wrap">
        <div class="pg-player-id">
          <img class="pg-crest" src="${crest(card.homeId)}" alt="" />
          <div>
            <div style="font-weight:900; font-size:1.02rem; letter-spacing:0.01em; color:#fde68a">${escHtml(card.arenaName)}</div>
            <div style="font-size:0.76rem; color:#cbd5e1">${escHtml(card.region)} &bull; <strong>${escHtml(card.matchupLine)}</strong></div>
          </div>
        </div>
      </div>
    `;
  }

  if (card.type === 'arena_interior') {
    return `
      <div class="pg-kicker-row">
        <span>🐾 ${escHtml(card.kicker)}</span>
        <span style="color:#fbbf24">🍖 ${escHtml(card.standLabel)}</span>
      </div>
      <div class="pg-spotlight-wrap">
        <div class="pg-player-id">
          <img class="pg-crest" src="${crest(card.homeId)}" alt="" />
          <div>
            <div style="font-weight:900; font-size:0.98rem; letter-spacing:0.01em; color:#fde68a">Mascot: ${escHtml(card.mascotName)}</div>
            <div style="font-size:0.76rem; color:#cbd5e1">Signature Fare: <strong>${escHtml(card.signatureFood)}</strong></div>
          </div>
        </div>
      </div>
    `;
  }

  if (card.type === 'locker_room') {
    return `
      <div class="pg-kicker-row">
        <span>🚪 ${escHtml(card.kicker)}</span>
        <span style="color:#fbbf24">COACH ${escHtml(card.coachName).toUpperCase()}</span>
      </div>
      <div class="pg-spotlight-wrap">
        <div class="pg-player-id">
          <img class="pg-crest" src="${crest(card.teamId)}" alt="" />
          <div>
            <div style="font-weight:900; font-size:0.98rem; letter-spacing:0.01em; color:#fde68a">${escHtml(card.teamName)} Dressing Room</div>
            <div style="font-size:0.76rem; color:#cbd5e1"><strong>${escHtml(card.focusQuote)}</strong></div>
          </div>
        </div>
      </div>
    `;
  }

  if (card.type === 'matchup') {
    const a = card.away;
    const h = card.home;
    return `
      <div class="pg-kicker-row">
        <span>${escHtml(card.kicker)}</span>
        <span style="color:#fbbf24">${escHtml(card.title)}</span>
      </div>
      <div class="pg-dual-grid">
        <div class="pg-side-box">
          <img class="pg-crest" src="${crest(a.teamId)}" alt="" />
          <div>
            <div style="font-weight:800; font-size:0.9rem">${escHtml(a.name)} <span class="pg-tone-pill ${escHtml(a.tone)}">${escHtml(a.badge)}</span></div>
            <div style="font-size:0.77rem; color:#cbd5e1; margin-top:1px"><strong>${escHtml(a.primaryStat)}</strong> &bull; ${escHtml(a.secondaryStat)}</div>
          </div>
        </div>
        <div class="pg-vs-divider">AT</div>
        <div class="pg-side-box right">
          <div>
            <div style="font-weight:800; font-size:0.9rem"><span class="pg-tone-pill ${escHtml(h.tone)}">${escHtml(h.badge)}</span> ${escHtml(h.name)}</div>
            <div style="font-size:0.77rem; color:#cbd5e1; margin-top:1px"><strong>${escHtml(h.primaryStat)}</strong> &bull; ${escHtml(h.secondaryStat)}</div>
          </div>
          <img class="pg-crest" src="${crest(h.teamId)}" alt="" />
        </div>
      </div>
    `;
  }

  if (card.type === 'coaches') {
    const a = card.away;
    const h = card.home;
    return `
      <div class="pg-kicker-row">
        <span>${escHtml(card.kicker)}</span>
        <span style="color:#38bdf8">HEAD COACH COMPARISON</span>
      </div>
      <div class="pg-dual-grid">
        <div class="pg-side-box">
          <img class="pg-crest" src="${crest(a.teamId)}" alt="" />
          <div>
            <div style="font-weight:900; font-size:0.92rem; color:#fde68a">Coach ${escHtml(a.coachName)}</div>
            <div style="font-size:0.75rem; color:#cbd5e1">${escHtml(a.teamName)} &bull; <strong>${escHtml(a.statLine)}</strong></div>
            <div style="font-size:0.7rem; color:#94a3b8">${escHtml(a.note)}</div>
          </div>
        </div>
        <div class="pg-vs-divider">VS</div>
        <div class="pg-side-box right">
          <div>
            <div style="font-weight:900; font-size:0.92rem; color:#fde68a">Coach ${escHtml(h.coachName)}</div>
            <div style="font-size:0.75rem; color:#cbd5e1">${escHtml(h.teamName)} &bull; <strong>${escHtml(h.statLine)}</strong></div>
            <div style="font-size:0.7rem; color:#94a3b8">${escHtml(h.note)}</div>
          </div>
          <img class="pg-crest" src="${crest(h.teamId)}" alt="" />
        </div>
      </div>
    `;
  }

  if (card.type === 'spotlight') {
    const tilesHtml = (card.tiles || [])
      .map(
        t => `
        <div class="pg-stat-tile">
          <div class="pg-stat-lbl">${escHtml(t.label)}</div>
          <div class="pg-stat-val">${escHtml(t.value)}</div>
        </div>`
      )
      .join('');
    return `
      <div class="pg-kicker-row">
        <span>${escHtml(card.kicker)}</span>
        <span class="pg-tone-pill ${escHtml(card.tone)}">${escHtml(card.badge)}</span>
      </div>
      <div class="pg-spotlight-wrap">
        <div class="pg-player-id">
          <img class="pg-crest" src="${crest(card.teamId)}" alt="" />
          <div>
            <div style="font-weight:900; font-size:1.0rem; letter-spacing:0.01em">${escHtml(card.playerName)}</div>
            <div style="font-size:0.74rem; color:#94a3b8">${escHtml(card.teamName)} &bull; ${escHtml(card.roleLine)}</div>
          </div>
        </div>
        <div class="pg-stat-tiles">${tilesHtml}</div>
      </div>
    `;
  }

  if (card.type === 'hometown_intros') {
    const pills = (card.starters || [])
      .map(
        (s, idx) => `
        <div class="pg-stat-tile" style="${idx === (card.activeIdx || 0) ? 'border-color:#fbbf24;background:rgba(251,191,36,0.18);' : ''}">
          <div class="pg-stat-lbl">${escHtml(s.roleLabel)}</div>
          <div class="pg-stat-val" style="font-size:0.78rem">#${escHtml(s.num)} ${escHtml(s.name)}</div>
        </div>`
      )
      .join('');
    return `
      <div class="pg-kicker-row">
        <span>📢 ${escHtml(card.kicker)}</span>
        <span style="color:#fbbf24">LIVE ON ARENA JUMBOTRON</span>
      </div>
      <div class="pg-spotlight-wrap">
        <div class="pg-player-id">
          <img class="pg-crest" src="${crest(card.homeId)}" alt="" />
          <div>
            <div style="font-weight:900; font-size:0.96rem; color:#fde68a">${escHtml(card.homeName)} Starting Lineup</div>
            <div style="font-size:0.74rem; color:#cbd5e1">${escHtml(card.arenaName)} &bull; Hometown Introductions</div>
          </div>
        </div>
        <div class="pg-stat-tiles">${pills}</div>
      </div>
    `;
  }

  // Lineups card (Final Chapter)
  const a = card.away;
  const h = card.home;
  return `
    <div class="pg-kicker-row">
      <span>${escHtml(card.kicker)}</span>
      <span style="color:#10b981">OPENING FACEOFF NEXT</span>
    </div>
    <div class="pg-dual-grid">
      <div class="pg-side-box">
        <img class="pg-crest" src="${crest(a.teamId)}" alt="" />
        <div>
          <div style="font-weight:800; font-size:0.86rem">${escHtml(a.name)}</div>
          <div style="font-size:0.71rem; color:#cbd5e1">${escHtml(a.lineup)}</div>
        </div>
      </div>
      <div class="pg-vs-divider">3v3</div>
      <div class="pg-side-box right">
        <div>
          <div style="font-weight:800; font-size:0.86rem">${escHtml(h.name)}</div>
          <div style="font-size:0.71rem; color:#cbd5e1">${escHtml(h.lineup)}</div>
        </div>
        <img class="pg-crest" src="${crest(h.teamId)}" alt="" />
      </div>
    </div>
  `;
}

export class PreGameShowController {
  /**
   * @param {object} opts
   * @param {(hud: object | null) => void} [opts.onHudChange]
   * @param {object} [opts.commentary] - CommentaryDirector instance
   * @param {() => void} [opts.onComplete] - Invoked when Pre-Game finishes naturally or is skipped
   */
  constructor(opts = {}) {
    this.onHudChange = opts.onHudChange || null;
    this.commentary = opts.commentary || null;
    this.onComplete = opts.onComplete || null;

    this.enabled = true;
    try {
      if (typeof localStorage !== 'undefined') {
        const saved = localStorage.getItem('hsim_pregame_enabled');
        if (saved === '0') this.enabled = false;
      }
    } catch (_) {}

    this.isActive = false;
    this.elapsed = 0;
    this.chapters = [];
    this.chapterIdx = 0;
    this.chapterTimer = 0;
    this.postSpeechQuietTimer = 0;
    this.halfDrills = null;
    this.cutSeq = 0;
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('hsim_pregame_enabled', this.enabled ? '1' : '0');
      }
    } catch (_) {}
    if (!this.enabled && this.isActive) {
      this.skip();
    }
  }

  toggleEnabled() {
    this.setEnabled(!this.enabled);
    return this.enabled;
  }

  getButtonLabel() {
    return this.enabled ? 'Pre-Game: On' : 'Pre-Game: Off';
  }

  cancel(silent = true) {
    const wasActive = this.isActive;
    this.isActive = false;
    this.chapters = [];
    this.chapterIdx = 0;
    this.chapterTimer = 0;
    this.postSpeechQuietTimer = 0;
    this.halfDrills = null;
    if (this.onHudChange) this.onHudChange(null);
    if (wasActive && !silent && this.onComplete) {
      this.onComplete();
    }
  }

  skip() {
    if (!this.isActive) return;
    this.isActive = false;
    this.chapters = [];
    this.halfDrills = null;
    if (this.onHudChange) this.onHudChange(null);
    if (this.onComplete) this.onComplete();
  }

  nextSegment() {
    if (!this.isActive) return;
    if (this.chapterIdx + 1 < this.chapters.length) {
      this._enterChapter(this.chapterIdx + 1);
    } else {
      this.skip();
    }
  }

  /**
   * Starts the 6-chapter pre-game warmup broadcast (~60-75s) if `this.enabled` is true.
   * Returns `true` if pre-game started, or `false` if disabled (caller should go straight to faceoff).
   */
  start(state) {
    if (!this.enabled || !state || !state.players || state.players.length === 0) {
      return false;
    }

    this.isActive = true;
    this.elapsed = 0;
    this.halfDrills = {
      left: this._createHalfDrill(state, 'left'),
      right: this._createHalfDrill(state, 'right')
    };

    // Advance warmup loops slightly so skaters are already in full stride on Frame 1
    this._stepHalfDrill(this.halfDrills.left, state, 1.1, false);
    this._stepHalfDrill(this.halfDrills.right, state, 2.4, false);

    this.chapters = this._buildBroadcastChapters(state);
    this._enterChapter(0);
    return true;
  }

  _enterChapter(idx) {
    this.chapterIdx = idx;
    this.chapterTimer = 0;
    this.postSpeechQuietTimer = 0;
    this.cutSeq++;
    const ch = this.chapters[idx];
    if (!ch) {
      this.skip();
      return;
    }

    // Cue the featured skater/goalie or shooting-gallery drill so practice shots fire right on camera!
    if (ch.kind === 'shooting_drills' && this.halfDrills) {
      for (const s of ['left', 'right']) {
        const d = this.halfDrills[s];
        if (d) {
          d.puckFlight = null;
          d.shotCooldown = s === 'left' ? 0.45 : 0.95;
        }
      }
    } else if (ch.focusSide && this.halfDrills && this.halfDrills[ch.focusSide]) {
      const drill = this.halfDrills[ch.focusSide];
      if (ch.spotlightPlayer) {
        if (ch.spotlightPlayer.isGoalie) {
          drill.shotCooldown = 0.65; // Teammate rips a warmup shot right at the featured goalie!
        } else {
          const sIdx = drill.skaterIds.indexOf(ch.spotlightPlayer.id);
          if (sIdx >= 0) {
            drill.carrierIdx = sIdx;
            drill.puckFlight = null;
            drill.shotCooldown = 1.15; // Featured skater carries through slot then rips a shot!
          }
        }
      }
    }

    if (this.commentary && ch.turns && ch.turns.length > 0) {
      this.commentary.playPreGameChapter(ch.turns);
    }

    this._emitHud();
  }

  _emitHud() {
    if (!this.onHudChange || !this.isActive) return;
    const ch = this.chapters[this.chapterIdx];
    if (!ch) return;
    this.onHudChange({
      chapterIndex: this.chapterIdx,
      totalChapters: this.chapters.length,
      chapterLabel: ch.chapterLabel,
      hasNext: this.chapterIdx + 1 < this.chapters.length,
      card: ch.card
    });
  }

  // ==========================================================================
  // Half-Ice Warmup Drill Simulation (Zero Mutation of Real `state`)
  // ==========================================================================

  _createHalfDrill(state, side) {
    const teamPlayers = state.players.filter(p => p.team === side);
    const skaters = teamPlayers.filter(p => !p.isGoalie);
    const goalie = teamPlayers.find(p => p.isGoalie) || null;
    const goalX = side === 'left' ? RINK.GOAL_LEFT_X : RINK.GOAL_RIGHT_X;
    const dir = side === 'left' ? 1 : -1; // +1 away from left goal toward center, -1 away from right goal

    return {
      side,
      goalX,
      dir,
      skaterIds: skaters.map(s => s.id),
      goalieId: goalie ? goalie.id : null,
      t: side === 'left' ? 0.4 : 2.3,
      carrierIdx: 0,
      passTimer: 0.95,
      shotCooldown: side === 'left' ? 1.35 : 0.95,
      puckFlight: null, // { x, y, z, vx, vy, vz, targetType: 'pass'|'shot', targetIdx, isSlap }
      puckTrail: [],
      goalieSaveType: null,
      goalieSaveTimer: 0,
      skaterStates: skaters.map((s, idx) => ({
        id: s.id,
        x: goalX + dir * (36 + idx * 14),
        y: 26 + idx * 24,
        vx: 0,
        vy: 0,
        facing: side === 'left' ? Math.PI : 0,
        slapWindupTimer: 0,
        slapFollowTimer: 0
      })),
      goalieState: {
        id: goalie ? goalie.id : null,
        x: goalX + dir * 3.9,
        y: 50,
        vx: 0,
        vy: 0,
        facing: side === 'left' ? 0 : Math.PI
      }
    };
  }

  _evalWarmupLoopPos(drill, idx, phaseT) {
    // Smooth horseshoe / high-slot shooting loop in each team's half-ice zone (`distFromGoal` in [24..68])
    const u = phaseT * 0.78 + idx * ((Math.PI * 2) / Math.max(1, drill.skaterStates.length));
    const distFromGoal = 46 + 19 * Math.cos(u) - 4 * Math.cos(2 * u);
    const x = drill.goalX + drill.dir * distFromGoal;
    const y = 50 + 27 * Math.sin(u) + 5.0 * Math.sin(2 * u);
    return { x, y };
  }

  _stepHalfDrill(drill, liveState, dt, allowAudio = true) {
    drill.t += dt;
    const count = drill.skaterStates.length;
    if (count === 0) return;

    const isShootingGallery = Boolean(
      this.chapters[this.chapterIdx] && this.chapters[this.chapterIdx].kind === 'shooting_drills'
    );

    // 1. Move skaters smoothly along half-ice warmup figure-8 / slot-curl loops
    for (let i = 0; i < count; i++) {
      const st = drill.skaterStates[i];
      const p0 = this._evalWarmupLoopPos(drill, i, drill.t);
      const p1 = this._evalWarmupLoopPos(drill, i, drill.t + 0.05);
      const rawVx = (p1.x - p0.x) / 0.05;
      const rawVy = (p1.y - p0.y) / 0.05;

      st.x = p0.x;
      st.y = p0.y;
      st.vx = rawVx;
      st.vy = rawVy;

      const travelAngle = Math.atan2(rawVy, rawVx);
      const aimGoalAngle = Math.atan2(50 - st.y, drill.goalX - st.x);
      const isCarrier = !drill.puckFlight && drill.carrierIdx === i;
      const desiredFacing = isCarrier && drill.shotCooldown < 0.95 ? aimGoalAngle : travelAngle;
      st.facing = lerpAngle(st.facing, desiredFacing, clamp(dt * 8.5, 0, 1));

      if (st.slapWindupTimer > 0) st.slapWindupTimer = Math.max(0, st.slapWindupTimer - dt);
      if (st.slapFollowTimer > 0) st.slapFollowTimer = Math.max(0, st.slapFollowTimer - dt);
    }

    // 2. Step Warmup Puck (carried -> crisp pass -> frequent 3D practice shots on own goalie!)
    let px = drill.goalX + drill.dir * 42;
    let py = 50;
    let pz = 0;
    let pvx = 0;
    let pvy = 0;
    let isShot = false;
    let isSlapshot = false;
    let ownerId = null;

    if (drill.puckFlight) {
      const pf = drill.puckFlight;
      pf.x += pf.vx * dt;
      pf.y += pf.vy * dt;
      if (pf.targetType === 'shot') {
        pf.z = Math.max(0, (pf.z || 0.16) + (pf.vz || 0) * dt);
        pf.vz = (pf.vz || 0) - 20.0 * dt;
      } else {
        pf.z = 0;
      }
      px = pf.x;
      py = pf.y;
      pz = pf.z || 0;
      pvx = pf.vx;
      pvy = pf.vy;
      isShot = pf.targetType === 'shot';
      isSlapshot = Boolean(pf.isSlap);

      if (pf.targetType === 'pass') {
        const rx = drill.skaterStates[pf.targetIdx];
        if (!rx || Math.hypot(rx.x - pf.x, rx.y - pf.y) < 4.4 || (pf.age = (pf.age || 0) + dt) > 1.1) {
          drill.carrierIdx = pf.targetIdx % count;
          drill.puckFlight = null;
          drill.passTimer = 0.95 + ((drill.carrierIdx * 0.31) % 0.55);
        }
      } else {
        // Practice shot heading toward goalie in crease!
        const gs = drill.goalieState;
        const distG = Math.hypot(gs.x - pf.x, gs.y - pf.y);
        const pastLine = drill.side === 'left' ? pf.x <= drill.goalX + 4.4 : pf.x >= drill.goalX - 4.4;
        if (distG < 5.0 || pastLine || (pf.age = (pf.age || 0) + dt) > 1.05) {
          // Goalie flashes a warmup glove/pad/windmill save and outlets puck to next wing skater!
          drill.goalieSaveType = (pf.z || 0) > 1.65
            ? 'glove'
            : SAVE_TYPES[Math.floor((drill.t * 3.7) % SAVE_TYPES.length)];
          drill.goalieSaveTimer = 0.65;
          if (allowAudio && liveState.sfx && !liveState.paused) {
            liveState.sfx.save(drill.goalieSaveType, pf.isSlap ? 102 : 84, Boolean(pf.isSlap));
          }
          const nextIdx = (drill.carrierIdx + 1) % count;
          const nextSkater = drill.skaterStates[nextIdx];
          const dx = nextSkater.x - gs.x;
          const dy = nextSkater.y - gs.y;
          const d = Math.max(1, Math.hypot(dx, dy));
          drill.puckFlight = {
            x: gs.x + drill.dir * 1.8,
            y: gs.y,
            z: 0,
            vx: (dx / d) * 74,
            vy: (dy / d) * 74,
            vz: 0,
            targetType: 'pass',
            targetIdx: nextIdx,
            isSlap: false,
            age: 0
          };
          drill.shotCooldown = isShootingGallery
            ? (1.05 + ((nextIdx * 0.33) % 0.45))
            : (1.75 + ((nextIdx * 0.42) % 0.65));
        }
      }
    } else {
      const carrier = drill.skaterStates[drill.carrierIdx] || drill.skaterStates[0];
      ownerId = carrier.id;
      px = carrier.x + Math.cos(carrier.facing) * 2.5;
      py = carrier.y + Math.sin(carrier.facing) * 2.5;
      pz = 0;
      pvx = carrier.vx;
      pvy = carrier.vy;

      drill.shotCooldown -= dt;
      drill.passTimer -= dt;

      if (drill.shotCooldown < 0.34 && drill.shotCooldown > 0.22 && carrier.slapWindupTimer <= 0) {
        carrier.slapWindupTimer = 0.28;
      }

      if (drill.shotCooldown <= 0) {
        // Rip a crisp practice shot (slapshot or high-corner wrister) at the goalie!
        const targetY = 50 + Math.sin(drill.t * 4.3) * 3.1;
        const targetX = drill.goalX + drill.dir * 3.6;
        const dx = targetX - px;
        const dy = targetY - py;
        const d = Math.max(8, Math.hypot(dx, dy));
        const slap = ((drill.carrierIdx + Math.floor(drill.t)) % 2) === 0;
        const spd = slap ? 112 : 94;
        const flightT = d / spd;
        const targetZ = 1.15 + Math.abs(Math.sin(drill.t * 2.9)) * 2.62;
        const vz = (targetZ - 0.16) / flightT + 0.5 * 20.0 * flightT;

        carrier.facing = Math.atan2(dy, dx);
        carrier.slapWindupTimer = 0;
        carrier.slapFollowTimer = 0.36;
        if (allowAudio && liveState.sfx && !liveState.paused) {
          liveState.sfx.shot(spd, slap);
        }
        drill.puckFlight = {
          x: px,
          y: py,
          z: 0.16,
          vx: (dx / d) * spd,
          vy: (dy / d) * spd,
          vz,
          targetType: 'shot',
          targetIdx: drill.carrierIdx,
          isSlap: slap,
          age: 0
        };
      } else if (drill.passTimer <= 0 && count > 1) {
        // Crisp warmup tape-to-tape pass across the circles
        const nextIdx = (drill.carrierIdx + 1) % count;
        const mate = drill.skaterStates[nextIdx];
        const leadX = mate.x + mate.vx * 0.22;
        const leadY = mate.y + mate.vy * 0.22;
        const dx = leadX - px;
        const dy = leadY - py;
        const d = Math.max(1, Math.hypot(dx, dy));
        if (allowAudio && liveState.sfx && !liveState.paused) {
          liveState.sfx.pass();
        }
        drill.puckFlight = {
          x: px,
          y: py,
          z: 0,
          vx: (dx / d) * 78,
          vy: (dy / d) * 78,
          vz: 0,
          targetType: 'pass',
          targetIdx: nextIdx,
          isSlap: false,
          age: 0
        };
      }
    }

    // 3. Goalie crease tracking & warmup save recovery
    const gs = drill.goalieState;
    const trackY = clamp(50 + (py - 50) * 0.22, 45.0, 55.0);
    const prevGy = gs.y;
    gs.y = lerp(gs.y, trackY, clamp(dt * 8.0, 0, 1));
    gs.vy = (gs.y - prevGy) / Math.max(0.001, dt);
    gs.x = drill.goalX + drill.dir * 3.9;
    gs.facing = Math.atan2(py - gs.y, px - gs.x);
    if (drill.goalieSaveTimer > 0) {
      drill.goalieSaveTimer = Math.max(0, drill.goalieSaveTimer - dt);
      if (drill.goalieSaveTimer <= 0) drill.goalieSaveType = null;
    }

    // 4. Maintain short comet trail for warmup shots/passes
    drill.puckTrail.push({ x: px, y: py, z: pz, speed: Math.hypot(pvx, pvy), isShot, isSlapshot });
    if (drill.puckTrail.length > 15) drill.puckTrail.shift();

    drill.puckSnapshot = {
      x: px,
      y: py,
      z: pz,
      vx: pvx,
      vy: pvy,
      ownerId,
      isShot,
      isSlapshot,
      trail: drill.puckTrail.slice()
    };
  }

  // ==========================================================================
  // Main Frame Update (`update(rawDt, state)`) -> Pure Visual `renderState`
  // ==========================================================================

  update(rawDt, state) {
    if (!this.isActive || !this.chapters.length) return null;

    if (!state.paused) {
      this.elapsed += rawDt;
      this.chapterTimer += rawDt;

      const ch = this.chapters[this.chapterIdx];
      const speechBusy = Boolean(this.commentary && typeof this.commentary.isBusy === 'function' && this.commentary.isBusy());
      if (speechBusy) {
        this.postSpeechQuietTimer = 0;
      } else {
        this.postSpeechQuietTimer += rawDt;
      }

      const minDur = ch.minDuration || 10.5;
      const safetyCap = ch.safetyMaxDuration || 29.0;

      // NEVER cut off warmup announcers mid-sentence! Wait until BOTH minDuration has elapsed
      // AND speechBusy has been false for 0.72s (with a 29s safety cap only if audio hung).
      if (this.chapterTimer >= safetyCap || (this.chapterTimer >= minDur && !speechBusy && this.postSpeechQuietTimer >= 0.72)) {
        if (this.chapterIdx + 1 < this.chapters.length) {
          this._enterChapter(this.chapterIdx + 1);
        } else {
          this.skip();
          return null;
        }
      }

      const isLineupSkateIn = this.chapters[this.chapterIdx] && this.chapters[this.chapterIdx].kind === 'lineups';
      if (!isLineupSkateIn) {
        const focusRight = Boolean(
          this.chapters[this.chapterIdx] &&
          (this.chapters[this.chapterIdx].focusSide === 'right' ||
            (this.chapters[this.chapterIdx].kind === 'shooting_drills' && this.chapterTimer > minDur * 0.5))
        );
        this._stepHalfDrill(this.halfDrills.left, state, rawDt, !focusRight);
        this._stepHalfDrill(this.halfDrills.right, state, rawDt, focusRight);
      }
    }

    const ch = this.chapters[this.chapterIdx];
    if (!ch) return null;

    return {
      renderState: this._buildRenderState(state, ch, rawDt),
      simDt: state.paused ? 0 : rawDt
    };
  }

  _buildRenderState(state, ch, dt) {
    const isLineups = ch.kind === 'lineups';
    const lineupBlend = isLineups ? clamp(this.chapterTimer / 4.2, 0, 1) : 0;
    const smoothBlend = lineupBlend * lineupBlend * (3 - 2 * lineupBlend);

    // Center-ice faceoff destinations for Chapter 5 skate-in
    const faceoffSpots = {
      left:  { C: [94.5, 50], F: [83, 28], D: [66, 62], G: [RINK.GOAL_LEFT_X + 3.8, 50] },
      right: { C: [105.5, 50], F: [117, 72], D: [134, 38], G: [RINK.GOAL_RIGHT_X - 3.8, 50] }
    };

    const byId = new Map();
    for (const side of ['left', 'right']) {
      const drill = this.halfDrills[side];
      for (const s of drill.skaterStates) byId.set(s.id, { ...s, isGoalie: false });
      if (drill.goalieState && drill.goalieState.id) {
        byId.set(drill.goalieState.id, {
          ...drill.goalieState,
          isGoalie: true,
          saveType: drill.goalieSaveType,
          saveTimer: drill.goalieSaveTimer
        });
      }
    }

    const isLockerPre = ch.kind === 'locker_room_pre';
    const isHometownIntros = ch.kind === 'hometown_intros';
    const introOrder = isHometownIntros && Array.isArray(ch.introOrder) ? ch.introOrder : [];
    const introProg = isHometownIntros ? clamp(this.chapterTimer / Math.max(1, ch.minDuration || 9.6), 0, 0.9999) : 0;
    const activeIntroIdx = isHometownIntros && introOrder.length > 0
      ? Math.min(introOrder.length - 1, Math.floor(introProg * introOrder.length))
      : 0;
    const activeIntroPlayer = isHometownIntros && introOrder.length > 0 ? introOrder[activeIntroIdx] : null;
    if (isHometownIntros && ch.card && ch.card.activeIdx !== activeIntroIdx) {
      ch.card.activeIdx = activeIntroIdx;
      if (typeof this.onCardChange === 'function') {
        this.onCardChange(ch.card, ch.chapterLabel);
      }
    }

    const lockerBenchSpots = [
      [87.5, 48.2],
      [91.5, 50.8],
      [108.5, 50.8],
      [112.5, 48.2]
    ];
    let lockerSlot = 0;

    const clonedPlayers = state.players.map(liveP => {
      if (isLockerPre) {
        if (liveP.team !== ch.focusSide) {
          return { ...liveP, vx: 0, vy: 0 };
        }
        const idx = lockerSlot++;
        const spot = lockerBenchSpots[idx % lockerBenchSpots.length];
        return {
          ...liveP,
          x: spot[0],
          y: spot[1],
          targetX: spot[0],
          targetY: spot[1],
          vx: 0,
          vy: 0,
          facing: Math.atan2(41.2 - spot[1], 100 - spot[0]),
          lockerPose: 'pregame_focus',
          lockerIdx: idx,
          lockerTimer: this.chapterTimer,
          slapWindupTimer: 0,
          slapFollowTimer: 0,
          hitAnimTimer: 0,
          knockdownTimer: 0,
          saveType: null,
          saveTimer: 0,
          aiTag: 'LOCKER ROOM',
          aiDetail: 'Pre-Game Coach Briefing'
        };
      }

      if (isHometownIntros) {
        if (liveP.team === 'right') {
          const hIdx = Math.max(0, introOrder.findIndex(s => s.id === liveP.id));
          const isFeatured = activeIntroPlayer && activeIntroPlayer.id === liveP.id;
          const lineSpots = [
            [117.0, 48.5],
            [121.5, 52.0],
            [126.0, 47.0],
            [130.5, 51.0]
          ];
          const baseSpot = lineSpots[hIdx % lineSpots.length];
          const px = isFeatured ? 88.5 : baseSpot[0];
          const py = isFeatured ? 47.5 : baseSpot[1];
          return {
            ...liveP,
            x: px,
            y: py,
            targetX: px,
            targetY: py,
            vx: 0,
            vy: 0,
            // Featured starter faces the hometown crowd/camera and waves beneath their Jumbotron portrait!
            facing: isFeatured ? Math.PI * 0.42 : Math.PI,
            introSalute: Boolean(isFeatured && !liveP.isGoalie),
            slapWindupTimer: 0,
            slapFollowTimer: 0,
            hitAnimTimer: 0,
            knockdownTimer: 0,
            saveType: null,
            saveTimer: 0,
            aiTag: isFeatured ? 'HOMETOWN INTRO' : 'STARTING LINEUP',
            aiDetail: isFeatured ? 'Introduced on Arena Scoreboard!' : 'Hometown Starting Lineup'
          };
        }
        // Away starters wait along the visiting blue line
        const awaySpots = { C: [76.0, 48.0], F: [73.0, 36.0], D: [73.0, 60.0], G: [RINK.GOAL_LEFT_X + 4.2, 50.0] };
        const aSpot = awaySpots[liveP.role] || [74.0, 50.0];
        return {
          ...liveP,
          x: aSpot[0],
          y: aSpot[1],
          targetX: aSpot[0],
          targetY: aSpot[1],
          vx: 0,
          vy: 0,
          facing: 0,
          slapWindupTimer: 0,
          slapFollowTimer: 0,
          hitAnimTimer: 0,
          knockdownTimer: 0,
          saveType: null,
          saveTimer: 0,
          aiTag: 'AWAY LINEUP',
          aiDetail: 'Awaiting Opening Faceoff'
        };
      }

      const w = byId.get(liveP.id);
      if (!w) return liveP;

      let x = w.x;
      let y = w.y;
      let vx = w.vx;
      let vy = w.vy;
      let facing = w.facing;

      if (isLineups) {
        const dest = (faceoffSpots[liveP.team] && faceoffSpots[liveP.team][liveP.role]) || [liveP.x, liveP.y];
        const prevX = x;
        const prevY = y;
        x = lerp(w.x, dest[0], smoothBlend);
        y = lerp(w.y, dest[1], smoothBlend);
        const rem = 1 - smoothBlend;
        vx = (dest[0] - prevX) * 0.9 * rem;
        vy = (dest[1] - prevY) * 0.9 * rem;
        const faceCenter = liveP.team === 'left' ? 0 : Math.PI;
        facing = smoothBlend > 0.72
          ? lerpAngle(w.facing, faceCenter, (smoothBlend - 0.72) / 0.28)
          : Math.atan2(dest[1] - w.y, dest[0] - w.x);
      }

      return {
        ...liveP,
        x,
        y,
        targetX: x,
        targetY: y,
        vx,
        vy,
        facing,
        slapWindupTimer: isLineups ? 0 : (w.slapWindupTimer || 0),
        slapFollowTimer: isLineups ? 0 : (w.slapFollowTimer || 0),
        hitAnimTimer: 0,
        knockdownTimer: 0,
        saveType: isLineups ? null : (w.saveType || null),
        saveTimer: isLineups ? 0 : (w.saveTimer || 0),
        aiTag: isLineups ? 'LINEUP' : 'WARMUP',
        aiDetail: isLineups ? 'Skating to Center Ice' : 'Pre-Game Warmups'
      };
    });

    const playerById = new Map(clonedPlayers.map(p => [p.id, p]));

    // Primary puck follows whichever end is featured (so 3D shot arc & ribbon work on close-ups!)
    const isShootingSecondHalf = ch.kind === 'shooting_drills' && this.chapterTimer > (ch.minDuration || 11.4) * 0.50;
    const primarySide = isShootingSecondHalf ? 'right' : (ch.focusSide === 'right' ? 'right' : 'left');
    const secondarySide = primarySide === 'left' ? 'right' : 'left';
    const pSnap = this.halfDrills[primarySide].puckSnapshot;
    const sSnap = this.halfDrills[secondarySide].puckSnapshot;

    let puck;
    let extraWarmupPuck = null;

    if (isLineups || isLockerPre || isHometownIntros) {
      puck = {
        ...state.puck,
        x: 100,
        y: 50,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        owner: null,
        isShot: false,
        isSlapshot: false,
        trail: []
      };
    } else {
      puck = {
        ...state.puck,
        x: pSnap.x,
        y: pSnap.y,
        z: pSnap.z || 0,
        vx: pSnap.vx,
        vy: pSnap.vy,
        owner: pSnap.ownerId ? (playerById.get(pSnap.ownerId) || null) : null,
        isShot: pSnap.isShot,
        isSlapshot: pSnap.isSlapshot,
        trail: pSnap.trail
      };
      extraWarmupPuck = {
        x: sSnap.x,
        y: sSnap.y,
        z: sSnap.z || 0,
        isShot: sSnap.isShot,
        isSlapshot: sSnap.isSlapshot
      };
    }

    // Compute dynamic camera position & look-at target for the active chapter
    const pregameCam = this._computeChapterCamera(ch, clonedPlayers, dt);

    return {
      ...state,
      isPreGame: true,
      isExteriorSkyShot: ch.kind === 'arena_skyview',
      isMascotSpotlight: ch.kind === 'arena_interior',
      isLockerRoomShot: isLockerPre,
      lockerRoomTeamSide: isLockerPre ? ch.focusSide : null,
      lockerRoomMood: isLockerPre ? 'pregame' : null,
      jumbotronIntroPlayer: activeIntroPlayer
        ? {
            ...activeIntroPlayer,
            introIndex: activeIntroIdx,
            introTotal: introOrder.length
          }
        : null,
      crowdExcitement: isHometownIntros ? 0.88 : state.crowdExcitement,
      pregameArrivalProgress: clamp(1.0 - Math.max(0, this.elapsed - 6.0) / 24.0, 0, 1),
      phase: isLineups ? 'faceoff' : 'pregame',
      statusText: ch.kind === 'arena_skyview'
        ? 'LIVE SKY-CAM'
        : (ch.kind === 'arena_interior'
          ? 'INSIDE THE ARENA'
          : (isLockerPre
            ? 'LOCKER ROOM ACCESS'
            : (isHometownIntros ? 'HOMETOWN STARTING LINEUP' : 'PRE-GAME WARMUPS'))),
      showOverlay: false, // Clean TV broadcast picture during Pre-Game Show
      players: clonedPlayers,
      selectedId: activeIntroPlayer
        ? activeIntroPlayer.id
        : (ch.spotlightPlayer ? ch.spotlightPlayer.id : state.selectedId),
      puck,
      extraWarmupPuck,
      pregameCoachFocus: ch.kind === 'coaches' ? 'both' : (ch.focusSide || null),
      pregameCam
    };
  }

  _computeChapterCamera(ch, players) {
    const prog = clamp(this.chapterTimer / Math.max(1, ch.minDuration || 10.5), 0, 1);
    const secondHalfShots = ch.kind === 'shooting_drills' && prog >= 0.50;
    const cutKey = `pregame_${this.cutSeq}_${ch.kind}${secondHalfShots ? '_home' : ''}`;

    if (ch.kind === 'hometown_intros') {
      // Ice-level Center Spotlight Cam framing BOTH the Hometown Starter at center ice (z=42.5)
      // AND their giant glowing face portrait & name on the 3D Arena Jumbotron (y=34, z=-24)!
      return {
        cutKey,
        pos: {
          x: lerp(96.5, 103.5, prog),
          y: 5.5,
          z: 76.5
        },
        look: {
          x: 100.0,
          y: 18.2,
          z: 10.0
        },
        lerpSpeed: 5.0
      };
    }

    if (ch.kind === 'arena_skyview') {
      // Chapter 1: TV Helicopter Sky-Cam sweeping from stadium roof down toward the bustling fan arrival plaza & gates!
      const orbitAng = lerp(-0.46, 0.38, prog);
      const radius = lerp(226, 172, prog);
      const camX = 100 + Math.sin(orbitAng) * radius;
      const camZ = 66 + Math.cos(orbitAng) * radius;
      const camY = lerp(96, 48, prog);
      return {
        cutKey,
        pos: { x: camX, y: camY, z: camZ },
        look: { x: 100, y: lerp(23, 12, prog), z: lerp(82, 134, prog) },
        lerpSpeed: 3.2
      };
    }

    if (ch.kind === 'arena_interior') {
      // Chapter 2: Inside-the-Arena Fan, Aisle Walk-In & Concourse Cam framing the 3D Home Mascot & Food Stand!
      return {
        cutKey,
        pos: {
          x: lerp(142.0, 162.5, prog),
          y: lerp(12.2, 9.8, prog),
          z: lerp(16.5, 6.0, prog)
        },
        look: {
          x: 154.0,
          y: lerp(9.4, 10.2, prog),
          z: -23.0
        },
        lerpSpeed: 4.0
      };
    }

    if (ch.kind === 'locker_room_pre') {
      // Exclusive Inside-the-Dressing-Room Cam framing Coach at the tactical board & players seated in gear!
      return {
        cutKey,
        pos: {
          x: lerp(94.5, 105.5, prog),
          y: lerp(7.4, 6.7, prog),
          z: lerp(63.2, 59.8, prog)
        },
        look: {
          x: 100,
          y: lerp(4.8, 4.4, prog),
          z: 42.5
        },
        lerpSpeed: 4.2
      };
    }

    if (ch.kind === 'wide') {
      // Chapter 3: Sweeping indoor arena crane shot gliding over center ice watching fans file to seats & both teams warm up
      const camX = lerp(78, 122, prog);
      const camY = lerp(35, 25, prog);
      const camZ = lerp(114, 90, prog);
      return {
        cutKey,
        pos: { x: camX, y: camY, z: camZ },
        look: { x: lerp(90, 110, prog), y: 2.4, z: 44 },
        lerpSpeed: 3.5
      };
    }

    if (ch.kind === 'coaches') {
      // Chapter 4: Low rinkside pan from Away Coach (x=76, z=-5) across to Home Coach (x=124, z=-5)
      const pan = prog < 0.38 ? 0 : (prog > 0.72 ? 1 : (prog - 0.38) / 0.34);
      const ease = pan * pan * (3 - 2 * pan);
      const focusBenchX = lerp(76, 124, ease);
      return {
        cutKey,
        pos: { x: lerp(82, 118, ease), y: 8.6, z: 24.5 },
        look: { x: focusBenchX, y: 6.0, z: -3.6 },
        lerpSpeed: 4.5
      };
    }

    if (ch.kind === 'shooting_drills') {
      // Chapter 7: Over-the-slot Shooting Gallery Cam watching skaters rip practice shots on both goalies!
      const side = secondHalfShots ? 'right' : 'left';
      const goalX = side === 'left' ? RINK.GOAL_LEFT_X : RINK.GOAL_RIGHT_X;
      const dir = side === 'left' ? 1 : -1;
      const subProg = secondHalfShots ? (prog - 0.5) * 2 : prog * 2;
      const camX = goalX + dir * lerp(60, 48, subProg);
      const camZ = lerp(69, 34, subProg);
      return {
        cutKey,
        pos: { x: clamp(camX, 24, 176), y: 10.6, z: camZ },
        look: { x: goalX + dir * 8.5, y: 2.6, z: 50 },
        lerpSpeed: 4.8
      };
    }

    if (ch.kind === 'spotlight' && ch.spotlightPlayer) {
      const target = players.find(p => p.id === ch.spotlightPlayer.id);
      const side = ch.focusSide || 'left';
      const goalX = side === 'left' ? RINK.GOAL_LEFT_X : RINK.GOAL_RIGHT_X;
      const dir = side === 'left' ? 1 : -1;

      if (target && target.isGoalie) {
        const sway = Math.sin(this.chapterTimer * 0.55) * 6.5;
        return {
          cutKey,
          pos: {
            x: clamp(goalX + dir * 25, 24, 176),
            y: 9.2,
            z: clamp(66 + sway, 24, 78)
          },
          look: {
            x: goalX + dir * 4.5,
            y: 3.0,
            z: lerp(50, target.y, 0.65)
          },
          lerpSpeed: 4.5
        };
      }

      if (target) {
        const camX = clamp(target.x + dir * 22, 24, 176);
        const camZ = clamp(target.y + 24, 22, 84);
        return {
          cutKey,
          pos: { x: camX, y: 11.4, z: camZ },
          look: {
            x: lerp(target.x, goalX, 0.28),
            y: 3.1,
            z: lerp(target.y, 50, 0.22)
          },
          lerpSpeed: 5.2
        };
      }
    }

    // Final Chapter: Skate-in to Center Ice rising smoothly toward Broadcast framing
    const rise = prog * prog * (3 - 2 * prog);
    return {
      cutKey,
      pos: {
        x: 100,
        y: lerp(18, 74, rise),
        z: lerp(68, 150, rise)
      },
      look: {
        x: 100,
        y: lerp(2.8, 1.4, rise),
        z: lerp(50, 48, rise)
      },
      lerpSpeed: 3.8
    };
  }

  _formatSpokenRecord(recStr) {
    return String(recStr || '')
      .replace(/\b(\d+)-(\d+)-(\d+)\b/g, '$1, $2, and $3')
      .replace(/\b(\d+)-(\d+)\b/g, '$1 and $2');
  }

  // ==========================================================================
  // Storyline & Statistics Builder (Sky-Cam + Mascot/Food + Optional Locker Room + Warmups!)
  // ==========================================================================

  _buildBroadcastChapters(state) {
    const ctx = (state.gameMeta && state.gameMeta.commentaryContext) || {};
    const awayId = state.matchup.left;
    const homeId = state.matchup.right;
    const awayName = state.teamNames.left;
    const homeName = state.teamNames.right;
    const awayCoach = (state.teamCoaches && state.teamCoaches.left) || 'Head Coach';
    const homeCoach = (state.teamCoaches && state.teamCoaches.right) || 'Head Coach';

    const aRec = (ctx.teamRecords && ctx.teamRecords[awayId]) || null;
    const hRec = (ctx.teamRecords && ctx.teamRecords[homeId]) || null;

    // 1. Aerial Sky-Cam Outside the Home Stadium & Fan Arrival Plaza (Always First!)
    const chSky = this._buildSkyViewChapter(state, awayId, homeId, awayName, homeName);

    // 2. One Rotating Pregame Flavor Chapter (keeps intro crisp & varied instead of playing all 3 every game!)
    let chFlavor;
    if (state._forcePreGameLockerRoom) {
      const lockerSide = state._forcePreGameLockerSide || (Math.random() < 0.55 ? 'right' : 'left');
      chFlavor = this._buildLockerRoomChapter(
        state,
        lockerSide,
        lockerSide === 'left' ? awayId : homeId,
        lockerSide === 'left' ? awayName : homeName,
        lockerSide === 'left' ? awayCoach : homeCoach
      );
    } else {
      const flavorRoll = Math.random();
      if (flavorRoll < 0.42) {
        chFlavor = this._buildArenaInteriorChapter(state, homeId, homeName);
      } else if (flavorRoll < 0.72) {
        chFlavor = this._buildCoachesChapter(state, awayName, homeName, awayCoach, homeCoach, aRec, hRec);
      } else {
        const lockerSide = Math.random() < 0.55 ? 'right' : 'left';
        chFlavor = this._buildLockerRoomChapter(
          state,
          lockerSide,
          lockerSide === 'left' ? awayId : homeId,
          lockerSide === 'left' ? awayName : homeName,
          lockerSide === 'left' ? awayCoach : homeCoach
        );
      }
    }

    // 3. Wide Indoor Warmups & Matchup Tale of the Tape (Records, Scoring & Recent Form)
    const chMatchup = this._buildMatchupChapter(state, awayId, homeId, awayName, homeName, aRec, hRec);

    // 4. Dynamic, Unpredictable Stat & Recent-Form Spotlight Package (Replaces the long non-stat Shooting Gallery!)
    //    Randomly selects 1 of 4 distinct broadcast formats so every game spotlights different players & stats:
    //      - 'goalie_duel_plus_skater': Head-to-head BOTH goalies stat comparison + 1 featured skater
    //      - 'three_skaters': 3 different skaters across both teams (snipers, playmakers, defensemen)
    //      - 'home_goalie_first': Home goalie spotlight + 2 contrasting skaters (away & home)
    //      - 'away_goalie_plus_two': Away goalie spotlight + 2 contrasting skaters (home & away)
    const packages = [
      'goalie_duel_plus_skater',
      'three_skaters',
      'home_goalie_first',
      'away_goalie_plus_two'
    ];
    const pkg = packages[Math.floor(Math.random() * packages.length)];
    const spotlightChapters = [];
    const usedIds = new Set();

    const addSpot = (side, roleFilter, otherPick = null) => {
      const pick = this._pickTeamSpotlight(state, side, otherPick, { roleFilter, excludeIds: usedIds });
      if (pick) {
        if (pick.spotlightPlayer && pick.spotlightPlayer.id) usedIds.add(pick.spotlightPlayer.id);
        spotlightChapters.push(pick);
      }
      return pick;
    };

    if (pkg === 'goalie_duel_plus_skater') {
      spotlightChapters.push(this._buildGoalieDuelChapter(state, awayId, homeId, awayName, homeName));
      const firstSide = Math.random() < 0.5 ? 'left' : 'right';
      const s1 = addSpot(firstSide, 'skater', null);
      addSpot(firstSide === 'left' ? 'right' : 'left', 'skater', s1);
    } else if (pkg === 'three_skaters') {
      const firstSide = Math.random() < 0.5 ? 'left' : 'right';
      const secondSide = firstSide === 'left' ? 'right' : 'left';
      const s1 = addSpot(firstSide, 'skater', null);
      const s2 = addSpot(secondSide, 'skater', s1);
      addSpot(Math.random() < 0.5 ? firstSide : secondSide, 'skater', s2);
    } else if (pkg === 'home_goalie_first') {
      const gHome = addSpot('right', 'goalie', null);
      const sAway = addSpot('left', 'skater', gHome);
      addSpot('right', 'skater', sAway);
    } else {
      const gAway = addSpot('left', 'goalie', null);
      const sHome = addSpot('right', 'skater', gAway);
      addSpot('left', 'skater', sHome);
    }

    // 5. Brief Hometown Starting Lineup Player Introductions on the Arena Scoreboard!
    const chHometown = this._buildHometownIntrosChapter(state, homeId, homeName);

    // 6. Quick Skate-In to Center Ice & Opening Faceoff
    const chLineups = this._buildLineupsChapter(state, awayId, homeId, awayName, homeName);

    const chapters = [chSky, chFlavor, chMatchup, ...spotlightChapters, chHometown, chLineups];

    // Renumber CHAPTER X/N labels cleanly across all active chapters!
    const total = chapters.length;
    chapters.forEach((c, idx) => {
      c.chapterLabel = String(c.chapterLabel || '').replace(/^CHAPTER \d+\/\d+/, `CHAPTER ${idx + 1}/${total}`);
    });
    return chapters;
  }

  _buildHometownIntrosChapter(state, homeId, homeName) {
    const theme = getArenaTheme(homeId);
    const homeRoster = state.players.filter(p => p.team === 'right');
    const goalie = homeRoster.find(p => p.isGoalie || p.role === 'G');
    const defender = homeRoster.find(p => !p.isGoalie && p.role === 'D');
    const captain = homeRoster.find(p => !p.isGoalie && (p.isCaptain || p.role === 'C'));
    const forward = homeRoster.find(p => !p.isGoalie && p !== defender && p !== captain);

    // Traditional arena PA progression: Starting Goalie -> Defenseman -> Forward -> Hometown Captain!
    const introOrder = [goalie, defender, forward, captain].filter(Boolean);
    for (const p of homeRoster) {
      if (!introOrder.includes(p)) introOrder.push(p);
    }

    const gTxt = goalie ? `in goal number ${goalie.num || 1} ${goalie.name}` : '';
    const dTxt = defender ? `on defense number ${defender.num || 4} ${defender.name}` : '';
    const fTxt = forward ? `at forward number ${forward.num || 9} ${forward.name}` : '';
    const cTxt = captain ? `and captain number ${captain.num || 10} ${captain.name}` : '';
    const parts = [gTxt, dTxt, fTxt, cTxt].filter(Boolean);

    const pbpText = `Now your hometown ${homeName} starting lineup on the ${theme.arenaName} scoreboard — ${parts.join(', ')}!`;
    const colorText = `Look at their faces lighting up the big board above center ice as this home crowd roars for every starter!`;

    const starters = introOrder.map(p => ({
      id: p.id,
      num: p.num || 1,
      name: p.name,
      roleLabel: p.isGoalie || p.role === 'G'
        ? 'GOALIE'
        : (p.isCaptain || p.role === 'C' ? 'CAPTAIN' : (p.role === 'D' ? 'DEFENSE' : 'FORWARD'))
    }));

    return {
      kind: 'hometown_intros',
      focusSide: 'right',
      introOrder,
      chapterLabel: 'CHAPTER 8/9 • HOMETOWN PLAYER INTROS',
      minDuration: 7.6,
      turns: [
        { speaker: 'pbp', text: pbpText, delayAfter: 180 },
        { speaker: 'color', text: colorText, delayAfter: 200 }
      ],
      card: {
        type: 'hometown_intros',
        kicker: `HOMETOWN PLAYER INTRODUCTIONS • ${theme.arenaName.toUpperCase()}`,
        homeId,
        homeName,
        arenaName: theme.arenaName,
        activeIdx: 0,
        starters
      }
    };
  }

  _buildLockerRoomChapter(state, side, teamId, teamName, coachName) {
    const teamPlayers = state.players.filter(p => p.team === side && !p.isGoalie);
    const cap = teamPlayers.find(p => p.isCaptain) || teamPlayers[0];
    const capName = cap ? cap.name : 'the captain';
    const quotes = [
      'Own the center lane, win every board battle, and protect our crease!',
      'Fast puck support in transition — make them chase our speed all night!',
      'Stay disciplined, finish checks cleanly, and bury second-chance rebounds!'
    ];
    const focusQuote = quotes[Math.floor(Math.random() * quotes.length)];

    return {
      kind: 'locker_room_pre',
      focusSide: side,
      chapterLabel: 'CHAPTER 3/9 • ALL-ACCESS LOCKER ROOM',
      minDuration: 7.8,
      turns: [
        {
          speaker: 'pbp',
          text: `Exclusive all-access look inside the ${teamName} dressing room right before warmups, where Coach ${coachName} is going over final adjustments at the board!`,
          delayAfter: 210
        },
        {
          speaker: 'color',
          text: `Look at ${capName} and the whole unit locked in tapping their sticks — you can feel the focus in that room before they hit the tunnel.`
        }
      ],
      card: {
        type: 'locker_room',
        kicker: 'ALL-ACCESS LOCKER ROOM CAM • FINAL PRE-GAME BRIEFING',
        teamId,
        teamName,
        coachName,
        focusQuote
      }
    };
  }

  _buildSkyViewChapter(state, awayId, homeId, awayName, homeName) {
    const theme = getArenaTheme(homeId);
    const waterIds = new Set(['laketown', 'lindon', 'osgiliath', 'dale']);
    const dwarfIds = new Set(['moria', 'erebor', 'thorinshall', 'ironhills']);
    const elfIds = new Set(['lothlorien', 'rivendell', 'mirkwood']);
    let arrivalTail;
    if (waterIds.has(theme.id)) {
      arrivalTail = 'Look down on the lantern-lit piers — ferries and skiffs are docking as thousands of fans stream across the plaza into the gates!';
    } else if (dwarfIds.has(theme.id)) {
      arrivalTail = 'Look at the mountain tramways unloading along the stone plaza as waves of supporters march through the torch-lit gates!';
    } else if (elfIds.has(theme.id)) {
      arrivalTail = 'Supporters are streaming across the lantern bridges and pouring through the grand entrance gates right on cue!';
    } else {
      arrivalTail = 'Wagons and carriages are lined up along the torch-lit plaza as crowds of fans stream right through the front gates!';
    }
    return {
      kind: 'arena_skyview',
      focusSide: 'right',
      chapterLabel: 'CHAPTER 1/8 • ARENA SKY-CAM & FAN ARRIVALS',
      minDuration: 7.8,
      turns: [
        { speaker: 'pbp', text: theme.skyIntroPbp, delayAfter: 220 },
        { speaker: 'color', text: `${arrivalTail} ${theme.skyIntroColor}`, delayAfter: 260 }
      ],
      card: {
        type: 'arena_skyview',
        kicker: 'LIVE AERIAL SKY-CAM • FANS ARRIVING AT STADIUM GATES',
        homeId,
        arenaName: theme.arenaName,
        region: theme.region,
        capacity: theme.capacity,
        matchupLine: `${awayName} at ${homeName}`
      }
    };
  }

  _buildArenaInteriorChapter(state, homeId, homeName) {
    const theme = getArenaTheme(homeId);
    const mascotName = (theme.mascot && theme.mascot.name) || 'Home Mascot';
    const standLabel = (theme.food && theme.food.standLabel) || 'Arena Concessions';
    const sigFood = (theme.food && theme.food.signatureItem) || 'Local Arena Fare';
    const pbpLine = (theme.food && theme.food.interiorPbp) ||
      `Stepping inside ${theme.arenaName}, fans are filing down the aisles to their seats as ${homeName} mascot ${mascotName} gets this crowd buzzing!`;
    const colorLine = (theme.food && theme.food.interiorColor) ||
      `And plenty of supporters are grabbing ${sigFood} on the concourse before settling into their rows!`;

    return {
      kind: 'arena_interior',
      focusSide: 'right',
      chapterLabel: 'CHAPTER 2/8 • FANS TO SEATS, MASCOT & FARE',
      minDuration: 7.4,
      turns: [
        { speaker: 'pbp', text: pbpLine, delayAfter: 220 },
        { speaker: 'color', text: colorLine, delayAfter: 260 }
      ],
      card: {
        type: 'arena_interior',
        kicker: `INSIDE ${theme.arenaName.toUpperCase()} • FANS HEADING TO SEATS`,
        homeId,
        mascotName,
        standLabel,
        signatureFood: sigFood
      }
    };
  }

  _teamSummaryMetrics(state, side, teamId, rec) {
    const teamPlayers = state.players.filter(p => p.team === side);
    const avgOvr = Math.round(teamPlayers.reduce((s, p) => s + (p.overall || 84), 0) / Math.max(1, teamPlayers.length));

    if (rec && rec.gp > 0) {
      const gfPg = (rec.gf / rec.gp).toFixed(1);
      const gaPg = (rec.ga / rec.gp).toFixed(1);
      const gd = rec.gf - rec.ga;
      let badge = `${rec.conf || ''} #${rec.confRank || '-'}`.trim();
      let tone = 'neutral';
      if (rec.wins >= 2 && rec.losses === 0) {
        badge = 'HOT START';
        tone = 'good';
      } else if (gd >= 4) {
        badge = `+${gd} GOAL DIFF`;
        tone = 'good';
      } else if (rec.wins === 0 && rec.gp >= 2) {
        badge = 'SEEKING 1ST WIN';
        tone = 'bad';
      } else if (rec.ga / rec.gp >= 5.0) {
        badge = `${gaPg} GA/G ALLOWED`;
        tone = 'bad';
      }
      return {
        hasRecord: true,
        recordText: `${rec.record} (${rec.points} PTS)`,
        subText: `${gfPg} GF/G • ${gaPg} GA/G`,
        gd,
        gfPg: Number(gfPg),
        gaPg: Number(gaPg),
        badge,
        tone,
        avgOvr
      };
    }

    const skaters = teamPlayers.filter(p => !p.isGoalie);
    const goalie = teamPlayers.find(p => p.isGoalie);
    const offOvr = Math.round(skaters.reduce((s, p) => s + (p.overall || 84), 0) / Math.max(1, skaters.length));
    const gOvr = goalie ? (goalie.overall || 84) : 84;
    return {
      hasRecord: false,
      recordText: `${avgOvr} OVR RATING`,
      subText: `Skaters ${offOvr} • Goalie ${gOvr}`,
      gd: 0,
      gfPg: 0,
      gaPg: 0,
      badge: avgOvr >= 89 ? 'TITLE CONTENDER' : (avgOvr <= 81 ? 'UNDERDOG GRIT' : 'BALANCED CLUB'),
      tone: avgOvr >= 89 ? 'good' : (avgOvr <= 81 ? 'bad' : 'neutral'),
      avgOvr
    };
  }

  _buildMatchupChapter(state, awayId, homeId, awayName, homeName, aRec, hRec) {
    const aSum = this._teamSummaryMetrics(state, 'left', awayId, aRec);
    const hSum = this._teamSummaryMetrics(state, 'right', homeId, hRec);
    const banner = (state.gameMeta && state.gameMeta.seriesBanner) || 'MEHL BROADCAST';

    let pbpText;
    let colorText;

    if (state.gameMeta && state.gameMeta.isPlayoff && state.gameMeta.seriesBanner) {
      pbpText = `Down to the ice as warmups get underway — ${awayName} visiting ${homeName}, ${state.gameMeta.seriesBanner}!`;
      colorText = `Playoff intensity is already buzzing through the glass. Every loose puck in warmups has extra snap tonight.`;
    } else if (aSum.hasRecord && hSum.hasRecord) {
      const aSpoken = this._formatSpokenRecord(aRec.record);
      const hSpoken = this._formatSpokenRecord(hRec.record);
      pbpText = `Down at ice level for warmups — ${awayName} comes in at ${aSpoken}, taking on ${homeName} at ${hSpoken}.`;
      if (aSum.tone === 'bad' && hSum.tone === 'good') {
        colorText = `Contrast in fortunes right now. ${homeName} is rolling, while ${awayName} has been bleeding ${aSum.gaPg} goals a game and badly needs to tighten up.`;
      } else if (hSum.tone === 'bad' && aSum.tone === 'good') {
        colorText = `${awayName} enters red-hot, whereas ${homeName} is allowing ${hSum.gaPg} goals a night on home ice and desperately needs a response.`;
      } else if (aSum.tone === 'bad' && hSum.tone === 'bad') {
        colorText = `Both clubs have had defensive headaches early on — expect an urgent, high-event battle from the opening drop.`;
      } else {
        colorText = `Two quality lineups finishing up their half-ice drills — pace through the neutral zone will be electric tonight.`;
      }
    } else {
      pbpText = `Down inside the arena bowl for warmups as ${awayName} prepares to battle ${homeName}!`;
      if (Math.abs(aSum.avgOvr - hSum.avgOvr) >= 5) {
        const fav = aSum.avgOvr > hSum.avgOvr ? awayName : homeName;
        const dog = aSum.avgOvr > hSum.avgOvr ? homeName : awayName;
        colorText = `Around the league ${fav} is known as the deeper star-studded favorite, so ${dog} will need relentless structure and timely goaltending to pull the upset.`;
      } else {
        colorText = `Both clubs look crisp moving the puck in warmups — three-on-three space leaves nowhere to hide out there.`;
      }
    }

    return {
      kind: 'wide',
      focusSide: 'left',
      chapterLabel: 'CHAPTER 3/8 • ARENA WARMUPS',
      minDuration: 8.2,
      turns: [
        { speaker: 'pbp', text: pbpText, delayAfter: 220 },
        { speaker: 'color', text: colorText, delayAfter: 260 }
      ],
      card: {
        type: 'matchup',
        kicker: banner.toUpperCase(),
        title: 'PRE-GAME TALE OF THE TAPE',
        away: {
          teamId: awayId,
          name: awayName,
          primaryStat: aSum.recordText,
          secondaryStat: aSum.subText,
          badge: aSum.badge,
          tone: aSum.tone
        },
        home: {
          teamId: homeId,
          name: homeName,
          primaryStat: hSum.recordText,
          secondaryStat: hSum.subText,
          badge: hSum.badge,
          tone: hSum.tone
        }
      }
    };
  }

  _buildCoachesChapter(state, awayName, homeName, awayCoach, homeCoach, aRec, hRec) {
    const awayId = state.matchup.left;
    const homeId = state.matchup.right;
    const aSum = this._teamSummaryMetrics(state, 'left', awayId, aRec);
    const hSum = this._teamSummaryMetrics(state, 'right', homeId, hRec);

    const fmtDiff = gd => (gd > 0 ? `+${gd}` : `${gd}`);

    const aCoachLine = aSum.hasRecord
      ? `${aRec.record} • Diff ${fmtDiff(aSum.gd)}`
      : `Club Rating: ${aSum.avgOvr} OVR`;
    const hCoachLine = hSum.hasRecord
      ? `${hRec.record} • Diff ${fmtDiff(hSum.gd)}`
      : `Club Rating: ${hSum.avgOvr} OVR`;

    const aNote = aSum.tone === 'bad'
      ? 'Demanding cleaner slot coverage'
      : (aSum.tone === 'good' ? 'Riding early-season momentum' : 'Preaching quick transition');
    const hNote = hSum.tone === 'bad'
      ? 'Looking to stop defensive leaks'
      : (hSum.tone === 'good' ? 'Benches locked in & confident' : 'Emphasizing net-front traffic');

    const pbpText = `Look behind the benches — ${awayCoach} for ${awayName} across from ${homeCoach} leading ${homeName}.`;
    let colorText;
    if (aSum.hasRecord && aSum.gd <= -5) {
      colorText = `${awayCoach} cannot be happy with a minus ${Math.abs(aSum.gd)} goal differential so far. Expect a much tighter defensive leash tonight.`;
    } else if (hSum.hasRecord && hSum.gd <= -5) {
      colorText = `${homeCoach} has seen way too many odd-man rushes lately at minus ${Math.abs(hSum.gd)}. Adjusting their zone support is priority number one.`;
    } else if (aSum.hasRecord && aSum.gd >= 4) {
      colorText = `${awayCoach} has ${awayName} humming at plus ${aSum.gd}, and ${homeCoach} knows they cannot trade careless turnovers with them.`;
    } else if (hSum.hasRecord && hSum.gd >= 4) {
      colorText = `${homeCoach} has ${homeName} firing on all cylinders at plus ${hSum.gd} — huge tactical test for ${awayCoach} tonight.`;
    } else {
      colorText = `Two very different coaching personalities behind the glass — watch how quickly they toggle between man coverage and zone protection.`;
    }

    return {
      kind: 'coaches',
      focusSide: 'right',
      chapterLabel: 'CHAPTER 4/8 • BEHIND THE BENCHES',
      minDuration: 8.0,
      turns: [
        { speaker: 'pbp', text: pbpText, delayAfter: 220 },
        { speaker: 'color', text: colorText, delayAfter: 260 }
      ],
      card: {
        type: 'coaches',
        kicker: 'COACHING MATCHUP • FAR-SIDE BENCHES',
        title: `${awayCoach.toUpperCase()}  vs  ${homeCoach.toUpperCase()}`,
        away: {
          teamId: awayId,
          coachName: awayCoach,
          teamName: awayName,
          statLine: aCoachLine,
          note: aNote,
          tone: aSum.tone
        },
        home: {
          teamId: homeId,
          coachName: homeCoach,
          teamName: homeName,
          statLine: hCoachLine,
          note: hNote,
          tone: hSum.tone
        }
      }
    };
  }

  _pickTeamSpotlight(state, side, otherPick, opts = {}) {
    const ctx = (state.gameMeta && state.gameMeta.commentaryContext) || {};
    const curStatsMap = ctx.playerSeasonStats || {};
    const priorStatsMap = ctx.priorSeasonStats || {};
    const priorLabel = ctx.priorSeasonLabel || 'Prior Season';
    const recentHeadlines = Array.isArray(ctx.recentHeadlines) ? ctx.recentHeadlines : [];

    const teamId = state.matchup[side];
    const teamName = state.teamNames[side];
    const roleFilter = opts.roleFilter || 'any';
    const excludeIds = opts.excludeIds || new Set();
    let players = state.players.filter(p => p.team === side && !excludeIds.has(p.id));
    if (roleFilter === 'goalie') {
      players = players.filter(p => p.isGoalie);
    } else if (roleFilter === 'skater') {
      players = players.filter(p => !p.isGoalie);
    }
    if (players.length === 0) {
      players = state.players.filter(p => p.team === side);
    }

    // Check recent game headlines for this club so announcers can reference recent play naturally
    const clubTokens = teamName.toLowerCase().split(/\s+/).filter(w => w.length >= 4);
    const recentClubLine = recentHeadlines.slice().reverse().find(ln => {
      const low = String(ln).toLowerCase();
      return clubTokens.some(tok => low.includes(tok));
    }) || '';
    const clubWonRecent = Boolean(recentClubLine) && clubTokens.some(tok => {
      const low = recentClubLine.toLowerCase();
      const idxW = low.indexOf('wins');
      const idxT = low.indexOf(tok);
      return idxT >= 0 && idxW >= 0 && idxT < idxW;
    });

    const otherWasGoalie = Boolean(otherPick && otherPick.spotlightPlayer && otherPick.spotlightPlayer.isGoalie);
    const otherTone = otherPick && otherPick.card ? otherPick.card.tone : null;

    const candidates = [];

    const pl = (n, s, pPlural) => `${n} ${Number(n) === 1 ? s : pPlural}`;

    // Build league-wide goalie SV% leaderboard from season stats so announcers compare netminders to peers!
    const hasCurGoalies = Object.values(curStatsMap).some(s => s && s.gp > 0 && (s.shotsAgainst > 0 || s.saves > 0));
    const leaguePoolMap = hasCurGoalies ? curStatsMap : priorStatsMap;
    const leagueGoalieRanks = [];
    for (const [k, st] of Object.entries(leaguePoolMap)) {
      if (!st || !(st.gp > 0) || !((st.shotsAgainst || 0) > 0 || (st.saves || 0) > 0)) continue;
      const gSv = Number(st.savePct) || (st.shotsAgainst > 0 ? st.saves / st.shotsAgainst : 0);
      if (gSv > 0) leagueGoalieRanks.push({ id: k.toLowerCase(), svPct: gSv, gp: st.gp });
    }
    leagueGoalieRanks.sort((a, b) => b.svPct - a.svPct || b.gp - a.gp);
    const oppGoalie = state.players.find(o => o.team !== side && o.isGoalie) || null;
    const oppGoalieId = oppGoalie ? String(oppGoalie.player_id || '').toLowerCase() : '';
    const oppGoalieSt = oppGoalieId ? (curStatsMap[oppGoalieId] && curStatsMap[oppGoalieId].gp > 0 ? curStatsMap[oppGoalieId] : priorStatsMap[oppGoalieId]) : null;
    const oppSvPct = oppGoalieSt && oppGoalieSt.gp > 0
      ? (Number(oppGoalieSt.savePct) || (oppGoalieSt.shotsAgainst > 0 ? oppGoalieSt.saves / oppGoalieSt.shotsAgainst : 0))
      : 0;

    for (const p of players) {
      const pid = String(p.player_id || '').toLowerCase();
      const cur = curStatsMap[pid] || null;
      const prior = priorStatsMap[pid] || null;
      const activeSt = (cur && cur.gp > 0) ? cur : ((prior && prior.gp > 0) ? prior : null);
      const statScope = (cur && cur.gp > 0) ? 'SEASON STATS' : ((prior && prior.gp > 0) ? `${priorLabel.toUpperCase()} STATS` : 'SCOUTING REPORT');
      const isPrior = !(cur && cur.gp > 0) && Boolean(prior && prior.gp > 0);
      const ovr = p.overall || 84;
      const isKnownStar = ovr >= 90;
      const isKnownUnderdog = ovr <= 80;

      if (p.isGoalie) {
        let score = 5.0;
        let tone = 'neutral';
        let badge = isKnownStar ? 'STAR NETMINDER' : (isKnownUnderdog ? 'UNDERDOG IN NET' : 'STARTING GOALIE');
        let pbpText = '';
        let colorText = '';
        let statsTiles = [];

        if (activeSt && activeSt.gp > 0) {
          const svPct = Number(activeSt.savePct) || (activeSt.shotsAgainst > 0 ? activeSt.saves / activeSt.shotsAgainst : 0);
          const gaa = Number(activeSt.gaa) || (activeSt.gp > 0 ? activeSt.goalsAgainst / activeSt.gp : 0);
          const svStr = fmtSvPct(svPct);
          const scopePhrase = isPrior ? `last season` : `this season`;

          const totalRanked = leagueGoalieRanks.length;
          const rankPos = totalRanked >= 3 ? (leagueGoalieRanks.findIndex(g => g.id === pid) + 1) : 0;

          statsTiles = [
            { label: 'GP', value: `${activeSt.gp}` },
            { label: 'SAVE %', value: svStr },
            { label: rankPos > 0 ? 'MEHL RANK' : 'GAA', value: rankPos > 0 ? `#${rankPos} OF ${totalRanked}` : gaa.toFixed(2) },
            { label: 'SV / SA', value: `${activeSt.saves}/${activeSt.shotsAgainst || activeSt.saves}` }
          ];

          if (svPct >= 0.925 || (rankPos === 1 && svPct >= 0.905)) {
            score = 13.0;
            tone = 'good';
            badge = rankPos === 1
              ? `#1 IN MEHL • ${svStr} SV%`
              : (rankPos > 0 && rankPos <= 3 ? `TOP ${rankPos} IN MEHL • ${svStr} SV%` : `LEAGUE-ELITE • ${svStr} SV%`);
            const rankPhrase = rankPos === 1
              ? `, pacing every single goaltender across the league`
              : (rankPos > 0 && rankPos <= 4 ? `, ranking number ${rankPos} among all starters across the league` : `, outperforming almost every other goaltender in Middle-earth`);
            pbpText = `In the ${teamName} crease, ${p.name} has been sensational ${scopePhrase} with a ${svStr} save percentage${rankPhrase}.`;
            colorText = isKnownUnderdog
              ? `What a surprise story — ${p.name} was never billed as a headline star, yet is outplaying nearly every big-name netminder in the league right now!`
              : (oppGoalie && oppSvPct > 0 && svPct - oppSvPct >= 0.025
                ? `Compared to ${oppGoalie.name}'s ${fmtSvPct(oppSvPct)} mark at the other end, ${p.name} gives ${teamName} a clear statistical edge in the crease tonight.`
                : `Right up there with the stingiest goaltenders in all of Middle-earth — shooters have to earn every single inch.`);
          } else if (svPct >= 0.900) {
            score = 9.0;
            tone = 'good';
            badge = (rankPos > 0 && rankPos <= Math.ceil(totalRanked * 0.5))
              ? `UPPER TIER • ${svStr} SV%`
              : `SOLID STARTER • ${svStr} SV%`;
            const peerNote = rankPos > 0 && totalRanked >= 5
              ? `sitting number ${rankPos} among the league's ${totalRanked} starters`
              : `stacking up well against starting netminders around the league`;
            pbpText = `Getting loose in the ${teamName} crease is ${p.name}, posting a dependable ${svStr} save percentage across ${pl(activeSt.gp, 'game', 'games')} ${scopePhrase} — ${peerNote}.`;
            colorText = isKnownUnderdog
              ? `Holding ground ahead of plenty of bigger names around the league — much steadier than critics expected coming in.`
              : (oppGoalie && oppSvPct > 0 && Math.abs(svPct - oppSvPct) < 0.015
                ? `Almost dead even with ${oppGoalie.name} across the ice, so this goaltending duel could come down to one late deflection.`
                : `Giving ${teamName} reliable upper-half goaltending compared to the rest of the league.`);
          } else if (svPct > 0) {
            score = 12.6;
            tone = 'bad';
            badge = `TRAILING PEERS • ${svStr} SV%`;
            const trailNote = rankPos > 0 && totalRanked >= 5 && rankPos >= totalRanked - 3
              ? `near the bottom of the league's goaltending ranks`
              : `trailing most other starters across the league`;
            pbpText = `Between the pipes for ${teamName}, ${p.name} is looking to climb the leaderboard ${scopePhrase}, currently ${trailNote} with a ${svStr} save percentage.`;
            colorText = isKnownStar
              ? `Given ${p.name}'s reputation as one of the premier goalies in Middle-earth, lagging behind peers around the league is a surprise — expect a fierce bounce-back tonight.`
              : (oppGoalie && oppSvPct >= 0.905
                ? `Going head-to-head against ${oppGoalie.name}'s ${fmtSvPct(oppSvPct)} mark at the other end, ${p.name} will need a couple clean early stops to match that pace.`
                : `When your save numbers trail the rest of the league's starters, your defense has to clear second chances in a hurry.`);
          } else {
            score = 7.5;
            tone = 'neutral';
            badge = `STEADY • ${svStr} SV%`;
            pbpText = `Getting loose in the ${teamName} crease is ${p.name} across ${pl(activeSt.gp, 'appearance', 'appearances')} ${scopePhrase}.`;
            colorText = `Solid lateral push from post to post in warmups — rebound control around the slot will be crucial tonight.`;
          }
        } else {
          statsTiles = [
            { label: 'TIER', value: isKnownStar ? 'ELITE STAR' : (isKnownUnderdog ? 'UNDERDOG' : 'PROVEN') },
            { label: 'GLOVE/PAD', value: `${Math.round((p.reflex || 0.8) * 99)}` },
            { label: 'POSITION', value: 'GOALIE' },
            { label: 'SWEATER', value: `#${p.num || 1}` }
          ];
          if (pid === 'fili') {
            score = 11.8;
            tone = 'good';
            badge = `ACROBATIC PHENOM`;
            pbpText = `All eyes on the ${teamName} crease — Fili is widely considered the premier goaltender in all of Middle-earth!`;
            colorText = `His positioning can get loose and adventurous at times, yet his blinding speed and athleticism erase mistakes nobody else could recover from.`;
          } else if (ovr >= 88) {
            score = 9.5;
            tone = 'good';
            badge = `ACCLAIMED NETMINDER`;
            pbpText = `Focusing on the ${teamName} crease — ${p.name} comes in widely respected as one of the top netminders in the game.`;
            colorText = `Quick glove hand and calm presence. Beating ${p.name} clean from distance rarely works.`;
          } else if (ovr <= 81) {
            score = 9.8;
            tone = 'bad';
            badge = `UNDERDOG TEST IN NET`;
            pbpText = `Big test ahead for ${p.name} in the ${teamName} net tonight against some serious offensive firepower.`;
            colorText = `Not known around the league as a headline star in goal, so ${teamName}'s defenders have to clear the porch and limit rebounds.`;
          } else {
            score = 6.8;
            pbpText = `${p.name} takes warmup shots in the ${teamName} crease, known around the league as a steady, dependable starter.`;
            colorText = `Tracking the puck cleanly through traffic during drills — early confidence is everything for a goaltender.`;
          }
        }

        if (!otherWasGoalie) score += 1.8;
        if (otherTone && tone !== 'neutral' && tone !== otherTone) score += 1.4;

        candidates.push({
          player: p,
          score,
          tone,
          badge,
          statScope,
          statsTiles,
          pbpText,
          colorText
        });
      } else {
        // Skater evaluation (Good or Bad + Reputation vs. Performance!)
        let score = 5.5;
        let tone = 'neutral';
        const styleLbl = PLAYER_STYLE_LABELS[p.style] || 'Balanced';
        let badge = `${p.hand || 'R'} SHOT • ${styleLbl.toUpperCase()}`;
        let pbpText = '';
        let colorText = '';
        let statsTiles = [];

        if (activeSt && activeSt.gp > 0) {
          const shPct = activeSt.shots > 0 ? activeSt.goals / activeSt.shots : 0;
          const ptsPg = activeSt.points / activeSt.gp;
          const scopePhrase = isPrior ? `last season` : `this season`;

          statsTiles = [
            { label: 'GP', value: `${activeSt.gp}` },
            { label: 'GOALS', value: `${activeSt.goals}` },
            { label: 'ASSISTS', value: `${activeSt.assists}` },
            { label: 'PTS (SH%)', value: `${activeSt.points} (${fmtPct(shPct)})` }
          ];

          if (ptsPg >= 2.2 || activeSt.goals >= 4 || activeSt.points >= 7) {
            score = 13.2;
            tone = 'good';
            badge = `ON FIRE • ${activeSt.points} PTS IN ${activeSt.gp} GP`;
            pbpText = `Watch ${p.name} wheeling for ${teamName} — ${pl(activeSt.goals, 'goal', 'goals')} and ${pl(activeSt.points, 'point', 'points')} in ${pl(activeSt.gp, 'game', 'games')} ${scopePhrase}!`;
            colorText = isKnownUnderdog
              ? `Nobody saw this coming! ${p.name} is not usually talked about among the league's top stars, making this scoring tear a huge surprise!`
              : (isKnownStar
                ? `Everybody knows ${p.name} is one of the premier talents in Middle-earth, and this torrid pace is living up to every bit of that reputation.`
                : `Everything ${p.name} touches is turning into offense right now.`);
          } else if (activeSt.goals === 0 && (activeSt.shots >= 5 || ovr >= 86)) {
            score = 12.8;
            tone = 'bad';
            badge = `COLD STREAK • 0G ON ${activeSt.shots} SOG`;
            pbpText = `Keep an eye on ${p.name} for ${teamName} — still searching for a goal ${scopePhrase} despite ${pl(activeSt.shots, 'shot', 'shots')} on net.`;
            colorText = isKnownStar
              ? `Shocking drought given how gifted everyone knows ${p.name} is — a player of that caliber will not stay quiet much longer.`
              : `Gripping the stick a little tight lately. ${teamName} really needs ${p.name} to crash the slot and cash in a rebound tonight.`;
          } else if (activeSt.shots >= 14 && shPct < 0.09) {
            score = 12.2;
            tone = 'bad';
            badge = `SNAKEBITTEN • ${fmtPct(shPct)} SH%`;
            pbpText = `${p.name} has fired ${pl(activeSt.shots, 'shot', 'shots')} ${scopePhrase} for ${teamName}, converting just ${fmtPct(shPct)} for ${pl(activeSt.goals, 'goal', 'goals')}.`;
            colorText = `Generating plenty of looks, just fighting the puck around the iron. Let us see if warmups dial that accuracy back in.`;
          } else if (activeSt.points === 0 && activeSt.gp >= 1) {
            score = 11.4;
            tone = 'bad';
            badge = `HELD SCORELESS • 0 PTS`;
            pbpText = `${p.name} enters tonight still looking to get on the scoresheet for ${teamName} after going pointless through ${pl(activeSt.gp, 'game', 'games')}.`;
            colorText = isKnownStar
              ? `Very uncharacteristic quiet stretch for a marquee star of ${p.name}'s reputation — watch out for a statement game tonight.`
              : `Quiet start so far — skating with extra jump in warmups trying to spark something early.`;
          } else {
            score = 8.4;
            tone = ptsPg >= 1.5 ? 'good' : 'neutral';
            badge = `${activeSt.goals}G ${activeSt.assists}A • ${ptsPg.toFixed(2)} PPG`;
            pbpText = `Spotlighting ${p.name} for ${teamName} — ${pl(activeSt.goals, 'goal', 'goals')}, ${pl(activeSt.assists, 'assist', 'assists')}, and ${pl(activeSt.shots || 0, 'shot', 'shots')} across ${pl(activeSt.gp, 'game', 'games')} ${scopePhrase}.`;
            colorText = `Averaging ${ptsPg.toFixed(2)} points a night with a ${p.hand === 'L' ? 'left' : 'right'}-handed ${styleLbl.toLowerCase()} game${recentClubLine ? (clubWonRecent ? ` — riding strong momentum off ${teamName}'s recent win.` : ` — looking to spark a bounce-back tonight.`) : '.'}`;
          }
          // Append a 5th rich tile or prior-season trajectory when available
          if (statsTiles.length >= 4 && activeSt.gp > 0) {
            statsTiles[3] = { label: 'PPG / SH%', value: `${ptsPg.toFixed(2)} • ${fmtPct(shPct)}` };
          }
          if (!isPrior && prior && prior.gp > 0 && cur && cur.gp >= 2) {
            const prevPpg = prior.points / prior.gp;
            if (ptsPg - prevPpg >= 0.45) {
              colorText += ` That scoring pace is well up from ${priorLabel}'s ${prevPpg.toFixed(2)} points per game!`;
            } else if (prevPpg - ptsPg >= 0.45) {
              colorText += ` Still chasing ${priorLabel}'s ${prevPpg.toFixed(2)} point-per-game clip.`;
            }
          }
        } else {
          statsTiles = [
            { label: 'REPUTATION', value: ovr >= 92 ? 'SUPERSTAR' : (ovr <= 79 ? 'UNDERDOG' : 'REGULAR') },
            { label: 'STYLE', value: styleLbl.toUpperCase() },
            { label: 'SHOOTS', value: p.hand === 'L' ? 'LEFT' : 'RIGHT' },
            { label: 'SWEATER', value: `#${p.num || 9}` }
          ];
          if (ovr >= 92) {
            score = 11.5;
            tone = 'good';
            badge = `SUPERSTAR THREAT`;
            pbpText = `Player to watch in ${teamName} warmups: number ${p.num || 9}, ${p.name}, widely known as one of the premier superstars in the league.`;
            colorText = `Dynamic ${styleLbl.toLowerCase()} instincts with a ${p.hand === 'L' ? 'left' : 'right'}-handed release — leave ${p.name} alone in the slot and the red light goes on.`;
          } else if (ovr <= 79) {
            score = 11.2;
            tone = 'bad';
            badge = `SCRAPPY UNDERDOG`;
            pbpText = `Interesting matchup test for ${teamName}'s ${p.name}, viewed around the league as a scrappy underdog entering tonight's action.`;
            colorText = `Nobody expects flashy highlight-reel magic, yet ${p.name} loves proving doubters wrong with pure hustle on the forecheck.`;
          } else {
            score = 7.8;
            pbpText = `Watching ${p.name} loosen up for ${teamName} — respected across the league as a skilled ${styleLbl.toLowerCase()} shooting ${p.hand === 'L' ? 'left' : 'right'}.`;
            colorText = `Crisp edges through the warmup cones. Look for ${p.name} to hunt open ice off the rush.`;
          }
        }

        if (otherWasGoalie) score += 0.8;
        if (otherTone && tone !== 'neutral' && tone !== otherTone) score += 1.2;

        candidates.push({
          player: p,
          score,
          tone,
          badge,
          statScope,
          statsTiles,
          pbpText,
          colorText
        });
      }
    }

    // Wide randomization jitter so broadcasts rotate naturally across goalies, captains, forwards, and defensemen!
    for (const c of candidates) {
      c._roll = c.score + Math.random() * 6.5;
    }
    candidates.sort((a, b) => b._roll - a._roll);
    const chosen = candidates[0];
    const sideTitle = side === 'left' ? 'AWAY PLAYER SPOTLIGHT' : 'HOME PLAYER SPOTLIGHT';
    const roleLabel = chosen.player.isGoalie
      ? `#${chosen.player.num || 1} Goalie`
      : `#${chosen.player.num || 9} ${chosen.player.role} • Shoots ${chosen.player.hand === 'L' ? 'L' : 'R'} • ${PLAYER_STYLE_LABELS[chosen.player.style] || 'Balanced'}`;

    return {
      kind: 'spotlight',
      focusSide: side,
      spotlightPlayer: chosen.player,
      chapterLabel: `CHAPTER 4/8 • ${sideTitle}`,
      minDuration: 8.6,
      turns: [
        { speaker: 'pbp', text: chosen.pbpText, delayAfter: 190 },
        { speaker: 'color', text: chosen.colorText, delayAfter: 210 }
      ],
      card: {
        type: 'spotlight',
        tone: chosen.tone,
        kicker: `${teamName.toUpperCase()} • ${chosen.statScope}`,
        playerName: `#${chosen.player.num || ''} ${chosen.player.name}`.trim(),
        roleLine: roleLabel,
        teamId,
        teamName,
        badge: chosen.badge,
        tiles: chosen.statsTiles
      }
    };
  }

  _buildGoalieDuelChapter(state, awayId, homeId, awayName, homeName) {
    const ctx = (state.gameMeta && state.gameMeta.commentaryContext) || {};
    const curStatsMap = ctx.playerSeasonStats || {};
    const priorStatsMap = ctx.priorSeasonStats || {};
    const awayGoalie = state.players.find(p => p.team === 'left' && p.isGoalie);
    const homeGoalie = state.players.find(p => p.team === 'right' && p.isGoalie);

    const resolveG = g => {
      if (!g) return { name: 'Goalie', svStr: '.900', gaaStr: '2.50', gp: 0, so: 0, svPct: 0.9, hasStats: false };
      const pid = String(g.player_id || '').toLowerCase();
      const cur = curStatsMap[pid];
      const prior = priorStatsMap[pid];
      const st = (cur && cur.gp > 0) ? cur : ((prior && prior.gp > 0) ? prior : null);
      if (st && st.gp > 0) {
        const svPct = Number(st.savePct) || (st.shotsAgainst > 0 ? st.saves / st.shotsAgainst : 0);
        const gaa = Number(st.gaa) || (st.gp > 0 ? st.goalsAgainst / st.gp : 0);
        return {
          name: `#${g.num || 1} ${g.name}`,
          rawName: g.name,
          svStr: fmtSvPct(svPct),
          gaaStr: gaa.toFixed(2),
          gp: st.gp,
          so: st.shutouts || 0,
          saves: st.saves || 0,
          sa: st.shotsAgainst || 0,
          svPct,
          hasStats: true,
          isPrior: !(cur && cur.gp > 0)
        };
      }
      return {
        name: `#${g.num || 1} ${g.name}`,
        rawName: g.name,
        svStr: `${g.overall || 85} OVR`,
        gaaStr: 'READY',
        gp: 0,
        so: 0,
        svPct: (g.overall || 85) / 100,
        hasStats: false,
        isPrior: false
      };
    };

    const ag = resolveG(awayGoalie);
    const hg = resolveG(homeGoalie);

    let pbpText;
    let colorText;
    if (ag.hasStats && hg.hasStats) {
      pbpText = `Goaltending matchup to watch tonight — ${ag.rawName} at ${ag.svStr} with a ${ag.gaaStr} goals-against average facing ${hg.rawName} at ${hg.svStr} and ${hg.gaaStr}!`;
      if (Math.abs(ag.svPct - hg.svPct) >= 0.025) {
        const edge = ag.svPct > hg.svPct ? ag : hg;
        const chase = ag.svPct > hg.svPct ? hg : ag;
        colorText = `${edge.rawName} owns the stronger numbers coming in${edge.so > 0 ? ` with ${edge.so} shutout${edge.so === 1 ? '' : 's'} already` : ''}, so ${chase.rawName} will need sharp rebound control early.`;
      } else {
        colorText = `Virtually neck-and-neck statistically between the pipes — expect every screened point shot and cross-crease pass to be huge tonight.`;
      }
    } else {
      pbpText = `Crease check at both ends — ${ag.rawName} guarding the ${awayName} net against ${hg.rawName} for ${homeName}!`;
      colorText = `Both netminders looking crisp tracking pucks through warmups — whichever goalie settles in first could steal two points tonight.`;
    }

    return {
      kind: 'shooting_drills',
      focusSide: 'left',
      chapterLabel: 'CHAPTER 4/8 • GOALTENDING MATCHUP',
      minDuration: 8.8,
      turns: [
        { speaker: 'pbp', text: pbpText, delayAfter: 190 },
        { speaker: 'color', text: colorText, delayAfter: 210 }
      ],
      card: {
        type: 'matchup',
        kicker: 'BETWEEN THE PIPES • HEAD-TO-HEAD GOALIE STATS',
        title: 'GOALTENDING DUEL',
        away: {
          teamId: awayId,
          name: ag.name,
          primaryStat: ag.hasStats ? `${ag.svStr} SV% • ${ag.gaaStr} GAA` : ag.svStr,
          secondaryStat: ag.hasStats ? `${ag.gp} GP • ${ag.saves}/${ag.sa} SV${ag.so > 0 ? ` • ${ag.so} SO` : ''}` : awayName,
          badge: ag.hasStats && ag.svPct >= 0.915 ? 'HOT CREASE' : 'STARTER',
          tone: ag.hasStats ? (ag.svPct >= 0.910 ? 'good' : (ag.svPct < 0.880 ? 'bad' : 'neutral')) : 'neutral'
        },
        home: {
          teamId: homeId,
          name: hg.name,
          primaryStat: hg.hasStats ? `${hg.svStr} SV% • ${hg.gaaStr} GAA` : hg.svStr,
          secondaryStat: hg.hasStats ? `${hg.gp} GP • ${hg.saves}/${hg.sa} SV${hg.so > 0 ? ` • ${hg.so} SO` : ''}` : homeName,
          badge: hg.hasStats && hg.svPct >= 0.915 ? 'HOT CREASE' : 'STARTER',
          tone: hg.hasStats ? (hg.svPct >= 0.910 ? 'good' : (hg.svPct < 0.880 ? 'bad' : 'neutral')) : 'neutral'
        }
      }
    };
  }

  _buildLineupsChapter(state, awayId, homeId, awayName, homeName) {
    const fmtLine = side =>
      state.players
        .filter(p => p.team === side)
        .map(p => `#${p.num} ${p.name} (${p.role})`)
        .join(' • ');

    const refs = Array.isArray(state.referees) && state.referees.length >= 2 ? state.referees : null;
    let colorLine = `Sticks down at the center dot — let us drop the puck!`;
    if (refs) {
      if (refs[0].type === 'wizard') {
        colorLine = `Watch your discipline tonight — Wizard Referees ${refs[0].name} and ${refs[1].name} have their staffs ready to call penalties with lightning!`;
      } else {
        colorLine = `Referees ${refs[0].name} and ${refs[1].name} are in stripes for tonight's tilt — sticks down at center ice!`;
      }
    }

    return {
      kind: 'lineups',
      focusSide: 'left',
      chapterLabel: 'CHAPTER 8/8 • STARTING LINEUPS',
      minDuration: 6.6,
      turns: [
        { speaker: 'pbp', text: `Warmups are complete — ${awayName} and ${homeName} gliding to center ice for the opening faceoff!`, delayAfter: 200 },
        { speaker: 'color', text: colorLine, delayAfter: 200 }
      ],
      card: {
        type: 'lineups',
        kicker: 'OPENING 3v3 LINEUPS • CENTER ICE',
        title: `${awayName.toUpperCase()}  at  ${homeName.toUpperCase()}`,
        away: {
          teamId: awayId,
          name: awayName,
          lineup: fmtLine('left')
        },
        home: {
          teamId: homeId,
          name: homeName,
          lineup: fmtLine('right')
        }
      }
    };
  }
}
