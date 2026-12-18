# 3v3 Hockey AI Simulator — Middle-earth Edition (3D, 2D & MEHL Engine)

A dependency-free playable **3-on-3 + Goalies** hockey game and AI simulator featuring Xbox controller & keyboard support, **Exhibition / Season / Playoffs** modes with save slots, **Radmin VPN / LAN multiplayer** (zero install for friends), real-time **Three.js WebGL 3D rendering**, procedural **Web Audio SFX**, editable **Blender (`.blend` / `.glb`)** character & arena assets, and **MEHL League Integration**.

---

## Quick Start — How to Launch the Game (Host / Solo)

> **One-time setup (Host PC only):** Install **[Node.js LTS](https://nodejs.org)** (Windows PowerShell: `winget install OpenJS.NodeJS.LTS`). No `npm install` or Python installation is needed — `play.bat` sets up the built-in Piper neural announcer voices automatically on first launch (see *Commentary Voices* below).

1. **Download or clone this repository** to your PC:
   ```bash
   git clone https://github.com/MikeR1992/hockey_simulator.git
   ```
   *(Or click **Code → Download ZIP** on GitHub and extract it.)*
2. **Start the game server:**
   - **Windows:** Double-click **`play.bat`** in the folder.
   - **macOS / Linux:** Run `./play.sh` (or `npm start`) in a terminal.
3. **Allow Windows Firewall (first time only):** If Windows asks, click **Allow access** for Node.js on **Private networks** (Radmin VPN counts as a private network).
4. **Play!** A **"Hockey Simulator Server"** window will stay open in the background and your browser will open directly to the **Play Hub** (`http://localhost:8080/?play=1`).
   - Keep the server window open while playing; press `Ctrl+C` or close it when done.
   - Need a different port? Run `set PORT=8081` before `play.bat` (or `PORT=8081 ./play.sh`).

---

## How to Play Multiplayer

Every mode (**Exhibition**, **Season**, and **Playoffs**) supports multiplayer — co-op on the same team or head-to-head.

### Option A: Online with Friends via Radmin VPN *(Recommended — No Game Install for Friends!)*

Friends do **not** need Git, Node.js, or this repository — only **Radmin VPN** and **Chrome or Edge**.

1. **Everyone installs [Radmin VPN](https://www.radmin-vpn.com)** (free).
2. **Host creates a network:** In Radmin VPN, click **Network → Create network**, choose a network name & password, and share them with your friends.
3. **Friends join the network:** In Radmin VPN, click **Network → Join network** and enter the host's network name & password.
4. **Host starts the game** with `play.bat` (or `./play.sh`). Look at the **"How Another Player Joins"** box at the top of the menu (or the server console window) for your Radmin link — it looks like:
   ```text
   http://26.x.x.x:8080/?play=1
   ```
   Click **📋 Copy Link** and send it to your friends.
5. **Friends open that link in Chrome or Edge.** They will appear in the top connection bar with a green dot + live ping (`ms`), and see the host's menus mirrored live.
6. **Connect controllers:** Each player plugs in (or Bluetooth-pairs) an **Xbox controller** and presses any button (or presses a key on keyboard) to appear in the bottom lobby bar as `P1`, `P2`, etc.

Instant replays, the 10:00 major brawls, stretcher hits and other cutscenes play for everyone in online games (the host's presentation is mirrored to guests). More than 50% of players must press **`Start`** or **`A`** (e.g., both players in a 2-player game) to skip a cutscene. Only the long pre-game show is skipped online.

### Option B: Same Wi-Fi / Home LAN
Skip Radmin VPN and send your friend the **LAN** link shown in the **"How Another Player Joins"** box (e.g., `http://192.168.x.x:8080/?play=1`).

### Option C: Same PC (Couch Co-op / Versus)
Plug in 2 or more Xbox controllers (or mix controllers + keyboard) on the same computer and press any button on each controller to join the lobby.

### Picking Teams, Co-op vs. Versus, and Player Lock
On the **Team Select** screen:
- Push **Left / Right (`◀` / `▶`)** on your controller (or click `◀` / `▶`) to move your chip to **Away**, **Spectate**, or **Home** — put two players on the same side for co-op, or opposite sides for head-to-head.
- Push **Up / Down (`▲` / `▼`)** to cycle through all 17 MEHL franchises + 8 Fellowship teams.
- Press **`X`** (`Tab` on keyboard, or click **🔒 Toggle player**) to switch between **Auto (follows the puck)** and **Locked to a specific skater** (goalies always stay AI-controlled).
- Press **`Start`** (`Enter`, or click **🏒 Drop the Puck**) to start the game.

---

## Controls

When playing (not simulating), the rink expands to fill your window by default with a compact **Score + Shots (`SOG`) + Clock HUD overlay** on top of the ice (and smart WebGL pixel-budget capping so full-screen / high-DPI monitors stay smooth at 60 FPS). Click **`⛶ Full Screen`** in the Play Hub header, Pause menu, or bottom-right corner at any time for true full-screen play, or **`📊 Classic UI`** if you want the simulator panels. **3D Game Cam** automatically tracks your controlled skater from behind while facing the net you are trying to score on — so pushing **Up** on the Left Stick always skates straight toward your attacking net, and in the defensive zone the camera smoothly zooms out so you can see your goalie and the defensive ice clearly. In online head-to-head games, each player's camera faces *their* own attacking net.

### Xbox Controller
| Input | Offense (With Puck) | Without Puck / Faceoffs |
| :--- | :--- | :--- |
| **Left Stick (`LS`)** | Skate & aim (`Up` = toward attacking net) | Skate & angle gap |
| **`L3` / hold `LT`** | Hustle sprint | Hustle sprint |
| **Right Stick (`RS`) Push Forward (`↑`)** | Wrist / snap shot | One-timer off-puck • Defense: check forward |
| **Right Stick (`RS`) Pull Back (`↓`) → Forward (`↑`)** | Slapshot windup & fire *(release to center to fake)* | Defense: directional body check |
| **Right Stick (`RS`) Left / Right (`←` / `→`)** | Wide left / right deke | Defense: directional body check toward opponent |
| **Right Stick (`RS`) on Faceoff** | — | Flick in any direction (`↓` back, `←`/`→`/`↑` push) right at the puck drop to win the draw |
| **`A`** | Protect puck | **Teammate has puck:** tap stick & call for pass *(an AI carrier passes only if you're the better option — it keeps driving when it has a clear lane to the net)* • **Defense:** stick lift |
| **`RT`** | Aimed pass | **Teammate has puck:** call for pass • **Defense:** switch player |
| **`RB`** | Does nothing alone *(so a poke-check steal never fires the puck away)* • **`RB` + Right Stick `↑`:** shoot / chip it up ice | Poke check |
| **`X`** | Optional wrist shot shortcut | Body check |
| **`B`** | Optional slapshot shortcut | Switch player |
| **`Start`** | Pause menu / skip presentation | Pause menu / skip presentation |

### Keyboard & Mouse
All menus work with the mouse. In-game keyboard bindings:
- **`WASD` / Arrows:** Skate & aim • **`Shift`:** Hustle • **`Q` / `E`:** Backhand / forehand deke
- **`Space`:** Tap wrist shot / hold slapshot *(Defense: poke check)* • **`F`:** Pass *(Defense: switch player)*
- **`V`:** Wrist shot *(Defense: body check)* • **`C`:** Protect puck *(Defense: stick lift)*
- **`Tab`:** Toggle player lock in menus • **`Enter` / `Esc`:** Confirm / Back / Pause

---

## Modes & Saves

- **Exhibition:** Quick game with any 2 of the 17 MEHL franchises + 8 Fellowship teams.
- **New Season:** 8 / 16 / 24 / 32 games per team, live standings, scoring & goalie leaders, parallel background sim for AI games, and one-click **Start Playoffs from standings**.
- **New Playoffs:** 4-, 8-, or 16-team bracket with single-game or best-of-3 / 5 / 7 series.
- **Saves:** Stored automatically on the host PC in `saves/*.json` (git-ignored so `git pull` never overwrites your campaigns). Use **Load Save** to **Load**, **Copy** (keep multiple versions/branches), **Export `.json`**, **Import `.json`**, or **Delete**.

### Troubleshooting
- **Friend can't load the link:** Make sure both of you are connected in the same Radmin VPN network, the host's "Hockey Simulator Server" window is still open, and Windows Firewall allowed Node.js on **Private networks**.
- **Controller not showing up:** Make sure the browser tab is focused, then press any button on the Xbox controller (browsers only expose gamepads after the first button press).
- **Port 8080 already in use:** Close any previous server window or launch with a different port (`set PORT=8081` then `play.bat`, or `PORT=8081 ./play.sh`).
- **Game shows the flat 2D rink instead of 3D:** A red banner explains when 3D (WebGL) couldn't start. In Chrome/Edge open **Settings → System**, turn on **"Use graphics acceleration when available"**, relaunch the browser and reload the page (check `chrome://gpu` — WebGL should say *Hardware accelerated*). The game also retries 3D automatically when a match starts or you press **🎥 Cam** (which now only cycles the 3D cameras), and recovers on its own if the graphics driver resets mid-game.
- **Commentary voices sound robotic:** On the very first launch, the server downloads the built-in Piper neural voice engine & voice models in the background (~140 MB total, one time); once ready, Halbarad & Bilbo switch automatically to their neural voices. If a guest joins online using only an Xbox controller, click anywhere on the browser page once so Chrome/Edge unlocks audio.

### Commentary Voices (built in — no Python required!)
The announcers (Halbarad & Bilbo) use local **Piper neural voices** — the same ones as the MEHL broadcast booth. If the MEHL server is running, the game uses it; otherwise `scripts/game_server.mjs` starts its own voice engine automatically:
- If **Python 3.9+** is on the PC (even if not added to `PATH`), it uses `scripts/tts_sidecar.py`.
- If Python is **not** installed, `scripts/game_server.mjs` automatically downloads the official standalone **Piper** native binary once into `.tts/piper_bin/` plus the two voice models (`en_US-ryan-medium` & `en_GB-alan-medium`, ~120 MB) — **zero Python installation required**.
- **Online Multiplayer Guests (`?play=1`)** hear the exact same neural voices as the host, served directly from the host's cached `/api/tts` endpoint in sync with the on-screen captions (click anywhere on the page once after joining so the browser unlocks audio).

The server window tells you which voices are active:
- `[voices] Using MEHL server voices …` — MEHL is running and provides the voices.
- `[voices] Neural commentary voices ready …` — the built-in voice engine is running.
- `[voices] Built-in neural voices unavailable: …` — read the reason; the browser's built-in voices are used instead.

Voice models are cached in `~/.cache/mehl_piper_voices` (shared with MEHL). Set `HSIM_LOCAL_TTS=0` to disable the built-in engine, or `HSIM_TTS_PYTHON=C:\path\to\python.exe` to choose a specific Python.

---

## Features

- **Main Menu, 3-Period Game Mode & Test Sandbox (`index.html`, `mehl_bridge.js`)**
  - **Main Menu on Launch:** Open the **🎮 PLAY** Hub, or launch classic **Game Mode** (pre-game Away vs. Home team selection, configurable `20:00` broadcast or real-time period clock, 3 regulation periods + sudden-death overtime, `Sim to Final`, and a full post-game **Box Score Modal** with Three Stars, period splits, scoring summary with primary/secondary assists, skater/goalie stats, and JSON export) or **Test Mode** (open AI & ratings lab sandbox).
- **Team Logos on Jerseys & Home Team Logo at Center Ice (`logos.js`, `renderer3d.js`, `renderer.js`)**
  - Built-in Middle-earth heraldic crests for all 8 core teams (`Blue`, `Red`, `Green`, `Yellow`, `Cyan`, `Purple`, `Black`, `White`), plus automatic support for external `MEHL` logo image URLs / SVGs / PNGs (and procedural custom shield crests with team colors & initials when no image URL is supplied).
  - Renders every team's crest flush on the front chest of both **3D Skater and Goalie jerseys** (`JerseyCrest`), and paints the **Home Team's logo beneath the Center-Ice glaze** inside the center faceoff circle in both 3D and 2D.
- **Real-Time 3D Arena, Optimized WebGL Pipeline & Editable Blender Models (`renderer3d.js`, `models/`)**
  - **5 Live Camera & Render Modes:** Switch seamlessly between **3D Game Cam**, **3D Broadcast**, **3D Action**, **3D Free Cam** (360° orbit/zoom/pan), and **2D Classic**, plus `GFX: High / Balanced / Fast` quality presets.
  - **Custom Middle-earth `.blend` & `.glb` Characters (15 Unique Models):** Individual sculpted models & tailored physical builds (`heightFt`, `widthScale`, `reachScale`, `mass`) for *Aragorn*, *Legolas*, *Boromir*, *Gimli*, *Frodo*, *Pippin*, *Merry*, *Sam*, *Faramir*, *Eowyn*, *Arwen*, *Haldir*, *Eomer*, *Azog*, & *Balin*, plus generic `skater.glb`, `goalie.glb` (with team-colored modern cat-eye mask & 2-segment knee-jointed butterfly pads), `goal_net.glb`, and `puck.glb`.
  - **All 17 Official MEHL Franchises Bundled:** Includes die-cut transparent crests in `logos/*.png` and full 4-player Middle-earth rosters in `mehl_bridge.js`.
- **Procedural Web Audio Hockey SFX (`audio.js`)**
  - Subtle pink-noise ice glide & turn-carve whispers, crisp stick passes & receptions, wrist shots vs. booming slapshots, padded goalie save thuds, metallic goalpost **`PING!`** resonances, heavy body checks, and an arena brass **goal horn**.

## Integrating with the `MEHL` Repository (`embed_widget.js`, `mehl_bridge.js`)

Long-term official league scheduling, standings, and career stats stay in **`MEHL`**, while single-game simulation, 3D presentation, and game box-score / NotebookLM log generation live here in **`hockey_simulator`**. See **`AGENTS.md`** for full maintainer & agent details.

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

## Running Static Simulator Only (No Multiplayer / Disk Saves)

```bash
python3 -m http.server 8000
```

## Project Structure

- `AGENTS.md` — Architecture boundary, `hockey_sim_widget.iife.js` rebuild checklist, and custom 3D player workflow
- `play.bat` / `play.sh` & `scripts/game_server.mjs` — Zero-dependency Node launcher, `/ws` multiplayer relay, `/api/saves` store, and `/api/tts` proxy
- `game/` — Playable game layer (`play_hub.js`, `play_hub.css`, `input.js`, `human_control.js`, `league.js`, `saves.js`, `sim_pool.js`, `sim_worker.js`, `net.js`, `snapshot.js`)
- `index.html` — Standalone Main Menu (with **🎮 PLAY** hub), 3-Period Game Mode, Test Sandbox, and Final Box Score Modal
- `embed_widget.js` & `dist/hockey_sim_widget.iife.js` — Shadow-DOM mountable 3D/2D widget & self-contained IIFE bundle for `MEHL`
- `mehl_bridge.js` — `MEHL` input/output JSON normalizer, 17 MEHL franchises, `CHARACTER_MODEL_MAP`, `KNOWN_PLAYER_BUILDS`, and headless runner
- `logos.js` & `logos/` — Studio-clean die-cut MEHL PNG crests, built-in SVG shields, and `data:` URI override registry
- `renderer3d.js` — Three.js WebGL 3D rink (`game` / `broadcast` / `action` / `orbit` cameras, `P1`–`P8` player rings), jersey chest crests, center-ice logo, `.glb` loader (`modelLoader` + URL), and animations
- `renderer.js` — Classic 2D HTML5 Canvas top-down rink renderer with center-ice logo
- `ai.js` — Utility-scoring decision engine, dynamic team palettes, 8 Fellowship/Color rosters, and linear rating scaling
- `physics.js` — Skating momentum, rounded-rink collisions, poke-checks, body checks, goalie saves, and per-player stats
- `audio.js` — Procedural Web Audio API synthesizer for arena & ice sound effects
- `scripts/build_embed_bundle.mjs` — Compiles `dist/hockey_sim_widget.iife.js` (Three.js + CSS + widget)
- `scripts/sim_game_cli.mjs` — Headless single-game CLI runner for `MEHL` integration
- `scripts/generate_models.py` — Headless Blender Python script that builds all 19 `.blend` & `.glb` assets
- `models/` — Editable `.blend` source files and `.glb` runtime 3D models
- `style.css` — Responsive layout, Main Menu, scoreboard, and Box Score modal styling
