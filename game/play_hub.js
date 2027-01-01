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
  canSelectDivision,
  getConflictingDivision,
  getAllNonConflictingDivisions,
  normalizeEnabledDivisions,
  getTeamIdsForDivisions,
  normalizeTeamSpec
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
const SFX_LOCAL_ONLY = new Set([
  'updateSkating',
  'ensureContext',
  'setEnabled',
  'setMusicEnabled',
  'setVolume',
  'setCommentaryDucking',
  'syncMenuMusic',
  'computeMenuMusicPosition',
  'advanceMenuMusicAnchor',
  'getCurrentMenuTrackTitle',
  'isMenuMusicLocked'
]);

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
    this.fantasyDraft = null;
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
      musicAnchorEpochMs: 0,
      ts: { mode: 'exhibition', away: initPool.includes('buckland') ? 'buckland' : (initPool[0] || 'buckland'), home: initPool.includes('rivendell') ? 'rivendell' : (initPool[1] || initPool[0] || 'rivendell'), locked: false, title: 'Exhibition' },
      busy: null,
      league: null,
      leagueTab: 'overview',
      schedScope: 'upcoming',
      schedDay: 1,
      schedTeam: 'all',
      statsSection: 'leaders',
      statsScope: 'season',
      statsSkaterSort: 'pts',
      statsGoalieSort: 'svpct',
      statsTeam: 'all',
      rosterTeamFilter: 'all',
      draftFilter: 'all',
      draftSearch: '',
      draftBoardTab: 'picks',
      draftAutoCpu: true,
      draftInspectTeam: '',
      draftView: null,
      saves: [],
      confirm: null,
      paused: false,
      matchActive: false,
      showHelp: false,
      seasonSetup: { name: '', gamesPerTeam: this.settings.gamesPerTeam, divisions: [...initDivs], userTeams: [], fantasyDraft: false },
      playoffSetup: { name: '', teams: this.settings.playoffTeams, seriesLength: this.settings.seriesLength, divisions: [...initDivs], userTeams: [], seeding: [], sourceSeasonMode: false },
      practiceSetup: { initialized: false, inactive: { left: [], right: [0, 1, 2] }, freeClock: true, noPenalties: true, craziness: 0 }
    };
    this.teamList = [...initPool];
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
      if (this.guestInGame) {
        if (msg.model.paused && !this.visible) this.open();
        else if (!msg.model.paused && this.visible) this.hide();
      }
      this._syncMenuMusic();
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
    if ((ts && ts.spectateOnly) || (this.match && this.match.spectated)) return [];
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
        this._toast('🔒 Franchise mode: you can only control your human-selected team(s)', 'warn');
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

  _resolveLeagueTeamObj(teamKey) {
    const base = this.api.getTeamObj(teamKey) || { name: teamKey, players: [], palette: { hex: '#38bdf8' } };
    const saved = this.save && (
      (this.save.teams && this.save.teams[teamKey]) ||
      (this.save.franchiseTeams && this.save.franchiseTeams[teamKey])
    );
    if (!saved) return base;
    try {
      const norm = normalizeTeamSpec(saved, teamKey);
      const rawPlayers = Array.isArray(saved.players) ? saved.players : [];
      const players = (norm.players || []).map((np, i) => ({
        ...np,
        draftPick: (rawPlayers[i] && rawPlayers[i].draftPick) || null
      }));
      return {
        ...base,
        ...norm,
        palette: norm.palette || base.palette,
        players
      };
    } catch (_) {
      return base;
    }
  }

  _resolveTeamForSelect(teamKey) {
    if (this.model && this.model.ts && this.model.ts.mode === 'league') {
      return this._resolveLeagueTeamObj(teamKey);
    }
    return this.api.getTeamObj(teamKey) || { name: teamKey, players: [], palette: { hex: '#38bdf8' } };
  }

  _rosterFor(side) {
    const teamKey = side === 'left' ? this.model.ts.away : this.model.ts.home;
    const obj = this._resolveTeamForSelect(teamKey);
    return (obj.players || []).map((p, idx) => ({
      idx,
      name: p.name,
      role: p.role,
      num: p.num,
      isGoalie: p.role === 'G' || p.position === 'goalie',
      overall: Number.isFinite(p.overall) ? p.overall : (Number.isFinite(p.rating) ? p.rating : 80)
    }));
  }

  _isPracticeSelectOrMatch() {
    const m = this.model;
    return Boolean((m && m.ts && m.ts.mode === 'practice') || (this.match && this.match.kind === 'practice'));
  }

  _isPracticeIdxInactive(side, idx) {
    if (!this._isPracticeSelectOrMatch()) return false;
    const ps = this.model && this.model.practiceSetup;
    const list = ps && ps.inactive && ps.inactive[side];
    return Array.isArray(list) && list.includes(idx);
  }

  openPracticeMode() {
    this.open();
    this._dispatch('practice');
  }

  _skatersFor(side) {
    return this._rosterFor(side).filter(p => !p.isGoalie);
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
      if (d.lockIdx != null && this._isPracticeIdxInactive(d.side, d.lockIdx)) {
        d.lockIdx = null;
      }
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
  _syncedNowMs() {
    return (this.net && this.net.connected && typeof this.net.syncedNow === 'function')
      ? this.net.syncedNow()
      : Date.now();
  }

  _isInMenuForMusic() {
    const classicMenu = Boolean(this.api && typeof this.api.isClassicMenuOpen === 'function' && this.api.isClassicMenuOpen());
    if (this.mode === 'guest') {
      const gv = this.guestView || this.model;
      const hostInMenu = Boolean(!gv.matchActive || gv.paused);
      return Boolean((this.visible && hostInMenu) || !this.guestInGame);
    }
    if (this.match && !this.visible) return false; // live match in progress (unpaused)
    return Boolean(this.visible || classicMenu);
  }

  _syncMenuMusic() {
    const sfx = this.api && this.api.sfx;
    if (!sfx || typeof sfx.syncMenuMusic !== 'function') return;
    const inMenu = this._isInMenuForMusic();
    const anchor = this.mode === 'guest'
      ? Number(((this.guestView || this.model).musicAnchorEpochMs) ?? 0)
      : Number(this.model.musicAnchorEpochMs ?? 0);
    const prevIdx = sfx.menuMusicTrackIdx;
    sfx.syncMenuMusic({
      inMenu,
      syncedNowMs: this._syncedNowMs(),
      anchorEpochMs: Number.isFinite(anchor) ? anchor : 0
    });
    if (inMenu && this.visible && sfx.menuMusicTrackIdx !== prevIdx) {
      this.dirty = true;
    }
  }

  frame(rawDt) {
    if (this.mode === 'guest') {
      this._guestFrame(rawDt);
      this._syncMenuMusic();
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
    this._syncMenuMusic();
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
    const sk = this._skatersFor(dev.side).filter(s => !this._isPracticeIdxInactive(dev.side, s.idx));
    const taken = new Set(Array.from(this.devices.values()).filter(d => d !== dev && d.side === dev.side && d.lockIdx != null).map(d => d.lockIdx));
    const order = [null, ...sk.map(s => s.idx)];
    let i = order.indexOf(dev.lockIdx);
    for (let n = 0; n < order.length; n++) {
      i = (i + 1) % order.length;
      if (order[i] == null || !taken.has(order[i])) break;
    }
    dev.lockIdx = order[i] ?? null;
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
        if (this.api.setImmersiveMode && ((this.mode !== 'guest' && this.match) || (this.mode === 'guest' && this.guestInGame))) {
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
    if (act === 'toggleMenuMusic') {
      if (!from && this.api && this.api.sfx && typeof this.api.sfx.setMusicEnabled === 'function') {
        const next = !this.api.sfx.musicEnabled;
        this.api.sfx.setMusicEnabled(next);
        if (next && this.api.unlockAudio) this.api.unlockAudio();
        if (typeof this.api.syncMenuMusicUi === 'function') this.api.syncMenuMusicUi();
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
      case 'nextMusicTrack': {
        if (this.api && this.api.sfx && typeof this.api.sfx.advanceMenuMusicAnchor === 'function') {
          m.musicAnchorEpochMs = this.api.sfx.advanceMenuMusicAnchor(this._syncedNowMs(), m.musicAnchorEpochMs);
          this._lastViewSent = '';
        }
        break;
      }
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
      case 'practice': {
        const pool = getTeamIdsForDivisions(this.settings.enabledDivisions);
        const validSet = new Set(this.teamList);
        const away = validSet.has(m.ts.away) ? m.ts.away : (pool[0] || 'buckland');
        const home = (validSet.has(m.ts.home) && m.ts.home !== away) ? m.ts.home : (pool.find(k => k !== away) || 'rivendell');
        m.ts = { mode: 'practice', away, home, locked: false, allowedSides: ['left', 'right'], title: 'Practice Mode' };
        // Auto-assign the first connected human controller to Away ('left') if nobody has picked a side yet,
        // and default the opposing team to Goalie Only (all 3 skaters deactivated) out of the box!
        const activeDevs = Array.from(this.devices.values()).filter(d => d && d.connected !== false);
        const anySide = activeDevs.some(d => d.side);
        if (!anySide && activeDevs.length > 0) {
          const pref = activeDevs.find(d => d.kind !== 'keyboard') || activeDevs[0];
          if (pref) pref.side = 'left';
        }
        if (!m.practiceSetup.initialized) {
          const hasLeft = activeDevs.some(d => d.side === 'left');
          const hasRight = activeDevs.some(d => d.side === 'right');
          const oppSide = (!hasLeft && hasRight) ? 'left' : 'right';
          const mySide = oppSide === 'right' ? 'left' : 'right';
          const oppSkaters = this._rosterFor(oppSide).filter(p => !p.isGoalie).map(p => p.idx);
          m.practiceSetup.inactive = { [mySide]: [], [oppSide]: oppSkaters };
          m.practiceSetup.initialized = true;
        }
        this._applySlots();
        this._go('teamselect');
        break;
      }
      case 'togglePracticePlayer': {
        const [side, idxS] = String(arg || '').split('|');
        const idx = Number(idxS);
        if ((side !== 'left' && side !== 'right') || !Number.isFinite(idx)) break;
        const cur = Array.isArray(m.practiceSetup.inactive[side]) ? [...m.practiceSetup.inactive[side]] : [];
        const pos = cur.indexOf(idx);
        if (pos >= 0) cur.splice(pos, 1);
        else cur.push(idx);
        cur.sort((a, b) => a - b);
        m.practiceSetup.inactive[side] = cur;
        for (const d of this.devices.values()) {
          if (d.side === side && d.lockIdx === idx && cur.includes(idx)) d.lockIdx = null;
        }
        this._applySlots();
        if (this.match && this.match.kind === 'practice' && typeof this.api.applyPracticeActivation === 'function') {
          this.api.applyPracticeActivation(m.practiceSetup.inactive);
        }
        break;
      }
      case 'setPracticePreset': {
        const [side, preset] = String(arg || '').split('|');
        if (side !== 'left' && side !== 'right') break;
        const roster = this._rosterFor(side);
        const skaters = roster.filter(p => !p.isGoalie);
        let nextOff = [];
        if (preset === 'goalieOnly') {
          nextOff = skaters.map(p => p.idx);
        } else if (preset === 'oneDef') {
          const keep = skaters.find(p => p.role === 'D') || skaters[skaters.length - 1];
          nextOff = skaters.filter(p => p !== keep).map(p => p.idx);
        } else if (preset === 'twoSkaters') {
          const drop = skaters.find(p => p.role === 'C') || skaters[0];
          nextOff = drop ? [drop.idx] : [];
        } else if (preset === 'emptyNet') {
          nextOff = roster.map(p => p.idx);
        } else {
          // 'full'
          nextOff = [];
        }
        m.practiceSetup.inactive[side] = nextOff;
        for (const d of this.devices.values()) {
          if (d.side === side && d.lockIdx != null && nextOff.includes(d.lockIdx)) d.lockIdx = null;
        }
        this._applySlots();
        if (this.match && this.match.kind === 'practice' && typeof this.api.applyPracticeActivation === 'function') {
          this.api.applyPracticeActivation(m.practiceSetup.inactive);
        }
        break;
      }
      case 'togglePracticeClock': {
        m.practiceSetup.freeClock = !m.practiceSetup.freeClock;
        if (this.match && this.match.kind === 'practice' && this.state && this.state.gameRules) {
          this.state.gameRules.freePracticeClock = Boolean(m.practiceSetup.freeClock);
          if (typeof this.api.syncPracticeHud === 'function') this.api.syncPracticeHud();
        }
        break;
      }
      case 'togglePracticePenalties': {
        m.practiceSetup.noPenalties = !m.practiceSetup.noPenalties;
        if (this.match && this.match.kind === 'practice' && this.state && this.state.gameRules) {
          this.state.gameRules.noPenalties = Boolean(m.practiceSetup.noPenalties);
        }
        break;
      }
      case 'cyclePracticeCraziness': {
        const cur = Number(m.practiceSetup.craziness) || 0;
        const next = (cur + 1) % 3;
        m.practiceSetup.craziness = next;
        if (this.match && this.match.kind === 'practice' && this.state) {
          this.state.craziness = next;
          if (this.state.gameRules) this.state.gameRules.craziness = next;
          if (next < 2) this.state.ringDudes = null;
          if (typeof this.api.syncCrazinessUi === 'function') this.api.syncCrazinessUi(next);
        }
        break;
      }
      case 'practiceGivePuck': {
        if (this.match && this.match.kind === 'practice' && typeof this.api.practiceGivePuck === 'function') {
          const humanDev = Array.from(this.devices.values()).find(d => d && d.connected !== false && d.side);
          this.api.practiceGivePuck(humanDev ? humanDev.side : 'left');
          this._resume();
        }
        break;
      }
      case 'practiceFaceoff': {
        if (this.match && this.match.kind === 'practice' && typeof this.api.practiceFaceoff === 'function') {
          this.api.practiceFaceoff();
          this._resume();
        }
        break;
      }
      case 'practiceResetScore': {
        if (this.match && this.match.kind === 'practice' && typeof this.api.practiceResetScore === 'function') {
          this.api.practiceResetScore();
          this._resume();
        }
        break;
      }
      case 'toggleDivMenu':
        m.divMenuOpen = !m.divMenuOpen;
        break;
      case 'toggleGlobalDiv': {
        const cur = normalizeEnabledDivisions(this.settings.enabledDivisions);
        const has = cur.includes(arg);
        if (!has) {
          const check = canSelectDivision(cur, arg);
          if (!check.allowed) {
            this._toast(`Uncheck ${check.blockedByLabel} first (LOTR players are shared between those two divisions)`, 'warn');
            break;
          }
          this._setEnabledDivisions([...cur, arg]);
          break;
        }
        if (cur.length <= 1) {
          const conflict = getConflictingDivision(arg);
          if (conflict) {
            this._setEnabledDivisions([conflict]);
            const cObj = LEAGUE_DIVISIONS.find(d => d.id === conflict);
            this._toast(`Switched to ${cObj ? cObj.label : conflict} (at least one division must stay active)`, 'ok');
          } else {
            this._toast('At least one division must stay checked', 'warn');
          }
          break;
        }
        this._setEnabledDivisions(cur.filter(d => d !== arg));
        break;
      }
      case 'setGlobalDivPreset': {
        const cur = normalizeEnabledDivisions(this.settings.enabledDivisions);
        const next = arg === 'all'
          ? getAllNonConflictingDivisions(cur)
          : (arg === 'lotr_colors' ? ['lotr_colors'] : [...DEFAULT_ENABLED_DIVISIONS]);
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
        if (m.ts.mode === 'practice') {
          [m.practiceSetup.inactive.left, m.practiceSetup.inactive.right] = [
            m.practiceSetup.inactive.right || [],
            m.practiceSetup.inactive.left || []
          ];
        }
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
      // ---- league / franchise / fantasy draft ----
      case 'newSeason': {
        const activeDivs = normalizeEnabledDivisions(this.settings.enabledDivisions);
        const allowedTeams = new Set(getTeamIdsForDivisions(activeDivs));
        m.seasonSetup.divisions = [...activeDivs];
        m.seasonSetup.userTeams = (m.seasonSetup.userTeams || []).filter(t => allowedTeams.has(t));
        if (!m.seasonSetup.name || /^Season \d{4}$/.test(m.seasonSetup.name)) {
          m.seasonSetup.name = `Franchise ${new Date().getFullYear()}`;
        }
        this._go('seasonSetup');
        break;
      }
      case 'toggleFantasyDraftOpt': {
        if (arg === 'draft') m.seasonSetup.fantasyDraft = true;
        else if (arg === 'default') m.seasonSetup.fantasyDraft = false;
        else m.seasonSetup.fantasyDraft = !m.seasonSetup.fantasyDraft;
        break;
      }
      case 'newPlayoffs': {
        const activeDivs = normalizeEnabledDivisions(this.settings.enabledDivisions);
        const allowedTeams = new Set(getTeamIdsForDivisions(activeDivs));
        m.playoffSetup.sourceSeasonMode = false;
        m.playoffSetup.divisions = [...activeDivs];
        m.playoffSetup.userTeams = (m.playoffSetup.userTeams || []).filter(t => allowedTeams.has(t));
        m.playoffSetup.name = m.playoffSetup.name || `Playoffs ${new Date().getFullYear()}`;
        this._syncPlayoffSeeding(m.playoffSetup);
        this._go('playoffSetup');
        break;
      }
      case 'openFranchisePlayoffSetup': {
        if (!this.save || this.save.kind !== 'season' || !League.isComplete(this.save)) break;
        const standings = League.computeStandings(this.save);
        const maxTeams = standings.length;
        const defCount = Math.max(2, Math.min(maxTeams, Number(this.settings.playoffTeams) || 8));
        m.playoffSetup.sourceSeasonMode = true;
        m.playoffSetup.name = `${this.save.franchiseName || this.save.name} • Season ${this.save.seasonNumber || 1} Playoffs`;
        m.playoffSetup.divisions = normalizeEnabledDivisions(this.save.divisions || this.settings.enabledDivisions);
        m.playoffSetup.teams = defCount;
        m.playoffSetup.seriesLength = Number(this.settings.seriesLength) || 7;
        m.playoffSetup.userTeams = [...(this.save.franchiseUserTeamIds || this.save.userTeamIds || [])];
        m.playoffSetup.seeding = standings.slice(0, defCount).map(r => r.teamId);
        this._syncPlayoffSeeding(m.playoffSetup);
        this._go('playoffSetup');
        break;
      }
      case 'toggleSetupDiv': {
        const [which, divId] = String(arg).split('|');
        const setup = which === 'season' ? m.seasonSetup : m.playoffSetup;
        const cur = normalizeEnabledDivisions(setup.divisions);
        const has = cur.includes(divId);
        if (!has) {
          const check = canSelectDivision(cur, divId);
          if (!check.allowed) {
            this._toast(`Uncheck ${check.blockedByLabel} first (LOTR players are shared between those two divisions)`, 'warn');
            break;
          }
          setup.divisions = normalizeEnabledDivisions([...cur, divId]);
        } else if (cur.length <= 1) {
          const conflict = getConflictingDivision(divId);
          if (conflict) {
            setup.divisions = [conflict];
            const cObj = LEAGUE_DIVISIONS.find(d => d.id === conflict);
            this._toast(`Switched to ${cObj ? cObj.label : conflict} (at least one division must be included)`, 'ok');
          } else {
            this._toast('At least one division must be included', 'warn');
            break;
          }
        } else {
          setup.divisions = normalizeEnabledDivisions(cur.filter(d => d !== divId));
        }
        const validTeams = new Set(getTeamIdsForDivisions(setup.divisions));
        setup.userTeams = (setup.userTeams || []).filter(k => validTeams.has(k));
        if (which === 'playoff') {
          setup.seeding = [];
          this._syncPlayoffSeeding(setup);
        }
        break;
      }
      case 'setSetupDivPreset': {
        const [which, preset] = String(arg).split('|');
        const setup = which === 'season' ? m.seasonSetup : m.playoffSetup;
        const cur = normalizeEnabledDivisions(setup.divisions);
        setup.divisions = preset === 'all'
          ? getAllNonConflictingDivisions(cur)
          : (preset === 'lotr_colors' ? ['lotr_colors'] : [...DEFAULT_ENABLED_DIVISIONS]);
        const validTeams = new Set(getTeamIdsForDivisions(setup.divisions));
        setup.userTeams = (setup.userTeams || []).filter(k => validTeams.has(k));
        if (which === 'playoff') {
          setup.seeding = [];
          this._syncPlayoffSeeding(setup);
        }
        break;
      }
      case 'toggleUserTeam': {
        const [which, key] = String(arg).split('|');
        const setup = which === 'season' ? m.seasonSetup : m.playoffSetup;
        const i = setup.userTeams.indexOf(key);
        if (i >= 0) setup.userTeams.splice(i, 1); else setup.userTeams.push(key);
        if (which === 'playoff') this._syncPlayoffSeeding(setup);
        break;
      }
      case 'setupOpt': {
        const [which, field, val] = String(arg).split('|');
        const setup = which === 'season' ? m.seasonSetup : m.playoffSetup;
        setup[field] = Number(val);
        if (which === 'playoff') this._syncPlayoffSeeding(setup);
        break;
      }
      case 'setPlayoffSeed': {
        const [idxS, newTeamId] = String(arg || '').split('|');
        const seedIdx = Number(idxS);
        const s = m.playoffSetup;
        const { pool, seeding } = this._syncPlayoffSeeding(s);
        if (!Number.isInteger(seedIdx) || seedIdx < 0 || seedIdx >= seeding.length || !pool.includes(newTeamId)) break;
        const existingIdx = seeding.indexOf(newTeamId);
        if (existingIdx === seedIdx) break;
        if (existingIdx >= 0) {
          const tmp = seeding[seedIdx];
          seeding[seedIdx] = newTeamId;
          seeding[existingIdx] = tmp;
        } else {
          const prevId = seeding[seedIdx];
          seeding[seedIdx] = newTeamId;
          if (!s.sourceSeasonMode && Array.isArray(s.userTeams) && s.userTeams.includes(prevId) && !seeding.includes(prevId)) {
            s.userTeams = s.userTeams.filter(k => k !== prevId);
          }
        }
        s.seeding = seeding;
        break;
      }
      case 'movePlayoffSeed': {
        const [idxS, deltaS] = String(arg || '').split('|');
        const seedIdx = Number(idxS);
        const delta = Number(deltaS);
        const s = m.playoffSetup;
        const { seeding } = this._syncPlayoffSeeding(s);
        const targetIdx = seedIdx + delta;
        if (!Number.isInteger(seedIdx) || !Number.isInteger(targetIdx) || seedIdx < 0 || targetIdx < 0 || seedIdx >= seeding.length || targetIdx >= seeding.length) break;
        [seeding[seedIdx], seeding[targetIdx]] = [seeding[targetIdx], seeding[seedIdx]];
        s.seeding = seeding;
        break;
      }
      case 'randomizePlayoffSeeds': {
        const s = m.playoffSetup;
        const { pool, targetCount, seeding } = this._syncPlayoffSeeding(s);
        let list = seeding.slice();
        if (arg === 'pool' && pool.length > targetCount) {
          const mustKeep = (!s.sourceSeasonMode && Array.isArray(s.userTeams))
            ? s.userTeams.filter(k => pool.includes(k)).slice(0, targetCount)
            : [];
          const rem = pool.filter(k => !mustKeep.includes(k));
          for (let i = rem.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [rem[i], rem[j]] = [rem[j], rem[i]];
          }
          list = [...mustKeep, ...rem.slice(0, targetCount - mustKeep.length)];
        }
        const before = list.join(',');
        for (let attempt = 0; attempt < 6; attempt++) {
          for (let i = list.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [list[i], list[j]] = [list[j], list[i]];
          }
          if (list.length < 2 || list.join(',') !== before) break;
        }
        s.seeding = list;
        this._toast(arg === 'pool' && pool.length > targetCount ? '🎰 Randomized bracket teams & playoff seeding!' : '🎲 Randomized playoff seeding!', 'ok');
        break;
      }
      case 'resetPlayoffSeeds': {
        const s = m.playoffSetup;
        s.seeding = [];
        this._syncPlayoffSeeding(s);
        this._toast(s.sourceSeasonMode ? '📊 Reset seeding to Regular Season Standings!' : '📊 Reset seeding by Team Rating!', 'ok');
        break;
      }
      case 'createSeason':
        if (m.seasonSetup.fantasyDraft) this._startFantasyDraft();
        else await this._createSeason();
        break;
      case 'rerollDraftOrder':
        if (this.fantasyDraft && this.fantasyDraft.picks.length === 0) {
          League.rerollFantasyDraftOrder(this.fantasyDraft);
          this._refreshDraftView();
          this._toast('🎲 Re-rolled Snake Fantasy Draft lottery order!', 'ok');
        }
        break;
      case 'draftToggleAutoCpu':
        m.draftAutoCpu = !m.draftAutoCpu;
        this._refreshDraftView();
        break;
      case 'draftFilter':
        m.draftFilter = ['all', 'skaters', 'C', 'F', 'D', 'G'].includes(arg) ? arg : 'all';
        this._refreshDraftView();
        break;
      case 'draftClearSearch':
        m.draftSearch = '';
        this._refreshDraftView();
        break;
      case 'draftBoardTab':
        m.draftBoardTab = ['picks', 'teams', 'order'].includes(arg) ? arg : 'picks';
        this._refreshDraftView();
        break;
      case 'draftInspectTeam':
        m.draftInspectTeam = arg || '';
        this._refreshDraftView();
        break;
      case 'draftStepCpu':
        this._draftStepCpu();
        break;
      case 'draftSimToUser':
        this._draftSimToUser();
        break;
      case 'draftAutoPickOne':
        this._draftAutoPickOne();
        break;
      case 'draftPick':
        this._draftMakeHumanPick(arg);
        break;
      case 'draftSimAll':
        this._draftSimAll();
        break;
      case 'finishFantasyDraft':
        await this._finishFantasyDraft();
        break;
      case 'createPlayoffs': await this._createPlayoffs(); break;
      case 'savesList': await this._refreshSaves(); this._go('saves'); break;
      case 'loadSave': await this._loadSave(arg); break;
      case 'dupSave': await this._duplicateSave(arg); break;
      case 'delSave':
        if (m.confirm === `del:${arg}`) { await this.store.remove(arg); m.confirm = null; await this._refreshSaves(); this._toast('Save deleted', 'warn'); }
        else { m.confirm = `del:${arg}`; }
        break;
      case 'exportSave': if (!from) await this._exportSave(arg); break;
      case 'exportCurrentSave': if (!from) await this._exportSave(this.save && this.save.slug); break;
      case 'importSave': if (!from) this._fileInput.click(); break;
      case 'playGame': this._prepareLeagueGame(arg, { spectateOnly: false }); break;
      case 'spectateGame': this._prepareLeagueGame(arg, { spectateOnly: true }); break;
      case 'simGame': await this._simGames([arg]); break;
      case 'simDay': await this._simDay(); break;
      case 'simRound': await this._simRound(); break;
      case 'simToUser': await this._simToUser(); break;
      case 'simAll': await this._simAll(); break;
      case 'abortSim': if (this._simAbort) this._simAbort.abort(); break;
      case 'toPlayoffs': await this._seasonToPlayoffs(); break;
      case 'nextSeason': await this._nextFranchiseSeason(); break;
      case 'saveAs': await this._duplicateSave(this.save && this.save.slug); break;
      case 'leagueHub': this._openLeagueHub(); break;
      case 'leagueTab': {
        m.leagueTab = ['overview', 'schedule', 'stats', 'rosters'].includes(arg) ? arg : 'overview';
        if (m.leagueTab === 'schedule' && m.schedScope === 'day' && this.save) {
          const curDay = League.getCurrentDay(this.save) || 1;
          if (!m.schedDay || m.schedDay < 1) m.schedDay = curDay;
        }
        this._refreshLeagueView();
        break;
      }
      case 'schedScope': {
        m.schedScope = ['upcoming', 'day', 'completed', 'all'].includes(arg) ? arg : 'upcoming';
        if (m.schedScope === 'day' && this.save) {
          const curDay = League.getCurrentDay(this.save);
          const maxD = (this.model.league && this.model.league.totalDays) || 1;
          m.schedDay = Math.max(1, Math.min(maxD, curDay != null ? curDay : (m.schedDay || maxD)));
        }
        this._refreshLeagueView();
        break;
      }
      case 'schedDayStep': {
        const maxD = Math.max(1, (this.model.league && this.model.league.totalDays) || 1);
        const base = m.schedScope === 'day'
          ? (m.schedDay || 1)
          : ((this.save && League.getCurrentDay(this.save)) || m.schedDay || 1);
        m.schedScope = 'day';
        m.schedDay = Math.max(1, Math.min(maxD, base + Number(arg || 0)));
        this._refreshLeagueView();
        break;
      }
      case 'schedDayPick': {
        const maxD = Math.max(1, (this.model.league && this.model.league.totalDays) || 1);
        m.schedScope = 'day';
        m.schedDay = Math.max(1, Math.min(maxD, Number(arg) || 1));
        this._refreshLeagueView();
        break;
      }
      case 'schedTeam': {
        m.schedTeam = arg || 'all';
        this._refreshLeagueView();
        break;
      }
      case 'statsSection': {
        m.statsSection = ['leaders', 'skaters', 'goalies'].includes(arg) ? arg : 'leaders';
        this._refreshLeagueView();
        break;
      }
      case 'statsScope': {
        m.statsScope = arg === 'career' ? 'career' : 'season';
        this._refreshLeagueView();
        break;
      }
      case 'statsSort': {
        const [grp, col] = String(arg || '').split('|');
        if (grp === 'goalie' && col) {
          m.statsGoalieSort = col;
          m.statsSection = 'goalies';
        } else if (col) {
          m.statsSkaterSort = col;
          m.statsSection = 'skaters';
        }
        this._refreshLeagueView();
        break;
      }
      case 'statsTeam': {
        m.statsTeam = arg || 'all';
        this._refreshLeagueView();
        break;
      }
      case 'rosterTeam': {
        m.rosterTeamFilter = arg || 'all';
        this._refreshLeagueView();
        break;
      }
      case 'openSetScore': {
        m.editGameId = m.editGameId === arg ? null : (arg || null);
        this.dirty = true;
        break;
      }
      case 'cancelSetScore': {
        m.editGameId = null;
        this.dirty = true;
        break;
      }
      case 'saveSetScore': {
        if (!this.save || !arg || this.mode === 'guest') break;
        const g = League.getGame(this.save, arg);
        if (!g || g.status === 'final') { m.editGameId = null; break; }
        const sa = Number(this._readInput(`phSetAway_${arg}`));
        const sh = Number(this._readInput(`phSetHome_${arg}`));
        const otEl = this.root.querySelector(`#phSetOt_${arg}`);
        const ot = Boolean(otEl && otEl.checked);
        const gwgName = (this._readInput(`phSetGwg_${arg}`) || '').trim();
        const gwgClock = (this._readInput(`phSetClock_${arg}`) || '00:30').trim();
        if (!Number.isFinite(sa) || !Number.isFinite(sh) || sa < 0 || sh < 0 || Math.round(sa) === Math.round(sh)) {
          this._toast('Enter a non-tied final score (e.g. 1 and 0).', 'warn');
          break;
        }
        try {
          League.recordCustomGameResult(this.save, arg, {
            scoreAway: Math.round(sa),
            scoreHome: Math.round(sh),
            overtime: ot,
            gwgPlayerName: gwgName || null,
            gwgClock: gwgClock || '00:30',
            gwgPeriod: ot ? 4 : 3,
            playedBy: League.isUserGame(this.save, g) ? 'human' : 'sim'
          });
          m.editGameId = null;
          await this.store.save(this.save);
          this._refreshLeagueView();
          this._toast(`Saved final score: ${this._teamShort(g.away)} ${Math.round(sa)}–${Math.round(sh)} ${this._teamShort(g.home)}`, 'ok');
        } catch (err) {
          this._toast('Could not set score: ' + (err.message || err), 'warn');
        }
        break;
      }
      case 'continue': this._continueAfterGame(); break;
      case 'rematch': if (this.match && (this.match.kind === 'exhibition' || this.match.kind === 'practice')) this._startMatch(); break;
      default:
    }
    this.dirty = true;
  }

  _setEnabledDivisions(divIds, notifyClassic = true) {
    const norm = normalizeEnabledDivisions(divIds);
    this.settings.enabledDivisions = norm;
    try { localStorage.setItem('hsim_play_settings', JSON.stringify(this.settings)); } catch (_) { /* ignore */ }
    const pool = getTeamIdsForDivisions(norm);
    this.teamList = [...pool];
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
      if (this.match.kind === 'practice') {
        const sameTeams = this.match.awayKey === m.ts.away && this.match.homeKey === m.ts.home;
        if (sameTeams) {
          const ps = m.practiceSetup || {};
          if (typeof this.api.applyPracticeActivation === 'function' && ps.inactive) {
            this.api.applyPracticeActivation(ps.inactive);
          }
          if (this.state && this.state.gameRules) {
            this.state.gameRules.freePracticeClock = Boolean(ps.freeClock);
            this.state.gameRules.noPenalties = Boolean(ps.noPenalties);
            this.state.craziness = Number(ps.craziness) || 0;
            this.state.gameRules.craziness = this.state.craziness;
            if (typeof this.api.syncPracticeHud === 'function') this.api.syncPracticeHud();
          }
          this._applySlots();
          this._resume();
          return;
        }
        // User swapped or picked a new team mid-practice -> seamlessly relaunch Practice Mode with new teams!
      } else {
        this._applySlots();
        this._resume();
        return;
      }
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
    } else if (m.ts.mode === 'practice') {
      kind = 'practice';
      const ps = m.practiceSetup || { inactive: { left: [], right: [0, 1, 2] }, freeClock: true, noPenalties: true, craziness: 0 };
      const baseRules = this._rulesFromSettings({ craziness: ps.craziness ?? 0 });
      config = {
        away: this.api.getTeamObj(m.ts.away),
        home: this.api.getTeamObj(m.ts.home),
        rules: {
          ...baseRules,
          freePracticeClock: Boolean(ps.freeClock),
          noPenalties: Boolean(ps.noPenalties)
        },
        practice: {
          enabled: true,
          inactive: {
            left: [...((ps.inactive && ps.inactive.left) || [])],
            right: [...((ps.inactive && ps.inactive.right) || [])]
          },
          freeClock: Boolean(ps.freeClock),
          noPenalties: Boolean(ps.noPenalties)
        },
        meta: { seriesBanner: 'Practice Mode' }
      };
    } else {
      config = {
        away: this.api.getTeamObj(m.ts.away),
        home: this.api.getTeamObj(m.ts.home),
        rules: this._rulesFromSettings({}),
        meta: { seriesBanner: 'Exhibition' }
      };
    }
    const anyAssignedBeforeLaunch = Array.from(this.devices.values()).some(d => d.side);
    const isSpectated = Boolean(m.ts.spectateOnly || !anyAssignedBeforeLaunch);
    this.api.setHubContinueVisible(false);
    this.match = {
      kind,
      gameId,
      awayKey: m.ts.away,
      homeKey: m.ts.home,
      saveSlug: this.save ? this.save.slug : null,
      config,
      spectated: isSpectated
    };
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
    const isPractice = Boolean(this.match && this.match.kind === 'practice');
    pregame.enabled = !online && !isPractice && this.settings.pregame;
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
    if (!this.match || this.mode === 'guest') return;
    if (this.isOnlineHost) this.net.send({ t: 'final', result: { ...result, log_text: undefined, chronological_logs: undefined } });
    const match = this.match;
    match.finished = true;
    match.result = result;
    if ((match.kind === 'season' || match.kind === 'playoffs') && this.save && match.gameId) {
      try {
        const playedBy = match.spectated ? 'spectated' : 'human';
        League.recordGameResult(this.save, match.gameId, result, playedBy);
        await this.store.save(this.save);
        this._toast('Result saved to ' + this.save.name, 'ok');
      } catch (e) {
        console.error(e);
        this._toast('Could not record result: ' + e.message, 'warn');
      }
    }
    const continueLabel = match.kind === 'practice'
      ? 'Back to Practice Setup'
      : (match.kind === 'exhibition' ? 'Back to Play Menu' : 'Continue to League Hub ▸');
    this.api.setHubContinueVisible(true, continueLabel);
    this.dirty = true;
  }

  _continueAfterGame() {
    const kind = this.match ? this.match.kind : 'exhibition';
    const wasSpectated = Boolean(this.match && this.match.spectated);
    this._endMatch(false);
    if (kind === 'season' || kind === 'playoffs') {
      this._openLeagueHub();
      // Auto-sim the rest of today's CPU games after playing a human game (unless we were spectating,
      // another human game remains today, or all user playoff teams were just eliminated!)
      const day = this.save ? League.getCurrentDay(this.save) : null;
      const poElim = Boolean(this.save && this.save.kind === 'playoffs' && League.getUserPlayoffStatus(this.save).allEliminated);
      if (day != null && !wasSpectated && !poElim) {
        const remainingToday = League.getNextDayGames(this.save);
        const userStillToday = remainingToday.some(g => League.isUserGame(this.save, g));
        if (!userStillToday) {
          const others = remainingToday.filter(g => !League.isUserGame(this.save, g));
          if (others.length) this._simGames(others.map(g => g.id));
        }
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
  // Franchise, Multi-Season Progression & Snake Fantasy Draft
  // ==========================================================================
  async _createSeason() {
    const s = this.model.seasonSetup;
    const name = (this._readInput('phSeasonName') || s.name || 'Franchise').trim();
    const divs = normalizeEnabledDivisions(s.divisions || this.settings.enabledDivisions);
    const teamIds = getTeamIdsForDivisions(divs);
    const userTeamIds = (s.userTeams || []).filter(k => teamIds.includes(k));
    const save = League.createSeasonSave({
      name,
      teamIds,
      divisions: divs,
      gamesPerTeam: s.gamesPerTeam,
      userTeamIds,
      isFranchise: true,
      seasonNumber: 1
    });
    save._restoredBucklandRohan10 = true;
    save.slug = await this.store.uniqueSlug(name);
    await this.store.save(save);
    this.save = save;
    this._toast(`Created Franchise "${name}" • Season 1 (${teamIds.length} teams)`, 'ok');
    this._openLeagueHub();
  }

  _startFantasyDraft() {
    const s = this.model.seasonSetup;
    const typedName = (this._readInput('phSeasonName') || s.name || `Franchise ${new Date().getFullYear()}`).trim();
    s.name = typedName;
    const divs = normalizeEnabledDivisions(s.divisions || this.settings.enabledDivisions);
    const teamIds = getTeamIdsForDivisions(divs);
    const userTeamIds = (s.userTeams || []).filter(k => teamIds.includes(k));
    this.fantasyDraft = League.createFantasyDraftState({
      teamIds,
      userTeamIds,
      seed: Date.now()
    });
    this.fantasyDraft.franchiseName = typedName;
    this.fantasyDraft.divisions = [...divs];
    this.fantasyDraft.gamesPerTeam = s.gamesPerTeam || this.settings.gamesPerTeam || 16;
    this.model.draftFilter = 'all';
    this.model.draftSearch = '';
    this.model.draftBoardTab = 'picks';
    this.model.draftInspectTeam = userTeamIds[0] || this.fantasyDraft.draftOrder[0] || '';
    this._refreshDraftView();
    this._go('fantasyDraft');
    this._toast(`🐍 Snake Fantasy Draft ready (${teamIds.length} teams • ${this.fantasyDraft.totalPicks} picks)`, 'ok');
  }

  _draftStepCpu() {
    const d = this.fantasyDraft;
    if (!d || d.complete) return;
    const slot = League.getDraftCurrentSlot(d);
    if (!slot) return;
    if (slot.isHuman) {
      this._toast('It is your pick! Select a player from the pool (or click Auto-Pick Best).', 'local');
      return;
    }
    League.stepCpuFantasyDraftPick(d);
    this._refreshDraftView();
  }

  _draftSimToUser() {
    const d = this.fantasyDraft;
    if (!d || d.complete) return;
    const slot = League.getDraftCurrentSlot(d);
    if (slot && slot.isHuman) {
      this._toast('🟢 You are on the clock right now!', 'local');
      return;
    }
    const picks = League.autoAdvanceFantasyDraft(d, { maxSteps: 2000 });
    this._refreshDraftView();
    if (d.complete) {
      this._toast(`🎉 Fantasy Draft complete (${picks.length} CPU picks simulated)!`, 'ok');
    } else {
      const nowSlot = League.getDraftCurrentSlot(d);
      if (nowSlot) {
        this._toast(`🟢 On the clock: ${this._draftTeamName(d, nowSlot.teamId)} (Round ${nowSlot.round}, Pick #${nowSlot.pickNumber})`, 'ok');
      }
    }
  }

  _draftAutoPickOne() {
    const d = this.fantasyDraft;
    if (!d || d.complete) return;
    const slot = League.getDraftCurrentSlot(d);
    if (!slot) return;
    const best = League.chooseCpuFantasyPick(d, slot.teamId);
    if (!best) return;
    const rec = League.makeFantasyDraftPick(d, best.poolId, slot.isHuman ? 'human' : 'cpu');
    this._toast(`🐍 R${rec.round} #${rec.pickNumber}: ${this._draftTeamShort(d, rec.teamId)} drafted ${rec.name} (${rec.naturalRole}, ${rec.overall} OVR)`, 'ok');
    if (this.model.draftAutoCpu && d.userTeamIds.length > 0 && !d.complete) {
      League.autoAdvanceFantasyDraft(d, { maxSteps: 2000 });
    }
    this._refreshDraftView();
  }

  _draftMakeHumanPick(poolId) {
    const d = this.fantasyDraft;
    if (!d || d.complete || !poolId) return;
    const slot = League.getDraftCurrentSlot(d);
    if (!slot) return;
    if (!slot.isHuman) {
      this._toast('A CPU team is on the clock — click "Sim to My Pick" or "Next CPU Pick".', 'warn');
      return;
    }
    try {
      const rec = League.makeFantasyDraftPick(d, poolId, 'human');
      this._toast(`🐍 R${rec.round} #${rec.pickNumber}: ${this._draftTeamShort(d, rec.teamId)} drafted ${rec.name} (${rec.naturalRole}, ${rec.overall} OVR)!`, 'ok');
      if (this.model.draftAutoCpu && !d.complete) {
        League.autoAdvanceFantasyDraft(d, { maxSteps: 2000 });
      }
      this._refreshDraftView();
    } catch (err) {
      this._toast(err.message || 'Could not draft that player', 'warn');
    }
  }

  _draftSimAll() {
    const d = this.fantasyDraft;
    if (!d || d.complete) return;
    let count = 0;
    while (!d.complete && count < 2000) {
      const slot = League.getDraftCurrentSlot(d);
      if (!slot) break;
      const best = League.chooseCpuFantasyPick(d, slot.teamId);
      if (!best) break;
      League.makeFantasyDraftPick(d, best.poolId, 'cpu');
      count++;
    }
    this._refreshDraftView();
    this._toast(`⚡ Simulated ${count} remaining pick${count === 1 ? '' : 's'} — Fantasy Draft complete!`, 'ok');
  }

  async _finishFantasyDraft() {
    const d = this.fantasyDraft;
    if (!d || !d.complete) {
      this._toast('Finish all 4 snake rounds before starting Season 1.', 'warn');
      return;
    }
    const s = this.model.seasonSetup;
    const name = (d.franchiseName || s.name || `Franchise ${new Date().getFullYear()}`).trim();
    const draftedTeams = League.finalizeFantasyDraftTeams(d);
    const save = League.createSeasonSave({
      name,
      teamIds: d.teamIds,
      divisions: d.divisions || s.divisions || this.settings.enabledDivisions,
      gamesPerTeam: d.gamesPerTeam || s.gamesPerTeam || 16,
      userTeamIds: d.userTeamIds,
      teams: draftedTeams,
      isFranchise: true,
      seasonNumber: 1,
      fantasyDraft: {
        completedAt: new Date().toISOString(),
        rounds: d.rounds,
        draftOrder: [...d.draftOrder],
        picks: d.picks.map(p => ({ ...p }))
      }
    });
    save._restoredBucklandRohan10 = true;
    save.slug = await this.store.uniqueSlug(name);
    await this.store.save(save);
    this.save = save;
    this.fantasyDraft = null;
    this.model.draftView = null;
    this._toast(`🎉 Fantasy Draft complete! "${name}" • Season 1 is underway.`, 'ok');
    this._openLeagueHub();
  }

  _draftTeamShort(d, tid) {
    const t = (d && d.baseTeams && d.baseTeams[tid]) || this.api.getTeamObj(tid);
    return (t && (t.short || t.name)) || String(tid || '').toUpperCase();
  }

  _draftTeamName(d, tid) {
    const t = (d && d.baseTeams && d.baseTeams[tid]) || this.api.getTeamObj(tid);
    return (t && t.name) || tid;
  }

  _refreshDraftView() {
    const d = this.fantasyDraft;
    if (!d) { this.model.draftView = null; return; }
    const m = this.model;
    const userSet = new Set(d.userTeamIds || []);
    const curSlotRaw = League.getDraftCurrentSlot(d);

    const summarizeTeamRoster = tid => {
      const picked = d.rosters[tid] || [];
      const skaters = picked.filter(x => !x.isGoalie);
      const goalies = picked.filter(x => x.isGoalie);
      let playersView;
      if (skaters.length === 3 && goalies.length === 1) {
        const assigned = League.assignDraftedTeamLineup(picked);
        playersView = assigned.players.map(sp => ({
          name: sp.name,
          role: sp.role,
          naturalRole: sp.draftPick?.naturalRole || sp.role,
          num: sp.num,
          overall: sp.overall || sp.rating || 80,
          round: sp.draftPick?.round || null,
          pickNumber: sp.draftPick?.pickNumber || null
        }));
      } else {
        playersView = picked.map(e => ({
          name: e.name,
          role: e.naturalRole,
          naturalRole: e.naturalRole,
          num: e.num,
          overall: e.overall,
          round: e.draftRound || null,
          pickNumber: e.draftPickNumber || null
        }));
      }
      const avgOvr = picked.length
        ? Math.round((picked.reduce((sum, x) => sum + (Number(x.overall) || 80), 0) / picked.length) * 10) / 10
        : 0;
      return {
        teamId: tid,
        short: this._draftTeamShort(d, tid),
        name: this._draftTeamName(d, tid),
        isHuman: userSet.has(tid),
        lotterySlot: d.draftOrder.indexOf(tid) + 1,
        count: picked.length,
        skatersCount: skaters.length,
        goalieCount: goalies.length,
        needsGoalieOnly: skaters.length >= 3 && goalies.length === 0,
        needsSkatersOnly: goalies.length >= 1 && skaters.length < 3,
        avgOvr,
        players: playersView
      };
    };

    let currentSlot = null;
    if (curSlotRaw) {
      const tr = summarizeTeamRoster(curSlotRaw.teamId);
      currentSlot = {
        ...curSlotRaw,
        teamShort: tr.short,
        teamName: tr.name,
        rosterCount: tr.count,
        skatersCount: tr.skatersCount,
        goalieCount: tr.goalieCount,
        needsGoalieOnly: tr.needsGoalieOnly,
        needsSkatersOnly: tr.needsSkatersOnly
      };
    }

    let nextHumanSlot = null;
    if (!d.complete) {
      for (let idx = d.currentPickIndex; idx < d.pickSlots.length; idx++) {
        const sl = d.pickSlots[idx];
        if (sl.isHuman) {
          nextHumanSlot = {
            ...sl,
            picksAway: idx - d.currentPickIndex,
            teamShort: this._draftTeamShort(d, sl.teamId),
            teamName: this._draftTeamName(d, sl.teamId)
          };
          break;
        }
      }
    }

    // Snake ticker strip around current pick
    const stripStart = Math.max(0, d.currentPickIndex - 3);
    const stripEnd = Math.min(d.totalPicks, stripStart + 12);
    const pickByIndex = new Map(d.picks.map(p => [p.pickIndex, p]));
    const snakeStrip = d.pickSlots.slice(stripStart, stripEnd).map(sl => {
      const done = pickByIndex.get(sl.pickIndex);
      return {
        pickNumber: sl.pickNumber,
        round: sl.round,
        slotInRound: sl.slotInRound,
        direction: sl.direction,
        teamId: sl.teamId,
        teamShort: this._draftTeamShort(d, sl.teamId),
        isHuman: sl.isHuman,
        isCurrent: !d.complete && sl.pickIndex === d.currentPickIndex,
        isDone: Boolean(done),
        pickedName: done ? done.name : '',
        pickedRole: done ? done.naturalRole : '',
        pickedOvr: done ? done.overall : null
      };
    });

    // Available eligible pool for current team (or remaining undrafted)
    const activeTeamForPool = currentSlot ? currentSlot.teamId : null;
    const allEligible = activeTeamForPool
      ? League.getDraftEligiblePool(d, activeTeamForPool, { filter: 'all', search: '' })
      : d.pool.filter(p => !d.draftedIds.has(p.poolId));
    const eligibleCounts = {
      all: allEligible.length,
      skaters: allEligible.filter(p => !p.isGoalie).length,
      C: allEligible.filter(p => p.naturalRole === 'C').length,
      F: allEligible.filter(p => p.naturalRole === 'F').length,
      D: allEligible.filter(p => p.naturalRole === 'D').length,
      G: allEligible.filter(p => p.isGoalie).length
    };
    const filteredPool = activeTeamForPool
      ? League.getDraftEligiblePool(d, activeTeamForPool, { filter: m.draftFilter || 'all', search: m.draftSearch || '' })
      : [];
    const poolRows = filteredPool.slice(0, 160).map(p => ({
      poolId: p.poolId,
      player_id: p.player_id,
      name: p.name,
      naturalRole: p.naturalRole,
      isGoalie: p.isGoalie,
      overall: p.overall,
      num: p.num,
      origTeamId: p.origTeamId,
      origTeamShort: p.origTeamShort,
      origTeamName: p.origTeamName,
      race: (p.spec && p.spec.race) || '',
      style: (p.spec && p.spec.style) || ''
    }));

    // Auto-select inspect team sensibly
    let inspectId = m.draftInspectTeam;
    if (!inspectId || !d.baseTeams[inspectId]) {
      inspectId = (currentSlot && currentSlot.isHuman ? currentSlot.teamId : null) ||
        d.userTeamIds[0] ||
        (currentSlot && currentSlot.teamId) ||
        d.draftOrder[0];
    } else if (currentSlot && currentSlot.isHuman && d.userTeamIds.length > 1 && userSet.has(inspectId)) {
      // Follow active human team automatically in multi-human drafts
      inspectId = currentSlot.teamId;
    }
    m.draftInspectTeam = inspectId;

    const teamsSummary = d.draftOrder.map(tid => summarizeTeamRoster(tid));
    const inspectTeam = teamsSummary.find(t => t.teamId === inspectId) || teamsSummary[0] || null;

    this.model.draftView = {
      franchiseName: d.franchiseName || 'New Franchise',
      rounds: d.rounds,
      totalTeams: d.teamIds.length,
      totalPicks: d.totalPicks,
      picksMade: d.picks.length,
      complete: d.complete,
      canReroll: d.picks.length === 0,
      hasHumanTeams: d.userTeamIds.length > 0,
      userTeamIds: [...d.userTeamIds],
      currentSlot,
      nextHumanSlot,
      snakeStrip,
      eligibleCounts,
      poolTotalMatched: filteredPool.length,
      poolRows,
      inspectTeam,
      teamsSummary,
      recentPicks: d.picks.slice(-30).reverse().map(p => ({
        pickNumber: p.pickNumber,
        round: p.round,
        slotInRound: p.slotInRound,
        teamId: p.teamId,
        teamShort: this._draftTeamShort(d, p.teamId),
        teamName: this._draftTeamName(d, p.teamId),
        isHuman: userSet.has(p.teamId),
        name: p.name,
        naturalRole: p.naturalRole,
        overall: p.overall,
        origTeamId: p.origTeamId,
        origTeamShort: p.origTeamShort,
        pickedBy: p.pickedBy
      }))
    };
    this.dirty = true;
  }

  _teamAvgOvr(key, sourceSeasonMode = false) {
    if (sourceSeasonMode && this.save && this.save.teams && this.save.teams[key]) {
      const norm = normalizeTeamSpec(this.save.teams[key], key);
      const ps = norm.players || [];
      return ps.reduce((a, p) => a + (p.overall || 80), 0) / Math.max(1, ps.length);
    }
    const t = this.api.getTeamObj(key);
    const ps = (t && t.players) || [];
    return ps.reduce((a, p) => a + (p.overall || 80), 0) / Math.max(1, ps.length);
  }

  _syncPlayoffSeeding(setup = this.model.playoffSetup) {
    const s = setup || this.model.playoffSetup;
    const fromSeason = Boolean(s.sourceSeasonMode && this.save && this.save.kind === 'season');
    let divs;
    let pool;
    let ranked;
    if (fromSeason) {
      divs = normalizeEnabledDivisions(this.save.divisions || s.divisions || this.settings.enabledDivisions);
      const standings = League.computeStandings(this.save);
      ranked = standings.map(r => r.teamId);
      pool = [...ranked];
    } else {
      divs = normalizeEnabledDivisions(s.divisions || this.settings.enabledDivisions);
      pool = getTeamIdsForDivisions(divs);
      ranked = pool.slice().sort((a, b) => this._teamAvgOvr(b, false) - this._teamAvgOvr(a, false));
    }

    const targetCount = Math.max(2, Math.min(pool.length, Number(s.teams) || 8));
    const userSet = new Set(
      fromSeason
        ? []
        : (s.userTeams || []).filter(k => pool.includes(k)).slice(0, targetCount)
    );

    const seeding = [];
    const seen = new Set();
    if (Array.isArray(s.seeding)) {
      for (const k of s.seeding) {
        if (pool.includes(k) && !seen.has(k)) {
          seen.add(k);
          seeding.push(k);
        }
      }
    }

    if (seeding.length === 0) {
      const qual = [...userSet];
      for (const k of ranked) {
        if (qual.length >= targetCount) break;
        if (!qual.includes(k)) qual.push(k);
      }
      if (!fromSeason) {
        qual.sort((a, b) => this._teamAvgOvr(b, false) - this._teamAvgOvr(a, false));
      }
      s.seeding = qual.slice(0, targetCount);
      return { divs, pool, ranked, targetCount, seeding: s.seeding };
    }

    // Ensure any newly checked human teams in standalone Playoffs qualify into the bracket
    for (const uk of userSet) {
      if (!seeding.includes(uk)) {
        if (seeding.length < targetCount) {
          seeding.push(uk);
        } else {
          let replaceIdx = -1;
          for (let i = seeding.length - 1; i >= 0; i--) {
            if (!userSet.has(seeding[i])) {
              replaceIdx = i;
              break;
            }
          }
          if (replaceIdx >= 0) seeding[replaceIdx] = uk;
        }
      }
    }

    // Trim if bracket size decreased (preserving human teams first)
    while (seeding.length > targetCount) {
      let dropIdx = -1;
      for (let i = seeding.length - 1; i >= 0; i--) {
        if (!userSet.has(seeding[i])) {
          dropIdx = i;
          break;
        }
      }
      seeding.splice(dropIdx >= 0 ? dropIdx : seeding.length - 1, 1);
    }

    // Fill if bracket size increased
    for (const k of ranked) {
      if (seeding.length >= targetCount) break;
      if (!seeding.includes(k)) seeding.push(k);
    }

    s.seeding = seeding;
    return { divs, pool, ranked, targetCount, seeding };
  }

  async _createPlayoffs() {
    const s = this.model.playoffSetup;
    const { divs, seeding } = this._syncPlayoffSeeding(s);
    if (s.sourceSeasonMode && this.save && this.save.kind === 'season' && League.isComplete(this.save)) {
      const sNum = Math.max(1, Math.floor(Number(this.save.seasonNumber) || 1));
      League.advanceFranchiseToPlayoffs(this.save, {
        teamsCount: seeding.length,
        seededTeamIds: seeding,
        seriesLength: s.seriesLength || this.settings.seriesLength || 7
      });
      s.sourceSeasonMode = false;
      await this.store.save(this.save);
      this.model.leagueTab = 'overview';
      this.model.schedScope = 'upcoming';
      this._toast(`🏆 Season ${sNum} Playoffs bracket set (${seeding.length} teams)!`, 'ok');
      this._openLeagueHub();
      return;
    }

    const name = (this._readInput('phPlayoffName') || s.name || 'Playoffs').trim();
    const save = League.createPlayoffSave({
      name,
      teamIds: seeding,
      divisions: divs,
      seriesLength: s.seriesLength,
      userTeamIds: (s.userTeams || []).filter(k => seeding.includes(k))
    });
    save._restoredBucklandRohan10 = true;
    save.slug = await this.store.uniqueSlug(name);
    await this.store.save(save);
    this.save = save;
    this._toast(`Created ${name} (${seeding.length} seeded teams)`, 'ok');
    this._openLeagueHub();
  }

  async _seasonToPlayoffs() {
    if (!this.save || this.save.kind !== 'season') return;
    const sNum = Math.max(1, Math.floor(Number(this.save.seasonNumber) || 1));
    League.advanceFranchiseToPlayoffs(this.save, {
      teamsCount: Math.min(this.settings.playoffTeams || 8, Object.keys(this.save.teams).length),
      seriesLength: this.settings.seriesLength || 7
    });
    await this.store.save(this.save);
    this.model.leagueTab = 'overview';
    this.model.schedScope = 'upcoming';
    this._toast(`🏆 Season ${sNum} Playoffs bracket set!`, 'ok');
    this._openLeagueHub();
  }

  async _nextFranchiseSeason() {
    if (!this.save || this.save.kind !== 'playoffs' || !League.isComplete(this.save)) return;
    let recoveredTeams = null;
    if ((!this.save.franchiseTeams || Object.keys(this.save.franchiseTeams).length < 2) && this.save.sourceSeasonSlug) {
      try {
        const src = await this.store.load(this.save.sourceSeasonSlug);
        if (src && src.teams) {
          recoveredTeams = src.teams;
          if ((!Array.isArray(this.save.franchiseUserTeamIds) || !this.save.franchiseUserTeamIds.length) && Array.isArray(src.userTeamIds)) {
            this.save.franchiseUserTeamIds = [...src.userTeamIds];
          }
          if (!this.save.gamesPerTeam && src.gamesPerTeam) {
            this.save.gamesPerTeam = src.gamesPerTeam;
          }
        }
      } catch (_) { /* ignore missing source season */ }
    }
    League.advanceFranchiseToNextSeason(this.save, {
      gamesPerTeam: this.save.gamesPerTeam || this.settings.gamesPerTeam || 16,
      recoveredTeams
    });
    await this.store.save(this.save);
    this.model.leagueTab = 'overview';
    this.model.schedScope = 'upcoming';
    this.model.schedDay = 1;
    this._toast(`🏒 Welcome to Season ${this.save.seasonNumber}! All Franchise rosters & history carried forward.`, 'ok');
    this._openLeagueHub();
  }

  async _refreshSaves() {
    try { this.model.saves = await this.store.list(); } catch (_) { this.model.saves = []; }
    this.dirty = true;
  }

  async _maybeRestoreRequestedGames(save) {
    if (!save || save._restoredBucklandRohan10 || !Array.isArray(save.schedule)) return false;
    if ((Number(save.seasonNumber) || 1) > 1 || save.fantasyDraft) return false;
    const userTeams = Array.isArray(save.userTeamIds) ? save.userTeamIds : [];
    if (!userTeams.includes('buckland')) return false;
    const isBukVsRoh = g =>
      g &&
      g.status === 'scheduled' &&
      ((g.away === 'buckland' && g.home === 'rohan') || (g.away === 'rohan' && g.home === 'buckland'));

    const nextUser = League.getNextUserGame(save);
    const nextBuckland = save.schedule.find(g => g && g.status === 'scheduled' && (g.away === 'buckland' || g.home === 'buckland'));
    const target = isBukVsRoh(nextUser)
      ? nextUser
      : (isBukVsRoh(nextBuckland) ? nextBuckland : null);
    if (!target) return false;

    const bucklandAway = target.away === 'buckland';
    League.recordCustomGameResult(save, target.id, {
      scoreAway: bucklandAway ? 1 : 0,
      scoreHome: bucklandAway ? 0 : 1,
      overtime: false,
      gwgPlayerId: 'haldir',
      gwgPlayerName: 'Haldir',
      gwgClock: '00:30',
      gwgPeriod: 3,
      sogAway: bucklandAway ? 18 : 16,
      sogHome: bucklandAway ? 16 : 18,
      playedBy: 'human'
    });
    save._restoredBucklandRohan10 = true;
    await this.store.save(save);
    this._toast('Restored Buckland Bounders 1–0 Rohan Riders (Haldir GWG, 0:30 3rd • Fili SO)!', 'ok');
    return true;
  }

  async _loadSave(slug) {
    const s = await this.store.load(slug);
    if (!s) { this._toast('Save not found', 'warn'); return; }
    try { await this._maybeRestoreRequestedGames(s); } catch (err) { console.warn(err); }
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

  async _exportSave(slug) {
    if (this.mode === 'guest') return;
    const targetSlug = slug || (this.save && this.save.slug);
    let target = (this.save && (!targetSlug || this.save.slug === targetSlug))
      ? this.save
      : null;
    if (!target && targetSlug) {
      target = await this.store.load(targetSlug);
    }
    if (!target) {
      this._toast('Save not found to export', 'warn');
      return;
    }

    const siblingSaves = [];
    if (target.kind === 'playoffs') {
      try {
        const list = await this.store.list();
        for (const entry of list) {
          if (!entry || !entry.slug || entry.slug === target.slug) continue;
          if (entry.kind === 'season' || !entry.kind) {
            const loaded = await this.store.load(entry.slug);
            if (loaded && loaded.kind === 'season') siblingSaves.push(loaded);
          }
        }
      } catch (_) { /* best effort */ }
    }

    const exportPayload = League.prepareSaveForExport(target, siblingSaves);
    if (target.kind === 'playoffs' && !target.regularSeasonArchive && exportPayload.regularSeasonArchive) {
      target.regularSeasonArchive = exportPayload.regularSeasonArchive;
      try { await this.store.save(target); } catch (_) { /* best effort */ }
      if (this.save && this.save.slug === target.slug) {
        this.save.regularSeasonArchive = exportPayload.regularSeasonArchive;
        this._refreshLeagueView();
      }
    }

    this.store.exportToFile(exportPayload);
    const hasRegArchive = Boolean(
      target.kind === 'playoffs' &&
      exportPayload.regularSeasonArchive &&
      Array.isArray(exportPayload.regularSeasonArchive.standings) &&
      exportPayload.regularSeasonArchive.standings.length > 0
    );
    this._toast(
      hasRegArchive
        ? `⬇ Exported ${target.name} (with Season ${target.seasonNumber || 1} pre-playoff stats & standings)`
        : `⬇ Exported ${target.name}`,
      'ok'
    );
  }

  _openLeagueHub() {
    if (!this.save) { this.model.screen = 'home'; return; }
    this._refreshLeagueView();
    this.model.screen = 'league';
    this.model.focus = 0;
    this.dirty = true;
  }

  _teamShort(id) {
    const t = (this.save && ((this.save.teams && this.save.teams[id]) || (this.save.franchiseTeams && this.save.franchiseTeams[id]))) || this.api.getTeamObj(id);
    return (t && (t.short || t.name)) || id;
  }
  _teamName(id) {
    const t = (this.save && ((this.save.teams && this.save.teams[id]) || (this.save.franchiseTeams && this.save.franchiseTeams[id]))) || this.api.getTeamObj(id);
    return (t && t.name) || id;
  }

  _refreshLeagueView() {
    const s = this.save;
    if (!s) { this.model.league = null; return; }
    const m = this.model;
    const day = League.getCurrentDay(s);
    const totalDays = s.schedule.reduce((mx, g) => Math.max(mx, g.day || 0), 0);
    const userSet = new Set(s.userTeamIds || []);
    const allFranchiseUserSet = new Set(
      (Array.isArray(s.franchiseUserTeamIds) && s.franchiseUserTeamIds.length)
        ? s.franchiseUserTeamIds
        : (s.userTeamIds || [])
    );
    const fullTeamsMap = (s.franchiseTeams && Object.keys(s.franchiseTeams).length)
      ? s.franchiseTeams
      : (s.teams || {});

    // Reset team filters if they belong to a different save's teams
    if (m.schedTeam && m.schedTeam !== 'all' && m.schedTeam !== 'user' && !(s.teams && s.teams[m.schedTeam])) {
      m.schedTeam = 'all';
    }
    if (m.statsTeam && m.statsTeam !== 'all' && m.statsTeam !== 'user' && !fullTeamsMap[m.statsTeam]) {
      m.statsTeam = 'all';
    }
    if (m.rosterTeamFilter && m.rosterTeamFilter !== 'all' && m.rosterTeamFilter !== 'user' && !fullTeamsMap[m.rosterTeamFilter]) {
      m.rosterTeamFilter = 'all';
    }
    if (totalDays > 0) {
      if (!m.schedDay || m.schedDay < 1 || m.schedDay > totalDays) {
        m.schedDay = day != null ? day : totalDays;
      }
    }

    const seriesNoteFor = g => {
      if (s.kind !== 'playoffs' || !g.seriesId || !s.playoffs) return '';
      const se = League.getSeries(s, g.seriesId);
      const rName = s.playoffs.rounds[g.round]?.name || `Round ${(g.round || 0) + 1}`;
      if (!se || s.playoffs.seriesLength === 1) return `${rName}`;
      const hw = se.wins?.[se.highSeed] || 0;
      const lw = se.wins?.[se.lowSeed] || 0;
      let statusStr = `Tied ${hw}–${lw}`;
      if (se.winner) {
        statusStr = `${this._teamShort(se.winner)} won ${Math.max(hw, lw)}–${Math.min(hw, lw)}`;
      } else if (hw !== lw) {
        const leadId = hw > lw ? se.highSeed : se.lowSeed;
        statusStr = `${this._teamShort(leadId)} leads ${Math.max(hw, lw)}–${Math.min(hw, lw)}`;
      }
      return `${rName} • G${g.seriesGame} (${statusStr})`;
    };

    const gameView = g => {
      const star1 = g.result && Array.isArray(g.result.threeStars) && g.result.threeStars[0]
        ? `★ ${g.result.threeStars[0].name} (${g.result.threeStars[0].statLine || ''})`
        : '';
      return {
        id: g.id,
        day: g.day,
        away: g.away,
        home: g.home,
        awayName: this._teamName(g.away),
        homeName: this._teamName(g.home),
        awayShort: this._teamShort(g.away),
        homeShort: this._teamShort(g.home),
        status: g.status,
        isUser: League.isUserGame(s, g),
        round: g.round ?? null,
        seriesId: g.seriesId || null,
        seriesGame: g.seriesGame || null,
        seriesNote: seriesNoteFor(g),
        score: g.result ? `${g.result.score_away}–${g.result.score_home}${g.result.overtime ? ' OT' : ''}` : '',
        sog: g.result ? `${g.result.sog_away}–${g.result.sog_home} SOG` : '',
        winnerTeamId: g.result ? g.result.winnerTeamId : null,
        playedBy: g.result ? g.result.playedBy : null,
        firstStar: star1
      };
    };

    const finals = s.schedule.filter(g => g.status === 'final');
    const nextUser = League.getNextUserGame(s);
    const statsScope = m.statsScope === 'career' ? 'career' : 'season';
    const hasCareerHistory = Boolean(
      (Array.isArray(s.franchiseHistory) && s.franchiseHistory.length > 0) ||
      Object.keys(s.careerRegularStats || {}).length > 0 ||
      Object.keys(s.careerPlayoffStats || {}).length > 0
    );

    const mapLeader = (r, stat) => ({
      playerId: r.player_id,
      name: r.name,
      num: r.num,
      role: r.role,
      teamId: r.teamId,
      team: r.teamShort || this._teamShort(r.teamId),
      teamName: r.teamName || this._teamName(r.teamId),
      gp: ['svpct', 'gaa', 'w', 'so', 'sv', 'sa', 'ga'].includes(stat) ? (r.gpG || r.gp || 0) : (r.gp || 0),
      isUserTeam: Boolean(r.isUserTeam),
      value: r.displayValue != null
        ? r.displayValue
        : (typeof r.value === 'number'
            ? (stat === 'svpct' ? League.formatPct3(r.value) : (stat === 'gaa' ? r.value.toFixed(2) : String(r.value)))
            : String(r.value ?? '0'))
    });
    const lead = (stat, n = 5, opts = {}) => League.getLeaders(s, stat, n, opts).map(r => mapLeader(r, stat));
    const statsTeam = m.statsTeam || 'all';
    const leadFiltered = (stat, n = 8, extra = {}) => lead(stat, n, { ...extra, teamFilter: statsTeam, scope: statsScope });

    // Schedule filtering & grouping by day
    const schedScope = m.schedScope || 'upcoming';
    const schedTeam = m.schedTeam || 'all';
    const schedDay = m.schedDay || day || 1;
    const schedFiltered = s.schedule.filter(g => {
      if (schedTeam === 'user' && !League.isUserGame(s, g)) return false;
      if (schedTeam !== 'all' && schedTeam !== 'user' && g.away !== schedTeam && g.home !== schedTeam) return false;
      if (schedScope === 'upcoming') return g.status !== 'final';
      if (schedScope === 'completed') return g.status === 'final';
      if (schedScope === 'day') return g.day === schedDay;
      return true;
    });
    const dayMap = new Map();
    for (const g of schedFiltered) {
      if (!dayMap.has(g.day)) dayMap.set(g.day, []);
      dayMap.get(g.day).push(gameView(g));
    }
    const sortedDays = Array.from(dayMap.keys()).sort((a, b) =>
      schedScope === 'completed' ? b - a : a - b
    );
    const scheduleGroups = sortedDays.map(d => ({
      day: d,
      isCurrentDay: d === day,
      games: dayMap.get(d)
    }));

    const teamOrder = (s.teamOrder || Object.keys(s.teams || {})).slice();
    const teamOptions = teamOrder
      .map(id => ({
        id,
        short: this._teamShort(id),
        name: this._teamName(id),
        isUser: userSet.has(id)
      }))
      .sort((a, b) => (Number(b.isUser) - Number(a.isUser)) || a.name.localeCompare(b.name));

    const allTeamOrder = (Array.isArray(s.franchiseTeamOrder) && s.franchiseTeamOrder.length)
      ? s.franchiseTeamOrder.slice()
      : Object.keys(fullTeamsMap);
    const allTeamOptions = allTeamOrder
      .map(id => ({
        id,
        short: this._teamShort(id),
        name: this._teamName(id),
        isUser: allFranchiseUserSet.has(id)
      }))
      .sort((a, b) => (Number(b.isUser) - Number(a.isUser)) || a.name.localeCompare(b.name));

    // Build Franchise Rosters list
    const rosterFilter = m.rosterTeamFilter || 'all';
    const franchiseRosters = allTeamOptions
      .filter(t => {
        if (rosterFilter === 'user') return t.isUser;
        if (rosterFilter !== 'all') return t.id === rosterFilter;
        return true;
      })
      .map(t => {
        const norm = this._resolveLeagueTeamObj(t.id);
        const plist = (norm.players || []).map(p => ({
          name: p.name,
          num: p.num,
          role: p.role,
          overall: Number.isFinite(p.overall) ? p.overall : (Number.isFinite(p.rating) ? p.rating : 80),
          draftPick: p.draftPick || null
        }));
        const avgOvr = plist.length
          ? Math.round((plist.reduce((sum, p) => sum + p.overall, 0) / plist.length) * 10) / 10
          : 80;
        return {
          teamId: t.id,
          name: t.name,
          short: t.short,
          isUser: t.isUser,
          inActiveBracket: Boolean(s.teams && s.teams[t.id]),
          avgOvr,
          players: plist
        };
      });

    const poStatusRaw = League.getUserPlayoffStatus(s);
    const activeRoundIdx = League.getActivePlayoffRoundIndex(s);
    const activeRoundName = (activeRoundIdx != null && s.playoffs && s.playoffs.rounds[activeRoundIdx])
      ? s.playoffs.rounds[activeRoundIdx].name
      : null;
    const playoffStatus = {
      ...poStatusRaw,
      activeRoundIdx,
      activeRoundName,
      eliminatedTeams: [
        ...poStatusRaw.eliminatedTeamIds.map(id => ({ id, name: this._teamName(id), short: this._teamShort(id), missed: false })),
        ...poStatusRaw.missedTeamIds.map(id => ({ id, name: this._teamName(id), short: this._teamShort(id), missed: true }))
      ]
    };

    const standings = s.kind === 'season'
      ? League.computeStandings(s).map(r => ({ ...r, isUser: userSet.has(r.teamId) }))
      : null;
    const regArchive = s.kind === 'playoffs' ? League.resolveRegularSeasonArchive(s, []) : null;
    const regStandings = (regArchive && Array.isArray(regArchive.standings) && regArchive.standings.length)
      ? regArchive.standings.map(r => ({
          ...r,
          isUser: allFranchiseUserSet.has(r.teamId),
          qualified: Boolean(s.teams && s.teams[r.teamId])
        }))
      : null;
    const recordByTeam = {};
    if (standings) {
      for (const r of standings) recordByTeam[r.teamId] = `${r.w}-${r.l}-${r.otl} (${r.ptsPctStr})`;
    }

    const includeZeroInStats = statsScope === 'career'
      ? (!hasCareerHistory && finals.length === 0)
      : (finals.length === 0);

    const view = {
      kind: s.kind,
      isFranchise: Boolean(s.isFranchise),
      seasonNumber: Math.max(1, Math.floor(Number(s.seasonNumber) || 1)),
      hasFantasyDraft: Boolean(s.fantasyDraft),
      statsScope,
      hasCareerHistory,
      name: s.name,
      slug: s.slug,
      summary: League.summarizeSave(s),
      day,
      totalDays,
      totalGames: s.schedule.length,
      finalsCount: finals.length,
      userTeamIds: s.userTeamIds || [],
      allUserTeamIds: Array.from(allFranchiseUserSet),
      teamOptions,
      allTeamOptions,
      franchiseRosters,
      franchiseHistory: (s.franchiseHistory || []).slice().reverse(),
      currentRegSummary: s.currentRegSummary || null,
      regStandings,
      regStandingsSource: regArchive ? regArchive.archiveSource : null,
      recordByTeam,
      playoffStatus,
      dayGames: day != null ? League.getNextDayGames(s).map(gameView) : [],
      recent: finals.slice(-8).reverse().map(gameView),
      nextUserGame: nextUser ? gameView(nextUser) : null,
      complete: League.isComplete(s),
      scheduleGroups,
      scheduleMatchCount: schedFiltered.length,
      leaders: {
        pts: lead('pts', 5),
        g: lead('g', 5),
        a: lead('a', 5),
        svpct: lead('svpct', 5, { minGP: 1 })
      },
      fullLeaders: {
        pts: leadFiltered('pts', 8),
        g: leadFiltered('g', 8),
        a: leadFiltered('a', 8),
        sog: leadFiltered('sog', 8),
        hits: leadFiltered('hits', 8),
        takeaways: leadFiltered('takeaways', 8),
        svpct: leadFiltered('svpct', 8, { minGP: 1 }),
        gaa: leadFiltered('gaa', 8, { minGP: 1 }),
        w: leadFiltered('w', 8, { minGP: 1 }),
        so: leadFiltered('so', 8, { minGP: 1 }),
        sv: leadFiltered('sv', 8, { minGP: 1 })
      },
      skaterStats: League.getSkaterStats(s, {
        sortBy: m.statsSkaterSort || 'pts',
        teamFilter: statsTeam,
        includeZeroGP: includeZeroInStats,
        scope: statsScope
      }).slice(0, 220),
      goalieStats: League.getGoalieStats(s, {
        sortBy: m.statsGoalieSort || 'svpct',
        teamFilter: statsTeam,
        includeZeroGP: includeZeroInStats,
        scope: statsScope
      }),
      standings,
      bracket: s.kind === 'playoffs' && s.playoffs ? s.playoffs.rounds.map(r => ({
        name: r.name,
        series: r.series.map(se => {
          let nextGameId = null;
          let nextGameNum = null;
          if (se.status === 'active' && Array.isArray(se.gameIds)) {
            for (const gid of se.gameIds) {
              const sg = League.getGame(s, gid);
              if (sg && sg.status === 'scheduled') {
                nextGameId = sg.id;
                nextGameNum = sg.seriesGame;
                break;
              }
            }
          }
          const isUserSeries = Boolean((se.highSeed && userSet.has(se.highSeed)) || (se.lowSeed && userSet.has(se.lowSeed)));
          return {
            id: se.id,
            status: se.status,
            winner: se.winner,
            isUserSeries,
            nextGameId,
            nextGameNum,
            high: se.highSeed,
            low: se.lowSeed,
            highName: se.highSeed ? this._teamShort(se.highSeed) : 'TBD',
            lowName: se.lowSeed ? this._teamShort(se.lowSeed) : (se.status === 'bye' ? 'BYE' : 'TBD'),
            highSeedNum: se.highSeedNum,
            lowSeedNum: se.lowSeedNum,
            hw: se.wins ? (se.wins[se.highSeed] || 0) : 0,
            lw: se.wins ? (se.wins[se.lowSeed] || 0) : 0
          };
        })
      })) : null,
      champion: s.playoffs && s.playoffs.champion ? this._teamName(s.playoffs.champion) : null,
      championId: s.playoffs && s.playoffs.champion ? s.playoffs.champion : null
    };
    this.model.league = view;
    this.dirty = true;
  }

  _prepareLeagueGame(gameId, { spectateOnly = false } = {}) {
    const g = this.save && League.getGame(this.save, gameId);
    if (!g || g.status === 'final') return;
    const banner = League.buildMatchupInput(this.save, g).meta.seriesBanner;
    const userIds = (this.save && Array.isArray(this.save.userTeamIds)) ? this.save.userTeamIds : [];
    const allowedSides = [];
    if (!spectateOnly) {
      if (userIds.includes(g.away)) allowedSides.push('left');
      if (userIds.includes(g.home)) allowedSides.push('right');
    }
    const isSpectateMatchup = Boolean(spectateOnly || allowedSides.length === 0);
    this.model.ts = {
      mode: 'league',
      away: g.away,
      home: g.home,
      locked: true,
      spectateOnly: isSpectateMatchup,
      allowedSides,
      gameId: g.id,
      title: `${this.save.name} • ${banner}${isSpectateMatchup ? ' (Spectating)' : ''}`
    };
    // Assign controllers strictly to human-selected team(s) (or Spectate if watching a CPU-vs-CPU / spectated game)
    const defaultSide = allowedSides.length === 1 ? allowedSides[0] : null;
    for (const d of this.devices.values()) {
      if (isSpectateMatchup) {
        d.side = null;
      } else if (d.side && !allowedSides.includes(d.side)) {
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

  async _simRound() {
    if (!this.save || this.save.kind !== 'playoffs') {
      await this._simDay();
      return;
    }
    const targetRound = League.getActivePlayoffRoundIndex(this.save);
    if (targetRound == null) return;
    this._lastSimAborted = false;
    for (let guard = 0; guard < 120; guard++) {
      if (League.isComplete(this.save) || this._lastSimAborted) break;
      const roundGames = this.save.schedule.filter(
        g => g.status === 'scheduled' && g.round === targetRound
      );
      if (!roundGames.length) break;
      await this._simGames(roundGames.map(g => g.id));
      if (roundGames.some(g => g.status !== 'final') || this._lastSimAborted) break;
    }
  }

  async _simToUser() {
    if (!this.save) return;
    if (!League.getNextUserGame(this.save)) {
      this._toast('No upcoming games for your team — use Sim day / Sim round or Spectate!', 'local');
      return;
    }
    this._lastSimAborted = false;
    for (let guard = 0; guard < 400; guard++) {
      if (League.isComplete(this.save) || this._lastSimAborted || (this.model.busy === null && this._stopLoop)) break;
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
    this._lastSimAborted = false;
    for (let guard = 0; guard < 600; guard++) {
      if (League.isComplete(this.save) || this._lastSimAborted) break;
      const games = League.getNextDayGames(this.save);
      if (!games.length) break;
      await this._simGames(games.map(g => g.id));
      if (games.some(g => g.status !== 'final') || this._lastSimAborted) break;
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
    if (this._lastViewSent !== '' && now - this._lastViewAt < 100) return;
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
      matchKind: this.match ? this.match.kind : null,
      devices: this.deviceOrder.map(k => this.devices.get(k)).filter(Boolean).map(d => this._deviceView(d)),
      settings: this.settings,
      hostName: this.playerName,
      tsRoster: { left: this._rosterFor('left'), right: this._rosterFor('right') },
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
      else if (e.target.id === 'phDraftSearch') {
        if (this.mode !== 'guest') {
          this.model.draftSearch = e.target.value;
          this._refreshDraftView();
          if (this.visible) this._renderIfDirty();
        }
      } else if (e.target.id === 'phPlayerName' || e.target.id === 'phTsPlayerName') {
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
      } else if (e.target.id === 'phSchedTeamSelect') {
        this._dispatch('schedTeam', e.target.value, null).then(() => {
          if (this.visible) this._renderIfDirty();
        });
      } else if (e.target.id === 'phStatsTeamSelect') {
        this._dispatch('statsTeam', e.target.value, null).then(() => {
          if (this.visible) this._renderIfDirty();
        });
      } else if (e.target.id === 'phRosterTeamSelect') {
        this._dispatch('rosterTeam', e.target.value, null).then(() => {
          if (this.visible) this._renderIfDirty();
        });
      } else if (e.target.id === 'phDraftInspectSelect') {
        this._dispatch('draftInspectTeam', e.target.value, null).then(() => {
          if (this.visible) this._renderIfDirty();
        });
      } else if (e.target.id === 'phSchedDaySelect') {
        this._dispatch('schedDayPick', e.target.value, null).then(() => {
          if (this.visible) this._renderIfDirty();
        });
      } else if (e.target.dataset && e.target.dataset.playoffSeed !== undefined) {
        this._dispatch('setPlayoffSeed', `${e.target.dataset.playoffSeed}|${e.target.value}`, null).then(() => {
          if (this.visible) this._renderIfDirty();
        });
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
      const voiceLocked = Boolean(this.api.isAudioLocked && this.api.isAudioLocked());
      const musicLocked = Boolean(this.api.sfx && this.api.sfx.isMenuMusicLocked && this.api.sfx.isMenuMusicLocked());
      const showAudio = Boolean(!showFocus && ((voiceLocked && (inGame || this.mode === 'guest')) || musicLocked));
      if (showAudio) {
        this.audioBanner.textContent = musicLocked && !inGame
          ? '🎵 Click anywhere once to start synchronized menu music & arena audio'
          : '🔊 Click anywhere once to enable announcer voices & rink audio';
      }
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
    const inGame = (this.mode !== 'guest' && this.match && !this.visible) || (this.mode === 'guest' && this.guestInGame);
    b.classList.toggle('ph-hidden', !inGame);
    if (!inGame) return;
    const peers = this.net ? this.net.peers : [];
    const statusTxt = this.mode !== 'guest'
      ? (this.net && this.net.connected ? `HOSTING • ${this.guestCount} friend${this.guestCount === 1 ? '' : 's'}` : 'LOCAL GAME')
      : (this.net && this.net.connected ? `ONLINE • ${this.net.myPing != null ? Math.round(this.net.myPing) + ' ms' : '…'}` : 'RECONNECTING…');
    const model = this.mode === 'guest' ? (this.guestView || this.model) : this._publicModel();
    const devs = (model.devices || []).filter(d => d.side);
    b.innerHTML = `
      <div class="ph-nb-head"><span class="ph-dot ${this.net && this.net.connected ? 'ph-dot-green' : (this.mode !== 'guest' ? 'ph-dot-gray' : 'ph-dot-red')}"></span>${esc(statusTxt)}</div>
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
    const sfx = this.api && this.api.sfx;
    const musicOn = Boolean(sfx && sfx.enabled && sfx.musicEnabled);
    const trackTitle = (sfx && typeof sfx.getCurrentMenuTrackTitle === 'function') ? sfx.getCurrentMenuTrackTitle() : 'Kingdoms on Ice';
    const musicCtrl = `<div class="ph-music-pill" title="Synchronized Menu Music">${
      `<button class="ph-fs-btn" type="button" data-act="toggleMenuMusic">${musicOn ? `🎵 ${esc(trackTitle)}` : '🔇 Music: Off'}</button>`
    }${musicOn ? `<button class="ph-fs-btn ph-music-skip" type="button" data-act="nextMusicTrack" title="Next track (synced for all players)">⏭</button>` : ''}</div>`;
    const isFs = Boolean(typeof document !== 'undefined' && document.fullscreenElement);
    const fsBtn = `<button class="ph-fs-btn" type="button" data-act="toggleFullscreen" title="Toggle Full Screen">${isFs ? '✕ Exit Full Screen' : '⛶ Full Screen'}</button>`;
    return `
      <div class="ph-frame">
        <header class="ph-header">
          <div class="ph-brand">🏒 <span>Middle-earth Hockey</span> <em>Play</em></div>
          <div class="ph-header-mid">${connHtml}</div>
          ${nameField}
          ${musicCtrl}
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
      case 'fantasyDraft': return this._renderFantasyDraft(m);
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
    const normActive = normalizeEnabledDivisions(activeDivs);
    const enabled = new Set(normActive);
    const allNonConflict = getAllNonConflictingDivisions(normActive);
    const allTeamsCount = LEAGUE_DIVISIONS
      .filter(d => allNonConflict.includes(d.id))
      .reduce((n, d) => n + d.teamIds.length, 0);
    const checks = LEAGUE_DIVISIONS.map(d => {
      const on = enabled.has(d.id);
      const sel = !on ? canSelectDivision(normActive, d.id) : { allowed: true, blockedByLabel: null };
      const locked = !on && !sel.allowed;
      const arg = argPrefix ? `${argPrefix}|${d.id}` : d.id;
      const titleAttr = locked
        ? ` title="Mutually exclusive with ${esc(sel.blockedByLabel)} — uncheck ${esc(sel.blockedByLabel)} first (shared LOTR players)"`
        : '';
      return `<button type="button" class="ph-divcheck ${on ? 'ph-on' : ''} ${locked ? 'ph-divcheck-locked' : ''}" ${locked ? 'disabled' : 'data-nav'} data-act="${esc(toggleAct)}" data-arg="${esc(arg)}"${titleAttr}>
        <span class="ph-box">${on ? '✓' : (locked ? '✕' : '')}</span>
        <span>${esc(d.icon)} ${esc(d.label)}</span>
        <em>(${d.teamIds.length}${locked ? ' • Locked' : ''})</em>
      </button>`;
    }).join('');
    const presets = presetAct
      ? `<button type="button" class="ph-btn ph-sm" data-nav data-act="${esc(presetAct)}" data-arg="${esc(argPrefix ? `${argPrefix}|lotr` : 'lotr')}">LOTR Only (17)</button>
         <button type="button" class="ph-btn ph-sm" data-nav data-act="${esc(presetAct)}" data-arg="${esc(argPrefix ? `${argPrefix}|lotr_colors` : 'lotr_colors')}">Color LOTR Only (8)</button>
         <button type="button" class="ph-btn ph-sm" data-nav data-act="${esc(presetAct)}" data-arg="${esc(argPrefix ? `${argPrefix}|all` : 'all')}">All ${allNonConflict.length} (${allTeamsCount})</button>`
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
          ${this._btn('<span class="ph-big">Practice</span><span class="ph-desc">Passing &amp; shooting drills — activate or deactivate any player</span>', 'practice', '', 'ph-tile ph-tile-practice')}
          ${this._btn('<span class="ph-big">New Franchise</span><span class="ph-desc">Multi-season league, playoffs &amp; Fantasy Draft</span>', 'newSeason', '', 'ph-tile ph-tile-season')}
          ${this._btn('<span class="ph-big">New Playoffs</span><span class="ph-desc">Standalone bracket of best-of series</span>', 'newPlayoffs', '', 'ph-tile ph-tile-po')}
          ${this._btn('<span class="ph-big">Load Save</span><span class="ph-desc">Continue Franchise, playoffs or manage backups</span>', 'savesList', '', 'ph-tile ph-tile-load')}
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
    const isPractice = Boolean(m.ts && m.ts.mode === 'practice');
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

    let rosterHtml = '';
    if (isPractice) {
      const roster = (m.tsRoster && m.tsRoster[side]) || this._rosterFor(side);
      const offArr = (m.practiceSetup && m.practiceSetup.inactive && m.practiceSetup.inactive[side]) || [];
      const offSet = new Set(offArr);
      const activeSkaters = roster.filter(p => !p.isGoalie && !offSet.has(p.idx)).length;
      const goalieActive = roster.some(p => p.isGoalie && !offSet.has(p.idx));
      const lineupSummary = activeSkaters === 0 && goalieActive
        ? 'Goalie Only'
        : (activeSkaters === 0 && !goalieActive
            ? 'Empty Net (0 On Ice)'
            : `${activeSkaters} Skater${activeSkaters === 1 ? '' : 's'}${goalieActive ? ' + Goalie' : ' (Empty Net)'}`);
      rosterHtml = `
        <div class="ph-prac-head">
          <span>On Ice: ${esc(lineupSummary)}</span>
          <small>Click player to toggle</small>
        </div>
        <div class="ph-roster">
          ${roster.map(p => {
            const isOff = offSet.has(p.idx);
            const d = !p.isGoalie ? lockMap.get(p.idx) : null;
            return `<button type="button" class="ph-prac-row ${isOff ? 'ph-prac-off' : ''}" data-nav data-act="togglePracticePlayer" data-arg="${side}|${p.idx}">
              ${d && !isOff ? `<span class="ph-lockpill" style="background:${d.color}">${esc(d.label)}</span>` : ''}
              <b>#${esc(p.num)}</b>
              <span class="ph-pname">${esc(p.name)}</span>
              <span class="ph-povr">${esc(fmtRating(p.overall))}</span>
              <em>${esc(p.isGoalie ? 'G' : p.role)}</em>
              <span class="ph-prac-badge">${isOff ? '✕ Off Ice' : '✓ Active'}</span>
            </button>`;
          }).join('')}
        </div>
        <div class="ph-prac-presets">
          <button type="button" class="ph-prac-preset" data-nav data-act="setPracticePreset" data-arg="${side}|goalieOnly" title="Deactivate skaters, keep only Goalie">🥅 Goalie Only</button>
          <button type="button" class="ph-prac-preset" data-nav data-act="setPracticePreset" data-arg="${side}|oneDef" title="1 Defender + Goalie">🛡 1 + G</button>
          <button type="button" class="ph-prac-preset" data-nav data-act="setPracticePreset" data-arg="${side}|twoSkaters" title="2 Skaters + Goalie">⚔️ 2 + G</button>
          <button type="button" class="ph-prac-preset" data-nav data-act="setPracticePreset" data-arg="${side}|full" title="Activate full team (3 Skaters + Goalie)">🏒 Full</button>
          <button type="button" class="ph-prac-preset" data-nav data-act="setPracticePreset" data-arg="${side}|emptyNet" title="Deactivate all players including Goalie">⭕ Empty Net</button>
        </div>`;
    } else {
      rosterHtml = `
        <ul class="ph-roster">
          ${skaters.map(s => {
            const d = lockMap.get(s.idx);
            return `<li>${d ? `<span class="ph-lockpill" style="background:${d.color}">${esc(d.label)}</span>` : ''}<b>#${esc(s.num)}</b> <span class="ph-pname">${esc(s.name)}</span> <span class="ph-povr">${esc(fmtRating(s.overall))}</span> <em>${esc(s.role)}</em></li>`;
          }).join('')}
          ${goalie ? `<li class="ph-goalie"><b>#${esc(goalie.num)}</b> <span class="ph-pname">${esc(goalie.name)}</span> <span class="ph-povr">${esc(fmtRating(goalie.overall))}</span> <em>G • AI</em></li>` : ''}
        </ul>`;
    }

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
        ${rosterHtml}
        <div class="ph-chips">${devs.map(d => this._renderChip(d)).join('') || `<div class="ph-chip-empty">${Array.isArray(m.ts && m.ts.allowedSides) && !m.ts.allowedSides.includes(side) ? '🤖 CPU Team (Franchise locked)' : 'CPU controlled'}</div>`}</div>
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
        <button class="ph-chip-arrow" data-act="chipMove" data-arg="${esc(d.key)}|-1" title="${canLeft ? 'Move left' : 'CPU team locked in Franchise mode'}" ${canLeft ? '' : 'disabled style="opacity:0.25;cursor:not-allowed"'}>◀</button>
        <div class="ph-chip-body">
          <div><b>${esc(d.label)}</b>${slotBadge}${ownerSuffix} ${d.ready ? '✔' : ''}</div>
          <div class="ph-chip-sub">${d.kind === 'keyboard' ? '⌨️' : '🎮'} ${esc(lockTxt)}</div>
          ${showDevTagInput ? `<input class="ph-chip-taginput" data-act="setName" data-dev-tag="${esc(d.key)}" maxlength="14" value="${esc(d.customTag || '')}" placeholder="Tag for ${esc(d.slotCode || d.label)}…"/>` : ''}
          ${d.side ? `<button class="ph-chip-lock" data-act="chipLock" data-arg="${esc(d.key)}">🔒 Toggle player (X)</button>` : ''}
        </div>
        <button class="ph-chip-arrow" data-act="chipMove" data-arg="${esc(d.key)}|1" title="${canRight ? 'Move right' : 'CPU team locked in Franchise mode'}" ${canRight ? '' : 'disabled style="opacity:0.25;cursor:not-allowed"'}>▶</button>
      </div>`;
  }

  _renderTeamSelect(m) {
    this._chipSk = m.tsSkaters || {};
    this._chipDevices = m.devices || [];
    this._chipAllowedSides = Array.isArray(m.ts && m.ts.allowedSides) ? m.ts.allowedSides : ['left', 'right'];
    const isPractice = Boolean(m.ts && m.ts.mode === 'practice');
    const ps = m.practiceSetup || { freeClock: true, noPenalties: true, craziness: 0 };
    const isSpectateOnly = Boolean((m.ts && m.ts.spectateOnly) || this._chipAllowedSides.length === 0);
    const unassigned = (m.devices || []).filter(d => !d.side);
    const editName = this._editablePlayerName();
    const startLabel = m.ts.midGame
      ? (isPractice ? '▶ Back to Practice' : (isSpectateOnly ? '▶ Back to Spectating' : '▶ Back to the game'))
      : (isPractice ? '🏒 Start Practice' : (isSpectateOnly ? '👁 Start Spectating' : '🏒 Drop the Puck'));
    const titleText = isPractice
      ? (m.ts.midGame ? 'Practice Mode — Activate / Deactivate Players & Sides' : 'Practice Mode — Pick Teams & Activate / Deactivate Any Player')
      : `${m.ts.title || 'Exhibition'}${m.ts.midGame ? ' — change sides / locked players' : ''}`;
    const gameLenLbl = (GAME_LENGTHS[(m.settings || this.settings).gameLength] || GAME_LENGTHS.broadcast20).label;
    const ruleButtons = isPractice
      ? `${this._btn(ps.freeClock ? '⏱ Clock: ∞ Endless Free Practice' : `⏱ Clock: Timed (${esc(gameLenLbl)})`, 'togglePracticeClock')}
         ${ps.freeClock ? '' : this._btn(`⏲ Period format: ${esc(gameLenLbl)}`, 'setting', 'gameLength')}
         ${this._btn(`⚖️ Penalties: ${ps.noPenalties ? 'Off (Free Practice)' : 'On (7:00 Rules)'}`, 'togglePracticePenalties')}
         ${this._btn(`🤪 Craziness: ${esc(CRAZINESS_SHORT[ps.craziness ?? 0])}`, 'cyclePracticeCraziness')}`
      : `${this._btn(`⏱ ${esc(gameLenLbl)}`, 'setting', 'gameLength')}
         ${this._btn(`🤪 Craziness: ${esc(CRAZINESS_SHORT[(m.settings || this.settings).craziness ?? 2])}`, 'setting', 'craziness')}`;
    return `
      <div class="ph-ts">
        <div class="ph-ts-title">${esc(titleText)}</div>
        <div class="ph-ts-grid">
          ${this._renderTeamPanel(m, 'left')}
          <div class="ph-ts-center">
            <div class="ph-venue">${isSpectateOnly ? '👁 SPECTATING MATCHUP' : 'SPECTATE'}</div>
            <div class="ph-chips">${unassigned.map(d => this._renderChip(d)).join('') || `<div class="ph-chip-empty">${this._chipAllowedSides.length === 2 ? 'Move a controller left or right to pick a team' : (this._chipAllowedSides.length === 1 ? 'Only your human-selected Franchise team can be controlled' : 'CPU vs CPU live broadcast — spectating only')}</div>`}</div>
            ${isSpectateOnly ? '' : `<label class="ph-ts-namebox" for="phTsPlayerName">
              <span>🏷️ Your On-Ice Name <small>(replaces P1)</small></span>
              <input id="phTsPlayerName" data-act="setName" maxlength="14" value="${esc(editName)}" placeholder="Enter your name…"/>
            </label>`}
            <div class="ph-ts-actions">
              ${this._btn(startLabel, 'startMatch', '', 'ph-primary')}
              ${m.ts.locked ? '' : this._btn('⇄ Swap teams', 'swapTeams')}
              ${ruleButtons}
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
    const isDraft = Boolean(s.fantasyDraft);
    const totalPlayers = pool.length * 4;
    return `
      <div class="ph-setup">
        <h2>New Franchise <span class="ph-sub">Multi-season league, playoffs &amp; championship history</span></h2>
        <label class="ph-field">Franchise name <input id="phSeasonName" value="${esc(s.name)}" ${this.mode === 'guest' ? 'disabled' : ''}/></label>
        <div class="ph-field">Divisions to include in this Franchise (${pool.length} teams • ${totalPlayers} players)
          ${this._renderDivisionChecks(divs, 'toggleSetupDiv', 'season', 'setSetupDivPreset')}
        </div>
        <div class="ph-field">Roster Mode
          <div class="ph-draftmode-row">
            <button type="button" class="ph-draftmode-card ${!isDraft ? 'ph-on' : ''}" data-nav data-act="toggleFantasyDraftOpt" data-arg="default">
              <div class="ph-dm-head"><span class="ph-box">${!isDraft ? '✓' : ''}</span> <b>🏒 Default Team Rosters</b></div>
              <div class="ph-dm-desc">Jump straight into Season 1 with each franchise’s authentic default lineup.</div>
            </button>
            <button type="button" class="ph-draftmode-card ${isDraft ? 'ph-on' : ''}" data-nav data-act="toggleFantasyDraftOpt" data-arg="draft">
              <div class="ph-dm-head"><span class="ph-box">${isDraft ? '✓' : ''}</span> <b>🐍 Snake Fantasy Draft</b></div>
              <div class="ph-dm-desc">All ${pool.length} active teams draft all ${totalPlayers} players (3 Skaters + 1 Goalie each) in a fair 4-round snake draft (1→${pool.length}, ${pool.length}→1, 1→${pool.length}, ${pool.length}→1).</div>
            </button>
          </div>
        </div>
        <div class="ph-field">Regular season games per team <div class="ph-opts">${this._optRow('season', 'gamesPerTeam', [8, 16, 24, 32, 48], s.gamesPerTeam)}</div></div>
        <div class="ph-field">Teams controlled by players (all ${pool.length} teams in the checked division${divs.length === 1 ? '' : 's'} compete across seasons; others are CPU-controlled)</div>
        ${this._renderTeamGrid(m, 'season', s.userTeams || [], divs)}
        <div class="ph-row">
          ${this._btn(isDraft ? '🐍 Enter Snake Fantasy Draft ▸' : 'Start Franchise • Season 1 ▸', 'createSeason', '', 'ph-primary')}
          ${this._btn('Back', 'back')}
        </div>
      </div>`;
  }

  _renderFantasyDraft(m) {
    const dv = m.draftView;
    if (!dv) {
      return `<div class="ph-setup"><p class="ph-note">No active Fantasy Draft — return to New Franchise setup to start one.</p><div class="ph-row">${this._btn('Back', 'back')}</div></div>`;
    }
    const slot = dv.currentSlot;
    const filter = m.draftFilter || 'all';
    const boardTab = ['picks', 'teams', 'order'].includes(m.draftBoardTab) ? m.draftBoardTab : 'picks';
    const counts = dv.eligibleCounts || { all: 0, skaters: 0, C: 0, F: 0, D: 0, G: 0 };

    const snakeHtml = (dv.snakeStrip || []).map(st => `
      <div class="ph-snake-cell ${st.isCurrent ? 'ph-snake-cur' : ''} ${st.isDone ? 'ph-snake-done' : ''} ${st.isHuman ? 'ph-snake-human' : ''}">
        <div class="ph-snake-top">
          <span>R${st.round} #${st.pickNumber}</span>
          <em>${st.direction === 'forward' ? '→' : '←'}</em>
        </div>
        <div class="ph-snake-team">
          <img src="${this._crest(st.teamId)}" alt=""/>
          <b>${esc(st.teamShort)}</b>
          ${st.isHuman ? '<i title="Human team">🎮</i>' : ''}
        </div>
        <div class="ph-snake-pick">${st.isDone ? `${esc(st.pickedName)} <small>(${esc(st.pickedRole)} ${st.pickedOvr})</small>` : (st.isCurrent ? '<b>ON CLOCK</b>' : '—')}</div>
      </div>`).join('');

    let clockBanner = '';
    if (dv.complete) {
      clockBanner = `
        <div class="ph-draft-banner ph-draft-done">
          <div class="ph-db-main">
            <strong>🎉 Snake Fantasy Draft Complete!</strong>
            <span>All ${dv.totalTeams} teams drafted 3 Skaters + 1 Goalie (${dv.totalPicks} total picks). Review the rosters below or launch Season 1!</span>
          </div>
          <div class="ph-row ph-wrap">
            ${this._btn('🏒 Start Franchise • Season 1 ▸', 'finishFantasyDraft', '', 'ph-primary')}
            ${this._btn('Back to Setup', 'back')}
          </div>
        </div>`;
    } else if (slot) {
      const needHint = slot.needsGoalieOnly
        ? 'Needs 1 Goalie (G) to complete roster'
        : (slot.needsSkatersOnly
            ? `Goalie locked in — needs ${3 - slot.skatersCount} more Skater${3 - slot.skatersCount === 1 ? '' : 's'}`
            : `Roster: ${slot.skatersCount}/3 Skaters • ${slot.goalieCount}/1 Goalie`);
      const nextHumanHint = (!slot.isHuman && dv.nextHumanSlot)
        ? ` • Your next pick: <b>${esc(dv.nextHumanSlot.teamShort)}</b> at R${dv.nextHumanSlot.round} #${dv.nextHumanSlot.pickNumber} (${dv.nextHumanSlot.picksAway} pick${dv.nextHumanSlot.picksAway === 1 ? '' : 's'} away)`
        : '';
      clockBanner = `
        <div class="ph-draft-banner ${slot.isHuman ? 'ph-draft-userclock' : 'ph-draft-cpuclock'}">
          <div class="ph-db-who">
            <img class="ph-db-crest" src="${this._crest(slot.teamId)}" alt=""/>
            <div>
              <div class="ph-db-tag">${slot.isHuman ? '🟢 YOUR PICK — ON THE CLOCK' : '🤖 CPU TEAM ON THE CLOCK'} • Round ${slot.round} of ${dv.rounds} (${slot.direction === 'forward' ? `1 → ${dv.totalTeams}` : `${dv.totalTeams} → 1`}) • Pick #${slot.pickNumber} of ${dv.totalPicks}</div>
              <div class="ph-db-team">${esc(slot.teamName)} <span class="ph-sub">(${needHint})${nextHumanHint}</span></div>
            </div>
          </div>
          <div class="ph-row ph-wrap">
            ${dv.canReroll ? this._btn('🎲 Re-roll Lottery Order', 'rerollDraftOrder', '', 'ph-sm') : ''}
            ${!slot.isHuman && dv.hasHumanTeams ? this._btn(dv.picksMade === 0 ? '▶ Start Draft (Sim to My Pick) ▸' : '⏭ Sim to My Next Pick ▸', 'draftSimToUser', '', 'ph-primary ph-sm') : ''}
            ${!slot.isHuman ? this._btn('▶ Next CPU Pick', 'draftStepCpu', '', 'ph-sm') : ''}
            ${slot.isHuman ? this._btn('🤖 Auto-Pick Best for Me', 'draftAutoPickOne', '', 'ph-sm') : ''}
            ${this._btn(`Auto-sim CPU: ${m.draftAutoCpu ? 'On' : 'Off'}`, 'draftToggleAutoCpu', '', `ph-sm ${m.draftAutoCpu ? 'ph-on' : ''}`)}
            ${this._btn('⚡ Sim Rest of Draft', 'draftSimAll', '', 'ph-sm')}
            ${this._btn('Cancel', 'back', '', 'ph-sm')}
          </div>
        </div>`;
    }

    // Left panel: Available Player Pool (or Full Drafted Team Rankings when complete)
    let leftPanel = '';
    if (dv.complete) {
      const rankedTeams = (dv.teamsSummary || []).slice().sort((a, b) => (b.avgOvr - a.avgOvr) || (a.lotterySlot - b.lotterySlot));
      leftPanel = `
        <div class="ph-draft-pool">
          <div class="ph-col-head">
            <h3>🏆 Final Fantasy Drafted Rosters (${rankedTeams.length} Teams)</h3>
          </div>
          <div class="ph-roster-cards">
            ${rankedTeams.map((t, idx) => `
              <div class="ph-rcard ${t.isHuman ? 'ph-rcard-user' : ''}">
                <div class="ph-rcard-head">
                  <span class="ph-lrank">${idx + 1}</span>
                  <img src="${this._crest(t.teamId)}" alt=""/>
                  <div class="ph-rcard-title">
                    <b>${esc(t.name)}</b> ${t.isHuman ? '<span class="ph-badge ph-badge-live">🎮 Human</span>' : ''}
                    <div class="ph-sub">Lottery #${t.lotterySlot} • Avg OVR <b>${t.avgOvr.toFixed(1)}</b></div>
                  </div>
                </div>
                <ul class="ph-rcard-list">
                  ${t.players.map(p => `<li>
                    <span class="ph-rpos ph-rpos-${esc(p.role)}">${esc(p.role)}</span>
                    <b>#${esc(p.num)} ${esc(p.name)}</b>
                    <span class="ph-rovr">${esc(p.overall)}</span>
                    ${p.round ? `<em class="ph-rpick">R${p.round} #${p.pickNumber}</em>` : ''}
                  </li>`).join('')}
                </ul>
              </div>`).join('')}
          </div>
        </div>`;
    } else {
      const canHumanPick = Boolean(slot && slot.isHuman);
      leftPanel = `
        <div class="ph-draft-pool">
          <div class="ph-filterbar">
            <div class="ph-filtergroup">
              ${this._btn(`All Eligible (${counts.all})`, 'draftFilter', 'all', `ph-sm ${filter === 'all' ? 'ph-on' : ''}`)}
              ${this._btn(`Skaters (${counts.skaters})`, 'draftFilter', 'skaters', `ph-sm ${filter === 'skaters' ? 'ph-on' : ''}`)}
              ${this._btn(`C (${counts.C})`, 'draftFilter', 'C', `ph-sm ${filter === 'C' ? 'ph-on' : ''}`)}
              ${this._btn(`F (${counts.F})`, 'draftFilter', 'F', `ph-sm ${filter === 'F' ? 'ph-on' : ''}`)}
              ${this._btn(`D (${counts.D})`, 'draftFilter', 'D', `ph-sm ${filter === 'D' ? 'ph-on' : ''}`)}
              ${this._btn(`Goalies (${counts.G})`, 'draftFilter', 'G', `ph-sm ${filter === 'G' ? 'ph-on' : ''}`)}
            </div>
            <div class="ph-filtergroup">
              <input id="phDraftSearch" class="ph-draft-search" type="text" value="${esc(m.draftSearch || '')}" placeholder="Search player, race, style or team…" ${this.mode === 'guest' ? 'disabled' : ''}/>
              ${m.draftSearch ? this._btn('✕', 'draftClearSearch', '', 'ph-xs') : ''}
            </div>
          </div>
          <div class="ph-table-wrap ph-draft-tablewrap">
            <table class="ph-table ph-statstable ph-draft-table">
              <thead>
                <tr><th>#</th><th>Player</th><th>Pos</th><th>OVR</th><th>Orig Team</th><th>Style / Build</th><th></th></tr>
              </thead>
              <tbody>
                ${(dv.poolRows && dv.poolRows.length) ? dv.poolRows.map((p, idx) => `
                  <tr>
                    <td>${idx + 1}</td>
                    <td><b>#${esc(p.num)} ${esc(p.name)}</b></td>
                    <td><span class="ph-rpos ph-rpos-${esc(p.naturalRole)}">${esc(p.naturalRole)}</span></td>
                    <td class="ph-col-hi"><b>${esc(p.overall)}</b></td>
                    <td class="ph-td-team"><img src="${this._crest(p.origTeamId)}" alt=""/> <span>${esc(p.origTeamShort)}</span></td>
                    <td><span class="ph-sub">${esc([p.race, p.style].filter(Boolean).join(' • ') || (p.isGoalie ? 'Goaltender' : 'Two-way'))}</span></td>
                    <td>${canHumanPick
                      ? this._btn('Draft ▸', 'draftPick', p.poolId, 'ph-primary ph-xs')
                      : '<span class="ph-sub">CPU turn</span>'}</td>
                  </tr>`).join('') : `<tr><td colspan="7"><p class="ph-note">No eligible players match this position/search filter for ${esc(slot ? slot.teamShort : 'this team')}.</p></td></tr>`}
              </tbody>
            </table>
          </div>
        </div>`;
    }

    // Right panel: Inspected Team Roster Card + Tabs (Recent Picks / All Teams / Lottery Order)
    const insp = dv.inspectTeam;
    const teamSelectOpts = (dv.teamsSummary || []).map(t =>
      `<option value="${esc(t.teamId)}" ${insp && insp.teamId === t.teamId ? 'selected' : ''}>${t.isHuman ? '🎮 ' : ''}#${t.lotterySlot} ${esc(t.name)} (${t.count}/4)</option>`
    ).join('');

    const inspectCard = insp ? `
      <div class="ph-rcard ph-rcard-inspect ${insp.isHuman ? 'ph-rcard-user' : ''}">
        <div class="ph-rcard-head">
          <img src="${this._crest(insp.teamId)}" alt=""/>
          <div class="ph-rcard-title">
            <select id="phDraftInspectSelect" class="ph-select" data-nav ${this.mode === 'guest' ? 'disabled' : ''}>${teamSelectOpts}</select>
            <div class="ph-sub">Lottery Slot #${insp.lotterySlot} • ${insp.skatersCount}/3 Skaters • ${insp.goalieCount}/1 Goalie${insp.count ? ` • Avg <b>${insp.avgOvr.toFixed(1)} OVR</b>` : ''}</div>
          </div>
        </div>
        <ul class="ph-rcard-list">
          ${insp.players.length ? insp.players.map(p => `<li>
            <span class="ph-rpos ph-rpos-${esc(p.role)}">${esc(p.role)}</span>
            <b>#${esc(p.num)} ${esc(p.name)}</b>
            <span class="ph-rovr">${esc(p.overall)}</span>
            ${p.round ? `<em class="ph-rpick">R${p.round} #${p.pickNumber}</em>` : ''}
          </li>`).join('') : '<li class="ph-sub">No picks made yet</li>'}
        </ul>
      </div>` : '';

    let boardBody = '';
    if (boardTab === 'picks') {
      boardBody = (dv.recentPicks && dv.recentPicks.length)
        ? `<div class="ph-draft-feed">${dv.recentPicks.map(p => `
            <div class="ph-dfeed-row ${p.isHuman ? 'ph-dfeed-user' : ''}">
              <span class="ph-dfeed-num">R${p.round} #${p.pickNumber}</span>
              <img src="${this._crest(p.teamId)}" alt=""/>
              <b>${esc(p.teamShort)}</b>
              <span class="ph-rpos ph-rpos-${esc(p.naturalRole)}">${esc(p.naturalRole)}</span>
              <span class="ph-dfeed-player">${esc(p.name)}</span>
              <b class="ph-rovr">${esc(p.overall)}</b>
            </div>`).join('')}</div>`
        : '<p class="ph-note">No picks made yet — re-roll the lottery order or start the snake draft!</p>';
    } else if (boardTab === 'teams') {
      boardBody = `<div class="ph-draft-feed">${(dv.teamsSummary || []).map(t => `
        <div class="ph-dfeed-team ${t.isHuman ? 'ph-dfeed-user' : ''}" data-act="draftInspectTeam" data-arg="${esc(t.teamId)}">
          <div class="ph-dft-top">
            <span class="ph-dfeed-num">#${t.lotterySlot}</span>
            <img src="${this._crest(t.teamId)}" alt=""/>
            <b>${esc(t.name)}</b>
            <span class="ph-sub">${t.count}/4${t.count ? ` • ${t.avgOvr.toFixed(1)} OVR` : ''}</span>
          </div>
          <div class="ph-dft-names">${t.players.map(p => `<span><b>${esc(p.role)}</b> ${esc(p.name)} (${p.overall})</span>`).join(' • ') || '<em>Waiting to pick…</em>'}</div>
        </div>`).join('')}</div>`;
    } else {
      boardBody = `<div class="ph-draft-feed">${(dv.teamsSummary || []).map(t => `
        <div class="ph-dfeed-row ${t.isHuman ? 'ph-dfeed-user' : ''}">
          <span class="ph-dfeed-num">Slot #${t.lotterySlot}</span>
          <img src="${this._crest(t.teamId)}" alt=""/>
          <b>${esc(t.name)}</b>
          ${t.isHuman ? '<span class="ph-badge ph-badge-live">🎮 Human</span>' : '<span class="ph-sub">CPU</span>'}
          <span class="ph-sub" style="margin-left:auto">Picks: #${t.lotterySlot}, #${2 * dv.totalTeams + 1 - t.lotterySlot}, #${2 * dv.totalTeams + t.lotterySlot}, #${4 * dv.totalTeams + 1 - t.lotterySlot}</span>
        </div>`).join('')}</div>`;
    }

    return `
      <div class="ph-draft">
        <div class="ph-draft-head">
          <h2>🐍 ${esc(dv.franchiseName)} — Snake Fantasy Draft <span class="ph-sub">${dv.picksMade}/${dv.totalPicks} Picks • 4 Rounds (3 Skaters + 1 Goalie)</span></h2>
        </div>
        <div class="ph-snake-strip">${snakeHtml}</div>
        ${clockBanner}
        <div class="ph-draft-grid">
          ${leftPanel}
          <div class="ph-draft-side">
            ${inspectCard}
            <div class="ph-tabs ph-tabs-sm">
              ${this._btn(`📋 Picks (${dv.picksMade})`, 'draftBoardTab', 'picks', `ph-tab ${boardTab === 'picks' ? 'ph-tab-on' : ''}`)}
              ${this._btn(`🏒 Teams (${dv.totalTeams})`, 'draftBoardTab', 'teams', `ph-tab ${boardTab === 'teams' ? 'ph-tab-on' : ''}`)}
              ${this._btn('🎲 Snake Order', 'draftBoardTab', 'order', `ph-tab ${boardTab === 'order' ? 'ph-tab-on' : ''}`)}
            </div>
            ${boardBody}
          </div>
        </div>
      </div>`;
  }

  _renderPlayoffSetup(m) {
    const s = m.playoffSetup;
    const fromSeason = Boolean(s.sourceSeasonMode);
    let divs;
    let pool;
    let seeding;
    if (this.mode !== 'guest') {
      const synced = this._syncPlayoffSeeding(s);
      divs = synced.divs;
      pool = synced.pool;
      seeding = synced.seeding;
    } else {
      divs = normalizeEnabledDivisions(s.divisions || (m.settings || this.settings).enabledDivisions);
      pool = Array.isArray(s.seeding) && fromSeason
        ? Array.from(new Set([...s.seeding, ...getTeamIdsForDivisions(divs)]))
        : getTeamIdsForDivisions(divs);
      const targetCount = Math.max(2, Math.min(pool.length, Number(s.teams) || 8));
      seeding = (Array.isArray(s.seeding) ? s.seeding.filter(k => pool.includes(k)) : pool).slice(0, targetCount);
    }

    const targetCount = seeding.length;
    const seedIndexByTeam = new Map(seeding.map((tid, idx) => [tid, idx + 1]));
    const userSet = new Set(s.userTeams || []);
    const pairs = League.getPlayoffBracketPairs(targetCount);
    const roundTitle = (pairs[0] && pairs[0].roundName) || 'Round 1';

    const teamInfo = tid => {
      if (fromSeason && this.save && this.save.teams && this.save.teams[tid]) {
        const norm = normalizeTeamSpec(this.save.teams[tid], tid);
        const avg = Math.round(this._teamAvgOvr(tid, true));
        return { name: norm.name, short: norm.short, ovr: avg };
      }
      const t = this.api.getTeamObj(tid);
      const avg = Math.round(this._teamAvgOvr(tid, false));
      return { name: t.name, short: t.short, ovr: avg };
    };

    const renderSeedRow = (seedNum, isHomeIce) => {
      const seedIdx = seedNum - 1;
      const curTeamId = seeding[seedIdx];
      if (!curTeamId) return '';
      const isHuman = userSet.has(curTeamId);
      const optionsHtml = pool.map(tid => {
        const inf = teamInfo(tid);
        const curSeed = seedIndexByTeam.get(tid);
        const seedNote = curSeed ? (curSeed === seedNum ? ` [Seed #${curSeed}]` : ` [Swap #${curSeed}]`) : ' [Pool]';
        const humNote = userSet.has(tid) ? ' 🎮' : '';
        return `<option value="${esc(tid)}" ${tid === curTeamId ? 'selected' : ''}>${esc(inf.name)} (${inf.ovr} OVR)${humNote}${seedNote}</option>`;
      }).join('');

      return `
        <div class="ph-seed-row ${isHuman ? 'ph-seed-human' : ''}">
          <span class="ph-seed-num" title="${isHomeIce ? 'Higher seed (Home-ice advantage)' : 'Lower seed'}">#${seedNum}${isHomeIce ? ' 🏠' : ''}</span>
          <img class="ph-seed-crest" src="${this._crest(curTeamId)}" alt=""/>
          <select class="ph-select ph-seed-select" data-playoff-seed="${seedIdx}" data-nav aria-label="Seed #${seedNum} Team">
            ${optionsHtml}
          </select>
          <div class="ph-seed-move">
            <button type="button" class="ph-btn ph-xs" data-nav data-act="movePlayoffSeed" data-arg="${seedIdx}|-1" title="Move up one seed" ${seedIdx <= 0 ? 'disabled' : ''}>▲</button>
            <button type="button" class="ph-btn ph-xs" data-nav data-act="movePlayoffSeed" data-arg="${seedIdx}|1" title="Move down one seed" ${seedIdx >= targetCount - 1 ? 'disabled' : ''}>▼</button>
          </div>
        </div>`;
    };

    const bracketSizes = fromSeason
      ? [4, 8, 16, 32].filter(n => n <= pool.length || n === 4)
      : [4, 8, 16, 32];

    return `
      <div class="ph-setup">
        <h2>${fromSeason ? '🏆 Franchise Playoff Seeding' : 'New Playoffs'} <span class="ph-sub">${fromSeason ? 'Customize or randomize seeds before launching Playoffs' : 'Custom bracket seeding & best-of series'}</span></h2>
        ${fromSeason ? '' : `<label class="ph-field">Save name <input id="phPlayoffName" value="${esc(s.name)}" ${this.mode === 'guest' ? 'disabled' : ''}/></label>
        <div class="ph-field">Divisions eligible for Playoffs (${pool.length} teams in pool)
          ${this._renderDivisionChecks(divs, 'toggleSetupDiv', 'playoff', 'setSetupDivPreset')}
        </div>`}
        <div class="ph-field">Teams in bracket${Number(s.teams) > pool.length ? ` <small class="ph-sub">(capped at ${pool.length} teams in active division pool)</small>` : ''}
          <div class="ph-opts">${this._optRow('playoff', 'teams', bracketSizes, s.teams)}</div>
        </div>
        <div class="ph-field">Series length <div class="ph-opts">${this._optRow('playoff', 'seriesLength', [1, 3, 5, 7], s.seriesLength, v => (v === 1 ? 'Single game' : `Best of ${v}`))}</div></div>

        <div class="ph-seed-panel">
          <div class="ph-seed-head">
            <div>
              <strong>🎯 Playoff Seeding &amp; ${esc(roundTitle)} Matchups (${targetCount} Teams)</strong>
              <div class="ph-sub">Assign any team to any seed (selecting an already-seeded team swaps their seeds) or click Randomize.</div>
            </div>
            <div class="ph-row ph-wrap">
              ${this._btn('🎲 Randomize Seeding', 'randomizePlayoffSeeds', 'seeds', 'ph-sm')}
              ${pool.length > targetCount ? this._btn('🎰 Random Teams & Seeds', 'randomizePlayoffSeeds', 'pool', 'ph-sm') : ''}
              ${this._btn(fromSeason ? '📊 Standings Order' : '📊 Seed by Rating', 'resetPlayoffSeeds', '', 'ph-sm')}
            </div>
          </div>
          <div class="ph-seed-grid">
            ${pairs.map(pr => `
              <div class="ph-seed-card">
                <div class="ph-seed-card-title">${esc(roundTitle)} • Series ${pr.slot} <span>#${pr.highSeedNum} vs ${pr.isBye ? 'BYE' : `#${pr.lowSeedNum}`}</span></div>
                ${renderSeedRow(pr.highSeedNum, true)}
                ${pr.isBye
                  ? `<div class="ph-seed-bye">BYE — Seed #${pr.highSeedNum} auto-advances to next round</div>`
                  : renderSeedRow(pr.lowSeedNum, false)}
              </div>`).join('')}
          </div>
        </div>

        ${fromSeason
          ? ''
          : `<div class="ph-field">Teams controlled by players (checked teams are human-controlled in the bracket; others are CPU-controlled)</div>
             ${this._renderTeamGrid(m, 'playoff', s.userTeams || [], divs)}`}
        <div class="ph-row">
          ${this._btn(fromSeason ? '🏆 Launch Franchise Playoffs ▸' : 'Create Playoffs ▸', 'createPlayoffs', '', 'ph-primary')}
          ${this._btn('Back', 'back')}
        </div>
      </div>`;
  }

  _renderSaves(m) {
    const saves = m.saves || [];
    const fmtType = s => {
      const sum = s.summary || {};
      const badges = [];
      if (sum.isFranchise || s.kind === 'season') {
        badges.push(`Franchise (S${sum.seasonNumber || 1})`);
      } else {
        badges.push('Playoffs');
      }
      if (sum.hasFantasyDraft) badges.push('🐍 Draft');
      if (sum.championshipsCount > 0) badges.push(`🏆×${sum.championshipsCount}`);
      return badges.join(' • ');
    };
    return `
      <div class="ph-saves">
        <h2>Saves <span class="ph-sub">(${m.backend === 'server' ? 'saved persistently on this PC — survives game updates' : 'saved in this browser — survives updates'})</span></h2>
        ${saves.length ? `<table class="ph-table"><thead><tr><th>Name</th><th>Mode</th><th>Progress</th><th>Updated</th><th></th></tr></thead><tbody>
          ${saves.map(s => `<tr>
            <td><b>${esc(s.name)}</b></td><td>${esc(fmtType(s))}</td>
            <td>${esc((s.summary && (s.summary.label || '')) || '')}</td>
            <td>${s.updatedAt ? esc(new Date(s.updatedAt).toLocaleString()) : ''}</td>
            <td class="ph-actions">${this._btn('Load', 'loadSave', s.slug, 'ph-primary ph-sm')}${this._btn('Copy', 'dupSave', s.slug, 'ph-sm')}${this.mode !== 'guest' ? this._btn('Export', 'exportSave', s.slug, 'ph-sm') : ''}${this._btn(m.confirm === `del:${s.slug}` ? 'Confirm delete' : 'Delete', 'delSave', s.slug, 'ph-sm ph-danger')}</td>
          </tr>`).join('')}</tbody></table>` : '<p class="ph-note">No saves yet — start a New Franchise or New Playoffs.</p>'}
        <div class="ph-row">${this.mode !== 'guest' ? this._btn('Import .json', 'importSave') : ''}${this._btn('Back', 'back')}</div>
      </div>`;
  }

  _renderLeaderCard(title, rows, unitHint = '') {
    const items = (rows && rows.length)
      ? rows.map((r, idx) => `
          <div class="ph-lrow ${idx === 0 ? 'ph-lrow-top' : ''} ${r.isUserTeam ? 'ph-lrow-user' : ''}">
            <span class="ph-lrank">${idx + 1}</span>
            ${r.teamId ? `<img class="ph-lcrest" src="${this._crest(r.teamId)}" alt=""/>` : ''}
            <div class="ph-lwho">
              <span class="ph-lname">${r.num != null ? `<small>#${esc(r.num)}</small> ` : ''}${esc(r.name)}</span>
              <span class="ph-lmeta">${esc(r.team)}${r.role ? ` • ${esc(r.role)}` : ''}${r.gp != null ? ` • ${r.gp} GP` : ''}</span>
            </div>
            <b class="ph-lval">${esc(r.value)}</b>
          </div>`).join('')
      : '<div class="ph-lempty">No games played yet</div>';
    return `
      <div class="ph-lcard">
        <div class="ph-lcard-head"><h4>${esc(title)}</h4>${unitHint ? `<span>${esc(unitHint)}</span>` : ''}</div>
        <div class="ph-lcard-body">${items}</div>
      </div>`;
  }

  _renderLeagueSchedule(m, L, renderGameRow) {
    const scope = m.schedScope || 'upcoming';
    const selTeam = m.schedTeam || 'all';
    const curDay = L.day != null ? L.day : (L.totalDays || 1);
    const activeDay = m.schedDay || curDay || 1;
    const hasUsers = (L.userTeamIds || []).length > 0;
    const dayOpts = [];
    for (let d = 1; d <= Math.max(1, L.totalDays || 1); d++) {
      dayOpts.push(`<option value="${d}" ${d === activeDay ? 'selected' : ''}>Day ${d}${d === L.day ? ' (Current)' : ''}</option>`);
    }
    const teamOpts = (L.teamOptions || []).map(t =>
      `<option value="${esc(t.id)}" ${selTeam === t.id ? 'selected' : ''}>${t.isUser ? '🎮 ' : ''}${esc(t.name)} (${esc(t.short)})</option>`
    ).join('');
    const selectedTeamObj = selTeam !== 'all' && selTeam !== 'user'
      ? (L.teamOptions || []).find(t => t.id === selTeam)
      : null;

    return `
      <div class="ph-subpanel">
        <div class="ph-filterbar">
          <div class="ph-filtergroup">
            <span class="ph-flabel">Show:</span>
            ${this._btn('Upcoming', 'schedScope', 'upcoming', `ph-sm ${scope === 'upcoming' ? 'ph-on' : ''}`)}
            ${this._btn(`By Day (${activeDay})`, 'schedScope', 'day', `ph-sm ${scope === 'day' ? 'ph-on' : ''}`)}
            ${this._btn('Completed', 'schedScope', 'completed', `ph-sm ${scope === 'completed' ? 'ph-on' : ''}`)}
            ${this._btn(`All (${L.totalGames || 0})`, 'schedScope', 'all', `ph-sm ${scope === 'all' ? 'ph-on' : ''}`)}
          </div>
          <div class="ph-filtergroup">
            ${this._btn('◀ Prev Day', 'schedDayStep', '-1', 'ph-sm')}
            <select id="phSchedDaySelect" class="ph-select" data-nav ${this.mode === 'guest' ? 'disabled' : ''}>${dayOpts.join('')}</select>
            ${this._btn('Next Day ▶', 'schedDayStep', '1', 'ph-sm')}
          </div>
          <div class="ph-filtergroup">
            <span class="ph-flabel">Team:</span>
            ${this._btn('All Teams', 'schedTeam', 'all', `ph-sm ${selTeam === 'all' ? 'ph-on' : ''}`)}
            ${hasUsers ? this._btn('🎮 My Team', 'schedTeam', 'user', `ph-sm ${selTeam === 'user' ? 'ph-on' : ''}`) : ''}
            ${selectedTeamObj ? `<img class="ph-filter-crest" src="${this._crest(selectedTeamObj.id)}" alt=""/>` : ''}
            <select id="phSchedTeamSelect" class="ph-select" data-nav ${this.mode === 'guest' ? 'disabled' : ''}>
              <option value="all" ${selTeam === 'all' ? 'selected' : ''}>All Teams (${(L.teamOptions || []).length})</option>
              ${hasUsers ? `<option value="user" ${selTeam === 'user' ? 'selected' : ''}>🎮 My Team(s)</option>` : ''}
              ${teamOpts}
            </select>
          </div>
        </div>
        <div class="ph-sched-summary">
          Showing <b>${L.scheduleMatchCount || 0}</b> game${L.scheduleMatchCount === 1 ? '' : 's'} • Click <b>👁 Spectate</b> on any upcoming matchup to watch it live in 3D!
        </div>
        <div class="ph-sched-days">
          ${(L.scheduleGroups && L.scheduleGroups.length)
            ? L.scheduleGroups.map(grp => `
                <div class="ph-dayblock ${grp.isCurrentDay ? 'ph-dayblock-cur' : ''}">
                  <div class="ph-dayhead">
                    <strong>Day ${grp.day}</strong>
                    ${grp.isCurrentDay ? '<span class="ph-badge ph-badge-live">Current Day</span>' : ''}
                    <span class="ph-sub">${grp.games.length} game${grp.games.length === 1 ? '' : 's'}</span>
                  </div>
                  <div class="ph-daygames">
                    ${grp.games.map(g => renderGameRow(g, true)).join('')}
                  </div>
                </div>`).join('')
            : '<p class="ph-note">No games match this filter.</p>'}
        </div>
      </div>`;
  }

  _renderLeagueStats(m, L) {
    const sec = m.statsSection || 'leaders';
    const scope = L.statsScope === 'career' ? 'career' : 'season';
    const selTeam = m.statsTeam || 'all';
    const optsSource = (scope === 'career' && Array.isArray(L.allTeamOptions) && L.allTeamOptions.length)
      ? L.allTeamOptions
      : (L.teamOptions || []);
    const hasUsers = ((scope === 'career' ? L.allUserTeamIds : L.userTeamIds) || []).length > 0;
    const teamOpts = optsSource.map(t =>
      `<option value="${esc(t.id)}" ${selTeam === t.id ? 'selected' : ''}>${t.isUser ? '🎮 ' : ''}${esc(t.name)} (${esc(t.short)})</option>`
    ).join('');
    const selectedTeamObj = selTeam !== 'all' && selTeam !== 'user'
      ? optsSource.find(t => t.id === selTeam)
      : null;
    const scopeLabel = scope === 'career'
      ? 'All-Time Franchise Career (Regular Season + Playoffs)'
      : (L.kind === 'playoffs' ? `Season ${L.seasonNumber || 1} Playoffs` : `Season ${L.seasonNumber || 1} Regular Season`);

    let bodyHtml = '';
    if (sec === 'leaders') {
      const FL = L.fullLeaders || {};
      bodyHtml = `
        <h3 class="ph-sec-heading">⛸ Skater Leaders — ${esc(scopeLabel)}</h3>
        <div class="ph-leaders-grid">
          ${this._renderLeaderCard('Points', FL.pts, 'PTS')}
          ${this._renderLeaderCard('Goals', FL.g, 'G')}
          ${this._renderLeaderCard('Assists', FL.a, 'A')}
          ${this._renderLeaderCard('Shots on Goal', FL.sog, 'SOG')}
          ${this._renderLeaderCard('Hits', FL.hits, 'HIT')}
          ${this._renderLeaderCard('Takeaways', FL.takeaways, 'TK')}
        </div>
        <h3 class="ph-sec-heading">🥅 Goalie Leaders — ${esc(scopeLabel)}</h3>
        <div class="ph-leaders-grid ph-leaders-grid-4">
          ${this._renderLeaderCard('Save Percentage', FL.svpct, 'SV%')}
          ${this._renderLeaderCard('Goals Against Avg', FL.gaa, 'GAA')}
          ${this._renderLeaderCard('Wins', FL.w, 'W')}
          ${this._renderLeaderCard('Saves', FL.sv, 'SV')}
        </div>`;
    } else if (sec === 'skaters') {
      const curSort = m.statsSkaterSort || 'pts';
      const sortTh = (col, label, title = '') =>
        `<th><button type="button" class="ph-thbtn ${curSort === col ? 'ph-thon' : ''}" data-nav data-act="statsSort" data-arg="skater|${col}" title="${esc(title || label)}">${esc(label)}${curSort === col ? ' ▾' : ''}</button></th>`;
      const rows = L.skaterStats || [];
      bodyHtml = rows.length ? `
        <div class="ph-table-wrap">
          <table class="ph-table ph-statstable">
            <thead>
              <tr>
                <th>#</th><th>Player</th><th>Team</th><th>Pos</th>
                ${sortTh('gp', 'GP', 'Games Played')}
                ${sortTh('g', 'G', 'Goals')}
                ${sortTh('a', 'A', 'Assists')}
                ${sortTh('pts', 'PTS', 'Points')}
                ${sortTh('ppg', 'P/GP', 'Points Per Game')}
                ${sortTh('sog', 'SOG', 'Shots on Goal')}
                ${sortTh('shpct', 'SH%', 'Shooting Percentage')}
                ${sortTh('hits', 'HIT', 'Hits')}
                ${sortTh('takeaways', 'TK', 'Takeaways')}
                ${sortTh('gwg', 'GWG', 'Game-Winning Goals')}
                ${sortTh('pim', 'PIM', 'Penalty Minutes')}
              </tr>
            </thead>
            <tbody>
              ${rows.map(r => `<tr class="${r.isUserTeam ? 'ph-user' : ''}">
                <td>${r.rank}</td>
                <td><b>${r.num != null ? `<small class="ph-pnum">#${esc(r.num)}</small> ` : ''}${esc(r.name)}</b></td>
                <td class="ph-td-team"><img src="${this._crest(r.teamId)}" alt=""/> <span>${esc(r.teamShort)}</span></td>
                <td>${esc(r.role || 'F')}</td>
                <td>${r.gp}</td>
                <td class="${curSort === 'g' ? 'ph-col-hi' : ''}">${r.g}</td>
                <td class="${curSort === 'a' ? 'ph-col-hi' : ''}">${r.a}</td>
                <td class="ph-col-hi"><b>${r.pts}</b></td>
                <td>${r.ptsPerGame.toFixed(2)}</td>
                <td>${r.sog || 0}</td>
                <td>${r.shPct.toFixed(1)}%</td>
                <td>${r.hits || 0}</td>
                <td>${r.takeaways || 0}</td>
                <td>${r.gwg || 0}</td>
                <td>${r.pim || 0}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>` : '<p class="ph-note">No skater statistics recorded yet — play or simulate a game to populate stats.</p>';
    } else {
      const curSort = m.statsGoalieSort || 'svpct';
      const sortTh = (col, label, title = '') =>
        `<th><button type="button" class="ph-thbtn ${curSort === col ? 'ph-thon' : ''}" data-nav data-act="statsSort" data-arg="goalie|${col}" title="${esc(title || label)}">${esc(label)}${curSort === col ? ' ▾' : ''}</button></th>`;
      const rows = L.goalieStats || [];
      bodyHtml = rows.length ? `
        <div class="ph-table-wrap">
          <table class="ph-table ph-statstable">
            <thead>
              <tr>
                <th>#</th><th>Goalie</th><th>Team</th>
                ${sortTh('gpG', 'GP', 'Games Played in Goal')}
                ${sortTh('w', 'W', 'Wins')}
                ${sortTh('l', 'L', 'Regulation Losses')}
                ${sortTh('otl', 'OTL', 'Overtime Losses')}
                ${sortTh('svpct', 'SV%', 'Save Percentage')}
                ${sortTh('gaa', 'GAA', 'Goals Against Average')}
                ${sortTh('sv', 'SV', 'Saves')}
                ${sortTh('sa', 'SA', 'Shots Against')}
                ${sortTh('ga', 'GA', 'Goals Against')}
                ${sortTh('so', 'SO', 'Shutouts')}
              </tr>
            </thead>
            <tbody>
              ${rows.map(r => `<tr class="${r.isUserTeam ? 'ph-user' : ''}">
                <td>${r.rank}</td>
                <td><b>${r.num != null ? `<small class="ph-pnum">#${esc(r.num)}</small> ` : ''}${esc(r.name)}</b></td>
                <td class="ph-td-team"><img src="${this._crest(r.teamId)}" alt=""/> <span>${esc(r.teamShort)}</span></td>
                <td>${r.gpG || 0}</td>
                <td class="${curSort === 'w' ? 'ph-col-hi' : ''}">${r.w || 0}</td>
                <td>${r.l || 0}</td>
                <td>${r.otl || 0}</td>
                <td class="ph-col-hi"><b>${esc(r.svpctStr)}</b></td>
                <td class="${curSort === 'gaa' ? 'ph-col-hi' : ''}">${esc(r.gaaStr)}</td>
                <td>${r.sv || 0}</td>
                <td>${r.sa || 0}</td>
                <td>${r.ga || 0}</td>
                <td>${r.so || 0}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>` : '<p class="ph-note">No goalie statistics recorded yet — play or simulate a game to populate stats.</p>';
    }

    return `
      <div class="ph-subpanel">
        <div class="ph-filterbar">
          <div class="ph-filtergroup">
            ${this._btn('🏆 League Leaders', 'statsSection', 'leaders', `ph-sm ${sec === 'leaders' ? 'ph-on' : ''}`)}
            ${this._btn('⛸ All Skaters', 'statsSection', 'skaters', `ph-sm ${sec === 'skaters' ? 'ph-on' : ''}`)}
            ${this._btn('🥅 All Goalies', 'statsSection', 'goalies', `ph-sm ${sec === 'goalies' ? 'ph-on' : ''}`)}
          </div>
          ${L.isFranchise ? `<div class="ph-filtergroup">
            <span class="ph-flabel">Scope:</span>
            ${this._btn(L.kind === 'playoffs' ? `S${L.seasonNumber} Playoffs` : `Season ${L.seasonNumber}`, 'statsScope', 'season', `ph-sm ${scope === 'season' ? 'ph-on' : ''}`)}
            ${this._btn('🏛 All-Time Career', 'statsScope', 'career', `ph-sm ${scope === 'career' ? 'ph-on' : ''}`)}
          </div>` : ''}
          <div class="ph-filtergroup">
            <span class="ph-flabel">Team:</span>
            ${this._btn('All Teams', 'statsTeam', 'all', `ph-sm ${selTeam === 'all' ? 'ph-on' : ''}`)}
            ${hasUsers ? this._btn('🎮 My Team', 'statsTeam', 'user', `ph-sm ${selTeam === 'user' ? 'ph-on' : ''}`) : ''}
            ${selectedTeamObj ? `<img class="ph-filter-crest" src="${this._crest(selectedTeamObj.id)}" alt=""/>` : ''}
            <select id="phStatsTeamSelect" class="ph-select" data-nav ${this.mode === 'guest' ? 'disabled' : ''}>
              <option value="all" ${selTeam === 'all' ? 'selected' : ''}>All Teams (${optsSource.length})</option>
              ${hasUsers ? `<option value="user" ${selTeam === 'user' ? 'selected' : ''}>🎮 My Team(s)</option>` : ''}
              ${teamOpts}
            </select>
          </div>
        </div>
        ${bodyHtml}
      </div>`;
  }

  _renderLeagueRosters(m, L) {
    const history = L.franchiseHistory || [];
    const curReg = L.kind === 'playoffs' ? L.currentRegSummary : null;
    const selTeam = m.rosterTeamFilter || 'all';
    const allTeams = L.allTeamOptions || L.teamOptions || [];
    const hasUsers = (L.allUserTeamIds || L.userTeamIds || []).length > 0;
    const teamOpts = allTeams.map(t =>
      `<option value="${esc(t.id)}" ${selTeam === t.id ? 'selected' : ''}>${t.isUser ? '🎮 ' : ''}${esc(t.name)} (${esc(t.short)})</option>`
    ).join('');

    const historyHtml = history.length ? `
      <h3 class="ph-sec-heading">🏆 Franchise Championship &amp; Award History</h3>
      <div class="ph-table-wrap">
        <table class="ph-table ph-history-table">
          <thead>
            <tr>
              <th>Season</th>
              <th>🏆 Champion</th>
              <th>Runner-Up</th>
              <th>#1 Reg Season</th>
              <th>Scoring Leader</th>
              <th>Playoff MVP</th>
              <th>Top Goalie</th>
            </tr>
          </thead>
          <tbody>
            ${history.map(h => `<tr>
              <td><b>Season ${h.seasonNumber}</b></td>
              <td class="ph-td-team">${h.championTeamId ? `<img src="${this._crest(h.championTeamId)}" alt=""/>` : ''} <b>${esc(h.championName || '—')}</b>${h.finalSeriesScore ? ` <small class="ph-sub">(${esc(h.finalSeriesScore)})</small>` : ''}</td>
              <td class="ph-td-team">${h.runnerUpTeamId ? `<img src="${this._crest(h.runnerUpTeamId)}" alt=""/>` : ''} <span>${esc(h.runnerUpName || '—')}</span></td>
              <td>${h.regWinnerName ? `<b>${esc(h.regWinnerShort || h.regWinnerName)}</b> <small class="ph-sub">${esc(h.regWinnerRecord || '')}</small>` : '—'}</td>
              <td>${h.ptsLeader ? `<b>${esc(h.ptsLeader.name)}</b> <small class="ph-sub">(${esc(h.ptsLeader.teamShort)} • ${esc(h.ptsLeader.statLine)})</small>` : '—'}</td>
              <td>${h.playoffMvp ? `<b>${esc(h.playoffMvp.name)}</b> <small class="ph-sub">(${esc(h.playoffMvp.teamShort)} • ${esc(h.playoffMvp.statLine)})</small>` : '—'}</td>
              <td>${h.goalieLeader ? `<b>${esc(h.goalieLeader.name)}</b> <small class="ph-sub">(${esc(h.goalieLeader.teamShort)} • ${esc(h.goalieLeader.statLine)})</small>` : '—'}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>` : `<div class="ph-history-empty">🏆 Crown a Playoff Champion to enshrine Season ${L.seasonNumber || 1} in your Franchise Hall of Champions!${curReg && curReg.regWinnerName ? ` <em>(Season ${curReg.seasonNumber} #1 Seed: <b>${esc(curReg.regWinnerName)}</b> ${esc(curReg.regWinnerRecord || '')})</em>` : ''}</div>`;

    const regStandingsHtml = (L.kind === 'playoffs' && Array.isArray(L.regStandings) && L.regStandings.length) ? `
      <h3 class="ph-sec-heading" style="margin-top:12px">📋 Season ${L.seasonNumber || 1} Final Regular-Season Standings (Pre-Playoff Seeding)</h3>
      <div class="ph-table-wrap">
        <table class="ph-table ph-standings">
          <thead>
            <tr>
              <th>Seed</th>
              <th>Team</th>
              <th>GP</th>
              <th>W</th>
              <th>L</th>
              <th>OTL</th>
              <th title="Points Percentage: PTS / (2 × GP) — Primary Playoff Seeding Sort">P% ▾</th>
              <th title="Win Percentage: W / GP">Win%</th>
              <th>PTS</th>
              <th>GF</th>
              <th>GA</th>
              <th>DIFF</th>
            </tr>
          </thead>
          <tbody>
            ${L.regStandings.map(r => {
              const diffStr = r.diff > 0 ? `+${r.diff}` : String(r.diff || 0);
              const winPctStr = r.winPctStr || (r.gp > 0 ? League.formatPct3(r.w / r.gp) : '—');
              return `<tr class="${r.isUser ? 'ph-user' : ''}">
                <td>${r.rank}${r.qualified ? '' : ' <small class="ph-sub">(out)</small>'}</td>
                <td class="ph-td-team"><img src="${this._crest(r.teamId)}" alt=""/> <span>${esc(r.name)}</span></td>
                <td>${r.gp}</td><td>${r.w}</td><td>${r.l}</td><td>${r.otl}</td>
                <td class="ph-col-hi"><b>${esc(r.ptsPctStr || '—')}</b></td>
                <td>${esc(winPctStr)}</td>
                <td><b>${r.pts}</b></td>
                <td>${r.gf}</td><td>${r.ga}</td><td>${esc(diffStr)}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>` : '';

    const rosters = L.franchiseRosters || [];
    return `
      <div class="ph-subpanel">
        ${historyHtml}
        ${regStandingsHtml}
        <div class="ph-filterbar" style="margin-top:12px">
          <div class="ph-filtergroup">
            <span class="ph-flabel">👥 Active Franchise Rosters${L.hasFantasyDraft ? ' (🐍 Snake Fantasy Drafted)' : ''}:</span>
            ${this._btn(`All Teams (${allTeams.length})`, 'rosterTeam', 'all', `ph-sm ${selTeam === 'all' ? 'ph-on' : ''}`)}
            ${hasUsers ? this._btn('🎮 My Team(s)', 'rosterTeam', 'user', `ph-sm ${selTeam === 'user' ? 'ph-on' : ''}`) : ''}
            <select id="phRosterTeamSelect" class="ph-select" data-nav ${this.mode === 'guest' ? 'disabled' : ''}>
              <option value="all" ${selTeam === 'all' ? 'selected' : ''}>All Teams (${allTeams.length})</option>
              ${hasUsers ? `<option value="user" ${selTeam === 'user' ? 'selected' : ''}>🎮 My Team(s)</option>` : ''}
              ${teamOpts}
            </select>
          </div>
        </div>
        <div class="ph-roster-cards">
          ${rosters.map(t => `
            <div class="ph-rcard ${t.isUser ? 'ph-rcard-user' : ''}">
              <div class="ph-rcard-head">
                <img src="${this._crest(t.teamId)}" alt=""/>
                <div class="ph-rcard-title">
                  <b>${esc(t.name)}</b> ${t.isUser ? '<span class="ph-badge ph-badge-live">🎮 Human</span>' : ''}
                  <div class="ph-sub">${esc(t.short)} • Avg OVR <b>${t.avgOvr.toFixed(1)}</b></div>
                </div>
              </div>
              <ul class="ph-rcard-list">
                ${t.players.map(p => `<li>
                  <span class="ph-rpos ph-rpos-${esc(p.role)}">${esc(p.role)}</span>
                  <b>#${esc(p.num)} ${esc(p.name)}</b>
                  <span class="ph-rovr">${esc(p.overall)}</span>
                  ${p.draftPick ? `<em class="ph-rpick" title="Snake Fantasy Draft Round ${p.draftPick.round}, Pick #${p.draftPick.pickNumber}">🐍 R${p.draftPick.round} #${p.draftPick.pickNumber}</em>` : ''}
                </li>`).join('')}
              </ul>
            </div>`).join('')}
        </div>
      </div>`;
  }

  _renderLeague(m) {
    const L = m.league;
    if (!L) return '<p>No league loaded.</p>';
    const tab = ['overview', 'schedule', 'stats', 'rosters'].includes(m.leagueTab) ? m.leagueTab : 'overview';
    const recMap = L.recordByTeam || {};
    const playedLabel = pb => (pb === 'human' ? 'played' : (pb === 'spectated' ? '👁 watched' : 'sim'));
    const sNum = L.seasonNumber || 1;

    const gameRow = (g, detailed = false) => {
      const awayRec = detailed && recMap[g.away] ? `<small class="ph-grec">${esc(recMap[g.away])}</small>` : '';
      const homeRec = detailed && recMap[g.home] ? `<small class="ph-grec">${esc(recMap[g.home])}</small>` : '';
      const metaLine = (g.seriesNote || (detailed && g.firstStar))
        ? `<div class="ph-game-meta">${g.seriesNote ? `<span>${esc(g.seriesNote)}</span>` : ''}${detailed && g.sog ? `<span>${esc(g.sog)}</span>` : ''}${detailed && g.firstStar ? `<span class="ph-gstar">${esc(g.firstStar)}</span>` : ''}</div>`
        : '';
      const setBtn = (detailed && this.mode !== 'guest') ? this._btn('✏️ Set', 'openSetScore', g.id, 'ph-sm') : '';
      const actions = g.status === 'final'
        ? `<b>${esc(g.score)}</b> <em class="ph-pbadge ph-pbadge-${esc(g.playedBy || 'sim')}">${esc(playedLabel(g.playedBy))}</em>`
        : (g.isUser
            ? `${this._btn('▶ Play', 'playGame', g.id, 'ph-primary ph-sm')}${this._btn('👁 Spectate', 'spectateGame', g.id, 'ph-sm')}${this._btn('Sim', 'simGame', g.id, 'ph-sm')}${setBtn}`
            : `${this._btn('👁 Spectate', 'spectateGame', g.id, 'ph-sm ph-spectate')}${this._btn('Sim', 'simGame', g.id, 'ph-sm')}${setBtn}`);
      let setForm = '';
      if (detailed && g.status !== 'final' && m.editGameId === g.id && this.mode !== 'guest') {
        const awaySk = this._resolveLeagueTeamObj(g.away).players || [];
        const homeSk = this._resolveLeagueTeamObj(g.home).players || [];
        const skOpts = [...awaySk, ...homeSk]
          .filter(p => p && p.role !== 'G')
          .map(p => `<option value="${esc(p.name)}">${esc(p.name)}</option>`)
          .join('');
        setForm = `
          <div class="ph-setscore-form">
            <label>${esc(g.awayShort)} <input id="phSetAway_${esc(g.id)}" type="number" min="0" max="30" value="1" class="ph-setscore-num"/></label>
            <label>${esc(g.homeShort)} <input id="phSetHome_${esc(g.id)}" type="number" min="0" max="30" value="0" class="ph-setscore-num"/></label>
            <label class="ph-setscore-chk"><input id="phSetOt_${esc(g.id)}" type="checkbox"/> OT</label>
            <label>GWG <select id="phSetGwg_${esc(g.id)}" class="ph-select"><option value="">Auto</option>${skOpts}</select></label>
            <label>Clock <input id="phSetClock_${esc(g.id)}" type="text" value="00:30" class="ph-setscore-clk"/></label>
            ${this._btn('Save Result', 'saveSetScore', g.id, 'ph-primary ph-sm')}
            ${this._btn('Cancel', 'cancelSetScore', g.id, 'ph-sm')}
          </div>`;
      }
      return `<div class="ph-game ${g.isUser ? 'ph-usergame' : ''} ${detailed ? 'ph-game-wide' : ''}">
          <div class="ph-game-main">
            <img src="${this._crest(g.away)}" alt=""/>
            <span class="ph-gteam ${g.winnerTeamId && g.winnerTeamId === g.away ? 'ph-gwin' : ''}">${esc(detailed ? g.awayName : g.awayShort)}${awayRec}</span>
            <b class="ph-gat">@</b>
            <img src="${this._crest(g.home)}" alt=""/>
            <span class="ph-gteam ${g.winnerTeamId && g.winnerTeamId === g.home ? 'ph-gwin' : ''}">${esc(detailed ? g.homeName : g.homeShort)}${homeRec}</span>
            <span class="ph-game-act">${actions}</span>
          </div>
          ${metaLine}
          ${setForm}
        </div>`;
    };

    const standings = L.standings ? `<div class="ph-table-wrap"><table class="ph-table ph-standings">
        <thead><tr><th>#</th><th>Team</th><th>GP</th><th>W</th><th>L</th><th>OTL</th><th title="Points Percentage (Primary Sort)">P% ▾</th><th>PTS</th><th>GF</th><th>GA</th><th>DIFF</th><th>STRK</th></tr></thead>
        <tbody>
          ${L.standings.map(r => {
            const diffStr = r.diff > 0 ? `+${r.diff}` : String(r.diff || 0);
            return `<tr class="${r.isUser ? 'ph-user' : ''}">
              <td>${r.rank}</td>
              <td class="ph-td-team"><img src="${this._crest(r.teamId)}" alt=""/> <span>${esc(r.name)}</span></td>
              <td>${r.gp}</td><td>${r.w}</td><td>${r.l}</td><td>${r.otl}</td>
              <td class="ph-col-hi"><b>${esc(r.ptsPctStr || '—')}</b></td>
              <td><b>${r.pts}</b></td>
              <td>${r.gf}</td><td>${r.ga}</td><td>${esc(diffStr)}</td><td>${esc(r.streak)}</td>
            </tr>`;
          }).join('')}
        </tbody></table></div>` : '';

    const bracket = L.bracket ? `<div class="ph-bracket">${L.bracket.map(r => `<div class="ph-round"><div class="ph-round-name">${esc(r.name)}</div>${r.series.map(se => `
        <div class="ph-series ${se.status} ${se.isUserSeries ? 'ph-series-user' : ''}">
          <div class="${se.winner && se.winner === se.high ? 'ph-win' : ''}">${se.highSeedNum ? `<i>${se.highSeedNum}</i>` : ''}${se.high ? `<img src="${this._crest(se.high)}" alt=""/>` : ''}<span>${esc(se.highName)}</span><b>${se.status === 'bye' ? '' : se.hw}</b></div>
          <div class="${se.winner && se.winner === se.low ? 'ph-win' : ''}">${se.lowSeedNum ? `<i>${se.lowSeedNum}</i>` : ''}${se.low ? `<img src="${this._crest(se.low)}" alt=""/>` : ''}<span>${esc(se.lowName)}</span><b>${se.status === 'bye' ? '' : se.lw}</b></div>
          ${se.nextGameId ? `<div class="ph-series-act"><span>G${se.nextGameNum}</span>${se.isUserSeries ? this._btn('▶ Play', 'playGame', se.nextGameId, 'ph-primary ph-xs') : ''}${this._btn('👁 Watch', 'spectateGame', se.nextGameId, 'ph-xs ph-spectate')}${this._btn('Sim', 'simGame', se.nextGameId, 'ph-xs')}</div>` : ''}
        </div>`).join('')}</div>`).join('')}</div>` : '';

    const quickLeaders = `
      <div class="ph-leaders-head">
        <h3>🏆 ${L.kind === 'playoffs' ? `Season ${sNum} Playoff Leaders` : `Season ${sNum} League Leaders`}</h3>
        ${this._btn('📊 Full Stats & Career Leaders ▸', 'leagueTab', 'stats', 'ph-sm')}
      </div>
      <div class="ph-leaders-grid ph-leaders-grid-4">
        ${this._renderLeaderCard('Points', L.leaders.pts, 'PTS')}
        ${this._renderLeaderCard('Goals', L.leaders.g, 'G')}
        ${this._renderLeaderCard('Assists', L.leaders.a, 'A')}
        ${this._renderLeaderCard('Save %', L.leaders.svpct, 'SV%')}
      </div>`;

    const poStatus = L.playoffStatus;
    const showElimBanner = Boolean(L.kind === 'playoffs' && poStatus && poStatus.allEliminated && !L.complete);
    const elimTeamsHtml = showElimBanner
      ? (poStatus.eliminatedTeams || []).map(t =>
          `<span class="ph-elim-team"><img src="${this._crest(t.id)}" alt=""/> <b>${esc(t.name)}</b>${t.missed ? ' <em>(missed playoffs)</em>' : ''}</span>`
        ).join(' ')
      : '';
    const elimBanner = showElimBanner ? `
      <div class="ph-elim-banner">
        <div>
          <strong>👀 Following Remaining Playoffs:</strong> ${elimTeamsHtml} ${(poStatus.eliminatedTeams || []).every(x => x.missed) ? 'did not qualify for the bracket' : 'has been eliminated'} — you can still <b>👁 Spectate</b> any playoff game live, simulate day-by-day, or crown a champion and launch <b>Season ${sNum + 1}</b>!
        </div>
      </div>` : '';

    const overviewBody = `
      <div class="ph-league-grid">
        <div class="ph-col">
          <div class="ph-col-head">
            <h3>${L.day != null ? `Day ${L.day}` : 'Complete'}</h3>
            ${this._btn('📅 Full Schedule ▸', 'leagueTab', 'schedule', 'ph-sm')}
          </div>
          ${L.dayGames.map(g => gameRow(g, false)).join('') || '<p class="ph-note">No games remaining.</p>'}
          ${L.nextUserGame && !L.dayGames.some(g => g.id === L.nextUserGame.id) ? `<h4>Next game for your team (Day ${L.nextUserGame.day})</h4>${gameRow(L.nextUserGame, false)}` : ''}
          <h4>Recent results</h4>
          ${L.recent.map(g => gameRow(g, false)).join('') || '<p class="ph-note">—</p>'}
        </div>
        <div class="ph-col ph-col-wide">${standings}${bracket}${quickLeaders}</div>
      </div>`;

    const historyCount = (L.franchiseHistory || []).length;
    const rostersTabLabel = historyCount > 0
      ? `👥 Rosters & History (🏆×${historyCount})`
      : (L.hasFantasyDraft ? '👥 Drafted Rosters & History' : '👥 Rosters & History');

    let tabBody = overviewBody;
    if (tab === 'schedule') tabBody = this._renderLeagueSchedule(m, L, gameRow);
    else if (tab === 'stats') tabBody = this._renderLeagueStats(m, L);
    else if (tab === 'rosters') tabBody = this._renderLeagueRosters(m, L);

    return `
      <div class="ph-league">
        <div class="ph-league-head">
          <h2>${esc(L.name)} <span class="ph-sub">${esc((L.summary && L.summary.label) || (L.kind === 'playoffs' ? 'Playoffs' : `Season ${sNum}`))}${L.hasFantasyDraft ? ' • 🐍 Fantasy Draft' : ''}</span></h2>
          <div class="ph-row ph-wrap">
            ${L.complete ? '' : this._btn('Sim day', 'simDay')}
            ${!L.complete && L.nextUserGame ? this._btn('Sim to my next game', 'simToUser') : ''}
            ${!L.complete && L.kind === 'playoffs' ? this._btn(`Sim ${esc((poStatus && poStatus.activeRoundName) || 'round')}`, 'simRound') : ''}
            ${L.complete ? '' : this._btn(L.kind === 'playoffs' ? 'Sim rest of playoffs' : 'Sim rest of season', 'simAll')}
            ${L.kind === 'season' && L.complete ? `${this._btn(`🏆 Start Season ${sNum} Playoffs ▸`, 'toPlayoffs', '', 'ph-primary')}${this._btn('🎯 Custom Playoff Seeding', 'openFranchisePlayoffSetup')}` : ''}
            ${L.kind === 'playoffs' && L.complete ? this._btn(`🏒 Start Season ${sNum + 1} ▸`, 'nextSeason', '', 'ph-primary') : ''}
            ${this._btn('Save a copy', 'saveAs')}
            ${this.mode !== 'guest' ? this._btn('⬇ Export .json', 'exportCurrentSave') : ''}
            ${this._btn('Main menu', 'nav', 'home')}
          </div>
        </div>
        <div class="ph-tabs">
          ${this._btn('🏠 Overview', 'leagueTab', 'overview', `ph-tab ${tab === 'overview' ? 'ph-tab-on' : ''}`)}
          ${this._btn(`📅 Schedule (${L.finalsCount || 0}/${L.totalGames || 0})`, 'leagueTab', 'schedule', `ph-tab ${tab === 'schedule' ? 'ph-tab-on' : ''}`)}
          ${this._btn('📊 Statistics & Leaders', 'leagueTab', 'stats', `ph-tab ${tab === 'stats' ? 'ph-tab-on' : ''}`)}
          ${this._btn(rostersTabLabel, 'leagueTab', 'rosters', `ph-tab ${tab === 'rosters' ? 'ph-tab-on' : ''}`)}
        </div>
        ${L.champion ? `<div class="ph-champ">
          <div>${L.championId ? `<img class="ph-champ-crest" src="${this._crest(L.championId)}" alt=""/> ` : ''}🏆 ${esc(L.champion)} are ${L.isFranchise ? `Season ${sNum} ` : ''}Champions!</div>
          ${this._btn(`🏒 Advance Franchise to Season ${sNum + 1} ▸`, 'nextSeason', '', 'ph-primary ph-sm')}
        </div>` : ''}
        ${elimBanner}
        ${tabBody}
      </div>`;
  }

  _renderSettings(m) {
    const s = m.settings || this.settings;
    const localImm = this.settings.immersive !== false;
    const localBooth = BOOTH_LABELS[this.settings.booth || 'voice'] || BOOTH_LABELS.voice;
    const sfx = this.api && this.api.sfx;
    const musicOn = Boolean(sfx && sfx.enabled && sfx.musicEnabled);
    const trackTitle = (sfx && typeof sfx.getCurrentMenuTrackTitle === 'function') ? sfx.getCurrentMenuTrackTitle() : 'Kingdoms on Ice';
    const isFs = Boolean(typeof document !== 'undefined' && document.fullscreenElement);
    const onOff = v => (v ? 'On' : 'Off');
    return `
      <div class="ph-settings">
        <h2>Settings</h2>
        <div class="ph-row ph-wrap">
          ${this._btn(isFs ? '✕ Exit Full Screen' : '⛶ Full Screen', 'toggleFullscreen')}
          ${this._btn(`🖥 Screen mode: ${localImm ? 'Full Arena + Score Overlay' : 'Classic Panels'}`, 'toggleImmersive')}
          ${this._btn(`🎙 Commentary: ${esc(localBooth)}`, 'cycleBooth')}
          ${this._btn(`🎵 Menu Music: ${musicOn ? `On (${esc(trackTitle)})` : 'Off'}`, 'toggleMenuMusic')}
          ${musicOn ? this._btn('⏭ Next Menu Song (Synced)', 'nextMusicTrack') : ''}
          ${this._btn(`⏱ Game length: ${esc((GAME_LENGTHS[s.gameLength] || GAME_LENGTHS.broadcast20).label)}`, 'setting', 'gameLength')}
          ${this._btn(`🤪 Craziness: ${esc(CRAZINESS_LABELS[s.craziness ?? 2])}`, 'setting', 'craziness')}
          ${this._btn(`Overtime: ${s.overtime ? 'Sudden death' : 'Allow ties'}`, 'setting', 'overtime')}
          ${this._btn(`🎥 Camera: ${esc(s.camera === 'game' ? 'Game cam' : s.camera === 'action' ? 'Action' : 'Broadcast')}`, 'setting', 'camera')}
          ${this._btn(`Pre-game show: ${onOff(s.pregame)}`, 'setting', 'pregame')}
          ${this._btn(`Goal replays: ${onOff(s.replays)}`, 'setting', 'replays')}
          ${this._btn(`Cutscenes: ${onOff(s.cutscenes)}`, 'setting', 'cutscenes')}
          ${this._btn(`Playoff teams in Franchise: ${s.playoffTeams}`, 'setting', `playoffTeams|${s.playoffTeams === 8 ? 4 : s.playoffTeams === 4 ? 16 : 8}`)}
          ${this._btn(`Playoff series: best of ${s.seriesLength}`, 'setting', `seriesLength|${s.seriesLength === 7 ? 5 : s.seriesLength === 5 ? 3 : s.seriesLength === 3 ? 1 : 7}`)}
        </div>
        <p class="ph-note"><b>Craziness:</b> 0 = Regular penalties only • 1 = +10-minute Majors &amp; breaking apart / House-of-Healing comeback • 2 = +Big Ben glass crash &amp; The RingDudes fan invasion.</p>
        <p class="ph-note">Online games skip the pre-game show. Menu music, instant replays, cutscenes, and announcer voices play synchronized for everyone (click anywhere on the page once after joining so your browser unlocks audio); cutscenes skip once more than 50% of players press Start / A.</p>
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
    const sfx = this.api && this.api.sfx;
    const musicOn = Boolean(sfx && sfx.enabled && sfx.musicEnabled);
    const trackTitle = (sfx && typeof sfx.getCurrentMenuTrackTitle === 'function') ? sfx.getCurrentMenuTrackTitle() : 'Kingdoms on Ice';
    const isFs = Boolean(typeof document !== 'undefined' && document.fullscreenElement);
    const isPractice = Boolean((m && m.matchKind === 'practice') || (this.match && this.match.kind === 'practice'));
    const ps = (m && m.practiceSetup) || this.model.practiceSetup || { freeClock: true, noPenalties: true, craziness: 0 };
    return `
      <div class="ph-pause">
        <h2>${isPractice ? 'Practice Paused' : 'Paused'}</h2>
        <div class="ph-col-narrow">
          ${this._btn('▶ Resume', 'resume', '', 'ph-primary')}
          ${isPractice ? this._btn('👥 Activate / Deactivate Players &amp; Teams', 'changeControls') : ''}
          ${isPractice ? this._btn('🎯 Give My Team the Puck', 'practiceGivePuck') : ''}
          ${isPractice ? this._btn('🏒 Center Ice Faceoff', 'practiceFaceoff') : ''}
          ${isPractice ? this._btn('🔄 Reset Score &amp; Shots (0–0)', 'practiceResetScore') : ''}
          ${this._btn(isFs ? '✕ Exit Full Screen' : '⛶ Full Screen', 'toggleFullscreen')}
          ${this._btn(`🖥 Screen: ${localImm ? 'Full Arena + Score Overlay' : 'Classic Panels'}`, 'toggleImmersive')}
          ${this._btn(`🎙 Commentary: ${esc(localBooth)}`, 'cycleBooth')}
          ${this._btn(`🎵 Menu Music: ${musicOn ? `On (${esc(trackTitle)})` : 'Off'}`, 'toggleMenuMusic')}
          ${isPractice ? '' : this._btn('🎮 Change sides / locked players', 'changeControls')}
          ${this._btn(`🎥 Camera: ${esc((m.settings || this.settings).camera)}`, 'setting', 'camera')}
          ${isPractice
            ? `${this._btn(`⚖️ Penalties: ${ps.noPenalties ? 'Off' : 'On'}`, 'togglePracticePenalties')}
               ${this._btn(`🤪 Craziness: ${esc(CRAZINESS_SHORT[ps.craziness ?? 0])}`, 'cyclePracticeCraziness')}`
            : this._btn(`🤪 Craziness: ${esc(CRAZINESS_SHORT[(m.settings || this.settings).craziness ?? 2])}`, 'setting', 'craziness')}
          ${isPractice && ps.freeClock ? '' : this._btn('⏩ Sim to end of game', 'simToEnd')}
          ${this._btn('✖ Quit to menu', 'quitMatch', '', 'ph-danger')}
        </div>
        <div class="ph-controls ph-controls-compact">
          <table class="ph-table">${PAD_HELP.slice(0, 11).map(([k, v]) => `<tr><td><b>${esc(k)}</b></td><td>${esc(v)}</td></tr>`).join('')}</table>
        </div>
      </div>`;
  }
}
