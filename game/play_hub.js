// ============================================================================
// game/play_hub.js — Playable game layer: menus, controllers, saves, multiplayer
// ----------------------------------------------------------------------------
// The Play Hub sits on top of the existing simulator page (index.html):
//   • Exhibition / Season / Playoffs with save slots (game/league.js + saves.js)
//   • Xbox controllers + keyboard (game/input.js) mapped onto skaters
//     (game/human_control.js), auto "follow the puck" or locked to a player
//   • LAN / Radmin multiplayer (game/net.js + scripts/game_server.mjs): the
//     browser on the host PC is authoritative; friends' browsers send their
//     controller input and render delta snapshots (game/snapshot.js).
// Every menu screen is rendered from a plain serializable `model`, so guests
// see exactly the host's menus and their clicks/buttons are relayed to the host.
// ============================================================================

import { InputManager, BTN, PAD_HELP, KEYBOARD_HELP, EMPTY_INTENT, intentsEqual } from './input.js';
import { HumanControlDirector, SLOT_COLORS } from './human_control.js';
import { SnapshotEncoder, SnapshotDecoder } from './snapshot.js';
import { NetClient, fetchServerInfo, isLoopbackHost, getStoredPlayerName, setStoredPlayerName } from './net.js';
import * as League from './league.js';
import { SaveStore } from './saves.js';
import { simulateMatchups } from './sim_pool.js';
import {
  LEAGUE_DIVISIONS,
  DEFAULT_ENABLED_DIVISIONS,
  normalizeEnabledDivisions,
  getTeamIdsForDivisions
} from '../mehl_bridge.js';

const GAME_LENGTHS = {
  broadcast20: { label: '20:00 broadcast clock (~4 min)', periodDurationSec: 1200, clockRate: 20 },
  broadcast20long: { label: '20:00 clock, longer (~8 min)', periodDurationSec: 1200, clockRate: 10 },
  real120: { label: '2:00 real periods (~8 min)', periodDurationSec: 120, clockRate: 1 },
  real180: { label: '3:00 real periods (~12 min)', periodDurationSec: 180, clockRate: 1 },
  real300: { label: '5:00 real periods (~20 min)', periodDurationSec: 300, clockRate: 1 }
};

const CRAZINESS_LABELS = {
  0: '0 — Regular Penalties Only',
  1: '1 — +10-Min Majors & Shatter/Healing',
  2: '2 — All Crazy Events (Big Ben + RingDudes)'
};
const CRAZINESS_SHORT = {
  0: '0 (Regular Only)',
  1: '1 (Majors + Shatter)',
  2: '2 (Full: Big Ben + RingDudes)'
};
const BOOTH_LABELS = {
  voice: 'Voice + Captions',
  captions: 'Captions Only',
  off: 'Off'
};

const SNAP_INTERVAL_MS = 33;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pingClass = ms => (ms == null ? 'ph-dot-gray' : ms < 80 ? 'ph-dot-green' : ms < 160 ? 'ph-dot-yellow' : 'ph-dot-red');
const SFX_LOCAL_ONLY = new Set(['updateSkating', 'ensureContext', 'setEnabled', 'setVolume', 'setCommentaryDucking']);

function loadSettings() {
  const def = {
    gameLength: 'broadcast20',
    craziness: 2,
    booth: 'voice',
    overtime: true,
    pregame: false,
    replays: true,
    cutscenes: true,
    camera: 'game',
    immersive: true,
    seriesLength: 7,
    playoffTeams: 8,
    gamesPerTeam: 16,
    enabledDivisions: [...DEFAULT_ENABLED_DIVISIONS]
  };
  try {
    const merged = { ...def, ...(JSON.parse(localStorage.getItem('hsim_play_settings') || '{}')) };
    const cz = Number(merged.craziness);
    merged.craziness = (cz === 0 || cz === 1 || cz === 2) ? cz : 2;
    if (!['voice', 'captions', 'off'].includes(merged.booth)) merged.booth = 'voice';
    merged.enabledDivisions = normalizeEnabledDivisions(merged.enabledDivisions);
    return merged;
  } catch (_) { return def; }
}

export function createPlayHub(api) {
  return new PlayHub(api);
}

class PlayHub {
  constructor(api) {
    this.api = api;
    this.state = api.state;
    this.input = new InputManager();
    this.director = new HumanControlDirector();
    this.encoder = new SnapshotEncoder();
    this.decoder = new SnapshotDecoder();
    this.store = new SaveStore();
    this.net = null;
    this.mode = 'offline'; // 'offline' | 'host' | 'guest'
    this.serverInfo = null;
    this.visible = false;
    this.devices = new Map(); // key -> device
    this.deviceOrder = [];
    this.save = null;
    this.match = null; // { kind, gameId, saveSlug, config }
    this.pendingFull = new Set();
    this.lastSnapAt = 0;
    this.sfxQueue = [];
    this.logQueue = [];
    this.dirty = true;
    this.renderedScreen = null;
    this.guestInGame = false;
    this.guestView = null; // last model from host (guest only)
    this.toasts = [];
    this.settings = loadSettings();
    this.playerName = getStoredPlayerName(isLoopbackHost() ? 'Host' : '');
    const initDivs = normalizeEnabledDivisions(this.settings.enabledDivisions);
    const initPool = getTeamIdsForDivisions(initDivs);
    this.model = {
      screen: 'home',
      focus: 0,
      divMenuOpen: false,
      ts: { mode: 'exhibition', away: initPool.includes('buckland') ? 'buckland' : (initPool[0] || 'buckland'), home: initPool.includes('rivendell') ? 'rivendell' : (initPool[1] || initPool[0] || 'rivendell'), locked: false, title: 'Exhibition' },
      busy: null,
      league: null,
      saves: [],
      confirm: null,
      paused: false,
      matchActive: false,
      showHelp: false,
      seasonSetup: { name: '', gamesPerTeam: this.settings.gamesPerTeam, divisions: [...initDivs], userTeams: [] },
      playoffSetup: { name: '', teams: this.settings.playoffTeams, seriesLength: this.settings.seriesLength, divisions: [...initDivs], userTeams: [] }
    };
    this.teamList = [...initPool, ...api.TEAM_ORDER];
    this._savedPresentation = null;
    this._cutSkipSeq = -1;
    this._cutSkipVotes = new Set();
    this._lastGuestSend = 0;
    this._lastGuestIntents = '';
    this._lastViewSent = '';
    this._lastViewAt = 0;
    this._buildDom();
    this._wrapSfx();
    this.director.onEvent = (type, slot, info) => {
      const dev = this.devices.get(slot.key);
      if (!dev) return;
      if (type === 'shot') this._rumble(dev, 0.35, 0.5, 90);
      if (type === 'pass' && info && info.charge > 0.25) {
        this._rumble(dev, 0.16 + 0.32 * info.charge, 0.24 + 0.38 * info.charge, 75);
      }
      if (type === 'check') this._rumble(dev, 0.45, 0.65, 110);
      if (type === 'switch') this._rumble(dev, 0.1, 0.25, 50);
    };
    this._init();
  }

  // ==========================================================================
  // Startup / networking
  // ==========================================================================
  async _init() {
    this.serverInfo = await fetchServerInfo();
    try { await this.store.init(); } catch (_) { /* local fallback */ }
    const params = new URLSearchParams(location.search);
    const forceGuest = params.get('role') === 'guest';
    const forceHost = params.get('role') === 'host';
    if (this.serverInfo) {
      const wantHost = forceHost || (!forceGuest && isLoopbackHost());
      if (!wantHost && !this.playerName) this.playerName = `Guest ${Math.floor(Math.random() * 90 + 10)}`;
      this.net = new NetClient({ role: wantHost ? 'host' : 'guest', name: this.playerName || 'Player' });
      this._wireNet();
      this.net.connect();
      this.mode = wantHost ? 'host' : 'guest';
    } else {
      this.mode = 'offline';
    }
    if (params.get('play') === '1' || this.mode === 'guest') this.open();
    this.dirty = true;
  }

  _wireNet() {
    const net = this.net;
    net.on('welcome', msg => {
      this.mode = msg.role === 'host' ? 'host' : 'guest';
      if (this.mode === 'guest') this.open();
      this._toast(this.mode === 'host' ? 'Hosting — friends can join now' : 'Connected to host', 'ok');
      this.dirty = true;
    });
    net.on('presence', msg => {
      const before = new Set((this._peerIds || []));
      const now = new Set(msg.peers.map(p => p.id));
      if (this.mode === 'host') {
        for (const p of msg.peers) {
          if (!before.has(p.id) && p.id !== net.id) {
            this._toast(`${p.name} joined`, 'ok');
            this.pendingFull.add(p.id);
            this._lastViewSent = '';
          }
        }
      }
      for (const id of before) {
        if (!now.has(id)) {
          const name = (this._peerNames || {})[id] || 'A player';
          this._toast(`${name} left`, 'warn');
        }
      }
      this._peerIds = Array.from(now);
      this._peerNames = Object.fromEntries(msg.peers.map(p => [p.id, p.name]));
      this._peerClientIds = Object.fromEntries(msg.peers.filter(p => p.clientId).map(p => [p.id, p.clientId]));
      // keep remote device owner names & on-ice labels fresh
      if (this.mode !== 'guest') {
        for (const d of this.devices.values()) if (d.owner !== 'local' && this._peerNames[d.owner]) d.ownerName = this._peerNames[d.owner];
        this._syncDeviceOrder();
        this._applySlots();
      }
      this.dirty = true;
      this._renderNetBadge();
    });
    net.on('peerLeft', msg => {
      this._savedGuestDevs = this._savedGuestDevs || new Map();
      for (const [k, d] of this.devices) {
        if (d.owner === msg.id) {
          if (d.clientId && d.devId) {
            this._savedGuestDevs.set(`${d.clientId}:${d.devId}`, { side: d.side, lockIdx: d.lockIdx, joinedAt: d.joinedAt, customTag: d.customTag || '', exp: performance.now() + 90000 });
          }
          this.devices.delete(k);
        }
      }
      this._syncDeviceOrder();
      this._applySlots();
      this.dirty = true;
    });
    net.on('hostLeft', () => {
      this._toast('Host disconnected — waiting for them to come back…', 'warn');
      if (this.mode === 'guest') this._guestLeaveGame();
    });
    net.on('noHost', () => { this._noHost = true; this.dirty = true; });
    net.on('error', msg => { if (msg.msg === 'replaced') this._toast('Another host tab took over', 'warn'); });
    net.on('status', () => { this._renderNetBadge(); this.dirty = true; });

    // ---- host side: guest messages ----
    net.on('input', msg => {
      if (this.mode !== 'host' || !Array.isArray(msg.devs)) return;
      const cid = this._peerClientIds ? this._peerClientIds[msg.from] : null;
      const guestCam = msg.cam || 'game';
      let slotsChanged = false;
      for (const d of msg.devs) {
        const key = `${msg.from}:${d.id}`;
        let dev = this.devices.get(key);
        if (d.disconnected) {
          if (dev && dev.connected !== false) {
            dev.connected = false;
            dev.cur = { ...EMPTY_INTENT };
            dev.menuPrev = { ...EMPTY_INTENT };
            slotsChanged = true;
            this.dirty = true;
          }
          continue;
        }
        if (!dev && (d.kind || 'gamepad') === 'gamepad') {
          const orphan = Array.from(this.devices.values()).find(
            x => x.owner === msg.from && x.kind === 'gamepad' && x.connected === false
          );
          if (orphan) {
            const oldKey = orphan.key;
            this.devices.delete(oldKey);
            orphan.key = key;
            orphan.devId = d.id;
            orphan.clientId = cid;
            orphan.name = d.name || orphan.name;
            orphan.connected = true;
            orphan.cur = { ...EMPTY_INTENT, ...d.i };
            orphan.menuPrev = orphan.cur;
            this.devices.set(key, orphan);
            const idx = this.deviceOrder.indexOf(oldKey);
            if (idx >= 0) this.deviceOrder[idx] = key;
            else this._syncDeviceOrder();
            dev = orphan;
            slotsChanged = true;
            this.dirty = true;
          }
        }
        if (!dev) {
          dev = this._newDevice(key, msg.from, this._peerNames ? this._peerNames[msg.from] : 'Guest', d.name, d.kind);
          dev.devId = d.id;
          dev.clientId = cid;
          const savedKey = cid ? `${cid}:${d.id}` : null;
          let saved = savedKey && this._savedGuestDevs ? this._savedGuestDevs.get(savedKey) : null;
          if (!saved && cid && this._savedGuestDevs) {
            for (const [sk, sv] of this._savedGuestDevs) {
              if (sk.startsWith(`${cid}:`) && sv.exp > performance.now()) { saved = sv; this._savedGuestDevs.delete(sk); break; }
            }
          } else if (saved && savedKey) {
            this._savedGuestDevs.delete(savedKey);
          }
          if (saved && saved.exp > performance.now()) {
            const allowed = this._allowedSidesForMatchup();
            dev.side = (saved.side && allowed.includes(saved.side))
              ? saved.side
              : (allowed.length === 1 ? allowed[0] : null);
            dev.lockIdx = dev.side === saved.side ? saved.lockIdx : null;
            dev.joinedAt = saved.joinedAt;
            if (saved.customTag) dev.customTag = saved.customTag;
            this._syncDeviceOrder();
            slotsChanged = true;
          } else if (this._ensureMidMatchSide(dev)) {
            slotsChanged = true;
          }
        } else if (dev.connected === false) {
          dev.connected = true;
          dev.name = d.name || dev.name;
          dev.menuPrev = { ...EMPTY_INTENT, ...d.i };
          if (this._ensureMidMatchSide(dev)) { /* assigned */ }
          slotsChanged = true;
          this.dirty = true;
        }
        dev.camMode = guestCam;
        this.director.setSlotViewBasis(key, guestCam === 'game' ? 'end' : 'side');
        dev.cur = { ...EMPTY_INTENT, ...d.i };
        dev.lastSeen = performance.now();
      }
      if (slotsChanged) this._applySlots();
    });
    net.on('act', msg => {
      if (this.mode !== 'host') return;
      this._dispatch(msg.act, msg.arg, msg.from);
    });

    // ---- guest side: host messages ----
    net.on('view', msg => {
      if (this.mode !== 'guest') return;
      this.guestView = msg.model;
      this.model = msg.model;
      if (msg.model.matchActive && !this.guestInGame) this._guestEnterGame();
      if (!msg.model.matchActive && this.guestInGame) this._guestLeaveGame();
      this.dirty = true;
    });
    net.on('snap', msg => {
      if (this.mode !== 'guest') return;
      if (!this.guestInGame) return;
      const prevMatchup = JSON.stringify([this.state.matchup, this.state.teamNames]);
      this.decoder.apply(this.state, msg);
      if (msg.x && Array.isArray(msg.x.sfx)) this._playRemoteSfx(msg.x.sfx);
      if (JSON.stringify([this.state.matchup, this.state.teamNames]) !== prevMatchup) this.api.refreshScoreboardHeader();
    });
    net.on('log', msg => { if (this.mode === 'guest') this.api.pushGuestLog(msg.text, msg.side, msg.hl); });
    net.on('sub', msg => {
      if (this.mode !== 'guest') return;
      if (this.api.speakGuestSubtitle) this.api.speakGuestSubtitle(msg.line);
      else this.api.showSubtitle(msg.line);
    });
    net.on('final', msg => { if (this.mode === 'guest' && msg.result) this.api.showBoxScore(msg.result); });
    net.on('toast', msg => { if (this.mode === 'guest') this._toast(msg.text, msg.kind || 'ok'); });
    net.on('phud', msg => {
      if (this.mode === 'guest' && this.guestInGame && this.api.showPresentationHud) this.api.showPresentationHud(msg.which, msg.hud || null);
    });
  }

  get isOnlineHost() { return this.mode === 'host' && this.net && this.net.connected; }
  get guestCount() { return this.net ? this.net.peers.filter(p => p.role === 'guest').length : 0; }

