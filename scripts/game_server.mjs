#!/usr/bin/env node
// Hockey Simulator — zero-dependency game server (Node >= 18, node: built-ins only).
//
//  * Serves the repo root as static files ('/' -> index.html).
//  * /api/tts*        -> neural commentary voices: proxied to MEHL_TTS_URL (default
//                        http://127.0.0.1:8001/api/tts) when the MEHL server runs, else
//                        served by the built-in Piper sidecar (scripts/tts_sidecar.py).
//  * /api/server-info -> addresses / URLs to share with friends.
//  * /api/saves[/slug]-> JSON save files in <repo>/saves/.
//  * /ws              -> hand-rolled RFC6455 WebSocket relay (one host, many guests).
//
// Usage:  node scripts/game_server.mjs        (env PORT, default 8080)

import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const LEGACY_REPO_SAVES_DIR = path.join(ROOT, 'saves');

function resolvePersistentSavesDir() {
  if (process.env.HSIM_SAVES_DIR && String(process.env.HSIM_SAVES_DIR).trim()) {
    return path.resolve(String(process.env.HSIM_SAVES_DIR).trim());
  }
  if (process.platform === 'win32') {
    const appData = process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming');
    return path.join(appData, 'HockeySimulator', 'saves');
  }
  return path.join(os.homedir(), '.hockey_simulator', 'saves');
}

const SAVES_DIR = resolvePersistentSavesDir();
const PORT = parseInt(process.env.PORT || '8080', 10) || 8080;
const TTS_URL = (process.env.MEHL_TTS_URL || 'http://127.0.0.1:8001/api/tts').replace(/\/+$/, '');
const TTS_TIMEOUT_MS = parseInt(process.env.TTS_TIMEOUT_MS || '4000', 10);

const MAX_WS_MESSAGE = 8 * 1024 * 1024;
const MAX_SAVE_BYTES = 25 * 1024 * 1024;
const BACKPRESSURE_BYTES = 2 * 1024 * 1024;
const PING_INTERVAL_MS = 1000;
const PRESENCE_INTERVAL_MS = 2000;
const PONG_TIMEOUT_MS = parseInt(process.env.PONG_TIMEOUT_MS || '45000', 10) || 45000;
const SLUG_RE = /^[a-z0-9][a-z0-9_-]{0,63}$/;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.bin': 'application/octet-stream',
  '.wasm': 'application/wasm',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};
const NO_CACHE_EXT = new Set(['.html', '.js', '.mjs', '.css', '.json']);

// ---------------------------------------------------------------------------
// Network helpers
// ---------------------------------------------------------------------------

function listAddresses() {
  const out = [];
  const ifaces = os.networkInterfaces();
  for (const [iface, list] of Object.entries(ifaces)) {
    for (const a of list || []) {
      const fam = typeof a.family === 'number' ? (a.family === 4 ? 'IPv4' : 'IPv6') : a.family;
      if (fam !== 'IPv4') continue;
      let kind = 'lan';
      if (a.internal || a.address.startsWith('127.')) kind = 'loopback';
      else if (a.address.startsWith('26.')) kind = 'radmin';
      out.push({ address: a.address, iface, family: 'IPv4', kind });
    }
  }
  const order = { radmin: 0, lan: 1, loopback: 2 };
  out.sort((x, y) => order[x.kind] - order[y.kind]);
  return out;
}

function shareUrls() {
  const urls = [{ label: 'On this PC', url: `http://localhost:${PORT}/?play=1` }];
  for (const a of listAddresses()) {
    if (a.kind === 'loopback') continue;
    urls.push({
      label: a.kind === 'radmin' ? `Radmin VPN — share this with friends (${a.iface})` : `LAN (${a.iface})`,
      url: `http://${a.address}:${PORT}/?play=1`,
    });
  }
  return urls;
}

function isLoopbackAddr(addr) {
  if (!addr) return false;
  return addr === '127.0.0.1' || addr === '::1' || addr === '::ffff:127.0.0.1' || addr.startsWith('127.') || addr.startsWith('::ffff:127.');
}

// ---------------------------------------------------------------------------
// HTTP helpers
// ---------------------------------------------------------------------------

function sendJson(res, status, obj) {
  const body = Buffer.from(JSON.stringify(obj));
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': body.length,
    'Cache-Control': 'no-cache',
  });
  res.end(res.req.method === 'HEAD' ? undefined : body);
}

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    let failed = false;
    req.on('data', (c) => {
      if (failed) return;
      size += c.length;
      if (size > limit) {
        failed = true;
        const err = new Error('Payload too large');
        err.status = 413;
        reject(err);
        req.resume();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => { if (!failed) resolve(Buffer.concat(chunks)); });
    req.on('error', (e) => { if (!failed) { failed = true; reject(e); } });
  });
}

// ---------------------------------------------------------------------------
// Static files
// ---------------------------------------------------------------------------

async function serveStatic(req, res, pathname) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD', 'Content-Type': 'text/plain' });
    return res.end('Method Not Allowed');
  }
  let decoded;
  try { decoded = decodeURIComponent(pathname); } catch { decoded = null; }
  if (decoded == null || decoded.includes('\0')) return notFound(res, 400, 'Bad Request');
  if (decoded === '/' || decoded === '') decoded = '/index.html';
  const segs = decoded.split(/[\\/]+/);
  if (segs.some((s) => s === '..')) return notFound(res, 403, 'Forbidden');
  const filePath = path.resolve(ROOT, '.' + path.posix.normalize(decoded.replace(/\\/g, '/')));
  if (filePath !== ROOT && !filePath.startsWith(ROOT + path.sep)) return notFound(res, 403, 'Forbidden');
  let st;
  try {
    st = await fsp.stat(filePath);
    if (st.isDirectory()) {
      const idx = path.join(filePath, 'index.html');
      st = await fsp.stat(idx);
      return sendFile(req, res, idx, st);
    }
  } catch {
    return notFound(res, 404, 'Not Found');
  }
  if (!st.isFile()) return notFound(res, 404, 'Not Found');
  return sendFile(req, res, filePath, st);
}

function sendFile(req, res, filePath, st) {
  const ext = path.extname(filePath).toLowerCase();
  const noCache = NO_CACHE_EXT.has(ext);
  const headers = {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Accept-Ranges': 'bytes',
  };
  if (noCache) {
    headers['Cache-Control'] = 'no-store, no-cache, must-revalidate, max-age=0';
    headers['Pragma'] = 'no-cache';
    headers['Expires'] = '0';
  } else {
    headers['Last-Modified'] = st.mtime.toUTCString();
  }

  const rangeHeader = req.headers.range;
  if (rangeHeader && st.size > 0) {
    const m = /^bytes=(\d*)-(\d*)$/i.exec(String(rangeHeader).trim());
    if (m) {
      let start = m[1] !== '' ? parseInt(m[1], 10) : 0;
      let end = m[2] !== '' ? parseInt(m[2], 10) : st.size - 1;
      if (m[1] === '' && m[2] !== '') {
        start = Math.max(0, st.size - parseInt(m[2], 10));
        end = st.size - 1;
      }
      if (Number.isFinite(start) && Number.isFinite(end) && start >= 0 && start <= end && start < st.size) {
        end = Math.min(end, st.size - 1);
        headers['Content-Range'] = `bytes ${start}-${end}/${st.size}`;
        headers['Content-Length'] = end - start + 1;
        res.writeHead(206, headers);
        if (req.method === 'HEAD') return res.end();
        const stream = fs.createReadStream(filePath, { start, end });
        stream.on('error', () => res.destroy());
        stream.pipe(res);
        return;
      }
    }
    res.writeHead(416, { 'Content-Range': `bytes */${st.size}` });
    return res.end();
  }

  headers['Content-Length'] = st.size;
  res.writeHead(200, headers);
  if (req.method === 'HEAD') return res.end();
  const stream = fs.createReadStream(filePath);
  stream.on('error', () => res.destroy());
  stream.pipe(res);
}

function notFound(res, status, msg) {
  res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end(res.req.method === 'HEAD' ? undefined : msg);
}

