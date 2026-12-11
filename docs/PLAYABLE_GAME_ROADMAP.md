# Playable Middle-earth Hockey Game — Controls, Seasons & Radmin Multiplayer Roadmap

> [!IMPORTANT]
> **Implemented — how to play**
> - **Host:** install [Node.js LTS](https://nodejs.org) (`winget install OpenJS.NodeJS.LTS`), then double-click `play.bat` (or `./play.sh` / `npm start`). The game opens at `http://localhost:8080/?play=1`; keep the "Hockey Simulator Server" window open.
> - **Firewall:** click **Allow access** for Node.js on **Private networks** when Windows asks.
> - **Radmin VPN:** everyone installs Radmin VPN → host creates a network → friends join it → friends open `http://<host-radmin-ip>:8080/?play=1` in Chrome/Edge (the `26.x.x.x` address is printed in the server window).
> - **Controllers:** plug in an Xbox controller and press any button.
> - **Saves** live in `saves/` on the host (git-ignored). Server: `scripts/game_server.mjs` (zero-dependency Node: static files, `/api/saves`, `/api/tts` proxy, `/ws` relay).

> [!NOTE]
> Saved architecture & design reference for turning the 3v3 Middle-earth Hockey Simulator into a full Xbox-controller playable game with multi-save seasons/playoffs and Radmin VPN multiplayer.

---

## 1. Xbox Controller Layout & Physics Integration

Uses the browser's built-in **Web Gamepad API** (`navigator.getGamepads()`), supporting 1–4+ Xbox controllers via USB or Bluetooth with zero extra driver downloads.

### Skater Controls — With the Puck (Offense, 3D Game Cam Facing Attacking Net)
| Input | Action | Engine Hook |
| :--- | :--- | :--- |
| **Left Stick (`LS`)** | 360° skating direction & throttle (`LS` Up = toward the net you are trying to score on) | Camera-relative vector in [`HumanControlDirector`](file:///home/antigravity/hockey_simulator/game/human_control.js#L31) |
| **Left Stick Click (`L3`) / `LT` Hold** | Hustle sprint burst | Modulates acceleration & top-speed cap |
| **Right Stick (`RS`) Push Forward (`↑`)** | Quick wrist / snap shot (aimed left/right post with `LS`; or one-timer off-puck) | Calls [`executeShot`](file:///home/antigravity/hockey_simulator/ai.js#L1895) (`isSlapshot = false`) |
| **Right Stick (`RS`) Pull Back (`↓`) → Push Forward (`↑`)** | Two-handed slapshot windup & release (release to neutral to fake/cancel) | Drives `player.slapWindupTimer` on pull-back; fires [`executeShot`](file:///home/antigravity/hockey_simulator/ai.js#L1895) (`isSlapshot = true`) on forward snap |
| **Right Stick (`RS`) Left / Right (`←` / `→`)** | Forehand ↔ Backhand puck handling & deke protection | Drives `player.humanCtrl.dekeSide` (`-1` to `+1`) |
| **`RT` (Tap / Aim with `LS`)** | Directional pass to aimed teammate | Calls [`executePass`](file:///home/antigravity/hockey_simulator/ai.js#L2142) toward teammate closest to `LS` ray |
| **`A`** | Protect puck / brace against checks | Lowers steal risk & braces carrier (`RB`/`X`/`B` button shot shortcuts also supported) |

### Skater Controls — Without the Puck (Defense)
| Input | Action | Engine Hook |
| :--- | :--- | :--- |
| **Left Stick (`LS`)** | Skate / angle gap control | Direct velocity & facing control |
| **`RT` / `B` (Tap)** | **Switch Player** to skater closest to the puck | Reassigns human controller slot (optional **Position Lock** mode for 2–3 player co-op) |
| **`RB` (Tap)** | Directional poke-check (uses true stick-to-puck reach; risks tripping/slashing if reaching from behind) | Triggers active stick check in [`physics.js`](file:///home/antigravity/hockey_simulator/physics.js#L2959) |
| **`X` / Right Stick (`RS`) Flick** | Body-check / shoulder hit (can trigger legal shatter hits or roughing/boarding if late) | Commits body-check lunge along facing/flick vector |
| **`A` (Near Carrier)** | Stick-lift / tie-up battle | Applies close-contact/backcheck disruption without high tripping risk |

---

## 2. Multi-Save Seasons, Playoffs & Versioned Slots

* **Save-Slot Directory Structure (`saves/<save_slug>/` — `.gitignore`d):**
  * Each save slot is a self-contained JSON folder (`meta.json`, `schedule.json`, `standings.json`, `rosters.json`, `playoffs.json`, `game_logs/`), modeled on [server.py](file:///home/antigravity/MikeR1992/MEHL/webapp/server.py).
  * Keeping `saves/` in `.gitignore` ensures `git pull` updates never overwrite or conflict with anyone's local campaigns.
* **Supported Modes & Save Versioning:**
  * **Quick Play / Exhibition:** Pick any two teams, arena, rules, and controller sides.
  * **New Season / Franchise:** Choose user team(s), season length, playoff format, and AI difficulty; play user games with controllers (or sim/watch AI-vs-AI games, including the Daily Sports Recap show).
  * **Playoff Tournament Mode:** Jump straight into a custom 8- or 16-team Middle-earth playoff bracket.
  * **Save Branching ("Save As..."):** Duplicate/snapshot any save slot before trade deadlines, big rivalry games, or the playoffs so multiple timelines/versions can be kept side by side.

---

## 3. Multiplayer Over Radmin VPN (Co-op & Versus)

```mermaid
flowchart LR
    H["Host PC (Cloned Repo)\nRuns 60 Hz Physics + Save Slot\n0.0.0.0:8080"]
    F1["Friend 1 on Radmin (26.x.x.x)\nXbox Controller → Browser / Local Client"]
    F2["Friend 2 on Radmin (26.x.x.x)\nXbox Controller → Browser / Local Client"]
    F1 -- "60 Hz Gamepad Input (WebSocket)" --> H
    F2 -- "60 Hz Gamepad Input (WebSocket)" --> H
    H -- "60 Hz Compact State Snapshot" --> F1
    H -- "60 Hz Compact State Snapshot" --> F2
```

* **Zero Port-Forwarding via Radmin Virtual LAN (`26.x.x.x`):**
  * One player clicks **Host Game**, binding the local server to `0.0.0.0:8080`.
  * **Two ways friends on Radmin can join:**
    1. **Zero-Install Browser Join:** Friends connected to the same Radmin network simply open `http://<Host-Radmin-IP>:8080` in Chrome/Edge, press a button on their Xbox controller, and join the side-selection lobby immediately!
    2. **Cloned-Repo Join:** Friends who cloned the GitHub repo can either connect to the host's Radmin IP from their own launcher *or* host their own saved seasons whenever it's their turn to host.
* **Host-Authoritative 60 Hz Loop:**
  * The host runs [`stepSimulation`](file:///home/antigravity/hockey_simulator/physics.js#L1625) so puck physics, goalie saves, shatter hits, and goals can never desync.
  * Clients send compact controller input packets (`~24 bytes` at 60 Hz) and render interpolated snapshots smoothly in [`renderer3d.js`](file:///home/antigravity/hockey_simulator/renderer3d.js).
* **Classic Side-Select Lobby:**
  * Each connected controller appears in the center column and pushes Left/Right to choose **Away**, **Home**, or **Spectate** (supporting **2–3 player co-op on one team**, **1v1 / 2v2 / 3v3 head-to-head**, or mixed human + AI lineups).

---

## 4. Repository Layout & Avoiding Multi-Repo Install Headaches

> [!IMPORTANT]
> **Golden Rule for Easy Installs:** Players should **never** have to clone two separate repositories or manage `git submodule` links. Friends should clone **at most ONE repo** and double-click **one** start script (`play.bat` / `play.sh`).

### Recommended Repo Strategy
1. **[`MEHL`](file:///home/antigravity/MikeR1992/MEHL) (Official Canon League Archive — Stays Separate & Sacred):**
   * Keeps your official simulated league history (`seasons/season1`, `seasons/season2`, official stats, commissioner tools) 100% isolated so friends' local seasons and test games never touch official MEHL canon.
2. **Where the Playable Game Lives — Two Clean Options:**
   * **Option A (Recommended — New Dedicated Repo, e.g. `MEHL-Game`):**
     * A clean, player-facing GitHub repo containing a one-click launcher (`play.bat` / `play.sh`), the Season/Save-Slot Manager, Radmin Multiplayer Lobby, and a **vendored/synced copy** of the 3D engine & assets (updated via a 1-command sync script from [`hockey_simulator`](file:///home/antigravity/hockey_simulator), *never* requiring players to install `hockey_simulator` separately).
     * Friends see a clean repo with one README: *"1. Clone repo → 2. Run `play.bat` → 3. Plug in Xbox controller / join Radmin IP."*
   * **Option B (Two-Repo Setup — Live Directly Inside [`hockey_simulator`](file:///home/antigravity/hockey_simulator)):**
     * Add the local launcher, controller input layer, `.gitignore`d `saves/` manager, and Radmin WebSocket lobby directly into [`hockey_simulator`](file:///home/antigravity/hockey_simulator) (which already includes all 17 Middle-earth teams, 3D models, logos, and arenas in [`mehl_bridge.js`](file:///home/antigravity/hockey_simulator/mehl_bridge.js)).
     * Benefit: zero syncing between a 2nd and 3rd repo—every physics or 3D upgrade in [`hockey_simulator`](file:///home/antigravity/hockey_simulator) automatically powers both the playable game and [`MEHL`](file:///home/antigravity/MikeR1992/MEHL)'s embedded `dist/hockey_sim_widget.iife.js`.

---

## 5. Phased Implementation Plan (When Ready)
1. **Phase 1 — Xbox Controller & Single-Player / Couch Co-op:** Add Gamepad API input manager, on-ice player-control indicator ring colors (`P1`–`P4`), aiming/passing/shooting/checking bindings, and dynamic player switching.
2. **Phase 2 — Multi-Save Season & Playoff Manager:** Add `saves/` slot management UI (Create Season, Custom Playoffs, Duplicate/Version Save, Play vs. Sim game calendar).
3. **Phase 3 — Radmin VPN Multiplayer Lobby:** Add one-click Host/Join server (`0.0.0.0`), controller side-select screen, 60 Hz WebSocket input/snapshot streaming, and host save-progression sync.
