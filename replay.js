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

    this.frames = [];
    this.simClock = 0;
    this.maxHistorySimSec = 4.2;

    this.pendingTrigger = null; // { kind, title, goalSide, originY, eventSimTime, postRollRem }
    this.activeReplay = null;   // { id, kind, title, goalSide, originY, angles, angleIdx, cursor, holdTimer, clipFrames }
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
    this.frames.length = 0;
    this.simClock = 0;
    this.saveCooldown = 0;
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

  recordFrame(state, simDt) {
    if (simDt <= 0 || this.activeReplay) return;
    this.simClock += simDt;

    const puck = state.puck;
    const snap = {
      t: this.simClock,
      puck: {
        x: puck.x,
        y: puck.y,
        z: puck.z || 0,
        vx: puck.vx,
        vy: puck.vy,
        isShot: Boolean(puck.isShot),
        isSlapshot: Boolean(puck.isSlapshot),
        shotTeam: puck.shotTeam || null,
        ownerId: puck.owner ? puck.owner.id : null,
        trail: Array.isArray(puck.trail) ? puck.trail.map(pt => ({ x: pt.x, y: pt.y, z: pt.z, speed: pt.speed, isShot: pt.isShot, isSlapshot: pt.isSlapshot })) : []
      },
      players: state.players.map(p => ({
        id: p.id,
        x: p.x,
        y: p.y,
        vx: p.vx,
        vy: p.vy,
        facing: p.facing,
        aiTag: p.aiTag || '',
        celebRole: p.celebRole || null,
        celebStyle: p.celebStyle || null,
        concededReaction: p.concededReaction || null,
        slapWindupTimer: p.slapWindupTimer || 0,
        slapWindupTotal: p.slapWindupTotal || 0.45,
        slapFollowTimer: p.slapFollowTimer || 0,
        hitAnimTimer: p.hitAnimTimer || 0,
        knockdownTimer: p.knockdownTimer || 0,
        saveType: p.saveType || null,
        saveTimer: p.saveTimer || 0,
        saveSide: p.saveSide || 1,
        penaltyState: p.penaltyState || null,
        penaltyClock: p.penaltyClock || 0
      }))
    };

    this.frames.push(snap);
    const cutoff = this.simClock - this.maxHistorySimSec;
    while (this.frames.length > 2 && this.frames[1].t < cutoff) {
      this.frames.shift();
    }

    if (this.pendingTrigger) {
      this.pendingTrigger.postRollRem -= simDt;
      if (this.pendingTrigger.postRollRem <= 0) {
        this._launchFromPending();
      }
    }
  }

  triggerGoalReplay(state, goalEvent, scoringSide) {
    if (!this.enabled || this.frames.length < 12) return;
    const goalSide = isLeftSide(scoringSide) ? 'right' : 'left';
    const scorerName = (goalEvent && goalEvent.scorer && goalEvent.scorer.name) || 'Goal';
    const prefix = state.isOvertime ? 'OT WINNER' : 'GOAL';

    // Look back ~0.6s to find the shooter's release Y so camera frames the shooting lane!
    const lookbackT = this.simClock - 0.55;
    let originY = state.puck.y;
    for (let i = this.frames.length - 1; i >= 0; i--) {
      if (this.frames[i].t <= lookbackT) {
        originY = this.frames[i].puck.y;
        break;
      }
    }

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
    if (!this.enabled || this.saveCooldown > 0 || this.pendingTrigger || this.activeReplay || this.frames.length < 12) {
      return;
    }
    const goalie = saveInfo && saveInfo.goalie;
    if (!goalie) return;

    this.saveCooldown = 24.0; // Keep save replays reserved for rare, standout moments!
    const goalSide = isLeftSide(goalie.team) ? 'left' : 'right';

    const lookbackT = this.simClock - 0.45;
    let originY = 50;
    for (let i = this.frames.length - 1; i >= 0; i--) {
      if (this.frames[i].t <= lookbackT) {
        originY = this.frames[i].puck.y;
        break;
      }
    }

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
    if (!trig || !this.enabled || this.frames.length < 8) return;

    const clipFrames = this.frames.slice();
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
        knockdownTimer: lerp(sa.knockdownTimer, sb.knockdownTimer, alpha),
        saveType: pickSnap.saveType,
        saveTimer: lerp(sa.saveTimer, sb.saveTimer, alpha),
        saveSide: pickSnap.saveSide,
        penaltyState: pickSnap.penaltyState || null,
        penaltyClock: pickSnap.penaltyClock || 0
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

    const goalX = rep.goalSide === 'left' ? RINK.GOAL_LEFT_X : RINK.GOAL_RIGHT_X;
    const goalScoredYet =
      rep.kind === 'goal' &&
      typeof rep.eventSimTime === 'number' &&
      t >= rep.eventSimTime;

    return {
      ...liveState,
      phase: goalScoredYet ? 'goal' : 'play',
      statusTeam: goalScoredYet ? (rep.scoringSide || liveState.statusTeam) : null,
      crowdExcitement: goalScoredYet ? 1.0 : 0.22,
      showOverlay: false,
      selectedId: null,
      lightningBolt: null,
      players: interpPlayers,
      puck: interpPuck,
      replayCam: {
        cutKey: `${rep.id}_${rep.angleIdx}`,
        angleIndex: rep.angleIdx,
        goalSide: rep.goalSide,
        goalX,
        originY: rep.originY,
        kind: rep.kind
      }
    };
  }
}
