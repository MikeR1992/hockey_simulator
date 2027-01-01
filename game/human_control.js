// ============================================================================
// game/human_control.js — maps controller intents onto on-ice skaters
// ----------------------------------------------------------------------------
// Slots: one per active controller (local or networked) that is assigned to a
// team. Each slot either follows the puck ("auto": controls the team's puck
// carrier, otherwise the best-positioned skater, with manual switching) or is
// locked to a specific skater id.
//
// Usage (host only — guests just render `p.humanCtrl` from snapshots):
//   director.setSlots([{ key, label, color, side: 'left'|'right', lockId: null|'L2', name }])
//   director.setIntent(key, cur)            // every frame per device
//   director.beginFrame(state, rawDt)       // once per frame: assignment + button edges
//   stepSimulation(state, dt, { ..., onHumanControl: director.onHumanControl })
//
// Goalies always stay AI-controlled. AI-only games never set `humanCtrl`, so
// headless/sim balance is untouched.
// ============================================================================

import { BTN, EMPTY_INTENT } from './input.js';
import { executeShot, executePass, isPlayerUnavailable, getOpponentGoalX, getEffectiveSkill, clamp, isDefenderBackskating } from '../ai.js';
import { assignPuckTo, ensurePlayerGameStats } from '../physics.js';

export const SLOT_COLORS = ['#38bdf8', '#f87171', '#4ade80', '#facc15', '#c084fc', '#fb923c', '#f472b6', '#2dd4bf'];

const SLAP_HOLD_THRESHOLD = 0.2; // seconds RB must be held before it becomes a slapshot windup
const SLAP_FULL_CHARGE = 0.45;
const PASS_TAP_THRESHOLD = 0.09; // quick click <= 0.09s fires at exact baseline 1.0x pass speed
const PASS_FULL_CHARGE = 1.0;    // ~1.0s hold charges up to full bullet-pass speed
const ACTION_TTL = 0.3;

function down(intent, bit) { return Boolean(intent && (intent.btn & bit)); }
function passDown(intent) { return Boolean(intent && ((intent.btn & BTN.RT) || (intent.rt || 0) > 0.48)); }

export class HumanControlDirector {
  constructor() {
    this.slots = [];
    this.byKey = new Map();
    this._inAssign = false;
    this._puckAssignHook = (_pl, st) => {
      if (this.slots.length && st && st.players) this._assign(st);
    };
    this.onHumanPreStep = state => {
      if (this.slots.length && state && state.players) this._assign(state);
    };
    this.onHumanControl = (state, dt, onLog) => this._applyStep(state, dt, onLog);
    this.onEvent = null; // optional (type, slot, info) => void  e.g. for rumble
  }

  get active() { return this.slots.length > 0; }

  setSlots(defs = []) {
    const next = [];
    const nextMap = new Map();
    defs.forEach((def, i) => {
      if (!def || (def.side !== 'left' && def.side !== 'right')) return;
      const prev = this.byKey.get(def.key);
      const slot = prev || {
        key: def.key,
        cur: { ...EMPTY_INTENT },
        prev: { ...EMPTY_INTENT },
        controlledId: null,
        actions: [],
        rbHeld: 0,
        bHeld: 0,
        slapCharging: false,
        slapCharge: 0,
        passArmed: false,
        passHeld: 0,
        passCharge: 0,
        rsWindup: false,
        rsWindupGrace: 0,
        rsSlapCharge: 0,
        rsShotLatch: false,
        rsWasCentered: true,
        switchCooldown: 0,
        liftCooldown: 0,
        pokeCooldown: 0,
        tempLockId: null
      };
      const nextLockId = def.lockId || null;
      if (prev && (prev.side !== def.side || prev.lockId !== nextLockId)) {
        slot.tempLockId = null;
        if (prev.side !== def.side) slot.controlledId = null;
      }
      slot.label = def.label || `P${i + 1}`;
      slot.color = def.color || SLOT_COLORS[i % SLOT_COLORS.length];
      slot.side = def.side;
      slot.lockId = nextLockId;
      slot.name = def.name || slot.label;
      slot.owner = def.owner || 'local';
      slot.viewBasis = def.viewBasis || (prev && prev.viewBasis) || 'side';
      slot.camDir = def.camDir || (def.side === 'left' ? 1 : -1);
      next.push(slot);
      nextMap.set(slot.key, slot);
    });
    this.slots = next;
    this.byKey = nextMap;
  }

  setSlotViewBasis(key, viewBasis) {
    const slot = this.byKey.get(key);
    if (slot) slot.viewBasis = viewBasis === 'end' ? 'end' : 'side';
  }

  _stickToWorld(slot, sx, sy) {
    if (slot && slot.viewBasis === 'end') {
      const d = slot.camDir < 0 ? -1 : 1;
      return [-sy * d, sx * d];
    }
    return [sx, sy];
  }

  clear(state) {
    this.slots = [];
    this.byKey.clear();
    if (state) {
      if (state._onPuckAssigned === this._puckAssignHook) state._onPuckAssigned = null;
      if (state.players) for (const p of state.players) this._release(p);
    }
  }

  setIntent(key, intent) {
    const slot = this.byKey.get(key);
    if (!slot) return;
    slot.cur = intent ? { ...EMPTY_INTENT, ...intent } : { ...EMPTY_INTENT };
    if (/:kb$/.test(String(key))) slot.cur.btn |= BTN.KB; // keyboard has no right stick
  }

  consumeAllEdges() {
    for (const s of this.slots) {
      s.prev = { ...s.cur };
      s.actions = [];
      s.rsWindup = false;
      s.rsWindupGrace = 0;
      s.rsSlapCharge = 0;
      s.slapCharging = false;
      s.slapCharge = 0;
      s.passArmed = false;
      s.passHeld = 0;
      s.passCharge = 0;
      s.rbHeld = 0;
      s.bHeld = 0;
    }
  }

  getControlledPlayer(state, key) {
    const slot = this.byKey.get(key);
    if (!slot || !slot.controlledId) return null;
    return state.players.find(p => p.id === slot.controlledId) || null;
  }

  _release(p) {
    if (!p) return;
    if (p.humanCtrl) {
      p.humanCtrl = null;
      p.humanSpeedMult = 1;
      p.humanAccelMult = 1;
      p.passChargeRatio = 0;
      if (p.slapWindupTimer > 0 && p.humanSlapCharging) p.slapWindupTimer = 0;
      p.humanSlapCharging = false;
      p.thinkTimer = Math.min(p.thinkTimer || 0, 0.05);
    }
  }

  _eligible(p, side) {
    return p && p.team === side && !p.isGoalie && !isPlayerUnavailable(p);
  }

  _teamSkaters(state, side) {
    return state.players.filter(p => this._eligible(p, side));
  }