// ---------------------------------------------------------------------------
// /api/tts — neural commentary voices (Halbarad + Bilbo, Piper TTS)
//
//  1. If the MEHL server is running (MEHL_TTS_URL), proxy to it.
//  2. Otherwise auto-start the built-in sidecar scripts/tts_sidecar.py
//     (same voices & settings as MEHL). If Python has no piper-tts, a private
//     venv is created in <repo>/.tts/venv and piper-tts is installed there once.
// ---------------------------------------------------------------------------

import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const TTS_DIR = path.join(ROOT, '.tts');
const TTS_SIDECAR = path.join(ROOT, 'scripts', 'tts_sidecar.py');
const LOCAL_TTS_ENABLED = process.env.HSIM_LOCAL_TTS !== '0';
const FORCE_NATIVE_PIPER = process.env.HSIM_FORCE_NATIVE_PIPER === '1';
const VOICE_CACHE_DIR = process.env.MEHL_PIPER_VOICES_DIR
  ? path.resolve(process.env.MEHL_PIPER_VOICES_DIR)
  : path.join(os.homedir(), '.cache', 'mehl_piper_voices');
const HF_VOICE_BASE = 'https://huggingface.co/rhasspy/piper-voices/resolve/main';
const PIPER_RELEASE_BASE = 'https://github.com/rhasspy/piper/releases/download/2023.11.14-2';

const SPEAKER_CONFIGS = {
  pbp: {
    voiceName: 'en_US-ryan-medium',
    hfPath: 'en/en_US/ryan/medium',
    displayName: 'Halbarad',
    role: 'Play-by-Play',
    lengthScale: 0.84,
    noiseScale: 0.667,
    noiseW: 0.80,
  },
  color: {
    voiceName: 'en_GB-alan-medium',
    hfPath: 'en/en_GB/alan/medium',
    displayName: 'Bilbo',
    role: 'Color & Lore Analyst',
    lengthScale: 0.95,
    noiseScale: 0.667,
    noiseW: 0.80,
  },
};

const PRONUNCIATION_RULES = [
  [/\bMEHL\b/gi, 'M. E. H. L.'],
  [/\b[ÉE]owyn\b/gi, 'Ay-oh-win'],
  [/\b[ÉE]omer\b/gi, 'Ay-oh-mair'],
  [/\bTh[ée]oden\b/gi, 'Thay-oh-den'],
  [/\bOsgiliath\b/gi, 'Oz-gilly-ath'],
  [/\bMinas\s+Tirith\b/gi, 'Minnas Teerith'],
  [/\bLothl[óo]rien\b/gi, 'Loth-lorien'],
  [/\bC[íi]rdan\b/gi, 'Keer-dahn'],
  [/\bD[áa]in\b/gi, 'Dah-in'],
  [/\bSm[ée]agol\b/gi, 'Smee-gull'],
  [/\bD[ée]agol\b/gi, 'Day-gull'],
  [/\bGl[óo]in\b/gi, 'Glow-in'],
  [/\b[ÓO]in\b/gi, 'Oh-in'],
  [/\bCeleborn\b/gi, 'Kell-eh-born'],
  [/\bR[úu]mil\b/gi, 'Roo-mill'],
  [/\bUgl[úu]k\b/gi, 'Oog-look'],
  [/\bGrishn[áa]kh\b/gi, 'Grish-nahk'],
  [/\bBeregond\b/gi, 'Bair-eh-gond'],
  [/\bBeregrond\b/gi, 'Bair-eh-gond'],
  [/\bHalbarad\b/gi, 'Hal-bah-rad'],
  [/\bCaras\s+Galadhon\b/gi, 'Kah-ras Gah-lah-don'],
  [/\b2OT\b/gi, 'double overtime'],
  [/\b3OT\b/gi, 'triple overtime'],
  [/\bSOG\b/gi, 'shots on goal'],
  [/\bSV%/gi, 'save percentage'],
  [/\bGAA\b/gi, 'goals against average'],
];

function normalizeSpokenText(raw) {
  let txt = String(raw || '').trim();
  if (!txt) return '';
  txt = txt.replace(/—/g, ', ').replace(/–/g, ' to ').replace(/•/g, ',');
  for (const [re, repl] of PRONUNCIATION_RULES) txt = txt.replace(re, repl);
  txt = txt.replace(/\s+/g, ' ').trim();
  return txt.slice(0, 340);
}

const ttsState = {
  upstreamOk: null,
  upstreamCheckedAt: 0,
  local: {
    state: 'idle',
    mode: null, // 'python' | 'native'
    stage: '',
    port: 0,
    proc: null,
    workers: null,
    cache: new Map(),
    tmpSeq: 0,
    error: null,
    python: null,
    restarts: 0,
  },
};

function ttsLog(msg) { console.log(`[voices] ${msg}`); }

