// ============================================================================
// arena_environments.js — Themed Middle-earth Indoor Hockey Arenas,
//                         1-Draw-Call GPU Instanced Crowd & Sky-Cam Exterior
// ============================================================================
// Performance architecture (60 FPS locked on desktop & mobile):
//   1. Indoor Themed Bowl (`indoorGroup`): Built once per home franchise and
//      collapsed via `mergeStaticLeafMeshes` into ~3 static draw calls total.
//   2. 3D Stadium Audience (`crowdMesh`): ~420 fans rendered in ONE single
//      `THREE.InstancedMesh` (1 draw call, zero shadows) animated 100% on the
//      GPU via vertex shader uniforms (`uTime`, `uCheer`, `uSplash`) — 0 ms CPU loop!
//   3. Sky-View Exterior (`exteriorGroup`): Visible ONLY during Pre-Game Chapter 1
//      aerial helicopter shot (`state.isExteriorSkyShot === true`), adding zero
//      triangles and zero draw calls during live gameplay.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RINK, TEAM_PALETTES, getSideJerseyPalette, clamp, lerp, isLeftSide } from './ai.js';
import { mergeStaticLeafMeshes, buildCoachFigure, normalizeCharKey } from './character_customizer.js';
import { getArenaTheme, pickMatchVipSuiteGuests } from './arena_lore.js';
export { pickMatchVipSuiteGuests };

function makeRoundedRinkRingShape(inset) {
  const x0 = 0 + inset;
  const x1 = RINK.W - inset;
  const y0 = 0 + inset;
  const y1 = RINK.H - inset;
  const r = Math.max(2, RINK.CORNER_R - inset);

  const shape = new THREE.Shape();
  shape.moveTo(x0 + r, y0);
  shape.lineTo(x1 - r, y0);
  shape.absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0, false);
  shape.lineTo(x1, y1 - r);
  shape.absarc(x1 - r, y1 - r, r, 0, Math.PI / 2, false);
  shape.lineTo(x0 + r, y1);
  shape.absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI, false);
  shape.lineTo(x0, y0 + r);
  shape.absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5, false);
  return shape;
}

function stripDownwardFaces(geo) {
  const src = geo.index ? geo.toNonIndexed() : geo;
  src.computeVertexNormals();
  const pos = src.attributes.position.array;
  const nrm = src.attributes.normal.array;
  const triCount = src.attributes.position.count / 3;
  const keepPos = [];
  const keepNrm = [];
  for (let t = 0; t < triCount; t++) {
    const base = t * 9;
    const ny = (nrm[base + 1] + nrm[base + 4] + nrm[base + 7]) / 3;
    if (ny < -0.92) continue; // Bottom face buried inside stadium bench — never visible
    for (let k = 0; k < 9; k++) {
      keepPos.push(pos[base + k]);
      keepNrm.push(nrm[base + k]);
    }
  }
  if (src !== geo) src.dispose();
  geo.dispose();
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(keepPos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(keepNrm, 3));
  return out;
}

function buildSingleFanGeometry() {
  // Clean 3-part low-poly spectator (~50 tris total after bottom-face cull) baked into 1 BufferGeometry:
  //   y in [0.0..2.10]  : Sweater torso (tinted by instanceColor)
  //   y in [2.12..2.98] : Face/head (warm skin blend in shader)
  //   y in [2.98..3.32] : Team beanie/cap/hood (tinted by instanceColor)
  //   abs(z) > 0.62     : Left/Right cheering arms (wave upward in GPU vertex shader!)
  const torso = new THREE.BoxGeometry(1.15, 2.10, 1.38);
  torso.translate(0, 1.05, 0);

  const head = new THREE.BoxGeometry(0.88, 0.86, 0.88);
  head.translate(0.05, 2.55, 0);

  const cap = new THREE.BoxGeometry(0.94, 0.34, 0.94);
  cap.translate(0.03, 3.14, 0);

  const armL = new THREE.BoxGeometry(0.46, 1.35, 0.44);
  armL.rotateZ(-0.22);
  armL.translate(0.16, 2.18, -0.92);

  const armR = new THREE.BoxGeometry(0.46, 1.35, 0.44);
  armR.rotateZ(-0.22);
  armR.translate(0.16, 2.18, 0.92);

  const merged = mergeGeometries([torso, head, cap, armL, armR], false);
  return stripDownwardFaces(merged);
}

function createGpuCrowdMesh(maxCount = 440) {
  const geo = buildSingleFanGeometry();
  const fanTeamArr = new Float32Array(maxCount);
  const fanTeamAttr = new THREE.InstancedBufferAttribute(fanTeamArr, 1);
  geo.setAttribute('aFanTeam', fanTeamAttr);

  const uniforms = {
    uTime: { value: 0 },
    uCheerHome: { value: 0.14 },
    uCheerAway: { value: 0.14 },
    uSeatArrival: { value: 0.0 },
    uSplash: { value: new THREE.Vector4(0, -999, 0, 0) } // xyz = impact world pos, w = intensity (0..1)
  };
  // Backwards-compatible alias
  uniforms.uCheer = uniforms.uCheerHome;

  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  mat.onBeforeCompile = shader => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uCheerHome = uniforms.uCheerHome;
    shader.uniforms.uCheerAway = uniforms.uCheerAway;
    shader.uniforms.uSeatArrival = uniforms.uSeatArrival;
    shader.uniforms.uSplash = uniforms.uSplash;

    shader.vertexShader =
      `
      attribute float aFanTeam;
      uniform float uTime;
      uniform float uCheerHome;
      uniform float uCheerAway;
      uniform float uSeatArrival;
      uniform vec4 uSplash;
      varying float vLocalY;
      ` +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        vLocalY = position.y;
        float fid = float(gl_InstanceID);
        float myCheer = aFanTeam > 0.5
          ? uCheerHome
          : (aFanTeam < -0.5 ? uCheerAway : 0.10 * max(uCheerHome, uCheerAway));
        float activeMask = smoothstep(0.03, 0.10, myCheer);
        float phase = fid * 1.731 + uTime * (2.5 + myCheer * 5.3);
        float armMask = step(0.64, abs(position.z));

        // Pre-Game Intro: ~40% of spectators walk down the concourse stairs & shuffle along their row to take their seats!
        if (uSeatArrival > 0.004 && mod(fid, 5.0) >= 2.9) {
          float stagger = fract(fid * 0.273) * 0.44;
          float walkRem = clamp((uSeatArrival - stagger) / max(0.2, 1.0 - stagger), 0.0, 1.0);
          if (walkRem > 0.002) {
            float downStairs = clamp((walkRem - 0.36) / 0.64, 0.0, 1.0);
            float rowShuffle = clamp(walkRem / 0.36, 0.0, 1.0);
            float aisleDir = mod(fid, 2.0) < 0.5 ? -1.0 : 1.0;
            transformed.x -= downStairs * 9.2;
            transformed.y += downStairs * 4.0 + abs(sin(uTime * 8.4 + fid * 2.1)) * 0.42 * smoothstep(0.0, 0.08, walkRem);
            transformed.z += aisleDir * rowShuffle * 6.8;
          }
        }

        // Crowd Splash Reaction when a skater gets hurled over the glass into the stands!
        vec3 instWorld = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        float splashDist = length(instWorld.xz - uSplash.xz);
        float splashNear = uSplash.w * smoothstep(24.0, 2.5, splashDist);

        float hop = activeMask * max(0.0, sin(phase)) * (0.08 + myCheer * 0.70) + max(0.0, sin(phase)) * splashNear * 2.15;
        transformed.y += hop;

        // Wave cheering arms high ONLY when this fan's team scores (or during brawls/splash)!
        if (armMask > 0.5 && position.y > 1.55) {
          float wave = activeMask * (0.14 + myCheer * 0.96) * (0.55 + 0.45 * sin(phase * 1.4 + position.z * 2.0)) + splashNear * 1.35;
          transformed.y += wave;
          transformed.x += wave * 0.28;
        }
        // Scatter radially away from a flying player landing in the seats!
        if (splashNear > 0.01) {
          transformed.x -= splashNear * 1.85;
          transformed.z += sin(fid * 3.1) * splashNear * 1.65;
        }
        `
      );

    shader.fragmentShader =
      `
      varying float vLocalY;
      ` +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
        #include <color_fragment>
        if (vLocalY > 2.13 && vLocalY < 2.97) {
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.90, 0.72, 0.58), 0.86);
        }
        `
      );
  };

  const mesh = new THREE.InstancedMesh(geo, mat, maxCount);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.frustumCulled = false;

  // Populate seat positions around all 4 sides of the arena bowl
  const seats = [];
  // 1. Far Bowl (4 tiers behind coaches' benches — primary TV broadcast backdrop!)
  for (let row = 0; row < 4; row++) {
    const z = -17.2 - row * 7.2;
    const y = 3.55 + row * 3.35;
    for (let x = -8; x <= 208; x += 5.1) {
      // Leave narrow aisles for arena stairs + front-row pockets at x=45 (Superfan Sign Section) & x=155 (Home Mascot Stage)!
      const signPocket = row === 0 ? 8.2 : 2.2;
      const mascotClear = row === 0 ? 5.6 : 2.2;
      if (Math.abs(x - 45) < signPocket || Math.abs(x - 100) < 2.2 || Math.abs(x - 155) < mascotClear) continue;
      seats.push({ x: x + (row % 2) * 1.4, y, z });
    }
  }
  // 2. Left & Right End-Zone Grandstands (4 tiers behind each goal net)
  for (const side of [-1, 1]) {
    for (let row = 0; row < 4; row++) {
      const x = side < 0 ? (-17.2 - row * 7.2) : (217.2 + row * 7.2);
      const y = 3.55 + row * 3.35;
      for (let z = 0; z <= 100; z += 5.8) {
        if (Math.abs(z - 50) < 2.4) continue;
        seats.push({ x, y, z: z + (row % 2) * 1.3 });
      }
    }
  }
  // 3. Near Lower Bowl (2 low tiers so Broadcast Cam sightlines stay 100% unobstructed)
  for (let row = 0; row < 2; row++) {
    const z = 117.0 + row * 6.8;
    const y = 3.3 + row * 2.9;
    for (let x = 8; x <= 192; x += 6.6) {
      seats.push({ x: x + (row % 2) * 1.8, y, z });
    }
  }

  const dummy = new THREE.Object3D();
  const usedCount = Math.min(maxCount, seats.length);
  for (let i = 0; i < usedCount; i++) {
    const s = seats[i];
    dummy.position.set(s.x, s.y, s.z);
    const yaw = Math.atan2(50 - s.z, 100 - s.x);
    dummy.rotation.set(0, -yaw, 0);
    // Subtle racial height variety (Hobbits, Dwarves, Men, Elves in the Middle-earth crowd!)
    const rMod = (i * 7 + 3) % 11;
    const hScale = rMod < 2 ? 0.74 : (rMod < 5 ? 0.88 : (rMod > 8 ? 1.08 : 0.98));
    const wScale = rMod >= 2 && rMod < 5 ? 1.16 : 0.98;
    dummy.scale.set(1.0, hScale, wScale);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    fanTeamArr[i] = 1.0;
  }
  mesh.count = usedCount;
  mesh.instanceMatrix.needsUpdate = true;
  fanTeamAttr.needsUpdate = true;

  return { mesh, uniforms, maxSeats: usedCount, fanTeamArr, fanTeamAttr };
}

function addBox(parent, sx, sy, sz, x, y, z, mat, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat);
  m.position.set(x, y, z);
  if (rx || ry || rz) m.rotation.set(rx, ry, rz);
  parent.add(m);
  return m;
}

function addCyl(parent, rTop, rBot, h, x, y, z, mat, segs = 12, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, segs), mat);
  m.position.set(x, y, z);
  if (rx || ry || rz) m.rotation.set(rx, ry, rz);
  parent.add(m);
  return m;
}

/**
 * Builds the indoor hockey stadium bowl, upper concourse, rafters, banners, and
 * home-team regional architecture (pillars of Moria, Mallorn trees of Lothlórien,
 * Meduseld timber hall of Rohan, Gondor marble arches, Shire barn trusses, etc.).
 */