  // ==========================================================================
  // Devices (controllers)
  // ==========================================================================
  _hasDeviceInput(intent) {
    if (!intent) return false;
    return Boolean(
      intent.btn ||
      Math.abs(intent.mx) > 0.2 ||
      Math.abs(intent.my) > 0.2 ||
      Math.abs(intent.rx) > 0.25 ||
      Math.abs(intent.ry) > 0.25 ||
      intent.lt > 0.25 ||
      intent.rt > 0.25
    );
  }

  _newDevice(key, owner, ownerName, name, kind) {
    const dev = {
      key, owner, ownerName: ownerName || 'Player', name: name || 'Controller', kind: kind || 'gamepad',
      connected: true,
      cur: { ...EMPTY_INTENT }, menuPrev: { ...EMPTY_INTENT }, side: null, lockIdx: null, ready: false,
      label: 'P?', color: '#94a3b8', joinedAt: performance.now(), lastSeen: performance.now()
    };
    this.devices.set(key, dev);
    this._syncDeviceOrder();
    this._toast(`${dev.label} ${dev.ownerName}: ${dev.name} connected`, 'ok');
    this.dirty = true;
    return dev;
  }

  _allowedSidesForMatchup(ts = this.model && this.model.ts) {
    const isLeague = Boolean(
      (ts && ts.mode === 'league') ||
      (this.match && (this.match.kind === 'season' || this.match.kind === 'playoffs'))
    );
    if (!isLeague) return ['left', 'right'];
    const userIds = (this.save && Array.isArray(this.save.userTeamIds)) ? this.save.userTeamIds : [];
    const awayKey = (ts && ts.away) || (this.match && this.match.config && this.match.config.away && this.match.config.away.teamId);
    const homeKey = (ts && ts.home) || (this.match && this.match.config && this.match.config.home && this.match.config.home.teamId);
    const out = [];
    if (awayKey && userIds.includes(awayKey)) out.push('left');
    if (homeKey && userIds.includes(homeKey)) out.push('right');
    return out;
  }

  _moveDeviceSide(dev, dir) {
    if (!dev || !dir) return false;
    const allowed = this._allowedSidesForMatchup();
    const stops = [
      ...(allowed.includes('left') ? ['left'] : []),
      null,
      ...(allowed.includes('right') ? ['right'] : [])
    ];
    const curSide = (dev.side && allowed.includes(dev.side)) ? dev.side : null;
    const curIdx = stops.indexOf(curSide);
    const nextIdx = curIdx + (dir < 0 ? -1 : 1);
    if (nextIdx < 0 || nextIdx >= stops.length) {
      if ((dir < 0 && !allowed.includes('left')) || (dir > 0 && !allowed.includes('right'))) {
        this._toast('🔒 Season mode: you can only control your human-selected team(s)', 'warn');
      }
      if (dev.side !== curSide) {
        dev.side = curSide;
        dev.lockIdx = null;
        dev.ready = false;
        this.dirty = true;
        return true;
      }
      return false;
    }
    dev.side = stops[nextIdx];
    if (dev.owner === 'local' && dev.side) this._lastLocalSide = dev.side;
    dev.lockIdx = null;
    dev.ready = false;
    this.dirty = true;
    return true;
  }

  _ensureMidMatchSide(dev) {
    if (!this.match || !dev || dev.side) return false;
    const ownerHasSide = Array.from(this.devices.values()).some(x => x !== dev && x.owner === dev.owner && x.side);
    if (ownerHasSide) return false;

    const allowed = this._allowedSidesForMatchup();
    if (allowed.length === 0) return false;

    let pick = null;
    if (allowed.length === 1) {
      pick = allowed[0];
    } else {
      if (dev.owner === 'local' && allowed.includes(this._lastLocalSide)) {
        pick = this._lastLocalSide;
      }
      if (!pick) {
        const leftTaken = Array.from(this.devices.values()).some(x => x !== dev && x.side === 'left');
        pick = leftTaken && allowed.includes('right') ? 'right' : (allowed.includes('left') ? 'left' : allowed[0]);
      }
    }
    dev.side = pick;
    if (dev.owner === 'local') {
      this._lastLocalSide = pick;
      if ((this.settings.camera || 'game') === 'game' && this._localCamMode() !== 'game') {
        this.api.setViewMode('game');
      }
    }
    return true;
  }

  _editablePlayerName() {
    const raw = String(this.playerName || '').trim();
    if (!raw || /^host$/i.test(raw) || /^guest(\s+\d+)?$/i.test(raw) || /^player$/i.test(raw)) return '';
    return raw;
  }

  _setLocalPlayerName(rawVal) {
    const trimmed = String(rawVal ?? '').replace(/[\r\n\t]/g, '').slice(0, 14);
    const clean = trimmed.trim();
    const netFallback = this.mode === 'host' || isLoopbackHost() ? 'Host' : 'Guest';
    this.playerName = clean || netFallback;
    setStoredPlayerName(clean);
    if (this.net) this.net.setMeta({ name: this.playerName });
    if (this.mode !== 'guest') {
      for (const d of this.devices.values()) {
        if (d.owner === 'local') d.ownerName = this.playerName;
      }
      this._syncDeviceOrder();
      this._applySlots();
    }
    this.dirty = true;
  }

  _syncDeviceOrder() {
    const arr = Array.from(this.devices.values()).sort((a, b) => a.joinedAt - b.joinedAt);
    const ownerSeen = new Map();
    arr.forEach((d, i) => {
      const slotCode = `P${i + 1}`;
      d.slotCode = slotCode;
      d.color = SLOT_COLORS[i % SLOT_COLORS.length];
      const rank = ownerSeen.get(d.owner) || 0;
      ownerSeen.set(d.owner, rank + 1);
      const customTag = String(d.customTag || '').trim();
      const ownerRaw = String(d.ownerName || '').trim();
      const hasCustomOwner = Boolean(ownerRaw && !/^(host|player|guest(\s+\d+)?)$/i.test(ownerRaw));
      if (customTag) {
        d.label = customTag.slice(0, 14);
      } else if (hasCustomOwner && rank === 0) {
        d.label = ownerRaw.slice(0, 14);
      } else {
        d.label = slotCode;
      }
    });
    this.deviceOrder = arr.map(d => d.key);
  }

  _pollLocalDevices() {
    const devs = this.input.poll();
    let slotsChanged = false;

    // 1. Mark unplugged local gamepads as temporarily disconnected WITHOUT deleting their team/player-lock slot!
    for (const dev of this.devices.values()) {
      if (dev.owner === 'local' && dev.localId && dev.connected !== false && !devs.has(dev.localId)) {
        if (dev.side) this._lastLocalSide = dev.side;
        dev.connected = false;
        dev.cur = { ...EMPTY_INTENT };
        dev.menuPrev = { ...EMPTY_INTENT };
        slotsChanged = true;
        this._toast(`${dev.label} ${dev.name} disconnected — turn it back on to resume control`, 'warn');
        this.dirty = true;
      }
    }

    // 2. Sync active devices (and seamlessly reconnect or rebind if Windows assigned a new gamepad index!)
    for (const d of devs.values()) {
      const key = `local:${d.id}`;
      let dev = this.devices.get(key);

      if (!dev && d.kind === 'gamepad') {
        const orphan = Array.from(this.devices.values()).find(
          x => x.owner === 'local' && x.kind === 'gamepad' && x.connected === false
        );
        if (orphan) {
          const oldKey = orphan.key;
          this.devices.delete(oldKey);
          orphan.key = key;
          orphan.localId = d.id;
          orphan.name = d.name || orphan.name;
          orphan.connected = true;
          orphan.cur = d.cur;
          orphan.menuPrev = d.cur;
          this.devices.set(key, orphan);
          const idx = this.deviceOrder.indexOf(oldKey);
          if (idx >= 0) this.deviceOrder[idx] = key;
          else this._syncDeviceOrder();
          dev = orphan;
          this._ensureMidMatchSide(dev);
          slotsChanged = true;
          this._toast(`🎮 ${dev.label} ${dev.name} reconnected — back in control!`, 'ok');
          this.dirty = true;
        }
      }

      if (!dev) {
        if (!this._hasDeviceInput(d.cur)) continue; // wait for first stick/trigger/button input
        dev = this._newDevice(key, 'local', this.playerName || 'Host', d.name, d.kind);
        dev.localId = d.id;
        if (this._ensureMidMatchSide(dev)) {
          slotsChanged = true;
        }
      } else if (dev.connected === false) {
        dev.connected = true;
        dev.name = d.name || dev.name;
        dev.cur = d.cur;
        dev.menuPrev = d.cur;
        this._ensureMidMatchSide(dev);
        slotsChanged = true;
        this._toast(`🎮 ${dev.label} ${dev.name} reconnected — back in control!`, 'ok');
        this.dirty = true;
      }

      dev.cur = d.cur;
      dev.lastSeen = performance.now();
      dev.localId = d.id;
      if (dev.side) this._lastLocalSide = dev.side;
    }

    if (slotsChanged) {
      this._applySlots();
      if (this.match) {
        const localBasis = this._localCamMode() === 'game' ? 'end' : 'side';
        for (const key of this.deviceOrder) {
          const d = this.devices.get(key);
          if (!d || !d.side || d.connected === false) continue;
          if (d.owner === 'local') this.director.setSlotViewBasis(key, localBasis);
          this.director.setIntent(key, d.cur);
        }
        this.director.consumeAllEdges();
        this.director.onHumanPreStep(this.state);
      }
    }
  }

  _rumble(dev, strong, weak, ms) {
    if (dev.owner === 'local' && dev.localId && dev.connected !== false) this.input.rumble(dev.localId, strong, weak, ms);
  }

  _deviceView(dev) {
    return {
      key: dev.key, label: dev.label, slotCode: dev.slotCode || dev.label, customTag: dev.customTag || '',
      color: dev.color, ownerName: dev.ownerName, name: dev.name, kind: dev.kind,
      side: dev.side, lockIdx: dev.lockIdx, ready: dev.ready, owner: dev.owner, connected: dev.connected !== false
    };
  }

  _resolveTeamForSelect(teamKey) {
    const base = this.api.getTeamObj(teamKey) || { name: teamKey, players: [], palette: { hex: '#38bdf8' } };
    const saved = this.save && this.save.teams && this.save.teams[teamKey];
    if (!saved || !Array.isArray(saved.players)) return base;
    const players = (base.players || []).map((bp, i) => {
      const sp = saved.players[i];
      if (!sp) return bp;
      const ovr = Number.isFinite(sp.overall) ? sp.overall : (Number.isFinite(sp.rating) ? sp.rating : bp.overall);
      return { ...bp, name: sp.name || bp.name, overall: ovr };
    });
    return { ...base, name: saved.name || base.name, players };
  }

  _skatersFor(side) {
    const teamKey = side === 'left' ? this.model.ts.away : this.model.ts.home;
    const obj = this._resolveTeamForSelect(teamKey);
    return (obj.players || [])
      .map((p, idx) => ({
        idx,
        name: p.name,
        role: p.role,
        num: p.num,
        overall: Number.isFinite(p.overall) ? p.overall : (Number.isFinite(p.rating) ? p.rating : 80)
      }))
      .filter(p => p.role !== 'G');
  }

  _teamSelectSummary(side) {
    const teamKey = side === 'left' ? this.model.ts.away : this.model.ts.home;
    const t = this._resolveTeamForSelect(teamKey);
    const players = t.players || [];
    const cap = players.find(p => p.role === 'C' || p.position === 'captain') || players[0];
    const fwd = players.find(p => p !== cap && (p.role === 'F' || p.position === 'forward')) || players[1];
    const def = players.find(p => p.role === 'D' || p.position === 'defender') || players[2];
    const gol = players.find(p => p.role === 'G' || p.position === 'goalie');
    const ratingOf = p => (p && Number.isFinite(p.overall)) ? p.overall : ((p && Number.isFinite(p.rating)) ? p.rating : 80);
    const offList = [cap, fwd].filter(Boolean);
    const offRaw = offList.length ? offList.reduce((sum, p) => sum + ratingOf(p), 0) / offList.length : 80;
    const offense = Math.round(offRaw * 10) / 10;
    const defense = def ? Math.round(ratingOf(def) * 10) / 10 : 80;
    const goaltending = gol ? Math.round(ratingOf(gol) * 10) / 10 : 80;
    const primaryColor = (t.palette && t.palette.hex) || '#38bdf8';
    return {
      teamKey,
      name: t.name || teamKey,
      primaryColor,
      offense,
      defense,
      goaltending,
      goalie: gol ? { name: gol.name, num: gol.num, role: 'G', overall: Math.round(ratingOf(gol) * 10) / 10 } : null
    };
  }

  _cutsceneVoterKeys() {
    const playing = this.deviceOrder
      .map(k => this.devices.get(k))
      .filter(d => d && d.side && d.connected !== false)
      .map(d => d.key);
    if (playing.length > 0) return playing;
    const connected = this.deviceOrder
      .map(k => this.devices.get(k))
      .filter(d => d && d.connected !== false)
      .map(d => d.key);
    if (connected.length > 0) return connected;
    if (this.isOnlineHost && this.guestCount > 0 && this.net) {
      return ['owner:local', ...this.net.peers.filter(p => p.role === 'guest').map(p => `owner:${p.id}`)];
    }
    return ['owner:local'];
  }

  _syncCutsceneVoteEpoch() {
    const cutscenes = this.api && this.api.cutscenes;
    if (!cutscenes || !cutscenes.isActive) {
      if (this._cutSkipVotes.size > 0) this._cutSkipVotes.clear();
      return null;
    }
    if (this._cutSkipSeq !== cutscenes.cutSeq) {
      this._cutSkipSeq = cutscenes.cutSeq;
      this._cutSkipVotes.clear();
    }
    const eligible = this._cutsceneVoterKeys();
    const eligibleSet = new Set(eligible);
    for (const k of Array.from(this._cutSkipVotes)) {
      if (!eligibleSet.has(k)) this._cutSkipVotes.delete(k);
    }
    if (this._cutSkipVotes.size > 0 && this._cutSkipVotes.size > eligible.length / 2) {
      this._cutSkipVotes.clear();
      cutscenes.skip();
      return null;
    }
    return eligible;
  }

  _resolveCutsceneVoterKey(eligible, deviceKey = null, fromPeer = null) {
    if (deviceKey && eligible.includes(deviceKey)) return deviceKey;
    const dev = deviceKey ? this.devices.get(deviceKey) : null;
    const owner = dev ? dev.owner : (fromPeer || 'local');
    if (eligible.includes(`owner:${owner}`)) return `owner:${owner}`;
    const owned = eligible.filter(k => {
      const d = this.devices.get(k);
      return d && d.owner === owner;
    });
    return owned[0] || null;
  }

  _voteOrSkipPresentation(deviceKey = null, fromPeer = null) {
    const cutscenes = this.api && this.api.cutscenes;
    if (cutscenes && cutscenes.isActive) {
      const eligible = this._syncCutsceneVoteEpoch();
      if (!eligible || !cutscenes.isActive) return;
      const total = eligible.length;
      if (total <= 1) {
        this._cutSkipVotes.clear();
        cutscenes.skip();
        return;
      }
      const voterKey = this._resolveCutsceneVoterKey(eligible, deviceKey, fromPeer);
      if (!voterKey) return;
      const wasNew = !this._cutSkipVotes.has(voterKey);
      this._cutSkipVotes.add(voterKey);
      const count = this._cutSkipVotes.size;
      const needed = Math.floor(total / 2) + 1; // strictly > 50% of players
      if (count >= needed) {
        this._cutSkipVotes.clear();
        cutscenes.skip();
      } else if (wasNew) {
        const vd = this.devices.get(voterKey);
        const who = (vd && vd.label) || 'Player';
        this._toast(`${who} voted to skip cutscene (${count}/${total} — need ${needed})`, 'ok');
      }
      return;
    }
    if (this.api.isPresentationActive()) this.api.skipPresentation();
  }

