# 3v3 Hockey AI Simulator — Middle-earth Edition (3D, 2D & MEHL Engine)

A dependency-free **3-on-3 + Goalies** hockey simulator powered by rule-based **Utility AI**, real-time **Three.js WebGL 3D rendering**, procedural **Web Audio SFX**, editable **Blender (`.blend` / `.glb`)** character & arena assets, and a self-contained **MEHL League Integration Bridge** — alongside the classic 2D top-down Canvas view.

## Features

- **Main Menu, 3-Period Game Mode & Test Sandbox (`index.html`, `mehl_bridge.js`)**
  - **Main Menu on Launch:** Choose between **Game Mode** (pre-game Away vs. Home team selection, configurable `20:00` broadcast or real-time period clock, 3 regulation periods + sudden-death overtime, `Sim to Final`, and a full post-game **Box Score Modal** with Three Stars, period splits, scoring summary with primary/secondary assists, skater/goalie stats, and JSON export) or **Test Mode** (open AI & ratings lab sandbox).
- **Team Logos on Jerseys & Home Team Logo at Center Ice (`logos.js`, `renderer3d.js`, `renderer.js`)**
  - Built-in Middle-earth heraldic crests for all 8 core teams (`Blue`, `Red`, `Green`, `Yellow`, `Cyan`, `Purple`, `Black`, `White`), plus automatic support for external `MEHL` logo image URLs / SVGs / PNGs (and procedural custom shield crests with team colors & initials when no image URL is supplied).
  - Renders every team's crest flush on the front chest of both **3D Skater and Goalie jerseys** (`JerseyCrest`), and paints the **Home Team's logo beneath the Center-Ice glaze** inside the center faceoff circle in both 3D and 2D.
- **Real-Time 3D Arena, Optimized WebGL Pipeline & Editable Blender Models (`renderer3d.js`, `models/`)**
  - **4 Live Camera & Render Modes:** Switch seamlessly between **3D Broadcast**, **3D Action**, **3D Free Cam** (360° orbit/zoom/pan), and **2D Classic**, plus `GFX: High / Balanced / Fast` quality presets.
  - **Custom Middle-earth `.blend` & `.glb` Characters (15 Unique Models):** Individual sculpted models & tailored physical builds (`heightFt`, `widthScale`, `reachScale`, `mass`) for *Aragorn*, *Legolas*, *Boromir*, *Gimli*, *Frodo*, *Pippin*, *Merry*, *Sam*, *Faramir*, *Eowyn*, *Arwen*, *Haldir*, *Eomer*, *Azog*, & *Balin*, plus generic `skater.glb`, `goalie.glb` (with team-colored modern cat-eye mask & 2-segment knee-jointed butterfly pads), `goal_net.glb`, and `puck.glb`.
  - **All 17 Official MEHL Franchises Bundled:** Includes die-cut transparent crests in `logos/*.png` and full 4-player Middle-earth rosters in `mehl_bridge.js`.
- **Procedural Web Audio Hockey SFX (`audio.js`)**
  - Subtle pink-noise ice glide & turn-carve whispers, crisp stick passes & receptions, wrist shots vs. booming slapshots, padded goalie save thuds, metallic goalpost **`PING!`** resonances, heavy body checks, and an arena brass **goal horn**.

## Integrating with the `MEHL` Repository (`embed_widget.js`, `mehl_bridge.js`)

Long-term season/playoff scheduling, standings, and career stats stay in **`MEHL`**, while single-game simulation, 3D presentation, and game box-score / NotebookLM log generation live here in **`hockey_simulator`**. See **`AGENTS.md`** for full maintainer & agent details.

1. **Direct Shadow-DOM Widget Mount (`embed_widget.js` / `dist/hockey_sim_widget.iife.js` — Primary for `MEHL`):**
   - Mounts the complete 3D/2D simulator directly into a `<div>` (`window.HockeySimulatorWidget.mountHockeySimulatorWidget(hostEl, { logosMap, modelLoader, initialMatchup, onGameComplete })`) with **zero `<iframe>`** and **zero dynamic ES `import()`**, working seamlessly in both standard browsers and sandboxed `about:srcdoc` preview panes.
   - Rebuild `dist/hockey_sim_widget.iife.js` after any JS/CSS edit via `scripts/build_embed_bundle.mjs` (see `AGENTS.md`).
2. **Headless CLI Subprocess (for Python or Node Season/Batch Sims):**
   ```bash
   node scripts/sim_game_cli.mjs matchup_input.json game_result.json
   # or try a built-in MEHL franchise demo:
   node scripts/sim_game_cli.mjs --demo
   ```
3. **Direct ES Module Import (`mehl_bridge.js`):**
   ```js
   import { simulateGameHeadless } from './mehl_bridge.js';
   const gameResult = simulateGameHeadless(matchupInput);
   ```

## Customizing 3D Models in Blender

1. Open any `.blend` file in `models/` in **Blender**, edit meshes, and export as **glTF 2.0 (`.glb`)** (`+Y Up` enabled).
2. To regenerate models via headless Blender:
   ```bash
   blender --background --python scripts/generate_models.py -- --only-new   # Only custom character models
   blender --background --python scripts/generate_models.py                 # Rebuild all 19 .blend & .glb assets
   ```

## Running Locally

```bash
python3 -m http.server 8000
```

## Project Structure

- `AGENTS.md` — Architecture boundary, `hockey_sim_widget.iife.js` rebuild checklist, and custom 3D player workflow
- `index.html` — Standalone Main Menu, 3-Period Game Mode, Test Sandbox, and Final Box Score Modal
- `embed_widget.js` & `dist/hockey_sim_widget.iife.js` — Shadow-DOM mountable 3D/2D widget & self-contained IIFE bundle for `MEHL`
- `mehl_bridge.js` — `MEHL` input/output JSON normalizer, 17 MEHL franchises, `CHARACTER_MODEL_MAP`, `KNOWN_PLAYER_BUILDS`, and headless runner
- `logos.js` & `logos/` — Studio-clean die-cut MEHL PNG crests, built-in SVG shields, and `data:` URI override registry
- `renderer3d.js` — Three.js WebGL 3D rink, jersey chest crests, center-ice logo, `.glb` loader (`modelLoader` + URL), and animations
- `renderer.js` — Classic 2D HTML5 Canvas top-down rink renderer with center-ice logo
- `ai.js` — Utility-scoring decision engine, dynamic team palettes, 8 Fellowship/Color rosters, and linear rating scaling
- `physics.js` — Skating momentum, rounded-rink collisions, poke-checks, body checks, goalie saves, and per-player stats
- `audio.js` — Procedural Web Audio API synthesizer for arena & ice sound effects
- `scripts/build_embed_bundle.mjs` — Compiles `dist/hockey_sim_widget.iife.js` (Three.js + CSS + widget)
- `scripts/sim_game_cli.mjs` — Headless single-game CLI runner for `MEHL` integration
- `scripts/generate_models.py` — Headless Blender Python script that builds all 19 `.blend` & `.glb` assets
- `models/` — Editable `.blend` source files and `.glb` runtime 3D models
- `style.css` — Responsive layout, Main Menu, scoreboard, and Box Score modal styling