function buildThemedIndoorBowl(theme, homePalette) {
  const group = new THREE.Group();

  const wallMat = new THREE.MeshStandardMaterial({ color: theme.wallHex, roughness: 0.86, metalness: 0.06 });
  const tierMat = new THREE.MeshStandardMaterial({ color: 0x131e33, roughness: 0.82, metalness: 0.05 });
  const pillarMat = new THREE.MeshStandardMaterial({ color: theme.pillarHex, roughness: 0.62, metalness: 0.14 });
  const accentMat = new THREE.MeshStandardMaterial({ color: theme.accentHex, roughness: 0.36, metalness: 0.48 });
  const homeMat = new THREE.MeshStandardMaterial({
    color: homePalette ? homePalette.skater : theme.accentHex,
    roughness: 0.48,
    metalness: 0.12
  });
  const secMat = new THREE.MeshStandardMaterial({
    color: (homePalette && homePalette.secondary !== undefined) ? homePalette.secondary : theme.accentHex,
    roughness: 0.45,
    metalness: 0.22
  });
  const glowMat = new THREE.MeshBasicMaterial({ color: theme.glowHex, toneMapped: false });

  // 1. 4-Tier Stadium Seating Bowl (Near side capped at 2 low tiers so Broadcast Cam never clips!)
  for (let t = 0; t < 3; t++) {
    const inset = -14 - t * 7.4;
    const outer = makeRoundedRinkRingShape(inset - 6.8);
    const inner = makeRoundedRinkRingShape(inset);
    outer.holes.push(inner);
    const h = t < 2 ? (3.3 + t * 3.1) : 6.6; // Keep near-side outer lip low
    const geo = new THREE.ExtrudeGeometry(outer, { depth: h, bevelEnabled: false, curveSegments: 22 });
    geo.rotateX(Math.PI / 2);
    geo.translate(0, h, 0);
    group.add(new THREE.Mesh(geo, tierMat));
  }
  // Elevated Concourse Promenade along Far Side & Both Ends (frames the crowd cleanly at y=10.6!)
  addBox(group, 256, 10.6, 8.2, 100, 5.3, -38.8, tierMat);
  addBox(group, 8.2, 10.6, 136, -38.8, 5.3, 50, tierMat);
  addBox(group, 8.2, 10.6, 136, 238.8, 5.3, 50, tierMat);

  // Enclosed Indoor Concourse Backdrop Walls (Far + Left End + Right End)
  addBox(group, 316, 56, 4.5, 100, 28, -46.5, wallMat);
  addBox(group, 4.5, 56, 178, -46.5, 28, 38, wallMat);
  addBox(group, 4.5, 56, 178, 246.5, 28, 38, wallMat);
  // Concourse balcony fascia ribbon in Home Team primary & secondary colors (right at y=10.8 in Broadcast Cam!)
  addBox(group, 296, 1.3, 1.2, 100, 10.8, -35.2, homeMat);
  addBox(group, 296, 0.55, 1.3, 100, 11.7, -35.1, secMat);
  addBox(group, 1.2, 1.3, 156, -35.2, 10.8, 42, homeMat);
  addBox(group, 1.2, 1.3, 156, 235.2, 10.8, 42, homeMat);

  // Hanging Championship / Franchise Banners along the Rafters & Concourse Gallery
  const bannerXs = [36, 78, 122, 164];
  for (const bx of bannerXs) {
    addBox(group, 6.8, 7.6, 0.45, bx, 18.8, -42.8, homeMat);
    addBox(group, 7.4, 0.9, 0.55, bx, 22.8, -42.7, accentMat);
    addBox(group, 5.4, 0.9, 0.52, bx, 15.2, -42.7, secMat);
  }

  // High Overhead Indoor Stadium Roof Trusses (positioned over z <= 68 so Broadcast Cam at z=152 has clear view)
  for (const rx of [-10, 34, 78, 122, 166, 210]) {
    addBox(group, 2.2, 2.6, 124, rx, 60.0, 14, pillarMat);
  }
  addBox(group, 296, 2.8, 2.6, 100, 60.5, -42.5, pillarMat);
  addBox(group, 296, 2.2, 2.2, 100, 60.5, 18.0, pillarMat);

  // 2. REGIONAL ARCHITECTURAL SIGNATURE GALLERY (Framed at y=11..24 for Broadcast Cam + rising to y=58 for Replays!)
  const arch = theme.arch;
  const farPillarXs = [-18, 18, 58, 86, 114, 142, 182, 218];
  const endPillarZs = [-10, 26, 62, 96];

  if (arch === 'dwarven_pillars' || arch === 'dwarven_forge') {
    // Monumental Carved Khazad-dûm / Erebor Octagonal Stone Pillars + Geometric Dwarven Arches + Braziers!
    for (const px of farPillarXs) {
      addBox(group, 7.2, 3.4, 7.2, px, 12.2, -37.2, pillarMat);
      addCyl(group, 2.85, 3.15, 44.0, px, 35.5, -37.2, pillarMat, 8);
      // Carved mithril / gold Dwarven rune bands right in Broadcast sightline (y=14.8 & y=19.8) + upper shaft!
      addCyl(group, 3.25, 3.25, 1.05, px, 14.8, -37.2, accentMat, 8);
      addCyl(group, 3.18, 3.18, 1.05, px, 19.8, -37.2, accentMat, 8);
      addCyl(group, 3.08, 3.08, 1.15, px, 36.0, -37.2, accentMat, 8);
      // Lower gallery carved Dwarven corbel arch ribs (visible in 3D Broadcast!) + high vault capital
      addCyl(group, 4.4, 3.0, 2.6, px, 21.6, -37.2, pillarMat, 8);
      addBox(group, 12.5, 1.65, 2.2, px - 6.0, 21.8, -37.2, pillarMat, 0, 0, 0.34);
      addBox(group, 12.5, 1.65, 2.2, px + 6.0, 21.8, -37.2, pillarMat, 0, 0, -0.34);
      addCyl(group, 5.0, 2.9, 4.4, px, 56.2, -37.2, pillarMat, 8);
      // Blazing Dwarven forge/crystal brazier mounted on pillar front at y=15.6!
      addCyl(group, 1.55, 0.85, 1.5, px, 15.0, -33.4, accentMat, 8);
      addBox(group, 1.75, 1.45, 1.75, px, 16.2, -33.4, glowMat, 0, 0.78, 0);
    }
    for (const side of [-1, 1]) {
      const ex = side < 0 ? -37.2 : 237.2;
      for (const pz of endPillarZs) {
        addBox(group, 6.4, 3.2, 6.4, ex, 12.0, pz, pillarMat);
        addCyl(group, 2.65, 2.95, 44.0, ex, 35.0, pz, pillarMat, 8);
        addCyl(group, 3.05, 3.05, 1.05, ex, 16.5, pz, accentMat, 8);
        addCyl(group, 3.00, 3.00, 1.05, ex, 24.5, pz, accentMat, 8);
        addCyl(group, 4.4, 2.8, 3.2, ex, 29.0, pz, pillarMat, 8);
        addBox(group, 1.55, 1.35, 1.55, ex + (side < 0 ? 3.2 : -3.2), 16.0, pz, glowMat, 0, 0.78, 0);
      }
    }
    if (arch === 'dwarven_forge') {
      // Giant Ceremonial Dwarven Anvil & Glowing Molten Troughs on Center Concourse (y=13..18)!
      addBox(group, 12.5, 3.6, 4.4, 100, 13.8, -35.5, accentMat);
      addBox(group, 17.0, 2.6, 4.8, 100, 16.8, -35.5, pillarMat);
      addBox(group, 110.0, 1.0, 0.9, 100, 12.6, -42.5, glowMat);
    }
  } else if (arch === 'woodland_canopy') {
    // Colossal Living Mallorn / Mirkwood Tree Trunks + Lower Broadcast Canopy Boughs & Elven Starlight Lanterns!
    const foliageMat = new THREE.MeshStandardMaterial({
      color: theme.id === 'lothlorien' ? 0xd97706 : 0x166534,
      roughness: 0.68
    });
    for (const px of farPillarXs) {
      addCyl(group, 2.1, 3.3, 45.0, px, 33.5, -37.0, pillarMat, 10);
      // Lower gallery sweeping Mallorn branches + lush golden/emerald canopy boughs right at y=19..23!
      addCyl(group, 0.75, 1.35, 14.5, px - 5.8, 18.8, -36.8, pillarMat, 8, 0, 0, 0.66);
      addCyl(group, 0.75, 1.35, 14.5, px + 5.8, 18.8, -36.8, pillarMat, 8, 0, 0, -0.66);
      addBox(group, 17.5, 3.2, 7.5, px, 21.4, -35.8, foliageMat);
      // Glowing Elven starlight lantern suspended under each canopy bough at y=16.4!
      addBox(group, 1.25, 1.85, 1.25, px, 16.4, -32.8, glowMat);
      // High rafter canopy crown for ice-level cameras
      addBox(group, 16.5, 3.8, 9.5, px, 56.5, -37.5, foliageMat);
    }
    // Curved Elven talan walkway railing linking the Mallorn trunks
    addBox(group, 236, 0.9, 1.2, 100, 14.8, -36.2, accentMat);
    for (const side of [-1, 1]) {
      const ex = side < 0 ? -37.0 : 237.0;
      for (const pz of endPillarZs) {
        addCyl(group, 1.9, 2.9, 45.0, ex, 33.5, pz, pillarMat, 10);
        addBox(group, 7.5, 3.2, 14.5, ex, 22.0, pz, foliageMat);
        addBox(group, 1.2, 1.7, 1.2, ex + (side < 0 ? 3.2 : -3.2), 16.8, pz, glowMat);
      }
    }
  } else if (arch === 'elven_sanctuary') {
    // Graceful Slender Marble Elven Colonnades, Pointed Arches & Shimmering Indoor Waterfalls!
    const waterRibbonMat = new THREE.MeshBasicMaterial({
      color: theme.id === 'rivendell' ? 0x38bdf8 : 0x60a5fa,
      transparent: true,
      opacity: 0.62,
      toneMapped: false
    });
    for (const px of farPillarXs) {
      addCyl(group, 1.55, 1.85, 45.0, px, 34.0, -37.2, pillarMat, 14);
      addCyl(group, 1.98, 1.98, 0.95, px, 15.2, -37.2, accentMat, 14);
      addCyl(group, 1.98, 1.98, 0.95, px, 20.5, -37.2, accentMat, 14);
      // Graceful Elven pointed arch ribs framed at y=20.8!
      addBox(group, 12.0, 1.05, 1.4, px - 5.6, 20.8, -37.2, accentMat, 0, 0, 0.38);
      addBox(group, 12.0, 1.05, 1.4, px + 5.6, 20.8, -37.2, accentMat, 0, 0, -0.38);
      addBox(group, 1.15, 1.85, 1.15, px, 16.2, -34.2, glowMat);
    }
    // Four shimmering Rivendell / Lindon indoor waterfalls cascading right behind the upper bowl (y=11..24)!
    for (const wx of [0, 38, 162, 200]) {
      const wf = new THREE.Mesh(new THREE.BoxGeometry(9.5, 13.5, 0.7), waterRibbonMat);
      wf.position.set(wx, 17.6, -41.5);
      group.add(wf);
      addBox(group, 11.5, 1.2, 2.2, wx, 11.4, -41.2, accentMat);
    }
    for (const side of [-1, 1]) {
      const ex = side < 0 ? -37.2 : 237.2;
      for (const pz of endPillarZs) {
        addCyl(group, 1.5, 1.8, 45.0, ex, 34.0, pz, pillarMat, 14);
        addCyl(group, 1.9, 1.9, 0.9, ex, 18.0, pz, accentMat, 14);
      }
    }
  } else if (arch === 'gondor_citadel') {
    // White-Marble Numenorean Citadel Towers, Vaulted Arches & Gondor Prow!
    for (const px of farPillarXs) {
      addBox(group, 4.6, 45.0, 4.6, px, 34.0, -37.2, pillarMat);
      addBox(group, 5.2, 1.1, 5.2, px, 16.0, -37.2, accentMat);
      addBox(group, 12.0, 1.5, 2.0, px - 5.6, 20.8, -37.2, pillarMat, 0, 0, 0.30);
      addBox(group, 12.0, 1.5, 2.0, px + 5.6, 20.8, -37.2, pillarMat, 0, 0, -0.30);
      addCyl(group, 2.6, 0.45, 5.5, px, 23.2, -35.0, accentMat, 8); // Lower gallery citadel pinnacle!
      addBox(group, 1.35, 1.35, 1.35, px, 15.2, -34.2, glowMat);
    }
    // Iconic Gondor White City Prow crowning above the Center-Ice Royal Luxury Suite (x=100, y=28..33)
    addBox(group, 22.0, 2.8, 3.2, 100, 28.2, -35.2, accentMat);
    addBox(group, 3.0, 6.5, 3.0, 100, 30.2, -34.2, pillarMat);
    for (const side of [-1, 1]) {
      const ex = side < 0 ? -37.2 : 237.2;
      for (const pz of endPillarZs) {
        addBox(group, 4.2, 45.0, 4.2, ex, 34.0, pz, pillarMat);
        addCyl(group, 2.4, 0.4, 5.2, ex, 24.5, pz, accentMat, 8);
      }
    }
  } else if (arch === 'rohan_meadhall') {
    // Golden Hall of Meduseld: Heavy Carved Timber Pillars, Golden Gables & Rohan Sun-Shields!
    for (const px of farPillarXs) {
      addBox(group, 3.8, 44.0, 3.8, px, 33.5, -37.0, pillarMat);
      addBox(group, 4.5, 1.2, 4.5, px, 14.5, -37.0, accentMat);
      // Golden Mead-hall diagonal roof gables + round Rohan sun-shield right at y=16.8!
      addBox(group, 12.5, 1.65, 1.8, px - 5.6, 20.8, -37.0, accentMat, 0, 0, 0.40);
      addBox(group, 12.5, 1.65, 1.8, px + 5.6, 20.8, -37.0, accentMat, 0, 0, -0.40);
      addCyl(group, 2.35, 2.35, 0.75, px, 17.0, -34.6, accentMat, 14, Math.PI / 2, 0, 0);
      addBox(group, 1.25, 1.5, 1.25, px, 13.6, -34.4, glowMat);
    }
    for (const side of [-1, 1]) {
      const ex = side < 0 ? -37.0 : 237.0;
      for (const pz of endPillarZs) {
        addBox(group, 3.6, 44.0, 3.6, ex, 33.5, pz, pillarMat);
        addCyl(group, 2.2, 2.2, 0.75, ex, 18.0, pz, accentMat, 14, 0, 0, Math.PI / 2);
      }
    }
  } else {
    // 'shire_pavilion' & 'laketown_guildhall': Cozy Timber Barn-Trusses, Round Hobbit Suite Doors / Pier Lanterns!
    const isShire = arch === 'shire_pavilion';
    const doorMat = new THREE.MeshStandardMaterial({
      color: isShire ? 0x22c55e : 0xd97706,
      roughness: 0.50
    });
    for (const px of farPillarXs) {
      addBox(group, 3.4, 43.0, 3.4, px, 33.0, -37.0, pillarMat);
      addBox(group, 12.0, 1.45, 1.6, px - 5.5, 20.4, -37.0, pillarMat, 0, 0, 0.34);
      addBox(group, 12.0, 1.45, 1.6, px + 5.5, 20.4, -37.0, pillarMat, 0, 0, -0.34);
      addBox(group, 1.35, 1.65, 1.35, px, 15.2, -34.2, glowMat);
    }
    // Round Hobbit Luxury Box Doors (Shire) or Guildhall Arch Windows (Dale/Lake-Town) right at y=15.8!
    for (const dx of [0, 38, 79, 121, 162, 200]) {
      addCyl(group, 3.2, 3.2, 0.9, dx, 15.8, -43.2, accentMat, 18, Math.PI / 2, 0, 0);
      addCyl(group, 2.55, 2.55, 1.1, dx, 15.8, -43.0, doorMat, 18, Math.PI / 2, 0, 0);
      if (isShire) {
        // Iconic brass doorknob right in the middle of the round green door!
        addBox(group, 0.65, 0.65, 0.65, dx, 15.8, -42.2, glowMat);
      }
    }
    for (const side of [-1, 1]) {
      const ex = side < 0 ? -37.0 : 237.0;
      for (const pz of endPillarZs) {
        addBox(group, 3.4, 43.0, 3.4, ex, 33.0, pz, pillarMat);
        addBox(group, 1.3, 1.5, 1.3, ex + (side < 0 ? 2.6 : -2.6), 16.0, pz, glowMat);
      }
    }
  }

  // 3. CONCOURSE CONCESSION STALLS (x = 45 & x = 155 on the Far Concourse Promenade, y = 10.8..16.2, z = -37.5)
  const warmKitchenMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7, toneMapped: false });
  const pastryMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.55 });
  const concXs = [45, 155];
  for (const cx of concXs) {
    // Counter base & wood/stone serving ledge
    addBox(group, 14.2, 2.2, 2.6, cx, 11.7, -36.6, pillarMat);
    addBox(group, 14.8, 0.36, 3.1, cx, 12.9, -36.4, accentMat);
    // Warm illuminated back kitchen recess
    addBox(group, 12.6, 3.2, 0.6, cx, 14.3, -38.4, warmKitchenMat);
    // Side framing posts & striped team awning
    addBox(group, 0.75, 4.2, 2.4, cx - 6.7, 13.9, -36.6, homeMat);
    addBox(group, 0.75, 4.2, 2.4, cx + 6.7, 13.9, -36.6, homeMat);
    addBox(group, 15.6, 0.65, 3.8, cx, 16.2, -36.2, homeMat, 0.16, 0, 0);
    addBox(group, 15.8, 0.30, 3.9, cx, 16.55, -36.2, secMat, 0.16, 0, 0);
    // Little 3D golden pies, loaves & tankards lined up on the counter!
    for (const ox of [-4.4, -1.6, 1.5, 4.3]) {
      addCyl(group, 0.52, 0.44, 0.42, cx + ox, 13.28, -36.1, pastryMat, 10);
    }
  }

  // Front-row Superfan Sign Railing Platform at x = 45 & Mascot Stage Platform at x = 155!
  addBox(group, 15.8, 0.55, 3.0, 45, 3.55, -15.4, homeMat);
  addBox(group, 15.8, 0.92, 0.22, 45, 4.10, -13.9, accentMat);
  addCyl(group, 3.4, 3.7, 0.75, 155, 3.65, -14.2, homeMat, 18);
  addCyl(group, 3.55, 3.55, 0.18, 155, 4.06, -14.2, accentMat, 18);

  // Mount crisp illuminated Menu Fascia Signboards on both Concourse Food Stands (merged into 1 draw call!)
  if (typeof document !== 'undefined' && theme.food) {
    const signCanvas = document.createElement('canvas');
    signCanvas.width = 512;
    signCanvas.height = 112;
    const sctx = signCanvas.getContext('2d');
    sctx.fillStyle = '#0f172a';
    sctx.fillRect(0, 0, 512, 112);
    sctx.strokeStyle = '#fbbf24';
    sctx.lineWidth = 6;
    sctx.strokeRect(4, 4, 504, 104);
    sctx.fillStyle = '#fde68a';
    sctx.font = '900 30px system-ui, -apple-system, "Segoe UI", sans-serif';
    sctx.textAlign = 'center';
    sctx.textBaseline = 'middle';
    sctx.fillText(theme.food.standLabel || 'ARENA CONCESSIONS', 256, 42, 484);
    sctx.fillStyle = '#cbd5e1';
    sctx.font = '700 20px system-ui, -apple-system, "Segoe UI", sans-serif';
    sctx.fillText(theme.food.menuSub || 'HOT PIES • COLD ALES', 256, 80, 480);

    const signTex = new THREE.CanvasTexture(signCanvas);
    signTex.colorSpace = THREE.SRGBColorSpace;
    const signMat = new THREE.MeshBasicMaterial({ map: signTex, toneMapped: false });
    for (const cx of concXs) {
      const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(14.8, 2.65), signMat);
      signMesh.position.set(cx, 15.85, -34.2);
      group.add(signMesh);
    }
  }

  // Collapse the entire multi-hundred-piece indoor stadium + concession signs into ~3 static draw calls!
  mergeStaticLeafMeshes(group);

  group.traverse(o => {
    if (o.isMesh) {
      o.castShadow = false;
      o.receiveShadow = false;
    }
  });
  group.matrixAutoUpdate = false;
  group.updateMatrixWorld(true);
  return group;
}

/**
 * Builds the named 3D Home Team Mascot standing on the glass-side Mascot Stage (`x = 155, z = -14.2`).
 * Features oversized expressive mascot head with species-specific ears/antlers/horns/tusks/beak/hat,
 * home team sweater + chest logo, waving foam pennant, and floating nameplate!
 */
