# 3v3 Hockey AI Simulator — Real-Time 3D & 2D

A dependency-free **3-on-3 + Goalies** hockey simulator powered by rule-based **Utility AI**, real-time **Three.js WebGL 3D rendering**, and editable **Blender (`.blend` / `.glb`)** character & arena assets — alongside the original classic 2D top-down Canvas view.

## Features

- **Real-Time 3D Arena & Editable Blender Models (`renderer3d.js`, `models/`)**
  - **4 Live Camera & Render Modes:** Switch seamlessly between **3D Broadcast**, **3D Action**, **3D Free Cam** (360° orbit/zoom/pan), and **2D Classic** without interrupting play.
  - **Editable `.blend` & `.glb` Assets:** Starter 3D models (`skater.glb`, `goalie.glb`, `goal_net.glb`, `puck.glb`) plus their Blender 4.x `.blend` source files and generator script (`scripts/generate_models.py`).
  - **Dynamic Team Jerseys, Character Proportions & Procedural 3D Animations:** Automatically recolors `JerseyPrimary` and `HelmetPrimary` materials per team, scales each Fellowship character's height/breadth/reach (*6'4" slim Aragorn, 6'0" broad Boromir, 6'0" slender Legolas, 4'0" heavy Gimli, and 3'0" Hobbits Frodo, Pippin, Merry, Samwise*), toggles gold Captain badges, and animates skating strides, turn banking, slapshot windups, body-check knockdowns, and 5 goalie save styles (**butterfly** as primary save with lateral pad-sliding, plus glove snags, kick saves, blocker deflections, and diving sprawls).
- **Rule-Based Utility AI (`ai.js`)**
  - **Situational Passing & Scoring-Angle Awareness:** Evaluates whether each pass improves the team's situation — preferring down-ice passes through the defensive and neutral zones (with exceptions when covered with an open outlet or when a faster teammate is flying past), and prioritizing central high-danger slot looks over wide side-of-net angles in the offensive zone.
  - **Play Variety & Dynamic Routes:** Combines 4 distinct faceoff outcomes (clean draw to D, wing snap to F, tie-up scramble, and center self-chip) with shifting route biases and natural decision variance so plays unfold uniquely.
  - **Slapshot Windups & One-Timers:** Shooters with space outside 23 ft wind up high-velocity **Slapshots** (taking ~0.35–0.50 s to load up, leaving them vulnerable to strips/checks), while slot cuts trigger quick one-timers.
  - **Butterfly-Slide Goaltending & Whistles:** Goalies drop primarily into the **butterfly** while retaining slower lateral crease-sliding mobility to track rebounds and cross-ice plays; covering a puck blows the whistle for a defensive-zone faceoff.
- **Ice Physics & Player Ratings (`physics.js`)**
  - Solid black realistic puck (`PUCK_R = 0.56`) with a sleek grey comet ribbon trail for easy tracking at any speed.
  - **Earned Body Checking & Weight Classes:** Big open-ice and board checks require clean squared-up alignment, high closing speed, and account for player mass/build (e.g. heavy stocky Gimli vs. nimble Hobbits).
  - Live-editable ratings for **Skating**, **Shooting**, **Passing**, **Defense**, **Hockey IQ**, **Goalie Reflexes**, **Positioning**, and **Rebound Control**.
- **Broadcast Scoreboard & Live Customization (`index.html`, `renderer.js`, `renderer3d.js`)**
  - Top broadcast scoreboard with Team Names, Score, Clock, Status badge, **Shots on Goal (`SOG`)**, **Passes**, **Takeaways**, and **Hits**.
  - Default **Fellowship** lineups (*Aragorn, Legolas, Frodo, Merry* vs. *Boromir, Gimli, Pippin, Samwise*) with flat-on-ice black nameplates and live **Edit Names** inputs for custom rosters.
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
