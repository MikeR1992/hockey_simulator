// ============================================================================
// game/saves.js — Save-slot store (server API with localStorage fallback)
// ============================================================================
// API
//   const store = new SaveStore({ baseUrl = '', storage = globalThis.localStorage, fetchImpl = fetch });
//   await store.init()               -> 'server' | 'local'   (GET /api/server-info must return {ok:true})
//   store.backend                    -> 'server' | 'local'
//   await store.list()               -> [{slug, name, kind, updatedAt, summary}] newest first
//   await store.load(slug)           -> save object | null
//   await store.save(saveObj)        -> saveObj (sets updatedAt; slugifies/validates slug)
//   await store.remove(slug)         -> true
//   await store.exists(slug)         -> boolean
//   await store.uniqueSlug(name)     -> slug not used by any existing save
//   await store.duplicate(slug, newName) -> new save object (deep copy, new unique slug,
//                                           new name, createdAt/updatedAt now), already saved
//   store.exportToFile(saveObj)      -> triggers a .json download (browser only)
//   await store.importFromFile(file) -> parsed save (validated, given a unique slug if taken,
//                                       saved to the store) — accepts File/Blob or JSON string
//   SaveStore.validate(obj)          -> throws if obj is not a version-1 season/playoffs save
//
// Server endpoints: GET /api/saves, GET|PUT|DELETE /api/saves/<slug>
// Local keys: `hsim_save_<slug>` (full JSON) + `hsim_saves_index` (array of list entries)

import { slugify, uniqueSlug, SAVE_VERSION, migrateSave } from './league.js';

export const SLUG_RE = /^[a-z0-9][a-z0-9_-]{0,63}$/;
const LOCAL_PREFIX = 'hsim_save_';
const LOCAL_INDEX = 'hsim_saves_index';

const clone = (v) => JSON.parse(JSON.stringify(v));

function memoryStorage() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); }
  };
}

function listEntry(obj) {
  return {
    slug: obj.slug,
    name: obj.name ?? obj.slug,
    kind: obj.kind ?? null,
    updatedAt: obj.updatedAt ?? null,
    summary: obj.summary ?? null
  };
}

const ts = (v) => (typeof v === 'number' ? v : (Date.parse(v) || 0));

export class SaveStore {
  constructor({ baseUrl = '', storage, fetchImpl } = {}) {
    this.baseUrl = String(baseUrl || '').replace(/\/+$/, '');
    let st = storage;
    if (!st) {
      try { st = globalThis.localStorage; } catch (_) { st = null; }
    }
    this.storage = st || memoryStorage();
    this.fetch = fetchImpl || (typeof fetch !== 'undefined' ? fetch.bind(globalThis) : null);
    this.backend = 'local';
    this.serverInfo = null;
  }

  async init() {
    this.backend = 'local';
    if (!this.fetch) return this.backend;
    try {
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = ctrl ? setTimeout(() => ctrl.abort(), 3000) : null;
      const res = await this.fetch(`${this.baseUrl}/api/server-info`, { cache: 'no-store', signal: ctrl ? ctrl.signal : undefined });
      if (timer) clearTimeout(timer);
      if (res.ok) {
        const info = await res.json();
        if (info && info.ok === true) {
          this.serverInfo = info;
          this.backend = 'server';
          try { await this._syncLocalToServer(); } catch (_) { /* best effort */ }
        }
      }
    } catch (_) {
      this.backend = 'local';
    }
    return this.backend;
  }

  static validate(obj) {
    if (!obj || typeof obj !== 'object') throw new Error('Save is not an object');
    if (obj.version !== undefined && obj.version !== null) {
      if (!Number.isInteger(obj.version) || obj.version < 1 || obj.version > SAVE_VERSION + 2) {
        throw new Error(`Unsupported save version: ${obj.version}`);
      }
    }
    if (obj.kind !== 'season' && obj.kind !== 'playoffs') throw new Error(`Unknown save kind: ${obj.kind}`);
    if (!Array.isArray(obj.schedule) || !obj.teams || typeof obj.teams !== 'object') throw new Error('Save is missing schedule/teams');
    migrateSave(obj);
    return true;
  }