  // --------------------------------------------------------------------------
  // Assignment: decide which skater each slot drives (runs once per frame)
  // --------------------------------------------------------------------------
  _assign(state) {
    if (this._inAssign || !state || !state.players) return;
    this._inAssign = true;
    try {
      state._onPuckAssigned = this._puckAssignHook;
      const prevIds = new Map();
      for (const s of this.slots) prevIds.set(s.key, s.controlledId);

      const puck = state.puck;
      const owner = puck.owner;
      const claimed = new Set();

      // 1. Locked slots claim their skater first (or lock steadily onto ONE substitute teammate while their skater serves a penalty!)
      for (const s of this.slots) {
        if (!s.lockId) {
          s.tempLockId = null;
          continue;
        }
        const p = state.players.find(pl => pl.id === s.lockId);
        if (p && this._eligible(p, s.side) && !claimed.has(p.id)) {
          s.tempLockId = null;
          s.controlledId = p.id;
          claimed.add(p.id);
        } else {
          // Locked skater is in the penalty box / unavailable: lock onto a single substitute teammate
          // until the original locked skater returns (never drop into auto-switching or flip-flop!)
          let sub = s.tempLockId ? state.players.find(pl => pl.id === s.tempLockId) : null;
          if (!sub || !this._eligible(sub, s.side) || claimed.has(sub.id)) {
            const free = this._teamSkaters(state, s.side).filter(pl => !claimed.has(pl.id));
            if (free.length > 0) {
              const cur = s.controlledId ? free.find(pl => pl.id === s.controlledId) : null;
              const draw = state.phase === 'faceoff'
                ? (free.find(pl => pl.isDrawTaker) || free.find(pl => pl.role === 'C') || free.find(pl => pl.role === 'F'))
                : null;
              if (draw) {
                sub = draw;
              } else if (cur) {
                sub = cur;
              } else {
                const dPuck = pl => Math.hypot(pl.x - puck.x, pl.y - puck.y);
                sub = free.reduce((best, pl) => (dPuck(pl) < dPuck(best) ? pl : best), free[0]);
              }
            } else {
              sub = null;
            }
          }
          if (sub) {
            s.tempLockId = sub.id;
            s.controlledId = sub.id;
            claimed.add(sub.id);
          } else {
            s.tempLockId = null;
            s.controlledId = null;
          }
        }
      }

      // 2. Puck carrier goes to the auto (full-team) slot that already controls them, else the slot that just passed/played it
      const autoSlots = this.slots.filter(s => !s.lockId);
      if (owner && !owner.isGoalie && !claimed.has(owner.id)) {
        const teamAuto = autoSlots.filter(s => s.side === owner.team);
        if (teamAuto.length > 0) {
          let pick = teamAuto.find(s => s.controlledId === owner.id);
          if (!pick) pick = teamAuto.find(s => s.controlledId && (s.controlledId === puck.lastPasserId || s.controlledId === s.lastOwnerSeen));
          if (!pick) {
            // nearest auto slot (by its current skater) to the carrier
            let best = null;
            let bestD = Infinity;
            for (const s of teamAuto) {
              const cp = state.players.find(pl => pl.id === s.controlledId);
              const d = cp ? Math.hypot(cp.x - owner.x, cp.y - owner.y) : 999;
              if (d < bestD) { bestD = d; best = s; }
            }
            pick = best;
          }
          if (pick) {
            pick.controlledId = owner.id;
            claimed.add(owner.id);
          }
        }
      }

      // 3. During a faceoff, ensure each side's first unlocked/borrowed slot controls the actual draw-taker at the dot
      //    (critical when the Captain `role === 'C'` is in the penalty box so the human player & Game Cam are at the dot!).
      //    During live play, remaining auto slots keep their current skater whenever their team does NOT have the puck.
      const isFaceoffPhase = state.phase === 'faceoff';
      for (const s of autoSlots) {
        if (s.controlledId && claimed.has(s.controlledId) && (owner && s.controlledId === owner.id)) continue;
        const free = this._teamSkaters(state, s.side).filter(p => !claimed.has(p.id));
        if (free.length === 0) { s.controlledId = null; continue; }
        let chosen = null;
        if (isFaceoffPhase) {
          const teamAlreadyHasDrawTaker = state.players.some(
            p => p && p.team === s.side && p.isDrawTaker && claimed.has(p.id)
          );
          if (!teamAlreadyHasDrawTaker) {
            chosen = free.find(p => p.isDrawTaker) || free.find(p => p.role === 'C') || free.find(p => p.role === 'F') || null;
          }
        }
        if (!chosen) {
          chosen = free.find(p => p.id === s.controlledId) || null;
        }
        if (!chosen) {
          const dPuck = p => Math.hypot(p.x - puck.x, p.y - puck.y);
          let nearest = free[0];
          for (const p of free) if (dPuck(p) < dPuck(nearest)) nearest = p;
          chosen = nearest;
        }
        s.controlledId = chosen.id;
        claimed.add(chosen.id);
      }

      // If a slot just switched onto a new skater, flush any stale carrier shot/pass charge from the previous skater
      for (const s of this.slots) {
        const oldId = prevIds.get(s.key);
        if (oldId && oldId !== s.controlledId) {
          s.actions = s.actions.filter(a => a.type === 'switch' || a.type === 'oneTimer');
          s.rsWindup = false;
          s.rsWindupGrace = 0;
          s.rsSlapCharge = 0;
          s.slapCharging = false;
          s.slapCharge = 0;
          s.rbHeld = 0;
          s.bHeld = 0;
          s.passArmed = false;
          s.passHeld = 0;
          s.passCharge = 0;
        }
      }

      // 4. Publish humanCtrl flags for physics/AI/renderer (and snapshots)
      const controlled = new Map();
      for (const s of this.slots) if (s.controlledId) controlled.set(s.controlledId, s);
      for (const p of state.players) {
        const s = controlled.get(p.id);
        if (!s) { this._release(p); continue; }
        const prev = p.humanCtrl || {};
        p.humanCtrl = {
          slot: s.key,
          label: s.label,
          color: s.color,
          locked: Boolean(s.lockId),
          dekeSide: prev.dekeSide || 0,
          dekeCommitSide: prev.dekeCommitSide || 0,
          dekeCommitTimer: prev.dekeCommitTimer || 0,
          recentDekeSide: prev.recentDekeSide || 0,
          recentDekeTimer: prev.recentDekeTimer || 0,
          isToeDrag: Boolean(prev.isToeDrag),
          toeDragTimer: prev.toeDragTimer || 0,
          protecting: Boolean(prev.protecting),
          aimSide: prev.aimSide || 0,
          explicitAimSide: prev.explicitAimSide || 0,
          passCharge: prev.passCharge || 0
        };
      }
      if (owner) {
        for (const s of this.slots) if (s.controlledId === owner.id) s.lastOwnerSeen = owner.id;
      }
    } finally {
      this._inAssign = false;
    }
  }

