// ============================================================================
// replay.js — 2-Angle 0.5x Slow-Motion Instant Replay System (Goals & Big Saves)
// ============================================================================
// Continuously records a compact ~2.8 sim-second rolling ring buffer of skater,
// goalie, and puck states. When a Goal or Really Significant Save occurs (and
// `enabled === true`, the default), captures a brief ~0.36 sim-second post-roll
// (so the puck hits the back mesh or settles into the glove) and plays back two
// distinct 0.5x slow-motion camera angles:
//   - Angle 1/2: High-Slot Attack Cam (full pass/setup + release)
//   - Angle 2/2: Goal-Line Crease Cam (tight reverse-corner close-up on the net)
// Fully skippable at any instant (`skip()`, `nextAngle()`, or `Replays: Off`).

import { clamp, lerp, isLeftSide, RINK } from './ai.js';
import { LIVE_BROADCAST_PACE } from './physics.js';

function lerpAngle(a, b, t) {
  let diff = b - a;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

export class InstantReplayController {
  /**
   * @param {object} [opts]
   * @param {(hudState: object | null) => void} [opts.onHudChange]
   * @param {(meta: object) => void} [opts.onAngle2Start]
   */
  constructor(opts = {}) {
    this.enabled = true; // Plays by default!
    this.replaySpeed = 0.5; // 0.5x slow-motion speed
    this.onHudChange = opts.onHudChange || null;
    this.onAngle2Start = opts.onAngle2Start || null;
    this.onReplayComplete = opts.onReplayComplete || null;

    this.maxHistorySimSec = 4.2;
    this.recordInterval = 0.024; // ~41.6 Hz — interpolated at 60+ FPS during 0.5x playback
    this._ringCap = 192;
    this._ring = new Array(this._ringCap);
    this._ringHead = 0; // index of oldest valid slot
    this._ringCount = 0;
    this._recordAccum = 0;
    this.simClock = 0;

    this.pendingTrigger = null; // { kind, title, goalSide, originY, eventSimTime, postRollRem }
    this.activeReplay = null;   // { id, kind, title, goalSide, originY, angles, angleIdx, cursor, holdTimer, clipFrames }
    this.capturingDeferredShatter = null;
    this.deferredShatterClip = null;
    this.saveCooldown = 0;      // Real-time seconds between save replays so they stay truly special
    this._seq = 1;
  }

  get isPlaying() {
    return Boolean(this.activeReplay);
  }

  toggleEnabled() {
    this.enabled = !this.enabled;
    if (!this.enabled) {
      this.cancelAll();
    }
    return this.enabled;
  }

  getButtonLabel() {
    return this.enabled ? 'Replays: On' : 'Replays: Off';
  }

  reset() {
    this._ringHead = 0;
    this._ringCount = 0;
    this._recordAccum = 0;
    this.simClock = 0;
    this.saveCooldown = 0;
    this.capturingDeferredShatter = null;
    this.deferredShatterClip = null;
    this.cancelAll();
  }

  cancelAll() {
    this.pendingTrigger = null;
    if (this.activeReplay) {
      this.activeReplay = null;
      if (this.onHudChange) this.onHudChange(null);
    }
  }

  skip() {
    if (!this.activeReplay && !this.pendingTrigger) return;
    const finished = this.activeReplay || this.pendingTrigger;
    this.cancelAll();
    if (finished && this.onReplayComplete) {
      this.onReplayComplete(finished);
    }
  }

  nextAngle() {
    const rep = this.activeReplay;
    if (!rep) return;
    if (rep.angleIdx + 1 < rep.angles.length) {
      rep.angleIdx++;
      const ang = rep.angles[rep.angleIdx];
      rep.cursor = ang.startSim;
      rep.holdTimer = 0;
      this._emitHud();
      if (rep.angleIdx === 1 && this.onAngle2Start) {
        this.onAngle2Start({ kind: rep.kind, title: rep.title });
      }
    } else {
      this.skip();
    }
  }

  _writeSnapshot(state) {
    let writeIdx;
    if (this._ringCount < this._ringCap) {
      writeIdx = (this._ringHead + this._ringCount) % this._ringCap;
      this._ringCount++;
    } else {
      writeIdx = this._ringHead;
      this._ringHead = (this._ringHead + 1) % this._ringCap;
    }

    const puck = state.puck;
    let snap = this._ring[writeIdx];
    if (!snap) {
      snap = { t: 0, puck: { trail: [] }, players: [] };
      this._ring[writeIdx] = snap;
    }
    snap.t = this.simClock;

    const sp = snap.puck;
    sp.x = puck.x;
    sp.y = puck.y;
    sp.z = puck.z || 0;
    sp.vx = puck.vx;
    sp.vy = puck.vy;
    sp.isShot = Boolean(puck.isShot);
    sp.isSlapshot = Boolean(puck.isSlapshot);
    sp.shotTeam = puck.shotTeam || null;
    sp.ownerId = puck.owner ? puck.owner.id : null;

    const srcTrail = Array.isArray(puck.trail) ? puck.trail : null;
    const trailLen = srcTrail ? srcTrail.length : 0;
    sp.trail.length = trailLen;
    for (let i = 0; i < trailLen; i++) {
      const pt = srcTrail[i];
      let dst = sp.trail[i];
      if (!dst) {
        dst = { x: 0, y: 0, z: 0, speed: 0, isShot: false, isSlapshot: false };
        sp.trail[i] = dst;
      }
      dst.x = pt.x;
      dst.y = pt.y;
      dst.z = pt.z;
      dst.speed = pt.speed;
      dst.isShot = pt.isShot;
      dst.isSlapshot = pt.isSlapshot;
    }

    const srcPlayers = state.players;
    const pLen = srcPlayers.length;
    snap.players.length = pLen;
    for (let i = 0; i < pLen; i++) {
      const p = srcPlayers[i];
      let dp = snap.players[i];
      if (!dp) {
        dp = {};
        snap.players[i] = dp;
      }
      dp.id = p.id;
      dp.x = p.x;
      dp.y = p.y;
      dp.vx = p.vx;
      dp.vy = p.vy;
      dp.facing = p.facing;
      dp.aiTag = p.aiTag || '';
      dp.celebRole = p.celebRole || null;
      dp.celebStyle = p.celebStyle || null;
      dp.concededReaction = p.concededReaction || null;
      dp.slapWindupTimer = p.slapWindupTimer || 0;
      dp.slapWindupTotal = p.slapWindupTotal || 0.45;
      dp.slapFollowTimer = p.slapFollowTimer || 0;
      dp.hitAnimTimer = p.hitAnimTimer || 0;
      dp.hitAnimTotal = p.hitAnimTotal || 0.48;
      dp.checkAnimStyle = p.checkAnimStyle || null;
      dp.checkSide = p.checkSide || 1;
      dp.checkOffBalanceTimer = p.checkOffBalanceTimer || 0;
      dp.knockdownTimer = p.knockdownTimer || 0;
      dp.knockdownTotal = p.knockdownTotal || 1.25;
      dp.knockdownStyle = p.knockdownStyle || null;
      dp.knockdownDir = p.knockdownDir || 1;
      dp.stumbleTimer = p.stumbleTimer || 0;
      dp.stumbleTotal = p.stumbleTotal || 0.65;
      dp.stumbleStyle = p.stumbleStyle || null;
      dp.stumbleDir = p.stumbleDir || 1;
      dp.saveType = p.saveType || null;
      dp.saveTimer = p.saveTimer || 0;
      dp.saveSide = p.saveSide || 1;
      dp.heldSaveType = p.heldSaveType || null;
      dp.saveCatchZ = p.saveCatchZ || 0;
      dp.saveCatchSide = p.saveCatchSide || 0;
      dp.penaltyState = p.penaltyState || null;
      dp.penaltyClock = p.penaltyClock || 0;
      dp.dazedTimer = p.dazedTimer || 0;
      dp.shatteredState = p.shatteredState || null;
      dp.destructionKind = p.destructionKind || null;
      dp.shatterPieces = Array.isArray(p.shatterPieces)
        ? p.shatterPieces.map(pc => ({
            part: pc.part,
            x: pc.x,
            y: pc.y,
            z: pc.z,
            rx: pc.rx || 0,
            ry: pc.ry || 0,
            rz: pc.rz || 0,
            sx: pc.sx || 1,
            sy: pc.sy || 1,
            sz: pc.sz || 1,
            pinnedFlat: Boolean(pc.pinnedFlat),
            buriedLegsUp: Boolean(pc.buriedLegsUp)
          }))
        : null;
    }

    snap.bigBen = state.bigBen ? { ...state.bigBen } : null;
    if (snap.bigBen && snap.bigBen.chaseDude) {
      const cd = snap.bigBen.chaseDude;
      snap.bigBen.chaseDude = {
        ...cd,
        shatterPieces: Array.isArray(cd.shatterPieces) ? cd.shatterPieces.map(pc => ({ ...pc })) : null
      };
    }
    if (snap.bigBen && Array.isArray(snap.bigBen.knockedOutIds)) {
      snap.bigBen.knockedOutIds = snap.bigBen.knockedOutIds.slice();
    }
    snap.ringDudes = (state.ringDudes && Array.isArray(state.ringDudes.invaders) && state.ringDudes.invaders.length > 0)
      ? {
          phase: state.ringDudes.phase,
          cheerSide: state.ringDudes.cheerSide,
          cheerTeamId: state.ringDudes.cheerTeamId,
          cheerShort: state.ringDudes.cheerShort,
          invaders: state.ringDudes.invaders.map(d => ({
            ...d,
            shatterPieces: Array.isArray(d.shatterPieces)
              ? d.shatterPieces.map(pc => ({
                  part: pc.part,
                  x: pc.x,
                  y: pc.y,
                  z: pc.z,
                  rx: pc.rx || 0,
                  ry: pc.ry || 0,
                  rz: pc.rz || 0,
                  sx: pc.sx || 1,
                  sy: pc.sy || 1,
                  sz: pc.sz || 1,
                  pinnedFlat: Boolean(pc.pinnedFlat),
                  buriedLegsUp: Boolean(pc.buriedLegsUp)
                }))
              : null
          }))
        }
      : null;

    const cutoff = this.simClock - this.maxHistorySimSec;
    while (this._ringCount > 2) {
      const secondIdx = (this._ringHead + 1) % this._ringCap;
      if (this._ring[secondIdx].t < cutoff) {
        this._ringHead = secondIdx;
        this._ringCount--;
      } else {
        break;
      }
    }
  }

  _findOriginY(lookbackT, fallbackY) {
    for (let k = this._ringCount - 1; k >= 0; k--) {
      const f = this._ring[(this._ringHead + k) % this._ringCap];
      if (f && f.t <= lookbackT) return f.puck.y;
    }
    return fallbackY;
  }

  _cloneOrderedClipFrames() {
    const out = new Array(this._ringCount);
    for (let k = 0; k < this._ringCount; k++) {
      const s = this._ring[(this._ringHead + k) % this._ringCap];
      out[k] = {
        t: s.t,
        bigBen: s.bigBen ? { ...s.bigBen } : null,
        ringDudes: s.ringDudes
          ? {
              ...s.ringDudes,
              invaders: s.ringDudes.invaders.map(d => ({
                ...d,
                shatterPieces: d.shatterPieces ? d.shatterPieces.map(pc => ({ ...pc })) : null
              }))
            }
          : null,
        puck: {
          x: s.puck.x,
          y: s.puck.y,
          z: s.puck.z,
          vx: s.puck.vx,
          vy: s.puck.vy,
          isShot: s.puck.isShot,
          isSlapshot: s.puck.isSlapshot,
          shotTeam: s.puck.shotTeam,
          ownerId: s.puck.ownerId,
          trail: s.puck.trail.map(pt => ({ ...pt }))
        },
        players: s.players.map(p => ({
          ...p,
          shatterPieces: p.shatterPieces ? p.shatterPieces.map(pc => ({ ...pc })) : null
        }))
      };
    }
    return out;
  }

  recordFrame(state, simDt) {
    if (simDt <= 0 || this.activeReplay) return;
    this.simClock += simDt;
    if (!this.enabled) return;

    this._recordAccum += simDt;
    const finishingPostRoll = Boolean(
      (this.pendingTrigger && (this.pendingTrigger.postRollRem - simDt) <= 0) ||
      (this.capturingDeferredShatter && (this.capturingDeferredShatter.postRollRem - simDt) <= 0)
    );
    if (this._ringCount === 0 || this._recordAccum >= this.recordInterval || finishingPostRoll) {
      this._recordAccum = 0;
      this._writeSnapshot(state);
    }

    if (this.capturingDeferredShatter) {
      this.capturingDeferredShatter.postRollRem -= simDt;
      if (this.capturingDeferredShatter.postRollRem <= 0) {
        const cap = this.capturingDeferredShatter;
        this.capturingDeferredShatter = null;
        if (this._ringCount >= 8) {
          this.deferredShatterClip = {
            meta: cap.meta,
            eventSimTime: cap.eventSimTime,
            clipFrames: this._cloneOrderedClipFrames()
          };
        }
      }
    }

    if (this.pendingTrigger) {
      this.pendingTrigger.postRollRem -= simDt;
      if (this.pendingTrigger.postRollRem <= 0) {
        this._launchFromPending();
      }
    }
  }

  captureDeferredShatterHit(state, meta) {
    if (!this.enabled) return;
    this._writeSnapshot(state);
    this.deferredShatterClip = null;
    this.capturingDeferredShatter = {
      meta: meta ? { ...meta } : {},
      eventSimTime: this.simClock,
      postRollRem: 1.25
    };
  }

  launchDeferredShatterReplay(state, victim = null) {
    if (!this.enabled) {
      this.capturingDeferredShatter = null;
      this.deferredShatterClip = null;
      return false;
    }
    // If whistle happened quickly before the 1.25s post-roll finished, freeze whatever we captured right now!
    if (!this.deferredShatterClip && this.capturingDeferredShatter && this._ringCount >= 6) {
      this._writeSnapshot(state);
      const cap = this.capturingDeferredShatter;
      this.capturingDeferredShatter = null;
      this.deferredShatterClip = {
        meta: cap.meta,
        eventSimTime: cap.eventSimTime,
        clipFrames: this._cloneOrderedClipFrames()
      };
    }
    const saved = this.deferredShatterClip;
    this.deferredShatterClip = null;
    this.capturingDeferredShatter = null;

    let clipFrames = saved && saved.clipFrames;
    let eventSimTime = saved ? saved.eventSimTime : this.simClock - 0.5;
    const meta = (saved && saved.meta) || (victim && victim.shatteredMeta) || {};

    if (!clipFrames || clipFrames.length < 6) {
      if (this._ringCount >= 6) {
        clipFrames = this._cloneOrderedClipFrames();
        eventSimTime = clipFrames[Math.max(0, clipFrames.length - 4)].t;
      } else {
        return false;
      }
    }

    this.pendingTrigger = null;
    const isBigBen = Boolean(meta && meta.isBigBen);
    const minT = clipFrames[0].t;
    const maxT = clipFrames[clipFrames.length - 1].t;
    const clipEnd = Math.min(maxT, eventSimTime + 1.15);
    const angle1Start = Math.max(minT, eventSimTime - (isBigBen ? 1.55 : 1.35));
    const angle2Start = Math.max(minT, eventSimTime - (isBigBen ? 0.95 : 0.85));
    if (clipEnd - angle1Start < 0.30) return false;

    const hitterStr = (meta.hitterName || 'CLEAN CHECK').toUpperCase();
    const victimStr = (meta.victimName || (victim && victim.name) || 'SKATER').toUpperCase();
    const bbVariant = meta.variant || 'glass_crash';
    const dKind = meta.destructionKind || (victim && victim.destructionKind) || 'classic_shatter';

    let replayTitle;
    let replayAngles;
    if (isBigBen) {
      if (bbVariant === 'cannonball_splash') {
        replayTitle = `FAN DISASTER: BIG BEN CANNONBALLS FROM THE RAFTERS!`;
        replayAngles = [
          { index: 0, label: 'ANGLE 1/2 • RAFTER-DROP CAM (BIG BEN)', startSim: angle1Start, endSim: clipEnd },
          { index: 1, label: 'ANGLE 2/2 • ICE-CRATER SHOCKWAVE CAM',  startSim: angle2Start, endSim: clipEnd }
        ];
      } else if (bbVariant === 'runaway_cart') {
        replayTitle = `FAN DISASTER: BIG BEN BARREL-ROLL BOWLING STRIKE!`;
        replayAngles = [
          { index: 0, label: 'ANGLE 1/2 • BOWLING-LANE CAM (BIG BEN)', startSim: angle1Start, endSim: clipEnd },
          { index: 1, label: 'ANGLE 2/2 • ICE-LEVEL BARREL-ROLL CAM',  startSim: angle2Start, endSim: clipEnd }
        ];
      } else if (bbVariant === 'bench_crowd_surf') {
        replayTitle = `FAN DISASTER: BIG BEN VAULTS OVER THE GLASS!`;
        replayAngles = [
          { index: 0, label: 'ANGLE 1/2 • OVER-THE-GLASS CAM (BIG BEN)', startSim: angle1Start, endSim: clipEnd },
          { index: 1, label: 'ANGLE 2/2 • SEISMIC BUTT-DROP CAM',        startSim: angle2Start, endSim: clipEnd }
        ];
      } else {
        replayTitle = `FAN DISASTER: BIG BEN CRASHES THROUGH THE GLASS!`;
        replayAngles = [
          { index: 0, label: 'ANGLE 1/2 • GLASS-SHATTER CAM (BIG BEN)', startSim: angle1Start, endSim: clipEnd },
          { index: 1, label: 'ANGLE 2/2 • ICE-LEVEL BELLY-FLOP CAM',    startSim: angle2Start, endSim: clipEnd }
        ];
      }
    } else {
      const verb = dKind === 'pancake_flatten'
        ? 'PANCAKES'
        : (dKind === 'sky_launch'
            ? 'LAUNCHES'
            : (dKind === 'ice_drill_bury'
                ? 'PLANTS'
                : (dKind === 'tornado_yard_sale'
                    ? 'CYCLONES'
                    : 'SHATTERS')));
      replayTitle = `LEGAL MONSTER HIT: ${hitterStr} ${verb} ${victimStr}`;
      replayAngles = [
        { index: 0, label: 'ANGLE 1/2 • CRUNCH CAM (CLEAN CHECK)', startSim: angle1Start, endSim: clipEnd },
        { index: 1, label: 'ANGLE 2/2 • ICE-LEVEL IMPACT CAM',     startSim: angle2Start, endSim: clipEnd }
      ];
    }

    const id = this._seq++;
    this.activeReplay = {
      id,
      kind: 'clean_shatter_hit',
      title: replayTitle,
      goalSide: (meta.impactX || 100) < 100 ? 'left' : 'right',
      scoringSide: null,
      eventSimTime,
      originY: meta.impactY ?? 50,
      impactX: meta.impactX ?? 100,
      impactY: meta.impactY ?? 50,
      shatterVictimId: (victim && victim.id) || meta.victimId || null,
      shatterMeta: meta,
      clipFrames,
      angles: replayAngles,
      angleIdx: 0,
      cursor: angle1Start,
      holdTimer: 0
    };
    this._emitHud();
    return true;
  }

  triggerGoalReplay(state, goalEvent, scoringSide) {
    if (!this.enabled || this._ringCount < 10) return;
    this._writeSnapshot(state);
    const goalSide = isLeftSide(scoringSide) ? 'right' : 'left';
    const scorerName = (goalEvent && goalEvent.scorer && goalEvent.scorer.name) || 'Goal';
    const prefix = state.isOvertime ? 'OT WINNER' : 'GOAL';

    // Look back ~0.6s to find the shooter's release Y so camera frames the shooting lane!
    const originY = this._findOriginY(this.simClock - 0.55, state.puck.y);

    // Allow ~1.48 sim-seconds (~2.0 real seconds) of LIVE goal celebration, teammate huddle & beaten goalie reaction first!
    this.pendingTrigger = {
      kind: 'goal',
      title: `${prefix}: ${scorerName.toUpperCase()}`,
      goalSide,
      scoringSide: scoringSide || state.statusTeam || null,
      originY,
      eventSimTime: this.simClock,
      postRollRem: 1.48
    };
  }

  triggerSaveReplay(state, saveInfo) {
    if (!this.enabled || this.saveCooldown > 0 || this.pendingTrigger || this.activeReplay || this._ringCount < 10) {
      return;
    }
    const goalie = saveInfo && saveInfo.goalie;
    if (!goalie) return;
    this._writeSnapshot(state);

    this.saveCooldown = 24.0; // Keep save replays reserved for rare, standout moments!
    const goalSide = isLeftSide(goalie.team) ? 'left' : 'right';
    const originY = this._findOriginY(this.simClock - 0.45, 50);

    this.pendingTrigger = {
      kind: 'save',
      title: `GREAT SAVE: ${goalie.name.toUpperCase()}`,
      goalSide,
      scoringSide: null,
      originY,
      eventSimTime: this.simClock,
      postRollRem: 0.32
    };
  }

  _launchFromPending() {
    const trig = this.pendingTrigger;
    this.pendingTrigger = null;
    if (!trig || !this.enabled || this._ringCount < 8) return;

    const clipFrames = this._cloneOrderedClipFrames();
    const minT = clipFrames[0].t;
    const maxT = clipFrames[clipFrames.length - 1].t;
    const clipEnd = Math.min(maxT, trig.eventSimTime + (trig.kind === 'goal' ? 0.62 : 0.34));

    const angle1Start = Math.max(minT, trig.eventSimTime - 1.50);
    const angle2Start = Math.max(minT, trig.eventSimTime - 1.08);
    if (clipEnd - angle1Start < 0.45) return;

    const id = this._seq++;
    this.activeReplay = {
      id,
      kind: trig.kind,
      title: trig.title,
      goalSide: trig.goalSide,
      scoringSide: trig.scoringSide || null,
      eventSimTime: trig.eventSimTime,
      originY: trig.originY,
      clipFrames,
      angles: [
        { index: 0, label: 'ANGLE 1/2 • SLOT CAM',   startSim: angle1Start, endSim: clipEnd },
        { index: 1, label: 'ANGLE 2/2 • CREASE CAM', startSim: angle2Start, endSim: clipEnd }
      ],
      angleIdx: 0,
      cursor: angle1Start,
      holdTimer: 0
    };
    this._emitHud();
  }

  _emitHud() {
    if (!this.onHudChange) return;
    const rep = this.activeReplay;
    if (!rep) {
      this.onHudChange(null);
      return;
    }
    const ang = rep.angles[rep.angleIdx];
    this.onHudChange({
      kind: rep.kind,
      title: rep.title,
      angleLabel: ang.label,
      angleIdx: rep.angleIdx,
      totalAngles: rep.angles.length,
      hasNextAngle: rep.angleIdx + 1 < rep.angles.length
    });
  }

  /**
   * Advances cooldowns and, when an Instant Replay is playing, advances the 0.5x
   * slow-motion playback cursor and returns `{ renderState, replaySimDt }`.
   */
  update(rawDt, liveState) {
    if (!liveState.paused && this.saveCooldown > 0) {
      this.saveCooldown = Math.max(0, this.saveCooldown - rawDt);
    }

    const rep = this.activeReplay;
    if (!rep) return null;

    const ang = rep.angles[rep.angleIdx];
    let replaySimDt = 0;

    if (!liveState.paused) {
      if (rep.cursor < ang.endSim) {
        replaySimDt = rawDt * LIVE_BROADCAST_PACE * this.replaySpeed;
        rep.cursor = Math.min(ang.endSim, rep.cursor + replaySimDt);
      } else {
        rep.holdTimer += rawDt;
        if (rep.holdTimer >= 0.24) {
          if (rep.angleIdx + 1 < rep.angles.length) {
            this.nextAngle();
            return this.update(0, liveState);
          } else {
            const doneInfo = rep;
            this.cancelAll();
            if (this.onReplayComplete) this.onReplayComplete(doneInfo);
            return null;
          }
        }
      }
    }

    const renderState = this._buildInterpolatedRenderState(rep, liveState);
    return { renderState, replaySimDt };
  }

  _buildInterpolatedRenderState(rep, liveState) {
    const frames = rep.clipFrames;
    const t = rep.cursor;

    let idxA = 0;
    while (idxA + 1 < frames.length && frames[idxA + 1].t <= t) {
      idxA++;
    }
    const fA = frames[idxA];
    const fB = frames[Math.min(idxA + 1, frames.length - 1)];
    const span = fB.t - fA.t;
    const alpha = span > 1e-5 ? clamp((t - fA.t) / span, 0, 1) : 0;

    const mapB = new Map();
    for (const pb of fB.players) mapB.set(pb.id, pb);
    const mapA = new Map();
    for (const pa of fA.players) mapA.set(pa.id, pa);

    const interpPlayers = liveState.players.map(baseP => {
      const sa = mapA.get(baseP.id);
      const sb = mapB.get(baseP.id) || sa;
      if (!sa) return baseP;
      const pickSnap = alpha < 0.5 ? sa : sb;

      let interpPieces = null;
      if (Array.isArray(sa.shatterPieces) && Array.isArray(sb.shatterPieces) && sa.shatterPieces.length === sb.shatterPieces.length) {
        interpPieces = sa.shatterPieces.map((pa, idx) => {
          const pb = sb.shatterPieces[idx] || pa;
          const pickP = alpha < 0.5 ? pa : pb;
          return {
            part: pa.part,
            x: lerp(pa.x, pb.x, alpha),
            y: lerp(pa.y, pb.y, alpha),
            z: lerp(pa.z, pb.z, alpha),
            rx: lerp(pa.rx || 0, pb.rx || 0, alpha),
            ry: lerpAngle(pa.ry || 0, pb.ry || 0, alpha),
            rz: lerp(pa.rz || 0, pb.rz || 0, alpha),
            sx: lerp(pa.sx || 1, pb.sx || 1, alpha),
            sy: lerp(pa.sy || 1, pb.sy || 1, alpha),
            sz: lerp(pa.sz || 1, pb.sz || 1, alpha),
            pinnedFlat: Boolean(pickP.pinnedFlat),
            buriedLegsUp: Boolean(pickP.buriedLegsUp)
          };
        });
      } else if (Array.isArray(pickSnap.shatterPieces)) {
        interpPieces = pickSnap.shatterPieces.map(pc => ({ ...pc }));
      }

      return {
        ...baseP,
        x: lerp(sa.x, sb.x, alpha),
        y: lerp(sa.y, sb.y, alpha),
        vx: lerp(sa.vx, sb.vx, alpha),
        vy: lerp(sa.vy, sb.vy, alpha),
        facing: lerpAngle(sa.facing, sb.facing, alpha),
        aiTag: '',
        celebRole: pickSnap.celebRole || null,
        celebStyle: pickSnap.celebStyle || null,
        concededReaction: pickSnap.concededReaction || null,
        slapWindupTimer: lerp(sa.slapWindupTimer, sb.slapWindupTimer, alpha),
        slapWindupTotal: pickSnap.slapWindupTotal,
        slapFollowTimer: lerp(sa.slapFollowTimer, sb.slapFollowTimer, alpha),
        hitAnimTimer: lerp(sa.hitAnimTimer, sb.hitAnimTimer, alpha),
        hitAnimTotal: pickSnap.hitAnimTotal || 0.48,
        checkAnimStyle: pickSnap.checkAnimStyle || null,
        checkSide: pickSnap.checkSide || 1,
        checkOffBalanceTimer: lerp(sa.checkOffBalanceTimer || 0, sb.checkOffBalanceTimer || 0, alpha),
        knockdownTimer: lerp(sa.knockdownTimer, sb.knockdownTimer, alpha),
        knockdownTotal: pickSnap.knockdownTotal || 1.25,
        knockdownStyle: pickSnap.knockdownStyle || null,
        knockdownDir: pickSnap.knockdownDir || 1,
        stumbleTimer: lerp(sa.stumbleTimer || 0, sb.stumbleTimer || 0, alpha),
        stumbleTotal: pickSnap.stumbleTotal || 0.65,
        stumbleStyle: pickSnap.stumbleStyle || null,
        stumbleDir: pickSnap.stumbleDir || 1,
        saveType: pickSnap.saveType,
        saveTimer: lerp(sa.saveTimer, sb.saveTimer, alpha),
        saveSide: pickSnap.saveSide,
        heldSaveType: pickSnap.heldSaveType || null,
        saveCatchZ: lerp(sa.saveCatchZ || 0, sb.saveCatchZ || 0, alpha),
        saveCatchSide: lerp(sa.saveCatchSide || 0, sb.saveCatchSide || 0, alpha),
        penaltyState: pickSnap.penaltyState || null,
        penaltyClock: pickSnap.penaltyClock || 0,
        dazedTimer: lerp(sa.dazedTimer || 0, sb.dazedTimer || 0, alpha),
        shatteredState: pickSnap.shatteredState || null,
        destructionKind: pickSnap.destructionKind || null,
        shatterPieces: interpPieces
      };
    });

    const ownerSnap = alpha < 0.5 ? fA.puck : fB.puck;
    const ownerPlayer = ownerSnap.ownerId
      ? interpPlayers.find(pl => pl.id === ownerSnap.ownerId) || null
      : null;

    const interpPuck = {
      x: lerp(fA.puck.x, fB.puck.x, alpha),
      y: lerp(fA.puck.y, fB.puck.y, alpha),
      z: lerp(fA.puck.z || 0, fB.puck.z || 0, alpha),
      vx: lerp(fA.puck.vx, fB.puck.vx, alpha),
      vy: lerp(fA.puck.vy, fB.puck.vy, alpha),
      isShot: ownerSnap.isShot,
      isSlapshot: ownerSnap.isSlapshot,
      shotTeam: ownerSnap.shotTeam,
      owner: ownerPlayer,
      trail: ownerSnap.trail
    };

    let interpBigBen = null;
    const bbPick = alpha < 0.5 ? fA.bigBen : fB.bigBen;
    if (bbPick) {
      interpBigBen = { ...bbPick };
      if (fA.bigBen && fB.bigBen && fA.bigBen.phase === fB.bigBen.phase) {
        interpBigBen.timer = lerp(fA.bigBen.timer || 0, fB.bigBen.timer || 0, alpha);
        interpBigBen.breakElapsed = lerp(fA.bigBen.breakElapsed || 0, fB.bigBen.breakElapsed || 0, alpha);
        interpBigBen.crackLevel = lerp(fA.bigBen.crackLevel || 0, fB.bigBen.crackLevel || 0, alpha);
        interpBigBen.shockwaveTimer = lerp(fA.bigBen.shockwaveTimer || 0, fB.bigBen.shockwaveTimer || 0, alpha);
        if (typeof fA.bigBen.x === 'number' && typeof fB.bigBen.x === 'number') {
          interpBigBen.x = lerp(fA.bigBen.x, fB.bigBen.x, alpha);
        }
        if (typeof fA.bigBen.landingX === 'number' && typeof fB.bigBen.landingX === 'number') {
          interpBigBen.landingX = lerp(fA.bigBen.landingX, fB.bigBen.landingX, alpha);
        }
        if (typeof fA.bigBen.landingY === 'number' && typeof fB.bigBen.landingY === 'number') {
          interpBigBen.landingY = lerp(fA.bigBen.landingY, fB.bigBen.landingY, alpha);
        }
        if (typeof fA.bigBen.airY === 'number' && typeof fB.bigBen.airY === 'number') {
          interpBigBen.airY = lerp(fA.bigBen.airY, fB.bigBen.airY, alpha);
        }
        const cdA = fA.bigBen.chaseDude;
        const cdB = fB.bigBen.chaseDude;
        if (cdA && cdB && interpBigBen.chaseDude && cdA.shatteredState === cdB.shatteredState) {
          interpBigBen.chaseDude = {
            ...interpBigBen.chaseDude,
            x: lerp(cdA.x, cdB.x, alpha),
            y: lerp(cdA.y, cdB.y, alpha),
            brawlLiftY: lerp(cdA.brawlLiftY || 0, cdB.brawlLiftY || 0, alpha)
          };
        }
      }
    }

    let interpRingDudes = null;
    const rdPick = alpha < 0.5 ? fA.ringDudes : fB.ringDudes;
    if (rdPick && Array.isArray(rdPick.invaders) && rdPick.invaders.length > 0) {
      const aInv = (fA.ringDudes && Array.isArray(fA.ringDudes.invaders)) ? fA.ringDudes.invaders : null;
      const bInv = (fB.ringDudes && Array.isArray(fB.ringDudes.invaders)) ? fB.ringDudes.invaders : null;
      interpRingDudes = {
        ...rdPick,
        invaders: rdPick.invaders.map(dPick => {
          const dA = aInv ? aInv.find(x => x.id === dPick.id) : null;
          const dB = bInv ? bInv.find(x => x.id === dPick.id) : null;
          if (!dA || !dB) return { ...dPick };
          let pieces = dPick.shatterPieces;
          if (Array.isArray(dA.shatterPieces) && Array.isArray(dB.shatterPieces) && dA.shatterPieces.length === dB.shatterPieces.length) {
            pieces = dA.shatterPieces.map((pa, idx) => {
              const pb = dB.shatterPieces[idx];
              const pickP = alpha < 0.5 ? pa : pb;
              return {
                part: pa.part,
                x: lerp(pa.x, pb.x, alpha),
                y: lerp(pa.y, pb.y, alpha),
                z: lerp(pa.z, pb.z, alpha),
                rx: lerp(pa.rx || 0, pb.rx || 0, alpha),
                ry: lerpAngle(pa.ry || 0, pb.ry || 0, alpha),
                rz: lerp(pa.rz || 0, pb.rz || 0, alpha),
                sx: lerp(pa.sx || 1, pb.sx || 1, alpha),
                sy: lerp(pa.sy || 1, pb.sy || 1, alpha),
                sz: lerp(pa.sz || 1, pb.sz || 1, alpha),
                pinnedFlat: Boolean(pickP.pinnedFlat),
                buriedLegsUp: Boolean(pickP.buriedLegsUp)
              };
            });
          }
          return {
            ...dPick,
            x: lerp(dA.x, dB.x, alpha),
            y: lerp(dA.y, dB.y, alpha),
            vx: lerp(dA.vx || 0, dB.vx || 0, alpha),
            vy: lerp(dA.vy || 0, dB.vy || 0, alpha),
            facing: lerpAngle(dA.facing || 0, dB.facing || 0, alpha),
            shatterPieces: pieces
          };
        })
      };
    }

    const goalX = rep.goalSide === 'left' ? RINK.GOAL_LEFT_X : RINK.GOAL_RIGHT_X;
    const goalScoredYet =
      rep.kind === 'goal' &&
      typeof rep.eventSimTime === 'number' &&
      t >= rep.eventSimTime;

    return {
      ...liveState,
      phase: goalScoredYet ? 'goal' : 'play',
      statusTeam: goalScoredYet ? (rep.scoringSide || liveState.statusTeam) : null,
      crowdExcitement: goalScoredYet || rep.kind === 'clean_shatter_hit' ? 1.0 : 0.22,
      showOverlay: false,
      selectedId: null,
      lightningBolt: null,
      bigBen: interpBigBen,
      ringDudes: interpRingDudes,
      players: interpPlayers,
      puck: interpPuck,
      replayCam: {
        cutKey: `${rep.id}_${rep.angleIdx}`,
        angleIndex: rep.angleIdx,
        goalSide: rep.goalSide,
        goalX,
        originY: rep.originY,
        impactX: rep.impactX,
        impactY: rep.impactY,
        kind: rep.kind
      }
    };
  }
}