  // ---------------- server helpers ----------------
  async _api(path, init = {}) {
    const res = await this.fetch(`${this.baseUrl}${path}`, { cache: 'no-store', ...init });
    let body = null;
    try { body = await res.json(); } catch (_) { body = null; }
    return { status: res.status, ok: res.ok, body };
  }

  // ---------------- local helpers & mirror sync ----------------
  _readIndex() {
    try {
      const arr = JSON.parse(this.storage.getItem(LOCAL_INDEX) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (_) { return []; }
  }

  _writeIndex(arr) {
    this.storage.setItem(LOCAL_INDEX, JSON.stringify(arr));
  }

  _mirrorToLocal(saveObj, jsonStr = null) {
    try {
      const json = jsonStr || JSON.stringify(saveObj);
      this.storage.setItem(LOCAL_PREFIX + saveObj.slug, json);
      const idx = this._readIndex().filter(e => e.slug !== saveObj.slug);
      idx.push(listEntry(saveObj));
      this._writeIndex(idx);
    } catch (_) {
      // Best-effort browser mirror when server is primary backend
    }
  }

  _removeFromLocal(slug) {
    try {
      this.storage.removeItem(LOCAL_PREFIX + slug);
      this._writeIndex(this._readIndex().filter(e => e.slug !== slug));
    } catch (_) { /* ignore */ }
  }

  _isLocalNewer(localObj, srvObj) {
    if (!localObj) return false;
    if (!srvObj) return true;
    const localFinals = Array.isArray(localObj.schedule)
      ? localObj.schedule.filter(g => g && g.status === 'final').length
      : -1;
    const srvFinals = Array.isArray(srvObj.schedule)
      ? srvObj.schedule.filter(g => g && g.status === 'final').length
      : (srvObj.summary && typeof srvObj.summary.played === 'number' ? srvObj.summary.played : -1);
    if (localFinals >= 0 && srvFinals >= 0 && localFinals !== srvFinals) {
      return localFinals > srvFinals;
    }
    return ts(localObj.updatedAt) > ts(srvObj.updatedAt);
  }

  async _syncLocalToServer(serverList = null) {
    if (this.backend !== 'server') return serverList;
    const localIdx = this._readIndex();
    if (!localIdx.length) return serverList;
    let srv = serverList;
    if (!srv) {
      const { ok, body } = await this._api('/api/saves');
      if (!ok || !body || !body.ok) return null;
      srv = body.saves || [];
    }
    const srvBySlug = new Map(srv.map(s => [s.slug, s]));
    let pushed = false;
    for (const entry of localIdx) {
      const slug = entry && entry.slug;
      if (!SLUG_RE.test(String(slug || ''))) continue;
      const raw = this.storage.getItem(LOCAL_PREFIX + slug);
      if (!raw) continue;
      let localObj;
      try {
        localObj = JSON.parse(raw);
        SaveStore.validate(localObj);
      } catch (_) { continue; }
      const srvEntry = srvBySlug.get(slug);
      if (this._isLocalNewer(localObj, srvEntry)) {
        const { ok } = await this._api(`/api/saves/${encodeURIComponent(slug)}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(localObj)
        });
        if (ok) pushed = true;
      }
    }
    if (pushed) {
      const { ok, body } = await this._api('/api/saves');
      if (ok && body && body.ok) return body.saves || [];
    }
    return srv;
  }

  // ---------------- public API ----------------
  async list() {
    let saves;
    if (this.backend === 'server') {
      try {
        const { ok, body } = await this._api('/api/saves');
        if (!ok || !body || !body.ok) throw new Error((body && body.error) || 'Failed to list saves');
        saves = (await this._syncLocalToServer(body.saves || [])) || (body.saves || []);
      } catch (_) {
        saves = this._readIndex();
      }
    } else {
      saves = this._readIndex();
    }
    return saves.slice().sort((a, b) => ts(b.updatedAt) - ts(a.updatedAt));
  }

  async load(slug) {
    if (!SLUG_RE.test(String(slug || ''))) return null;
    let localObj = null;
    const localRaw = this.storage.getItem(LOCAL_PREFIX + slug);
    if (localRaw) {
      try { localObj = migrateSave(JSON.parse(localRaw)); } catch (_) { localObj = null; }
    }

    if (this.backend === 'server') {
      let status = 0, ok = false, body = null;
      try {
        ({ status, ok, body } = await this._api(`/api/saves/${encodeURIComponent(slug)}`));
      } catch (_) {
        if (localObj) return localObj;
        throw new Error(`Failed to load save ${slug}`);
      }
      if (status === 404) {
        if (!localObj) return null;
        try {
          await this._api(`/api/saves/${encodeURIComponent(slug)}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(localObj)
          });
        } catch (_) { /* best effort */ }
        return localObj;
      }
      if (!ok) {
        if (localObj) return localObj;
        throw new Error((body && body.error) || `Failed to load save ${slug}`);
      }
      const migrated = migrateSave(body);
      if (localObj && this._isLocalNewer(localObj, migrated)) {
        try {
          await this._api(`/api/saves/${encodeURIComponent(slug)}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(localObj)
          });
        } catch (_) { /* best effort */ }
        return localObj;
      }
      this._mirrorToLocal(migrated);
      return migrated;
    }
    return localObj;
  }

  async exists(slug) {
    const all = await this.list();
    return all.some(s => s.slug === slug);
  }

  async uniqueSlug(name) {
    const all = await this.list();
    return uniqueSlug(name, all.map(s => s.slug));
  }

  async save(saveObj) {
    SaveStore.validate(saveObj);
    if (!SLUG_RE.test(String(saveObj.slug || ''))) saveObj.slug = slugify(saveObj.slug || saveObj.name);
    saveObj.updatedAt = new Date().toISOString();
    const json = JSON.stringify(saveObj);
    if (this.backend === 'server') {
      // Synchronously persist to browser localStorage FIRST so even an immediate tab reload
      // or transient server disconnect during post-game cutscenes never loses a completed game!
      this._mirrorToLocal(saveObj, json);
      try {
        const { ok, body } = await this._api(`/api/saves/${encodeURIComponent(saveObj.slug)}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: json
        });
        if (!ok || !body || !body.ok) {
          console.warn('[SaveStore] Server PUT failed; game preserved in localStorage mirror for next sync:', body && body.error);
        }
      } catch (err) {
        console.warn('[SaveStore] Server unreachable during save; game preserved in localStorage mirror for next sync:', err);
      }
      return saveObj;
    }
    try {
      this.storage.setItem(LOCAL_PREFIX + saveObj.slug, json);
    } catch (err) {
      throw new Error(`Browser storage is full or unavailable (${err && err.name ? err.name : err}). Export the save to a file instead.`);
    }
    const idx = this._readIndex().filter(e => e.slug !== saveObj.slug);
    idx.push(listEntry(saveObj));
    this._writeIndex(idx);
    return saveObj;
  }