  _queue(slot, type, extra = {}) {
    slot.actions.push({ type, ttl: ACTION_TTL, ...extra });
    if (slot.actions.length > 6) slot.actions.shift();
  }

  // --------------------------------------------------------------------------
  // Per-frame: assignment + translate button edges into queued actions
  // --------------------------------------------------------------------------
  beginFrame(state, rawDt) {
    if (!this.slots.length || !state || !state.players) return;
    this._assign(state);
    const owner = state.puck.owner;

    // Camera focus follows the first local controlled skater (or first active slot if host is spectating)
    const firstLocal = this.slots.find(s => s.owner === 'local' && s.controlledId);
    const camSlot = firstLocal || this.slots.find(s => s.controlledId) || null;
    state.gameCamFocus = camSlot ? state.players.find(pl => pl.id === camSlot.controlledId) || null : null;
    state.gameCamTeam = camSlot ? camSlot.side : null;
    const hostCamDir = (state.gameCamTeam || 'left') === 'left' ? 1 : -1;
    for (const s of this.slots) {
      s.camDir = s.owner === 'local' ? hostCamDir : (s.side === 'left' ? 1 : -1);
    }

    for (const s of this.slots) {
      s.switchCooldown = Math.max(0, (s.switchCooldown || 0) - rawDt);
      s.liftCooldown = Math.max(0, (s.liftCooldown || 0) - rawDt);
      s.pokeCooldown = Math.max(0, (s.pokeCooldown || 0) - rawDt);
      s.jukeCooldown = Math.max(0, (s.jukeCooldown || 0) - rawDt);
      s.dekeFlipWindow = Math.max(0, (s.dekeFlipWindow || 0) - rawDt);
      s.aTapWindow = Math.max(0, (s.aTapWindow || 0) - rawDt);
      for (const a of s.actions) a.ttl -= rawDt;
      s.actions = s.actions.filter(a => a.ttl > 0);

      const p = state.players.find(pl => pl.id === s.controlledId);
      const cur = s.cur;
      const prev = s.prev;
      const pressed = bit => down(cur, bit) && !down(prev, bit);
      const released = bit => !down(cur, bit) && down(prev, bit);
      const pDown = passDown(cur);
      const pPrevDown = passDown(prev);
      const passJustPressed = pDown && !pPrevDown;
      const passJustReleased = !pDown && pPrevDown;
      // consume edges once per frame (setIntent may not be called every frame for remote devices)
      s.prev = cur;
      if (cur.ry > -0.35) s.rsShotLatch = false;
      if (!p) continue;

      const hasPuck = owner === p;
      const teamHasPuck = owner && owner.team === s.side;
      const incomingTeamPass = !owner && state.puck.lastTouchTeam === s.side && Boolean(state.puck.passTargetId);
      const rsMag = Math.hypot(cur.rx, cur.ry);
      if (rsMag < 0.38) s.rsCheckArmed = true;
      if (rsMag < 0.34) s.rsFaceoffArmed = true;
      const rsFlick = rsMag > 0.58 && (s.rsCheckArmed !== false);
      if (rsFlick) s.rsCheckArmed = false;
      const rsFaceoffFlick = rsMag > 0.56 && (s.rsFaceoffArmed !== false);
      if (rsFaceoffFlick) s.rsFaceoffArmed = false;
      const rsBack = cur.ry > 0.58 && cur.ry >= Math.abs(cur.rx) * 1.05;
      const rsFwd = cur.ry < -0.68 && -cur.ry >= Math.abs(cur.rx) * 1.22;

      if (state.phase === 'faceoff') {
        s.passArmed = false;
        s.passHeld = 0;
        s.passCharge = 0;
        p.passChargeRatio = 0;
        if (p.humanCtrl) p.humanCtrl.passCharge = 0;

        const drawCenter =
          state.players.find(pl => !pl.isRingDude && pl.team === s.side && pl.isDrawTaker && !isPlayerUnavailable(pl)) ||
          state.players.find(pl => !pl.isRingDude && pl.team === s.side && pl.role === 'C' && !isPlayerUnavailable(pl)) ||
          state.players.find(pl => !pl.isRingDude && pl.team === s.side && pl.role === 'F' && !isPlayerUnavailable(pl)) ||
          null;
        const controlsDrawTaker = !drawCenter || p.id === drawCenter.id;

        if (controlsDrawTaker) {
          if (!state.faceoffInput) state.faceoffInput = { left: null, right: null };
          const btnDraw = passJustPressed || pressed(BTN.A) || pressed(BTN.X) || pressed(BTN.RB);
          if ((rsFaceoffFlick || btnDraw) && !state.faceoffInput[s.side]) {
            const useLsAim = !rsFaceoffFlick && Math.hypot(cur.mx, cur.my) > 0.35;
            const aimX = rsFaceoffFlick ? cur.rx : (useLsAim ? cur.mx : 0);
            const aimY = rsFaceoffFlick ? cur.ry : (useLsAim ? cur.my : 1);
            const [fdx, fdy] = this._stickToWorld(s, aimX, aimY);
            const tRem = state.phaseTimer || 0;
            const rawErr = Math.abs(tRem - 0.10) + (tRem > 0.36 ? 0.22 : 0);
            state.faceoffInput[s.side] = {
              errSec: rawErr,
              dx: fdx,
              dy: fdy,
              back: aimY > 0.45 && Math.abs(aimY) >= Math.abs(aimX) * 0.7,
              forward: aimY < -0.45 && Math.abs(aimY) >= Math.abs(aimX) * 0.7
            };
            const center = drawCenter || p;
            if (center) center.hitAnimTimer = Math.max(center.hitAnimTimer || 0, 0.18);
            if (state.sfx) state.sfx.stickTap();
          }
        } else if (passJustPressed) {
          // Human locked to Defender / Wing tapped Pass during faceoff setup: ask AI center to win it to them if won!
          if (!state.faceoffCallTarget) state.faceoffCallTarget = { left: null, right: null };
          state.faceoffCallTarget[s.side] = p.id;
          p.hitAnimTimer = Math.max(p.hitAnimTimer || 0, 0.14);
          if (state.sfx) state.sfx.stickTap();
        }
        continue;
      }

      if (hasPuck) {
        const rawDekeIn = (Math.abs(cur.rx) > 0.35 && Math.abs(cur.rx) > Math.abs(cur.ry) * 0.78) ? clamp(cur.rx, -1, 1) : 0;
        const dekeSign = rawDekeIn === 0 ? 0 : Math.sign(rawDekeIn);
        if (p.humanCtrl && dekeSign !== 0) {
          p.humanCtrl.recentDekeSide = rawDekeIn;
          p.humanCtrl.recentDekeTimer = 0.72;
          if (dekeSign !== (s.lastDekeSign || 0)) {
            const isOppositeFlip =
              (s.prevActiveDekeSign || 0) !== 0 &&
              s.prevActiveDekeSign !== dekeSign &&
              (s.dekeFlipWindow || 0) > 0;
            p.humanCtrl.dekeCommitSide = dekeSign;
            p.humanCtrl.dekeCommitTimer = isOppositeFlip ? 0.42 : 0.36;
            p.humanCtrl.isToeDrag = isOppositeFlip;
            p.humanCtrl.toeDragTimer = isOppositeFlip ? 0.42 : 0;
            if (isOppositeFlip || (s.jukeCooldown || 0) <= 0) {
              this._queue(s, 'dekeJuke', { side: dekeSign, toeDrag: isOppositeFlip });
              s.jukeCooldown = 0.24;
            }
            s.dekeFlipWindow = 0.55;
            s.prevActiveDekeSign = dekeSign;
          }
        }
        s.lastDekeSign = dekeSign;

        if (pressed(BTN.Y)) {
          this._queue(s, 'spin');
        } else if (pressed(BTN.A)) {
          if ((s.aTapWindow || 0) > 0) {
            this._queue(s, 'spin');
            s.aTapWindow = 0;
          } else {
            s.aTapWindow = 0.34;
          }
        }
        let shotQueued = false;
        // --- OFFENSE (carrying): Right-Stick Skill-Stick + Button shortcuts ---
        if (rsBack) {
          s.rsWindup = true;
          s.rsWindupGrace = 0.28;
          s.rsSlapCharge = Math.min(SLAP_FULL_CHARGE, (s.rsSlapCharge || 0) + rawDt);
        } else if (s.rsWindup) {
          s.rsWindupGrace = Math.max(0, (s.rsWindupGrace || 0) - rawDt);
          if (rsFwd && !s.rsShotLatch) {
            this._queue(s, 'slap', { charge: Math.max(0.12, s.rsSlapCharge || 0) });
            shotQueued = true;
            s.rsShotLatch = true;
            s.rsWindup = false;
            s.rsWindupGrace = 0;
            s.rsSlapCharge = 0;
          } else if (s.rsWindupGrace <= 0) {
            s.rsWindup = false;
            s.rsSlapCharge = 0;
          }
        } else if (rsFwd && !s.rsShotLatch) {
          this._queue(s, 'wrist');
          shotQueued = true;
          s.rsShotLatch = true;
        }

        // RB is the poke-check button. On a controller it does NOTHING by itself while
        // carrying (so a poke that steals the puck can't accidentally fire it away when
        // RB is released); RB + Right-Stick forward shoots it up ice (same as RS ↑).
        // Keyboard Space (no right stick) keeps tap = wrist / hold = slapshot.
        const isKeyboard = down(cur, BTN.KB);
        if (!isKeyboard && down(cur, BTN.RB) && rsFwd && !s.rsShotLatch && !s.rsWindup) {
          this._queue(s, 'wrist');
          shotQueued = true;
          s.rsShotLatch = true;
        }
        if (isKeyboard && pressed(BTN.RB)) s.rbArmed = true; // must be pressed AFTER gaining the puck
        if (!down(cur, BTN.RB) && !released(BTN.RB)) s.rbArmed = false;
        if (isKeyboard && s.rbArmed && down(cur, BTN.RB)) s.rbHeld += rawDt;
        else if (!isKeyboard || !s.rbArmed) s.rbHeld = 0;
        if (down(cur, BTN.B)) s.bHeld += rawDt;
        const rbCharging = isKeyboard && down(cur, BTN.RB) && s.rbHeld >= SLAP_HOLD_THRESHOLD;
        const btnCharging = rbCharging || down(cur, BTN.B);
        if (btnCharging || s.rsWindup) {
          s.slapCharging = true;
          s.slapCharge = Math.max(
            btnCharging ? Math.max(s.rbHeld - SLAP_HOLD_THRESHOLD, s.bHeld, s.slapCharge || 0) : 0,
            s.rsWindup ? Math.max(0.08, s.rsSlapCharge || 0) : 0
          );
        } else {
          s.slapCharging = false;
          s.slapCharge = 0;
        }
        if (isKeyboard && released(BTN.RB) && s.rbHeld > 0) {
          if ((s.rbHeld >= SLAP_HOLD_THRESHOLD) && !down(cur, BTN.B)) { this._queue(s, 'slap', { charge: s.slapCharge }); shotQueued = true; }
          else if (s.rbHeld < SLAP_HOLD_THRESHOLD && !s.rsWindup) { this._queue(s, 'wrist'); shotQueued = true; }
          s.rbHeld = 0;
          if (!down(cur, BTN.B) && !s.rsWindup) { s.slapCharging = false; s.slapCharge = 0; }
        }
        if (released(BTN.B)) {
          if (!rbCharging) { this._queue(s, 'slap', { charge: s.slapCharge }); shotQueued = true; }
          s.bHeld = 0;
          if (!rbCharging && !s.rsWindup) { s.slapCharging = false; s.slapCharge = 0; }
        }
        if (pressed(BTN.X)) { this._queue(s, 'wrist'); shotQueued = true; }

        // Hold-to-charge Passing (RT on controller, F on keyboard):
        // Quick click (<= 0.09s) fires at exact baseline 1.0x pass speed upon release;
        // holding charges up over ~1.0s to launch a considerably faster bullet pass!
        if (shotQueued) {
          s.passArmed = false;
          s.passHeld = 0;
          s.passCharge = 0;
        } else {
          if (passJustPressed) {
            s.passArmed = true;
            s.passHeld = 0;
            s.passCharge = 0;
            s.rsWindup = false;
            s.rsWindupGrace = 0;
            s.rsSlapCharge = 0;
          }
          if (s.passArmed && pDown) {
            s.passHeld = (s.passHeld || 0) + rawDt;
            s.passCharge = s.passHeld <= PASS_TAP_THRESHOLD
              ? 0
              : clamp((s.passHeld - PASS_TAP_THRESHOLD) / (PASS_FULL_CHARGE - PASS_TAP_THRESHOLD), 0, 1);
          } else if (passJustReleased && s.passArmed) {
            const relCharge = s.passHeld <= PASS_TAP_THRESHOLD
              ? 0
              : clamp((s.passHeld - PASS_TAP_THRESHOLD) / (PASS_FULL_CHARGE - PASS_TAP_THRESHOLD), 0, 1);
            this._queue(s, 'pass', { charge: relCharge });
            s.passArmed = false;
            s.passHeld = 0;
            s.passCharge = 0;
          } else if (!pDown) {
            s.passArmed = false;
            s.passHeld = 0;
            s.passCharge = 0;
          }
        }
        const visRatio = (s.passArmed && pDown) ? clamp((s.passHeld || 0) / PASS_FULL_CHARGE, 0, 1) : 0;
        p.passChargeRatio = visRatio;
        if (p.humanCtrl) p.humanCtrl.passCharge = visRatio;
      } else {
        s.rbHeld = 0;
        s.rbArmed = false;
        s.bHeld = 0;
        s.passArmed = false;
        s.passHeld = 0;
        s.passCharge = 0;
        p.passChargeRatio = 0;
        if (p.humanCtrl) p.humanCtrl.passCharge = 0;
        s.rsWindup = false;
        s.rsWindupGrace = 0;
        s.rsSlapCharge = 0;
        s.slapCharging = false;
        s.slapCharge = 0;
        const rtPress = passJustPressed;
        if (teamHasPuck) {
          // --- OFFENSE (teammate carrying): A / RT / B taps stick & calls for pass; RS flick checks ---
          if (pressed(BTN.A) || rtPress || pressed(BTN.B)) this._queue(s, 'callPass');
          if (rsFlick) {
            const [cdx, cdy] = this._stickToWorld(s, cur.rx, cur.ry);
            this._queue(s, 'check', { dx: cdx, dy: cdy });
          }
        } else if (incomingTeamPass) {
          // --- TEAMMATE PASS IN FLIGHT: allow intentional one-timer if player presses shoot, or manual switch on Pass ---
          if ((rtPress || pressed(BTN.B)) && !s.lockId) this._queue(s, 'switch');
          if (pressed(BTN.RB) || pressed(BTN.X) || (rsFwd && !s.rsShotLatch)) {
            if (rsFwd) s.rsShotLatch = true;
            this._queue(s, 'oneTimer', { ttl: 0.22 });
          } else if (rsFlick && !rsFwd) {
            const [cdx, cdy] = this._stickToWorld(s, cur.rx, cur.ry);
            this._queue(s, 'check', { dx: cdx, dy: cdy });
          }
        } else {
          // --- DEFENSE / LOOSE PUCK (never auto-shoot a loose puck on poke/check!) ---
          if ((rtPress || pressed(BTN.B)) && !s.lockId) this._queue(s, 'switch');
          if (pressed(BTN.RB)) this._queue(s, 'poke');
          if (pressed(BTN.X) || rsFlick) {
            const [cdx, cdy] = rsFlick ? this._stickToWorld(s, cur.rx, cur.ry) : [0, 0];
            this._queue(s, 'check', { dx: cdx, dy: cdy });
          }
          if (pressed(BTN.A)) this._queue(s, 'lift');
        }
      }

      // Manual switch is instant (also works during stoppages) so it feels responsive
      const sw = s.actions.find(a => a.type === 'switch');
      if (sw) {
        s.actions = s.actions.filter(a => a !== sw);
        this._manualSwitch(state, s, p);
      }
    }
  }

