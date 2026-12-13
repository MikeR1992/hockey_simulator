// ============================================================================
// game/snapshot.js — compact delta snapshots of the live game state
// ----------------------------------------------------------------------------
// Host: SnapshotEncoder.encode(state, { full }) -> JSON string (t:'snap').
//   Only fields that changed since the previous encode are included. Player
//   object references (puck.owner, lastHeavyHit.hitter, ...) are encoded as
//   {"__p": id}. Because WebSocket/TCP is reliable and ordered, guests can
//   apply deltas safely once they received one `full` snapshot.
// Guest: SnapshotDecoder.apply(state, msg) mutates the mirror state in place
//   and records network targets for smooth interpolation (see smooth()).
// ============================================================================

const SKIP_STATE_KEYS = new Set([
  'players', 'puck', 'sfx', 'logs', 'chronologicalLogs', 'gameCamFocus', 'gameCamTeam', 'selectedId', 'showOverlay', 'simSpeed'
]);
const SKIP_PLAYER_KEYS = new Set(['debugScores', 'aiDetail']);
const SKIP_PUCK_KEYS = new Set(['trail']);

function roundNum(v) {
  if (!Number.isFinite(v)) return null;
  return Math.round(v * 1000) / 1000;
}

export class SnapshotEncoder {
  constructor() {
    this.reset();
  }

  reset() {
    this.seq = 0;
    this.lastState = new Map();
    this.lastPlayers = new Map(); // id -> Map(key -> encoded string)
    this.lastPuck = new Map();
    this.lastIds = '';
    this.badKeys = new Set();
  }

  _encodeValue(val, playerSet) {
    const t = typeof val;
    if (val === null || val === undefined) return 'null';
    if (t === 'number') { const r = roundNum(val); return r === null ? 'null' : String(r); }
    if (t === 'string' || t === 'boolean') return JSON.stringify(val);
    if (t === 'function') return undefined;
    if (t === 'object') {
      if (playerSet.has(val)) return `{"__p":${JSON.stringify(val.id)}}`;
      if (typeof val.nodeType === 'number' || val.isObject3D || val instanceof Map || val instanceof Set) return undefined;
      return JSON.stringify(val, function replacer(k, v) {
        if (k === '' ) return v;
        if (v && typeof v === 'object') {
          if (playerSet.has(v)) return { __p: v.id };
          if (typeof v.nodeType === 'number' || v.isObject3D) return undefined;
        }
        if (typeof v === 'function') return undefined;
        if (typeof v === 'number') return roundNum(v);
        return v;
      });
    }
    return undefined;
  }

  _diffObject(obj, lastMap, skipKeys, playerSet, full, prefix) {
    const parts = [];
    for (const key of Object.keys(obj)) {
      if (skipKeys.has(key) || key.charCodeAt(0) === 95 /* _ */) continue;
      const bk = prefix + key;
      if (this.badKeys.has(bk)) continue;
      let enc;
      try {
        enc = this._encodeValue(obj[key], playerSet);
      } catch (_) {
        this.badKeys.add(bk);
        continue;
      }
      if (enc === undefined) continue;
      if (!full && lastMap.get(key) === enc) continue;
      lastMap.set(key, enc);
      parts.push(`${JSON.stringify(key)}:${enc}`);
    }
    // keys that disappeared
    if (!full) {
      for (const key of lastMap.keys()) {
        if (!(key in obj)) {
          lastMap.delete(key);
          parts.push(`${JSON.stringify(key)}:null`);
        }
      }
    }
    return parts;
  }

  /** Returns a JSON string snapshot message.
   *  `refPlayers`: extra player objects that may be referenced (e.g. live players while a
   *  replay/cutscene render-state with cloned players is being streamed). */
  encode(state, { full = false, extra = null, refPlayers = null } = {}) {
    this.seq++;
    const playerSet = new Set(state.players);
    if (refPlayers) for (const p of refPlayers) playerSet.add(p);
    const ids = state.players.map(p => p.id);
    const idsStr = ids.join(',');
    const out = [`"t":"snap"`, `"seq":${this.seq}`];
    if (full) out.push(`"full":true`);
    if (full || idsStr !== this.lastIds) {
      out.push(`"ids":${JSON.stringify(ids)}`);
      this.lastIds = idsStr;
    }
    const sParts = this._diffObject(state, this.lastState, SKIP_STATE_KEYS, playerSet, full, 's.');
    if (sParts.length) out.push(`"s":{${sParts.join(',')}}`);
    const pParts = [];
    for (const p of state.players) {
      let last = this.lastPlayers.get(p.id);
      const isNew = !last;
      if (!last) { last = new Map(); this.lastPlayers.set(p.id, last); }
      const parts = this._diffObject(p, last, SKIP_PLAYER_KEYS, playerSet, full || isNew, 'p.');
      if (parts.length) pParts.push(`${JSON.stringify(p.id)}:{${parts.join(',')}}`);
    }
    if (pParts.length) out.push(`"p":{${pParts.join(',')}}`);
    const puckParts = this._diffObject(state.puck, this.lastPuck, SKIP_PUCK_KEYS, playerSet, full, 'k.');
    if (puckParts.length) out.push(`"k":{${puckParts.join(',')}}`);
    if (extra) out.push(`"x":${JSON.stringify(extra)}`);
    return `{${out.join(',')}}`;
  }
}