function buildMascotActor(theme, homePalette, homeCrestTex) {
  const mascot = theme.mascot || {
    name: 'Pinnacle the White Eagle',
    shortBadge: 'PINNACLE EAGLE',
    kind: 'eagle',
    furHex: 0xe2e8f0,
    accentHex: 0xfbbf24
  };

  const root = new THREE.Group();
  root.position.set(155, 4.15, -14.2);
  root.scale.setScalar(1.32);

  const bodyBounce = new THREE.Group();
  root.add(bodyBounce);

  const furMat = new THREE.MeshStandardMaterial({ color: mascot.furHex || 0xcbd5e1, roughness: 0.68 });
  const accMat = new THREE.MeshStandardMaterial({ color: mascot.accentHex || theme.accentHex, roughness: 0.42, metalness: 0.15 });
  const sweaterMat = new THREE.MeshStandardMaterial({
    color: homePalette ? homePalette.skater : theme.accentHex,
    roughness: 0.52
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: (homePalette && homePalette.secondary !== undefined) ? homePalette.secondary : 0xfacc15,
    roughness: 0.48
  });
  const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35 });
  const ivoryMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.35 });

  // Oversized mascot boots & plump legs
  addBox(bodyBounce, 0.78, 0.45, 1.08, -0.58, 0.22, 0.14, darkMat);
  addBox(bodyBounce, 0.78, 0.45, 1.08, 0.58, 0.22, 0.14, darkMat);
  addCyl(bodyBounce, 0.44, 0.40, 1.05, -0.56, 0.85, 0, furMat, 10);
  addCyl(bodyBounce, 0.44, 0.40, 1.05, 0.56, 0.85, 0, furMat, 10);

  // Plump mascot sweater torso + secondary hem stripe + Home Team Crest on chest!
  const belly = new THREE.Mesh(new THREE.SphereGeometry(1.28, 14, 12), sweaterMat);
  belly.scale.set(1.06, 1.15, 0.96);
  belly.position.set(0, 2.15, 0);
  bodyBounce.add(belly);
  addCyl(bodyBounce, 1.29, 1.24, 0.34, 0, 1.42, 0, trimMat, 16);

  if (homeCrestTex) {
    const crestPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.25, 1.25),
      new THREE.MeshBasicMaterial({ map: homeCrestTex, transparent: true, depthWrite: false })
    );
    crestPlane.name = 'MascotCrest';
    crestPlane.position.set(0, 2.25, 1.25);
    bodyBounce.add(crestPlane);
  }

  // Fluffy tail for squirrel / otter / hound / stallion
  if (mascot.kind === 'squirrel') {
    const tail = new THREE.Mesh(new THREE.SphereGeometry(0.75, 10, 10), accMat);
    tail.scale.set(0.7, 1.55, 0.85);
    tail.position.set(0, 2.2, -1.25);
    bodyBounce.add(tail);
  }

  // Left & Right Cheering Arms (Right arm waves a Team Pennant Flag!)
  const armLPivot = new THREE.Group();
  armLPivot.name = 'ArmLPivot';
  armLPivot.position.set(-1.26, 2.75, 0.05);
  addCyl(armLPivot, 0.32, 0.30, 1.25, -0.38, 0.45, 0, sweaterMat, 8, 0, 0, 0.55);
  const mittL = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), furMat);
  mittL.position.set(-0.72, 1.02, 0);
  armLPivot.add(mittL);
  bodyBounce.add(armLPivot);

  const armRPivot = new THREE.Group();
  armRPivot.name = 'ArmRPivot';
  armRPivot.position.set(1.26, 2.75, 0.05);
  addCyl(armRPivot, 0.32, 0.30, 1.25, 0.38, 0.45, 0, sweaterMat, 8, 0, 0, -0.55);
  const mittR = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), furMat);
  mittR.position.set(0.72, 1.02, 0);
  armRPivot.add(mittR);
  // Rally Pennant Stick & Flag in Right Mitt (hidden when holding T-shirt cannon or guitar stick)!
  const pennantGroup = new THREE.Group();
  pennantGroup.name = 'PennantGroup';
  addCyl(pennantGroup, 0.06, 0.06, 2.2, 0.78, 1.95, 0.08, ivoryMat, 6);
  addBox(pennantGroup, 1.25, 0.72, 0.08, 1.42, 2.68, 0.08, accMat);
  addBox(pennantGroup, 0.85, 0.24, 0.10, 1.32, 2.68, 0.09, sweaterMat);
  armRPivot.add(pennantGroup);
  bodyBounce.add(armRPivot);

  // --- Toggleable Mascot Cutscene Routine Props (0 extra draw calls when hidden!) ---
  // 1. T-Shirt Cannon + Arcing Souvenir Tee into the Upper Bowl
  const cannonGroup = new THREE.Group();
  cannonGroup.name = 'CannonGroup';
  cannonGroup.visible = false;
  addCyl(cannonGroup, 0.28, 0.34, 2.35, 0, 2.55, 1.15, accMat, 10, -0.78, 0, 0);
  addCyl(cannonGroup, 0.34, 0.34, 0.26, 0, 3.35, 1.95, darkMat, 10, -0.78, 0, 0);
  bodyBounce.add(cannonGroup);

  const flyingTee = new THREE.Group();
  flyingTee.name = 'FlyingTee';
  flyingTee.visible = false;
  addCyl(flyingTee, 0.24, 0.24, 0.78, 0, 0, 0, sweaterMat, 8, 0, 0, Math.PI * 0.5);
  addCyl(flyingTee, 0.25, 0.25, 0.22, 0, 0, 0, trimMat, 8, 0, 0, Math.PI * 0.5);
  root.add(flyingTee);

  // 2. Concourse Rally War-Drum
  const drumGroup = new THREE.Group();
  drumGroup.name = 'DrumGroup';
  drumGroup.visible = false;
  addCyl(drumGroup, 0.96, 0.92, 1.35, 0, 1.15, 1.52, sweaterMat, 14);
  addCyl(drumGroup, 0.99, 0.99, 0.16, 0, 1.82, 1.52, accMat, 14);
  addCyl(drumGroup, 0.92, 0.92, 0.08, 0, 1.88, 1.52, ivoryMat, 14);
  root.add(drumGroup);

  // 3. Oversized Air-Guitar Hockey Stick
  const guitarGroup = new THREE.Group();
  guitarGroup.name = 'GuitarGroup';
  guitarGroup.visible = false;
  addBox(guitarGroup, 3.85, 0.16, 0.12, 0.15, 2.25, 1.36, ivoryMat, 0, 0, 0.28);
  addBox(guitarGroup, 0.95, 0.42, 0.12, -1.72, 1.86, 1.38, accMat, 0, 0, 0.52);
  bodyBounce.add(guitarGroup);

  // Oversized Cartoon Mascot Head Pivot
  const headPivot = new THREE.Group();
  headPivot.name = 'HeadPivot';
  headPivot.position.set(0, 3.65, 0.05);
  bodyBounce.add(headPivot);

  const headSphere = new THREE.Mesh(new THREE.SphereGeometry(1.12, 14, 12), furMat);
  headSphere.scale.set(1.06, 0.98, 1.02);
  headPivot.add(headSphere);

  // Big cheerful mascot eyes
  for (const sx of [-0.40, 0.40]) {
    const eyeW = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), whiteMat);
    eyeW.position.set(sx, 0.20, 0.96);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), darkMat);
    pupil.position.set(sx, 0.20, 1.14);
    headPivot.add(eyeW, pupil);
  }

  // Species-specific snout, beak, ears, horns, antlers & hats!
  const k = mascot.kind;
  if (k === 'eagle' || k === 'raven' || k === 'swan' || k === 'thrush') {
    const beakCol = k === 'raven' ? 0xf59e0b : 0xfbbf24;
    const beakMat = new THREE.MeshStandardMaterial({ color: beakCol, roughness: 0.35 });
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.92, 8), beakMat);
    beak.rotation.x = Math.PI * 0.5;
    beak.position.set(0, -0.06, 1.32);
    headPivot.add(beak);
    // Feathered head crest / royal crown
    addBox(headPivot, 0.32, 0.52, 0.85, 0, 1.12, -0.05, accMat);
    if (k === 'raven') {
      addCyl(headPivot, 0.48, 0.42, 0.35, 0, 1.16, 0, accMat, 8);
    }
  } else {
    // Muzzle & cute dark nose
    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.50, 10, 8), ivoryMat);
    muzzle.scale.set(1.15, 0.78, 0.85);
    muzzle.position.set(0, -0.20, 0.98);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 8), darkMat);
    nose.position.set(0, -0.08, 1.36);
    headPivot.add(muzzle, nose);
  }

  if (k === 'stag') {
    // Branching Elven Stag Antlers!
    for (const sx of [-1, 1]) {
      addCyl(headPivot, 0.08, 0.12, 1.35, sx * 0.55, 1.35, -0.05, accMat, 6, 0, 0, -sx * 0.32);
      addCyl(headPivot, 0.06, 0.08, 0.72, sx * 0.88, 1.62, 0.08, accMat, 6, 0.2, 0, -sx * 0.78);
      addCyl(headPivot, 0.06, 0.08, 0.62, sx * 0.42, 1.78, -0.05, accMat, 6, 0, 0, sx * 0.28);
    }
  } else if (k === 'ram') {
    // Curled Blue-Mountain Ram Horns!
    for (const sx of [-1, 1]) {
      addCyl(headPivot, 0.22, 0.28, 0.85, sx * 1.05, 0.55, 0.05, accMat, 8, 0.4, 0, sx * 1.15);
      addCyl(headPivot, 0.16, 0.22, 0.70, sx * 1.22, 0.08, 0.35, accMat, 8, 1.1, 0, sx * 0.35);
    }
  } else if (k === 'boar' || k === 'walrus') {
    // Curved Ivory Tusks!
    const tuskDir = k === 'walrus' ? -1 : 1;
    for (const sx of [-0.34, 0.34]) {
      addCyl(headPivot, 0.06, 0.12, 0.68, sx, -0.35 + tuskDir * 0.18, 1.22, ivoryMat, 8, tuskDir * -0.35, 0, 0);
    }
    if (k === 'walrus') {
      addCyl(headPivot, 0.72, 0.82, 0.48, 0, 1.02, 0, accMat, 12);
    } else {
      addBox(headPivot, 0.30, 0.55, 1.1, 0, 1.12, -0.05, accMat);
    }
  } else if (k === 'rabbit') {
    // Tall Rabbit Ears + Mayor's Purple Top-Hat!
    for (const sx of [-0.42, 0.42]) {
      addBox(headPivot, 0.32, 1.45, 0.18, sx, 1.55, -0.08, furMat, 0, 0, -sx * 0.15);
    }
    addCyl(headPivot, 0.78, 0.78, 0.12, 0, 1.04, 0.05, accMat, 14);
    addCyl(headPivot, 0.52, 0.48, 0.78, 0, 1.45, 0.05, accMat, 14);
  } else if (k === 'stallion') {
    // Horse Ears + Golden/Chestnut Flowing Mane!
    for (const sx of [-0.52, 0.52]) {
      addBox(headPivot, 0.24, 0.62, 0.22, sx, 1.12, 0.05, furMat, 0, 0, -sx * 0.2);
    }
    addBox(headPivot, 0.34, 1.35, 0.75, 0, 0.62, -0.78, accMat);
  } else {
    // Badger / Otter / Hedgehog / Squirrel / Hound rounded ears + signature hat!
    for (const sx of [-0.68, 0.68]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), furMat);
      ear.position.set(sx, 0.88, 0);
      headPivot.add(ear);
    }
    if (k === 'badger') {
      // Moria Miner Helmet + Glowing Headlamp!
      addCyl(headPivot, 0.76, 0.92, 0.46, 0, 0.98, 0, accMat, 12);
      addBox(headPivot, 0.32, 0.28, 0.25, 0, 1.02, 0.90, whiteMat);
    } else if (k === 'otter' || k === 'hedgehog') {
      // Buckland Sou'wester / Hobbiton Flat-Cap!
      addCyl(headPivot, 0.88, 0.92, 0.16, 0, 0.96, 0.08, accMat, 14);
      addCyl(headPivot, 0.64, 0.72, 0.36, 0, 1.14, 0, accMat, 12);
    }
  }

  // Merge each animated mascot sub-pivot into 1 vertex-color draw call (-27 draw calls!)
  mergeStaticLeafMeshes(
    bodyBounce,
    new Set(['ArmLPivot', 'ArmRPivot', 'CannonGroup', 'GuitarGroup', 'HeadPivot']),
    new Set(['MascotCrest'])
  );
  mergeStaticLeafMeshes(headPivot);
  mergeStaticLeafMeshes(armLPivot);
  mergeStaticLeafMeshes(armRPivot, new Set(['PennantGroup']));
  mergeStaticLeafMeshes(pennantGroup);
  mergeStaticLeafMeshes(cannonGroup);
  mergeStaticLeafMeshes(flyingTee);
  mergeStaticLeafMeshes(drumGroup);
  mergeStaticLeafMeshes(guitarGroup);

  // Crisp Overhead Mascot Nameplate Sprite
  if (typeof document !== 'undefined') {
    const bc = document.createElement('canvas');
    bc.width = 384;
    bc.height = 72;
    const bctx = bc.getContext('2d');
    bctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    bctx.beginPath();
    bctx.roundRect(6, 6, 372, 60, 18);
    bctx.fill();
    bctx.strokeStyle = '#fbbf24';
    bctx.lineWidth = 4;
    bctx.stroke();
    bctx.fillStyle = '#fde68a';
    bctx.font = '900 25px system-ui, -apple-system, "Segoe UI", sans-serif';
    bctx.textAlign = 'center';
    bctx.textBaseline = 'middle';
    bctx.fillText(`🐾 ${mascot.shortBadge || mascot.name.toUpperCase()}`, 192, 37, 348);

    const bTex = new THREE.CanvasTexture(bc);
    bTex.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: bTex, transparent: true, depthTest: true }));
    sprite.scale.set(5.4, 1.02, 1);
    sprite.position.set(0, 6.05, 0);
    root.add(sprite);
  }

  root.traverse(o => {
    if (o.isMesh) {
      o.castShadow = false;
      o.receiveShadow = false;
    }
  });

  return {
    root,
    bodyBounce,
    headPivot,
    armLPivot,
    armRPivot,
    pennantGroup,
    cannonGroup,
    flyingTee,
    drumGroup,
    guitarGroup
  };
}

const LORE_CROWD_SIGNS = [
  'YOU SHALL NOT SCORE!',
  'ONE GOAL TO RULE THEM ALL!',
  'NOBODY TOSSES A DWARF!',
  'SECOND BREAKFAST, THEN OT!',
  'REF NEEDS A PALANTIR!',
  'PO-TA-TOES & POWER PLAYS!'
];

/**
 * Builds the Front-Row Glass-Side Superfan Sign Section at `(45, 3.85, -15.4)`:
 * 3 Home superfans + 1 traveling Away fan holding poster signs & foam finger, all
 * sharing ONE single 512x384 CanvasTexture sign atlas and merged vertex-color bodies (~5 draw calls total!).
 */
function buildFanSignSection(theme, homePal, awayPal, state) {
  const root = new THREE.Group();
  root.position.set(45, 3.85, -15.4);

  const homeShort = (homePal && homePal.short) || 'HOME';
  const awayShort = (awayPal && awayPal.short) || 'AWAY';
  const homeTeamLabel = ((state && state.teamNames && state.teamNames.right) || (homePal && homePal.label) || homeShort).toUpperCase();
  const awayTeamLabel = ((state && state.teamNames && state.teamNames.left) || (awayPal && awayPal.label) || awayShort).toUpperCase();

  let homeStar = homeShort;
  let homeGoalie = 'OUR GOALIE';
  if (state && Array.isArray(state.players)) {
    const isGoaliePl = p => Boolean(p.isGoalie || p.role === 'G' || p.role === 'goalie');
    const hSkaters = state.players.filter(p => !isLeftSide(p.team) && !isGoaliePl(p));
    const hG = state.players.find(p => !isLeftSide(p.team) && isGoaliePl(p));
    if (hSkaters.length > 0) {
      hSkaters.sort((a, b) => ((b.overall || b.rating || 80) - (a.overall || a.rating || 80)));
      homeStar = String(hSkaters[0].name || homeShort).split(' ')[0].toUpperCase();
    }
    if (hG && hG.name) {
      homeGoalie = String(hG.name).split(' ')[0].toUpperCase();
    }
  }

  let hash = 0;
  const seedStr = `${homeTeamLabel}|${awayTeamLabel}|${(state && state.gameId) || ''}`;
  for (let i = 0; i < seedStr.length; i++) hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
  const loreSign = LORE_CROWD_SIGNS[hash % LORE_CROWD_SIGNS.length];

  const signSpecs = [
    {
      top: `FEAR ${homeStar}!`,
      bot: `LET'S GO ${homeShort}!`,
      bg: '#fef9c3',
      border: (homePal && homePal.hex) || '#2563eb',
      ink: '#0f172a',
      accent: (homePal && homePal.secondaryHex) || '#b45309'
    },
    {
      top: loreSign,
      bot: `${homeGoalie} = BRICK WALL`,
      bg: '#ffffff',
      border: '#dc2626',
      ink: '#111827',
      accent: (homePal && homePal.hex) || '#1d4ed8'
    },
    {
      top: `ALL THE WAY FROM`,
      bot: `${awayTeamLabel}!`,
      bg: '#f1f5f9',
      border: (awayPal && awayPal.hex) || '#dc2626',
      ink: '#0f172a',
      accent: (awayPal && awayPal.secondaryHex) || '#334155'
    }
  ];

  const signSummaries = [
    `${signSpecs[0].top} — ${signSpecs[0].bot}`,
    `${signSpecs[1].top} (${signSpecs[1].bot})`,
    `${signSpecs[2].top} ${signSpecs[2].bot}`
  ];

  let signAtlasMat = null;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 384; // 3 horizontal poster bands of 512 x 128
    const ctx = c.getContext('2d');
    for (let i = 0; i < 3; i++) {
      const sp = signSpecs[i];
      const y0 = i * 128;
      ctx.fillStyle = sp.bg;
      ctx.fillRect(4, y0 + 4, 504, 120);
      ctx.strokeStyle = sp.border;
      ctx.lineWidth = 10;
      ctx.strokeRect(9, y0 + 9, 494, 110);

      ctx.fillStyle = sp.ink;
      ctx.font = '900 34px system-ui, -apple-system, "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(sp.top, 256, y0 + 46, 468);

      ctx.fillStyle = sp.accent;
      ctx.font = '900 28px system-ui, -apple-system, "Segoe UI", sans-serif';
      ctx.fillText(sp.bot, 256, y0 + 90, 468);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    signAtlasMat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, toneMapped: false });
  } else {
    signAtlasMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3, side: THREE.DoubleSide });
  }

  function makeAtlasSignPlane(w, h, slotIdx) {
    const g = new THREE.PlaneGeometry(w, h);
    const uv = g.attributes.uv;
    // Canvas y=0 is top (v=1), slot 0 -> v in [2/3..1], slot 1 -> [1/3..2/3], slot 2 -> [0..1/3]
    const vMax = 1.0 - slotIdx / 3.0 - 0.008;
    const vMin = 1.0 - (slotIdx + 1) / 3.0 + 0.008;
    for (let i = 0; i < uv.count; i++) {
      const origV = uv.getY(i);
      uv.setY(i, origV > 0.5 ? vMax : vMin);
    }
    uv.needsUpdate = true;
    const m = new THREE.Mesh(g, signAtlasMat);
    m.name = 'FanPosterPlane';
    return m;
  }

  const homeMainMat = new THREE.MeshStandardMaterial({ color: homePal ? homePal.skater : 0x2563eb, roughness: 0.55 });
  const homeSecMat = new THREE.MeshStandardMaterial({ color: homePal ? homePal.secondary : 0xfacc15, roughness: 0.50 });
  const awayMainMat = new THREE.MeshStandardMaterial({ color: awayPal ? awayPal.skater : 0xdc2626, roughness: 0.55 });
  const awaySecMat = new THREE.MeshStandardMaterial({ color: awayPal ? awayPal.secondary : 0xe2e8f0, roughness: 0.50 });
  const skinMatA = new THREE.MeshStandardMaterial({ color: 0xe8b996, roughness: 0.65 });
  const skinMatB = new THREE.MeshStandardMaterial({ color: 0xd69e76, roughness: 0.65 });
  const woodStickMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.55 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75 });

  function buildSuperfanBody(parent, xOff, sweaterMat, hatMat, skinMat, scaleY = 1.0) {
    addBox(parent, 1.15, 0.95 * scaleY, 0.85, xOff, 0.48 * scaleY, 0, pantsMat);
    addBox(parent, 1.38, 1.55 * scaleY, 0.98, xOff, 1.68 * scaleY, 0, sweaterMat);
    addBox(parent, 1.42, 0.26, 1.02, xOff, 1.25 * scaleY, 0, hatMat);
    addBox(parent, 0.92, 0.90, 0.90, xOff, 2.92 * scaleY, 0.04, skinMat);
    addBox(parent, 0.98, 0.36, 0.96, xOff, 3.48 * scaleY, 0.02, hatMat);
  }

  // Group 1: 3 Home Superfans (`dx = -5.4, -1.6, +2.2`) so they bounce & pump signs in unison!
  const homeBounce = new THREE.Group();
  root.add(homeBounce);
  buildSuperfanBody(homeBounce, -5.4, homeMainMat, homeSecMat, skinMatA, 1.02);
  buildSuperfanBody(homeBounce, -1.6, homeSecMat, homeMainMat, skinMatB, 0.90);
  buildSuperfanBody(homeBounce, 2.2, homeMainMat, homeSecMat, skinMatA, 1.05);

  const homeArms = new THREE.Group();
  homeArms.name = 'HomeArmsPivot';
  homeArms.position.set(0, 2.35, 0.12);
  homeBounce.add(homeArms);

  // Fan 0 (-5.4): Two arms holding Poster Sign #0 overhead!
  addBox(homeArms, 0.36, 1.45, 0.36, -6.15, 0.65, 0.12, homeMainMat, 0, 0, 0.12);
  addBox(homeArms, 0.36, 1.45, 0.36, -4.65, 0.65, 0.12, homeMainMat, 0, 0, -0.12);
  addBox(homeArms, 0.10, 1.85, 0.10, -5.4, 1.55, 0.18, woodStickMat);
  const homeSign0 = makeAtlasSignPlane(4.35, 2.15, 0);
  homeSign0.position.set(-5.4, 2.65, 0.24);
  homeArms.add(homeSign0);

  // Fan 1 (-1.6): Waving Giant Home Team Foam #1 Finger!
  addBox(homeArms, 0.36, 1.25, 0.36, -2.35, 0.55, 0.12, homeSecMat, 0, 0, 0.25);
  addBox(homeArms, 0.36, 1.45, 0.36, -0.85, 0.72, 0.14, homeSecMat, 0, 0, -0.18);
  addBox(homeArms, 0.82, 1.15, 0.22, -0.72, 1.85, 0.18, homeMainMat);
  addBox(homeArms, 0.30, 0.95, 0.22, -0.58, 2.72, 0.18, homeMainMat);

  // Fan 2 (+2.2): Two arms holding Lore/Goalie Poster Sign #1 overhead!
  addBox(homeArms, 0.36, 1.45, 0.36, 1.45, 0.65, 0.12, homeMainMat, 0, 0, 0.12);
  addBox(homeArms, 0.36, 1.45, 0.36, 2.95, 0.65, 0.12, homeMainMat, 0, 0, -0.12);
  addBox(homeArms, 0.10, 1.85, 0.10, 2.2, 1.55, 0.18, woodStickMat);
  const homeSign1 = makeAtlasSignPlane(4.55, 2.15, 1);
  homeSign1.position.set(2.2, 2.65, 0.24);
  homeArms.add(homeSign1);

  // Group 2: 1 Brave Visiting Away Fan (`dx = +6.1`) holding Away Road-Trip Poster Sign #2!
  const awayBounce = new THREE.Group();
  root.add(awayBounce);
  buildSuperfanBody(awayBounce, 6.1, awayMainMat, awaySecMat, skinMatB, 0.98);

  const awayArms = new THREE.Group();
  awayArms.name = 'AwayArmsPivot';
  awayArms.position.set(6.1, 2.30, 0.12);
  awayBounce.add(awayArms);
  addBox(awayArms, 0.36, 1.42, 0.36, -0.72, 0.62, 0.12, awayMainMat, 0, 0, 0.12);
  addBox(awayArms, 0.36, 1.42, 0.36, 0.72, 0.62, 0.12, awayMainMat, 0, 0, -0.12);
  addBox(awayArms, 0.10, 1.75, 0.10, 0, 1.48, 0.18, woodStickMat);
  const awaySign = makeAtlasSignPlane(3.95, 2.05, 2);
  awaySign.position.set(0, 2.55, 0.24);
  awayArms.add(awaySign);

  // Collapse static fan bodies, arms & shared-atlas poster planes into minimal draw calls!
  mergeStaticLeafMeshes(homeBounce, new Set(['HomeArmsPivot']));
  mergeStaticLeafMeshes(homeArms);
  mergeStaticLeafMeshes(awayBounce, new Set(['AwayArmsPivot']));
  mergeStaticLeafMeshes(awayArms);

  root.traverse(o => {
    if (o.isMesh) {
      o.castShadow = false;
      o.receiveShadow = false;
    }
  });

  return {
    root,
    homeBounce,
    homeArms,
    awayBounce,
    awayArms,
    signSummaries,
    animT: 0
  };
}