  _manualSwitch(state, slot, current) {
    const puck = state.puck;
    const taken = new Set(this.slots.filter(s => s !== slot && s.controlledId).map(s => s.controlledId));
    const eligible = this._teamSkaters(state, slot.side).filter(p => !taken.has(p.id));
    if (!eligible.length) return;
    // Switch to the eligible teammate closest to the puck (or next-closest if already controlling the closest)
    let closest = null;
    let closestDist = Infinity;
    for (const p of eligible) {
      const dP = Math.hypot(p.x - puck.x, p.y - puck.y);
      if (dP < closestDist) { closestDist = dP; closest = p; }
    }
    let best = closest;
    if (best === current && eligible.length > 1) {
      let nextBest = null;
      let nextDist = Infinity;
      for (const p of eligible) {
        if (p === current) continue;
        const dP = Math.hypot(p.x - puck.x, p.y - puck.y);
        if (dP < nextDist) { nextDist = dP; nextBest = p; }
      }
      if (nextBest) best = nextBest;
    }
    if (best) {
      slot.controlledId = best.id;
      slot.switchCooldown = 0.9;
      this._assign(state);
      if (this.onEvent) this.onEvent('switch', slot, { player: best });
    }
  }

  // --------------------------------------------------------------------------
  // Per-substep (inside stepSimulation, after AI targets): movement + actions
  // --------------------------------------------------------------------------
  _applyStep(state, dt, onLog) {
    if (!this.slots.length) return;
    const puck = state.puck;
    for (const s of this.slots) {
      const p = state.players.find(pl => pl.id === s.controlledId);
      if (!p || !p.humanCtrl) continue;
      p.pokeLungeTimer = Math.max(0, (p.pokeLungeTimer || 0) - dt);
      if (p.knockdownTimer > 0 || isPlayerUnavailable(p)) {
        p.humanSlapCharging = false;
        p.slapWindupTimer = 0;
        s.slapCharging = false;
        s.slapCharge = 0;
        s.rsWindup = false;
        s.rsSlapCharge = 0;
        s.bHeld = 0;
        s.rbHeld = 0;
        s.actions = [];
        continue;
      }

      const i = s.cur;
      const [wx, wy] = this._stickToWorld(s, i.mx, i.my);
      const hasPuck = puck.owner === p;
      const mag = Math.min(1, Math.hypot(wx, wy));
      const hustle = down(i, BTN.L3) || i.lt > 0.45 || down(i, BTN.LT);
      const protecting = hasPuck && !s.slapCharging && down(i, BTN.A);
      p.humanCtrl.protecting = protecting;
      const liveDeke = hasPuck && Math.abs(i.rx) > 0.35 && Math.abs(i.rx) > Math.abs(i.ry) * 0.78 ? clamp(i.rx, -1, 1) : 0;
      if (!hasPuck) {
        p.humanCtrl.dekeSide = 0;
        p.humanCtrl.recentDekeTimer = 0;
        p.humanCtrl.recentDekeSide = 0;
        p.humanCtrl.dekeCommitTimer = 0;
        p.humanCtrl.dekeCommitSide = 0;
        p.humanCtrl.toeDragTimer = 0;
        p.humanCtrl.isToeDrag = false;
      } else {
        if ((p.humanCtrl.toeDragTimer || 0) > 0) {
          p.humanCtrl.toeDragTimer = Math.max(0, p.humanCtrl.toeDragTimer - dt);
          p.humanCtrl.isToeDrag = p.humanCtrl.toeDragTimer > 0;
        }
        if (liveDeke !== 0) {
          p.humanCtrl.recentDekeSide = liveDeke;
          p.humanCtrl.recentDekeTimer = 0.72;
          p.humanCtrl.dekeCommitSide = Math.sign(liveDeke);
          p.humanCtrl.dekeCommitTimer = Math.max(p.humanCtrl.dekeCommitTimer || 0, 0.24);
        } else {
          if ((p.humanCtrl.recentDekeTimer || 0) > 0) {
            p.humanCtrl.recentDekeTimer = Math.max(0, p.humanCtrl.recentDekeTimer - dt);
          }
          if ((p.humanCtrl.dekeCommitTimer || 0) > 0) {
            p.humanCtrl.dekeCommitTimer = Math.max(0, p.humanCtrl.dekeCommitTimer - dt);
            if (p.humanCtrl.dekeCommitTimer <= 0) {
              p.humanCtrl.dekeCommitSide = 0;
            }
          }
        }
        p.humanCtrl.dekeSide = liveDeke !== 0
          ? liveDeke
          : ((p.humanCtrl.dekeCommitTimer || 0) > 0 ? (p.humanCtrl.dekeCommitSide || 0) * 0.94 : 0);
      }
      const [, rwy] = this._stickToWorld(s, i.rx, i.ry);
      p.humanCtrl.explicitAimSide = Math.abs(i.rx) > 0.42 && Math.abs(rwy) > 0.36 ? (rwy < 0 ? -1 : 1) : 0;
      p.humanCtrl.aimSide = wy < -0.38 ? -1 : (wy > 0.38 ? 1 : 0);

      // --- Skating ---
      if (!hasPuck && (p.checkLungeTimer || 0) > 0) {
        let lx = p.checkDirX || Math.cos(p.facing || 0);
        let ly = p.checkDirY || Math.sin(p.facing || 0);
        if (p.checkTargetId) {
          const ct = state.players.find(pl => pl.id === p.checkTargetId);
          if (ct && !isPlayerUnavailable(ct) && !(ct.knockdownTimer > 0)) {
            const tx = (ct.x + (ct.vx || 0) * 0.04) - p.x;
            const ty = (ct.y + (ct.vy || 0) * 0.04) - p.y;
            const td = Math.hypot(tx, ty);
            if (td > 0.05 && td < 8.8 && (tx * lx + ty * ly) / td > 0.78) {
              lx = lx * 0.90 + (tx / td) * 0.10;
              ly = ly * 0.90 + (ty / td) * 0.10;
              const lm = Math.hypot(lx, ly) || 1;
              lx /= lm;
              ly /= lm;
              p.checkDirX = lx;
              p.checkDirY = ly;
            }
          }
        }
        p.targetX = clamp(p.x + lx * 24, 1.5, 198.5);
        p.targetY = clamp(p.y + ly * 24, 1.5, 98.5);
        p.facing = Math.atan2(ly, lx);
        p.humanSpeedMult = 1.03;
        p.humanAccelMult = 1.45;
      } else if (s.slapCharging && hasPuck) {
        const charge = clamp(s.slapCharge || 0, 0, SLAP_FULL_CHARGE);
        p.slapWindupTotal = SLAP_FULL_CHARGE;
        p.slapWindupTimer = Math.max(0.02, SLAP_FULL_CHARGE - charge);
        p.humanSlapCharging = true;
        const goalX = getOpponentGoalX(p.team);
        const aimY = 50 + (p.humanCtrl.aimSide || 0) * 2.2;
        p.facing = Math.atan2(aimY - p.y, goalX - p.x);
        p.targetX = p.x + p.vx * 0.35 + (mag > 0.2 ? wx * 4 : 0);
        p.targetY = p.y + p.vy * 0.35 + (mag > 0.2 ? wy * 4 : 0);
        p.humanSpeedMult = 0.7;
        p.humanAccelMult = 0.6;
      } else {
        if (p.humanSlapCharging) {
          p.humanSlapCharging = false;
          if (!s.actions.some(a => a.type === 'slap') || !hasPuck) p.slapWindupTimer = 0;
        }
        if (mag > 0.12) {
          const ux = wx / mag;
          const uy = wy / mag;
          p.targetX = clamp(p.x + ux * 30, 1.5, 198.5);
          p.targetY = clamp(p.y + uy * 30, 1.5, 98.5);
          const base = hustle ? 1.035 : 0.9;
          p.humanSpeedMult = base * (0.35 + 0.65 * mag) * (protecting ? 0.86 : 1.0);
          p.humanAccelMult = hustle ? 1.08 : 1.0;
        } else {
          // Glide: let the skater coast to a stop instead of snapping
          p.targetX = p.x + p.vx * 0.12;
          p.targetY = p.y + p.vy * 0.12;
          p.humanSpeedMult = 1.0;
          p.humanAccelMult = 0.55;
        }
      }
      p.aiTag = hasPuck ? `${s.label} CARRY` : `${s.label}`;
      p.aiDetail = `Controlled by ${s.name}`;

      // --- Actions (only during live play) ---
      if (state.phase !== 'play' || !s.actions.length) continue;
      const pending = s.actions;
      s.actions = [];
      for (const a of pending) {
        if (state.phase !== 'play') break;
        this._doAction(state, s, p, a, onLog, i);
      }
    }
  }

