# 3v3 Hockey AI Simulator — Real-Time 3D & 2D

A dependency-free **3-on-3 + Goalies** hockey simulator powered by rule-based **Utility AI**, real-time **Three.js WebGL 3D rendering**, and editable **Blender (`.blend` / `.glb`)** character & arena assets — alongside the original classic 2D top-down Canvas view.

## Features

- **Real-Time 3D Arena & Editable Blender Models (`renderer3d.js`, `models/`)**
  - **4 Live Camera & Render Modes:** Switch seamlessly between **3D Broadcast**, **3D Action**, **3D Free Cam** (360° orbit/zoom/pan), and **2D Classic** without interrupting play.
  - **Editable `.blend` & `.glb` Assets (Including Custom Fellowship Characters):** Individual sculpted Blender & `.glb` models for all 8 Fellowship players on **Team Blue** and **Team Red** (*Aragorn* with long black hair & Ranger beard, *Legolas* with long golden-yellow Elven hair, *Boromir* with collar-length brown hair & beard, *Gimli* with his classic movie steel-and-bronze Dwarven helmet + reddish-brown hair & long braided beard, and *Frodo*, *Pippin*, *Merry*, & *Sam* with Hobbit curls), plus generic `skater.glb`, `goalie.glb`, `goal_net.glb`, `puck.glb`, and `scripts/generate_models.py`.
  - **Solid-Color Team Jerseys, Modern Goalie Masks & 2-Segment Articulated Goalie Legs:** Clean solid-color uniforms across all 8 teams (`Blue`, `Red`, `Green`, `Yellow`, `Cyan`, `Purple`, `Black`, `White`), sculpted team-colored modern goalie helmets with chrome cat-eye cages and throat danglers, race-accurate heights (*~4 ft Hobbits, ~5 ft stocky Dwarves, ~6 ft Men & slender Elves, ~6–6.6 ft Orcs*), and 2-segment knee-jointed goalie legs that hold an athletic crouch when standing, flare the lower pads horizontal outward in the **butterfly** to cover more net, and unleash dramatic desperation moves (diving sprawls, two-pad stacks, and full-split windmill saves).
- **8 Selectable Middle-Earth Teams & Linear Player Ratings (`ai.js`, `index.html`)**
  - **Custom Team Matchups:** Pick any two teams (`Team Blue`, `Team Red`, `Team Green`, `Team Yellow`, `Team Cyan`, `Team Purple`, `Team Black`, `Team White`) right from the scoreboard header (e.g., *Red vs. Green* or *Purple vs. White*) or swap ends in one click.
  - **Linear Ability Scaling:** Player abilities (skating speed/acceleration, shot power/accuracy, pass speed/accuracy, defensive reach/steals, IQ decision cadence, and goalie reflexes/rebound control) scale **linearly** with each player's official rating (`74–95`), with live Overall + attribute sliders in the Inspector.
  - **Situational Passing & Scoring-Angle Awareness:** Evaluates whether each pass improves the team's situation — preferring down-ice passes through the defensive and neutral zones (with exceptions when covered with an open outlet or when a faster teammate is flying past), and prioritizing central high-danger slot looks over wide side-of-net angles in the offensive zone.
  - **Play Variety & Dynamic Routes:** Combines 4 distinct faceoff outcomes (clean draw to D, wing snap to F, tie-up scramble, and center self-chip) with shifting route biases and natural decision variance.
  - **Butterfly-Slide Goaltending & Whistles:** Goalies drop primarily into the **butterfly** while retaining slower lateral crease-sliding mobility; covering a puck blows the whistle for a defensive-zone faceoff.
- **Ice Physics & Broadcast UI (`physics.js`, `renderer3d.js`, `renderer.js`)**
  - Solid black realistic puck (`PUCK_R = 0.56`) with a sleek grey comet ribbon trail, flat-on-ice black player nameplates, and earned weight-aware body checking.
  - Toggleable **AI Brain Overlay** showing live passing lanes, utility scores, and player states flat on the ice in both 3D and 2D.
- **Procedural Web Audio Hockey SFX (`audio.js`)**
  - Dependency-free real-time sound synthesis with a one-click **`Sound: On / Off`** toggle: subtle pink-noise ice glide & soft edge-carve whispers on sharp turns, crisp stick-blade passes & cushioned pass receptions, whippy wrist shots vs. booming slapshots, padded goalie save thuds (leg-pad thuds, leather glove pocket pops, and blocker knocks), metallic goalpost **`PING!`** resonances, heavy body-check crunches (plus board/plexiglass rattle along the dashers), and a two-blast arena brass **goal horn** with stadium crowd swell.

## Customizing 3D Models in Blender

1. Open any character or equipment `.blend` file in `models/` (`aragorn.blend`, `legolas.blend`, `boromir.blend`, `gimli.blend`, `frodo.blend`, `pippin.blend`, `merry.blend`, `sam.blend`, `skater.blend`, `goalie.blend`, `goal_net.blend`, or `puck.blend`) in **Blender**.
2. Edit meshes, swap equipment, or add new character `.glb` files (point any player in `DEFAULT_TEAMS` inside `ai.js` to `model: './models/your_character.glb'`; keep materials named `JerseyPrimary` / `GoalieMaskTeam` / `HelmetPrimary` for automatic team coloring while custom hair/skin/beard/armor materials stay untouched).
3. Export via **File → Export → glTF 2.0 (`.glb`)** (`+Y Up` enabled) overwriting the corresponding `.glb` file in `models/`, then refresh the browser.
4. To regenerate all default `.blend` and `.glb` files from scratch:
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
- `audio.js` — Procedural Web Audio API synthesizer for skating, stick passes/receptions/shots, goalie save thuds, post pings, body checks, and goal horn
- `models/` — Editable `.blend` source files and `.glb` runtime 3D models (`skater`, `goalie`, `goal_net`, `puck`, plus Fellowship character models)
- `scripts/generate_models.py` — Headless Blender Python script that builds all starter 3D assets
- `style.css` — Responsive layout, scoreboard, and 3D CSS2D nameplate styling