function runCmd(cmd, args, { timeoutMs = 20000, onLine = null, cwd = ROOT } = {}) {
  return new Promise((resolve) => {
    let out = '';
    let child;
    try {
      child = spawn(cmd, args, { cwd, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    } catch (e) {
      return resolve({ code: -1, out: String(e.message || e) });
    }
    const timer = setTimeout(() => { try { child.kill(); } catch { /* ignore */ } }, timeoutMs);
    const feed = (d) => {
      const s = d.toString();
      out += s;
      if (out.length > 20000) out = out.slice(-20000);
      if (onLine) s.split(/\r?\n/).filter(Boolean).forEach(onLine);
    };
    child.stdout.on('data', feed);
    child.stderr.on('data', feed);
    child.on('error', (e) => { clearTimeout(timer); resolve({ code: -1, out: String(e.message || e) }); });
    child.on('close', (code) => { clearTimeout(timer); resolve({ code, out }); });
  });
}

function venvPython() {
  return process.platform === 'win32'
    ? path.join(TTS_DIR, 'venv', 'Scripts', 'python.exe')
    : path.join(TTS_DIR, 'venv', 'bin', 'python');
}

function discoverWindowsPythons() {
  if (process.platform !== 'win32') return [];
  const found = [];
  const seen = new Set();
  const addExe = (exe, extra = []) => {
    if (!exe) return;
    const key = exe.toLowerCase();
    if (seen.has(key)) return;
    try {
      if (fs.existsSync(exe) && fs.statSync(exe).isFile()) {
        seen.add(key);
        found.push([exe, ...extra]);
      }
    } catch { /* ignore */ }
  };

  const localApp = process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
  const progFiles = process.env.ProgramFiles || 'C:\\Program Files';
  const progFilesX86 = process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)';
  const userHome = os.homedir();

  addExe(path.join(process.env.SystemRoot || 'C:\\Windows', 'py.exe'), ['-3']);
  addExe(path.join(localApp, 'Programs', 'Python', 'Launcher', 'py.exe'), ['-3']);

  const scanPythonSubdirs = (parentDir) => {
    try {
      if (!fs.existsSync(parentDir)) return;
      const entries = fs.readdirSync(parentDir, { withFileTypes: true })
        .filter((d) => d.isDirectory() && /^Python3\d+/i.test(d.name))
        .map((d) => d.name)
        .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
      for (const dirName of entries) {
        addExe(path.join(parentDir, dirName, 'python.exe'));
      }
    } catch { /* ignore */ }
  };

  scanPythonSubdirs(path.join(localApp, 'Programs', 'Python'));
  scanPythonSubdirs(progFiles);
  scanPythonSubdirs(progFilesX86);
  scanPythonSubdirs('C:\\');

  // Microsoft Store real Python installs (skipping the 0-byte WindowsApps stub)
  try {
    const pkgDir = path.join(localApp, 'Packages');
    if (fs.existsSync(pkgDir)) {
      for (const d of fs.readdirSync(pkgDir, { withFileTypes: true })) {
        if (d.isDirectory() && /^PythonSoftwareFoundation\.Python\.3\./i.test(d.name)) {
          const localCachePy = path.join(localApp, 'Microsoft', 'WindowsApps', d.name, 'python.exe');
          addExe(localCachePy);
        }
      }
    }
  } catch { /* ignore */ }

  for (const condaDir of ['miniconda3', 'anaconda3', 'miniforge3']) {
    addExe(path.join(userHome, condaDir, 'python.exe'));
    addExe(path.join('C:\\ProgramData', condaDir, 'python.exe'));
  }
  return found;
}

async function findPiperPython() {
  const L = ttsState.local;
  const candidates = [];
  if (process.env.HSIM_TTS_PYTHON) candidates.push([process.env.HSIM_TTS_PYTHON]);
  if (fs.existsSync(venvPython())) candidates.push([venvPython()]);
  const system = process.platform === 'win32'
    ? [['py', '-3'], ['python'], ['python3'], ...discoverWindowsPythons()]
    : [['python3'], ['python']];
  candidates.push(...system);

  L.stage = 'checking Python for piper-tts';
  for (const c of candidates) {
    const r = await runCmd(c[0], [...c.slice(1), TTS_SIDECAR, '--check'], { timeoutMs: 30000 });
    if (r.code === 0) return c;
  }
  // No piper-tts anywhere — create a private venv and install it (one time).
  let basePy = null;
  for (const c of system) {
    const r = await runCmd(c[0], [...c.slice(1), '-c', 'import sys; assert sys.version_info >= (3, 9); print(sys.version)']);
    if (r.code === 0) { basePy = c; break; }
  }
  if (!basePy) throw new Error('Python 3.9+ was not found');
  await fsp.mkdir(TTS_DIR, { recursive: true });
  if (!fs.existsSync(venvPython())) {
    L.stage = 'creating .tts/venv';
    ttsLog('First run: creating a private Python environment for the commentary voices (.tts/venv)…');
    const r = await runCmd(basePy[0], [...basePy.slice(1), '-m', 'venv', path.join(TTS_DIR, 'venv')], { timeoutMs: 180000 });
    if (r.code !== 0) throw new Error('could not create venv: ' + r.out.slice(-400));
  }
  L.stage = 'installing piper-tts';
  ttsLog('First run: installing piper-tts (neural voices engine, ~60 MB). This happens once…');
  const r = await runCmd(venvPython(), ['-m', 'pip', 'install', '--disable-pip-version-check', 'piper-tts'], { timeoutMs: 15 * 60000 });
  if (r.code !== 0) throw new Error('pip install piper-tts failed: ' + r.out.slice(-600));
  const chk = await runCmd(venvPython(), [TTS_SIDECAR, '--check'], { timeoutMs: 60000 });
  if (chk.code !== 0) throw new Error('piper-tts installed but not importable: ' + chk.out.slice(-400));
  return [venvPython()];
}

// ---------------------------------------------------------------------------
// Zero-Python Standalone Native Piper Engine (Windows / Linux / macOS)
// ---------------------------------------------------------------------------

function resolveNativePiperAsset() {
  const plat = process.platform;
  const arch = process.arch;
  if (plat === 'win32') {
    return { asset: 'piper_windows_amd64.zip', exeRel: path.join('piper', 'piper.exe'), isZip: true };
  }
  if (plat === 'linux') {
    if (arch === 'x64') return { asset: 'piper_linux_x86_64.tar.gz', exeRel: path.join('piper', 'piper'), isZip: false };
    if (arch === 'arm64') return { asset: 'piper_linux_aarch64.tar.gz', exeRel: path.join('piper', 'piper'), isZip: false };
  }
  if (plat === 'darwin') {
    if (arch === 'arm64') return { asset: 'piper_macos_aarch64.tar.gz', exeRel: path.join('piper', 'piper'), isZip: false };
    if (arch === 'x64') return { asset: 'piper_macos_x64.tar.gz', exeRel: path.join('piper', 'piper'), isZip: false };
  }
  return null;
}

async function downloadFileToDisk(url, destPath) {
  await fsp.mkdir(path.dirname(destPath), { recursive: true });
  const tmpPath = `${destPath}.${process.pid}.part`;
  const resp = await fetch(url, {
    redirect: 'follow',
    headers: { 'User-Agent': 'hockey-simulator-tts' },
    signal: AbortSignal.timeout(10 * 60000),
  });
  if (!resp.ok || !resp.body) {
    throw new Error(`HTTP ${resp.status} downloading ${url}`);
  }
  const fileOut = fs.createWriteStream(tmpPath);
  try {
    await pipeline(Readable.fromWeb(resp.body), fileOut);
    await fsp.rename(tmpPath, destPath);
  } catch (e) {
    try { await fsp.unlink(tmpPath); } catch { /* ignore */ }
    throw e;
  }
}

async function ensureNativePiperBinary() {
  const spec = resolveNativePiperAsset();
  if (!spec) throw new Error(`No standalone Piper binary for ${process.platform}/${process.arch}`);
  const binDir = path.join(TTS_DIR, 'piper_bin');
  const exePath = path.join(binDir, spec.exeRel);
  const espeakDir = path.join(path.dirname(exePath), 'espeak-ng-data');
  if (fs.existsSync(exePath) && fs.existsSync(espeakDir)) {
    return { exePath, espeakDir };
  }

  const L = ttsState.local;
  await fsp.mkdir(binDir, { recursive: true });
  const archivePath = path.join(binDir, spec.asset);
  if (!fs.existsSync(archivePath)) {
    L.stage = `downloading standalone Piper voice engine (${spec.asset})`;
    ttsLog(`No Python needed — downloading standalone Piper voice engine (${spec.asset}, ~22 MB, one time)…`);
    await downloadFileToDisk(`${PIPER_RELEASE_BASE}/${spec.asset}`, archivePath);
  }

  L.stage = 'extracting standalone Piper voice engine';
  ttsLog('Extracting standalone Piper voice engine…');
  if (spec.isZip) {
    let extracted = false;
    const tarRes = await runCmd('tar', ['-xf', archivePath, '-C', binDir], { timeoutMs: 120000 });
    if (tarRes.code === 0 && fs.existsSync(exePath)) {
      extracted = true;
    }
    if (!extracted && process.platform === 'win32') {
      const psCmd = `Expand-Archive -LiteralPath '${archivePath.replace(/'/g, "''")}' -DestinationPath '${binDir.replace(/'/g, "''")}' -Force`;
      const psRes = await runCmd('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', psCmd], { timeoutMs: 180000 });
      if (psRes.code !== 0 && !fs.existsSync(exePath)) {
        throw new Error('Could not extract Piper zip: ' + psRes.out.slice(-400));
      }
    }
  } else {
    const tarRes = await runCmd('tar', ['-xzf', archivePath, '-C', binDir], { timeoutMs: 120000 });
    if (tarRes.code !== 0) throw new Error('Could not extract Piper tar.gz: ' + tarRes.out.slice(-400));
  }

  if (!fs.existsSync(exePath)) {
    throw new Error(`Piper binary missing after extraction (${exePath})`);
  }
  if (process.platform !== 'win32') {
    try { await fsp.chmod(exePath, 0o755); } catch { /* ignore */ }
  }
  try { await fsp.unlink(archivePath); } catch { /* ignore */ }
  return { exePath, espeakDir };
}

async function ensureVoiceModelsDownloaded() {
  const L = ttsState.local;
  await fsp.mkdir(VOICE_CACHE_DIR, { recursive: true });
  for (const cfg of Object.values(SPEAKER_CONFIGS)) {
    for (const ext of ['.onnx.json', '.onnx']) {
      const dest = path.join(VOICE_CACHE_DIR, cfg.voiceName + ext);
      if (!fs.existsSync(dest)) {
        L.stage = `downloading ${cfg.voiceName}${ext}`;
        ttsLog(`Downloading voice model ${cfg.voiceName}${ext} …`);
        await downloadFileToDisk(`${HF_VOICE_BASE}/${cfg.hfPath}/${cfg.voiceName}${ext}?download=true`, dest);
      }
    }
  }
}

