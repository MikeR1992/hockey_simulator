# 3v3 Top-Down Hockey AI Simulator

A lightweight, dependency-free 2D top-down **3-on-3 + Goalies** hockey simulator written in vanilla HTML5 Canvas, CSS, and ES Modules — demonstrating how classic rule-based **Utility AI** drives realistic passing, shooting, spacing, defense, and goaltending without machine learning.

## Features

- **Rule-Based Utility AI (`ai.js`)**
  - **Puck Carrier:** Evaluates `Shoot`, `Pass`, and `Carry` utility (`0–99`) on a reaction timer governed by **Hockey IQ**.
  - **Wide 3-on-3 Spacing:** Off-puck teammates form a 3-man offensive umbrella (`WEAK SIDE` opposite circle + `HIGH POINT` safety), while defenders play 1-on-1 man-to-man coverage with goal-side leverage.
  - **Goalie Angle Tracking & Whistles:** Goalies slide along the crease arc to cut down shooting angles; catching/covering a puck blows the whistle and lines up a **defensive-zone faceoff** at the nearest circle.
- **Ice Physics & Player Ratings (`physics.js`)**
  - Momentum-based skating curves, Minkowski-sum rounded rink boards, goalpost deflections, body-shielded poke-checks, and sub-stepped shot/save detection.
  - Live-editable ratings for **Skating**, **Shooting**, **Passing**, **Defense**, **Hockey IQ**, **Goalie Reflexes**, **Positioning**, and **Rebound Control**.
- **Broadcast Scoreboard & Live Customization (`index.html`, `renderer.js`)**
  - Top broadcast scoreboard with Team Names, Score, Clock, Status badge, and official **Shots on Goal (`SOG`)**.
  - Default **Fellowship** lineups (*Aragorn, Legolas, Frodo, Merry* vs. *Boromir, Gimli, Pippin, Samwise*) with live **Edit Names** inputs for custom rosters.
  - Toggleable **AI Brain Overlay** showing live passing lanes, utility scores, and player states above each circle.

## Running Locally

Serve the folder with any static HTTP server (needed for ES module imports):

```bash
npx serve .
# or
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser (or enable **GitHub Pages** on the repository root to play directly online).

## Project Structure

- `index.html` — Scoreboard, controls, player ratings lab, roster name editor, and 60 FPS game loop
- `ai.js` — Utility-scoring decision engine, offensive umbrella & man-to-man spacing, default rosters
- `physics.js` — Skating momentum, rounded-rink collisions, poke-checks, goalie saves, and `SOG` tracking
- `renderer.js` — HTML5 Canvas rink markings, player nameplates, captain badges, and AI Brain Overlay
- `style.css` — Responsive layout and scoreboard styling