  async remove(slug) {
    if (!SLUG_RE.test(String(slug || ''))) return false;
    if (this.backend === 'server') {
      const { ok, body } = await this._api(`/api/saves/${encodeURIComponent(slug)}`, { method: 'DELETE' });
      if (!ok) throw new Error((body && body.error) || 'Failed to delete save');
      this._removeFromLocal(slug);
      return true;
    }
    this._removeFromLocal(slug);
    return true;
  }

  async duplicate(slug, newName) {
    const src = await this.load(slug);
    if (!src) throw new Error(`Save not found: ${slug}`);
    const copy = clone(src);
    copy.name = newName || `${src.name} (copy)`;
    copy.slug = await this.uniqueSlug(copy.name);
    copy.createdAt = new Date().toISOString();
    copy.duplicatedFrom = slug;
    return this.save(copy);
  }

  exportToFile(saveObj) {
    if (typeof document === 'undefined' || typeof Blob === 'undefined') {
      throw new Error('exportToFile is only available in a browser');
    }
    const blob = new Blob([JSON.stringify(saveObj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${saveObj.slug || slugify(saveObj.name)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async importFromFile(file) {
    let text;
    if (typeof file === 'string') text = file;
    else if (file && typeof file.text === 'function') text = await file.text();
    else throw new Error('importFromFile expects a File/Blob or JSON string');
    let obj;
    try { obj = JSON.parse(text); } catch (_) { throw new Error('File is not valid JSON'); }
    SaveStore.validate(obj);
    const base = SLUG_RE.test(String(obj.slug || '')) ? obj.slug : slugify(obj.name);
    obj.slug = (await this.exists(base)) ? await this.uniqueSlug(base) : base;
    return this.save(obj);
  }
}
