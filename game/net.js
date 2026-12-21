// ============================================================================
// game/net.js — browser WebSocket client for scripts/game_server.mjs
// ----------------------------------------------------------------------------
// Roles: the browser on the host PC (loopback) is the authoritative 'host';
// everyone else joins as 'guest'. The server relays guest -> host messages
// (adding `from`) and host -> guests broadcasts (or `to` a single peer).
// ============================================================================

function makeClientId() {
  try {
    let id = localStorage.getItem('hsim_client_id');
    if (!id) {
      id = Math.random().toString(36).slice(2, 10);
      localStorage.setItem('hsim_client_id', id);
    }
    return id;
  } catch (_) {
    return Math.random().toString(36).slice(2, 10);
  }
}

export function getStoredPlayerName(fallback = '') {
  try { return localStorage.getItem('hsim_player_name') || fallback; } catch (_) { return fallback; }
}
export function setStoredPlayerName(name) {
  try { localStorage.setItem('hsim_player_name', name); } catch (_) { /* ignore */ }
}

export class NetClient {
  constructor({ role = 'guest', name = 'Player' } = {}) {
    this.wantRole = role;
    this.name = name;
    this.clientId = makeClientId();
    this.ws = null;
    this.id = null;
    this.role = null;
    this.hostId = null;
    this.peers = [];
    this.connected = false;
    this.status = 'offline'; // 'offline' | 'connecting' | 'online' | 'error'
    this.handlers = new Map();
    this._retry = 0;
    this._closedByUser = false;
    this.bytesIn = 0;
    this.bytesOut = 0;
    this.serverOffsetMs = 0;
    this._hasServerOffset = false;
  }

  syncedNow() {
    return Date.now() + (this._hasServerOffset ? this.serverOffsetMs : 0);
  }

  _updateServerOffset(serverTs) {
    if (!Number.isFinite(serverTs) || serverTs <= 0) return;
    const oneWay = this.myPing != null ? Math.max(0, this.myPing * 0.5) : 0;
    const sample = (serverTs + oneWay) - Date.now();
    if (!this._hasServerOffset || Math.abs(sample - this.serverOffsetMs) > 2500) {
      this.serverOffsetMs = sample;
      this._hasServerOffset = true;
    } else {
      this.serverOffsetMs = this.serverOffsetMs * 0.8 + sample * 0.2;
    }
  }

  on(type, fn) {
    if (!this.handlers.has(type)) this.handlers.set(type, new Set());
    this.handlers.get(type).add(fn);
    return () => this.handlers.get(type).delete(fn);
  }

  _emit(type, msg) {
    const set = this.handlers.get(type);
    if (set) for (const fn of set) { try { fn(msg); } catch (e) { console.error('[net]', type, e); } }
    const any = this.handlers.get('*');
    if (any) for (const fn of any) { try { fn(msg); } catch (e) { console.error('[net *]', e); } }
  }

  get myPing() {
    const me = this.peers.find(p => p.id === this.id);
    return me ? me.ping : null;
  }

  connect(url = null) {
    this._closedByUser = false;
    const proto = location.protocol === 'https:' ? 'wss' : 'ws';
    const target = url || `${proto}://${location.host}/ws`;
    this.status = 'connecting';
    this._emit('status', this.status);
    let ws;
    try {
      ws = new WebSocket(target);
    } catch (e) {
      this.status = 'error';
      this._emit('status', this.status);
      this._scheduleReconnect();
      return;
    }
    this.ws = ws;
    ws.onopen = () => {
      this._retry = 0;
      ws.send(JSON.stringify({ t: 'hello', name: this.name, role: this.wantRole, clientId: this.clientId }));
    };
    ws.onmessage = ev => {
      const text = typeof ev.data === 'string' ? ev.data : '';
      this.bytesIn += text.length;
      let msg;
      try { msg = JSON.parse(text); } catch (_) { return; }
      switch (msg.t) {
        case 'ping':
          this._updateServerOffset(Number(msg.ts));
          this._sendRaw(JSON.stringify({ t: 'pong', ts: msg.ts }));
          return;
        case 'welcome':
          this.id = msg.id;
          this.role = msg.role;
          this.hostId = msg.hostId;
          if (msg.serverTs) this._updateServerOffset(Number(msg.serverTs));
          this.connected = true;
          this.status = 'online';
          this._emit('status', this.status);
          break;
        case 'presence':
          this.peers = msg.peers || [];
          this.hostId = msg.hostId;
          break;
        case 'hostLeft':
          this.hostId = null;
          break;
        default:
      }
      this._emit(msg.t, msg);
    };
    ws.onclose = () => {
      const was = this.connected;
      this.connected = false;
      this.ws = null;
      this.status = this._closedByUser ? 'offline' : 'error';
      this._emit('status', this.status);
      if (was) this._emit('disconnected', {});
      if (!this._closedByUser) this._scheduleReconnect();
    };
    ws.onerror = () => { /* onclose follows */ };
  }

  _scheduleReconnect() {
    const delay = Math.min(8000, 600 * Math.pow(1.6, this._retry++));
    clearTimeout(this._reconnTimer);
    this._reconnTimer = setTimeout(() => { if (!this._closedByUser) this.connect(); }, delay);
  }

  close() {
    this._closedByUser = true;
    clearTimeout(this._reconnTimer);
    if (this.ws) try { this.ws.close(); } catch (_) { /* ignore */ }
  }

  _sendRaw(str) {
    if (!this.ws || this.ws.readyState !== 1) return false;
    this.bytesOut += str.length;
    this.ws.send(str);
    return true;
  }

  send(obj) { return this._sendRaw(JSON.stringify(obj)); }
  sendRaw(str) { return this._sendRaw(str); }

  setMeta(meta) {
    if (meta.name) this.name = meta.name;
    this.send({ t: 'meta', ...meta });
  }

  get bufferedAmount() { return this.ws ? this.ws.bufferedAmount : 0; }
}

export async function fetchServerInfo(timeoutMs = 2500) {
  try {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), timeoutMs);
    const res = await fetch('/api/server-info', { signal: ctl.signal, cache: 'no-store' });
    clearTimeout(timer);
    if (!res.ok) return null;
    const info = await res.json();
    return info && info.ok ? info : null;
  } catch (_) {
    return null;
  }
}

export function isLoopbackHost() {
  const h = location.hostname;
  return h === 'localhost' || h === '127.0.0.1' || h === '::1' || h === '[::1]';
}