/**
 * Builds the TV Helicopter Sky-View Exterior Stadium & Regional Middle-earth Landscape!
 * Visible ONLY during Pre-Game Chapter 1 (`state.isExteriorSkyShot === true`).
 */
function buildExteriorSkyDiorama(theme, homePalette, homeCrestTex) {
  const root = new THREE.Group();
  const staticPart = new THREE.Group();
  root.add(staticPart);

  const groundMat = new THREE.MeshStandardMaterial({ color: theme.groundHex, roughness: 0.92, metalness: 0.02 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: theme.pillarHex, roughness: 0.68, metalness: 0.12 });
  const wallMat = new THREE.MeshStandardMaterial({ color: theme.wallHex, roughness: 0.75, metalness: 0.08 });
  const roofMat = new THREE.MeshStandardMaterial({
    color: homePalette ? homePalette.skater : theme.accentHex,
    roughness: 0.46,
    metalness: 0.22
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: theme.accentHex, roughness: 0.34, metalness: 0.48 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.70, metalness: 0.04 });
  const waterMat = new THREE.MeshStandardMaterial({ color: theme.waterHex, roughness: 0.18, metalness: 0.35 });
  const glowMat = new THREE.MeshBasicMaterial({ color: theme.glowHex, toneMapped: false });
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false
  });

  // 1. Wide Regional Terrain Base (960 x 960 around rink center (100, 0, 50))
  const terrain = new THREE.Mesh(new THREE.PlaneGeometry(1100, 1100), groundMat);
  terrain.rotation.x = -Math.PI / 2;
  terrain.position.set(100, -0.6, 50);
  staticPart.add(terrain);

  // Illuminated Plazas & Torch-Lit Walkways Leading to the Stadium Gates
  addBox(staticPart, 92, 0.5, 190, 100, -0.25, 165, stoneMat);
  for (const lz of [118, 146, 174, 202]) {
    for (const lx of [64, 136]) {
      addCyl(staticPart, 0.6, 0.8, 8.0, lx, 4.0, lz, stoneMat, 8);
      addBox(staticPart, 1.8, 1.8, 1.8, lx, 8.5, lz, glowMat);
    }
  }

  // 2. THE GRAND EXTERIOR HOCKEY STADIUM BUILDING (Centered over (100, 0, 50))
  // Outer Oval/Octagonal Colonnade Facade + Gabled/Domed Roof + Glowing Concourse Windows
  addBox(staticPart, 246, 30, 146, 100, 15.0, 50, wallMat);
  addBox(staticPart, 256, 3.2, 156, 100, 31.0, 50, trimMat);

  // Exterior perimeter architectural colonnade columns & warm glowing concourse windows
  for (let x = -12; x <= 212; x += 28) {
    for (const zSide of [-24, 124]) {
      addCyl(staticPart, 2.4, 2.8, 30, x, 15.0, zSide, stoneMat, 10);
      if (x < 200) {
        addBox(staticPart, 12.0, 9.5, 1.2, x + 14, 16.5, zSide + (zSide > 50 ? 0.6 : -0.6), glowMat);
      }
    }
  }
  for (let z = -6; z <= 106; z += 28) {
    for (const xSide of [-24, 224]) {
      addCyl(staticPart, 2.4, 2.8, 30, xSide, 15.0, z, stoneMat, 10);
    }
  }

  // Grand Front Entrance Portico facing +Z (camera side)
  addBox(staticPart, 68, 26, 20, 100, 13.0, 128, stoneMat);
  addBox(staticPart, 74, 10, 22, 100, 30.0, 128, roofMat, 0, 0, 0);
  for (const gx of [76, 92, 108, 124]) {
    addBox(staticPart, 7.5, 16.0, 2.0, gx, 8.5, 138.2, glowMat);
  }

  // Stadium Roof Crown (Tailored to Regional Architecture!)
  if (theme.arch === 'rohan_meadhall' || theme.arch === 'shire_pavilion' || theme.arch === 'laketown_guildhall') {
    // Steep Iconic Timber/Golden Gabled Barn-Roof + Ridge Spire!
    const roofPrism = new THREE.CylinderGeometry(78, 78, 244, 3);
    roofPrism.rotateZ(Math.PI / 2);
    roofPrism.rotateX(Math.PI); // Triangle ridge pointing +Y!
    const rm = new THREE.Mesh(roofPrism, roofMat);
    rm.scale.set(1.0, 0.36, 1.02);
    rm.position.set(100, 41.5, 50);
    staticPart.add(rm);
    addBox(staticPart, 250, 2.8, 3.2, 100, 55.2, 50, trimMat);
  } else if (theme.arch === 'gondor_citadel' || theme.arch === 'elven_sanctuary' || theme.arch === 'woodland_canopy') {
    // Soaring Starlight Vaulted Stadium Dome + Ocular Skylight Ring!
    const dome = new THREE.Mesh(new THREE.SphereGeometry(76, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.48), roofMat);
    dome.scale.set(1.56, 0.42, 0.96);
    dome.position.set(100, 31.0, 50);
    staticPart.add(dome);
    addCyl(staticPart, 26, 28, 3.5, 100, 61.5, 50, trimMat, 20);
    addCyl(staticPart, 22, 22, 4.0, 100, 62.0, 50, glowMat, 20);
  } else {
    // Monumental Stepped Dwarven Citadel Fortress Roof + Corner Brazier Towers!
    addBox(staticPart, 218, 11, 122, 100, 37.5, 50, stoneMat);
    addBox(staticPart, 182, 9, 94, 100, 47.0, 50, roofMat);
    addBox(staticPart, 186, 2.2, 98, 100, 52.0, 50, trimMat);
    for (const [tx, tz] of [[-18, -18], [218, -18], [-18, 118], [218, 118]]) {
      addBox(staticPart, 18, 48, 18, tx, 24.0, tz, stoneMat);
      addBox(staticPart, 10, 5.5, 10, tx, 50.0, tz, glowMat);
    }
  }

  // 4 Skyward Stadium Searchlight Beams shining into the night sky!
  for (const [bx, bz, rx, rz] of [[-22, -20, 0.14, -0.12], [222, -20, 0.14, 0.12], [-22, 120, -0.14, -0.12], [222, 120, -0.14, 0.12]]) {
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(14, 1.8, 130, 12, 1, true), beamMat);
    cone.position.set(bx, 88, bz);
    cone.rotation.set(rx, 0, rz);
    root.add(cone);
  }

  // 3. REGIONAL MIDDLE-EARTH LANDSCAPE SURROUNDINGS
  const id = theme.id;
  if (id === 'moria' || id === 'erebor' || id === 'thorinshall' || id === 'ironhills') {
    // Towering Snow-Capped Mountain Peaks cradling the Dwarven Stadium + Mirrormere / River Running!
    const peaks = [
      [-140, -140, 145, 175], [-30, -185, 165, 220], [100, -210, 195, 260],
      [235, -180, 160, 210], [335, -125, 140, 170], [-195, 30, 130, 150], [385, 40, 135, 155]
    ];
    for (const [mx, mz, r, h] of peaks) {
      addCyl(staticPart, 4, r, h, mx, h * 0.48, mz, stoneMat, 7);
      if (id !== 'ironhills') {
        addCyl(staticPart, 3, r * 0.40, h * 0.40, mx, h * 0.78, mz, snowMat, 7);
      }
    }
    const lake = new THREE.Mesh(new THREE.CircleGeometry(95, 24), waterMat);
    lake.rotation.x = -Math.PI / 2;
    lake.position.set(255, -0.35, 210);
    staticPart.add(lake);
  } else if (id === 'laketown' || id === 'lindon' || id === 'osgiliath' || id === 'dale') {
    // Shimmering Long Lake / Gulf of Lune / River Anduin Waters + Wooden Piers or Stone Bridges!
    const water = new THREE.Mesh(new THREE.PlaneGeometry(1050, 420), waterMat);
    water.rotation.x = -Math.PI / 2;
    water.position.set(100, -0.32, id === 'laketown' ? 50 : -145);
    staticPart.add(water);
    if (id === 'laketown') {
      // Stadium sits on a massive wooden Long-Lake Island Deck with lantern docks!
      addBox(staticPart, 310, 3.5, 220, 100, -1.2, 55, stoneMat);
      for (const px of [-30, 100, 230]) {
        addBox(staticPart, 16, 2.5, 160, px, 0.2, 220, stoneMat);
      }
    } else {
      // Great Stone Bridge spanning the river behind the arena!
      addBox(staticPart, 380, 14, 24, 100, 6.5, -110, stoneMat);
    }
  } else if (id === 'lothlorien' || id === 'mirkwood' || id === 'rivendell') {
    // Surrounding Woodland / Canyon Cliffs & Golden or Emerald Forest Ring!
    const leafMat = new THREE.MeshStandardMaterial({
      color: id === 'lothlorien' ? 0xeab308 : (id === 'rivendell' ? 0x15803d : 0x14532d),
      roughness: 0.78
    });
    for (let i = 0; i < 38; i++) {
      const ang = (i / 38) * Math.PI * 2;
      const dist = 195 + (i % 4) * 38;
      const tx = 100 + Math.cos(ang) * dist * 1.15;
      const tz = 50 + Math.sin(ang) * dist * 0.92;
      if (tz > 95 && Math.abs(tx - 100) < 62) continue; // Keep front approach plaza clear
      const th = 34 + (i % 3) * 14;
      addCyl(staticPart, 3.2, 5.2, th, tx, th * 0.5, tz, stoneMat, 7);
      addCyl(staticPart, 3.0, 24 + (i % 3) * 6, 32, tx, th + 8, tz, leafMat, 8);
    }
    if (id === 'rivendell') {
      addCyl(staticPart, 18, 120, 165, -135, 80, -135, stoneMat, 8);
      addCyl(staticPart, 18, 120, 165, 335, 80, -135, stoneMat, 8);
    }
  } else if (id === 'minastirith' || id === 'rohan') {
    // Tiered Citadel Ring Walls / Rolling Green Hills of Edoras!
    const hillMat = new THREE.MeshStandardMaterial({
      color: id === 'rohan' ? 0x2f4f24 : 0xcbd5e1,
      roughness: 0.82
    });
    for (let i = 0; i < 14; i++) {
      const ang = (i / 14) * Math.PI * 2;
      const hx = 100 + Math.cos(ang) * 255;
      const hz = 50 + Math.sin(ang) * 215;
      addCyl(staticPart, 38, 92, id === 'rohan' ? 28 : 52, hx, id === 'rohan' ? 12 : 24, hz, hillMat, 10);
    }
    if (id === 'minastirith') {
      // Iconic Jutting White Prow of Minas Tirith behind the Citadel Coliseum!
      addBox(staticPart, 32, 96, 150, 100, 48, -130, hillMat);
    }
  } else {
    // Shire / Buckland / Michel Delving / Breeland: Rolling Emerald Hobbit Hills & Round Doors!
    const shireHillMat = new THREE.MeshStandardMaterial({ color: 0x225420, roughness: 0.88 });
    const roundDoorMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.5 });
    const hillCoords = [
      [-115, -95, 78, 32], [25, -145, 88, 36], [185, -140, 84, 34],
      [315, -85, 76, 30], [-145, 95, 72, 28], [335, 105, 74, 29]
    ];
    for (const [hx, hz, rad, hh] of hillCoords) {
      const mound = new THREE.Mesh(new THREE.SphereGeometry(rad, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), shireHillMat);
      mound.scale.set(1.15, hh / rad, 0.95);
      mound.position.set(hx, -1, hz);
      staticPart.add(mound);
      addCyl(staticPart, 5.2, 5.2, 1.4, hx, 6.5, hz + rad * 0.72, roundDoorMat, 14, Math.PI / 2, 0, 0);
      addBox(staticPart, 2.2, 2.2, 2.2, hx + 9, 6.5, hz + rad * 0.74, glowMat);
    }
  }

  // 4. REGIONAL FAN ARRIVAL DROP-OFF ZONE ALONG THE FRONT STADIUM PLAZA!
  // Shows how supporters arrive at the game (waterfront ferries/skiffs, Dwarven rail trams,
  // Elven lantern bridges, or Shire/Rohan/Gondor wooden wagons & carriages).
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.78, metalness: 0.06 });
  const darkIronMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.55 });
  const canopyMat = new THREE.MeshStandardMaterial({
    color: (homePalette && homePalette.secondary !== undefined) ? homePalette.secondary : theme.accentHex,
    roughness: 0.52,
    metalness: 0.14
  });

  // Sidewalk feeder promenades connecting left/right arrival zones (`x = 34..166`) into the grand plaza (`x = 54..146`)
  addBox(staticPart, 148, 0.46, 36, 100, -0.22, 196, stoneMat);

  if (id === 'laketown' || id === 'lindon' || id === 'osgiliath' || id === 'dale') {
    // Harbor Arrival Basin + Twin Lantern Piers + Regional Ferries/Swan-Skiffs!
    const canal = new THREE.Mesh(new THREE.PlaneGeometry(250, 74), waterMat);
    canal.rotation.x = -Math.PI / 2;
    canal.position.set(100, -0.18, 256);
    staticPart.add(canal);
    for (const px of [68, 132]) {
      addBox(staticPart, 14, 1.4, 42, px, 0.35, 236, woodMat);
      addCyl(staticPart, 0.45, 0.55, 6.2, px - 5.5, 3.4, 248, woodMat, 8);
      addBox(staticPart, 1.4, 1.4, 1.4, px - 5.5, 6.8, 248, glowMat);
    }
    const hullMat = id === 'lindon' ? snowMat : woodMat;
    for (const [bx, bz, yaw] of [[52, 246, 0.14], [84, 250, -0.08], [116, 249, 0.09], [148, 245, -0.15]]) {
      addBox(staticPart, 8.2, 2.4, 20.0, bx, 0.9, bz, hullMat, 0, yaw, 0);
      addBox(staticPart, 5.4, 3.2, 8.6, bx, 3.2, bz + 1.2, canopyMat, 0, yaw, 0);
      addBox(staticPart, 1.3, 1.3, 1.3, bx, 3.8, bz - 7.8, glowMat);
    }
  } else if (id === 'moria' || id === 'erebor' || id === 'thorinshall' || id === 'ironhills') {
    // Twin Dwarven Iron-Rail Tramways & Stone Arch Platforms unloading along the plaza!
    for (const sideX of [36, 164]) {
      addBox(staticPart, 10.5, 0.6, 86, sideX, 0.05, 196, darkIronMat);
      addBox(staticPart, 16, 14, 14, sideX, 7.0, 234, stoneMat);
      addBox(staticPart, 9, 9, 2.0, sideX, 4.8, 226.8, glowMat);
      for (const cz of [178, 202]) {
        addBox(staticPart, 7.6, 4.6, 15.5, sideX, 2.9, cz, darkIronMat);
        addBox(staticPart, 8.0, 1.2, 16.0, sideX, 5.5, cz, roofMat);
        addBox(staticPart, 1.4, 1.4, 1.4, sideX > 100 ? sideX - 4.0 : sideX + 4.0, 4.2, cz, glowMat);
      }
    }
  } else if (id === 'lothlorien' || id === 'rivendell' || id === 'mirkwood') {
    // Lantern-Lit Elven Footbridges & Silver Arrival Pavilions flanking the promenade!
    for (const sideX of [38, 162]) {
      addBox(staticPart, 24, 1.4, 14, sideX, 1.2, 196, stoneMat);
      addCyl(staticPart, 9.5, 10.5, 4.2, sideX, 11.5, 196, canopyMat, 8);
      for (const [cx, cz] of [[-7, -5], [7, -5], [-7, 5], [7, 5]]) {
        addCyl(staticPart, 0.55, 0.65, 9.5, sideX + cx, 5.2, 196 + cz, stoneMat, 8);
      }
      addBox(staticPart, 2.2, 2.2, 2.2, sideX, 8.8, 196, glowMat);
    }
  } else {
    // Rohan / Minas Tirith / Bree / Shire Wooden Wagons & Covered Carriages parked along the plaza!
    for (const [wx, wz, wyaw] of [[38, 178, 0.18], [36, 208, 0.06], [162, 180, -0.16], [164, 210, -0.08]]) {
      addBox(staticPart, 6.8, 2.4, 13.5, wx, 2.2, wz, woodMat, 0, wyaw, 0);
      addCyl(staticPart, 3.4, 3.4, 12.6, wx, 4.2, wz, canopyMat, 10, Math.PI / 2, 0, wyaw);
      for (const [ox, oz] of [[-3.5, -4.4], [3.5, -4.4], [-3.5, 4.4], [3.5, 4.4]]) {
        addCyl(staticPart, 1.6, 1.6, 0.55, wx + ox, 1.6, wz + oz, darkIronMat, 10, 0, wyaw, Math.PI / 2);
      }
      addBox(staticPart, 1.2, 1.2, 1.2, wx > 100 ? wx - 3.6 : wx + 3.6, 4.0, wz - 5.5, glowMat);
    }
  }

  mergeStaticLeafMeshes(staticPart);
  staticPart.traverse(o => {
    if (o.isMesh) {
      o.castShadow = false;
      o.receiveShadow = false;
    }
  });

  // 5. ANIMATED EXTERIOR ARRIVAL CROWD (1 single InstancedMesh — 112 supporters streaming into the gates!)
  const extCount = 112;
  const extGeo = buildSingleFanGeometry();
  const extMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const extCrowd = new THREE.InstancedMesh(extGeo, extMat, extCount);
  extCrowd.castShadow = false;
  extCrowd.receiveShadow = false;
  extCrowd.frustumCulled = false;

  const gateXs = [76, 92, 108, 124];
  const extSpecs = [];
  for (let i = 0; i < extCount; i++) {
    const gateX = gateXs[i % gateXs.length] + (((i * 13) % 7) - 3) * 0.75;
    const streamKind = i % 5; // 0,1,2 = main plaza approach; 3 = left drop-off; 4 = right drop-off
    let startX;
    let startZ;
    if (streamKind === 3) {
      startX = 38 + (i % 7) * 2.6;
      startZ = 182 + ((i * 11) % 34);
    } else if (streamKind === 4) {
      startX = 162 - (i % 7) * 2.6;
      startZ = 182 + ((i * 11) % 34);
    } else {
      startX = 58 + ((i * 19 + 7) % 84);
      startZ = 244 + (i % 6) * 3.5;
    }
    const rMod = (i * 7 + 5) % 11;
    const hScale = rMod < 2 ? 0.76 : (rMod < 5 ? 0.90 : (rMod > 8 ? 1.10 : 1.0));
    const wScale = rMod >= 2 && rMod < 5 ? 1.18 : 1.0;
    extSpecs.push({
      startX,
      startZ,
      gateX,
      gateZ: 134.0,
      phaseOffset: (i * 0.6180339) % 1.0,
      speed: 0.068 + (i % 5) * 0.009,
      bobPhase: i * 1.91,
      hScale,
      wScale
    });
  }
  root.add(extCrowd);
  root.userData.arrivalCrowd = { mesh: extCrowd, specs: extSpecs, time: 0 };

  // Illuminated Home Team Crest Marquee above the Grand Stadium Entrance!
  if (homeCrestTex) {
    const marquee = new THREE.Mesh(
      new THREE.PlaneGeometry(22, 22),
      new THREE.MeshBasicMaterial({ map: homeCrestTex, transparent: true, toneMapped: false })
    );
    marquee.position.set(100, 32.5, 139.6);
    root.add(marquee);
  }

  return root;
}