  getCutsceneSkipLabel() {
    const cutscenes = this.api && this.api.cutscenes;
    if (!cutscenes || !cutscenes.isActive || !this.match) return 'Skip Cutscene ⏭';
    const eligible = this._syncCutsceneVoteEpoch();
    if (!eligible || eligible.length <= 1) return 'Skip Cutscene ⏭';
    return `Skip Cutscene (${this._cutSkipVotes.size}/${eligible.length}) ⏭`;
  }

  _lockName(dev) {
    if (dev.lockIdx == null || !dev.side) return 'Auto — follows the puck';
    const sk = this._skatersFor(dev.side).find(s => s.idx === dev.lockIdx);
    return sk ? `Locked: ${sk.name} (${sk.role})` : 'Auto — follows the puck';
  }

  _localCamMode() {
    return (this.api.getViewMode && this.api.getViewMode()) || this.settings.camera || 'game';
  }

  _applySlots() {
    const slots = [];
    const localCam = this._localCamMode();
    const allowed = this._allowedSidesForMatchup();
    for (const key of this.deviceOrder) {
      const d = this.devices.get(key);
      if (!d || d.connected === false) continue;
      if (d.side && !allowed.includes(d.side)) {
        d.side = allowed.length === 1 ? allowed[0] : null;
        d.lockIdx = null;
      }
      if (!d.side) continue;
      const prefix = d.side === 'left' ? 'L' : 'R';
      const cam = d.owner === 'local' ? localCam : (d.camMode || 'game');
      slots.push({
        key,
        label: d.label,
        color: d.color,
        side: d.side,
        name: d.ownerName,
        owner: d.owner,
        viewBasis: cam === 'game' ? 'end' : 'side',
        lockId: d.lockIdx != null ? `${prefix}${d.lockIdx + 1}` : null
      });
    }
    if (this.match) this.director.setSlots(slots);
    else this.director.clear(this.state);
  }

  // ==========================================================================
  // Frame hooks (called from index.html's animation loop)
  // ==========================================================================
  frame(rawDt) {
    if (this.mode === 'guest') {
      this._guestFrame(rawDt);
      this._renderIfDirty();
      return;
    }
    this._pollLocalDevices();
    this.input.keyboardCaptured = Boolean(this.visible || this.match);
    if (this.match) this._syncCutsceneVoteEpoch();

    if (this.visible) this._menuInput();
    else if (this.match) this._gameInput(rawDt);

    if (this.match) {
      const localBasis = this._localCamMode() === 'game' ? 'end' : 'side';
      for (const key of this.deviceOrder) {
        const d = this.devices.get(key);
        if (!d || !d.side || d.connected === false) continue;
        if (d.owner === 'local') this.director.setSlotViewBasis(key, localBasis);
        this.director.setIntent(key, d.cur);
      }
      this.director.beginFrame(this.state, rawDt);
    }
    for (const d of this.devices.values()) d.menuPrev = d.cur;
    this._renderIfDirty();
    this._broadcastView();
  }

  /** @param {object} [renderState] what the host is drawing this frame (instant replay /
   *  cutscene render-state, or the live state). Streaming it lets guests watch replays and
   *  cutscenes exactly like the host, without running any presentation logic themselves. */
  postFrame(renderState = null) {
    if (this.mode !== 'host' || !this.net || !this.net.connected) return;
    const now = performance.now();
    if (!this.match || !this.model.matchActive) {
      this.sfxQueue.length = 0;
      return;
    }
    if (this.guestCount === 0) { this.sfxQueue.length = 0; return; }
    if (now - this.lastSnapAt < SNAP_INTERVAL_MS && this.pendingFull.size === 0) return;
    this.lastSnapAt = now;
    if (this.net.bufferedAmount > 1_500_000) return; // host uplink congested: skip a frame
    const src = (renderState && renderState !== this.state && Array.isArray(renderState.players) && renderState.puck) ? renderState : this.state;
    const refPlayers = src !== this.state ? this.state.players : null;
    const extra = this.sfxQueue.length ? { sfx: this.sfxQueue.splice(0, 24) } : null;
    this.net.sendRaw(this.encoder.encode(src, { extra, refPlayers }));
    if (this.pendingFull.size) {
      const full = this.encoder.encode(src, { full: true, refPlayers });
      for (const id of this.pendingFull) this.net.sendRaw(`{"to":${JSON.stringify(id)},${full.slice(1)}`);
      this.pendingFull.clear();
    }
  }

  /** Host: mirror the replay / cutscene banner (title, angle) on guest screens. */
  onPresentationHud(which, hud) {
    if (this.isOnlineHost && this.match && this.guestCount > 0) this.net.send({ t: 'phud', which, hud: hud || null });
  }

  requestSkipPresentation() { this._dispatch('skipPres'); }
  requestNextReplayAngle() { this._dispatch('nextAngle'); }

  get onHumanPreStep() { return this.director.onHumanPreStep; }
  get onHumanControl() { return this.director.onHumanControl; }
  isGuestGame() { return this.mode === 'guest' && this.guestInGame; }

  onLog(text, side, isHighlight) {
    if (this.isOnlineHost && this.match && this.guestCount > 0) this.net.send({ t: 'log', text, side, hl: Boolean(isHighlight) });
  }

  onSubtitle(line) {
    if (this.isOnlineHost && this.match && this.guestCount > 0) {
      this.net.send({
        t: 'sub',
        line: line
          ? { text: line.text, name: line.name, badge: line.badge, color: line.color, speaker: line.speaker, major: Boolean(line.major) }
          : null
      });
    }
  }

  _wrapSfx() {
    const real = this.api.sfx;
    if (!real) return;
    const hub = this;
    this.state.sfx = new Proxy(real, {
      get(target, prop) {
        const v = target[prop];
        if (typeof v !== 'function') return v;
        if (SFX_LOCAL_ONLY.has(prop)) return v.bind(target);
        return (...args) => {
          if (hub.mode === 'host' && hub.match && hub.guestCount > 0 && hub.sfxQueue.length < 48) {
            hub.sfxQueue.push([prop, args.map(a => (typeof a === 'number' ? Math.round(a * 100) / 100 : (typeof a === 'string' || typeof a === 'boolean' ? a : null)))]);
          }
          return v.apply(target, args);
        };
      }
    });
  }

  _playRemoteSfx(list) {
    const sfx = this.api.sfx;
    if (!sfx) return;
    for (const [name, args] of list) {
      if (typeof sfx[name] === 'function' && !SFX_LOCAL_ONLY.has(name)) {
        try { sfx[name](...(args || [])); } catch (_) { /* ignore */ }
      }
    }
  }

  // ==========================================================================
  // Guest
  // ==========================================================================
  _guestFrame(rawDt) {
    const devs = this.input.poll();
    this.input.keyboardCaptured = true;
    this._announced = this._announced || new Set();
    const cam = this._localCamMode();
    const list = [];
    for (const d of devs.values()) list.push({ id: d.id, name: d.name, kind: d.kind, i: d.cur });

    // Detect any previously announced guest gamepad that just disconnected
    const disconnectedPayload = [];
    for (const oldId of Array.from(this._announced)) {
      if (oldId !== 'kb' && !devs.has(oldId)) {
        this._announced.delete(oldId);
        this._guestHadDisconnect = true;
        disconnectedPayload.push({ id: oldId, kind: 'gamepad', disconnected: true, i: EMPTY_INTENT });
      }
    }

    const sig = `${cam}|${JSON.stringify(list)}|${disconnectedPayload.length}`;
    const now = performance.now();
    if (this.net && this.net.connected && (list.length || disconnectedPayload.length) && (sig !== this._lastGuestIntents || now - this._lastGuestSend > 250)) {
      const active = list.filter(d => this._hasDeviceInput(d.i) || this._announced.has(d.id) || (this._guestHadDisconnect && d.kind === 'gamepad'));
      for (const d of active) {
        this._announced.add(d.id);
        if (d.kind === 'gamepad') this._guestHadDisconnect = false;
      }
      const out = [...disconnectedPayload, ...active];
      if (out.length) this.net.send({ t: 'input', cam, devs: out });
      this._lastGuestIntents = sig;
      this._lastGuestSend = now;
    }
    if (this.guestInGame) {
      this.decoder.smooth(this.state, rawDt);
      // camera follows the skater controlled by one of my controllers, facing my team's attacking net
      const myId = this.net ? this.net.id : '';
      const myKeys = new Set(Array.from(devs.values()).map(d => `${myId}:${d.id}`));
      const mine = this.state.players.find(p => p.humanCtrl && myKeys.has(p.humanCtrl.slot));
      this.state.gameCamFocus = mine || null;
      const myModelDev = ((this.guestView && this.guestView.devices) || []).find(d => d.owner === myId && d.side);
      this.state.gameCamTeam = (mine && mine.team) || (myModelDev && myModelDev.side) || null;
    }
  }

  _guestEnterGame() {
    this.guestInGame = true;
    this.decoder = new SnapshotDecoder();
    this.hide();
    if (this.api.setImmersiveMode) this.api.setImmersiveMode(this.settings.immersive !== false);
    this.api.enterGuestView();
    const myId = this.net ? this.net.id : '';
    const guestPlaying = ((this.guestView && this.guestView.devices) || []).some(d => d.owner === myId && d.side);
    const preferredCam = this.settings.camera || 'game';
    this.api.setViewMode(!guestPlaying && preferredCam === 'game' ? 'broadcast' : preferredCam);
    this._renderNetBadge();
  }

  _guestLeaveGame() {
    if (!this.guestInGame) return;
    this.guestInGame = false;
    this.api.exitGuestView();
    this.open();
  }

  // ==========================================================================
  // Menu input (host processes every device; guests' arrive over the network)
  // ==========================================================================
  _pressed(dev, bit) { return Boolean((dev.cur.btn & bit) && !(dev.menuPrev.btn & bit)); }

  _menuInput() {
    const screen = this.model.screen;
    for (const key of this.deviceOrder) {
      const dev = this.devices.get(key);
      if (!dev || dev.connected === false) continue;
      const P = bit => this._pressed(dev, bit);
      if (screen === 'teamselect') {
        this._teamSelectInput(dev, P);
        continue;
      }
      if (P(BTN.UP) || P(BTN.LEFT)) this._moveFocus(-1);
      if (P(BTN.DOWN) || P(BTN.RIGHT)) this._moveFocus(1);
      if (P(BTN.A)) this._activateFocused(dev.owner === 'local' ? null : dev.owner);
      if (P(BTN.B)) this._dispatch('back', null, dev.owner === 'local' ? null : dev.owner);
      if (P(BTN.START) && screen === 'pause') this._dispatch('resume');
    }
  }

  _teamSelectInput(dev, P) {
    const ts = this.model.ts;
    let changed = false;
    if (P(BTN.LEFT)) { if (this._moveDeviceSide(dev, -1)) changed = true; }
    if (P(BTN.RIGHT)) { if (this._moveDeviceSide(dev, 1)) changed = true; }
    if ((P(BTN.UP) || P(BTN.DOWN)) && dev.side && !ts.locked) {
      this._cycleTeam(dev.side, P(BTN.UP) ? -1 : 1);
      changed = true;
    }
    if (P(BTN.X) && dev.side) { this._cycleLock(dev); changed = true; }
    if (P(BTN.A)) { dev.ready = !dev.ready; changed = true; }
    if (P(BTN.START)) this._dispatch('startMatch');
    if (P(BTN.B) && !dev.side) this._dispatch('back', null, dev.owner === 'local' ? null : dev.owner);
    if (changed) { this._applySlots(); this.dirty = true; }
  }

  _cycleTeam(side, dir) {
    const ts = this.model.ts;
    const keyName = side === 'left' ? 'away' : 'home';
    const other = side === 'left' ? ts.home : ts.away;
    let idx = this.teamList.indexOf(ts[keyName]);
    for (let n = 0; n < this.teamList.length; n++) {
      idx = (idx + dir + this.teamList.length) % this.teamList.length;
      if (this.teamList[idx] !== other) break;
    }
    ts[keyName] = this.teamList[idx];
    for (const d of this.devices.values()) if (d.side === side) d.lockIdx = null;
    this.dirty = true;
  }

  _cycleLock(dev) {
    const sk = this._skatersFor(dev.side);
    const taken = new Set(Array.from(this.devices.values()).filter(d => d !== dev && d.side === dev.side && d.lockIdx != null).map(d => d.lockIdx));
    const order = [null, ...sk.map(s => s.idx)];
    let i = order.indexOf(dev.lockIdx);
    for (let n = 0; n < order.length; n++) {
      i = (i + 1) % order.length;
      if (order[i] == null || !taken.has(order[i])) break;
    }
    dev.lockIdx = order[i];
    this._applySlots();
  }

  _focusables() { return Array.from(this.root.querySelectorAll('[data-nav]')); }

  _moveFocus(d) {
    const n = this._focusables().length;
    if (!n) return;
    this.model.focus = (this.model.focus + d + n) % n;
    this._applyFocus();
    this._lastViewSent = '';
  }

  _activateFocused(from) {
    const el = this._focusables()[this.model.focus];
    if (!el) return;
    if (el.tagName === 'SELECT' || el.tagName === 'INPUT') { el.focus(); return; }
    this._dispatch(el.dataset.act, el.dataset.arg, from);
  }

  _applyFocus() {
    const els = this._focusables();
    els.forEach((el, i) => el.classList.toggle('ph-focus', i === this.model.focus));
    const el = els[this.model.focus];
    if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
  }

  // ==========================================================================
  // In-game input (pause / skip presentation)
  // ==========================================================================
  _gameInput() {
    for (const key of this.deviceOrder) {
      const dev = this.devices.get(key);
      if (!dev || dev.connected === false) continue;
      if (this._pressed(dev, BTN.START) || (dev.kind === 'keyboard' && this._pressed(dev, BTN.BACK))) {
        if (this.api.isPresentationActive()) this._voteOrSkipPresentation(dev.key);
        else if (this.state.paused && !this.visible) this._resume();
        else if (this.state.phase !== 'final') this._dispatch('pause');
      } else if ((this._pressed(dev, BTN.A) || this._pressed(dev, BTN.B)) && this.state.paused && !this.visible) {
        this._resume();
      } else if (this._pressed(dev, BTN.A) && this.api.isPresentationActive()) {
        this._voteOrSkipPresentation(dev.key);
      }
    }
  }

  // ==========================================================================
  // Actions (mouse clicks, controller A presses, guest relays)
  // ==========================================================================
  _ownsDevice(from, key) {
    const d = this.devices.get(key);
    if (!d) return false;
    if (!from) return true; // host may move anyone
    return d.owner === from;
  }