  _runHumanExec(state, fn) {
    const prev = state._allowHumanAction;
    state._allowHumanAction = true;
    try {
      return fn();
    } finally {
      state._allowHumanAction = prev;
    }
  }

  _doAction(state, s, p, a, onLog, i) {
    const puck = state.puck;
    const hasPuck = puck.owner === p;
    const log = onLog || (() => {});
    switch (a.type) {
      case 'wrist':
        if (!hasPuck) return;
        p.slapWindupTimer = 0;
        this._runHumanExec(state, () => executeShot(p, state, log, false, this._shotVariant(p)));
        if (this.onEvent) this.onEvent('shot', s, { player: p, slap: false });
        return;
      case 'slap':
        if (!hasPuck) return;
        p.slapWindupTimer = 0;
        p.humanSlapCharging = false;
        this._runHumanExec(state, () => executeShot(p, state, log, true));
        if (this.onEvent) this.onEvent('shot', s, { player: p, slap: true });
        return;
      case 'oneTimer': {
        if (puck.owner) return;
        const d = Math.hypot(puck.x - p.x, puck.y - p.y);
        if (d > 5.5 || (puck.z || 0) > 3.5 || (p.pickupCooldown || 0) > 0) {
          // not close enough yet — keep the request alive briefly so it fires on arrival
          if (a.ttl > 0.05) s.actions.push({ ...a, ttl: a.ttl - 0.016 });
          return;
        }
        assignPuckTo(p, state, log);
        if (puck.owner !== p) return;
        p.slapWindupTimer = 0;
        this._runHumanExec(state, () => executeShot(p, state, log, false, null));
        if (this.onEvent) this.onEvent('shot', s, { player: p, slap: false, oneTimer: true });
        return;
      }
      case 'pass': {
        if (!hasPuck) return;
        const tm = this._pickPassTarget(state, s, p, i);
        if (!tm) return;
        const charge = clamp(Number(a.charge) || 0, 0, 1);
        p.passChargeRatio = 0;
        if (p.humanCtrl) p.humanCtrl.passCharge = 0;
        this._runHumanExec(state, () => executePass(p, { target: tm, score: 1, charge }, state, log));
        if (this.onEvent) this.onEvent('pass', s, { player: p, target: tm, charge });
        return;
      }
      case 'callPass': {
        // Tap stick on the ice so AI (and co-op teammates) hear/see the pass call!
        if (state.sfx) state.sfx.stickTap();
        p.hitAnimTimer = Math.max(p.hitAnimTimer || 0, 0.16);
        const carrier = puck.owner;
        if (!carrier || carrier.team !== p.team || carrier === p || carrier.isGoalie) return;
        if (carrier.humanCtrl) return; // another human decides for themselves
        // The AI carrier HEARS the call but decides itself (ai.js): it only passes when the
        // caller is a real upgrade (open & ahead) or the carrier has no clear lane to the net.
        // The request stays live for ~1.6s of this possession.
        carrier.passCallFromId = p.id;
        carrier.passCallHold = carrier.holdTimer || 0;
        return;
      }
      case 'poke': {
        if (s.pokeCooldown > 0) return;
        const pBack = isDefenderBackskating(p);
        s.pokeCooldown = pBack ? 0.56 : 0.75;
        p.pokeLungeTimer = pBack ? 0.34 : 0.3;
        if ((p.checkCooldown || 0) > (pBack ? 0.16 : 0.25)) p.checkCooldown = 0;
        // Controlled stick-reach lunge toward the puck (more compact while backskating so defender keeps gap!)
        const dx = puck.x - p.x;
        const dy = puck.y - p.y;
        const d = Math.hypot(dx, dy) || 1;
        const lungeReach = pBack ? 13.5 : 12;
        const lungeVel = pBack ? 3.2 : 4.5;
        if (d < lungeReach) { p.vx += (dx / d) * lungeVel; p.vy += (dy / d) * lungeVel; }
        return;
      }
      case 'check': {
        if ((p.hitCooldown || 0) > 0 || (p.checkOffBalanceTimer || 0) > 0.18) return;
        const pBack = isDefenderBackskating(p);
        if (pBack) p._backskateGraceTimer = 0.48;
        const hasDir = Math.hypot(a.dx || 0, a.dy || 0) > 0.2;
        let ux = Math.cos(p.facing || 0);
        let uy = Math.sin(p.facing || 0);
        if (hasDir) {
          const dm = Math.hypot(a.dx, a.dy);
          ux = a.dx / dm;
          uy = a.dy / dm;
        }
        // Prefer an opponent (or invading RingDude) aligned within forward aim cone (wider when square & backskating!)
        let target = null;
        let bestScore = -Infinity;
        const ringInvaders = (state.ringDudes && Array.isArray(state.ringDudes.invaders))
          ? state.ringDudes.invaders.filter(d => d && !d.shatteredState && (d.knockdownTimer || 0) <= 0.15 && (d.hitInvulnTimer || 0) <= 0.15)
          : [];
        const candidates = ringInvaders.length > 0 ? state.players.concat(ringInvaders) : state.players;
        for (const o of candidates) {
          if (!o.isRingDude && (o.team === p.team || o.isGoalie || isPlayerUnavailable(o) || o.knockdownTimer > 0)) continue;
          if (o.isRingDude && (o.shatteredState || (o.knockdownTimer || 0) > 0.15 || (o.hitInvulnTimer || 0) > 0.15)) continue;
          const ox = (o.x + (o.vx || 0) * 0.05) - p.x;
          const oy = (o.y + (o.vy || 0) * 0.05) - p.y;
          const d = Math.hypot(ox, oy);
          const isWindingUp = Boolean((o.slapWindupTimer || 0) > 0 || o.humanSlapCharging);
          const maxRange = (hasDir ? 9.8 : 8.4) + (isWindingUp ? 1.0 : 0) + (pBack ? 1.15 : 0);
          if (d > maxRange || d < 0.01) continue;
          const carrierBonus = ((puck.owner === o || (o.recentPuckTimer || 0) > 0) ? 5.5 : (o.isRingDude ? 3.5 : 0)) + (isWindingUp ? 2.5 : 0);
          if (hasDir) {
            const dot = (ox * ux + oy * uy) / d;
            const minDot = (o.isRingDude || isWindingUp ? 0.70 : 0.80) - (pBack ? 0.14 : 0);
            if (dot < minDot) continue;
            const sc = dot * 13 - d + carrierBonus;
            if (sc > bestScore) { bestScore = sc; target = o; }
          } else {
            const sc = -d + carrierBonus;
            if (sc > bestScore) { bestScore = sc; target = o; }
          }
        }
        if (target) {
          const dx = (target.x + (target.vx || 0) * 0.05) - p.x;
          const dy = (target.y + (target.vy || 0) * 0.05) - p.y;
          const d = Math.hypot(dx, dy) || 1;
          const tx = dx / d;
          const ty = dy / d;
          if (hasDir) {
            const targetWeight = pBack ? 0.42 : 0.28;
            const bx = ux * (1 - targetWeight) + tx * targetWeight;
            const by = uy * (1 - targetWeight) + ty * targetWeight;
            const bm = Math.hypot(bx, by) || 1;
            ux = bx / bm;
            uy = by / bm;
          } else {
            ux = tx;
            uy = ty;
          }
        }
        // Cycle varied body-check styles without back-to-back repeats (shoulder drive, hip check, cross-shove, board pin)
        const openStyles = ['shoulder_drive', 'hip_check', 'cross_shove'];
        const nearBoards = target
          ? (target.y < 16 || target.y > 84 || target.x < 20 || target.x > 180)
          : (p.y < 16 || p.y > 84);
        const pool = nearBoards ? ['board_pin', 'shoulder_drive', 'hip_check', 'cross_shove'] : openStyles;
        const prevStyle = p.checkAnimStyle || '';
        let chosen = (nearBoards && prevStyle !== 'board_pin' && Math.random() < 0.50)
          ? 'board_pin'
          : pool[Math.floor(Math.random() * pool.length)];
        if (chosen === prevStyle) {
          chosen = pool[(pool.indexOf(chosen) + 1) % pool.length];
        }
        p.checkAnimStyle = chosen;
        p.checkSide = ((p._checkSideFlip = -(p._checkSideFlip || (Math.random() < 0.5 ? 1 : -1))) > 0) ? 1 : -1;

        p.hitCooldown = pBack ? 1.25 : 1.42;
        p.checkIntentTimer = pBack ? 0.36 : 0.32;
        p.checkLungeTimer = pBack ? 0.24 : 0.22;
        p.checkLanded = false;
        p.checkDirX = ux;
        p.checkDirY = uy;
        p.checkTargetId = target ? target.id : null;
        p.hitAnimTotal = 0.48;
        p.hitAnimTimer = 0.48;

        const spdAlong = p.vx * ux + p.vy * uy;
        const launchSpd = Math.max(spdAlong + (pBack ? 8.6 : 7.8), pBack ? 22.8 : 21.6);
        p.vx = ux * launchSpd + (p.vx - ux * spdAlong) * 0.35;
        p.vy = uy * launchSpd + (p.vy - uy * spdAlong) * 0.35;
        p.facing = Math.atan2(uy, ux);
        if (this.onEvent) this.onEvent('check', s, { player: p, target });
        return;
      }
      case 'lift': {
        if (s.liftCooldown > 0) return;
        const pBack = isDefenderBackskating(p);
        s.liftCooldown = pBack ? 0.82 : 1.0;
        const carrier = puck.owner;
        if (!carrier || carrier.team === p.team || carrier.isGoalie) return;
        const d = Math.hypot(carrier.x - p.x, carrier.y - p.y);
        if (d > carrier.r + p.r + (pBack ? 3.1 : 2.4)) return; // square backskating defender reaches hands/stick easier
        const chk = getEffectiveSkill(p, 'checking', 82);
        const ctl = getEffectiveSkill(carrier, 'puckControl', 84);
        const prot = carrier.humanCtrl && carrier.humanCtrl.protecting ? 0.6 : 1.0;
        const chance = clamp(0.34 + (pBack ? 0.10 : 0) + (chk - ctl) * 0.006, 0.12, pBack ? 0.68 : 0.58) * prot;
        p.hitAnimTimer = Math.max(p.hitAnimTimer || 0, 0.22);
        if (Math.random() < chance) {
          carrier.pickupCooldown = 0.6;
          carrier.slapWindupTimer = 0;
          puck.owner = null;
          puck.vx = (carrier.vx || 0) * 0.55;
          puck.vy = (carrier.vy || 0) * 0.55;
          puck.isShot = false;
          puck.isSlapshot = false;
          puck.passTargetId = null;
          if (state.stats && state.stats.steals) state.stats.steals[p.team]++;
          ensurePlayerGameStats(p).takeaways++;
          ensurePlayerGameStats(carrier).turnovers++;
          if (state.sfx) state.sfx.stickTap();
          log(`${p.name} lifts ${carrier.name}'s stick and knocks the puck loose!`, p.team);
        }
        return;
      }
      case 'dekeJuke': {
        if (!hasPuck) return;
        const pck = getEffectiveSkill(p, 'puckControl', 84);
        const spd = getEffectiveSkill(p, 'speed', 84);
        const skillMult = clamp(0.75 + ((pck * 0.65 + spd * 0.35) - 70) / 55, 0.68, 1.35);
        const fx = Math.cos(p.facing || 0);
        const fy = Math.sin(p.facing || 0);
        // Right-hand lateral normal in 2D rink coordinates: (-fy, fx)
        const side = a.side >= 0 ? 1 : -1;
        const jukeVel = (a.toeDrag ? 6.4 : 5.0) * skillMult;
        p.vx += (-fy) * side * jukeVel + fx * 1.4;
        p.vy += fx * side * jukeVel + fy * 1.4;
        p.dekePulse = a.toeDrag ? 1.0 : 0.90;
        if (a.toeDrag) {
          p.finesseMove = 'toe_drag';
          p.finesseTotal = 0.38;
          p.finesseTimer = 0.38;
          p.finesseDir = side;
        }
        if (state.sfx) state.sfx.stickTap();
        return;
      }
      case 'spin': {
        if (!hasPuck || (p.finesseCooldown || 0) > 0) return;
        const pck = getEffectiveSkill(p, 'puckControl', 84);
        const skillMult = clamp(0.80 + (pck - 72) / 60, 0.72, 1.30);
        const spinDir = (p.humanCtrl && (p.humanCtrl.dekeCommitSide || p.humanCtrl.recentDekeSide))
          ? Math.sign(p.humanCtrl.dekeCommitSide || p.humanCtrl.recentDekeSide)
          : ((p.vy || 0) >= 0 ? 1 : -1);
        p.finesseMove = 'spin_o_rama';
        p.finesseTotal = 0.50;
        p.finesseTimer = 0.50;
        p.finesseDir = spinDir || 1;
        p.finesseCooldown = 1.30;
        p.dekePulse = 1.0;
        const curSpd = Math.hypot(p.vx || 0, p.vy || 0);
        if (curSpd > 3.0) {
          const boost = 1.0 + 0.14 * skillMult;
          p.vx *= boost;
          p.vy *= boost;
        }
        if (state.sfx) state.sfx.stickTap();
        return;
      }
      default:
    }
  }