function buildVipLuxurySuite(theme, homePalette, vipSpec) {
  const root = new THREE.Group();
  root.position.set(100, 13.6, -36.6);

  const staticBox = new THREE.Group();
  root.add(staticBox);

  const mahogMat = new THREE.MeshStandardMaterial({ color: 0x3b1d11, roughness: 0.58, metalness: 0.08 });
  const carpetMat = new THREE.MeshStandardMaterial({
    color: homePalette ? homePalette.skater : 0x7f1d1d,
    roughness: 0.85
  });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.30, metalness: 0.68 });
  const warmCeilingMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7, toneMapped: false });
  const backGlowMat = new THREE.MeshBasicMaterial({ color: 0x334155, toneMapped: false });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    roughness: 0.12,
    metalness: 0.1,
    transparent: true,
    opacity: 0.18,
    depthWrite: false
  });

  // Luxury Suite Floor, Velvet Carpet, Mahogany Side Walls, Warm Back Lounge Wall & Illuminated Ceiling!
  addBox(staticBox, 22.0, 0.9, 7.8, 0, 0.45, 0, mahogMat);
  addBox(staticBox, 20.4, 0.16, 7.0, 0, 0.94, 0.1, carpetMat);
  addBox(staticBox, 21.4, 9.4, 0.6, 0, 5.5, -3.6, mahogMat);
  addBox(staticBox, 19.2, 6.2, 0.22, 0, 5.2, -3.22, backGlowMat);
  addBox(staticBox, 19.2, 1.8, 0.26, 0, 8.6, -3.18, warmCeilingMat);
  addBox(staticBox, 0.65, 9.4, 7.6, -10.6, 5.5, 0, mahogMat);
  addBox(staticBox, 0.65, 9.4, 7.6, 10.6, 5.5, 0, mahogMat);
  addBox(staticBox, 22.4, 0.8, 8.4, 0, 10.35, 0.2, mahogMat);
  addBox(staticBox, 22.6, 0.34, 0.48, 0, 10.55, 4.3, brassMat);
  // Low Front Drink Rail + Brass Trim so VIP guests are visible from waist to crown!
  addBox(staticBox, 21.0, 1.15, 0.55, 0, 1.48, 3.55, mahogMat);
  addBox(staticBox, 21.2, 0.22, 0.75, 0, 2.14, 3.55, brassMat);
  // Chandelier Warm Glow Spheres
  for (const lx of [-5.5, 0, 5.5]) {
    addBox(staticBox, 1.4, 0.45, 1.4, lx, 9.75, 0.2, warmCeilingMat);
  }
  mergeStaticLeafMeshes(staticBox);

  // Panoramic Luxury Box Front Glass Window
  const frontGlass = new THREE.Mesh(new THREE.PlaneGeometry(20.6, 7.4), glassMat);
  frontGlass.position.set(0, 6.0, 3.72);
  root.add(frontGlass);

  // Subtle Architectural Upper-Deck Section Sign (arena-branded, NOT advertising guests)
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 96;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#18202c';
    ctx.fillRect(0, 0, 512, 96);
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.35)';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 504, 88);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '700 20px system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.fillText(theme && theme.arenaName ? theme.arenaName.toUpperCase() : 'UPPER DECK', 256, 33, 480);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 18px system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.fillText('CLUB LEVEL  •  SECTION 204', 256, 66, 480);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const signMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(16.0, 2.4),
      new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })
    );
    signMesh.position.set(0, 12.1, 4.0);
    root.add(signMesh);
  }

  const guestRigs = [];
  if (vipSpec) {
    const coachStop = new Set(['CoachHead', 'CoachArmL', 'CoachArmR']);
    const pairs = [
      [vipSpec.guestA, -4.0],
      [vipSpec.guestB, 4.0]
    ];
    for (const [gName, gx] of pairs) {
      const mount = new THREE.Group();
      mount.position.set(gx, 0.96, 1.45);
      mount.rotation.y = -Math.PI * 0.5; // Face +Z out through the suite glass toward the rink!
      mount.scale.setScalar(0.82);
      const rig = buildCoachFigure(gName, homePalette ? homePalette.skater : 0x1d4ed8);
      mergeStaticLeafMeshes(rig.body, coachStop);
      mergeStaticLeafMeshes(rig.headPiv);
      mergeStaticLeafMeshes(rig.armL);
      mergeStaticLeafMeshes(rig.armR);
      mount.add(rig.root);
      root.add(mount);
      guestRigs.push(rig);
    }
  }

  return { root, guestRigs, animT: 0 };
}

/**
 * Builds the 3D Team Locker Room Set centered at `(100, 0, 50)` for Pre-Game & Post-Game Dressing Room Scenes!
 * Hidden (`visible = false`) during all on-ice play so it adds 0 triangles to live hockey.
 */
function buildLockerRoomSet(teamName, coachName, palette, crestTex) {
  const root = new THREE.Group();
  const staticRoom = new THREE.Group();
  root.add(staticRoom);

  const primaryHex = palette ? palette.skater : 0x1d4ed8;
  const secHex = (palette && palette.secondary !== undefined) ? palette.secondary : 0xfbbf24;

  const floorMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.82 });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.86 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.68, metalness: 0.05 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x3b2313, roughness: 0.72 });
  const teamMat = new THREE.MeshStandardMaterial({ color: primaryHex, roughness: 0.52, metalness: 0.1 });
  const secMat = new THREE.MeshStandardMaterial({ color: secHex, roughness: 0.45, metalness: 0.18 });
  const lightMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3, toneMapped: false });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });

  // Locker Room Floor, Team Stripe Wainscoting, Back & Side Walls, and Warm Ceiling Lights
  addBox(staticRoom, 44, 0.4, 34, 100, -0.2, 51, floorMat);
  addBox(staticRoom, 16.5, 0.06, 16.5, 100, 0.02, 50.5, teamMat);
  addBox(staticRoom, 15.2, 0.07, 15.2, 100, 0.03, 50.5, secMat);
  addBox(staticRoom, 14.2, 0.08, 14.2, 100, 0.04, 50.5, floorMat);

  addBox(staticRoom, 44, 15.5, 0.8, 100, 7.6, 35.0, wallMat);
  addBox(staticRoom, 44, 1.1, 0.9, 100, 3.6, 35.1, teamMat);
  addBox(staticRoom, 44, 0.35, 0.95, 100, 4.25, 35.12, secMat);

  addBox(staticRoom, 0.8, 15.5, 34, 78.2, 7.6, 51, wallMat);
  addBox(staticRoom, 0.8, 15.5, 34, 121.8, 7.6, 51, wallMat);
  addBox(staticRoom, 0.9, 1.1, 34, 78.3, 3.6, 51, teamMat);
  addBox(staticRoom, 0.9, 1.1, 34, 121.7, 3.6, 51, teamMat);

  // Ceiling Beams & Warm Overhead Dressing Room Lights
  addBox(staticRoom, 44, 0.6, 34, 100, 15.2, 51, darkWoodMat);
  for (const lx of [88, 100, 112]) {
    addBox(staticRoom, 5.5, 0.25, 1.8, lx, 14.8, 46, lightMat);
    addBox(staticRoom, 5.5, 0.25, 1.8, lx, 14.8, 55, lightMat);
  }

  // 6 Wooden Individual Locker Stalls along the Back Wall (3 Left of Whiteboard, 3 Right of Whiteboard)
  const stallXs = [82.8, 87.6, 92.4, 107.6, 112.4, 117.2];
  for (const sx of stallXs) {
    addBox(staticRoom, 4.3, 8.8, 2.4, sx, 4.4, 36.6, darkWoodMat);
    addBox(staticRoom, 3.9, 0.32, 2.2, sx, 7.2, 36.7, woodMat);
    addBox(staticRoom, 3.9, 0.45, 2.2, sx, 1.35, 36.8, woodMat);
    // Hanging spare team jersey + helmet on top shelf!
    addBox(staticRoom, 2.1, 2.4, 0.65, sx, 5.1, 36.4, teamMat);
    addBox(staticRoom, 2.15, 0.38, 0.70, sx, 4.15, 36.42, secMat);
    addCyl(staticRoom, 0.62, 0.66, 0.68, sx, 7.72, 36.8, teamMat, 10);
  }

  // Spare Hockey Stick Racks on Both Side Walls
  for (const [rx, dir] of [[80.2, 1], [119.8, -1]]) {
    addBox(staticRoom, 1.1, 1.2, 8.2, rx, 0.6, 45.5, woodMat);
    for (const sz of [42.6, 44.5, 46.4, 48.3]) {
      addBox(staticRoom, 0.16, 6.2, 0.16, rx + dir * 0.2, 3.3, sz, woodMat, 0, 0, dir * 0.08);
      addBox(staticRoom, 0.14, 0.45, 1.25, rx + dir * 0.45, 0.35, sz + 0.45, whiteMat);
    }
  }

  // Wooden Dressing Room Benches for the Players (Left & Right Semicircle facing Coach at (100, 40.8))
  addBox(staticRoom, 8.8, 1.15, 2.2, 89.5, 0.58, 49.5, woodMat, 0, 0.24, 0);
  addBox(staticRoom, 8.8, 1.15, 2.2, 110.5, 0.58, 49.5, woodMat, 0, -0.24, 0);

  // Center Tactical Whiteboard Frame behind the Coach!
  addBox(staticRoom, 10.6, 5.6, 0.45, 100, 6.8, 35.6, woodMat);
  mergeStaticLeafMeshes(staticRoom);

  // Center Floor Team Crest Rug
  if (crestTex) {
    const rug = new THREE.Mesh(
      new THREE.PlaneGeometry(10.8, 10.8),
      new THREE.MeshBasicMaterial({ map: crestTex, transparent: true, depthWrite: false })
    );
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(100, 0.09, 50.5);
    root.add(rug);
  }

  // Tactical Chalkboard / Whiteboard Canvas + Illuminated Dressing Room Header Sign
  if (typeof document !== 'undefined') {
    const bc = document.createElement('canvas');
    bc.width = 512;
    bc.height = 256;
    const bctx = bc.getContext('2d');
    bctx.fillStyle = '#f8fafc';
    bctx.fillRect(0, 0, 512, 256);
    bctx.strokeStyle = '#dc2626';
    bctx.lineWidth = 5;
    bctx.strokeRect(18, 18, 476, 220);
    bctx.strokeStyle = '#2563eb';
    bctx.beginPath();
    bctx.moveTo(185, 18); bctx.lineTo(185, 238);
    bctx.moveTo(327, 18); bctx.lineTo(327, 238);
    bctx.stroke();
    bctx.fillStyle = '#0f172a';
    bctx.font = '900 26px system-ui, -apple-system, "Segoe UI", sans-serif';
    bctx.textAlign = 'center';
    bctx.fillText(`${String(teamName || 'TEAM').toUpperCase()} • 3v3 GAMEPLAN`, 256, 48, 450);
    bctx.strokeStyle = '#16a34a';
    bctx.lineWidth = 6;
    bctx.beginPath();
    bctx.moveTo(110, 180); bctx.quadraticCurveTo(250, 90, 410, 128);
    bctx.moveTo(130, 95); bctx.quadraticCurveTo(270, 195, 405, 150);
    bctx.stroke();
    bctx.fillStyle = '#dc2626';
    bctx.font = '900 32px monospace';
    for (const [tx, ty, ch] of [[105, 188, 'X'], [125, 102, 'X'], [245, 148, 'X'], [422, 145, 'O'], [365, 120, 'O']]) {
      bctx.fillText(ch, tx, ty);
    }
    const boardTex = new THREE.CanvasTexture(bc);
    boardTex.colorSpace = THREE.SRGBColorSpace;
    const boardMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(9.8, 4.8),
      new THREE.MeshBasicMaterial({ map: boardTex, toneMapped: false })
    );
    boardMesh.position.set(100, 6.8, 35.88);
    root.add(boardMesh);

    // Overhead Locker Room Sign
    const hc = document.createElement('canvas');
    hc.width = 512;
    hc.height = 96;
    const hctx = hc.getContext('2d');
    hctx.fillStyle = '#0f172a';
    hctx.fillRect(0, 0, 512, 96);
    hctx.strokeStyle = '#fbbf24';
    hctx.lineWidth = 6;
    hctx.strokeRect(4, 4, 504, 88);
    hctx.textAlign = 'center';
    hctx.textBaseline = 'middle';
    hctx.fillStyle = '#fde68a';
    hctx.font = '900 30px system-ui, -apple-system, "Segoe UI", sans-serif';
    hctx.fillText(`${String(teamName || 'TEAM').toUpperCase()} DRESSING ROOM`, 256, 48, 484);
    const hTex = new THREE.CanvasTexture(hc);
    hTex.colorSpace = THREE.SRGBColorSpace;
    const hMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(15.5, 2.6),
      new THREE.MeshBasicMaterial({ map: hTex, toneMapped: false })
    );
    hMesh.position.set(100, 11.4, 35.85);
    root.add(hMesh);
  }

  // Head Coach Figure standing in front of the whiteboard at (100, 0, 41.2) facing +Z!
  const coachMount = new THREE.Group();
  coachMount.position.set(100, 0, 41.2);
  coachMount.rotation.y = -Math.PI * 0.5;
  const coachRig = buildCoachFigure(coachName || 'Head Coach', primaryHex);
  const coachStop = new Set(['CoachHead', 'CoachArmL', 'CoachArmR']);
  mergeStaticLeafMeshes(coachRig.body, coachStop);
  mergeStaticLeafMeshes(coachRig.headPiv);
  mergeStaticLeafMeshes(coachRig.armL);
  mergeStaticLeafMeshes(coachRig.armR);
  coachMount.add(coachRig.root);
  root.add(coachMount);

  return { root, coachRig, animT: 0 };
}