  async _dispatch(act, arg, from = null) {
    if (!act) return;
    if (act === 'toggleJoinBox') {
      this._joinBoxCollapsed = !this._joinBoxCollapsed;
      this.dirty = true;
      return;
    }
    if (act === 'copyJoinUrl') {
      if (arg && navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(arg);
          this._toast(`Copied join link: ${arg}`, 'local');
        } catch (_) {
          this._toast('Select & copy the link from the box', 'local');
        }
      }
      return;
    }
    if (act === 'toggleFullscreen') {
      if (!from && this.api.toggleFullscreen) this.api.toggleFullscreen();
      this.dirty = true;
      return;
    }
    if (act === 'toggleImmersive') {
      if (!from) {
        this.settings.immersive = !this.settings.immersive;
        try { localStorage.setItem('hsim_play_settings', JSON.stringify(this.settings)); } catch (_) { /* ignore */ }
        if (this.api.setImmersiveMode && ((this.mode === 'host' && this.match) || (this.mode === 'guest' && this.guestInGame))) {
          this.api.setImmersiveMode(Boolean(this.settings.immersive));
        }
        this.dirty = true;
      }
      return;
    }
    if (act === 'cycleBooth') {
      if (!from) {
        const order = ['voice', 'captions', 'off'];
        const cur = order.includes(this.settings.booth) ? this.settings.booth : 'voice';
        const next = order[(order.indexOf(cur) + 1) % order.length];
        this.settings.booth = next;
        try { localStorage.setItem('hsim_play_settings', JSON.stringify(this.settings)); } catch (_) { /* ignore */ }
        if (this.api.setBoothMode) this.api.setBoothMode(next);
        if (next === 'voice' && this.api.unlockAudio) this.api.unlockAudio();
        this._syncFocusBanner();
        this.dirty = true;
      }
      return;
    }
    if (this.mode === 'guest') {
      if (act === 'setName') return; // handled locally
      if (this.net) this.net.send({ t: 'act', act, arg });
      return;
    }
    const m = this.model;
    switch (act) {
      case 'nav': this._go(arg); break;
      case 'back': this._back(); break;
      case 'skipPres': if (this.api.isPresentationActive()) this._voteOrSkipPresentation(null, from); break;
      case 'nextAngle': if (this.api.nextReplayAngle) this.api.nextReplayAngle(); break;
      case 'classic': this.hide(); this.api.openClassicMenu(); break;
      case 'exhibition': {
        const pool = getTeamIdsForDivisions(this.settings.enabledDivisions);
        const validSet = new Set(this.teamList);
        const away = validSet.has(m.ts.away) ? m.ts.away : (pool[0] || 'buckland');
        const home = (validSet.has(m.ts.home) && m.ts.home !== away) ? m.ts.home : (pool.find(k => k !== away) || 'rivendell');
        m.ts = { mode: 'exhibition', away, home, locked: false, allowedSides: ['left', 'right'], title: 'Exhibition' };
        this._go('teamselect');
        break;
      }
      case 'toggleDivMenu':
        m.divMenuOpen = !m.divMenuOpen;
        break;
      case 'toggleGlobalDiv': {
        const cur = normalizeEnabledDivisions(this.settings.enabledDivisions);
        const has = cur.includes(arg);
        if (has && cur.length <= 1) {
          this._toast('At least one division must stay checked', 'warn');
          break;
        }
        const next = has ? cur.filter(d => d !== arg) : [...cur, arg];
        this._setEnabledDivisions(next);
        break;
      }
      case 'setGlobalDivPreset': {
        const next = arg === 'all' ? LEAGUE_DIVISIONS.map(d => d.id) : [...DEFAULT_ENABLED_DIVISIONS];
        this._setEnabledDivisions(next);
        break;
      }
      case 'chipMove': {
        const [key, dirS] = String(arg).split('|');
        if (!this._ownsDevice(from, key)) break;
        const d = this.devices.get(key);
        if (d && this._moveDeviceSide(d, Number(dirS))) {
          this._applySlots();
        }
        break;
      }
      case 'chipLock': {
        if (!this._ownsDevice(from, arg)) break;
        const d = this.devices.get(arg);
        if (d && d.side) this._cycleLock(d);
        break;
      }
      case 'setDeviceTag': {
        const sep = String(arg || '').indexOf('|');
        if (sep < 0) break;
        const key = String(arg).slice(0, sep);
        const tag = String(arg).slice(sep + 1).replace(/[\r\n\t]/g, '').trim().slice(0, 14);
        if (!this._ownsDevice(from, key)) break;
        const d = this.devices.get(key);
        if (d) {
          d.customTag = tag;
          this._syncDeviceOrder();
          this._applySlots();
          this.dirty = true;
        }
        break;
      }
      case 'teamCycle': {
        if (m.ts.locked) break;
        const [side, dirS] = String(arg).split('|');
        this._cycleTeam(side, Number(dirS));
        break;
      }
      case 'teamPick': {
        if (m.ts.locked) break;
        const [side, key] = String(arg).split('|');
        const other = side === 'left' ? m.ts.home : m.ts.away;
        if (key === other) break;
        m.ts[side === 'left' ? 'away' : 'home'] = key;
        for (const d of this.devices.values()) if (d.side === side) d.lockIdx = null;
        break;
      }
      case 'swapTeams':
        if (m.ts.locked) break;
        [m.ts.away, m.ts.home] = [m.ts.home, m.ts.away];
        for (const d of this.devices.values()) if (d.side) { d.side = d.side === 'left' ? 'right' : 'left'; d.lockIdx = null; }
        this._applySlots();
        break;
      case 'startMatch': this._startMatch(); break;
      case 'resume': this._resume(); break;
      case 'pause': this._pause(); break;
      case 'changeControls':
        m.ts.allowedSides = this._allowedSidesForMatchup(m.ts);
        m.screen = 'teamselect';
        m.focus = 0;
        m.ts.midGame = true;
        this.dirty = true;
        break;
      case 'simToEnd': this._resume(); this.api.simToFinal(); break;
      case 'quitMatch': this._endMatch(true); break;
      case 'toggleHelp': m.showHelp = !m.showHelp; break;
      case 'setting': this._changeSetting(arg); break;
      // ---- league ----
      case 'newSeason': {
        const activeDivs = normalizeEnabledDivisions(this.settings.enabledDivisions);
        const allowedTeams = new Set(getTeamIdsForDivisions(activeDivs));
        m.seasonSetup.divisions = [...activeDivs];
        m.seasonSetup.userTeams = (m.seasonSetup.userTeams || []).filter(t => allowedTeams.has(t));
        m.seasonSetup.name = m.seasonSetup.name || `Season ${new Date().getFullYear()}`;
        this._go('seasonSetup');
        break;
      }
      case 'newPlayoffs': {
        const activeDivs = normalizeEnabledDivisions(this.settings.enabledDivisions);
        const allowedTeams = new Set(getTeamIdsForDivisions(activeDivs));
        m.playoffSetup.divisions = [...activeDivs];
        m.playoffSetup.userTeams = (m.playoffSetup.userTeams || []).filter(t => allowedTeams.has(t));
        m.playoffSetup.name = m.playoffSetup.name || `Playoffs ${new Date().getFullYear()}`;
        this._go('playoffSetup');
        break;
      }
      case 'toggleSetupDiv': {
        const [which, divId] = String(arg).split('|');
        const setup = which === 'season' ? m.seasonSetup : m.playoffSetup;
        const cur = normalizeEnabledDivisions(setup.divisions);
        const has = cur.includes(divId);
        if (has && cur.length <= 1) {
          this._toast('At least one division must be included', 'warn');
          break;
        }
        setup.divisions = normalizeEnabledDivisions(has ? cur.filter(d => d !== divId) : [...cur, divId]);
        const validTeams = new Set(getTeamIdsForDivisions(setup.divisions));
        setup.userTeams = (setup.userTeams || []).filter(k => validTeams.has(k));
        break;
      }
      case 'setSetupDivPreset': {
        const [which, preset] = String(arg).split('|');
        const setup = which === 'season' ? m.seasonSetup : m.playoffSetup;
        setup.divisions = preset === 'all' ? LEAGUE_DIVISIONS.map(d => d.id) : [...DEFAULT_ENABLED_DIVISIONS];
        const validTeams = new Set(getTeamIdsForDivisions(setup.divisions));
        setup.userTeams = (setup.userTeams || []).filter(k => validTeams.has(k));
        break;
      }
      case 'toggleUserTeam': {
        const [which, key] = String(arg).split('|');
        const setup = which === 'season' ? m.seasonSetup : m.playoffSetup;
        const i = setup.userTeams.indexOf(key);
        if (i >= 0) setup.userTeams.splice(i, 1); else setup.userTeams.push(key);
        break;
      }
      case 'setupOpt': {
        const [which, field, val] = String(arg).split('|');
        const setup = which === 'season' ? m.seasonSetup : m.playoffSetup;
        setup[field] = Number(val);
        break;
      }
      case 'createSeason': await this._createSeason(); break;
      case 'createPlayoffs': await this._createPlayoffs(); break;
      case 'savesList': await this._refreshSaves(); this._go('saves'); break;
      case 'loadSave': await this._loadSave(arg); break;
      case 'dupSave': await this._duplicateSave(arg); break;
      case 'delSave':
        if (m.confirm === `del:${arg}`) { await this.store.remove(arg); m.confirm = null; await this._refreshSaves(); this._toast('Save deleted', 'warn'); }
        else { m.confirm = `del:${arg}`; }
        break;
      case 'exportSave': { const s = await this.store.load(arg); if (s) this.store.exportToFile(s); break; }
      case 'importSave': this._fileInput.click(); break;
      case 'playGame': this._prepareLeagueGame(arg); break;
      case 'simGame': await this._simGames([arg]); break;
      case 'simDay': await this._simDay(); break;
      case 'simToUser': await this._simToUser(); break;
      case 'simAll': await this._simAll(); break;
      case 'abortSim': if (this._simAbort) this._simAbort.abort(); break;
      case 'toPlayoffs': await this._seasonToPlayoffs(); break;
      case 'saveAs': await this._duplicateSave(this.save && this.save.slug); break;
      case 'leagueHub': this._openLeagueHub(); break;
      case 'continue': this._continueAfterGame(); break;
      case 'rematch': if (this.match && this.match.kind === 'exhibition') this._startMatch(); break;
      default:
    }
    this.dirty = true;
  }

  _setEnabledDivisions(divIds, notifyClassic = true) {
    const norm = normalizeEnabledDivisions(divIds);
    this.settings.enabledDivisions = norm;
    try { localStorage.setItem('hsim_play_settings', JSON.stringify(this.settings)); } catch (_) { /* ignore */ }
    const pool = getTeamIdsForDivisions(norm);
    this.teamList = [...pool, ...(this.api.TEAM_ORDER || [])];
    const ts = this.model.ts;
    if (ts && !ts.locked) {
      if (!this.teamList.includes(ts.away)) ts.away = pool[0] || 'buckland';
      if (!this.teamList.includes(ts.home) || ts.home === ts.away) {
        ts.home = pool.find(k => k !== ts.away) || 'rivendell';
      }
    }
    if (notifyClassic && typeof this.api.onDivisionsChanged === 'function') {
      this.api.onDivisionsChanged(norm);
    }
    this.dirty = true;
  }

  setEnabledDivisionsExternal(divIds) {
    this._setEnabledDivisions(divIds, false);
  }

  _changeSetting(arg) {
    const [field, val] = String(arg).split('|');
    const s = this.settings;
    if (field === 'gameLength') {
      const keys = Object.keys(GAME_LENGTHS);
      s.gameLength = keys[(keys.indexOf(s.gameLength) + 1) % keys.length];
    } else if (field === 'craziness') {
      const cur = (s.craziness === 0 || s.craziness === 1 || s.craziness === 2) ? s.craziness : 2;
      s.craziness = (cur + 1) % 3;
      if (this.state) {
        this.state.craziness = s.craziness;
        if (this.state.gameRules) this.state.gameRules.craziness = s.craziness;
        if (s.craziness < 2) this.state.ringDudes = null;
      }
      if (typeof this.api.syncCrazinessUi === 'function') this.api.syncCrazinessUi(s.craziness);
    } else if (field === 'camera') {
      const cams = ['game', 'broadcast', 'action'];
      s.camera = cams[(cams.indexOf(s.camera) + 1) % cams.length];
      if (this.match) this.api.setViewMode(s.camera);
    } else if (val !== undefined) {
      s[field] = val === 'true' ? true : val === 'false' ? false : Number(val);
    } else {
      s[field] = !s[field];
    }
    try { localStorage.setItem('hsim_play_settings', JSON.stringify(s)); } catch (_) { /* ignore */ }
  }

  _go(screen) {
    this._history = this._history || [];
    if (this.model.screen !== screen) this._history.push(this.model.screen);
    this.model.screen = screen;
    this.model.focus = 0;
    this.model.confirm = null;
    this.dirty = true;
  }

  _back() {
    const m = this.model;
    if (m.screen === 'pause') { this._resume(); return; }
    if (m.screen === 'teamselect' && m.ts.midGame) { m.ts.midGame = false; m.screen = 'pause'; m.focus = 0; return; }
    if (m.screen === 'home') return;
    if (m.screen === 'teamselect' && m.ts.mode === 'league') { this._openLeagueHub(); return; }
    const prev = (this._history || []).pop();
    m.screen = prev && prev !== m.screen ? prev : 'home';
    if (m.screen === 'teamselect' || m.screen === 'pause' || m.screen === 'postgame') m.screen = 'home';
    m.focus = 0;
  }

  // ==========================================================================
  // Match lifecycle
  // ==========================================================================
  _rulesFromSettings(base = {}) {
    const len = GAME_LENGTHS[this.settings.gameLength] || GAME_LENGTHS.broadcast20;
    const cz = base.craziness !== undefined ? base.craziness : (this.settings.craziness ?? 2);
    return {
      periods: base.periods || 3,
      periodDurationSec: len.periodDurationSec,
      clockRate: len.clockRate,
      overtime: base.overtime !== undefined ? base.overtime : this.settings.overtime,
      craziness: cz
    };
  }

  _startMatch() {
    const m = this.model;
    if (m.ts.midGame && this.match) {
      m.ts.midGame = false;
      this._applySlots();
      this._resume();
      return;
    }
    let config;
    let kind = 'exhibition';
    let gameId = null;
    if (m.ts.mode === 'league' && this.save && m.ts.gameId) {
      const game = League.getGame(this.save, m.ts.gameId);
      if (!game || game.status === 'final') { this._toast('That game was already played', 'warn'); this._openLeagueHub(); return; }
      config = League.buildMatchupInput(this.save, game);
      config.rules = this._rulesFromSettings(config.rules);
      if (this.save.kind === 'playoffs') config.rules.overtime = true;
      kind = this.save.kind;
      gameId = game.id;
    } else {
      config = {
        away: this.api.getTeamObj(m.ts.away),
        home: this.api.getTeamObj(m.ts.home),
        rules: this._rulesFromSettings({}),
        meta: { seriesBanner: 'Exhibition' }
      };
    }
    this.api.setHubContinueVisible(false);
    this.match = { kind, gameId, saveSlug: this.save ? this.save.slug : null, config };
    this._applyPresentationSettings();
    this._applySlots();
    this.encoder.reset();
    this.state.selectedId = null;
    m.matchActive = true;
    m.paused = false;
    m.screen = 'none';
    this.hide();
    if (this.api.setImmersiveMode) this.api.setImmersiveMode(this.settings.immersive !== false);
    this.api.launchGame(config);
    this.state.selectedId = null;
    const localPlaying = Array.from(this.devices.values()).some(d => d.owner === 'local' && d.side);
    const anyPlaying = Array.from(this.devices.values()).some(d => d.side);
    const preferredCam = this.settings.camera || 'game';
    this.api.setViewMode((!localPlaying && !anyPlaying && preferredCam === 'game') ? 'broadcast' : preferredCam);
    this._applySlots();
    for (const p of this.net ? this.net.peers : []) if (p.role === 'guest') this.pendingFull.add(p.id);
    this._renderNetBadge();
    this.dirty = true;
    this._lastViewSent = '';
  }

  _applyPresentationSettings() {
    const { pregame, replay, cutscenes } = this.api;
    if (!this._savedPresentation) this._savedPresentation = { pregame: pregame.enabled, replay: replay.enabled, cutscenes: cutscenes.enabled };
    const online = this.isOnlineHost && this.guestCount > 0;
    pregame.enabled = !online && this.settings.pregame;
    // Replays & cutscenes are streamed to guests (host sends its render-state), so keep them online.
    replay.enabled = this.settings.replays;
    cutscenes.enabled = this.settings.cutscenes;
  }

  _restorePresentation() {
    if (!this._savedPresentation) return;
    const { pregame, replay, cutscenes } = this.api;
    pregame.enabled = this._savedPresentation.pregame;
    replay.enabled = this._savedPresentation.replay;
    cutscenes.enabled = this._savedPresentation.cutscenes;
    this._savedPresentation = null;
  }

  _pause() {
    if (!this.match) return;
    this.state.paused = true;
    this.model.paused = true;
    this.model.screen = 'pause';
    this.model.focus = 0;
    this.open();
    this.api.syncPauseButton();
  }

  _resume() {
    this.state.paused = false;
    this.model.paused = false;
    this.model.screen = 'none';
    this.hide();
    if (this.mode !== 'guest') {
      this._pollLocalDevices();
      for (const d of this.devices.values()) d.menuPrev = d.cur;
      this._applySlots();
      if (this.match) {
        const localBasis = this._localCamMode() === 'game' ? 'end' : 'side';
        for (const key of this.deviceOrder) {
          const d = this.devices.get(key);
          if (!d || !d.side || d.connected === false) continue;
          if (d.owner === 'local') this.director.setSlotViewBasis(key, localBasis);
          this.director.setIntent(key, d.cur);
        }
        this.director.consumeAllEdges();
        this.director.onHumanPreStep(this.state);
      }
    }
    this.api.syncPauseButton();
  }

  /** Called by index.html when a game reaches FINAL (result = MEHL result object). */
  async onGameFinal(result) {
    if (!this.match || this.mode !== 'host') return;
    if (this.isOnlineHost) this.net.send({ t: 'final', result: { ...result, log_text: undefined, chronological_logs: undefined } });
    const match = this.match;
    match.finished = true;
    match.result = result;
    if ((match.kind === 'season' || match.kind === 'playoffs') && this.save && match.gameId) {
      try {
        League.recordGameResult(this.save, match.gameId, result, 'human');
        await this.store.save(this.save);
        this._toast('Result saved to ' + this.save.name, 'ok');
      } catch (e) {
        console.error(e);
        this._toast('Could not record result: ' + e.message, 'warn');
      }
    }
    this.api.setHubContinueVisible(true, match.kind === 'exhibition' ? 'Back to Play Menu' : 'Continue to League Hub ▸');
    this.dirty = true;
  }

  _continueAfterGame() {
    const kind = this.match ? this.match.kind : 'exhibition';
    this._endMatch(false);
    if (kind === 'season' || kind === 'playoffs') {
      this._openLeagueHub();
      // auto-sim the rest of today's games so the day completes
      const day = this.save ? League.getCurrentDay(this.save) : null;
      if (day != null) {
        const others = League.getNextDayGames(this.save).filter(g => !League.isUserGame(this.save, g));
        if (others.length) this._simGames(others.map(g => g.id));
      }
    } else {
      this.model.screen = 'teamselect';
    }
    this.open();
  }

  _endMatch(quit) {
    this.api.setHubContinueVisible(false);
    if (this.match) this.api.abortGame();
    this.match = null;
    this.director.clear(this.state);
    this.state.gameCamFocus = null;
    this.state.gameCamTeam = null;
    this._restorePresentation();
    this.model.matchActive = false;
    this.model.paused = false;
    for (const d of this.devices.values()) d.ready = false;
    if (quit) {
      this.model.screen = this.save ? 'league' : 'home';
      if (this.save) this._refreshLeagueView();
      this.open();
    }
    this._lastViewSent = '';
    this.dirty = true;
  }

  // ==========================================================================
  // League (Season / Playoffs)
  // ==========================================================================
  async _createSeason() {
    const s = this.model.seasonSetup;
    const name = (this._readInput('phSeasonName') || s.name || 'Season').trim();
    const divs = normalizeEnabledDivisions(s.divisions || this.settings.enabledDivisions);
    const teamIds = getTeamIdsForDivisions(divs);
    const userTeamIds = (s.userTeams || []).filter(k => teamIds.includes(k));
    const save = League.createSeasonSave({
      name,
      teamIds,
      divisions: divs,
      gamesPerTeam: s.gamesPerTeam,
      userTeamIds
    });
    save.slug = await this.store.uniqueSlug(name);
    await this.store.save(save);
    this.save = save;
    this._toast(`Created ${name} (${teamIds.length} teams)`, 'ok');
    this._openLeagueHub();
  }

  async _createPlayoffs() {
    const s = this.model.playoffSetup;
    const name = (this._readInput('phPlayoffName') || s.name || 'Playoffs').trim();
    const ovr = key => {
      const t = this.api.getTeamObj(key);
      const ps = t.players || [];
      return ps.reduce((a, p) => a + (p.overall || 80), 0) / Math.max(1, ps.length);
    };
    const divs = normalizeEnabledDivisions(s.divisions || this.settings.enabledDivisions);
    const pool = getTeamIdsForDivisions(divs);
    const targetCount = Math.max(2, Math.min(pool.length, Number(s.teams) || 8));
    // user teams always qualify, the rest by roster strength
    const ranked = pool.slice().sort((a, b) => ovr(b) - ovr(a));
    const chosen = [...(s.userTeams || []).filter(k => ranked.includes(k))].slice(0, targetCount);
    for (const k of ranked) { if (chosen.length >= targetCount) break; if (!chosen.includes(k)) chosen.push(k); }
    chosen.sort((a, b) => ovr(b) - ovr(a));
    const save = League.createPlayoffSave({
      name,
      teamIds: chosen,
      divisions: divs,
      seriesLength: s.seriesLength,
      userTeamIds: (s.userTeams || []).filter(k => chosen.includes(k))
    });
    save.slug = await this.store.uniqueSlug(name);
    await this.store.save(save);
    this.save = save;
    this._toast(`Created ${name} (${chosen.length} teams)`, 'ok');
    this._openLeagueHub();
  }

  async _seasonToPlayoffs() {
    if (!this.save || this.save.kind !== 'season') return;
    const name = `${this.save.name} Playoffs`;
    const po = League.seasonToPlayoffs(this.save, { teamsCount: Math.min(this.settings.playoffTeams || 8, Object.keys(this.save.teams).length), seriesLength: this.settings.seriesLength || 7, name });
    po.slug = await this.store.uniqueSlug(name);
    await this.store.save(po);
    this.save = po;
    this._toast('Playoffs created from final standings', 'ok');
    this._openLeagueHub();
  }

  async _refreshSaves() {
    try { this.model.saves = await this.store.list(); } catch (_) { this.model.saves = []; }
    this.dirty = true;
  }

  async _loadSave(slug) {
    const s = await this.store.load(slug);
    if (!s) { this._toast('Save not found', 'warn'); return; }
    this.save = s;
    this._openLeagueHub();
  }

  async _duplicateSave(slug) {
    if (!slug) return;
    const src = await this.store.load(slug);
    if (!src) return;
    const copy = await this.store.duplicate(slug, `${src.name} (copy)`);
    this._toast(`Saved a copy: ${copy.name}`, 'ok');
    await this._refreshSaves();
    if (this.model.screen === 'league') { this.save = copy; this._openLeagueHub(); }
  }

  _openLeagueHub() {
    if (!this.save) { this.model.screen = 'home'; return; }
    this._refreshLeagueView();
    this.model.screen = 'league';
    this.model.focus = 0;
    this.dirty = true;
  }

  _teamShort(id) {
    const t = (this.save && this.save.teams[id]) || this.api.getTeamObj(id);
    return (t && (t.short || t.name)) || id;
  }
  _teamName(id) {
    const t = (this.save && this.save.teams[id]) || this.api.getTeamObj(id);
    return (t && t.name) || id;
  }

  _refreshLeagueView() {
    const s = this.save;
    if (!s) { this.model.league = null; return; }
    const day = League.getCurrentDay(s);
    const gameView = g => ({
      id: g.id, day: g.day, away: g.away, home: g.home, awayName: this._teamName(g.away), homeName: this._teamName(g.home),
      awayShort: this._teamShort(g.away), homeShort: this._teamShort(g.home), status: g.status, isUser: League.isUserGame(s, g),
      score: g.result ? `${g.result.score_away}–${g.result.score_home}${g.result.overtime ? ' OT' : ''}` : '', playedBy: g.result ? g.result.playedBy : null
    });
    const finals = s.schedule.filter(g => g.status === 'final');
    const nextUser = League.getNextUserGame(s);
    const lead = (stat, n = 5, opts) => League.getLeaders(s, stat, n, opts).map(r => ({ name: r.name, team: this._teamShort(r.teamId), value: typeof r.value === 'number' ? (stat === 'svpct' ? r.value.toFixed(3) : (stat === 'gaa' ? r.value.toFixed(2) : r.value)) : r.value }));
    const view = {
      kind: s.kind, name: s.name, slug: s.slug, summary: League.summarizeSave(s), day,
      userTeamIds: s.userTeamIds || [],
      dayGames: day != null ? League.getNextDayGames(s).map(gameView) : [],
      recent: finals.slice(-8).reverse().map(gameView),
      nextUserGame: nextUser ? gameView(nextUser) : null,
      complete: League.isComplete(s),
      leaders: { pts: lead('pts'), g: lead('g'), svpct: lead('svpct', 5, { minGP: 1 }) },
      standings: s.kind === 'season' ? League.computeStandings(s).map(r => ({ ...r, isUser: (s.userTeamIds || []).includes(r.teamId) })) : null,
      bracket: s.kind === 'playoffs' && s.playoffs ? s.playoffs.rounds.map(r => ({
        name: r.name,
        series: r.series.map(se => ({
          id: se.id, status: se.status, winner: se.winner,
          high: se.highSeed, low: se.lowSeed, highName: se.highSeed ? this._teamShort(se.highSeed) : 'TBD', lowName: se.lowSeed ? this._teamShort(se.lowSeed) : (se.status === 'bye' ? 'BYE' : 'TBD'),
          highSeedNum: se.highSeedNum, lowSeedNum: se.lowSeedNum,
          hw: se.wins ? (se.wins[se.highSeed] || 0) : 0, lw: se.wins ? (se.wins[se.lowSeed] || 0) : 0
        }))
      })) : null,
      champion: s.playoffs && s.playoffs.champion ? this._teamName(s.playoffs.champion) : null
    };
    this.model.league = view;
    this.dirty = true;
  }

  _prepareLeagueGame(gameId) {
    const g = this.save && League.getGame(this.save, gameId);
    if (!g || g.status === 'final') return;
    const banner = League.buildMatchupInput(this.save, g).meta.seriesBanner;
    const userIds = (this.save && Array.isArray(this.save.userTeamIds)) ? this.save.userTeamIds : [];
    const allowedSides = [];
    if (userIds.includes(g.away)) allowedSides.push('left');
    if (userIds.includes(g.home)) allowedSides.push('right');
    this.model.ts = {
      mode: 'league',
      away: g.away,
      home: g.home,
      locked: true,
      allowedSides,
      gameId: g.id,
      title: `${this.save.name} • ${banner}`
    };
    // Assign controllers strictly to human-selected team(s) (or Spectate if watching a CPU-vs-CPU game)
    const defaultSide = allowedSides.length === 1 ? allowedSides[0] : null;
    for (const d of this.devices.values()) {
      if (d.side && !allowedSides.includes(d.side)) {
        d.side = defaultSide;
      } else if (!d.side && defaultSide) {
        d.side = defaultSide;
      }
      if (d.owner === 'local' && d.side) this._lastLocalSide = d.side;
      d.lockIdx = null;
      d.ready = false;
    }
    this._go('teamselect');
  }

  async _simGames(gameIds) {
    if (!this.save || !gameIds.length || this.model.busy) return;
    const games = gameIds.map(id => League.getGame(this.save, id)).filter(g => g && g.status !== 'final');
    if (!games.length) return;
    const cz = this.settings.craziness ?? 2;
    const inputs = games.map(g => {
      const inp = League.buildMatchupInput(this.save, g);
      inp.rules = { ...(inp.rules || {}), craziness: cz };
      return inp;
    });
    this._simAbort = new AbortController();
    this.model.busy = { text: `Simulating ${games.length} game${games.length > 1 ? 's' : ''}…`, done: 0, total: games.length };
    this.dirty = true;
    try {
      await simulateMatchups(inputs, {
        stripLog: true,
        signal: this._simAbort.signal,
        onProgress: ({ done, total, index, result }) => {
          try { League.recordGameResult(this.save, games[index].id, result, 'sim'); } catch (e) { console.warn(e); }
          this.model.busy = { text: `Simulating… ${done}/${total}`, done, total };
          this._refreshLeagueView();
        }
      });
    } catch (e) {
      if (e && e.name !== 'AbortError') { console.error(e); this._toast('Simulation error: ' + e.message, 'warn'); }
      this._lastSimAborted = true;
    }
    if (this._simAbort && this._simAbort.signal.aborted) this._lastSimAborted = true;
    this.model.busy = null;
    this._simAbort = null;
    await this.store.save(this.save);
    this._refreshLeagueView();
  }

  async _simDay() {
    if (!this.save) return;
    const games = League.getNextDayGames(this.save);
    await this._simGames(games.map(g => g.id));
  }

  async _simToUser() {
    if (!this.save) return;
    for (let guard = 0; guard < 400; guard++) {
      if (League.isComplete(this.save) || (this.model.busy === null && this._stopLoop)) break;
      const games = League.getNextDayGames(this.save);
      if (!games.length) break;
      const nonUser = games.filter(g => !League.isUserGame(this.save, g));
      const hasUser = games.some(g => League.isUserGame(this.save, g));
      if (nonUser.length) await this._simGames(nonUser.map(g => g.id));
      if (hasUser) break;
      if (!nonUser.length) break;
    }
  }

  async _simAll() {
    if (!this.save) return;
    this._stopLoop = false;
    for (let guard = 0; guard < 600; guard++) {
      if (League.isComplete(this.save)) break;
      const games = League.getNextDayGames(this.save);
      if (!games.length) break;
      const abortedBefore = this._simAborted;
      await this._simGames(games.map(g => g.id));
      if (games.some(g => g.status !== 'final') || abortedBefore) break;
    }
  }

  _readInput(id) {
    const el = this.root.querySelector(`#${id}`);
    return el ? el.value : '';
  }

  // ==========================================================================
  // View broadcast (host -> guests)
  // ==========================================================================
  _broadcastView() {
    if (this.mode !== 'host' || !this.net || !this.net.connected || this.guestCount === 0) return;
    const now = performance.now();
    if (now - this._lastViewAt < 100) return;
    const model = this._publicModel();
    const str = JSON.stringify(model);
    if (str === this._lastViewSent && now - this._lastViewAt < 3000) return;
    this._lastViewSent = str;
    this._lastViewAt = now;
    this.net.sendRaw(`{"t":"view","model":${str}}`);
  }

  _publicModel() {
    const m = this.model;
    return {
      ...m,
      devices: this.deviceOrder.map(k => this.devices.get(k)).filter(Boolean).map(d => this._deviceView(d)),
      settings: this.settings,
      hostName: this.playerName,
      tsSkaters: { left: this._skatersFor('left'), right: this._skatersFor('right') },
      tsTeams: { left: this._teamSelectSummary('left'), right: this._teamSelectSummary('right') },
      backend: this.store.backend
    };
  }

  // ==========================================================================
  // DOM
  // ==========================================================================
  _buildDom() {
    const root = document.createElement('div');
    root.id = 'playHub';
    root.className = 'ph-root ph-hidden';
    document.body.appendChild(root);
    this.root = root;
    root.addEventListener('click', e => {
      const el = e.target.closest('[data-act]');
      if (!el || !root.contains(el)) return;
      if (el.tagName === 'INPUT' || el.tagName === 'SELECT') return;
      e.preventDefault();
      this.api.sfx && this.api.sfx.ensureContext && this.api.sfx.ensureContext();
      const navs = this._focusables();
      const idx = navs.indexOf(el);
      if (idx >= 0 && this.mode !== 'guest') this.model.focus = idx;
      if (el.dataset.act === 'setName') return;
      this._dispatch(el.dataset.act, el.dataset.arg, null).then(() => {
        if (this.visible) this._renderIfDirty();
      });
    });
    root.addEventListener('input', e => {
      if (e.target.id === 'phSeasonName') this.model.seasonSetup.name = e.target.value;
      else if (e.target.id === 'phPlayoffName') this.model.playoffSetup.name = e.target.value;
      else if (e.target.id === 'phPlayerName' || e.target.id === 'phTsPlayerName') {
        this._setLocalPlayerName(e.target.value);
        const siblingId = e.target.id === 'phPlayerName' ? 'phTsPlayerName' : 'phPlayerName';
        const sib = this.root.querySelector('#' + siblingId);
        if (sib && sib !== e.target) sib.value = e.target.value;
      } else if (e.target.dataset && e.target.dataset.devTag) {
        this._dispatch('setDeviceTag', `${e.target.dataset.devTag}|${e.target.value}`, null);
      }
    });
    root.addEventListener('change', e => {
      if (e.target.id === 'phPlayerName' || e.target.id === 'phTsPlayerName') {
        this._setLocalPlayerName(e.target.value);
      } else if (e.target.dataset && e.target.dataset.devTag) {
        this._dispatch('setDeviceTag', `${e.target.dataset.devTag}|${e.target.value}`, null);
      }
    });
    root.addEventListener('keydown', e => {
      if (e.target && e.target.tagName === 'INPUT' && (e.key === 'Enter' || e.key === 'Escape')) {
        e.preventDefault();
        e.stopPropagation();
        e.target.blur();
      }
    });
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.json,application/json';
    fileInput.style.display = 'none';
    fileInput.addEventListener('change', async () => {
      const f = fileInput.files && fileInput.files[0];
      if (!f) return;
      try { const s = await this.store.importFromFile(f); this._toast(`Imported ${s.name}`, 'ok'); await this._refreshSaves(); } catch (e) { this._toast('Import failed: ' + e.message, 'warn'); }
      fileInput.value = '';
    });
    document.body.appendChild(fileInput);
    this._fileInput = fileInput;

    const toastBox = document.createElement('div');
    toastBox.className = 'ph-toasts';
    document.body.appendChild(toastBox);
    this.toastBox = toastBox;

    const badge = document.createElement('div');
    badge.className = 'ph-netbadge ph-hidden';
    document.body.appendChild(badge);
    this.netBadge = badge;
    badge.addEventListener('click', () => { this.netBadge.classList.toggle('ph-expanded'); });

    const focusBanner = document.createElement('div');
    focusBanner.className = 'ph-focus-banner ph-hidden';
    focusBanner.textContent = '🎮 Game window unfocused — click anywhere on the ice so Chrome/Edge receives Xbox controller input';
    focusBanner.addEventListener('click', () => { window.focus(); if (this.api.unlockAudio) this.api.unlockAudio(); this._syncFocusBanner(); });
    document.body.appendChild(focusBanner);
    this.focusBanner = focusBanner;

    const audioBanner = document.createElement('div');
    audioBanner.className = 'ph-focus-banner ph-hidden';
    audioBanner.style.cursor = 'pointer';
    audioBanner.textContent = '🔊 Click anywhere once to enable announcer voices & rink audio';
    audioBanner.addEventListener('click', () => {
      if (this.api.unlockAudio) this.api.unlockAudio();
      setTimeout(() => this._syncFocusBanner(), 80);
    });
    document.body.appendChild(audioBanner);
    this.audioBanner = audioBanner;

    const onGestureUnlock = () => {
      if (this.api.unlockAudio) this.api.unlockAudio();
      setTimeout(() => this._syncFocusBanner(), 80);
    };
    window.addEventListener('pointerdown', onGestureUnlock, { passive: true });
    window.addEventListener('keydown', onGestureUnlock, { passive: true });

    const onWake = () => {
      if (this.mode !== 'guest') this._pollLocalDevices();
      this._syncFocusBanner();
      this.dirty = true;
    };
    window.addEventListener('focus', onWake);
    window.addEventListener('blur', () => this._syncFocusBanner());
    window.addEventListener('gamepadconnected', onWake);
    window.addEventListener('gamepaddisconnected', onWake);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) onWake(); });
    document.addEventListener('fullscreenchange', () => { this.dirty = true; });
    setInterval(() => { this._renderNetBadge(); this._syncFocusBanner(); }, 1000);
  }

  _syncFocusBanner() {
    if (!this.focusBanner) return;
    const inGame = (this.mode !== 'guest' && this.match && !this.visible) || (this.mode === 'guest' && this.guestInGame);
    const hasLocalPad = this.mode === 'guest'
      ? (Array.from(this.input.devices.values()).some(d => d.kind === 'gamepad') || Boolean(this._announced && Array.from(this._announced).some(id => id !== 'kb')))
      : Array.from(this.devices.values()).some(d => d.owner === 'local' && d.kind === 'gamepad');
    const unfocused = typeof document.hasFocus === 'function' ? !document.hasFocus() : false;
    const showFocus = Boolean(inGame && hasLocalPad && unfocused);
    this.focusBanner.classList.toggle('ph-hidden', !showFocus);
    if (this.audioBanner) {
      const audioLocked = Boolean(this.api.isAudioLocked && this.api.isAudioLocked());
      const showAudio = Boolean(!showFocus && audioLocked && (inGame || this.mode === 'guest'));
      this.audioBanner.classList.toggle('ph-hidden', !showAudio);
    }
  }

  open() {
    this.visible = true;
    this.root.classList.remove('ph-hidden');
    this.dirty = true;
  }

  hide() {
    this.visible = false;
    this.root.classList.add('ph-hidden');
  }

  _toast(text, kind = 'ok') {
    const el = document.createElement('div');
    el.className = `ph-toast ph-toast-${kind}`;
    el.textContent = text;
    this.toastBox.appendChild(el);
    setTimeout(() => el.classList.add('ph-toast-out'), 3200);
    setTimeout(() => el.remove(), 3800);
    if (this.mode === 'host' && this.net && this.net.connected && this.guestCount > 0 && kind !== 'local') this.net.send({ t: 'toast', text, kind });
  }

  _renderNetBadge() {
    const b = this.netBadge;
    if (!b) return;
    const inGame = (this.mode === 'host' && this.match && !this.visible) || (this.mode === 'guest' && this.guestInGame);
    b.classList.toggle('ph-hidden', !inGame);
    if (!inGame) return;
    const peers = this.net ? this.net.peers : [];
    const statusTxt = this.mode === 'host'
      ? (this.net && this.net.connected ? `HOSTING • ${this.guestCount} friend${this.guestCount === 1 ? '' : 's'}` : 'LOCAL GAME')
      : (this.net && this.net.connected ? `ONLINE • ${this.net.myPing != null ? Math.round(this.net.myPing) + ' ms' : '…'}` : 'RECONNECTING…');
    const model = this.mode === 'guest' ? (this.guestView || this.model) : this._publicModel();
    const devs = (model.devices || []).filter(d => d.side);
    b.innerHTML = `
      <div class="ph-nb-head"><span class="ph-dot ${this.net && this.net.connected ? 'ph-dot-green' : (this.mode === 'host' ? 'ph-dot-gray' : 'ph-dot-red')}"></span>${esc(statusTxt)}</div>
      <div class="ph-nb-body">
        ${peers.map(p => `<div class="ph-nb-row"><span class="ph-dot ${pingClass(p.role === 'host' ? 0 : p.ping)}"></span>${esc(p.name)}${p.role === 'host' ? ' (host)' : ''}<span class="ph-nb-ping">${p.role === 'host' ? '' : (p.ping != null ? Math.round(p.ping) + ' ms' : '…')}</span></div>`).join('')}
        ${devs.map(d => {
          const sameOwner = d.ownerName && String(d.ownerName).toLowerCase() === String(d.label).toLowerCase();
          return `<div class="ph-nb-row"><span class="ph-chip-dot" style="background:${d.color}"></span>${esc(d.label)}${sameOwner ? '' : ' ' + esc(d.ownerName)} — ${d.side === 'left' ? 'Away' : 'Home'}${d.lockIdx != null ? ' • locked' : ''}</div>`;
        }).join('')}
      </div>`;
  }

  _renderIfDirty() {
    if (!this.dirty) return;
    this.dirty = false;
    if (!this.visible) { this._renderNetBadge(); return; }
    const m = this.mode === 'guest' ? (this.guestView || this.model) : this._publicModel();
    const active = document.activeElement;
    const isInput = Boolean(active && this.root.contains(active) && (active.tagName === 'INPUT' || active.tagName === 'SELECT'));
    const activeId = isInput && active.id ? active.id : null;
    const activeDevTag = isInput && !activeId && active.dataset ? active.dataset.devTag : null;
    const activeVal = isInput ? active.value : null;
    const selStart = isInput && typeof active.selectionStart === 'number' ? active.selectionStart : null;
    const selEnd = isInput && typeof active.selectionEnd === 'number' ? active.selectionEnd : null;
    this.root.innerHTML = this._renderShell(m);
    if (activeId || activeDevTag) {
      const el = activeId
        ? this.root.querySelector('#' + activeId)
        : Array.from(this.root.querySelectorAll('[data-dev-tag]')).find(n => n.dataset.devTag === activeDevTag);
      if (el) {
        el.value = activeVal;
        el.focus();
        if (selStart != null && selEnd != null && typeof el.setSelectionRange === 'function') {
          try { el.setSelectionRange(selStart, selEnd); } catch (_) { /* ignore */ }
        }
      }
    }
    this._applyFocusFrom(m);
    this._renderNetBadge();
  }

  _applyFocusFrom(m) {
    const els = this._focusables();
    els.forEach((el, i) => el.classList.toggle('ph-focus', i === m.focus));
  }

  _renderShell(m) {
    const net = this.net;
    const peers = net ? net.peers : [];
    const info = this.serverInfo;
    let connHtml;
    if (this.mode === 'offline') {
      connHtml = `<div class="ph-conn"><span class="ph-dot ph-dot-gray"></span><div><strong>Local play</strong><div class="ph-sub">Multiplayer needs the launcher (play.bat) — see README.</div></div></div>`;
    } else if (this.mode === 'host') {
      const radmin = info ? info.addresses.filter(a => a.kind === 'radmin') : [];
      const lan = info ? info.addresses.filter(a => a.kind === 'lan') : [];
      const port = info ? info.port : location.port;
      const share = [...radmin.map(a => ({ label: 'Radmin', url: `http://${a.address}:${port}/?play=1` })), ...lan.slice(0, 2).map(a => ({ label: 'LAN', url: `http://${a.address}:${port}/?play=1` }))];
      connHtml = `<div class="ph-conn">
          <span class="ph-dot ${net && net.connected ? 'ph-dot-green' : 'ph-dot-red'}"></span>
          <div><strong>${net && net.connected ? 'Hosting' : 'Server offline'}</strong>
            <div class="ph-sub">${share.length ? share.map(s => `${s.label}: <code>${esc(s.url)}</code>`).join(' &nbsp; ') : 'No network address found — install/connect Radmin VPN'}</div></div>
        </div>
        <div class="ph-peers">${peers.map(p => `<span class="ph-peer"><span class="ph-dot ${pingClass(p.role === 'host' ? 0 : p.ping)}"></span>${esc(p.name)}${p.role === 'host' ? ' ★' : ` <em>${p.ping != null ? Math.round(p.ping) + 'ms' : '…'}</em>`}</span>`).join('')}</div>`;
    } else {
      const hostPeer = peers.find(p => p.role === 'host');
      connHtml = `<div class="ph-conn"><span class="ph-dot ${net && net.connected && hostPeer ? 'ph-dot-green' : 'ph-dot-red'}"></span>
          <div><strong>${net && net.connected ? (hostPeer ? `Connected to ${esc(hostPeer.name)}` : 'Waiting for host…') : 'Connecting…'}</strong>
          <div class="ph-sub">Your ping: ${net && net.myPing != null ? Math.round(net.myPing) + ' ms' : '…'} • Press any button on your controller to join</div></div></div>
        <div class="ph-peers">${peers.map(p => `<span class="ph-peer"><span class="ph-dot ${pingClass(p.role === 'host' ? 0 : p.ping)}"></span>${esc(p.name)}${p.role === 'host' ? ' ★' : ''}</span>`).join('')}</div>`;
    }
    const editName = this._editablePlayerName();
    const nameField = `<label class="ph-name ph-name-highlight" title="Shows above your skater on the ice instead of P1"><span>🏷️ On-Ice Name</span><input id="phPlayerName" data-act="setName" maxlength="14" value="${esc(editName)}" placeholder="Enter name (replaces P1)"/></label>`;
    const isFs = Boolean(typeof document !== 'undefined' && document.fullscreenElement);
    const fsBtn = `<button class="ph-fs-btn" type="button" data-act="toggleFullscreen" title="Toggle Full Screen">${isFs ? '✕ Exit Full Screen' : '⛶ Full Screen'}</button>`;
    return `
      <div class="ph-frame">
        <header class="ph-header">
          <div class="ph-brand">🏒 <span>Middle-earth Hockey</span> <em>Play</em></div>
          <div class="ph-header-mid">${connHtml}</div>
          ${nameField}
          ${fsBtn}
        </header>
        ${this._renderJoinBox(m)}
        <main class="ph-main">${this._renderScreen(m)}</main>
        <footer class="ph-footer">
          ${this._renderDevicesBar(m)}
          <div class="ph-hints">${m.screen === 'teamselect'
            ? '<b>◀ ▶</b> pick side &nbsp; <b>▲ ▼</b> change team &nbsp; <b>X</b>/Tab lock player &nbsp; <b>A</b> ready &nbsp; <b>Start</b>/Enter drop the puck'
            : '<b>▲ ▼</b> move &nbsp; <b>A</b>/Enter select &nbsp; <b>B</b>/Esc back &nbsp; Mouse works too'}</div>
        </footer>
        ${m.busy ? `<div class="ph-busy"><div class="ph-busy-card"><div>${esc(m.busy.text)}</div><div class="ph-bar"><span style="width:${Math.round(100 * (m.busy.done || 0) / Math.max(1, m.busy.total || 1))}%"></span></div><button data-act="abortSim">Stop</button></div></div>` : ''}
      </div>`;
  }

  _renderJoinBox() {
    const collapsed = Boolean(this._joinBoxCollapsed);
    const info = this.serverInfo;
    const radmin = info ? info.addresses.filter(a => a.kind === 'radmin') : [];
    const lan = info ? info.addresses.filter(a => a.kind === 'lan') : [];
    const port = info ? info.port : (location.port || '8080');
    const primaryAddr = radmin[0] || lan[0] || null;
    const primaryUrl = primaryAddr ? `http://${primaryAddr.address}:${port}/?play=1` : `http://<your-radmin-ip>:${port}/?play=1`;
    const toggleBtn = `<button class="ph-join-toggle" data-act="toggleJoinBox" title="${collapsed ? 'Show join instructions' : 'Hide join instructions'}">${collapsed ? 'Show how friends join ▾' : 'Hide ▴'}</button>`;

    if (collapsed) {
      return `<aside class="ph-joinbox ph-joinbox-collapsed"><span class="ph-join-title">👥 How Another Player Joins</span>${this.mode === 'host' && primaryAddr ? `<code>${esc(primaryUrl)}</code><button class="ph-join-copy" data-act="copyJoinUrl" data-arg="${esc(primaryUrl)}">📋 Copy</button>` : ''}${toggleBtn}</aside>`;
    }

    if (this.mode === 'guest') {
      return `<aside class="ph-joinbox">
        <div class="ph-join-top"><span class="ph-join-title">👥 Multiplayer Connected</span>${toggleBtn}</div>
        <div class="ph-join-steps">
          <span><b>1.</b> Plug in your <b>Xbox controller</b> &amp; press any button (or press <b>WASD / Enter</b> on keyboard) to appear in the lobby.</span>
          <span><b>2.</b> On Team Select, push <b>◀ / ▶</b> to join the host's team (co-op) or the opposing team (versus), and press <b>X</b> (Tab) to toggle player lock.</span>
        </div>
      </aside>`;
    }

    if (this.mode === 'host') {
      const hasRadmin = radmin.length > 0;
      return `<aside class="ph-joinbox">
        <div class="ph-join-top">
          <span class="ph-join-title">👥 How Another Player Joins</span>
          <span class="ph-join-quick">Tell your friend to open: <code>${esc(primaryUrl)}</code> <button class="ph-join-copy" data-act="copyJoinUrl" data-arg="${esc(primaryUrl)}">📋 Copy Link</button></span>
          ${toggleBtn}
        </div>
        <div class="ph-join-steps">
          <span><b>Online (Radmin VPN — no game install needed for friends):</b> <b>1.</b> Both open <b>Radmin VPN</b> (you <em>Create network</em>, friend <em>Joins</em> it) → <b>2.</b> Friend opens Chrome/Edge and goes to <code>${esc(primaryUrl)}</code> → <b>3.</b> Friend plugs in an Xbox controller &amp; presses any button (or uses keyboard).${!hasRadmin ? ' <em>(Tip: Radmin 26.x.x.x IP not detected yet — showing your Wi-Fi/LAN link; start Radmin VPN and refresh this page to see your 26.x.x.x link.)</em>' : ''}</span>
          <span><b>Same PC (Couch Co-op / Versus):</b> Plug in another Xbox controller (or press a keyboard key) — push <b>◀ / ▶</b> on Team Select to play together or against each other!</span>
        </div>
      </aside>`;
    }

    return `<aside class="ph-joinbox">
      <div class="ph-join-top"><span class="ph-join-title">👥 How Another Player Joins</span>${toggleBtn}</div>
      <div class="ph-join-steps">
        <span><b>Same PC (Couch Co-op / Versus):</b> Plug in a 2nd Xbox controller and press any button (or combine 1 controller + keyboard).</span>
        <span><b>Online Friend (Radmin VPN):</b> Double-click <code>play.bat</code> (Windows) or run <code>./play.sh</code> in your <code>hockey_simulator</code> folder (with Node.js installed), join the same <b>Radmin VPN</b> network, and read your friend the <code>http://26.x.x.x:8080/?play=1</code> link that appears right here — friends join straight from Chrome/Edge with zero install!</span>
      </div>
    </aside>`;
  }

  _renderDevicesBar(m) {
    const devs = m.devices || [];
    if (!devs.length) return `<div class="ph-devices ph-empty">🎮 No controllers yet — press any button on an Xbox controller (or a key) to join.</div>`;
    return `<div class="ph-devices">${devs.map(d => {
      const slotBadge = d.slotCode && d.slotCode !== d.label ? ` <span class="ph-slot-badge">${esc(d.slotCode)}</span>` : '';
      const ownerSuffix = (!slotBadge && d.ownerName && String(d.ownerName).toLowerCase() !== String(d.label).toLowerCase()) ? ` ${esc(d.ownerName)}` : '';
      return `<span class="ph-devchip ${d.connected === false ? 'ph-devchip-off' : ''}" style="--c:${d.color}"><b>${esc(d.label)}</b>${slotBadge}${ownerSuffix} <em>${d.kind === 'keyboard' ? '⌨️' : '🎮'} ${esc(d.name)}${d.connected === false ? ' • disconnected (turn back on)' : ''}</em></span>`;
    }).join('')}</div>`;
  }

  _renderScreen(m) {
    switch (m.screen) {
      case 'home': return this._renderHome(m);
      case 'teamselect': return this._renderTeamSelect(m);
      case 'seasonSetup': return this._renderSeasonSetup(m);
      case 'playoffSetup': return this._renderPlayoffSetup(m);
      case 'saves': return this._renderSaves(m);
      case 'league': return this._renderLeague(m);
      case 'settings': return this._renderSettings(m);
      case 'pause': return this._renderPause(m);
      default: return this._renderHome(m);
    }
  }

  _btn(label, act, arg = '', cls = '', extra = '') {
    return `<button class="ph-btn ${cls}" data-nav data-act="${esc(act)}" data-arg="${esc(arg)}" ${extra}>${label}</button>`;
  }

  _crest(teamKey) {
    return esc(this.api.getTeamCrest(teamKey));
  }

  _renderDivisionChecks(activeDivs, toggleAct, argPrefix = '', presetAct = '') {
    const enabled = new Set(normalizeEnabledDivisions(activeDivs));
    const checks = LEAGUE_DIVISIONS.map(d => {
      const on = enabled.has(d.id);
      const arg = argPrefix ? `${argPrefix}|${d.id}` : d.id;
      return `<button type="button" class="ph-divcheck ${on ? 'ph-on' : ''}" data-nav data-act="${esc(toggleAct)}" data-arg="${esc(arg)}">
        <span class="ph-box">${on ? '✓' : ''}</span>
        <span>${esc(d.icon)} ${esc(d.label)}</span>
        <em>(${d.teamIds.length})</em>
      </button>`;
    }).join('');
    const presets = presetAct
      ? `<button type="button" class="ph-btn ph-sm" data-nav data-act="${esc(presetAct)}" data-arg="${esc(argPrefix ? `${argPrefix}|lotr` : 'lotr')}">LOTR Only</button>
         <button type="button" class="ph-btn ph-sm" data-nav data-act="${esc(presetAct)}" data-arg="${esc(argPrefix ? `${argPrefix}|all` : 'all')}">All 5 (65)</button>`
      : '';
    return `<div class="ph-divchecks">${checks}${presets}</div>`;
  }

  _renderHome(m) {
    const s = m.settings || this.settings;
    const activeDivs = normalizeEnabledDivisions(s.enabledDivisions);
    const activeObjs = LEAGUE_DIVISIONS.filter(d => activeDivs.includes(d.id));
    const totalTeams = activeObjs.reduce((n, d) => n + d.teamIds.length, 0);
    return `
      <div class="ph-home">
        <div class="ph-home-grid">
          ${this._btn('<span class="ph-big">Exhibition</span><span class="ph-desc">Quick game — pick teams & sides</span>', 'exhibition', '', 'ph-tile ph-tile-ex')}
          ${this._btn('<span class="ph-big">New Season</span><span class="ph-desc">Full schedule, standings & stats</span>', 'newSeason', '', 'ph-tile ph-tile-season')}
          ${this._btn('<span class="ph-big">New Playoffs</span><span class="ph-desc">Bracket of best-of series</span>', 'newPlayoffs', '', 'ph-tile ph-tile-po')}
          ${this._btn('<span class="ph-big">Load Save</span><span class="ph-desc">Continue, copy or manage versions</span>', 'savesList', '', 'ph-tile ph-tile-load')}
        </div>
        <div class="ph-divbar">
          <div class="ph-divbar-head">
            <button type="button" class="ph-divtoggle" data-nav data-act="toggleDivMenu">
              <span>☑ Divisions Included (${activeObjs.length}/${LEAGUE_DIVISIONS.length} • ${totalTeams} Teams)</span>
              <span>${m.divMenuOpen ? '▴' : '▾'}</span>
            </button>
            <div class="ph-divsummary">
              ${activeObjs.map(d => `<span class="ph-divpill">✓ ${esc(d.icon)} ${esc(d.label)} (${d.teamIds.length})</span>`).join('')}
            </div>
          </div>
          ${m.divMenuOpen ? this._renderDivisionChecks(activeDivs, 'toggleGlobalDiv', '', 'setGlobalDivPreset') : ''}
        </div>
        <div class="ph-row">
          ${this._btn('⚙️ Settings & Controls', 'nav', 'settings')}
          ${this._btn('↩ Classic Simulator Menu', 'classic')}
        </div>
        ${this.mode === 'guest' ? '<p class="ph-note">You are a guest — the host’s menus are mirrored here. Your controller and mouse clicks work on the shared screens.</p>' : ''}
      </div>`;
  }

  _renderTeamPanel(m, side) {
    const key = side === 'left' ? m.ts.away : m.ts.home;
    const tsInfo = (m.tsTeams && m.tsTeams[side]) || this._teamSelectSummary(side);
    const skaters = (m.tsSkaters && m.tsSkaters[side]) || [];
    const devs = (m.devices || []).filter(d => d.side === side);
    const lockMap = new Map(devs.filter(d => d.lockIdx != null).map(d => [d.lockIdx, d]));
    const goalie = tsInfo.goalie;
    const primaryColor = tsInfo.primaryColor || '#38bdf8';
    const fmtRating = v => {
      const n = Number(v);
      if (!Number.isFinite(n)) return '—';
      return Number.isInteger(n) ? String(n) : n.toFixed(1);
    };
    const pct = v => Math.max(0, Math.min(100, Number(v) || 0));
    const skillRows = [
      ['Offense', tsInfo.offense],
      ['Defense', tsInfo.defense],
      ['Goaltending', tsInfo.goaltending]
    ];
    return `
      <div class="ph-team ph-team-${side}">
        <div class="ph-venue">${side === 'left' ? 'AWAY' : 'HOME'}</div>
        <div class="ph-team-top">
          ${m.ts.locked ? '' : `<button class="ph-arrow" data-act="teamCycle" data-arg="${side}|-1">▲</button>`}
          <img class="ph-crest" src="${this._crest(key)}" alt=""/>
          ${m.ts.locked ? '' : `<button class="ph-arrow" data-act="teamCycle" data-arg="${side}|1">▼</button>`}
        </div>
        <div class="ph-team-name">${esc(tsInfo.name)}</div>
        <div class="ph-skill-bars">
          ${skillRows.map(([lbl, val]) => `
            <div class="ph-skill-row">
              <span class="ph-skill-lbl">${esc(lbl)}</span>
              <div class="ph-skill-track"><span class="ph-skill-fill" style="width:${pct(val)}%;background:${esc(primaryColor)}"></span></div>
              <b class="ph-skill-val">${esc(fmtRating(val))}</b>
            </div>`).join('')}
        </div>
        <ul class="ph-roster">
          ${skaters.map(s => {
            const d = lockMap.get(s.idx);
            return `<li>${d ? `<span class="ph-lockpill" style="background:${d.color}">${esc(d.label)}</span>` : ''}<b>#${esc(s.num)}</b> <span class="ph-pname">${esc(s.name)}</span> <span class="ph-povr">${esc(fmtRating(s.overall))}</span> <em>${esc(s.role)}</em></li>`;
          }).join('')}
          ${goalie ? `<li class="ph-goalie"><b>#${esc(goalie.num)}</b> <span class="ph-pname">${esc(goalie.name)}</span> <span class="ph-povr">${esc(fmtRating(goalie.overall))}</span> <em>G • AI</em></li>` : ''}
        </ul>
        <div class="ph-chips">${devs.map(d => this._renderChip(d)).join('') || `<div class="ph-chip-empty">${Array.isArray(m.ts && m.ts.allowedSides) && !m.ts.allowedSides.includes(side) ? '🤖 CPU Team (Season locked)' : 'CPU controlled'}</div>`}</div>
      </div>`;
  }

  _renderChip(d) {
    const lockTxt = (() => {
      if (d.connected === false) return 'Disconnected — turn controller on';
      if (!d.side) return 'Spectating';
      if (d.lockIdx == null) return 'Auto • follows puck';
      const sk = (this._chipSk || {})[d.side] || [];
      const s = sk.find(x => x.idx === d.lockIdx);
      return s ? `Locked • ${s.name}` : 'Auto • follows puck';
    })();
    const allowed = Array.isArray(this._chipAllowedSides) ? this._chipAllowedSides : ['left', 'right'];
    const stops = [...(allowed.includes('left') ? ['left'] : []), null, ...(allowed.includes('right') ? ['right'] : [])];
    const curIdx = stops.indexOf(d.side || null);
    const canLeft = curIdx > 0;
    const canRight = curIdx >= 0 && curIdx < stops.length - 1;
    const myOwner = this.mode === 'guest' ? (this.net ? this.net.id : null) : 'local';
    const ownedByMe = Boolean(myOwner && d.owner === myOwner);
    const sameOwnerCount = (this._chipDevices || []).filter(x => x.owner === d.owner).length;
    const showDevTagInput = ownedByMe && (sameOwnerCount > 1 || Boolean(d.customTag));
    const slotBadge = d.slotCode && d.slotCode !== d.label ? ` <span class="ph-slot-badge">${esc(d.slotCode)}</span>` : '';
    const ownerSuffix = (!slotBadge && d.ownerName && String(d.ownerName).toLowerCase() !== String(d.label).toLowerCase()) ? ` ${esc(d.ownerName)}` : '';
    return `<div class="ph-chip ${d.ready ? 'ph-ready' : ''} ${d.connected === false ? 'ph-chip-off' : ''}" style="--c:${d.color}">
        <button class="ph-chip-arrow" data-act="chipMove" data-arg="${esc(d.key)}|-1" title="${canLeft ? 'Move left' : 'CPU team locked in Season mode'}" ${canLeft ? '' : 'disabled style="opacity:0.25;cursor:not-allowed"'}>◀</button>
        <div class="ph-chip-body">
          <div><b>${esc(d.label)}</b>${slotBadge}${ownerSuffix} ${d.ready ? '✔' : ''}</div>
          <div class="ph-chip-sub">${d.kind === 'keyboard' ? '⌨️' : '🎮'} ${esc(lockTxt)}</div>
          ${showDevTagInput ? `<input class="ph-chip-taginput" data-act="setName" data-dev-tag="${esc(d.key)}" maxlength="14" value="${esc(d.customTag || '')}" placeholder="Tag for ${esc(d.slotCode || d.label)}…"/>` : ''}
          ${d.side ? `<button class="ph-chip-lock" data-act="chipLock" data-arg="${esc(d.key)}">🔒 Toggle player (X)</button>` : ''}
        </div>
        <button class="ph-chip-arrow" data-act="chipMove" data-arg="${esc(d.key)}|1" title="${canRight ? 'Move right' : 'CPU team locked in Season mode'}" ${canRight ? '' : 'disabled style="opacity:0.25;cursor:not-allowed"'}>▶</button>
      </div>`;
  }

  _renderTeamSelect(m) {
    this._chipSk = m.tsSkaters || {};
    this._chipDevices = m.devices || [];
    this._chipAllowedSides = Array.isArray(m.ts && m.ts.allowedSides) ? m.ts.allowedSides : ['left', 'right'];
    const unassigned = (m.devices || []).filter(d => !d.side);
    const editName = this._editablePlayerName();
    return `
      <div class="ph-ts">
        <div class="ph-ts-title">${esc(m.ts.title || 'Exhibition')}${m.ts.midGame ? ' — change sides / locked players' : ''}</div>
        <div class="ph-ts-grid">
          ${this._renderTeamPanel(m, 'left')}
          <div class="ph-ts-center">
            <div class="ph-venue">SPECTATE</div>
            <div class="ph-chips">${unassigned.map(d => this._renderChip(d)).join('') || `<div class="ph-chip-empty">${this._chipAllowedSides.length === 2 ? 'Move a controller left or right to pick a team' : (this._chipAllowedSides.length === 1 ? 'Only your human-selected Season team can be controlled' : 'CPU vs CPU matchup — spectating only')}</div>`}</div>
            <label class="ph-ts-namebox" for="phTsPlayerName">
              <span>🏷️ Your On-Ice Name <small>(replaces P1)</small></span>
              <input id="phTsPlayerName" data-act="setName" maxlength="14" value="${esc(editName)}" placeholder="Enter your name…"/>
            </label>
            <div class="ph-ts-actions">
              ${this._btn(m.ts.midGame ? '▶ Back to the game' : '🏒 Drop the Puck', 'startMatch', '', 'ph-primary')}
              ${m.ts.locked ? '' : this._btn('⇄ Swap teams', 'swapTeams')}
              ${this._btn(`⏱ ${esc((GAME_LENGTHS[(m.settings || this.settings).gameLength] || GAME_LENGTHS.broadcast20).label)}`, 'setting', 'gameLength')}
              ${this._btn(`🤪 Craziness: ${esc(CRAZINESS_SHORT[(m.settings || this.settings).craziness ?? 2])}`, 'setting', 'craziness')}
              ${this._btn('Back', 'back')}
            </div>
          </div>
          ${this._renderTeamPanel(m, 'right')}
        </div>
      </div>`;
  }

  _renderTeamGrid(m, which, selected, divIds) {
    const activeDivs = normalizeEnabledDivisions(divIds || (m.settings || this.settings).enabledDivisions);
    const activeObjs = LEAGUE_DIVISIONS.filter(d => activeDivs.includes(d.id));
    const renderCell = k => {
      const t = this.api.getTeamObj(k);
      const on = selected.includes(k);
      return `<button class="ph-teamcell ${on ? 'ph-on' : ''}" data-nav data-act="toggleUserTeam" data-arg="${which}|${k}"><img src="${this._crest(k)}" alt=""/><span>${esc(t.name)}</span>${on ? '<i>🎮 Human</i>' : ''}</button>`;
    };
    if (activeObjs.length <= 1) {
      const ids = activeObjs[0] ? activeObjs[0].teamIds : this.api.MEHL_FRANCHISE_ORDER;
      return `<div class="ph-teamgrid">${ids.map(renderCell).join('')}</div>`;
    }
    return activeObjs.map(d => `
      <div class="ph-divgroup">
        <div class="ph-divgroup-head">${esc(d.icon)} ${esc(d.label)} (${d.teamIds.length} Teams)</div>
        <div class="ph-teamgrid">${d.teamIds.map(renderCell).join('')}</div>
      </div>`).join('');
  }

  _optRow(which, field, values, cur, fmt = v => v) {
    return values.map(v => `<button class="ph-opt ${Number(cur) === v ? 'ph-on' : ''}" data-nav data-act="setupOpt" data-arg="${which}|${field}|${v}">${fmt(v)}</button>`).join('');
  }

  _renderSeasonSetup(m) {
    const s = m.seasonSetup;
    const divs = normalizeEnabledDivisions(s.divisions || (m.settings || this.settings).enabledDivisions);
    const pool = getTeamIdsForDivisions(divs);
    return `
      <div class="ph-setup">
        <h2>New Season</h2>
        <label class="ph-field">Save name <input id="phSeasonName" value="${esc(s.name)}" ${this.mode === 'guest' ? 'disabled' : ''}/></label>
        <div class="ph-field">Divisions to include in this Season (${pool.length} total teams)
          ${this._renderDivisionChecks(divs, 'toggleSetupDiv', 'season', 'setSetupDivPreset')}
        </div>
        <div class="ph-field">Games per team <div class="ph-opts">${this._optRow('season', 'gamesPerTeam', [8, 16, 24, 32, 48], s.gamesPerTeam)}</div></div>
        <div class="ph-field">Teams controlled by players (all ${pool.length} teams in the checked division${divs.length === 1 ? '' : 's'} play; others are simulated)</div>
        ${this._renderTeamGrid(m, 'season', s.userTeams || [], divs)}
        <div class="ph-row">${this._btn('Create Season ▸', 'createSeason', '', 'ph-primary')}${this._btn('Back', 'back')}</div>
      </div>`;
  }

  _renderPlayoffSetup(m) {
    const s = m.playoffSetup;
    const divs = normalizeEnabledDivisions(s.divisions || (m.settings || this.settings).enabledDivisions);
    const pool = getTeamIdsForDivisions(divs);
    return `
      <div class="ph-setup">
        <h2>New Playoffs</h2>
        <label class="ph-field">Save name <input id="phPlayoffName" value="${esc(s.name)}" ${this.mode === 'guest' ? 'disabled' : ''}/></label>
        <div class="ph-field">Divisions eligible for Playoffs (${pool.length} teams in pool)
          ${this._renderDivisionChecks(divs, 'toggleSetupDiv', 'playoff', 'setSetupDivPreset')}
        </div>
        <div class="ph-field">Teams in bracket <div class="ph-opts">${this._optRow('playoff', 'teams', [4, 8, 16, 32], s.teams)}</div></div>
        <div class="ph-field">Series length <div class="ph-opts">${this._optRow('playoff', 'seriesLength', [1, 3, 5, 7], s.seriesLength, v => (v === 1 ? 'Single game' : `Best of ${v}`))}</div></div>
        <div class="ph-field">Teams controlled by players (they always qualify; the rest are seeded by roster strength)</div>
        ${this._renderTeamGrid(m, 'playoff', s.userTeams || [], divs)}
        <div class="ph-row">${this._btn('Create Playoffs ▸', 'createPlayoffs', '', 'ph-primary')}${this._btn('Back', 'back')}</div>
      </div>`;
  }

  _renderSaves(m) {
    const saves = m.saves || [];
    return `
      <div class="ph-saves">
        <h2>Saves <span class="ph-sub">(${m.backend === 'server' ? 'saved persistently on this PC — survives game updates' : 'saved in this browser — survives updates'})</span></h2>
        ${saves.length ? `<table class="ph-table"><thead><tr><th>Name</th><th>Type</th><th>Progress</th><th>Updated</th><th></th></tr></thead><tbody>
          ${saves.map(s => `<tr>
            <td><b>${esc(s.name)}</b></td><td>${esc(s.kind === 'playoffs' ? 'Playoffs' : 'Season')}</td>
            <td>${esc((s.summary && (s.summary.label || '')) || '')}</td>
            <td>${s.updatedAt ? esc(new Date(s.updatedAt).toLocaleString()) : ''}</td>
            <td class="ph-actions">${this._btn('Load', 'loadSave', s.slug, 'ph-primary ph-sm')}${this._btn('Copy', 'dupSave', s.slug, 'ph-sm')}${this.mode !== 'guest' ? this._btn('Export', 'exportSave', s.slug, 'ph-sm') : ''}${this._btn(m.confirm === `del:${s.slug}` ? 'Confirm delete' : 'Delete', 'delSave', s.slug, 'ph-sm ph-danger')}</td>
          </tr>`).join('')}</tbody></table>` : '<p class="ph-note">No saves yet — start a New Season or New Playoffs.</p>'}
        <div class="ph-row">${this.mode !== 'guest' ? this._btn('Import .json', 'importSave') : ''}${this._btn('Back', 'back')}</div>
      </div>`;
  }

  _renderLeague(m) {
    const L = m.league;
    if (!L) return '<p>No league loaded.</p>';
    const gameRow = g => `<div class="ph-game ${g.isUser ? 'ph-usergame' : ''}">
        <img src="${this._crest(g.away)}" alt=""/><span>${esc(g.awayShort)}</span><b>@</b><span>${esc(g.homeShort)}</span><img src="${this._crest(g.home)}" alt=""/>
        <span class="ph-game-act">${g.status === 'final' ? `<b>${esc(g.score)}</b> <em>${g.playedBy === 'human' ? 'played' : 'sim'}</em>` : `${g.isUser ? this._btn('▶ Play', 'playGame', g.id, 'ph-primary ph-sm') : this._btn('👁 Watch', 'playGame', g.id, 'ph-sm')}${this._btn('Sim', 'simGame', g.id, 'ph-sm')}`}</span>
      </div>`;
    const standings = L.standings ? `<table class="ph-table ph-standings"><thead><tr><th>#</th><th>Team</th><th>GP</th><th>W</th><th>L</th><th>OTL</th><th>PTS</th><th>GF</th><th>GA</th><th>STRK</th></tr></thead><tbody>
        ${L.standings.map(r => `<tr class="${r.isUser ? 'ph-user' : ''}"><td>${r.rank}</td><td><img src="${this._crest(r.teamId)}" alt=""/> ${esc(r.name)}</td><td>${r.gp}</td><td>${r.w}</td><td>${r.l}</td><td>${r.otl}</td><td><b>${r.pts}</b></td><td>${r.gf}</td><td>${r.ga}</td><td>${esc(r.streak)}</td></tr>`).join('')}
      </tbody></table>` : '';
    const bracket = L.bracket ? `<div class="ph-bracket">${L.bracket.map(r => `<div class="ph-round"><div class="ph-round-name">${esc(r.name)}</div>${r.series.map(se => `
        <div class="ph-series ${se.status}">
          <div class="${se.winner && se.winner === se.high ? 'ph-win' : ''}">${se.highSeedNum ? `<i>${se.highSeedNum}</i>` : ''}${se.high ? `<img src="${this._crest(se.high)}" alt=""/>` : ''}${esc(se.highName)}<b>${se.status === 'bye' ? '' : se.hw}</b></div>
          <div class="${se.winner && se.winner === se.low ? 'ph-win' : ''}">${se.lowSeedNum ? `<i>${se.lowSeedNum}</i>` : ''}${se.low ? `<img src="${this._crest(se.low)}" alt=""/>` : ''}${esc(se.lowName)}<b>${se.status === 'bye' ? '' : se.lw}</b></div>
        </div>`).join('')}</div>`).join('')}</div>` : '';
    const leaders = `<div class="ph-leaders">
        <div><h4>Points</h4>${L.leaders.pts.map(r => `<div>${esc(r.name)} <em>${esc(r.team)}</em><b>${esc(r.value)}</b></div>`).join('') || '<em>—</em>'}</div>
        <div><h4>Goals</h4>${L.leaders.g.map(r => `<div>${esc(r.name)} <em>${esc(r.team)}</em><b>${esc(r.value)}</b></div>`).join('') || '<em>—</em>'}</div>
        <div><h4>Save %</h4>${L.leaders.svpct.map(r => `<div>${esc(r.name)} <em>${esc(r.team)}</em><b>${esc(r.value)}</b></div>`).join('') || '<em>—</em>'}</div>
      </div>`;
    return `
      <div class="ph-league">
        <div class="ph-league-head">
          <h2>${esc(L.name)} <span class="ph-sub">${esc((L.summary && L.summary.label) || (L.kind === 'playoffs' ? 'Playoffs' : 'Season'))}</span></h2>
          <div class="ph-row">
            ${L.complete ? '' : this._btn('Sim day', 'simDay')}
            ${L.complete || !L.userTeamIds.length ? '' : this._btn('Sim to my next game', 'simToUser')}
            ${L.complete ? '' : this._btn(L.kind === 'playoffs' ? 'Sim rest of playoffs' : 'Sim rest of season', 'simAll')}
            ${L.kind === 'season' && L.complete ? this._btn('🏆 Start Playoffs from standings', 'toPlayoffs', '', 'ph-primary') : ''}
            ${this._btn('Save a copy', 'saveAs')}
            ${this._btn('Main menu', 'nav', 'home')}
          </div>
        </div>
        ${L.champion ? `<div class="ph-champ">🏆 ${esc(L.champion)} are champions!</div>` : ''}
        <div class="ph-league-grid">
          <div class="ph-col">
            <h3>${L.day != null ? `Day ${L.day}` : 'Complete'}</h3>
            ${L.dayGames.map(gameRow).join('') || '<p class="ph-note">No games left.</p>'}
            ${L.nextUserGame && !L.dayGames.some(g => g.id === L.nextUserGame.id) ? `<h4>Next game for your team (Day ${L.nextUserGame.day})</h4>${gameRow(L.nextUserGame)}` : ''}
            <h4>Recent results</h4>
            ${L.recent.map(gameRow).join('') || '<p class="ph-note">—</p>'}
          </div>
          <div class="ph-col ph-col-wide">${standings}${bracket}${leaders}</div>
        </div>
      </div>`;
  }

  _renderSettings(m) {
    const s = m.settings || this.settings;
    const localImm = this.settings.immersive !== false;
    const localBooth = BOOTH_LABELS[this.settings.booth || 'voice'] || BOOTH_LABELS.voice;
    const isFs = Boolean(typeof document !== 'undefined' && document.fullscreenElement);
    const onOff = v => (v ? 'On' : 'Off');
    return `
      <div class="ph-settings">
        <h2>Settings</h2>
        <div class="ph-row ph-wrap">
          ${this._btn(isFs ? '✕ Exit Full Screen' : '⛶ Full Screen', 'toggleFullscreen')}
          ${this._btn(`🖥 Screen mode: ${localImm ? 'Full Arena + Score Overlay' : 'Classic Panels'}`, 'toggleImmersive')}
          ${this._btn(`🎙 Commentary: ${esc(localBooth)}`, 'cycleBooth')}
          ${this._btn(`⏱ Game length: ${esc((GAME_LENGTHS[s.gameLength] || GAME_LENGTHS.broadcast20).label)}`, 'setting', 'gameLength')}
          ${this._btn(`🤪 Craziness: ${esc(CRAZINESS_LABELS[s.craziness ?? 2])}`, 'setting', 'craziness')}
          ${this._btn(`Overtime: ${s.overtime ? 'Sudden death' : 'Allow ties'}`, 'setting', 'overtime')}
          ${this._btn(`🎥 Camera: ${esc(s.camera === 'game' ? 'Game cam' : s.camera === 'action' ? 'Action' : 'Broadcast')}`, 'setting', 'camera')}
          ${this._btn(`Pre-game show: ${onOff(s.pregame)}`, 'setting', 'pregame')}
          ${this._btn(`Goal replays: ${onOff(s.replays)}`, 'setting', 'replays')}
          ${this._btn(`Cutscenes: ${onOff(s.cutscenes)}`, 'setting', 'cutscenes')}
          ${this._btn(`Playoff teams from season: ${s.playoffTeams}`, 'setting', `playoffTeams|${s.playoffTeams === 8 ? 4 : s.playoffTeams === 4 ? 16 : 8}`)}
          ${this._btn(`Playoff series: best of ${s.seriesLength}`, 'setting', `seriesLength|${s.seriesLength === 7 ? 5 : s.seriesLength === 5 ? 3 : s.seriesLength === 3 ? 1 : 7}`)}
        </div>
        <p class="ph-note"><b>Craziness:</b> 0 = Regular penalties only • 1 = +10-minute Majors &amp; breaking apart / House-of-Healing comeback • 2 = +Big Ben glass crash &amp; The RingDudes fan invasion.</p>
        <p class="ph-note">Online games skip the pre-game show. Instant replays, cutscenes, and announcer voices play for everyone (click anywhere on the page once after joining so your browser unlocks audio); cutscenes skip once more than 50% of players press Start / A.</p>
        <div class="ph-controls">
          <div><h3>🎮 Xbox controller</h3><table class="ph-table">${PAD_HELP.map(([k, v]) => `<tr><td><b>${esc(k)}</b></td><td>${esc(v)}</td></tr>`).join('')}</table></div>
          <div><h3>⌨️ Keyboard</h3><table class="ph-table">${KEYBOARD_HELP.map(([k, v]) => `<tr><td><b>${esc(k)}</b></td><td>${esc(v)}</td></tr>`).join('')}</table></div>
        </div>
        <div class="ph-row">${this._btn('Back', 'back')}</div>
      </div>`;
  }

  _renderPause(m) {
    const localImm = this.settings.immersive !== false;
    const localBooth = BOOTH_LABELS[this.settings.booth || 'voice'] || BOOTH_LABELS.voice;
    const isFs = Boolean(typeof document !== 'undefined' && document.fullscreenElement);
    return `
      <div class="ph-pause">
        <h2>Paused</h2>
        <div class="ph-col-narrow">
          ${this._btn('▶ Resume', 'resume', '', 'ph-primary')}
          ${this._btn(isFs ? '✕ Exit Full Screen' : '⛶ Full Screen', 'toggleFullscreen')}
          ${this._btn(`🖥 Screen: ${localImm ? 'Full Arena + Score Overlay' : 'Classic Panels'}`, 'toggleImmersive')}
          ${this._btn(`🎙 Commentary: ${esc(localBooth)}`, 'cycleBooth')}
          ${this._btn('🎮 Change sides / locked players', 'changeControls')}
          ${this._btn(`🎥 Camera: ${esc((m.settings || this.settings).camera)}`, 'setting', 'camera')}
          ${this._btn(`🤪 Craziness: ${esc(CRAZINESS_SHORT[(m.settings || this.settings).craziness ?? 2])}`, 'setting', 'craziness')}
          ${this._btn('⏩ Sim to end of game', 'simToEnd')}
          ${this._btn('✖ Quit to menu', 'quitMatch', '', 'ph-danger')}
        </div>
        <div class="ph-controls ph-controls-compact">
          <table class="ph-table">${PAD_HELP.slice(0, 11).map(([k, v]) => `<tr><td><b>${esc(k)}</b></td><td>${esc(v)}</td></tr>`).join('')}</table>
        </div>
      </div>`;
  }
}
