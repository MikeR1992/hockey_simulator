// ============================================================================
// game/sim_pool.js — Background headless-game simulation pool
// ============================================================================
// API
//   simulateMatchups(rawInputs, {onProgress, signal, stripLog=false, poolSize}) -> Promise<result[]>
//       Runs every raw matchup input (as accepted by normalizeMatchupInput /
//       simulateGameHeadless, e.g. from league.buildMatchupInput) and resolves with
//       MEHL game results in the same order as the inputs.
//       onProgress({done, total, index, result, backend:'worker'|'main'}) fires per game.
//       signal: AbortSignal — rejects with an AbortError (name 'AbortError'); busy
//       workers are terminated (they will be respawned on the next call).
//   simulateMatchupNow(rawInput, engineOptions?) -> result     synchronous, main thread
//   getPoolInfo() -> {backend:'unknown'|'worker'|'main', size, workers}
//   terminatePool()                                            kill idle/busy workers
//   defaultPoolSize() -> clamp(navigator.hardwareConcurrency - 1, 1, 6)
//
// Workers: module workers (`{type:'module'}`) loading ./sim_worker.js, whose import
// graph (mehl_bridge.js -> ai.js / physics.js) has no bare 'three' specifier and no
// import-time DOM access. If Worker is unavailable, construction throws, or a worker
// fails to load / crashes, the remaining games fall back to the main thread, one
// game per macrotask (setTimeout yield between games so the UI can repaint).

import { simulateGameHeadless } from '../mehl_bridge.js';

const READY_TIMEOUT_MS = 20000;

let backend = 'unknown';
let slots = []; // { worker, ready: Promise<boolean>, alive, busy }
let jobSeq = 0;

export function defaultPoolSize() {
  const hc = (typeof navigator !== 'undefined' && navigator.hardwareConcurrency) || 2;
  return Math.max(1, Math.min(6, hc - 1));
}

export function getPoolInfo() {
  return { backend, size: defaultPoolSize(), workers: slots.filter(s => s.alive).length };
}

export function simulateMatchupNow(rawInput, engineOptions = {}) {
  return simulateGameHeadless(rawInput, engineOptions);
}

export function terminatePool() {
  for (const s of slots) {
    try { s.worker.terminate(); } catch (_) { /* ignore */ }
    s.alive = false;
  }
  slots = [];
}

function makeAbortError() {
  try {
    return new DOMException('Simulation aborted', 'AbortError');
  } catch (_) {
    const e = new Error('Simulation aborted');
    e.name = 'AbortError';
    return e;
  }
}

const yieldToEventLoop = () => new Promise(r => setTimeout(r, 0));

function spawnSlot() {
  if (typeof Worker === 'undefined') return null;
  let worker;
  try {
    worker = new Worker(new URL('./sim_worker.js', import.meta.url), { type: 'module' });
  } catch (err) {
    console.warn('[sim_pool] Worker construction failed, using main thread:', err);
    return null;
  }
  const slot = { worker, alive: true, busy: false, onResult: null, onCrash: null };
  slot.ready = new Promise(resolve => {
    let settled = false;
    const finish = (ok) => { if (!settled) { settled = true; clearTimeout(timer); resolve(ok); } };
    const timer = setTimeout(() => { slot.alive = false; finish(false); }, READY_TIMEOUT_MS);
    worker.addEventListener('message', (ev) => {
      const msg = ev.data || {};
      if (msg.type === 'ready') finish(true);
      else if (msg.type === 'result' && slot.onResult) slot.onResult(msg);
    });
    const crash = (ev) => {
      if (ev && typeof ev.preventDefault === 'function') ev.preventDefault();
      slot.alive = false;
      finish(false);
      if (slot.onCrash) slot.onCrash(ev);
    };
    worker.addEventListener('error', crash);
    worker.addEventListener('messageerror', crash);
  });
  return slot;
}