  _shotVariant(p) {
    const goalX = getOpponentGoalX(p.team);
    const dist = Math.hypot(goalX - p.x, 50 - p.y);
    if (p.humanCtrl && dist < 34) {
      if (
        p.humanCtrl.dekeSide !== 0 ||
        p.humanCtrl.dekeCommitSide !== 0 ||
        (p.humanCtrl.recentDekeTimer || 0) > 0 ||
        (p.finesseTimer || 0) > 0
      ) {
        return 'deke';
      }
      if (Math.abs(p.vy || 0) > 9.5) return 'across';
    }
    return null;
  }

  _pickPassTarget(state, s, p, i) {
    const mates = state.players.filter(o => o.team === p.team && o !== p && !o.isGoalie && !isPlayerUnavailable(o) && !(o.knockdownTimer > 0));
    if (!mates.length) return null;
    const [wx, wy] = this._stickToWorld(s, i.mx, i.my);
    const mag = Math.hypot(wx, wy);
    const ax = mag > 0.3 ? wx / mag : Math.cos(p.facing || 0);
    const ay = mag > 0.3 ? wy / mag : Math.sin(p.facing || 0);
    let best = null;
    let bestScore = -Infinity;
    for (const m of mates) {
      const dx = m.x - p.x;
      const dy = m.y - p.y;
      const d = Math.hypot(dx, dy) || 1;
      const cos = (dx * ax + dy * ay) / d;
      // lane safety: penalize opponents near the pass line
      let laneRisk = 0;
      for (const o of state.players) {
        if (o.team === p.team || isPlayerUnavailable(o)) continue;
        const t = clamp(((o.x - p.x) * dx + (o.y - p.y) * dy) / (d * d), 0, 1);
        const px = p.x + dx * t;
        const py = p.y + dy * t;
        const od = Math.hypot(o.x - px, o.y - py);
        if (od < 4.5) laneRisk += (4.5 - od) * 0.06;
      }
      const sc = cos * 1.6 - d / 220 - laneRisk;
      if (sc > bestScore) { bestScore = sc; best = m; }
    }
    return best;
  }
}
