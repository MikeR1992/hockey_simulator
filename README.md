# 3v3 Hockey AI Simulator — Real-Time 3D & 2D

A dependency-free **3-on-3 + Goalies** hockey simulator powered by rule-based **Utility AI**, real-time **Three.js WebGL 3D rendering**, and editable **Blender (`.blend` / `.glb`)** character & arena assets — alongside the original classic 2D top-down Canvas view.

## Features

- **Real-Time 3D Arena & Editable Blender Models (`renderer3d.js`, `models/`)**
  - **4 Live Camera & Render Modes:** Switch seamlessly between **3D Broadcast**, **3D Action**, **3D Free Cam** (360° orbit/zoom/pan), and **2D Classic** without interrupting play.
  - **Editable `.blend` & `.glb` Assets:** Starter 3D models (`skater.glb`, `goalie.glb`, `goal_net.glb`, `puck.glb`) plus their Blender 4.x `.blend` source files and generator script (`scripts/generate_models.py`).
  - **Dynamic Team Jerseys & Procedural 3D Animations:** Automatically recolors `JerseyPrimary` and `HelmetPrimary` materials per team, toggles gold Captain badges, and animates skating strides, turn banking, slapshot windups, body-check knockdowns, and 5 distinct goalie save styles (butterfly drops, diving stacked-pad sprawls, split kick saves, flashing glove snags, and blocker deflections).
- **Rule-Based Utility AI (`ai.js`)**
  - **Pass-First 3-on-3 Puck Movement:** Carriers actively look for cross-ice ("Royal Road") seams, give-and-go outlets, and high-point umbrella setups as hold time increases instead of solo rushing.
  - **Slapshot Windups & One-Timers:** Shooters with space outside 24 ft wind up high-velocity **Slapshots** (taking ~0.35–0.50 s to load up, leaving them vulnerable to strips/checks), while slot passes trigger instant one-timers.
  - **Goalie Angle Tracking & Whistles:** Goalies slide along the crease arc to cut down shooting angles; catching/covering a puck blows the whistle and lines up a **defensive-zone faceoff** at the nearest circle.
- **Ice Physics & Player Ratings (`physics.js`)**
  - Realistic puck scale (`PUCK_R = 0.56`) with a color-coded 3D comet ribbon trail (sky-cyan for passes, orange for wrist shots, crimson-red for slapshots).
  - **Earned Body Checking:** Big open-ice and board checks require clean squared-up alignment and high closing speed to flatten an opponent; mistimed or glancing attempts only bump and cost defensive stride.
  - Live-editable ratings for **Skating**, **Shooting**, **Passing**, **Defense**, **Hockey IQ**, **Goalie Reflexes**, **Positioning**, and **Rebound Control**.
- **Broadcast Scoreboard & Live Customization (`index.html`, `renderer.js`, `renderer3d.js`)**
  - Top broadcast scoreboard with Team Names, Score, Clock, Status badge, **Shots on Goal (`SOG`)**, **Passes**, **Takeaways**, and **Hits**.
  - Default **Fellowship** lineups (*Aragorn, Legolas, Frodo, Merry* vs. *Boromir, Gimli, Pippin, Samwise*) with live **Edit Names** inputs for custom rosters.
  - Toggleable **AI Brain Overlay** showing live passing lanes, utility scores, and player states flat on the ice in both 3D and 2D.

## Customizing 3D Models in Blender

1. Open any file in `models/` (`skater.blend`, `goalie.blend`, `goal_net.blend`, or `puck.blend`) in **Blender**.
2. Edit meshes, swap equipment, or import your own character (keep materials named `JerseyPrimary` / `HelmetPrimary` if you want automatic Blue/Red team coloring, or use any custom textures). Standard 1.8 m Mixamo `.glb` characters are also auto-scaled to rink proportions automatically.
3. Export via **File → Export → glTF 2.0 (`.glb`)** (`+Y Up` enabled) overwriting the corresponding `.glb` file in `models/`, then refresh the browser.
4. To regenerate the default starter `.blend` and `.glb` files from scratch:
   ```bash
   blender --background --python scripts/generate_models.py
   ```

## Running Locally

Serve the folder with any static HTTP server (needed for ES module & `.glb` loading):

```bash
npx serve .
# or
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

## Project Structure

- `index.html` — Scoreboard, 3D/2D camera switcher, player ratings lab, roster editor, and 60 FPS game loop
- `renderer3d.js` — Three.js WebGL 3D rink, stadium lighting, `.glb` loader, procedural animations, and 3D AI overlay
- `renderer.js` — Classic 2D HTML5 Canvas top-down rink renderer
- `ai.js` — Utility-scoring decision engine, offensive umbrella & man-to-man spacing, default rosters
- `physics.js` — Skating momentum, rounded-rink collisions, poke-checks, goalie saves, and `SOG` tracking
- `models/` — Editable `.blend` source files and `.glb` runtime 3D models (`skater`, `goalie`, `goal_net`, `puck`)
- `scripts/generate_models.py` — Headless Blender Python script that builds all starter 3D assets
- `style.css` — Responsive layout, scoreboard, and 3D CSS2D nameplate styling