function runOnSlot(slot, input, options) {
  return new Promise((resolve, reject) => {
    const jobId = ++jobSeq;
    slot.busy = true;
    slot.onResult = (msg) => {
      if (msg.jobId !== jobId) return;
      slot.busy = false;
      slot.onResult = null; slot.onCrash = null;
      if (msg.ok) resolve(msg.result);
      else reject(Object.assign(new Error(msg.error || 'Simulation failed'), { kind: 'sim' }));
    };
    slot.onCrash = (ev) => {
      slot.busy = false;
      slot.onResult = null; slot.onCrash = null;
      const m = ev && (ev.message || (ev.error && ev.error.message));
      reject(Object.assign(new Error(`Worker crashed${m ? `: ${m}` : ''}`), { kind: 'crash' }));
    };
    try {
      slot.worker.postMessage({ type: 'sim', jobId, input, options });
    } catch (err) {
      slot.busy = false;
      reject(Object.assign(err instanceof Error ? err : new Error(String(err)), { kind: 'post' }));
    }
  });
}

async function ensureSlots(count) {
  slots = slots.filter(s => s.alive);
  while (slots.length < count) {
    const s = spawnSlot();
    if (!s) break;
    slots.push(s);
  }
  const readiness = await Promise.all(slots.map(s => s.ready));
  slots = slots.filter((s, i) => {
    if (readiness[i] && s.alive) return true;
    try { s.worker.terminate(); } catch (_) { /* ignore */ }
    return false;
  });
  return slots.slice(0, count);
}

export async function simulateMatchups(rawInputs, { onProgress, signal, stripLog = false, poolSize } = {}) {
  const inputs = Array.from(rawInputs || []);
  const total = inputs.length;
  const results = new Array(total);
  if (!total) return results;
  if (signal && signal.aborted) throw makeAbortError();

  let done = 0;
  let aborted = false;
  const report = (index, result, via) => {
    done++;
    if (onProgress) {
      try { onProgress({ done, total, index, result, backend: via }); } catch (e) { console.error(e); }
    }
  };

  let abortReject;
  const abortPromise = new Promise((_, rej) => { abortReject = rej; });
  abortPromise.catch(() => {});
  const onAbort = () => {
    aborted = true;
    // Busy workers can't be interrupted mid-game; kill them (respawned next call).
    for (const s of slots) if (s.busy) { try { s.worker.terminate(); } catch (_) { /* ignore */ } s.alive = false; }
    slots = slots.filter(s => s.alive);
    abortReject(makeAbortError());
  };
  if (signal) signal.addEventListener('abort', onAbort, { once: true });

  const engineOpts = {};
  const mainQueue = [];
  let next = 0;

  const work = async () => {
    // ---- Worker phase ----
    let active = [];
    if (backend !== 'main') {
      const want = Math.max(1, Math.min(total, poolSize || defaultPoolSize()));
      active = await ensureSlots(want);
      if (!active.length) {
        if (backend === 'unknown') console.warn('[sim_pool] No module workers available; simulating on main thread.');
        backend = 'main';
      } else {
        backend = 'worker';
      }
    }
    if (aborted) return;

    await Promise.all(active.map(async (slot) => {
      while (!aborted && slot.alive && next < total) {
        const idx = next++;
        try {
          const res = await runOnSlot(slot, inputs[idx], { stripLog, engine: engineOpts });
          if (aborted) return;
          results[idx] = res;
          report(idx, res, 'worker');
        } catch (err) {
          if (aborted) return;
          // Sim error or crash: retry this game on the main thread.
          console.warn('[sim_pool] worker job failed, retrying on main thread:', err.message);
          mainQueue.push(idx);
          if (err.kind !== 'sim') {
            slot.alive = false;
            try { slot.worker.terminate(); } catch (_) { /* ignore */ }
          }
        }
      }
    }));
    slots = slots.filter(s => s.alive);
    if (aborted) return;

    // ---- Main-thread phase (fallback + leftovers) ----
    while (next < total) mainQueue.push(next++);
    for (const idx of mainQueue) {
      await yieldToEventLoop();
      if (aborted) return;
      const res = simulateGameHeadless(inputs[idx], engineOpts);
      if (stripLog) delete res.log_text;
      results[idx] = res;
      report(idx, res, 'main');
    }
  };

  try {
    await Promise.race([work(), abortPromise]);
  } finally {
    if (signal) signal.removeEventListener('abort', onAbort);
  }
  if (aborted) throw makeAbortError();
  return results;
}
