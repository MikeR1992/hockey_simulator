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
  - **Custom Fellowship `.blend` & `.glb` Characters:** Individual sculpted models for *Aragorn*, *Legolas*, *Boromir*, *Gimli*, *Frodo*, *Pippin*, *Merry*, & *Sam*, plus generic `skater.glb`, `goalie.glb` (with team-colored modern cat-eye mask & 2-segment knee-jointed butterfly pads), `goal_net.glb`, and `puck.glb`.
- **Procedural Web Audio Hockey SFX (`audio.js`)**
  - Subtle pink-noise ice glide & turn-carve whispers, crisp stick passes & receptions, wrist shots vs. booming slapshots, padded goalie save thuds, metallic goalpost **`PING!`** resonances, heavy body checks, and an arena brass **goal horn**.

## Integrating with the `MEHL` Repository (`mehl_bridge.js`)

Long-term season/playoff scheduling, standings, and career stats stay in **`MEHL`**, while single-game simulation, 3D presentation, and game box-score generation live here in **`hockey_simulator`**. Three clean integration paths share the exact same JSON contract:

1. **Watch / Play Live in Browser (`window.postMessage` or URL Params):**
   - Embed or open `index.html` from `MEHL`. When `hockey_simulator` loads, it posts `{ type: 'MEHL_SIM_READY', version: '1.0' }` to `window.parent` / `window.opener`.
   - Send `{ type: 'MEHL_START_GAME', payload: matchupInput }` via `postMessage` (or pass `?matchup=<url_or_base64>`).
   - When the game ends (`FINAL` / `FINAL/OT`), `hockey_simulator` automatically posts `{ type: 'MEHL_GAME_COMPLETE', payload: gameResult }` back with full team totals, period splits, chronological `scoringSummary` (`G`, `A1`, `A2`, `GWG`, `OTW`), and per-player `playerStats` (`goals`, `assists`, `points`, `shots_taken`, `hits`, `takeaways`, `saves`, `shots_seen`, `goals_against`, `save_pct`, `shutout`).
2. **Headless CLI Subprocess (for Python or Node Season/Batch Sims):**
   ```bash
   node scripts/sim_game_cli.mjs matchup_input.json game_result.json
   # or try a built-in MEHL Season 1 franchise demo:
   node scripts/sim_game_cli.mjs --demo
   ```
3. **Direct ES Module Import (JavaScript / TypeScript):**
   ```js
   import { simulateGameHeadless } from './mehl_bridge.js';
   const gameResult = simulateGameHeadless(matchupInput);
   ```

## Customizing 3D Models in Blender

1. Open any `.blend` file in `models/` in **Blender**, edit meshes, and export as **glTF 2.0 (`.glb`)** (`+Y Up` enabled).
2. To regenerate all starter `.blend` and `.glb` files from scratch:
   ```bash
   blender --background --python scripts/generate_models.py
   ```

## Running Locally

```bash
python3 -m http.server 8000
```

## Project Structure

- `index.html` — Main Menu, 3-Period Game Mode, Test Sandbox, Final Box Score Modal, and 60 FPS loop
- `mehl_bridge.js` — `MEHL` input/output JSON normalizer, assist & GWG tracker, headless full-game runner, and `postMessage` bridge
- `logos.js` — Built-in Middle-earth SVG crests, procedural custom team shields, and async external logo loader
- `renderer3d.js` — Three.js WebGL 3D rink, jersey chest crests, center-ice logo, `.glb` loader, and procedural animations
- `renderer.js` — Classic 2D HTML5 Canvas top-down rink renderer with center-ice logo
- `ai.js` — Utility-scoring decision engine, dynamic team palettes, 8 default rosters, and linear rating scaling
- `physics.js` — Skating momentum, rounded-rink collisions, poke-checks, body checks, goalie saves, and per-player stats
- `audio.js` — Procedural Web Audio API synthesizer for arena & ice sound effects
- `scripts/sim_game_cli.mjs` — Headless single-game CLI runner for `MEHL` integration
- `scripts/generate_models.py` — Headless Blender Python script that builds all `.blend` & `.glb` assets
- `models/` — Editable `.blend` source files and `.glb` runtime 3D models
- `style.css` — Responsive layout, Main Menu, scoreboard, and Box Score modal styling
