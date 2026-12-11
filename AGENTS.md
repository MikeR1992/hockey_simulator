# Agent & Maintainer Guide — `hockey_simulator`

This repository (`MikeR1992/hockey_simulator`) owns **all single-game simulation & presentation**:
3v3 + Goalie physics, rule-based Utility AI, Three.js WebGL 3D rendering, classic 2D Canvas fallback, procedural Web Audio SFX, Middle-earth team crests, and Blender `.blend` / `.glb` 3D character models.

Long-term league logistics (34-day regular-season schedules, conference standings, playoff brackets, career/season CSV stats, atomic file commits, and GitHub auto-push) live in the companion repository **`MikeR1992/MEHL`**.

---

## 1. Critical Rule When Editing Any JS or CSS File

`MEHL` embeds this simulator directly into its DOM (inside a Shadow Root — **no `<iframe>`**) using the pre-bundled IIFE file **`dist/hockey_sim_widget.iife.js`**.

Whenever you modify **`ai.js`**, **`physics.js`**, **`renderer3d.js`**, **`character_customizer.js`**, **`renderer.js`**, **`logos.js`**, **`audio.js`**, **`commentary.js`**, **`replay.js`**, **`mehl_bridge.js`**, **`embed_widget.js`**, or **`style.css`**, **always rebuild `dist/hockey_sim_widget.iife.js`** before committing and pushing:

```bash
# Install build-only dependencies in /tmp (keeps this repo free of node_modules)
npm --prefix /tmp/hsim_build install --no-audit --no-fund three@0.170.0 esbuild

# Rebuild dist/hockey_sim_widget.iife.js
NODE_PATH=/tmp/hsim_build/node_modules node scripts/build_embed_bundle.mjs
```