function rehydrate(val, byId) {
  if (!val || typeof val !== 'object') return val;
  if (Array.isArray(val)) {
    for (let i = 0; i < val.length; i++) val[i] = rehydrate(val[i], byId);
    return val;
  }
  if (Object.prototype.hasOwnProperty.call(val, '__p') && Object.keys(val).length === 1) {
    return byId.get(val.__p) || null;
  }
  for (const k of Object.keys(val)) val[k] = rehydrate(val[k], byId);
  return val;
}

export class SnapshotDecoder {
  constructor() {
    this.ready = false;
    this.lastSeq = 0;
    this.lastApplyAt = 0;
  }

  apply(state, msg) {
    if (msg.full) this.ready = true;
    if (!this.ready) return false;
    this.lastSeq = msg.seq;
    const now = performance.now();
    this.lastApplyAt = now;
    if (msg.ids) {
      const byIdOld = new Map(state.players.map(p => [p.id, p]));
      state.players = msg.ids.map(id => byIdOld.get(id) || { id, x: 100, y: 50, vx: 0, vy: 0, facing: 0 });
    }
    const byId = new Map(state.players.map(p => [p.id, p]));
    if (msg.p) {
      for (const id of Object.keys(msg.p)) {
        const p = byId.get(id);
        if (!p) continue;
        const d = msg.p[id];
        for (const k of Object.keys(d)) {
          if (k === 'x' || k === 'y' || k === 'vx' || k === 'vy') continue;
          p[k] = rehydrate(d[k], byId);
        }
        if ('x' in d || 'y' in d || 'vx' in d || 'vy' in d) {
          if (!p._net) p._net = { x: p.x, y: p.y, vx: p.vx || 0, vy: p.vy || 0, t: now };
          if ('x' in d) p._net.x = d.x;
          if ('y' in d) p._net.y = d.y;
          if ('vx' in d) { p._net.vx = d.vx; p.vx = d.vx; }
          if ('vy' in d) { p._net.vy = d.vy; p.vy = d.vy; }
          p._net.t = now;
          if (msg.full || p._netFresh !== true) { p.x = p._net.x; p.y = p._net.y; p._netFresh = true; }
        } else if (p._net) {
          p._net.t = now; // unchanged position this tick
        }
      }
    }
    if (msg.s) {
      for (const k of Object.keys(msg.s)) state[k] = rehydrate(msg.s[k], byId);
    }
    if (msg.k) {
      const puck = state.puck;
      const d = msg.k;
      for (const k of Object.keys(d)) {
        if (k === 'x' || k === 'y' || k === 'vx' || k === 'vy') continue;
        puck[k] = rehydrate(d[k], byId);
      }
      if ('x' in d || 'y' in d || 'vx' in d || 'vy' in d) {
        if (!puck._net) puck._net = { x: puck.x, y: puck.y, vx: puck.vx || 0, vy: puck.vy || 0, t: now };
        if ('x' in d) puck._net.x = d.x;
        if ('y' in d) puck._net.y = d.y;
        if ('vx' in d) { puck._net.vx = d.vx; puck.vx = d.vx; }
        if ('vy' in d) { puck._net.vy = d.vy; puck.vy = d.vy; }
        puck._net.t = now;
        if (msg.full) { puck.x = puck._net.x; puck.y = puck._net.y; }
      } else if (puck._net) {
        puck._net.t = now;
      }
    }
    return true;
  }

  /** Per render frame: glide entities toward (extrapolated) network positions. */
  smooth(state, rawDt) {
    const now = performance.now();
    const k = Math.min(1, rawDt * 18);
    const step = ent => {
      const n = ent && ent._net;
      if (!n) return;
      const age = Math.min(0.1, (now - n.t) / 1000);
      const tx = n.x + (n.vx || 0) * age * 0.75;
      const ty = n.y + (n.vy || 0) * age * 0.75;
      const dist = Math.hypot(tx - ent.x, ty - ent.y);
      if (dist > 14) { ent.x = tx; ent.y = ty; return; } // teleports (faceoffs, penalty box)
      ent.x += (tx - ent.x) * k;
      ent.y += (ty - ent.y) * k;
    };
    for (const p of state.players) step(p);
    step(state.puck);
  }
}
