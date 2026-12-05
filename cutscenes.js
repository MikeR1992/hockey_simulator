// ============================================================================
// cutscenes.js — 3D Broadcast Reaction Cutscenes (Penalty Anger, Scrums & Frustration)
// ============================================================================
// Renders short (~3.0–3.4s), skippable TV reaction vignettes during stoppages:
//   1. `penalty_anger`   : Offender argues with the striped referee & slams stick before entering the box
//                          (Standard Referees ONLY — Wizard lightning strikes stay 100% live & untouched!)
//   2. `ice_argument`    : Two opposing skaters jaw & shove nose-to-nose while the 2 refs skate in to separate them
//   3. `frustrated_play` : Skater tilts head skyward & slams stick after ringing iron, missing wide, or getting robbed
//
// Zero gameplay/RNG mutation: produces a pure visual `renderState` clone while holding `simDt = 0`.

import { clamp, lerp } from './ai.js';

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
    this.activeScene = null;
    if (this.onHudChange) this.onHudChange(null);
  }

  skip() {
    if (!this.activeScene) return;
    this.activeScene = null;
    this.cooldown = Math.max(this.cooldown, 8.0);
    if (this.onHudChange) this.onHudChange(null);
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
    if (!this.enabled || !state || !event || this.activeScene) return false;

    // Never interrupt Wizard lightning penalties!
    if (event.kind === 'penalty_anger') {
      if (event.referee && event.referee.type === 'wizard') return false;
    } else if (this.cooldown > 0) {
      return false;
    }

    this.cutSeq++;
    const cx = clamp(event.iceX ?? 100, 22, 178);
    const cy = clamp(event.iceY ?? 50, 18, 82);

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
        kicker: `🔥 HEATED REACTION • 5:00 ${String(callName).toUpperCase()}`,
        title: `#${off.num || ''} ${off.name} furiously argues the call with Ref ${refName}!`.trim()
      };
      this._emitHud();
      return true;
    }

    if (event.kind === 'ice_argument' && event.playerA && event.playerB) {
      const pA = event.playerA;
      const pB = event.playerB;
      this.cooldown = 24.0;
      this.activeScene = {
        kind: 'ice_argument',
        timer: 0,
        duration: 3.35,
        bumpPlayed: false,
        cx,
        cy,
        playerAId: pA.id,
        playerBId: pB.id,
        kicker: '🥊 POST-WHISTLE SCRUM • TEMPEST ON THE ICE',
        title: `#${pA.num || ''} ${pA.name} & #${pB.num || ''} ${pB.name} jaw nose-to-nose as officials step in!`.trim()
      };
      if (
        this.commentary &&
        typeof this.commentary.isBusy === 'function' &&
        !this.commentary.isBusy()
      ) {
        this.commentary.enqueueExchange(
          [
            {
              speaker: 'pbp',
              text: `Tempers flaring after the whistle — ${pA.name} and ${pB.name} are right in each other's faces!`,
              delayAfter: 180
            },
            {
              speaker: 'color',
              text: `Both officials skate right in to separate them before the gloves come off, Halbarad!`
            }
          ],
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
      this.cooldown = 26.0;
      this.activeScene = {
        kind: 'frustrated_play',
        timer: 0,
        duration: 2.95,
        slamPlayed: false,
        cx,
        cy,
        playerId: fp.id,
        kicker: '😤 FRUSTRATION ON THE ICE • REACTION CAM',
        title: `#${fp.num || ''} ${fp.name} slams the stick — ${reason}`.trim()
      };
      if (
        this.commentary &&
        typeof this.commentary.isBusy === 'function' &&
        !this.commentary.isBusy()
      ) {
        this.commentary.enqueueExchange(
          [
            {
              speaker: 'color',
              text: `Look at the frustration from ${fp.name} — ${reason.toLowerCase().replace(/!$/, '')}, and the stick pays the price!`
            }
          ],
          1,
          false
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
    this.onHudChange({
      kind: this.activeScene.kind,
      kicker: this.activeScene.kicker,
      title: this.activeScene.title,
      progress: clamp(this.activeScene.timer / Math.max(0.1, this.activeScene.duration), 0, 1)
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
    if (!state.paused) {
      sc.timer += rawDt;
      if (sc.timer >= sc.duration) {
        this.activeScene = null;
        if (this.onHudChange) this.onHudChange(null);
        return null;
      }

      // Crisp stick-slam or chest-shove sound cue during the reaction!
      if ((sc.kind === 'penalty_anger' || sc.kind === 'frustrated_play') && !sc.slamPlayed && sc.timer >= 1.15) {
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
    const cutKey = `cutscene_${this.cutSeq}_${sc.kind}`;

    let clonedPlayers = state.players;
    let clonedRefs = Array.isArray(state.referees) ? state.referees.map(r => ({ ...r })) : [];
    let cutsceneCamera = null;

    if (sc.kind === 'penalty_anger') {
      // Stage offender on the ice near (cx, cy) barking & slamming stick toward the striped ref before stepping into the box!
      const refX = clamp(sc.cx + (sc.cx > 100 ? -8.2 : 8.2), 20, 180);
      const refY = clamp(sc.cy - 4.2, 12, 76);

      clonedPlayers = state.players.map(p => {
        if (p.id !== sc.offenderId) return p;
        return {
          ...p,
          penaltyState: null, // Visible on the ice during the 3s outburst before sitting in the box!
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
      // Stage two opposing skaters nose-to-nose shoving while both refs skate right in to separate them!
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
          facing: Math.PI * 0.42, // Angled toward camera so jersey crest, face & stick slam read clearly!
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
    }

    return {
      ...state,
      isCutscene: true,
      showOverlay: false,
      players: clonedPlayers,
      referees: clonedRefs,
      referee: clonedRefs[0] || state.referee,
      cutsceneCamera
    };
  }
}