function hexIntToCss(h, fallback = '#2563eb') {
  if (typeof h !== 'number' || !isFinite(h)) return fallback;
  return `#${(h & 0xffffff).toString(16).padStart(6, '0')}`;
}

const PORTRAIT_PRESETS = {
  // Elves
  legolas: { skin: '#f7e4d4', hair: '#facc15', eyes: '#2563eb', longHair: true, ears: 'elf', crown: 'circlet_silver' },
  thranduil: { skin: '#f7e4d4', hair: '#fef08a', eyes: '#38bdf8', longHair: true, ears: 'elf', crown: 'woodland' },
  elrond: { skin: '#f5e1cf', hair: '#3b2314', eyes: '#1e3a8a', longHair: true, ears: 'elf', crown: 'circlet_gold' },
  arwen: { skin: '#f8e6d8', hair: '#1e1b18', eyes: '#1d4ed8', longHair: true, ears: 'elf', crown: 'circlet_silver' },
  haldir: { skin: '#f6e2d1', hair: '#eab308', eyes: '#1e40af', longHair: true, ears: 'elf' },
  tauriel: { skin: '#f6e3d4', hair: '#9a2c10', eyes: '#15803d', longHair: true, ears: 'elf' },
  celeborn: { skin: '#f7e5d6', hair: '#e2e8f0', eyes: '#38bdf8', longHair: true, ears: 'elf', crown: 'circlet_silver' },
  celebrimbor: { skin: '#f5e1cf', hair: '#18181b', eyes: '#1d4ed8', longHair: false, ears: 'elf', crown: 'circlet_silver' },
  rumil: { skin: '#f6e2d1', hair: '#fef08a', eyes: '#1e3a8a', longHair: true, ears: 'elf', crown: 'gold_helm' },
  lindir: { skin: '#f5e1cf', hair: '#361e10', eyes: '#1e293b', longHair: true, ears: 'elf' },

  // Dwarves
  gimli: { skin: '#e8bfa2', hair: '#9a3412', beard: 'full', beardCol: '#9a3412', eyes: '#451a03', crown: 'dwarf_helm' },
  gloin: { skin: '#e8bfa2', hair: '#b45309', beard: 'full', beardCol: '#b45309', eyes: '#451a03' },
  thorin: { skin: '#e8c1a4', hair: '#18181b', beard: 'trimmed', beardCol: '#1f2937', eyes: '#2563eb', longHair: true, crown: 'crown_silver' },
  thorinoakenshield: { skin: '#e8c1a4', hair: '#18181b', beard: 'trimmed', beardCol: '#1f2937', eyes: '#2563eb', longHair: true, crown: 'crown_silver' },
  balin: { skin: '#ecc6aa', hair: '#f1f5f9', beard: 'full', beardCol: '#f1f5f9', eyes: '#334155' },
  oin: { skin: '#e8c0a2', hair: '#cbd5e1', beard: 'full', beardCol: '#e2e8f0', eyes: '#334155' },
  dwalin: { skin: '#e2b494', hair: null, bald: true, beard: 'trimmed', beardCol: '#27272a', eyes: '#1e293b', tattoo: true },
  fili: { skin: '#ecc6aa', hair: '#eab308', beard: 'braided', beardCol: '#eab308', eyes: '#1d4ed8', longHair: true },
  kili: { skin: '#ecc6aa', hair: '#291d16', beard: 'stubble', beardCol: '#291d16', eyes: '#451a03', longHair: true },
  dainii: { skin: '#e5b899', hair: '#b91c1c', beard: 'braided', beardCol: '#991b1b', eyes: '#1e293b', crown: 'dwarf_helm' },
  dainironfoot: { skin: '#e5b899', hair: '#b91c1c', beard: 'braided', beardCol: '#991b1b', eyes: '#1e293b', crown: 'dwarf_helm' },
  bofur: { skin: '#ecc6aa', hair: '#451a03', beard: 'stubble', beardCol: '#451a03', eyes: '#334155', crown: 'fur_hat' },
  bombur: { skin: '#efc9ad', hair: '#c2410c', beard: 'braided', beardCol: '#c2410c', eyes: '#451a03' },
  bifur: { skin: '#e5b899', hair: '#27272a', beard: 'full', beardCol: '#52525b', eyes: '#1e293b' },
  dori: { skin: '#ecc6aa', hair: '#d1d5db', beard: 'braided', beardCol: '#d1d5db', eyes: '#334155' },
  nori: { skin: '#e8c0a2', hair: '#57361e', beard: 'trimmed', beardCol: '#57361e', eyes: '#334155' },
  ori: { skin: '#f0ccb0', hair: '#6b4423', beard: 'stubble', beardCol: '#6b4423', eyes: '#334155' },
  duriniv: { skin: '#e8bfa2', hair: '#1f2937', beard: 'full', beardCol: '#1f2937', eyes: '#1d4ed8', crown: 'crown_gold' },

  // Hobbits
  frodo: { skin: '#f3cfb6', hair: '#2c1b12', eyes: '#1d4ed8', curls: true, ears: 'hobbit' },
  frodobaggins: { skin: '#f3cfb6', hair: '#2c1b12', eyes: '#1d4ed8', curls: true, ears: 'hobbit' },
  sam: { skin: '#f0c4a6', hair: '#b47b38', eyes: '#451a03', curls: true, ears: 'hobbit' },
  samgamgee: { skin: '#f0c4a6', hair: '#b47b38', eyes: '#451a03', curls: true, ears: 'hobbit' },
  merry: { skin: '#f2cab0', hair: '#854d0e', eyes: '#1e3a8a', curls: true, ears: 'hobbit' },
  merrybrandybuck: { skin: '#f2cab0', hair: '#854d0e', eyes: '#1e3a8a', curls: true, ears: 'hobbit' },
  pippin: { skin: '#f2cab0', hair: '#713f12', eyes: '#15803d', curls: true, ears: 'hobbit' },
  pippintook: { skin: '#f2cab0', hair: '#713f12', eyes: '#15803d', curls: true, ears: 'hobbit' },
  bilbo: { skin: '#f2cab0', hair: '#92400e', eyes: '#334155', curls: true, ears: 'hobbit' },
  bilbobaggins: { skin: '#f2cab0', hair: '#92400e', eyes: '#334155', curls: true, ears: 'hobbit' },
  rosie: { skin: '#f6d5be', hair: '#d97706', eyes: '#15803d', curls: true, longHair: true, ears: 'hobbit' },
  rosiecotton: { skin: '#f6d5be', hair: '#d97706', eyes: '#15803d', curls: true, longHair: true, ears: 'hobbit' },
  smeagol: { skin: '#cbd5cb', hair: '#475569', bald: true, eyes: '#38bdf8', ears: 'hobbit' },
  deagol: { skin: '#eed0b8', hair: '#573a22', eyes: '#334155', curls: true, ears: 'hobbit' },

  // Men
  aragorn: { skin: '#eac3a6', hair: '#1c1917', beard: 'stubble', beardCol: '#1c1917', eyes: '#334155', longHair: true, crown: 'circlet_silver' },
  boromir: { skin: '#ecc6aa', hair: '#78350f', beard: 'trimmed', beardCol: '#78350f', eyes: '#334155', longHair: true },
  faramir: { skin: '#eed0b8', hair: '#6b3e1b', beard: 'stubble', beardCol: '#6b3e1b', eyes: '#334155', longHair: true },
  elendil: { skin: '#eed0b8', hair: '#1e293b', beard: 'trimmed', beardCol: '#334155', eyes: '#1e3a8a', longHair: true, crown: 'gondor_helm' },
  isildur: { skin: '#ecc6aa', hair: '#18181b', beard: 'stubble', beardCol: '#18181b', eyes: '#1e3a8a', longHair: true, crown: 'circlet_silver' },
  anarion: { skin: '#ecc6aa', hair: '#291d16', beard: 'stubble', beardCol: '#291d16', eyes: '#334155', crown: 'gold_helm' },
  theoden: { skin: '#f2d3bc', hair: '#fef08a', beard: 'trimmed', beardCol: '#fef08a', eyes: '#2563eb', longHair: true, crown: 'crown_gold' },
  eomer: { skin: '#ecc5a8', hair: '#eab308', beard: 'trimmed', beardCol: '#ca8a04', eyes: '#1e293b', longHair: true, crown: 'gold_helm' },
  eowyn: { skin: '#f8e2d0', hair: '#fde047', eyes: '#2563eb', longHair: true },
  bard: { skin: '#ecc6aa', hair: '#271c15', beard: 'stubble', beardCol: '#271c15', eyes: '#1e293b', longHair: true },
  wormtongue: { skin: '#d9ddd2', hair: '#09090b', eyes: '#1e293b', longHair: true },
  mouthofsauron: { skin: '#cbd5e1', hair: '#09090b', eyes: '#ef4444', crown: 'dark_helm' },

  // Orcs & Uruk-hai
  azog: { skin: '#cbd5cc', hair: null, bald: true, eyes: '#38bdf8', tusks: true, scar: true, ears: 'orc' },
  bolg: { skin: '#bfc8c2', hair: '#1f2937', bald: true, eyes: '#facc15', tusks: true, scar: true, ears: 'orc' },
  lurtz: { skin: '#5c3124', hair: '#09090b', eyes: '#f59e0b', longHair: true, tusks: true, warpaint: true, ears: 'orc' },
  ugluk: { skin: '#63372a', hair: '#cbd5e1', eyes: '#f59e0b', longHair: true, tusks: true, warpaint: true, ears: 'orc' },
  gothmog: { skin: '#c4b5a6', hair: '#27272a', bald: true, eyes: '#eab308', tusks: true, scar: true, ears: 'orc' }
};

function resolveCharacterPortraitSpec(player) {
  const key = normalizeCharKey((player && (player.player_id || player.name)) || '');
  if (PORTRAIT_PRESETS[key]) return PORTRAIT_PRESETS[key];
  const race = String((player && player.race) || 'man').toLowerCase();
  if (race.includes('elf')) {
    return { skin: '#f6e3d4', hair: '#eab308', eyes: '#2563eb', longHair: true, ears: 'elf', crown: 'circlet_silver' };
  }
  if (race.includes('dwarf')) {
    return { skin: '#e8bfa2', hair: '#78350f', beard: 'full', beardCol: '#78350f', eyes: '#334155', crown: 'dwarf_helm' };
  }
  if (race.includes('hobbit')) {
    return { skin: '#f2cab0', hair: '#78350f', eyes: '#1e3a8a', curls: true, ears: 'hobbit' };
  }
  if (race.includes('orc') || race.includes('uruk')) {
    return { skin: '#6b7a68', hair: '#18181b', eyes: '#f59e0b', tusks: true, scar: true, ears: 'orc' };
  }
  return { skin: '#ecc6aa', hair: '#3b2314', beard: 'stubble', beardCol: '#3b2314', eyes: '#1e293b' };
}

