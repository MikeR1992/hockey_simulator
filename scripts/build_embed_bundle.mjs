#!/usr/bin/env node
// Builds a single self-contained browser IIFE bundle (`dist/hockey_sim_widget.iife.js`)
// containing Three.js, GLTFLoader, OrbitControls, SkeletonUtils, style.css, and
// `mountHockeySimulatorWidget` on `window.HockeySimulatorWidget`.
// Designed for host webapps (like `MEHL`) and sandboxed `about:srcdoc` preview panes
// where dynamic ES module `import()` specifiers cannot be resolved.

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);

const esbuild = require('esbuild');
const threeEntry = require.resolve('three');
const threeRoot = path.resolve(path.dirname(threeEntry), '..');

const cssText = fs.readFileSync(path.join(repoRoot, 'style.css'), 'utf8');
const outDir = path.join(repoRoot, 'dist');
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, 'hockey_sim_widget.iife.js');

const threeAliasPlugin = {
  name: 'three-alias',
  setup(build) {
    build.onResolve({ filter: /^three$/ }, () => ({
      path: path.join(threeRoot, 'build', 'three.module.js')
    }));
    build.onResolve({ filter: /^three\/addons\/(.+)$/ }, args => {
      const sub = args.path.slice('three/addons/'.length);
      return { path: path.join(threeRoot, 'examples', 'jsm', sub) };
    });
  }
};

await esbuild.build({
  entryPoints: [path.join(repoRoot, 'embed_widget.js')],
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['es2020'],
  outfile: outFile,
  plugins: [threeAliasPlugin],
  banner: {
    js: `globalThis.__HOCKEY_SIM_INLINE_CSS__=${JSON.stringify(cssText)};`
  }
});

const stat = fs.statSync(outFile);
console.log(`Built ${outFile} (${(stat.size / 1024).toFixed(1)} KB)`);