async function readCompleteWavFile(wavPath) {
  let lastErr = null;
  for (let attempt = 0; attempt < 30; attempt++) {
    try {
      const buf = await fsp.readFile(wavPath);
      if (buf.length >= 44 && buf.toString('ascii', 0, 4) === 'RIFF') {
        const expected = 8 + buf.readUInt32LE(4);
        if (buf.length >= expected && expected > 44) return buf;
      }
    } catch (e) {
      lastErr = e;
    }
    await new Promise((r) => setTimeout(r, 8));
  }
  throw lastErr || new Error('Timed out reading synthesized WAV output');
}

function prepareNativeVoiceConfigSync(voiceName) {
  const srcJson = path.join(VOICE_CACHE_DIR, `${voiceName}.onnx.json`);
  const outJson = path.join(TTS_DIR, `${voiceName}.native.onnx.json`);
  try {
    const raw = JSON.parse(fs.readFileSync(srcJson, 'utf8'));
    if (raw && raw.phoneme_id_map && typeof raw.phoneme_id_map === 'object') {
      const cleanMap = {};
      for (const [k, v] of Object.entries(raw.phoneme_id_map)) {
        // Standalone C++ Piper requires single-codepoint phoneme keys (espeak-ng emits individual IPA codepoints)
        if (Array.from(k).length === 1) cleanMap[k] = v;
      }
      raw.phoneme_id_map = cleanMap;
    }
    fs.mkdirSync(TTS_DIR, { recursive: true });
    fs.writeFileSync(outJson, JSON.stringify(raw));
    return outJson;
  } catch {
    return srcJson;
  }
}

function spawnNativePiperWorker(speakerKey, exePath, espeakDir) {
  const cfg = SPEAKER_CONFIGS[speakerKey];
  const onnxPath = path.join(VOICE_CACHE_DIR, `${cfg.voiceName}.onnx`);
  const jsonPath = prepareNativeVoiceConfigSync(cfg.voiceName);
  const exeDir = path.dirname(exePath);
  const env = { ...process.env };
  if (process.platform === 'linux') {
    env.LD_LIBRARY_PATH = exeDir + (env.LD_LIBRARY_PATH ? `:${env.LD_LIBRARY_PATH}` : '');
  }
  const args = [
    '--model', onnxPath,
    '--config', jsonPath,
    '--espeak_data', espeakDir,
    '--length_scale', String(cfg.lengthScale),
    '--noise_scale', String(cfg.noiseScale),
    '--noise_w', String(cfg.noiseW),
    '--json-input',
  ];
  const child = spawn(exePath, args, {
    cwd: exeDir,
    windowsHide: true,
    stdio: ['pipe', 'pipe', 'pipe'],
    env,
  });

  const pending = [];
  let outBuf = '';
  let deadErr = null;

  child.stdout.on('data', (d) => {
    outBuf += d.toString();
    let nl;
    while ((nl = outBuf.indexOf('\n')) >= 0) {
      const line = outBuf.slice(0, nl).replace(/\r$/, '').trim();
      outBuf = outBuf.slice(nl + 1);
      if (!line) continue;
      const waiter = pending.shift();
      if (waiter) waiter.resolve(line);
    }
  });
  child.stderr.on('data', () => { /* spdlog / onnxruntime info */ });
  const failAll = (err) => {
    deadErr = err;
    while (pending.length) pending.shift().reject(err);
  };
  child.on('error', (e) => failAll(new Error(String(e.message || e))));
  child.on('exit', (code) => failAll(new Error(`Piper worker (${speakerKey}) exited with code ${code}`)));

  let chain = Promise.resolve();
  const synthesizeToBuffer = (spokenText) => {
    const run = async () => {
      if (deadErr) throw deadErr;
      const tmpDir = path.join(TTS_DIR, 'tmp');
      await fsp.mkdir(tmpDir, { recursive: true });
      const tmpWav = path.join(tmpDir, `${speakerKey}_${process.pid}_${++ttsState.local.tmpSeq}.wav`);
      const waitLine = new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          const idx = pending.findIndex((p) => p.resolve === onRes);
          if (idx >= 0) pending.splice(idx, 1);
          reject(new Error(`Piper synthesis timed out (${speakerKey})`));
        }, 25000);
        const onRes = (val) => { clearTimeout(timer); resolve(val); };
        const onRej = (err) => { clearTimeout(timer); reject(err); };
        pending.push({ resolve: onRes, reject: onRej });
      });
      child.stdin.write(JSON.stringify({ text: spokenText, output_file: tmpWav }) + '\n');
      await waitLine;
      try {
        return await readCompleteWavFile(tmpWav);
      } finally {
        fsp.unlink(tmpWav).catch(() => {});
      }
    };
    const p = chain.then(run, run);
    chain = p.catch(() => {});
    return p;
  };

  return { child, synthesizeToBuffer };
}

async function startNativePiperTts() {
  const L = ttsState.local;
  L.mode = 'native';
  L.state = 'starting';
  L.error = null;
  const { exePath, espeakDir } = await ensureNativePiperBinary();
  await ensureVoiceModelsDownloaded();

  L.state = 'loading';
  L.stage = 'warming neural voices (Halbarad + Bilbo)';
  const pbpWorker = spawnNativePiperWorker('pbp', exePath, espeakDir);
  const colorWorker = spawnNativePiperWorker('color', exePath, espeakDir);
  L.workers = { pbp: pbpWorker, color: colorWorker };

  await Promise.all([
    pbpWorker.synthesizeToBuffer('Game on.'),
    colorWorker.synthesizeToBuffer('Game on.'),
  ]);
  L.state = 'ready';
  L.stage = 'ready';
  ttsLog('Neural commentary voices ready via standalone Piper (Halbarad + Bilbo, no Python required).');
}

async function synthesizeNativeWav(speaker, rawText) {
  const L = ttsState.local;
  const spk = String(speaker || '').toLowerCase().trim() === 'color' ? 'color' : 'pbp';
  const spoken = normalizeSpokenText(rawText);
  if (!spoken) {
    const err = new Error('Empty commentary text.');
    err.status = 400;
    throw err;
  }
  const cacheKey = `${spk}|${spoken}`;
  if (L.cache.has(cacheKey)) {
    const hit = L.cache.get(cacheKey);
    L.cache.delete(cacheKey);
    L.cache.set(cacheKey, hit);
    return hit;
  }
  if (L.state !== 'ready' || !L.workers || !L.workers[spk]) {
    const err = new Error(L.error || `voices not ready (${L.stage})`);
    err.status = 503;
    throw err;
  }
  const wav = await L.workers[spk].synthesizeToBuffer(spoken);
  L.cache.set(cacheKey, wav);
  if (L.cache.size > 384) {
    const oldest = L.cache.keys().next().value;
    L.cache.delete(oldest);
  }
  return wav;
}

