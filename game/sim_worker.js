// ============================================================================
// game/sim_worker.js — Module Web Worker running headless MEHL games
// ============================================================================
// Spawned by game/sim_pool.js via
//   new Worker(new URL('./sim_worker.js', import.meta.url), { type: 'module' })
//
// Import graph: ../mehl_bridge.js -> ../ai.js, ../physics.js (-> ../ai.js).
// None of these import 'three' (workers do NOT inherit the page import map) or
// touch DOM APIs at module-evaluation time, so this loads in a module worker.
//
// Protocol:
//   worker -> main : { type: 'ready' }                      (after module load)
//   main -> worker : { type: 'sim', jobId, input, options } (options: {stripLog})
//   worker -> main : { type: 'result', jobId, ok: true, result, ms }
//                  | { type: 'result', jobId, ok: false, error }

import { simulateGameHeadless } from '../mehl_bridge.js';

const scope = typeof self !== 'undefined' ? self : globalThis;

scope.onmessage = (event) => {
  const msg = event.data || {};
  if (msg.type !== 'sim') return;
  const t0 = Date.now();
  try {
    const result = simulateGameHeadless(msg.input || {}, msg.options?.engine || {});
    if (msg.options && msg.options.stripLog) delete result.log_text;
    scope.postMessage({ type: 'result', jobId: msg.jobId, ok: true, result, ms: Date.now() - t0 });
  } catch (err) {
    scope.postMessage({
      type: 'result',
      jobId: msg.jobId,
      ok: false,
      error: String((err && (err.stack || err.message)) || err)
    });
  }
};

scope.postMessage({ type: 'ready' });