> **Why IIFE + `modelLoader` instead of ES `import()` or `<iframe>`?**
> Sandboxed preview browsers (such as Antigravity's Preview pane) render host apps inside `about:srcdoc`, where nested `<iframe>` subframes are blocked and relative ES `import('/...')` specifiers fail (`Failed to resolve module specifier`). `dist/hockey_sim_widget.iife.js` bundles Three.js, `GLTFLoader`, `OrbitControls`, CSS, and `window.HockeySimulatorWidget` with **zero runtime `import()` calls**, and `renderer3d.js` parses `.glb` `ArrayBuffer`s in memory via `options.modelLoader` + `GLTFLoader.parse(...)`.

---

## 2. 3D Player & Coach Customizations (`models/` + `character_customizer.js`)

**All 68 MEHL players and all 17 MEHL coaches have bespoke 3D appearances & tailored physical builds:**
- **15 Blender `.blend` + `.glb` character models in `models/`:**
  `aragorn`, `legolas`, `boromir`, `gimli`, `frodo`, `pippin`, `merry` (goalie), `sam` (goalie), `faramir`, `eowyn`, `arwen`, `haldir`, `eomer`, `azog`, `balin`
- **53 Procedural 3D character customizations in `character_customizer.js` (`applyProceduralPlayerCustomization`):**
  Customizes all remaining 39 skaters and 14 goalies directly on top of `skater.glb` / `goalie.glb` with zero extra network downloads (winged Gondor/Dol Amroth helms, Thranduil's antler/berry crown, Dain's red mohawk & boar-tusk braids, Dwalin's tattooed bald head & war-axes, Bofur's ear-flap hat, Bifur's embedded orc axe, Bombur's belly & chin-loop beard, Mouth of Sauron's tall miter helm & teeth, Beregrond's winged goalie mask, Torch Orc's blazing torch, Lurtz's White Hand warpaint, Smeagol's giant pale eyes, Rosie Cotton's ribbon, etc.).
- **17 Far-Side Bench Coaches in `character_customizer.js` (`createCoachesBenchController`):**
  Renders Away (`x=76, z=-5`) & Home (`x=124, z=-5`) Coaches' Benches right behind the far-side glass (`Will Whitfoot`, `Gaffer Gamgee`, `Mr. Grubb`, `Gandalf`, `Saruman`, `Radagast`, `Alatar`, `Pallando`, `Galadriel`, `Cirdan`, `Gwaihir` Great Eagle, `Treebeard` Ent, `Beorn`, `Sauron`, `Witch-king of Angmar`, `Khamul`, and `King of the Dead`), tracking the puck and celebrating goals!
- **Base rigs & arena props (4 core models):**
  `skater`, `goalie`, `goal_net`, `puck`

To add or tweak a character via Blender:

1. **Sculpt in `scripts/generate_models.py`:**
   - Add a `build_<player>()` function using `build_skater_rig(m, skin_mat=..., body_w=..., head_radius=..., head_scale=...)` (or `build_goalie_rig(m)` for a goalie) and `save_blend_and_glb("<player_id>")`.
   - Run headless Blender:
     ```bash
     blender --background --python scripts/generate_models.py -- --only-new
     ```
   - Named materials `JerseyPrimary`, `GoalieMaskTeam`, `HelmetPrimary`, `PantsDark`, and `CaptainGold` are automatically recolored per team by `renderer3d.js`.

2. **Register Model & Physical Proportions in `ai.js` and `mehl_bridge.js`:**
   - Add `<player_id>: './models/<player_id>.glb'` to `CHARACTER_MODEL_MAP` in `mehl_bridge.js`.
   - Add or tune the player's `build: { heightFt, widthScale, reachScale, mass, radius }` in `DEFAULT_TEAMS` (`ai.js`) or `KNOWN_PLAYER_BUILDS` (`mehl_bridge.js`) so **both** standalone mode and `MEHL` Season/Playoff games apply their exact height, width/slimness, reach, and body-check mass.

3. **Rebuild the Embed Bundle & Push:**
   - Run `NODE_PATH=/tmp/hsim_build/node_modules node scripts/build_embed_bundle.mjs`.
   - Commit `models/<player_id>.blend`, `models/<player_id>.glb`, `scripts/generate_models.py`, `ai.js`, `mehl_bridge.js`, and `dist/hockey_sim_widget.iife.js` (note: `*.blend1` backups are git-ignored).
   - If `MEHL` is open in a browser, bump `?v=N` on `/static/hockey_sim_widget.js?v=N` in `MEHL/webapp/static/index.html` if needed to bust browser script cache.

---

## 3. MEHL Integration Paths

All three paths share the exact same matchup input & `buildMEHLGameResult` output contract in `mehl_bridge.js`:
1. **Direct Shadow-DOM Widget (`embed_widget.js` / `dist/hockey_sim_widget.iife.js`):** Primary live 3D/2D broadcast mount used by `MEHL` (`window.HockeySimulatorWidget.mountHockeySimulatorWidget(hostEl, { logosMap, modelLoader, initialMatchup, onGameComplete })`).
2. **Headless CLI (`scripts/sim_game_cli.mjs`):** Used by `MEHL` when clicking `Sim Game` / `Sim Day N` or running terminal batch sims (`node scripts/sim_game_cli.mjs input.json output.json`). Executes the exact same 60Hz `stepSimulation` physics & Utility AI loop at ~15–25ms per full 3-period game.
3. **Standalone Web App (`index.html`):** Hosted on GitHub Pages at `https://miker1992.github.io/hockey_simulator/` with Main Menu, 3-Period Game Mode (all 17 MEHL franchises + 8 Color teams), and Test Sandbox (or locally with TTS proxy via `python3 scripts/serve_with_tts.py`).

---

## 4. Gameplay Traits, TV Broadcast Pace, Commentary, Pre-Game Show & Instant Replay

- **Handedness & Tunable Styles (`PLAYER_TRAITS` in `ai.js`, `mirrorSubtreeAcrossZ` in `renderer3d.js`):** Elves + Faramir & Eowyn shoot Left (`'L'`); Men/Dwarves/Hobbits/Orcs default Right (`'R'`). Styles (`sniper`, `playmaker`, `grinder`, `aggressive`, `elusive`, `balanced`) and Team Defense (`auto`, `man`, `zone`) are live-tunable in the Inspector UI.
- **TV Broadcast Pace (`LIVE_BROADCAST_PACE = 0.75` in `physics.js`):** Scales `1x` visual playback to ~18–20.4 mph skating speed on the 200-ft rink while keeping game clock & stats 100% identical to headless simulations.
- **Two-Announcer Broadcast Booth (`commentary.js`):** Pairs **Halbarad** (Play-by-Play) and **Bilbo** (Color & Lore Analyst) via `/api/tts` (Piper Local Neural TTS with Turn-2 background prefetching, falling back to browser `speechSynthesis` on static hosts) + live `Booth: Voice / Captions / Off` toggle.
- **Pre-Game Broadcast Show & Warmups (`pregame.js` + `renderer3d.js`):** Runs a ~45-second 5-chapter broadcast before opening faceoff (Arena Warmups & Tale of the Tape, Behind-the-Benches Coach Pan, Away & Home Skater/Goalie Warmup Spotlights with Good/Bad statistical lower-thirds, and Center-Ice Lineups), skippable via `Next ▸`, `Skip Warmup ⏭` (`Esc`), or `Pre-Game: On / Off`.
- **Dual-Angle `0.5x` Instant Replay (`replay.js` + `renderer3d.js`):** Maintains a rolling 2.8 sim-second ring buffer and plays two `0.5x` slow-motion camera angles (`ANGLE 1/2 • SLOT CAM` and `ANGLE 2/2 • CREASE CAM`) by default after Goals and high-danger Significant Saves (`onSignificantSave`), with `Next Angle ▸`, `Skip Replay ⏭` (`Esc`), and `Replays: On / Off` controls.

---

## 5. Playable Game Layer (`game/`, `scripts/game_server.mjs`, `play.bat` / `play.sh`)

- **Standalone Play Hub (`game/play_hub.js`, `game/play_hub.css`):** Mounted on `index.html` (skipped when `?embed=mehl`, so `MEHL`'s embedded widget stays lean). Supports **Exhibition**, **New Season**, **New Playoffs**, and **Load/Copy/Export/Import Saves** (`saves/*.json` on disk via `/api/saves`, falling back to `localStorage` on static hosts like GitHub Pages).
- **Controllers & Skater Control (`game/input.js`, `game/human_control.js`):** Polls 1–8 Web Gamepad API controllers + keyboard, drives `callbacks.onHumanControl` inside `stepSimulation`, supports **Auto (follow puck)** or **Player Lock** (goalies always stay AI-controlled), and renders `P1`–`P8` colored rings/tags + `cameraMode === 'game'` in `renderer3d.js`. AI-only simulation paths are completely untouched when `p.humanCtrl` is absent.
- **LAN / Radmin Multiplayer (`scripts/game_server.mjs`, `game/net.js`, `game/snapshot.js`):** Zero-dependency Node HTTP + WebSocket (`/ws`) relay. Loopback browser is authoritative host; friends join `http://<host-radmin-ip>:8080/?play=1` with zero install, see live presence + ping badges, navigate mirrored menus, send compact gamepad intents, and render 30 Hz delta snapshots.