async function startLocalTts() {
  const L = ttsState.local;
  if (!LOCAL_TTS_ENABLED || L.state === 'starting' || L.state === 'loading' || L.state === 'ready') return;
  L.state = 'starting';
  L.error = null;

  let pyErr = null;
  if (!FORCE_NATIVE_PIPER) {
    try {
      if (!L.python) L.python = await findPiperPython();
    } catch (e) {
      pyErr = e;
      L.python = null;
    }
  }

  // If Python isn't installed (or piper-tts couldn't install), automatically use standalone Native Piper!
  if (!L.python) {
    try {
      await startNativePiperTts();
      return;
    } catch (nativeErr) {
      L.state = 'failed';
      L.mode = null;
      const pyMsg = pyErr ? `${String(pyErr.message || pyErr)}; ` : '';
      L.error = `${pyMsg}standalone Piper failed: ${String(nativeErr.message || nativeErr)}`;
      ttsLog(`Built-in neural voices unavailable: ${L.error}`);
      ttsLog('Commentary will use the browser\'s built-in voices instead.');
      return;
    }
  }

  L.mode = 'python';
  const [cmd, ...pre] = L.python;
  L.stage = 'launching voice engine';
  const child = spawn(cmd, [...pre, TTS_SIDECAR, '--port', '0'], {
    cwd: ROOT, windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'], env: { ...process.env, PYTHONUNBUFFERED: '1' },
  });
  L.proc = child;
  let buf = '';
  const onLine = (line) => {
    const m = /^TTS_PORT (\d+)/.exec(line);
    if (m) { L.port = parseInt(m[1], 10); L.state = 'loading'; L.stage = 'loading voices'; return; }
    if (line.startsWith('TTS_READY')) {
      L.state = 'ready'; L.stage = 'ready';
      ttsLog('Neural commentary voices ready (Halbarad + Bilbo).');
      return;
    }
    if (line.startsWith('TTS_FAILED')) { L.error = line.slice(11); ttsLog(`Voice engine failed: ${L.error}`); return; }
    if (line.startsWith('[tts]')) { L.stage = line.slice(6); ttsLog(line.slice(6)); }
  };
  child.stdout.on('data', (d) => {
    buf += d.toString();
    let i;
    while ((i = buf.indexOf('\n')) >= 0) { onLine(buf.slice(0, i).replace(/\r$/, '')); buf = buf.slice(i + 1); }
  });
  child.stderr.on('data', () => { /* onnxruntime warnings — ignore */ });
  child.on('error', (e) => { L.error = String(e.message || e); });
  child.on('exit', (code) => {
    const wasReady = L.state === 'ready';
    L.proc = null;
    L.port = 0;
    L.state = 'failed';
    if (!L.error) L.error = `voice engine exited (code ${code})`;
    if (wasReady && L.restarts < 3 && !shuttingDown) {
      L.restarts += 1;
      L.state = 'idle';
      ttsLog('Voice engine stopped unexpectedly — restarting…');
      setTimeout(startLocalTts, 1000);
    }
  });
}

let shuttingDown = false;
function stopLocalTts() {
  shuttingDown = true;
  const p = ttsState.local.proc;
  if (p) { try { p.stdin.end(); } catch { /* ignore */ } try { p.kill(); } catch { /* ignore */ } }
  const workers = ttsState.local.workers;
  if (workers) {
    for (const w of Object.values(workers)) {
      if (w && w.child) {
        try { w.child.stdin.end(); } catch { /* ignore */ }
        try { w.child.kill(); } catch { /* ignore */ }
      }
    }
  }
}
process.on('exit', stopLocalTts);
process.on('SIGHUP', () => process.exit(0)); // console window closed (Windows) / terminal hangup

async function checkUpstreamTts(force = false) {
  const now = Date.now();
  if (!force && ttsState.upstreamOk !== null && now - ttsState.upstreamCheckedAt < 15000) return ttsState.upstreamOk;
  ttsState.upstreamCheckedAt = now;
  try {
    const r = await fetch(TTS_URL + '/status', { signal: AbortSignal.timeout(1500) });
    const d = r.ok ? await r.json().catch(() => null) : null;
    ttsState.upstreamOk = Boolean(d && d.available !== false);
  } catch {
    ttsState.upstreamOk = false;
  }
  return ttsState.upstreamOk;
}

async function initTts() {
  if (!FORCE_NATIVE_PIPER && await checkUpstreamTts(true)) {
    ttsLog(`Using MEHL server voices at ${TTS_URL}`);
    return;
  }
  if (!LOCAL_TTS_ENABLED) return;
  ttsLog('MEHL server not running — starting the built-in neural voices…');
  startLocalTts();
}

async function proxyTo(base, req, res, url, body, timeoutMs) {
  const suffix = url.pathname.slice('/api/tts'.length) + url.search;
  const headers = {};
  for (const [k, v] of Object.entries(req.headers)) {
    if (['host', 'connection', 'content-length', 'transfer-encoding', 'keep-alive', 'upgrade'].includes(k)) continue;
    headers[k] = v;
  }
  if (body && !headers['content-type']) headers['content-type'] = 'application/json';
  const upstream = await fetch(base + suffix, {
    method: req.method,
    headers,
    body,
    signal: AbortSignal.timeout(timeoutMs),
  });
  const data = Buffer.from(await upstream.arrayBuffer());
  res.writeHead(upstream.status, {
    'Content-Type': upstream.headers.get('content-type') || 'application/octet-stream',
    'Content-Length': data.length,
    'Access-Control-Allow-Origin': '*',
  });
  res.end(req.method === 'HEAD' ? undefined : data);
}

async function handleNativeTtsHttp(req, res, url, body, isStatus) {
  const L = ttsState.local;
  if (isStatus) {
    const speakers = {};
    for (const [k, v] of Object.entries(SPEAKER_CONFIGS)) {
      speakers[k] = { name: v.displayName, role: v.role, voice: v.voiceName };
    }
    return sendJson(res, 200, {
      available: L.state === 'ready' || L.state === 'starting' || L.state === 'loading',
      ready: L.state === 'ready',
      loading: L.state === 'starting' || L.state === 'loading',
      stage: L.stage,
      error: L.error,
      engine: 'piper-native (built-in game server voices, zero Python)',
      speakers,
    });
  }
  let speaker = 'pbp';
  let text = '';
  if (req.method === 'GET' || req.method === 'HEAD') {
    speaker = url.searchParams.get('speaker') || 'pbp';
    text = url.searchParams.get('text') || '';
  } else {
    let payload = {};
    try { payload = body && body.length ? JSON.parse(body.toString('utf8')) : {}; } catch {
      return sendJson(res, 400, { detail: 'Invalid JSON body.' });
    }
    speaker = payload.speaker || 'pbp';
    text = payload.text || '';
  }
  try {
    const wav = await synthesizeNativeWav(speaker, text);
    res.writeHead(200, {
      'Content-Type': 'audio/wav',
      'Content-Length': wav.length,
      'Cache-Control': 'no-cache',
      'Access-Control-Allow-Origin': '*',
    });
    return res.end(req.method === 'HEAD' ? undefined : wav);
  } catch (e) {
    const code = e.status || 503;
    return sendJson(res, code, { detail: String(e.message || e), stage: L.stage });
  }
}

async function proxyTts(req, res, url) {
  const isStatus = url.pathname.replace(/\/+$/, '') === '/api/tts/status';
  try {
    let body;
    if (req.method !== 'GET' && req.method !== 'HEAD') body = await readBody(req, 256 * 1024);
    const L = ttsState.local;
    // Built-in standalone native Piper voices ready → serve directly from Node!
    if (L.mode === 'native' && L.state === 'ready') {
      return await handleNativeTtsHttp(req, res, url, body, isStatus);
    }
    // Built-in Python sidecar voices already warm → use them.
    if (L.mode === 'python' && L.state === 'ready' && L.port) {
      return await proxyTo(`http://127.0.0.1:${L.port}/api/tts`, req, res, url, body, 30000);
    }
    // MEHL server running → use it.
    if (!FORCE_NATIVE_PIPER && await checkUpstreamTts()) {
      try {
        return await proxyTo(TTS_URL, req, res, url, body, TTS_TIMEOUT_MS);
      } catch (e) {
        ttsState.upstreamOk = false;
        if (res.headersSent) return res.destroy();
      }
    }
    // Otherwise make sure the built-in engine is (being) started.
    if (L.state === 'idle') startLocalTts();
    if (L.mode === 'python' && L.state === 'loading' && L.port && isStatus) {
      return await proxyTo(`http://127.0.0.1:${L.port}/api/tts`, req, res, url, body, 5000);
    }
    if (L.mode === 'native' && (L.state === 'starting' || L.state === 'loading') && isStatus) {
      return await handleNativeTtsHttp(req, res, url, body, true);
    }
    const warming = L.state === 'starting' || L.state === 'loading';
    if (isStatus) {
      return sendJson(res, 200, {
        available: warming,
        ready: false,
        loading: warming,
        stage: L.stage || L.state,
        error: L.error,
        engine: L.mode === 'native' ? 'piper-native (built-in game server voices)' : 'piper-tts (built-in game server voices)',
      });
    }
    return sendJson(res, warming ? 503 : 502, { ok: false, available: warming, stage: L.stage, error: L.error || 'voices not ready' });
  } catch (err) {
    if (!res.headersSent) sendJson(res, 502, { ok: false, available: false, error: String(err && err.message || err) });
    else res.destroy();
  }
}