function drawMiddleEarthCharacterPortrait(ctx, x, y, w, h, player, homePal) {
  const spec = resolveCharacterPortraitSpec(player);
  const priCss = hexIntToCss(homePal && homePal.skater, '#1d4ed8');
  const secCss = hexIntToCss(homePal && (homePal.secondary ?? homePal.trim), '#fbbf24');

  ctx.save();
  // Rounded portrait frame clip
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.clip();

  // Team spotlight radial backdrop
  const bg = ctx.createRadialGradient(x + w * 0.5, y + h * 0.42, 14, x + w * 0.5, y + h * 0.5, w * 0.78);
  bg.addColorStop(0, secCss);
  bg.addColorStop(0.45, priCss);
  bg.addColorStop(1, '#090f1d');
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);

  const cx = x + w * 0.5;
  const cy = y + h * 0.46;

  // Back flowing hair (behind shoulders & neck)
  if (spec.longHair && spec.hair) {
    ctx.fillStyle = spec.hair;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 28, 54, 62, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Hockey Sweater Shoulders & V-Neck Collar
  ctx.fillStyle = priCss;
  ctx.beginPath();
  ctx.ellipse(cx, y + h + 8, 88, 62, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = secCss;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(cx - 24, y + h - 42);
  ctx.lineTo(cx, y + h - 20);
  ctx.lineTo(cx + 24, y + h - 42);
  ctx.stroke();

  // Goalie chest pad / Captain 'C' badge on sweater
  if (player && (player.isCaptain || player.role === 'C')) {
    ctx.fillStyle = '#fbbf24';
    ctx.font = '900 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('C', cx + 42, y + h - 18);
  }

  // Neck
  ctx.fillStyle = spec.skin;
  ctx.fillRect(cx - 16, cy + 32, 32, 26);

  // Pointed Elf / Hobbit / Orc Ears
  if (spec.ears === 'elf' || spec.ears === 'hobbit' || spec.ears === 'orc') {
    ctx.fillStyle = spec.skin;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * 40, cy - 8);
      ctx.lineTo(cx + s * 58, cy - (spec.ears === 'hobbit' ? 12 : 22));
      ctx.lineTo(cx + s * 42, cy + 14);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Head / Face oval
  ctx.fillStyle = spec.skin;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 43, 50, 0, 0, Math.PI * 2);
  ctx.fill();

  // Uruk-hai White Hand warpaint or battle scar
  if (spec.warpaint) {
    ctx.fillStyle = 'rgba(248, 250, 252, 0.72)';
    ctx.beginPath();
    ctx.ellipse(cx - 10, cy - 4, 16, 22, -0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  if (spec.scar) {
    ctx.strokeStyle = 'rgba(127, 29, 29, 0.75)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 22, cy - 22);
    ctx.lineTo(cx - 6, cy + 12);
    ctx.stroke();
  }
  if (spec.tattoo) {
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 28, cy - 34);
    ctx.lineTo(cx - 14, cy - 24);
    ctx.moveTo(cx + 28, cy - 34);
    ctx.lineTo(cx + 14, cy - 24);
    ctx.stroke();
  }

  // Eyes & Brows
  for (const s of [-1, 1]) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(cx + s * 16, cy - 6, 7.5, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = spec.eyes || '#1e293b';
    ctx.beginPath();
    ctx.arc(cx + s * 16, cy - 6, 4.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.arc(cx + s * 16, cy - 6, 1.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = spec.hair || spec.beardCol || '#1e293b';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(cx + s * 8, cy - (spec.tusks ? 13 : 16));
    ctx.lineTo(cx + s * 25, cy - (spec.tusks ? 17 : 15));
    ctx.stroke();
  }

  // Nose
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.28)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 5);
  ctx.lineTo(cx - 3, cy + 9);
  ctx.lineTo(cx + 4, cy + 10);
  ctx.stroke();

  // Beard / Stubble / Smile / Orc Tusks
  if (spec.beard === 'full' || spec.beard === 'braided') {
    ctx.fillStyle = spec.beardCol || spec.hair || '#78350f';
    ctx.beginPath();
    ctx.moveTo(cx - 40, cy + 6);
    ctx.quadraticCurveTo(cx - 44, cy + 68, cx, cy + 78);
    ctx.quadraticCurveTo(cx + 44, cy + 68, cx + 40, cy + 6);
    ctx.quadraticCurveTo(cx, cy + 20, cx - 40, cy + 6);
    ctx.fill();
    if (spec.beard === 'braided') {
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(cx - 15, cy + 54, 9, 6);
      ctx.fillRect(cx + 6, cy + 54, 9, 6);
    }
  } else if (spec.beard === 'trimmed' || spec.beard === 'stubble') {
    ctx.fillStyle = spec.beard === 'stubble' ? 'rgba(30, 25, 22, 0.36)' : (spec.beardCol || '#1f2937');
    ctx.beginPath();
    ctx.arc(cx, cy + 8, 39, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.fill();
  }

  // Mouth / Expression
  ctx.strokeStyle = spec.tusks ? '#1e293b' : '#7c2d12';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  if (spec.tusks) {
    ctx.moveTo(cx - 15, cy + 24);
    ctx.lineTo(cx + 15, cy + 24);
    ctx.stroke();
    ctx.fillStyle = '#fef3c7';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * 12 - 3, cy + 24);
      ctx.lineTo(cx + s * 12, cy + 13);
      ctx.lineTo(cx + s * 12 + 3, cy + 24);
      ctx.fill();
    }
  } else {
    ctx.arc(cx, cy + 17, 12, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  // Top Hair / Hobbit Curls
  if (!spec.bald && spec.hair) {
    ctx.fillStyle = spec.hair;
    if (spec.curls) {
      for (const [ox, oy, r] of [[-28, -32, 16], [-14, -42, 17], [0, -45, 18], [15, -42, 17], [28, -32, 16], [-36, -16, 13], [36, -16, 13]]) {
        ctx.beginPath();
        ctx.arc(cx + ox, cy + oy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.beginPath();
      ctx.arc(cx, cy - 10, 45, Math.PI * 1.04, Math.PI * 1.96);
      ctx.fill();
    }
  }

  // Royal Circlets, Elven Crowns & Dwarf/Gondor Helms
  if (spec.crown === 'circlet_gold' || spec.crown === 'circlet_silver' || spec.crown === 'woodland') {
    ctx.strokeStyle = spec.crown === 'circlet_silver' ? '#e2e8f0' : '#fbbf24';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(cx - 40, cy - 26);
    ctx.quadraticCurveTo(cx, cy - 18, cx + 40, cy - 26);
    ctx.stroke();
    if (spec.crown === 'woodland') {
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(cx, cy - 23, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (spec.crown === 'crown_gold' || spec.crown === 'crown_silver') {
    ctx.fillStyle = spec.crown === 'crown_silver' ? '#cbd5e1' : '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(cx - 36, cy - 28);
    ctx.lineTo(cx - 26, cy - 44);
    ctx.lineTo(cx - 12, cy - 31);
    ctx.lineTo(cx, cy - 48);
    ctx.lineTo(cx + 12, cy - 31);
    ctx.lineTo(cx + 26, cy - 44);
    ctx.lineTo(cx + 36, cy - 28);
    ctx.closePath();
    ctx.fill();
  } else if (spec.crown === 'dwarf_helm' || spec.crown === 'gold_helm' || spec.crown === 'gondor_helm' || spec.crown === 'dark_helm') {
    ctx.fillStyle = spec.crown === 'gold_helm' ? '#d97706' : (spec.crown === 'dark_helm' ? '#18181b' : '#475569');
    ctx.beginPath();
    ctx.arc(cx, cy - 14, 46, Math.PI * 1.02, Math.PI * 1.98);
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(cx - 4, cy - 38, 8, 26); // Nasal bar
  } else if (spec.crown === 'fur_hat') {
    ctx.fillStyle = '#573a24';
    ctx.fillRect(cx - 42, cy - 48, 84, 24);
    ctx.fillRect(cx - 48, cy - 28, 14, 34);
    ctx.fillRect(cx + 34, cy - 28, 14, 34);
  }

  // Border frame
  ctx.strokeStyle = secCss;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(x + 2, y + 2, w - 4, h - 4, 15);
  ctx.stroke();
  ctx.restore();
}

function buildArenaJumbotronRig(theme, homePal) {
  const root = new THREE.Group();
  root.name = 'ArenaJumbotronScoreboard';
  // Mounted high above the far glass (y = 27.3..40.7 at z = -24):
  //   - Completely above the 3D Broadcast Cam top frustum (y = 26.7 at z = -24) so it NEVER blocks live gameplay!
  //   - Front-and-center above the spotlighted Hometown Starters during Pre-Game Player Intros & Action/Orbit views!
  root.position.set(100, 34.0, -24.0);

  const frameGroup = new THREE.Group();
  const trimCol = (homePal && homePal.secondary !== undefined) ? homePal.secondary : 0xfbbf24;
  const priCol = (homePal && homePal.skater !== undefined) ? homePal.skater : 0x1d4ed8;
  const housingMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.46, metalness: 0.35 });
  const trimMat = new THREE.MeshStandardMaterial({ color: trimCol, roughness: 0.34, metalness: 0.45 });
  const bannerMat = new THREE.MeshStandardMaterial({ color: priCol, roughness: 0.45, metalness: 0.18 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(41.0, 13.6, 3.2), housingMat);
  const topCrown = new THREE.Mesh(new THREE.BoxGeometry(42.4, 1.1, 3.8), trimMat);
  topCrown.position.y = 7.25;
  const botTrim = new THREE.Mesh(new THREE.BoxGeometry(42.0, 0.85, 3.6), trimMat);
  botTrim.position.y = -7.1;
  const sideBarL = new THREE.Mesh(new THREE.BoxGeometry(1.1, 13.8, 3.5), bannerMat);
  sideBarL.position.x = -20.6;
  const sideBarR = new THREE.Mesh(new THREE.BoxGeometry(1.1, 13.8, 3.5), bannerMat);
  sideBarR.position.x = 20.6;

  // Suspension roof struts
  const strutGeo = new THREE.CylinderGeometry(0.24, 0.24, 14.0, 8);
  for (const sx of [-14.5, 14.5]) {
    const strut = new THREE.Mesh(strutGeo, housingMat);
    strut.position.set(sx, 14.2, -0.4);
    frameGroup.add(strut);
  }
  frameGroup.add(body, topCrown, botTrim, sideBarL, sideBarR);
  mergeStaticLeafMeshes(frameGroup);

  const tiltGroup = new THREE.Group();
  tiltGroup.rotation.x = 0.14; // Angled slightly downward toward center ice!
  tiltGroup.add(frameGroup);

  let canvas = null;
  let ctx = null;
  let screenTex = null;
  if (typeof document !== 'undefined') {
    canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 256;
    ctx = canvas.getContext('2d');
    screenTex = new THREE.CanvasTexture(canvas);
    screenTex.colorSpace = THREE.SRGBColorSpace;
  }

  const screenMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    map: screenTex,
    toneMapped: false
  });
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(39.0, 12.2), screenMat);
  screenMesh.position.set(0, 0, 1.66);
  tiltGroup.add(screenMesh);
  root.add(tiltGroup);

  return {
    root,
    canvas,
    ctx,
    screenTex,
    lastDrawSig: ''
  };
}

function updateArenaJumbotronCanvas(rig, state, theme, homePal, awayPal) {
  if (!rig || !rig.ctx || !rig.canvas) return;
  const intro = state.jumbotronIntroPlayer || null;
  const scoreL = (state.score && state.score.left) || 0;
  const scoreR = (state.score && state.score.right) || 0;
  const period = state.period || 1;
  const clockSec = Math.max(0, Math.floor(state.clock || 0));
  const clockBucket = intro ? 0 : Math.floor(clockSec / 2);
  const isGoal = state.phase === 'goal';
  const awayName = (state.teamNames && state.teamNames.left) || 'AWAY';
  const homeName = (state.teamNames && state.teamNames.right) || 'HOME';

  const drawSig = intro
    ? `INTRO|${intro.id || intro.name}|${intro.introIndex || 0}|${homeName}`
    : `LIVE|${awayName}|${homeName}|${scoreL}|${scoreR}|${period}|${clockBucket}|${isGoal ? 1 : 0}`;
  if (rig.lastDrawSig === drawSig) return;
  rig.lastDrawSig = drawSig;

  const ctx = rig.ctx;
  const W = rig.canvas.width;
  const H = rig.canvas.height;
  const priCss = hexIntToCss(homePal && homePal.skater, '#1d4ed8');
  const secCss = hexIntToCss(homePal && (homePal.secondary ?? homePal.trim), '#fbbf24');
  const awayCss = hexIntToCss(awayPal && awayPal.skater, '#dc2626');

  ctx.clearRect(0, 0, W, H);
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#070d1a');
  bg.addColorStop(0.55, '#0f172a');
  bg.addColorStop(1, '#091020');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  if (intro) {
    // 1. Left Portrait Card: Custom Middle-earth Face Portrait on the Arena Jumbotron!
    drawMiddleEarthCharacterPortrait(ctx, 22, 16, 206, 224, intro, homePal);

    // 2. Right Arena Intro Announcement Panel
    ctx.fillStyle = priCss;
    ctx.fillRect(248, 18, W - 270, 34);
    ctx.fillStyle = '#fde68a';
    ctx.font = '900 17px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`★ ${homeName.toUpperCase()} • HOMETOWN STARTING LINEUP ★`, 262, 41);

    const numTxt = intro.num !== undefined ? `#${intro.num}` : '';
    const secInt = (homePal && (homePal.secondary ?? homePal.trim)) ?? 0xfbbf24;
    const sr = ((secInt >> 16) & 255) / 255;
    const sg = ((secInt >> 8) & 255) / 255;
    const sb = (secInt & 255) / 255;
    const secLum = 0.299 * sr + 0.587 * sg + 0.114 * sb;
    ctx.fillStyle = secLum >= 0.46 ? secCss : '#fbbf24';
    ctx.font = '900 46px system-ui, sans-serif';
    ctx.fillText(numTxt, 250, 108);

    const numWidth = numTxt ? ctx.measureText(numTxt).width + 16 : 0;
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 42px system-ui, sans-serif';
    ctx.fillText(String(intro.name || '').toUpperCase(), 250 + numWidth, 108, W - 274 - numWidth);

    const roleFull = intro.isGoalie || intro.role === 'G'
      ? 'STARTING GOALTENDER'
      : (intro.isCaptain || intro.role === 'C'
          ? 'TEAM CAPTAIN • CENTER / FORWARD'
          : (intro.role === 'D' ? 'STARTING DEFENSEMAN' : 'STARTING FORWARD'));
    const handTxt = intro.isGoalie ? 'PROTECTING THE HOME CREASE' : `SHOOTS ${intro.hand === 'L' ? 'LEFT' : 'RIGHT'}`;
    ctx.fillStyle = '#93c5fd';
    ctx.font = '800 21px system-ui, sans-serif';
    ctx.fillText(`${roleFull}  •  ${handTxt}`, 252, 148, W - 276);

    // Arena name & 4-starter spotlight progress pills
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '700 17px system-ui, sans-serif';
    ctx.fillText(`${(theme && theme.arenaName) || 'Home Arena'} • Starter ${(intro.introIndex || 0) + 1} of ${intro.introTotal || 4}`, 252, 186);

    const totalDots = intro.introTotal || 4;
    for (let i = 0; i < totalDots; i++) {
      const active = i === (intro.introIndex || 0);
      ctx.fillStyle = active ? '#fbbf24' : 'rgba(148, 163, 184, 0.35)';
      ctx.beginPath();
      ctx.roundRect(252 + i * 54, 206, 42, 12, 6);
      ctx.fill();
    }
  } else {
    // Live Arena Jumbotron Scoreboard Banner
    ctx.fillStyle = awayCss;
    ctx.fillRect(18, 22, 236, 212);
    ctx.fillStyle = priCss;
    ctx.fillRect(W - 254, 22, 236, 212);

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = '800 22px system-ui, sans-serif';
    ctx.fillText(awayName.toUpperCase(), 136, 62, 216);
    ctx.fillText(homeName.toUpperCase(), W - 136, 62, 216);

    ctx.font = '900 104px system-ui, sans-serif';
    ctx.fillText(String(scoreL), 136, 178);
    ctx.fillText(String(scoreR), W - 136, 178);

    if (isGoal) {
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(268, 42, W - 536, 172);
      ctx.fillStyle = '#fef08a';
      ctx.font = '900 58px system-ui, sans-serif';
      ctx.fillText('GOAL!!', W * 0.5, 148);
    } else {
      const mm = String(Math.floor(clockSec / 60)).padStart(2, '0');
      const ss = String(clockSec % 60).padStart(2, '0');
      ctx.fillStyle = '#fde68a';
      ctx.font = '800 24px system-ui, sans-serif';
      ctx.fillText(state.isOvertime ? 'OVERTIME' : `PERIOD ${period}`, W * 0.5, 86);
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 66px monospace';
      ctx.fillText(`${mm}:${ss}`, W * 0.5, 162);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '700 16px system-ui, sans-serif';
      ctx.fillText(((theme && theme.arenaName) || 'MEHL ARENA').toUpperCase(), W * 0.5, 210, 220);
    }
  }

  // Crisp LED screen border
  ctx.strokeStyle = secCss;
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, W - 6, H - 6);
  if (rig.screenTex) rig.screenTex.needsUpdate = true;
}

export function createArenaEnvironmentController(scene, getLogoTextureFn) {
  const rootGroup = new THREE.Group();
  rootGroup.name = 'ThemedArenaEnvironment';
  scene.add(rootGroup);

  const indoorMount = new THREE.Group();
  const exteriorMount = new THREE.Group();
  const lockerRoomMount = new THREE.Group();
  exteriorMount.visible = false;
  lockerRoomMount.visible = false;
  rootGroup.add(indoorMount, exteriorMount, lockerRoomMount);

  const crowd = createGpuCrowdMesh(440);
  indoorMount.add(crowd.mesh);

  let builtSig = '';
  let builtVipSig = '';
  let builtSignSig = '';
  let builtLockerSig = '';
  let cheerHomeLevel = 0.13;
  let cheerAwayLevel = 0.13;
  let splashTimer = 0;
  let splashMaxTimer = 1.0;
  let mascotRig = null;
  let mascotPhase = 0;
  let vipSuiteRig = null;
  let fanSignRig = null;
  let jumbotronRig = null;
  let lockerRoomRig = null;
  let exteriorDiorama = null;
  const extDummy = new THREE.Object3D();

  function recolorCrowd(homePalette, awayPalette) {
    const cHome1 = new THREE.Color(homePalette ? homePalette.skater : 0x2563eb);
    const cHome2 = new THREE.Color(
      homePalette && homePalette.secondary !== undefined ? homePalette.secondary : 0xfacc15
    );
    const cAway = new THREE.Color(awayPalette ? awayPalette.skater : 0xdc2626);
    const cNeutralA = new THREE.Color(0x334155);
    const cNeutralB = new THREE.Color(0x475569);

    for (let i = 0; i < crowd.maxSeats; i++) {
      const h = (i * 37 + 11) % 100;
      let col;
      let allegiance = 1.0; // +1 = Home fan, -1 = Away fan, 0 = Neutral
      if (h < 50) {
        col = cHome1;
        allegiance = 1.0;
      } else if (h < 76) {
        col = cHome2;
        allegiance = 1.0;
      } else if (h < 92) {
        col = cAway;
        allegiance = -1.0;
      } else if (h < 96) {
        col = cNeutralA;
        allegiance = 0.0;
      } else {
        col = cNeutralB;
        allegiance = 0.0;
      }
      crowd.mesh.setColorAt(i, col);
      crowd.fanTeamArr[i] = allegiance;
    }
    if (crowd.mesh.instanceColor) {
      crowd.mesh.instanceColor.needsUpdate = true;
    }
    crowd.fanTeamAttr.needsUpdate = true;

    if (exteriorDiorama && exteriorDiorama.userData && exteriorDiorama.userData.arrivalCrowd) {
      const ac = exteriorDiorama.userData.arrivalCrowd;
      for (let i = 0; i < ac.specs.length; i++) {
        const h = (i * 41 + 9) % 100;
        const col = h < 56 ? cHome1 : (h < 82 ? cHome2 : (h < 94 ? cAway : cNeutralA));
        ac.mesh.setColorAt(i, col);
      }
      if (ac.mesh.instanceColor) {
        ac.mesh.instanceColor.needsUpdate = true;
      }
    }
  }

  function updateExteriorArrivalCrowd(dt) {
    if (!exteriorDiorama || !exteriorDiorama.userData || !exteriorDiorama.userData.arrivalCrowd) return;
    const ac = exteriorDiorama.userData.arrivalCrowd;
    ac.time += dt;
    const specs = ac.specs;
    for (let i = 0; i < specs.length; i++) {
      const sp = specs[i];
      const u = (sp.phaseOffset + ac.time * sp.speed) % 1.0;
      const turnBlend = clamp(u / 0.42, 0, 1);
      const midX = lerp(sp.startX, sp.gateX, turnBlend * 0.72 + u * 0.28);
      const posZ = lerp(sp.startZ, sp.gateZ, u);

      // Walk through the glowing z=138.2 stadium doorway at 100% full natural size, then disappear cleanly inside!
      if (posZ <= 137.8) {
        extDummy.position.set(midX, 0, posZ);
        extDummy.scale.set(0, 0, 0);
      } else {
        const nextU = Math.min(1.0, u + 0.02);
        const nextTurn = clamp(nextU / 0.42, 0, 1);
        const nextX = lerp(sp.startX, sp.gateX, nextTurn * 0.72 + nextU * 0.28);
        const nextZ = lerp(sp.startZ, sp.gateZ, nextU);
        const yaw = Math.atan2(nextZ - posZ, nextX - midX);
        const stride = ac.time * 8.4 + sp.bobPhase;
        const bobY = Math.abs(Math.sin(stride)) * 0.42;

        extDummy.position.set(midX, bobY, posZ);
        extDummy.rotation.set(0, -yaw, Math.sin(stride) * 0.06);
        extDummy.scale.set(1.08, sp.hScale * 1.12, sp.wScale * 1.08);
      }
      extDummy.updateMatrix();
      ac.mesh.setMatrixAt(i, extDummy.matrix);
    }
    ac.mesh.instanceMatrix.needsUpdate = true;
  }

  function update(state, dt, qualityPreset = 'high') {
    if (!state) return;
    const homeTeamId = (state.matchup && state.matchup.right) || 'minastirith';
    const awayTeamId = (state.matchup && state.matchup.left) || 'osgiliath';
    const homePal = TEAM_PALETTES[homeTeamId] || TEAM_PALETTES.red;
    const awayPal = TEAM_PALETTES[awayTeamId] || TEAM_PALETTES.blue;
    const homeActivePal = getSideJerseyPalette(state, 'right') || homePal;
    const awayActivePal = getSideJerseyPalette(state, 'left') || awayPal;
    const theme = getArenaTheme(homeTeamId);

    // Ensure VIP Suite Guests are selected once per match (avoiding any player/coach/ref on the ice!)
    const matchKey = `${state.gameId || ''}|${awayTeamId}|${homeTeamId}`;
    if (state._vipMatchKey !== matchKey) {
      state._vipMatchKey = matchKey;
      state.vipSuiteGuests = pickMatchVipSuiteGuests(state);
      state._vipSuiteShownCount = 0;
      state._fanSignShownCount = 0;
    }

    const sig = `${theme.id}|${homeTeamId}|${homePal ? homePal.hex : ''}|${awayTeamId}|${awayActivePal ? awayActivePal.hex : ''}`;
    if (builtSig !== sig) {
      builtSig = sig;
      builtVipSig = '';
      builtSignSig = '';
      for (let i = indoorMount.children.length - 1; i >= 0; i--) {
        const ch = indoorMount.children[i];
        if (ch !== crowd.mesh) indoorMount.remove(ch);
      }
      const crestTex = typeof getLogoTextureFn === 'function' ? getLogoTextureFn(homeTeamId) : null;
      indoorMount.add(buildThemedIndoorBowl(theme, homePal));
      mascotRig = buildMascotActor(theme, homePal, crestTex);
      indoorMount.add(mascotRig.root);
      jumbotronRig = buildArenaJumbotronRig(theme, homeActivePal);
      indoorMount.add(jumbotronRig.root);

      exteriorMount.clear();
      exteriorDiorama = buildExteriorSkyDiorama(theme, homePal, crestTex);
      exteriorMount.add(exteriorDiorama);

      recolorCrowd(homePal, awayActivePal);
      updateExteriorArrivalCrowd(0);
      if (scene.background && scene.background.isColor) {
        scene.background.setHex(theme.skyTopHex);
      }
      if (scene.fog) {
        scene.fog.color.setHex(theme.skyTopHex);
      }
    }

    const vipSig = `${sig}|${state.vipSuiteGuests ? state.vipSuiteGuests.id : 'none'}`;
    if (builtVipSig !== vipSig) {
      builtVipSig = vipSig;
      if (vipSuiteRig && vipSuiteRig.root) {
        indoorMount.remove(vipSuiteRig.root);
      }
      vipSuiteRig = buildVipLuxurySuite(theme, homePal, state.vipSuiteGuests || null);
      indoorMount.add(vipSuiteRig.root);
    }

    const firstHomePlayer = Array.isArray(state.players)
      ? (state.players.find(p => !isLeftSide(p.team)) || {}).name || ''
      : '';
    const signSig = `${sig}|${homeActivePal ? homeActivePal.hex : ''}|${firstHomePlayer}`;
    if (builtSignSig !== signSig) {
      builtSignSig = signSig;
      if (fanSignRig && fanSignRig.root) {
        indoorMount.remove(fanSignRig.root);
      }
      fanSignRig = buildFanSignSection(theme, homeActivePal, awayActivePal, state);
      indoorMount.add(fanSignRig.root);
      state.fanSignTexts = fanSignRig.signSummaries;
    } else if (fanSignRig && !state.fanSignTexts) {
      state.fanSignTexts = fanSignRig.signSummaries;
    }

    // Build / update 3D Locker Room Set ONLY when `state.isLockerRoomShot === true`!
    const isLocker = Boolean(state.isLockerRoomShot);
    const isSky = Boolean(state.isExteriorSkyShot) && !isLocker;
    exteriorMount.visible = isSky;
    lockerRoomMount.visible = isLocker;
    indoorMount.visible = !isSky && !isLocker;

    if (!isLocker && !isSky && jumbotronRig) {
      updateArenaJumbotronCanvas(jumbotronRig, state, theme, homeActivePal, awayActivePal);
    }

    if (isLocker) {
      const lrSide = state.lockerRoomTeamSide === 'left' ? 'left' : 'right';
      const lrTeamId = lrSide === 'left' ? awayTeamId : homeTeamId;
      const lrPal = lrSide === 'left' ? awayActivePal : homeActivePal;
      const lrTeamName = (state.teamNames && state.teamNames[lrSide]) || lrTeamId;
      const lrCoach = (state.teamCoaches && state.teamCoaches[lrSide]) || 'Head Coach';
      const nextLockerSig = `${lrTeamId}|${lrPal ? lrPal.hex : ''}|${lrTeamName}|${lrCoach}`;
      if (builtLockerSig !== nextLockerSig) {
        builtLockerSig = nextLockerSig;
        lockerRoomMount.clear();
        const lrCrest = typeof getLogoTextureFn === 'function' ? getLogoTextureFn(lrTeamId) : null;
        lockerRoomRig = buildLockerRoomSet(lrTeamName, lrCoach, lrPal, lrCrest);
        lockerRoomMount.add(lockerRoomRig.root);
      }
      if (lockerRoomRig && lockerRoomRig.coachRig && !state.paused) {
        lockerRoomRig.animT += dt;
        const lt = lockerRoomRig.animT;
        const cr = lockerRoomRig.coachRig;
        const mood = state.lockerRoomMood || 'pregame';
        if (mood === 'victory') {
          cr.body.position.y = Math.abs(Math.sin(lt * 8.5)) * 0.55;
          cr.headPiv.rotation.set(0, Math.sin(lt * 3.0) * 0.25, 0);
          cr.armL.rotation.z = 2.15 + Math.sin(lt * 11.0) * 0.28;
          cr.armR.rotation.z = 2.15 - Math.cos(lt * 11.0) * 0.28;
        } else if (mood === 'defeat') {
          cr.body.position.y = 0;
          cr.headPiv.rotation.set(0, Math.sin(lt * 3.6) * 0.34, 0.22);
          cr.armL.rotation.z = 0.22;
          cr.armR.rotation.z = 0.22;
        } else {
          // Pre-Game Pep Talk: Coach paces & gestures toward the players and whiteboard!
          cr.body.position.y = Math.abs(Math.sin(lt * 3.4)) * 0.14;
          cr.headPiv.rotation.set(0, Math.sin(lt * 1.8) * 0.38, 0);
          cr.armL.rotation.z = 0.95 + Math.sin(lt * 4.2) * 0.52;
          cr.armR.rotation.z = 1.25 + Math.cos(lt * 3.6) * 0.65;
        }
      }
      return;
    }

    // Scale active instanced fan count slightly on Low/Performance preset
    crowd.mesh.count = qualityPreset === 'performance' ? Math.min(220, crowd.maxSeats) : crowd.maxSeats;

    if (scene.fog) {
      scene.fog.near = isSky ? 260 : 185;
      scene.fog.far = isSky ? 720 : 420;
    }

    if (isSky && !state.paused) {
      updateExteriorArrivalCrowd(dt);
    }

    // Animate VIP Suite Guests waving, raising tankards & reacting to the game!
    if (vipSuiteRig && vipSuiteRig.guestRigs.length > 0 && !state.paused) {
      vipSuiteRig.animT += dt;
      const vt = vipSuiteRig.animT;
      const vipZoom = Boolean(state.isVipSuiteSpotlight);
      for (let gi = 0; gi < vipSuiteRig.guestRigs.length; gi++) {
        const gr = vipSuiteRig.guestRigs[gi];
        const ph = vt * (vipZoom ? 5.6 : 2.2) + gi * 1.9;
        gr.body.position.y = Math.abs(Math.sin(ph)) * (vipZoom ? 0.28 : 0.06);
        gr.headPiv.rotation.y = Math.sin(vt * 1.5 + gi * 2.1) * 0.28;
        gr.armL.rotation.z = vipZoom ? (1.65 + Math.sin(ph * 1.6) * 0.42) : (0.18 + Math.sin(ph) * 0.12);
        gr.armR.rotation.z = vipZoom ? (1.85 - Math.cos(ph * 1.6) * 0.42) : (0.28 + Math.cos(ph) * 0.14);
      }
    }

    // Animate GPU Crowd Excitement BY TEAM ALLEGIANCE + Pre-Game Intro Walk-In to Seats!
    crowd.uniforms.uTime.value += dt;
    crowd.uniforms.uSeatArrival.value = state.isPreGame
      ? clamp(state.pregameArrivalProgress ?? 0.0, 0.0, 1.0)
      : 0.0;
    const isGoalPhase = state.phase === 'goal';
    const awayScored = isGoalPhase && (state.statusTeam ? isLeftSide(state.statusTeam) : Boolean(state.puck && state.puck.x > 100));
    const homeScored = isGoalPhase && !awayScored;

    let targetCheerHome;
    let targetCheerAway;
    if (homeScored || (state.isFanSignSpotlight && state.fanReactionMood !== 'away_goal')) {
      targetCheerHome = 1.0;
      targetCheerAway = 0.0; // Visiting Away fans sit silent & motionless when Home scores!
    } else if (awayScored || (state.isFanSignSpotlight && state.fanReactionMood === 'away_goal')) {
      targetCheerHome = 0.0; // Home fans sit silent & motionless when the opponent scores!
      targetCheerAway = 1.0; // Only visiting Away fans jump & cheer!
    } else if (state.isMascotSpotlight) {
      targetCheerHome = 0.90;
      targetCheerAway = 0.0;
    } else {
      const baseAmbient =
        state.crowdExcitement !== undefined ? state.crowdExcitement : (state.isPreGame ? 0.24 : 0.13);
      targetCheerHome = baseAmbient;
      targetCheerAway = baseAmbient;
    }

    const rateHome = targetCheerHome === 0 ? 12.0 : 4.8;
    const rateAway = targetCheerAway === 0 ? 12.0 : 4.8;
    cheerHomeLevel = lerp(cheerHomeLevel, targetCheerHome, clamp(dt * rateHome, 0, 1));
    cheerAwayLevel = lerp(cheerAwayLevel, targetCheerAway, clamp(dt * rateAway, 0, 1));
    crowd.uniforms.uCheerHome.value = cheerHomeLevel;
    crowd.uniforms.uCheerAway.value = cheerAwayLevel;

    // Animate the 3D Superfan Sign Section (pumping signs high on Home goals/saves, slumping in shock on Away goals!)
    if (fanSignRig && !state.paused) {
      fanSignRig.animT += dt;
      const ft = fanSignRig.animT;
      const signSpotlight = Boolean(state.isFanSignSpotlight);
      const mood = state.fanReactionMood || (awayScored ? 'away_goal' : (homeScored ? 'home_goal' : 'ambient'));

      if (awayScored || mood === 'away_goal') {
        // Visiting Away fan jumps & pumps their road sign high while Home superfans slump & lower signs in disbelief!
        fanSignRig.homeBounce.position.y = 0;
        fanSignRig.homeBounce.rotation.x = 0.10;
        fanSignRig.homeArms.position.y = 1.85;
        fanSignRig.homeArms.rotation.set(0.38, 0, Math.sin(ft * 2.5) * 0.05);

        fanSignRig.awayBounce.position.y = Math.abs(Math.sin(ft * 9.6)) * 0.92;
        fanSignRig.awayBounce.rotation.x = 0;
        fanSignRig.awayArms.position.y = 2.75 + Math.abs(Math.sin(ft * 9.6)) * 0.35;
        fanSignRig.awayArms.rotation.set(-0.08, Math.sin(ft * 6.4) * 0.16, Math.sin(ft * 8.2) * 0.12);
      } else if (homeScored || signSpotlight || cheerHomeLevel > 0.52) {
        // Home superfans leap & pump their Middle-earth signs & foam finger while Away fan slumps!
        fanSignRig.homeBounce.position.y = Math.abs(Math.sin(ft * 9.2)) * 0.88;
        fanSignRig.homeBounce.rotation.x = 0;
        fanSignRig.homeArms.position.y = 2.78 + Math.abs(Math.sin(ft * 9.2)) * 0.34;
        fanSignRig.homeArms.rotation.set(-0.06, Math.sin(ft * 5.2) * 0.10, Math.sin(ft * 7.8) * 0.08);

        fanSignRig.awayBounce.position.y = 0;
        fanSignRig.awayBounce.rotation.x = 0.12;
        fanSignRig.awayArms.position.y = 1.82;
        fanSignRig.awayArms.rotation.set(0.42, 0, 0);
      } else {
        // Ambient live play: gentle rhythmic sign-waving along the glass!
        fanSignRig.homeBounce.position.y = Math.abs(Math.sin(ft * 3.1)) * 0.12;
        fanSignRig.homeBounce.rotation.x = 0;
        fanSignRig.homeArms.position.y = 2.35 + Math.sin(ft * 2.8) * 0.10;
        fanSignRig.homeArms.rotation.set(0, Math.sin(ft * 1.9) * 0.06, Math.sin(ft * 2.4) * 0.04);

        fanSignRig.awayBounce.position.y = Math.abs(Math.cos(ft * 2.9)) * 0.10;
        fanSignRig.awayBounce.rotation.x = 0;
        fanSignRig.awayArms.position.y = 2.30 + Math.cos(ft * 2.6) * 0.08;
        fanSignRig.awayArms.rotation.set(0, Math.cos(ft * 1.7) * 0.06, 0);
      }
    }

    // Animate the 3D Home Mascot (celebrating Home goals, slumping on Away goals, or performing 4 varied routines!)
    if (mascotRig && !state.paused) {
      const routine = state.isMascotSpotlight ? state.mascotRoutine : null;
      const rProg = clamp(state.mascotRoutineProgress || 0, 0, 1);

      mascotRig.cannonGroup.visible = routine === 'tshirt_cannon';
      mascotRig.flyingTee.visible = routine === 'tshirt_cannon';
      mascotRig.drumGroup.visible = routine === 'drum_chant';
      mascotRig.guitarGroup.visible = routine === 'stick_guitar';
      mascotRig.pennantGroup.visible = routine !== 'tshirt_cannon' && routine !== 'stick_guitar';

      if (awayScored) {
        mascotRig.bodyBounce.position.set(0, 0, 0);
        mascotRig.bodyBounce.rotation.set(0.10, 0, 0);
        mascotRig.headPivot.rotation.set(0.32, Math.sin(crowd.uniforms.uTime.value * 2.2) * 0.14, 0);
        mascotRig.armLPivot.rotation.set(0, 0, 0.72);
        mascotRig.armRPivot.rotation.set(0, 0, -0.72);
      } else if (routine === 'tshirt_cannon') {
        mascotPhase += dt * 7.5;
        mascotRig.bodyBounce.position.set(0, Math.abs(Math.sin(mascotPhase)) * 0.35, 0);
        mascotRig.bodyBounce.rotation.set(-0.12, Math.sin(rProg * Math.PI * 2) * 0.35, 0);
        mascotRig.headPivot.rotation.set(-0.22, 0, 0);
        mascotRig.armLPivot.rotation.set(-0.55, 0, -0.35);
        mascotRig.armRPivot.rotation.set(-0.55, 0, 0.35);
        const shotP = (rProg * 2.0) % 1.0;
        mascotRig.flyingTee.position.set(
          Math.sin(rProg * Math.PI * 2) * 2.5,
          3.6 + shotP * 11.5 + Math.sin(shotP * Math.PI) * 4.5,
          1.8 - shotP * 18.0
        );
        mascotRig.flyingTee.rotation.x = shotP * 10.0;
      } else if (routine === 'drum_chant') {
        mascotPhase += dt * 13.5;
        mascotRig.bodyBounce.position.set(0, Math.abs(Math.sin(mascotPhase * 0.5)) * 0.42, 0);
        mascotRig.bodyBounce.rotation.set(0.08, 0, 0);
        mascotRig.headPivot.rotation.set(Math.sin(mascotPhase) * 0.18, 0, 0);
        mascotRig.armLPivot.rotation.set(-0.65 + Math.sin(mascotPhase) * 0.55, 0, -0.25);
        mascotRig.armRPivot.rotation.set(-0.65 - Math.sin(mascotPhase) * 0.55, 0, 0.25);
      } else if (routine === 'glass_boogie') {
        mascotPhase += dt * 9.5;
        mascotRig.bodyBounce.position.set(
          Math.sin(rProg * Math.PI * 2) * 1.45,
          Math.abs(Math.sin(mascotPhase)) * 0.85,
          0
        );
        mascotRig.bodyBounce.rotation.set(0, rProg * Math.PI * 4.0, Math.sin(mascotPhase) * 0.12);
        mascotRig.headPivot.rotation.set(0, 0, Math.sin(mascotPhase) * 0.22);
        mascotRig.armLPivot.rotation.set(0, 0, 0.15 + Math.sin(mascotPhase * 1.4) * 0.75);
        mascotRig.armRPivot.rotation.set(0, 0, -0.15 - Math.cos(mascotPhase * 1.4) * 0.75);
      } else if (routine === 'stick_guitar') {
        mascotPhase += dt * 14.0;
        mascotRig.bodyBounce.position.set(0, Math.abs(Math.sin(mascotPhase * 0.5)) * 0.52, 0);
        mascotRig.bodyBounce.rotation.set(-0.18, Math.sin(mascotPhase * 0.35) * 0.38, 0);
        mascotRig.headPivot.rotation.set(Math.sin(mascotPhase * 0.9) * 0.24, 0, 0.14);
        mascotRig.armLPivot.rotation.set(-0.45, 0, -0.35);
        mascotRig.armRPivot.rotation.set(-0.45 + Math.sin(mascotPhase * 1.8) * 0.45, 0, 0.42);
      } else {
        const excited = Boolean(homeScored || cheerHomeLevel > 0.55);
        mascotPhase += dt * (excited ? 8.8 : 4.0);
        const hop = Math.abs(Math.sin(mascotPhase)) * (excited ? 0.95 : 0.22);
        mascotRig.bodyBounce.position.set(0, hop, 0);
        mascotRig.bodyBounce.rotation.set(0, Math.sin(mascotPhase * 0.55) * (excited ? 0.42 : 0.20), 0);
        mascotRig.headPivot.rotation.set(
          Math.cos(mascotPhase * 1.1) * 0.10,
          0,
          Math.sin(mascotPhase * 0.85) * 0.16
        );
        mascotRig.armLPivot.rotation.set(0, 0, 0.25 + Math.sin(mascotPhase * 1.35) * (excited ? 0.65 : 0.30));
        mascotRig.armRPivot.rotation.set(0, 0, -0.25 - Math.cos(mascotPhase * 1.55) * (excited ? 0.72 : 0.38));
      }
    }

    if (state.crowdSplash) {
      crowd.uniforms.uSplash.value.set(
        state.crowdSplash.x,
        state.crowdSplash.y || 5.0,
        state.crowdSplash.z,
        clamp(state.crowdSplash.intensity ?? 1.0, 0, 1.35)
      );
      splashTimer = 0.2;
      splashMaxTimer = 0.2;
    } else if (splashTimer > 0) {
      splashTimer = Math.max(0, splashTimer - dt);
      crowd.uniforms.uSplash.value.w = splashTimer / splashMaxTimer;
    } else {
      crowd.uniforms.uSplash.value.w = 0;
    }
  }

  return {
    update,
    rootGroup,
    indoorMount,
    exteriorMount,
    lockerRoomMount,
    crowd,
    getMascotRig: () => mascotRig,
    getFanSignRig: () => fanSignRig
  };
}