// ---------------------------------------------------------------------------
// Saves API (Persistent across game updates + automatic legacy save migration)
// ---------------------------------------------------------------------------

function migrateLegacySavesSync() {
  const candidateDirs = [LEGACY_REPO_SAVES_DIR];
  try {
    const parentDir = path.dirname(ROOT);
    const siblings = fs.readdirSync(parentDir, { withFileTypes: true });
    for (const ent of siblings) {
      if (!ent.isDirectory()) continue;
      if (!/^hockey[-_ ]?simulator/i.test(ent.name)) continue;
      const sibSaves = path.join(parentDir, ent.name, 'saves');
      if (!candidateDirs.includes(sibSaves)) candidateDirs.push(sibSaves);
    }
  } catch { /* ignore parent scan errors */ }

  const parseTs = (v) => (typeof v === 'number' ? v : (Date.parse(v) || 0));
  let migrated = 0;

  for (const srcDir of candidateDirs) {
    if (path.resolve(srcDir) === path.resolve(SAVES_DIR)) continue;
    let files = [];
    try { files = fs.readdirSync(srcDir); } catch { continue; }
    for (const f of files) {
      if (!f.endsWith('.json')) continue;
      const slug = f.slice(0, -5);
      if (!SLUG_RE.test(slug)) continue;
      const srcPath = path.join(srcDir, f);
      const dstPath = path.join(SAVES_DIR, f);
      try {
        const raw = fs.readFileSync(srcPath, 'utf8');
        const srcObj = JSON.parse(raw);
        if (!srcObj || typeof srcObj !== 'object') continue;
        let shouldCopy = false;
        if (!fs.existsSync(dstPath)) {
          shouldCopy = true;
        } else {
          try {
            const dstObj = JSON.parse(fs.readFileSync(dstPath, 'utf8'));
            if (parseTs(srcObj.updatedAt) > parseTs(dstObj && dstObj.updatedAt)) {
              shouldCopy = true;
            }
          } catch {
            shouldCopy = true;
          }
        }
        if (shouldCopy) {
          fs.mkdirSync(SAVES_DIR, { recursive: true });
          const tmp = path.join(SAVES_DIR, `.${slug}.${process.pid}.${Date.now()}.migrate.tmp`);
          fs.writeFileSync(tmp, raw, 'utf8');
          fs.renameSync(tmp, dstPath);
          migrated++;
        }
      } catch { /* skip unreadable file */ }
    }
  }
  if (migrated > 0) {
    console.log(`[saves] Migrated ${migrated} save(s) into persistent directory: ${SAVES_DIR}`);
  }
}

migrateLegacySavesSync();

async function handleSaves(req, res, pathname) {
  const rest = pathname.slice('/api/saves'.length);
  if (rest === '' || rest === '/') {
    if (req.method !== 'GET' && req.method !== 'HEAD') return sendJson(res, 405, { ok: false, error: 'method not allowed' });
    let files = [];
    try { files = await fsp.readdir(SAVES_DIR); } catch { files = []; }
    const saves = [];
    for (const f of files) {
      if (!f.endsWith('.json')) continue;
      const slug = f.slice(0, -5);
      if (!SLUG_RE.test(slug)) continue;
      try {
        const obj = JSON.parse(await fsp.readFile(path.join(SAVES_DIR, f), 'utf8'));
        if (!obj || typeof obj !== 'object') continue;
        saves.push({
          slug,
          name: obj.name ?? slug,
          kind: obj.kind ?? null,
          updatedAt: obj.updatedAt ?? null,
          summary: obj.summary ?? null,
        });
      } catch { /* skip unparsable */ }
    }
    const t = (v) => (typeof v === 'number' ? v : (Date.parse(v) || 0));
    saves.sort((a, b) => t(b.updatedAt) - t(a.updatedAt));
    return sendJson(res, 200, { ok: true, saves });
  }
  let slug;
  try { slug = decodeURIComponent(rest.slice(1)); } catch { slug = ''; }
  if (!SLUG_RE.test(slug)) return sendJson(res, 400, { ok: false, error: 'invalid slug' });
  const file = path.join(SAVES_DIR, slug + '.json');

  if (req.method === 'GET' || req.method === 'HEAD') {
    let data;
    try { data = await fsp.readFile(file); } catch { return sendJson(res, 404, { ok: false, error: 'not found' }); }
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': data.length, 'Cache-Control': 'no-cache' });
    return res.end(req.method === 'HEAD' ? undefined : data);
  }
  if (req.method === 'PUT' || req.method === 'POST') {
    let body;
    try { body = await readBody(req, MAX_SAVE_BYTES); } catch (e) {
      return sendJson(res, e.status || 400, { ok: false, error: e.message });
    }
    try { JSON.parse(body.toString('utf8')); } catch {
      return sendJson(res, 400, { ok: false, error: 'invalid JSON' });
    }
    try {
      await fsp.mkdir(SAVES_DIR, { recursive: true });
      const tmp = path.join(SAVES_DIR, `.${slug}.${process.pid}.${Date.now()}.${crypto.randomBytes(4).toString('hex')}.tmp`);
      await fsp.writeFile(tmp, body);
      await fsp.rename(tmp, file);
    } catch (e) {
      return sendJson(res, 500, { ok: false, error: String(e.message || e) });
    }
    return sendJson(res, 200, { ok: true, slug });
  }
  if (req.method === 'DELETE') {
    try { await fsp.unlink(file); } catch (e) {
      if (e.code !== 'ENOENT') return sendJson(res, 500, { ok: false, error: String(e.message || e) });
    }
    return sendJson(res, 200, { ok: true });
  }
  return sendJson(res, 405, { ok: false, error: 'method not allowed' });
}

// ---------------------------------------------------------------------------
// HTTP server
// ---------------------------------------------------------------------------

async function onRequest(req, res) {
  let url;
  try { url = new URL(req.url, 'http://x'); } catch { return notFound(res, 400, 'Bad Request'); }
  const p = url.pathname;
  try {
    if (p === '/api/tts' || p.startsWith('/api/tts/') || p.startsWith('/api/tts?')) return await proxyTts(req, res, url);
    if (p === '/api/server-info') {
      return sendJson(res, 200, {
        ok: true,
        game: 'hockey_simulator',
        port: PORT,
        hostname: os.hostname(),
        savesDir: SAVES_DIR,
        addresses: listAddresses(),
        urls: shareUrls(),
        hostConnected: !!hostId,
        peers: peers.size,
      });
    }
    if (p === '/api/saves' || p.startsWith('/api/saves/')) return await handleSaves(req, res, p);
    if (p.startsWith('/api/')) return sendJson(res, 404, { ok: false, error: 'unknown endpoint' });
    if (p === '/ws') {
      res.writeHead(426, { 'Content-Type': 'text/plain', Upgrade: 'websocket' });
      return res.end('Upgrade Required');
    }
    return await serveStatic(req, res, p);
  } catch (err) {
    console.error('[http] error', err);
    if (!res.headersSent) sendJson(res, 500, { ok: false, error: 'internal error' });
    else res.destroy();
  }
}

// ---------------------------------------------------------------------------
// WebSocket (RFC6455) — minimal, text-only app data
// ---------------------------------------------------------------------------

const WS_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

function encodeFrame(opcode, payload) {
  const len = payload.length;
  let header;
  if (len < 126) {
    header = Buffer.allocUnsafe(2);
    header[1] = len;
  } else if (len < 65536) {
    header = Buffer.allocUnsafe(4);
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.allocUnsafe(10);
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }
  header[0] = 0x80 | opcode;
  return [header, payload];
}

class WsConn {
  constructor(socket, remoteAddress) {
    this.socket = socket;
    this.remoteAddress = remoteAddress;
    this.buf = Buffer.alloc(0);
    this.fragments = null; // array of Buffers while assembling a fragmented message
    this.fragOpcode = 0;
    this.fragSize = 0;
    this.closed = false;
    this.onText = null;
    this.onPongFrame = null;
    this.onClose = null;
    socket.setNoDelay(true);
    socket.on('data', (d) => this._onData(d));
    socket.on('close', () => this._finish());
    socket.on('error', () => this._finish());
    socket.on('end', () => this._finish());
  }

  get writableLength() { return this.socket.writableLength; }

  sendText(str) {
    if (this.closed) return;
    this._write(0x1, Buffer.from(str, 'utf8'));
  }

  sendPing(payloadBuf) {
    if (this.closed) return;
    this._write(0x9, payloadBuf);
  }

  sendBuffer(utf8Buf) {
    if (this.closed) return;
    this._write(0x1, utf8Buf);
  }

  _write(opcode, payload) {
    if (this.socket.destroyed || !this.socket.writable) return;
    const [h, p] = encodeFrame(opcode, payload);
    this.socket.cork();
    this.socket.write(h);
    if (p.length) this.socket.write(p);
    this.socket.uncork();
  }

  close(code = 1000, reason = '') {
    if (this.closed) return;
    const r = Buffer.from(reason, 'utf8').subarray(0, 120);
    const p = Buffer.allocUnsafe(2 + r.length);
    p.writeUInt16BE(code, 0);
    r.copy(p, 2);
    this._write(0x8, p);
    this.closed = true;
    this.socket.end();
    setTimeout(() => this.socket.destroy(), 1000).unref();
    this._emitClose();
  }

  _finish() {
    if (!this.socket.destroyed) this.socket.destroy();
    this.closed = true;
    this._emitClose();
  }

  _emitClose() {
    if (this._closeEmitted) return;
    this._closeEmitted = true;
    if (this.onClose) this.onClose();
  }

  _onData(chunk) {
    if (this.closed) return;
    this.buf = this.buf.length ? Buffer.concat([this.buf, chunk]) : chunk;
    while (!this.closed) {
      const b = this.buf;
      if (b.length < 2) return;
      const fin = (b[0] & 0x80) !== 0;
      const rsv = b[0] & 0x70;
      const opcode = b[0] & 0x0f;
      const masked = (b[1] & 0x80) !== 0;
      let len = b[1] & 0x7f;
      let off = 2;
      if (rsv) return this.close(1002, 'rsv');
      if (!masked) return this.close(1002, 'unmasked');
      if (len === 126) {
        if (b.length < 4) return;
        len = b.readUInt16BE(2);
        off = 4;
      } else if (len === 127) {
        if (b.length < 10) return;
        const big = b.readBigUInt64BE(2);
        if (big > BigInt(MAX_WS_MESSAGE)) return this.close(1009, 'too big');
        len = Number(big);
        off = 10;
      }
      if (len > MAX_WS_MESSAGE) return this.close(1009, 'too big');
      if (b.length < off + 4 + len) return;
      const mask = b.subarray(off, off + 4);
      off += 4;
      const payload = Buffer.from(b.subarray(off, off + len)); // copy so we can unmask in place
      for (let i = 0; i < len; i++) payload[i] ^= mask[i & 3];
      this.buf = b.subarray(off + len);
      this._onFrame(fin, opcode, payload);
    }
  }

  _onFrame(fin, opcode, payload) {
    if (opcode >= 0x8) {
      // control frames: must not be fragmented, <=125 bytes
      if (!fin || payload.length > 125) return this.close(1002, 'bad control');
      if (opcode === 0x8) {
        let code = 1000;
        if (payload.length >= 2) code = payload.readUInt16BE(0);
        if (code === 1005 || code === 1006 || code < 1000) code = 1000;
        return this.close(code);
      }
      if (opcode === 0x9) return this._write(0xA, payload); // ping -> pong
      if (opcode === 0xA) {
        if (this.onPongFrame) { try { this.onPongFrame(payload); } catch { /* noop */ } }
        return;
      }
      return this.close(1002, 'bad opcode');
    }
    if (opcode === 0x0) {
      if (!this.fragments) return this.close(1002, 'unexpected continuation');
      this.fragSize += payload.length;
      if (this.fragSize > MAX_WS_MESSAGE) return this.close(1009, 'too big');
      this.fragments.push(payload);
      if (fin) {
        const full = Buffer.concat(this.fragments);
        const op = this.fragOpcode;
        this.fragments = null;
        this.fragSize = 0;
        this._deliver(op, full);
      }
      return;
    }
    if (opcode === 0x1 || opcode === 0x2) {
      if (this.fragments) return this.close(1002, 'interleaved');
      if (fin) return this._deliver(opcode, payload);
      this.fragments = [payload];
      this.fragOpcode = opcode;
      this.fragSize = payload.length;
      return;
    }
    return this.close(1002, 'bad opcode');
  }

  _deliver(opcode, payload) {
    if (opcode !== 0x1) return; // binary ignored: app data is text only
    if (this.onText) {
      try { this.onText(payload); } catch (e) { console.error('[ws] handler error', e); }
    }
  }
}

function handleUpgrade(req, socket, head) {
  let pathname = '/';
  try { pathname = new URL(req.url, 'http://x').pathname; } catch { /* noop */ }
  const key = req.headers['sec-websocket-key'];
  const upgrade = String(req.headers.upgrade || '').toLowerCase();
  if (pathname !== '/ws' || upgrade !== 'websocket' || !key) {
    socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n');
    return;
  }
  const accept = crypto.createHash('sha1').update(key + WS_GUID).digest('base64');
  socket.write(
    'HTTP/1.1 101 Switching Protocols\r\n' +
    'Upgrade: websocket\r\n' +
    'Connection: Upgrade\r\n' +
    `Sec-WebSocket-Accept: ${accept}\r\n\r\n`
  );
  const conn = new WsConn(socket, socket.remoteAddress);
  if (head && head.length) conn._onData(head);
  onWsConnect(conn);
}

// ---------------------------------------------------------------------------
// Game relay
// ---------------------------------------------------------------------------

/** @type {Map<string, any>} id -> peer */
const peers = new Map();
let hostId = null;
let nextId = 1;

function presencePayload() {
  return JSON.stringify({
    t: 'presence',
    hostId,
    peers: [...peers.values()].map((p) => ({
      id: p.id,
      clientId: p.clientId,
      name: p.name,
      role: p.role,
      ping: p.ping,
      controllers: p.controllers,
      joinedAt: p.joinedAt,
      isLoopback: p.isLoopback,
    })),
  });
}

function broadcastPresence() {
  if (!peers.size) return;
  const msg = Buffer.from(presencePayload(), 'utf8');
  for (const p of peers.values()) p.conn.sendBuffer(msg);
}

function cleanName(n, fallback) {
  if (typeof n !== 'string') return fallback;
  const s = n.replace(/[\u0000-\u001f]/g, '').trim().slice(0, 32);
  return s || fallback;
}

// Fast extraction of the top-level "t" value without parsing a huge JSON payload.
function peekType(str) {
  const m = /^\s*\{\s*"t"\s*:\s*"([^"\\]{0,40})"/.exec(str.length > 200 ? str.slice(0, 200) : str);
  return m ? m[1] : null;
}

function onWsConnect(conn) {
  const isLoopback = isLoopbackAddr(conn.remoteAddress);
  let peer = null;
  const helloTimer = setTimeout(() => { if (!peer) conn.close(1008, 'hello timeout'); }, 10000);
  helloTimer.unref();

  conn.onClose = () => {
    clearTimeout(helloTimer);
    if (!peer) return;
    removePeer(peer);
  };

  conn.onPongFrame = (payload) => {
    if (!peer) return;
    peer.lastPong = Date.now();
    if (payload && payload.length >= 8) {
      const ts = Number(payload.readBigUInt64BE(0));
      if (Number.isFinite(ts) && ts > 0) {
        const rtt = Math.max(0, Date.now() - ts);
        peer.ping = peer.ping == null ? rtt : Math.round(peer.ping * 0.7 + rtt * 0.3);
      }
    }
  };

  conn.onText = (buf) => {
    const str = buf.toString('utf8');
    if (!peer) {
      let msg;
      try { msg = JSON.parse(str); } catch { return conn.close(1003, 'bad json'); }
      if (!msg || msg.t !== 'hello') return conn.close(1008, 'expected hello');
      const id = 'p' + nextId++;
      let role = 'guest';
      if (msg.role === 'host') {
        if (!hostId) role = 'host';
        else if (isLoopback) {
          const old = peers.get(hostId);
          if (old) {
            old.conn.sendText(JSON.stringify({ t: 'error', msg: 'replaced' }));
            removePeer(old, { silentHostLeft: true });
            old.conn.close(4000, 'replaced');
          }
          role = 'host';
        }
      }
      peer = {
        id,
        conn,
        name: cleanName(msg.name, role === 'host' ? 'Host' : 'Guest ' + id),
        role,
        clientId: typeof msg.clientId === 'string' ? msg.clientId.slice(0, 64) : null,
        controllers: Number.isFinite(msg.controllers) ? msg.controllers : 0,
        joinedAt: Date.now(),
        isLoopback,
        ping: null,
        lastPong: Date.now(),
        lastNoHost: 0,
        dropped: 0,
      };
      peers.set(id, peer);
      if (role === 'host') hostId = id;
      conn.sendText(JSON.stringify({ t: 'welcome', id, role, hostId, isLoopback, serverTs: Date.now() }));
      log(`+ ${peer.name} (${id}, ${role}${isLoopback ? ', local' : ''}) from ${conn.remoteAddress}`);
      broadcastPresence();
      return;
    }

    peer.lastPong = Date.now();
    const t = peekType(str);
    // Small control messages: parse fully.
    if (t === 'pong' || t === 'meta' || t === 'hello' || t === null) {
      let msg;
      try { msg = JSON.parse(str); } catch { return; }
      if (!msg || typeof msg !== 'object') return;
      if (msg.t === 'pong') return onPong(peer, msg);
      if (msg.t === 'meta') return onMeta(peer, msg);
      if (msg.t === 'hello') return;
      return relay(peer, msg.t, str, msg);
    }
    relay(peer, t, str, null);
  };
}

function onPong(peer, msg) {
  peer.lastPong = Date.now();
  const ts = Number(msg.ts);
  if (!Number.isFinite(ts)) return;
  const rtt = Math.max(0, Date.now() - ts);
  peer.ping = peer.ping == null ? rtt : Math.round(peer.ping * 0.7 + rtt * 0.3);
}

function onMeta(peer, msg) {
  let changed = false;
  if (msg.name !== undefined) {
    const n = cleanName(msg.name, peer.name);
    if (n !== peer.name) { peer.name = n; changed = true; }
  }
  if (msg.controllers !== undefined && msg.controllers !== peer.controllers) {
    peer.controllers = msg.controllers;
    changed = true;
  }
  if (changed) broadcastPresence();
}

function relay(peer, t, str, parsed) {
  if (peer.role === 'host') {
    // Host -> guests. Need to know `to` cheaply: only parse if the raw text might contain it.
    let to = null;
    if (parsed) to = parsed.to ?? null;
    else if (str.length < 65536 || str.includes('"to"')) {
      try { const m = JSON.parse(str); to = m && m.to != null ? m.to : null; } catch { return; }
    }
    if (to != null) {
      const target = peers.get(String(to));
      if (target && target !== peer) sendToGuest(target, t, str);
      return;
    }
    const buf = Buffer.from(str, 'utf8');
    for (const p of peers.values()) {
      if (p.role !== 'guest') continue;
      sendToGuest(p, t, buf);
    }
    return;
  }
  // Guest -> host
  const host = hostId ? peers.get(hostId) : null;
  if (!host) {
    const now = Date.now();
    if (now - peer.lastNoHost >= 1000) {
      peer.lastNoHost = now;
      peer.conn.sendText('{"t":"noHost"}');
    }
    return;
  }
  let msg = parsed;
  if (!msg) { try { msg = JSON.parse(str); } catch { return; } }
  if (!msg || typeof msg !== 'object' || Array.isArray(msg)) return;
  msg.from = peer.id;
  host.conn.sendText(JSON.stringify(msg));
}

function sendToGuest(p, t, data) {
  if (t === 'snap' && p.conn.writableLength > BACKPRESSURE_BYTES) {
    p.dropped++;
    return;
  }
  if (typeof data === 'string') p.conn.sendText(data);
  else p.conn.sendBuffer(data);
}

function removePeer(peer, opts = {}) {
  if (!peers.has(peer.id)) return;
  peers.delete(peer.id);
  log(`- ${peer.name} (${peer.id}, ${peer.role})`);
  if (peer.id === hostId) {
    hostId = null;
    if (!opts.silentHostLeft) {
      const msg = Buffer.from('{"t":"hostLeft"}');
      for (const p of peers.values()) p.conn.sendBuffer(msg);
    }
  } else if (hostId) {
    const host = peers.get(hostId);
    if (host) host.conn.sendText(JSON.stringify({ t: 'peerLeft', id: peer.id }));
  }
  broadcastPresence();
}

setInterval(() => {
  const now = Date.now();
  const pingBuf = Buffer.allocUnsafe(8);
  pingBuf.writeBigUInt64BE(BigInt(now), 0);
  for (const p of [...peers.values()]) {
    if (now - p.lastPong > PONG_TIMEOUT_MS) {
      log(`! ${p.name} (${p.id}) timed out`);
      removePeer(p);
      p.conn.close(1001, 'ping timeout');
      continue;
    }
    p.conn.sendPing(pingBuf);
    p.conn.sendText(`{"t":"ping","ts":${now}}`);
  }
}, PING_INTERVAL_MS).unref();

setInterval(broadcastPresence, PRESENCE_INTERVAL_MS).unref();

function log(...args) {
  if (process.env.QUIET) return;
  console.log(new Date().toLocaleTimeString(), ...args);
}

// ---------------------------------------------------------------------------
// Startup
// ---------------------------------------------------------------------------

function printBanner() {
  const line = '='.repeat(66);
  const out = [];
  out.push('', line, '  Hockey Simulator — game server', line);
  out.push(`  On this PC:  http://localhost:${PORT}/?play=1`);
  const addrs = listAddresses().filter((a) => a.kind !== 'loopback');
  for (const a of addrs) {
    const label = a.kind === 'radmin' ? 'Radmin VPN — share this with friends' : `LAN (${a.iface})`;
    out.push(`  ${label}:  http://${a.address}:${PORT}/?play=1`);
  }
  if (!addrs.some((a) => a.kind === 'radmin')) {
    out.push('  (No Radmin VPN address (26.x.x.x) found — install/start Radmin VPN to play online.)');
  }
  out.push('');
  out.push('  Windows Firewall: if prompted, click "Allow access" for Node.js on');
  out.push('  Private networks, or friends will not be able to connect.');
  out.push('  Keep this window open while playing. Press Ctrl+C to stop.');
  out.push(line, '');
  console.log(out.join('\n'));
}

function start(host) {
  const server = http.createServer(onRequest);
  server.on('upgrade', handleUpgrade);
  server.on('clientError', (err, socket) => {
    try { socket.end('HTTP/1.1 400 Bad Request\r\n\r\n'); } catch { /* noop */ }
  });
  server.once('error', (err) => {
    if (host === '::' && (err.code === 'EAFNOSUPPORT' || err.code === 'EADDRNOTAVAIL' || err.code === 'EINVAL')) {
      start('0.0.0.0');
      return;
    }
    if (err.code === 'EADDRINUSE') {
      console.error(`\nPort ${PORT} is already in use. Is the server already running?\n` +
        `Close the other window, or set a different port (e.g. "set PORT=8081" / "PORT=8081 ./play.sh").\n`);
    } else {
      console.error('Server error:', err);
    }
    process.exit(1);
  });
  server.listen({ port: PORT, host, ipv6Only: false }, () => { printBanner(); initTts(); });
}

start('::');

process.on('SIGINT', () => { console.log('\nShutting down.'); process.exit(0); });
process.on('SIGTERM', () => process.exit(0));
