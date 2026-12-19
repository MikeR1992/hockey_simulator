// ============================================================================
// character_customizer.js — Lore-Accurate 3D Customizer for All 68 MEHL Players
//                           + 17 Legendary Coaches Behind the Far-Side Glass
// ============================================================================
// Coordinate space inside `HeadPivot` / `TorsoJersey` (Three.js +Y Up, +X Forward):
//   +X = Forward (face / chest), -X = Back (nape / flowing hair / cape)
//   +Y = Up (crown / helmet crest), -Y = Down (chin / long beard / boots)
//   ±Z = Left / Right (ears, cheeks, shoulders, wings)

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { TEAM_PALETTES, getSideJerseyPalette, clamp } from './ai.js';

const _EMPTY_SET = new Set();

const _SHARED_VERTEX_MAT = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  vertexColors: true,
  roughness: 0.42,
  metalness: 0.08
});

/**
 * Merges static leaf THREE.Mesh descendants inside `container` (stopping before animated
 * sub-pivots in `stopNames`). Opaque untextured non-emissive PBR parts are unified via
 * linear vertex colors into a single vertex-color PBR mesh so an entire multi-material head,
 * stick, skate/leg, mascot, or coach limb collapses to 1 WebGL draw call with crisp shading!
 */
export function mergeStaticLeafMeshes(container, stopNames = _EMPTY_SET, excludeNames = _EMPTY_SET) {
  if (!container) return;
  container.updateWorldMatrix(true, true);
  const invContainer = container.matrixWorld.clone().invert();
  const exactBuckets = new Map();
  const vtxMeshes = [];

  function canUseVertexColorBucket(mat) {
    if (!mat || !mat.isMeshStandardMaterial) return false;
    if (mat.transparent || mat.opacity < 0.999 || mat.map || mat.alphaMap) return false;
    if (mat.emissive && mat.emissiveIntensity > 0.01 && (mat.emissive.r + mat.emissive.g + mat.emissive.b) > 0.02) {
      return false;
    }
    return true;
  }

  function walk(node) {
    for (const child of node.children) {
      if (stopNames.has(child.name)) continue;
      if (
        child.isMesh &&
        !child.isSkinnedMesh &&
        child.children.length === 0 &&
        child.visible &&
        child.material &&
        !Array.isArray(child.material) &&
        !excludeNames.has(child.name)
      ) {
        if (canUseVertexColorBucket(child.material)) {
          vtxMeshes.push(child);
        } else {
          let list = exactBuckets.get(child.material);
          if (!list) {
            list = [];
            exactBuckets.set(child.material, list);
          }
          list.push(child);
        }
      } else if (child.children && child.children.length > 0) {
        walk(child);
      }
    }
  }
  walk(container);

  const relMat = new THREE.Matrix4();

  // 1. Merge opaque untextured PBR meshes using linear vertex colors into 1 draw call
  if (vtxMeshes.length >= 2) {
    const geos = [];
    let anyCast = false;
    let anyReceive = false;
    let valid = true;

    for (const m of vtxMeshes) {
      if (!m.geometry || !m.geometry.attributes || !m.geometry.attributes.position) {
        valid = false;
        break;
      }
      let g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      relMat.multiplyMatrices(invContainer, m.matrixWorld);
      g.applyMatrix4(relMat);
      if (!g.attributes.normal) g.computeVertexNormals();

      const count = g.attributes.position.count;
      const colArr = new Float32Array(count * 3);
      const c = m.material.color;
      for (let i = 0; i < count; i++) {
        colArr[i * 3] = c.r;
        colArr[i * 3 + 1] = c.g;
        colArr[i * 3 + 2] = c.b;
      }
      for (const attrName of Object.keys(g.attributes)) {
        if (attrName !== 'position' && attrName !== 'normal') g.deleteAttribute(attrName);
      }
      g.setAttribute('color', new THREE.BufferAttribute(colArr, 3));
      if (m.castShadow) anyCast = true;
      if (m.receiveShadow) anyReceive = true;
      geos.push(g);
    }

    if (!valid || geos.length < 2) {
      for (const g of geos) g.dispose();
    } else {
      const mergedGeo = mergeGeometries(geos, false);
      for (const g of geos) g.dispose();
      if (mergedGeo) {
        for (const m of vtxMeshes) {
          if (m.parent) m.parent.remove(m);
        }
        const mergedMesh = new THREE.Mesh(mergedGeo, _SHARED_VERTEX_MAT);
        mergedMesh.castShadow = anyCast;
        mergedMesh.receiveShadow = anyReceive;
        container.add(mergedMesh);
      }
    }
  }

  // 2. Merge remaining special materials (emissive warpaint, translucent netting/ghosts, MeshBasic) by exact material
  for (const [mat, meshes] of exactBuckets.entries()) {
    if (meshes.length < 2) continue;
    const geos = [];
    let anyCast = false;
    let anyReceive = false;
    let allHaveUv = Boolean(mat.map);
    let valid = true;

    for (const m of meshes) {
      if (!m.geometry || !m.geometry.attributes || !m.geometry.attributes.position) {
        valid = false;
        break;
      }
      let g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      relMat.multiplyMatrices(invContainer, m.matrixWorld);
      g.applyMatrix4(relMat);
      if (!g.attributes.normal) g.computeVertexNormals();
      if (allHaveUv && !g.attributes.uv) allHaveUv = false;
      if (m.castShadow) anyCast = true;
      if (m.receiveShadow) anyReceive = true;
      geos.push(g);
    }

    if (!valid || geos.length < 2) {
      for (const g of geos) g.dispose();
      continue;
    }

    const keepUv = Boolean(mat.map && allHaveUv);
    for (const g of geos) {
      for (const attrName of Object.keys(g.attributes)) {
        if (attrName === 'position' || attrName === 'normal' || (keepUv && attrName === 'uv')) continue;
        g.deleteAttribute(attrName);
      }
    }

    const mergedGeo = mergeGeometries(geos, false);
    for (const g of geos) g.dispose();
    if (!mergedGeo) continue;

    for (const m of meshes) {
      if (m.parent) m.parent.remove(m);
    }
    const mergedMesh = new THREE.Mesh(mergedGeo, mat);
    mergedMesh.castShadow = anyCast;
    mergedMesh.receiveShadow = anyReceive;
    container.add(mergedMesh);
  }
}

import { EXPANSION_FRANCHISE_TEAMS, EXPANSION_PLAYER_LOOKS } from './divisions_rosters.js';

export function normalizeCharKey(raw) {
  return String(raw || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
}

// Default coaches for all 17 official MEHL franchises + 8 Fellowship/Color teams + 48 Expansion franchises
export const DEFAULT_TEAM_COACHES = {
  minastirith: 'Will Whitfoot',
  breeland: 'Gaffer Gamgee',
  moria: 'Alatar',
  rohan: 'Gwaihir',
  rivendell: 'Cirdan',
  mirkwood: 'Radagast',
  erebor: 'Galadriel',
  dale: 'Gandalf',
  micheldelving: 'Beorn',
  laketown: 'Pallando',
  lothlorien: 'Saruman',
  hobbiton: 'King of the Dead',
  thorinshall: 'Sauron',
  lindon: 'Witch King of Angmar',
  buckland: 'Mr. Grubb',
  ironhills: 'Treebeard',
  osgiliath: 'Khamul the Easterling',
  // Fellowship / Color sandbox teams
  blue: 'Gandalf',
  red: 'Galadriel',
  green: 'Gwaihir',
  yellow: 'Cirdan',
  cyan: 'Beorn',
  purple: 'Sauron',
  black: 'Treebeard',
  white: 'Saruman'
};
for (const [tid, ft] of Object.entries(EXPANSION_FRANCHISE_TEAMS)) {
  if (ft && ft.coach) DEFAULT_TEAM_COACHES[tid] = ft.coach;
}

// Tailored physical builds for all remaining MEHL players (merged into KNOWN_PLAYER_BUILDS)
export const CUSTOM_PLAYER_BUILDS = {
  // Kings, Lords & Rangers of Gondor / Arnor / Laketown
  elendil:       { heightFt: 6.60, widthScale: 1.06, reachScale: 1.06, mass: 1.16, radius: 3.50 },
  isildur:       { heightFt: 6.30, widthScale: 1.02, reachScale: 1.03, mass: 1.08, radius: 3.40 },
  anarion:       { heightFt: 6.25, widthScale: 1.01, reachScale: 1.02, mass: 1.06, radius: 3.38 },
  imrahil:       { heightFt: 6.28, widthScale: 1.00, reachScale: 1.02, mass: 1.04, radius: 3.38 },
  denethor:      { heightFt: 6.08, widthScale: 0.91, reachScale: 0.99, mass: 0.94, radius: 3.25 },
  beregrond:     { heightFt: 6.10, widthScale: 1.02, reachScale: 1.01, mass: 1.04, radius: 3.55 },
  irolas:        { heightFt: 6.00, widthScale: 0.99, reachScale: 1.00, mass: 1.00, radius: 3.35 },
  madril:        { heightFt: 6.02, widthScale: 0.93, reachScale: 1.00, mass: 0.95, radius: 3.28 },
  mablung:       { heightFt: 6.00, widthScale: 0.94, reachScale: 1.00, mass: 0.96, radius: 3.28 },
  bard:          { heightFt: 6.12, widthScale: 0.94, reachScale: 1.02, mass: 0.97, radius: 3.30 },

  // Rohan, Bree, Laketown & Mordor Men
  theoden:       { heightFt: 5.95, widthScale: 1.00, reachScale: 0.99, mass: 1.00, radius: 3.35 },
  theodred:      { heightFt: 6.10, widthScale: 1.04, reachScale: 1.01, mass: 1.06, radius: 3.55 },
  hama:          { heightFt: 6.00, widthScale: 1.00, reachScale: 1.00, mass: 1.00, radius: 3.55 },
  gamling:       { heightFt: 6.00, widthScale: 1.02, reachScale: 1.00, mass: 1.02, radius: 3.55 },
  grimbold:      { heightFt: 6.08, widthScale: 1.06, reachScale: 1.01, mass: 1.08, radius: 3.40 },
  wormtongue:    { heightFt: 5.75, widthScale: 0.80, reachScale: 0.94, mass: 0.80, radius: 3.00 },
  alfrid:        { heightFt: 5.80, widthScale: 0.84, reachScale: 0.95, mass: 0.84, radius: 3.05 },
  billferney:    { heightFt: 5.92, widthScale: 0.89, reachScale: 0.98, mass: 0.92, radius: 3.20 },
  billferny:     { heightFt: 5.92, widthScale: 0.89, reachScale: 0.98, mass: 0.92, radius: 3.20 },
  mouthofsauron: { heightFt: 6.42, widthScale: 0.96, reachScale: 1.05, mass: 1.06, radius: 3.55 },

  // Elves
  elrond:        { heightFt: 6.25, widthScale: 0.86, reachScale: 1.02, mass: 0.92, radius: 3.18 },
  thranduil:     { heightFt: 6.32, widthScale: 0.85, reachScale: 1.03, mass: 0.91, radius: 3.18 },
  tauriel:       { heightFt: 5.95, widthScale: 0.77, reachScale: 0.96, mass: 0.81, radius: 3.02 },
  celeborn:      { heightFt: 6.25, widthScale: 0.85, reachScale: 1.02, mass: 0.90, radius: 3.55 },
  celebrimbor:   { heightFt: 6.18, widthScale: 0.93, reachScale: 1.01, mass: 0.98, radius: 3.26 },
  rumil:         { heightFt: 6.10, widthScale: 0.88, reachScale: 1.00, mass: 0.92, radius: 3.18 },
  lindir:        { heightFt: 6.02, widthScale: 0.80, reachScale: 0.98, mass: 0.85, radius: 3.08 },

  // Dwarves
  thorin:             { heightFt: 5.18, widthScale: 1.24, reachScale: 0.92, mass: 1.25, radius: 3.50 },
  thorinoakenshield:  { heightFt: 5.18, widthScale: 1.24, reachScale: 0.92, mass: 1.25, radius: 3.50 },
  dainii:             { heightFt: 5.08, widthScale: 1.36, reachScale: 0.91, mass: 1.36, radius: 3.58 },
  dainironfoot:       { heightFt: 5.08, widthScale: 1.36, reachScale: 0.91, mass: 1.36, radius: 3.58 },
  dwalin:             { heightFt: 5.15, widthScale: 1.38, reachScale: 0.93, mass: 1.38, radius: 3.58 },
  kili:               { heightFt: 5.12, widthScale: 1.12, reachScale: 0.91, mass: 1.14, radius: 3.38 },
  fili:               { heightFt: 5.00, widthScale: 1.20, reachScale: 0.90, mass: 1.20, radius: 3.55 },
  bofur:              { heightFt: 5.00, widthScale: 1.22, reachScale: 0.90, mass: 1.22, radius: 3.45 },
  bifur:              { heightFt: 5.00, widthScale: 1.26, reachScale: 0.90, mass: 1.26, radius: 3.55 },
  bombur:             { heightFt: 5.00, widthScale: 1.48, reachScale: 0.90, mass: 1.52, radius: 3.65 },
  gloin:              { heightFt: 5.00, widthScale: 1.32, reachScale: 0.90, mass: 1.32, radius: 3.55 },
  oin:                { heightFt: 4.98, widthScale: 1.24, reachScale: 0.89, mass: 1.24, radius: 3.45 },
  ori:                { heightFt: 4.92, widthScale: 1.14, reachScale: 0.88, mass: 1.14, radius: 3.38 },
  dori:               { heightFt: 5.00, widthScale: 1.24, reachScale: 0.90, mass: 1.24, radius: 3.55 },
  nori:               { heightFt: 5.00, widthScale: 1.20, reachScale: 0.90, mass: 1.20, radius: 3.55 },
  duriniv:            { heightFt: 5.08, widthScale: 1.34, reachScale: 0.91, mass: 1.34, radius: 3.55 },

  // Hobbits
  bilbo:        { heightFt: 4.02, widthScale: 0.82, reachScale: 0.77, mass: 0.76, radius: 2.78 },
  rosie:        { heightFt: 3.92, widthScale: 0.76, reachScale: 0.75, mass: 0.70, radius: 2.72 },
  rosiecotton:  { heightFt: 3.92, widthScale: 0.76, reachScale: 0.75, mass: 0.70, radius: 2.72 },
  smeagol:      { heightFt: 3.88, widthScale: 0.68, reachScale: 0.79, mass: 0.66, radius: 2.70 },
  deagol:       { heightFt: 3.98, widthScale: 0.78, reachScale: 0.76, mass: 0.72, radius: 2.75 },

  // Orcs & Uruk-hai
  bolg:         { heightFt: 6.62, widthScale: 1.24, reachScale: 1.07, mass: 1.34, radius: 3.60 },
  lurtz:        { heightFt: 6.85, widthScale: 1.34, reachScale: 1.12, mass: 1.42, radius: 3.70 },
  ugluk:        { heightFt: 6.12, widthScale: 1.16, reachScale: 1.02, mass: 1.22, radius: 3.48 },
  gothmog:      { heightFt: 5.92, widthScale: 1.20, reachScale: 0.99, mass: 1.22, radius: 3.60 },
  gorbag:       { heightFt: 5.88, widthScale: 1.04, reachScale: 1.00, mass: 1.08, radius: 3.38 },
  shagrat:      { heightFt: 6.12, widthScale: 1.18, reachScale: 1.03, mass: 1.24, radius: 3.60 },
  grishnakh:    { heightFt: 5.62, widthScale: 0.98, reachScale: 1.09, mass: 1.02, radius: 3.32 },
  torchorc:     { heightFt: 6.18, widthScale: 1.16, reachScale: 1.03, mass: 1.24, radius: 3.50 },
  snaga:        { heightFt: 5.68, widthScale: 0.95, reachScale: 0.98, mass: 0.96, radius: 3.28 },

  // The RingDudes (Fan Kinship Invaders)
  jory:           { heightFt: 4.06, widthScale: 1.22, reachScale: 0.78, mass: 0.90, radius: 2.86 },
  slymathee:      { heightFt: 5.56, widthScale: 0.80, reachScale: 0.94, mass: 0.78, radius: 2.94 },
  odo:            { heightFt: 5.48, widthScale: 0.86, reachScale: 0.92, mass: 0.82, radius: 2.96 },
  sal:            { heightFt: 5.95, widthScale: 1.14, reachScale: 0.98, mass: 0.96, radius: 3.16 },
  bigmouthshadow: { heightFt: 6.22, widthScale: 0.84, reachScale: 1.01, mass: 0.82, radius: 3.04 },
  crazytal:       { heightFt: 4.95, widthScale: 1.28, reachScale: 0.89, mass: 0.98, radius: 3.16 },
  pwnage:         { heightFt: 6.28, widthScale: 1.20, reachScale: 1.03, mass: 1.12, radius: 3.24 }
};

// Shared material cache (prevents duplicate GPU shaders across frames/re-mounts)
const _matPool = new Map();
function getMat(hex, roughness = 0.5, metalness = 0.05, opts = null) {
  const key = `${hex}|${roughness}|${metalness}|${opts ? JSON.stringify(opts) : ''}`;
  if (_matPool.has(key)) return _matPool.get(key);
  const params = { color: hex, roughness, metalness, ...(opts || {}) };
  const mat = opts && opts.emissiveOnly
    ? new THREE.MeshBasicMaterial({ color: hex, transparent: Boolean(opts.transparent), opacity: opts.opacity ?? 1.0 })
    : new THREE.MeshStandardMaterial(params);
  _matPool.set(key, mat);
  return mat;
}

const _unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);
const _unitSphereGeo = new THREE.SphereGeometry(1, 12, 9);

function addBox(parent, sx, sy, sz, x, y, z, mat, rx = 0, ry = 0, rz = 0, cast = false) {
  const m = new THREE.Mesh(_unitBoxGeo, mat);
  m.scale.set(sx, sy, sz);
  m.position.set(x, y, z);
  if (rx || ry || rz) m.rotation.set(rx, ry, rz);
  m.castShadow = cast;
  parent.add(m);
  return m;
}

function addSphere(parent, r, x, y, z, mat, scaleX = 1, scaleY = 1, scaleZ = 1, cast = false) {
  const m = new THREE.Mesh(_unitSphereGeo, mat);
  m.scale.set(r * scaleX, r * scaleY, r * scaleZ);
  m.position.set(x, y, z);
  m.castShadow = cast;
  parent.add(m);
  return m;
}

function addCone(parent, rBottom, rTop, h, x, y, z, mat, rx = 0, ry = 0, rz = 0, seg = 10) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBottom, h, seg), mat);
  m.position.set(x, y, z);
  if (rx || ry || rz) m.rotation.set(rx, ry, rz);
  m.castShadow = false;
  parent.add(m);
  return m;
}

// ============================================================================
// Reusable Lore Sub-Builders for Skaters & Goalies
// ============================================================================
function addFace(headPiv, skinMat, eyeHex = 0x111827, browMat = null, opts = {}) {
  addBox(headPiv, 0.22, 0.22, 0.17, 0.78, 0.54, 0, skinMat, 0, 0, 0.14, false);
  const eyeMat = getMat(eyeHex, 0.25, 0.05);
  const eyeR = opts.bigEyes ? 0.14 : 0.085;
  for (const s of [-1, 1]) {
    addSphere(headPiv, eyeR, 0.73, 0.64, s * 0.25, eyeMat, 1, 1, 1, false);
    if (opts.bigEyes) {
      addSphere(headPiv, 0.055, 0.84, 0.64, s * 0.25, getMat(0x050810, 0.2, 0), 1, 1, 1, false);
    }
    if (browMat && !opts.noBrows) {
      addBox(headPiv, 0.12, 0.07, 0.24, 0.75, 0.76, s * 0.26, browMat, s * 0.08, 0, 0, false);
    }
  }
  if (opts.unibrow && browMat) {
    addBox(headPiv, 0.14, 0.09, 0.68, 0.76, 0.76, 0, browMat, 0, 0, 0, false);
  }
}

function addPointedEars(headPiv, skinMat, scale = 1.0) {
  for (const s of [-1, 1]) {
    addBox(headPiv, 0.34 * scale, 0.24 * scale, 0.15, 0.02, 0.58, s * 0.80, skinMat, s * -0.28, s * 0.26, 0.32, false);
  }
}

function addOrcTusksAndEars(headPiv, skinMat) {
  const tuskMat = getMat(0xf1ead8, 0.35, 0.05);
  for (const s of [-1, 1]) {
    addBox(headPiv, 0.38, 0.28, 0.16, -0.02, 0.60, s * 0.84, skinMat, s * -0.34, s * 0.24, 0.28, false);
    addCone(headPiv, 0.06, 0.015, 0.25, 0.80, 0.28, s * 0.25, tuskMat, s * 0.1, 0, -0.25, 8);
  }
}

function addLongFlowingHair(headPiv, hairMat, len = 1.9, shoulderLocks = true) {
  addSphere(headPiv, 0.84, -0.08, 0.79, 0, hairMat, 1.06, 0.93, 1.03);
  for (const s of [-1, 1]) {
    addBox(headPiv, 0.52, 0.62, 0.24, 0.22, 0.56, s * 0.65, hairMat, s * -0.1, s * 0.12, -0.14);
    if (shoulderLocks) {
      addBox(headPiv, 0.30, 1.15, 0.25, 0.16, -0.18, s * 0.66, hairMat, 0, 0, -0.12);
    }
  }
  addBox(headPiv, 0.52, len, 1.48, -0.64, 0.35 - len * 0.36, 0, hairMat, 0, 0, 0.20);
}

function addCollarHair(headPiv, hairMat) {
  addSphere(headPiv, 0.84, -0.06, 0.78, 0, hairMat, 1.04, 0.92, 1.03);
  for (const s of [-1, 1]) {
    addBox(headPiv, 0.52, 0.60, 0.26, 0.26, 0.56, s * 0.63, hairMat, 0, s * 0.14, -0.16);
    addBox(headPiv, 0.60, 0.94, 0.30, -0.08, 0.22, s * 0.72, hairMat);
  }
  addBox(headPiv, 0.52, 1.06, 1.44, -0.54, 0.20, 0, hairMat, 0, 0, 0.16);
}

function addTrimmedBeard(headPiv, beardMat) {
  addBox(headPiv, 0.23, 0.14, 0.58, 0.76, 0.36, 0, beardMat, 0, 0, 0, false);
  addBox(headPiv, 0.64, 0.38, 1.04, 0.45, 0.08, 0, beardMat);
  addBox(headPiv, 0.32, 0.34, 0.48, 0.71, 0.02, 0, beardMat);
}

function addDwarfLongBeard(headPiv, beardMat, claspMat = null, forked = true, extraWide = false) {
  const wMul = extraWide ? 1.22 : 1.0;
  addBox(headPiv, 0.36, 0.25, 1.02 * wMul, 0.82, 0.34, 0, beardMat);
  addBox(headPiv, 0.62, 0.74, 1.24 * wMul, 0.64, -0.06, 0, beardMat);
  addBox(headPiv, 0.54, 0.84, 1.06 * wMul, 0.75, -0.64, 0, beardMat, 0, 0, -0.12);
  if (forked) {
    for (const s of [-1, 1]) {
      addBox(headPiv, 0.36, 0.78, 0.34, 0.82, -1.18, s * 0.34 * wMul, beardMat, s * 0.08, 0, -0.14);
      if (claspMat) {
        addBox(headPiv, 0.40, 0.13, 0.38, 0.82, -0.96, s * 0.34 * wMul, claspMat, s * 0.08, 0, -0.14, false);
      }
    }
  } else {
    addBox(headPiv, 0.42, 0.82, 0.54 * wMul, 0.84, -1.20, 0, beardMat, 0, 0, -0.14);
    if (claspMat) addBox(headPiv, 0.46, 0.14, 0.58 * wMul, 0.84, -0.98, 0, claspMat, 0, 0, -0.14, false);
  }
}

function addHobbitCurls(headPiv, hairMat, skinMat) {
  addSphere(headPiv, 0.85, -0.05, 0.78, 0, hairMat, 1.05, 0.94, 1.05);
  const spots = [
    [0.46, 1.02, 0, 0.30], [0.40, 0.96, 0.35, 0.28], [0.40, 0.96, -0.35, 0.28],
    [0.14, 0.78, 0.66, 0.30], [0.14, 0.78, -0.66, 0.30],
    [-0.22, 0.56, 0.68, 0.31], [-0.22, 0.56, -0.68, 0.31],
    [-0.58, 0.38, 0, 0.35]
  ];
  for (const [cx, cy, cz, cr] of spots) {
    addSphere(headPiv, cr, cx, cy, cz, hairMat, 1, 1, 1, false);
  }
  addPointedEars(headPiv, skinMat, 0.78);
}

function addWingedGondorHelm(headPiv, helmMat, wingMat, trimMat, tall = false, wingSize = 1.0) {
  const hMul = tall ? 1.26 : 1.0;
  // Conical Gondor/Numenor steel crown
  addCone(headPiv, 0.89, 0.18, 1.38 * hMul, -0.02, 1.18 * hMul, 0, helmMat);
  addBox(headPiv, 0.94, 0.22, 1.64, 0.34, 0.86, 0, trimMat);
  addBox(headPiv, 0.18, 0.44, 0.18, 0.86, 0.66, 0, trimMat, 0, 0, 0, false);
  addBox(headPiv, 0.48, 0.54, 1.58, -0.56, 0.48, 0, helmMat, 0, 0, 0.26);
  for (const s of [-1, 1]) {
    addBox(headPiv, 0.66, 0.68, 0.22, 0.42, 0.46, s * 0.75, helmMat, 0, s * -0.14, 0);
    // Iconic swept white/silver seabird wings!
    if (wingSize > 0) {
      const wg = new THREE.Group();
      wg.position.set(0.08, 1.06, s * 0.86);
      wg.rotation.set(s * -0.26, s * -0.22, 0.24);
      addBox(wg, 0.95 * wingSize, 0.72 * wingSize, 0.12, -0.22 * wingSize, 0.22 * wingSize, 0, wingMat);
      addBox(wg, 0.78 * wingSize, 0.52 * wingSize, 0.10, -0.52 * wingSize, 0.56 * wingSize, 0, wingMat, 0, 0, 0.22);
      addBox(wg, 0.54 * wingSize, 0.34 * wingSize, 0.09, -0.78 * wingSize, 0.84 * wingSize, 0, wingMat, 0, 0, 0.36);
      headPiv.add(wg);
    }
  }
}

function addCirclet(headPiv, mat, y = 0.92) {
  const torus = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.065, 8, 24), mat);
  torus.rotation.x = Math.PI / 2;
  torus.rotation.y = 0.08;
  torus.position.set(-0.02, y, 0);
  headPiv.add(torus);
  return torus;
}

function addRangerHood(headPiv, hoodMat) {
  addSphere(headPiv, 0.94, -0.06, 0.76, 0, hoodMat, 1.14, 1.06, 1.08);
  addCone(headPiv, 0.52, 0.08, 0.86, -0.72, 0.86, 0, hoodMat, 0, 0, 0.92, 12);
  addBox(headPiv, 0.52, 0.22, 1.56, 0.48, 1.08, 0, hoodMat, 0, 0, -0.22);
  for (const s of [-1, 1]) {
    addBox(headPiv, 0.76, 0.95, 0.26, 0.18, 0.38, s * 0.78, hoodMat);
  }
  // Hood mantle around neck/shoulders
  addCone(headPiv, 1.38, 0.92, 0.62, -0.08, -0.06, 0, hoodMat, 0, 0, 0, 16);
}

// ============================================================================
// Apply Procedural Customization to Any Skater or Goalie Actor
// ============================================================================
export function applyProceduralPlayerCustomization(modelRoot, player) {
  // Leave the 15 dedicated Blender .glb character models untouched
  if (player.model) return;

  const key = normalizeCharKey(player.player_id || player.name);
  const headPiv = modelRoot.getObjectByName('HeadPivot');
  if (!headPiv) return;

  // Prevent double-application on cloned instances
  if (headPiv.getObjectByName('CustomCharGroup')) return;
  const cg = new THREE.Group();
  cg.name = 'CustomCharGroup';
  headPiv.add(cg);

  const torso = modelRoot.getObjectByName('TorsoJersey') || modelRoot.getObjectByName('GoalieTorso');
  let tg = null;
  if (torso) {
    tg = new THREE.Group();
    tg.name = 'CustomTorsoProps';
    torso.add(tg);
  }

  // Common material palette
  const skinFair   = getMat(0xf2c6a6, 0.52, 0.0);
  const skinElf    = getMat(0xf6cfb6, 0.46, 0.0);
  const skinRuddy  = getMat(0xe8b08e, 0.55, 0.0);
  const skinPale   = getMat(0xdbe0dc, 0.50, 0.0);
  const skinUruk   = getMat(0x52261b, 0.56, 0.04);
  const skinMorgul = getMat(0x6b7868, 0.58, 0.02);
  const skinOrcTan = getMat(0x9a8866, 0.58, 0.02);
  const skinBolg   = getMat(0xbec4be, 0.52, 0.04);

  const silver     = getMat(0xdbe4ef, 0.24, 0.72);
  const darkSteel  = getMat(0x2a3038, 0.30, 0.68);
  const ironBlack  = getMat(0x17191e, 0.34, 0.65);
  const gold       = getMat(0xd8a328, 0.26, 0.72);
  const bronze     = getMat(0x9c641c, 0.30, 0.64);
  const whiteWing  = getMat(0xf8fafc, 0.35, 0.12);

  const hairBlack  = getMat(0x14161d, 0.44, 0.04);
  const hairDarkBr = getMat(0x2b170b, 0.50, 0.03);
  const hairMedBr  = getMat(0x593315, 0.50, 0.03);
  const hairAuburn = getMat(0x7c2810, 0.48, 0.04);
  const hairGinger = getMat(0xb84314, 0.48, 0.04);
  const hairGold   = getMat(0xe6be42, 0.40, 0.05);
  const hairPlat   = getMat(0xf0e8c8, 0.36, 0.06);
  const hairSilver = getMat(0xd5dbe3, 0.38, 0.08);
  const hairGrey   = getMat(0x88919b, 0.52, 0.03);

  // Helper to hide generic skater helmet & set skin material on Head sphere
  const setSkaterBareHead = (skinMat) => {
    const helm = headPiv.getObjectByName('Helmet');
    const visor = headPiv.getObjectByName('HelmetVisor');
    if (helm) helm.visible = false;
    if (visor) visor.visible = false;
    const headMesh = headPiv.getObjectByName('Head');
    if (headMesh && skinMat) headMesh.material = skinMat;
  };

  // ==========================================================================
  // THE RINGDUDES — 30-OVR FAN KINSHIP INVADERS (Team Scarf + Headband + Lore Looks!)
  // ==========================================================================
  if (player.isRingDude) {
    const rdKey = normalizeCharKey(player.ringDudeKey || player.player_id || player.name);
    const colorKey = player.teamId || player.team || 'blue';
    const pal = TEAM_PALETTES[colorKey] || TEAM_PALETTES.blue;
    const priHex = typeof pal.skater === 'number' ? pal.skater : 0x2563eb;
    const secHex = typeof pal.secondary === 'number' ? pal.secondary : 0xfacc15;
    const priMat = getMat(priHex, 0.50, 0.08);
    const secMat = getMat(secHex, 0.52, 0.08);

    // Every RingDude wears a thick knitted Team-Colored Fan Scarf (striped in cheered team's primary & secondary colors!)
    if (tg) {
      const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.94, 0.24, 10, 20), priMat);
      scarfRing.rotation.x = Math.PI / 2;
      scarfRing.position.set(0.06, 1.12, 0);
      tg.add(scarfRing);
      // Striped scarf tails hanging down chest & back showing team allegiance clearly!
      addBox(tg, 0.22, 1.25, 0.44, 0.92, 0.44, 0.34, priMat, 0, 0, -0.16);
      addBox(tg, 0.24, 0.22, 0.46, 0.96, 0.62, 0.34, secMat, 0, 0, -0.16);
      addBox(tg, 0.24, 0.22, 0.46, 1.02, 0.14, 0.34, secMat, 0, 0, -0.16);
      addBox(tg, 0.20, 1.15, 0.42, -0.88, 0.48, -0.28, secMat, 0, 0, 0.20);
      addBox(tg, 0.22, 0.24, 0.44, -0.92, 0.30, -0.28, priMat, 0, 0, 0.20);
    }

    // Team-colored fan headband around forehead + trailing knot
    const addTeamFanHeadband = (y = 0.86) => {
      addCone(cg, 0.88, 0.88, 0.20, -0.01, y, 0, priMat, 0, 0, 0, 16);
      addBox(cg, 0.14, 0.16, 0.44, 0.82, y + 0.01, 0, secMat);
      addBox(cg, 0.45, 0.12, 0.16, -0.94, y - 0.14, 0.16, priMat, 0.18, 0, 0.42);
      addBox(cg, 0.42, 0.11, 0.15, -0.92, y - 0.18, -0.16, secMat, -0.18, 0, 0.48);
    };

    if (rdKey === 'jory') {
      // Jory: short semi-fat Hobbit Minstrel kinship leader, short blonde hair, takes himself way too seriously!
      setSkaterBareHead(skinRuddy);
      addFace(cg, skinRuddy, 0x1e3a8a, hairGold);
      addPointedEars(cg, skinRuddy, 0.80);
      // Short neat parted blonde hair (not long curls — cropped short blonde hobbit hair!)
      addSphere(cg, 0.85, -0.05, 0.80, 0, hairGold, 1.04, 0.86, 1.03);
      addBox(cg, 0.48, 0.22, 1.18, 0.46, 1.02, 0, hairGold, 0, 0, -0.12);
      for (const s of [-1, 1]) {
        addBox(cg, 0.44, 0.42, 0.20, 0.18, 0.62, s * 0.72, hairGold);
        // Upturned pompous "I am the Kinship Leader" eyebrows!
        addBox(cg, 0.14, 0.08, 0.28, 0.78, 0.82, s * 0.26, hairMedBr, s * -0.22, 0, 0);
      }
      addTeamFanHeadband(0.90);
      addCirclet(cg, gold, 0.96); // pompous little gold kinship-leader crownlet!
      if (tg) {
        // Semi-fat Hobbit belly under his team jersey!
        addSphere(tg, 0.98, 0.36, -0.22, 0, priMat, 1.08, 0.92, 1.14);
      }
      return;
    }

    if (rdKey === 'slymathee') {
      // Sly Mathee: female Burglar, attacks from behind, medium-length black hair!
      setSkaterBareHead(skinFair);
      addFace(cg, skinFair, 0x0f766e, hairBlack);
      addCollarHair(cg, hairBlack); // medium-length black hair reaching collar/shoulders!
      // Sly burglar domino mask band + team headband!
      addBox(cg, 0.20, 0.22, 1.24, 0.70, 0.64, 0, ironBlack);
      addTeamFanHeadband(0.90);
      return;
    }

    if (rdKey === 'odo') {
      // Odo: spy Burglar & "trustworthy fella", medium-length black hair!
      setSkaterBareHead(skinFair);
      addFace(cg, skinFair, 0x1e293b, hairBlack);
      addCollarHair(cg, hairBlack); // medium-length black hair!
      // Friendly "trustworthy fella" smile + spy popped cloak collar + team headband
      addBox(cg, 0.14, 0.08, 0.36, 0.78, 0.34, 0, getMat(0xf8fafc, 0.3, 0));
      addTeamFanHeadband(0.88);
      if (tg) {
        addCone(tg, 1.16, 1.30, 0.52, -0.08, 1.22, 0, ironBlack, 0, 0, 0, 14);
      }
      return;
    }

    if (rdKey === 'sal') {
      // Sal: hateful Guardian with bad things to say (whom Big Ben gets frustrated with!)
      setSkaterBareHead(skinRuddy);
      addFace(cg, skinRuddy, 0x7f1d1d, hairDarkBr, { unibrow: true });
      // Short dark buzz-cut + furious scowling mouth + armored Guardian pauldrons in team colors
      addSphere(cg, 0.84, -0.05, 0.80, 0, hairDarkBr, 1.03, 0.84, 1.02);
      addBox(cg, 0.18, 0.16, 0.38, 0.78, 0.30, 0, getMat(0x450a0a, 0.6, 0));
      addTeamFanHeadband(0.88);
      if (tg) {
        for (const s of [-1, 1]) {
          addSphere(tg, 0.62, 0.08, 0.96, s * 1.32, darkSteel, 1.05, 0.78, 1.05);
          addBox(tg, 0.72, 0.16, 0.68, 0.08, 1.18, s * 1.32, secMat);
        }
      }
      return;
    }

    if (rdKey === 'bigmouthshadow') {
      // Big Mouth Shadow: Elf always yelling and saying what doesn't need to be said!
      setSkaterBareHead(skinElf);
      addFace(cg, skinElf, 0x2563eb, hairSilver);
      addPointedEars(cg, skinElf, 1.08);
      addLongFlowingHair(cg, hairSilver, 1.65, true);
      // Giant wide-open YELLING mouth!
      addBox(cg, 0.22, 0.28, 0.36, 0.78, 0.30, 0, getMat(0x3b0712, 0.65, 0));
      addBox(cg, 0.23, 0.06, 0.30, 0.80, 0.41, 0, getMat(0xf8fafc, 0.3, 0));
      addTeamFanHeadband(0.90);
      return;
    }

    if (rdKey === 'crazytal') {
      // Crazy Tal: Dwarf with a BIG RED BEARD, wild eyes, jumping into fights he can't finish!
      setSkaterBareHead(skinRuddy);
      addFace(cg, skinRuddy, 0x111827, hairGinger, { bigEyes: true });
      addSphere(cg, 0.86, -0.06, 0.78, 0, hairGinger, 1.06, 0.92, 1.06);
      // Huge extra-wide fiery red dwarf beard!
      addDwarfLongBeard(cg, hairGinger, gold, true, true);
      addTeamFanHeadband(0.90);
      return;
    }

    // Pwnage: Elf who is VERY sturdy & strong and known for his boots that don't stop!
    setSkaterBareHead(skinElf);
    addFace(cg, skinElf, 0x1d4ed8, hairPlat);
    addPointedEars(cg, skinElf, 1.05);
    addCollarHair(cg, hairPlat);
    addTeamFanHeadband(0.90);
    if (tg) {
      // Broad sturdy Elf chestplate & shoulder bolsters in team colors!
      addBox(tg, 1.56, 1.38, 2.28, 0.14, 0.42, 0, priMat);
      addBox(tg, 1.60, 0.26, 2.34, 0.15, 0.62, 0, gold);
    }
    return;
  }

  // ==========================================================================
  // EMERGENCY 30-OVR HOMETOWN VILLAGER SUBSTITUTE CUSTOMIZATION
  // ==========================================================================
  if (player.isEmergencyVillager && !player.isGoalie) {
    const vRace = String(player.race || 'man').toLowerCase();
    const hatStyle = player.villagerHatStyle || 'straw';
    const vSkin =
      vRace === 'orc' ? skinOrcTan :
      vRace === 'elf' ? skinElf :
      vRace === 'hobbit' ? skinRuddy :
      skinFair;
    setSkaterBareHead(vSkin);
    addFace(cg, vSkin, vRace === 'orc' ? 0xeab308 : 0x334155, hairMedBr);
    if (vRace === 'elf') addPointedEars(cg, vSkin);
    if (vRace === 'orc') addOrcTusksAndEars(cg, vSkin);
    if (vRace === 'dwarf') addTrimmedBeard(cg, hairGinger);

    // Rosy bewildered villager cheeks
    if (vRace !== 'orc') {
      const cheekMat = getMat(0xe59888, 0.65, 0);
      for (const s of [-1, 1]) {
        addSphere(cg, 0.14, 0.72, 0.42, s * 0.36, cheekMat, 0.5, 0.7, 0.9, false);
      }
    }

    if (hatStyle === 'straw') {
      const strawMat = getMat(0xd4a84f, 0.80, 0.02);
      const bandMat = getMat(0x78350f, 0.72, 0);
      // Wide-brim farmer straw hat + crown + twine band
      addCone(cg, 1.56, 1.48, 0.14, -0.04, 1.02, 0, strawMat, 0, 0, 0.06, 14);
      addCone(cg, 0.88, 0.74, 0.66, -0.05, 1.36, 0, strawMat, 0, 0, 0.06, 12);
      addCone(cg, 0.90, 0.88, 0.14, -0.04, 1.12, 0, bandMat, 0, 0, 0.06, 12);
    } else if (hatStyle === 'baker') {
      const linenMat = getMat(0xf1f5f9, 0.82, 0);
      addCone(cg, 0.92, 0.96, 0.34, -0.02, 1.08, 0, linenMat, 0, 0, 0.04, 12);
      addSphere(cg, 0.96, -0.06, 1.48, 0, linenMat, 1.05, 0.72, 1.05);
    } else if (hatStyle === 'miner') {
      const leatherCap = getMat(0x5c3a21, 0.78, 0.04);
      addSphere(cg, 0.94, -0.02, 0.92, 0, leatherCap, 1.04, 0.76, 1.02);
      addBox(cg, 0.42, 0.10, 0.88, 0.72, 0.96, 0, leatherCap);
      // Tiny brass candle-lamp on miner's cap brow!
      addCone(cg, 0.18, 0.20, 0.28, 0.76, 1.24, 0, bronze, 0, 0, 0, 10);
      addSphere(cg, 0.10, 0.90, 1.24, 0, getMat(0xfde047, 0.15, 0, { emissiveOnly: true }), 1, 1, 1, false);
    } else if (hatStyle === 'linen') {
      addCollarHair(cg, hairGold);
      const clothBand = getMat(0xcbd5e1, 0.75, 0.02);
      addCone(cg, 0.93, 0.93, 0.22, 0, 0.96, 0, clothBand, 0, 0, 0, 12);
    } else if (hatStyle === 'hood') {
      addRangerHood(cg, getMat(0x4a3b2c, 0.86, 0));
    } else {
      // Floppy wool stableboy / dockhand flat cap
      const woolCap = getMat(0x6b533b, 0.84, 0);
      addSphere(cg, 0.96, -0.06, 1.04, 0, woolCap, 1.12, 0.56, 1.06);
      addBox(cg, 0.48, 0.09, 0.92, 0.68, 0.96, 0, woolCap, 0, 0, -0.10);
    }
    return;
  }

  // ==========================================================================
  // GOALIE CUSTOMIZATIONS (14 Remaining League Goalies)
  // ==========================================================================
  if (player.isGoalie) {
    switch (key) {
      case 'beregrond': {
        // Citadel Guard of Minas Tirith: tall silver pointed mask ridge + huge white seabird wings!
        addCone(cg, 0.55, 0.14, 0.95, 0.05, 1.48, 0, silver);
        for (const s of [-1, 1]) {
          addBox(cg, 0.96, 0.78, 0.13, -0.05, 1.18, s * 0.92, whiteWing, s * -0.25, s * -0.18, 0.25);
          addBox(cg, 0.70, 0.52, 0.11, -0.38, 1.56, s * 1.02, whiteWing, s * -0.25, s * -0.18, 0.38);
        }
        addBox(cg, 0.48, 0.78, 1.38, -0.62, 0.10, 0, hairDarkBr);
        return;
      }
      case 'mouthofsauron': {
        // Towering black spiked Barad-dur miter helm covering eyes + grotesque grinning teeth!
        for (const n of ['GoalieMaskCrown', 'GoalieMaskRidge', 'GoalieMaskBrow']) {
          const o = headPiv.getObjectByName(n);
          if (o) o.visible = false;
        }
        addCone(cg, 0.96, 0.42, 2.25, 0.04, 1.52, 0, ironBlack, 0, 0, -0.06, 12);
        // Eye-less overhanging black visor plate
        addBox(cg, 0.72, 0.46, 1.62, 0.56, 0.74, 0, ironBlack);
        // Vertical Barad-dur spikes along top & temples
        for (const s of [-1, 0, 1]) {
          addCone(cg, 0.12, 0.02, 0.76, 0.06, 2.75, s * 0.38, ironBlack, 0, 0, 0, 8);
        }
        // Grotesque pale mouth & oversized vertical bared teeth!
        addBox(cg, 0.38, 0.46, 0.92, 0.84, 0.28, 0, getMat(0x3a2628, 0.6, 0));
        for (const tz of [-0.30, -0.15, 0, 0.15, 0.30]) {
          addBox(cg, 0.14, 0.30, 0.09, 1.00, 0.28, tz, getMat(0xe8dfc8, 0.35, 0), 0, 0, 0, false);
        }
        return;
      }
      case 'gothmog': {
        // Deformed pale-pinkish lumpy Orc commander cranium & swollen brow!
        const gothSkin = getMat(0xd8b4b0, 0.58, 0.0);
        const crown = headPiv.getObjectByName('GoalieMaskCrown');
        if (crown) crown.visible = false;
        addSphere(cg, 0.94, -0.04, 0.86, 0.06, gothSkin, 1.12, 1.02, 1.08);
        addSphere(cg, 0.54, 0.46, 0.92, 0.46, gothSkin, 1.1, 0.95, 1.15);
        addSphere(cg, 0.42, -0.28, 1.18, -0.34, gothSkin);
        addBox(cg, 0.36, 0.55, 0.96, -0.64, 0.22, 0, getMat(0x524844, 0.7, 0));
        return;
      }
      case 'shagrat': {
        // Black Uruk of Cirith Ungol: jagged iron spikes + Red Eye crest + black mane & tusks!
        for (const zOff of [-0.45, 0, 0.45]) {
          addCone(cg, 0.14, 0.02, 0.58, 0.12, 1.48, zOff, ironBlack, 0, 0, -0.15, 8);
        }
        addSphere(cg, 0.20, 0.64, 1.18, 0, getMat(0xef4444, 0.2, 0.1, { emissive: 0xdc2626, emissiveIntensity: 0.5 }), 0.4, 0.8, 1.2, false);
        addBox(cg, 0.54, 1.28, 1.56, -0.66, -0.05, 0, hairBlack);
        addOrcTusksAndEars(cg, skinUruk);
        return;
      }
      case 'theodred': {
        // Golden Rohirrim Prince horse-crest + flowing blonde locks!
        addBox(cg, 1.32, 0.34, 0.24, 0.06, 1.46, 0, gold);
        addBox(cg, 0.46, 1.25, 0.22, -0.78, 0.95, 0, getMat(0xfef3c7, 0.5, 0), 0, 0, 0.32);
        addBox(cg, 0.52, 1.38, 1.52, -0.64, -0.12, 0, hairGold);
        return;
      }
      case 'hama': {
        // Meduseld Royal Guard bronze crest + green-gold plume + sandy blonde hair
        addBox(cg, 1.24, 0.30, 0.24, 0.08, 1.44, 0, bronze);
        addBox(cg, 1.10, 0.28, 0.18, -0.10, 1.68, 0, getMat(0x3f6212, 0.55, 0));
        addBox(cg, 0.50, 1.15, 1.44, -0.62, -0.06, 0, hairGold);
        return;
      }
      case 'gamling': {
        // Veteran Rohirrim bronze comb + grizzled tawny-grey hair & side-whiskers
        addBox(cg, 1.22, 0.28, 0.24, 0.08, 1.42, 0, bronze);
        addBox(cg, 0.52, 1.22, 1.52, -0.64, -0.08, 0, getMat(0x9a8462, 0.55, 0));
        for (const s of [-1, 1]) {
          addBox(cg, 0.34, 0.62, 0.26, 0.42, -0.06, s * 0.64, getMat(0x9a8462, 0.55, 0));
        }
        return;
      }
      case 'celeborn': {
        // Lord of Lorien: silver circlet arch + cascading pure-silver Elven hair!
        addCirclet(cg, silver, 1.18);
        addPointedEars(cg, skinElf, 1.05);
        addBox(cg, 0.52, 2.15, 1.54, -0.68, -0.38, 0, hairSilver, 0, 0, 0.18);
        for (const s of [-1, 1]) {
          addBox(cg, 0.28, 1.15, 0.24, 0.20, -0.24, s * 0.72, hairSilver);
        }
        return;
      }
      case 'fili': {
        // Golden-blonde Dwarf lion-mane + iconic twin long braided golden mustache tails!
        addBox(cg, 0.56, 1.25, 1.58, -0.64, 0.02, 0, hairGold);
        for (const s of [-1, 1]) {
          addBox(cg, 0.26, 1.05, 0.22, 0.76, -0.42, s * 0.36, hairGold, s * 0.10, 0, -0.15);
          addBox(cg, 0.30, 0.12, 0.26, 0.78, -0.78, s * 0.38, gold, 0, 0, 0, false);
        }
        return;
      }
      case 'bifur': {
        // Wild black-and-white boar-bristle hair/beard + notched Orc Axe Blade stuck in forehead!!
        const bristle = getMat(0x2e3136, 0.62, 0);
        addBox(cg, 0.62, 1.18, 1.66, -0.62, 0.12, 0, bristle);
        addBox(cg, 0.32, 0.52, 0.56, -0.58, 0.68, 0, hairSilver);
        addDwarfLongBeard(cg, bristle, null, false);
        // Embedded notched steel Orc axe head jutting out of top-front of forehead!
        addBox(cg, 0.78, 0.72, 0.12, 0.52, 1.54, 0, silver, 0, 0, -0.35);
        addBox(cg, 0.38, 0.22, 0.16, 0.30, 1.26, 0, darkSteel, 0, 0, -0.35);
        return;
      }
      case 'bombur': {
        // Huge round jovial belly + thick ginger-red horizontal braided chin-loop beard!
        if (torso) {
          addSphere(tg, 1.36, 0.56, -0.18, 0, torso.material, 0.92, 0.96, 1.25);
        }
        addBox(cg, 0.56, 1.02, 1.68, -0.62, 0.04, 0, hairGinger);
        // Iconic wide horizontal looped red beard sling under chin!
        for (const s of [-1, 1]) {
          addBox(cg, 0.36, 0.86, 0.34, 0.62, -0.36, s * 0.66, hairGinger);
        }
        addBox(cg, 0.42, 0.38, 1.56, 0.72, -0.78, 0, hairGinger);
        return;
      }
      case 'gloin': {
        // Gimli's father: huge fiery orange-red forked beard & bushy brows!
        for (const s of [-1, 1]) {
          addBox(cg, 0.24, 0.16, 0.44, 0.76, 1.02, s * 0.36, hairGinger);
        }
        addBox(cg, 0.56, 1.15, 1.64, -0.62, 0.02, 0, hairGinger);
        addDwarfLongBeard(cg, hairGinger, gold, true, true);
        return;
      }
      case 'duriniv': {
        // Royal Prince of Khazad-dum: geometric golden Dwarven crown + lush russet beard!
        addBox(cg, 0.96, 0.38, 1.62, 0.22, 1.36, 0, gold);
        for (const zOff of [-0.52, 0, 0.52]) {
          addBox(cg, 0.26, 0.32, 0.24, 0.56, 1.62, zOff, gold);
        }
        addDwarfLongBeard(cg, hairAuburn, gold, true, false);
        return;
      }
      case 'dori': {
        // Distinguished silver-haired Dwarf with neat beaded silver braids!
        addBox(cg, 0.54, 1.12, 1.56, -0.62, 0.06, 0, hairSilver);
        for (const s of [-1, 0, 1]) {
          addBox(cg, 0.28, 0.92, 0.22, 0.72, -0.52, s * 0.32, hairSilver);
          addBox(cg, 0.32, 0.12, 0.26, 0.74, -0.84, s * 0.32, getMat(0x7e22ce, 0.35, 0.3), 0, 0, 0, false);
        }
        return;
      }
      case 'nori': {
        // Iconic 3-pointed star-shaped brown hair spikes (left, right, top) + braided chin spike!
        addCone(cg, 0.34, 0.08, 0.95, 0.10, 1.62, 0, hairMedBr, 0, 0, -0.18, 10);
        for (const s of [-1, 1]) {
          addCone(cg, 0.32, 0.08, 0.98, 0.04, 0.88, s * 1.15, hairMedBr, s * 1.25, 0, 0, 10);
        }
        addCone(cg, 0.28, 0.06, 0.88, 0.78, -0.56, 0, hairMedBr, 0, 0, -2.9, 10);
        return;
      }
      default: {
        const expLook = player.look || EXPANSION_PLAYER_LOOKS[key] || null;
        if (expLook) applyExpansionGoalieLook(cg, headPiv, expLook);
        return;
      }
    }
  }

  // ==========================================================================
  // SKATER CUSTOMIZATIONS (All 39 Remaining League Skaters)
  // ==========================================================================
  switch (key) {
    case 'elendil': {
      setSkaterBareHead(skinFair);
      addFace(cg, skinFair, 0x1e3a5f, hairDarkBr);
      addCollarHair(cg, hairDarkBr);
      addTrimmedBeard(cg, hairGrey);
      addWingedGondorHelm(cg, silver, whiteWing, gold, true, 1.22);
      break;
    }
    case 'isildur': {
      setSkaterBareHead(skinFair);
      addFace(cg, skinFair, 0x1e3a5f, hairBlack);
      addCollarHair(cg, hairBlack);
      addTrimmedBeard(cg, hairBlack);
      addWingedGondorHelm(cg, darkSteel, silver, silver, false, 0.85);
      // The One Ring glinting on a chain at his collar!
      if (tg) addSphere(tg, 0.16, 0.82, 0.72, 0, gold, 1, 1, 0.4, false);
      break;
    }
    case 'anarion': {
      setSkaterBareHead(skinFair);
      addFace(cg, skinFair, 0x1e293b, hairMedBr);
      addCollarHair(cg, hairMedBr);
      addTrimmedBeard(cg, hairMedBr);
      addWingedGondorHelm(cg, silver, gold, gold, false, 0.55);
      // Radiant Golden Sun-disc of Anarion on helm brow!
      addSphere(cg, 0.26, 0.84, 1.12, 0, gold, 0.35, 1, 1, false);
      break;
    }
    case 'imrahil': {
      setSkaterBareHead(skinElf);
      addFace(cg, skinElf, 0x1d4ed8, hairBlack);
      addCollarHair(cg, hairBlack);
      // Clean-shaven Swan-Knight of Dol Amroth with sweeping double white swan-wings!
      addWingedGondorHelm(cg, silver, whiteWing, getMat(0x1d4ed8, 0.3, 0.5), true, 1.32);
      break;
    }
    case 'denethor': {
      setSkaterBareHead(skinPale);
      addFace(cg, skinPale, 0x1e293b, hairGrey);
      addCirclet(cg, silver, 0.96);
      addLongFlowingHair(cg, hairGrey, 1.35, true);
      addBox(cg, 0.28, 0.26, 0.44, 0.70, 0.02, 0, hairGrey);
      break;
    }
    case 'irolas': {
      setSkaterBareHead(skinFair);
      addFace(cg, skinFair, 0x334155, hairGold);
      addWingedGondorHelm(cg, silver, whiteWing, silver, true, 0.65);
      break;
    }
    case 'madril': {
      setSkaterBareHead(skinFair);
      addFace(cg, skinFair, 0x334155, hairGrey);
      addTrimmedBeard(cg, getMat(0x6e5c49, 0.6, 0));
      addRangerHood(cg, getMat(0x2d4228, 0.75, 0.02));
      break;
    }
    case 'mablung': {
      setSkaterBareHead(skinFair);
      addFace(cg, skinFair, 0x1e293b, hairDarkBr);
      addBox(cg, 0.26, 0.28, 0.42, 0.72, 0.05, 0, hairDarkBr);
      addRangerHood(cg, getMat(0x3f3322, 0.75, 0.02));
      break;
    }
    case 'bard': {
      setSkaterBareHead(skinFair);
      addFace(cg, skinFair, 0x1f2937, hairDarkBr);
      addCollarHair(cg, hairDarkBr);
      addBox(cg, 0.22, 0.12, 0.50, 0.77, 0.36, 0, hairDarkBr, 0, 0, 0, false);
      addBox(cg, 0.26, 0.28, 0.34, 0.73, 0.03, 0, hairDarkBr, 0, 0, 0, false);
      // Iconic Laketown Black Arrow & Quiver strapped across his back!
      if (tg) {
        addCone(tg, 0.24, 0.28, 1.95, -0.88, 0.25, 0.22, getMat(0x3b2313, 0.7, 0), 0.42, 0, 0);
        addCone(tg, 0.05, 0.05, 2.55, -0.92, 0.52, 0.05, ironBlack, 0.42, 0, 0, 8);
      }
      break;
    }
    case 'theoden': {
      setSkaterBareHead(skinFair);
      addFace(cg, skinFair, 0x2563eb, hairPlat);
      addLongFlowingHair(cg, hairPlat, 1.55, true);
      addTrimmedBeard(cg, hairPlat);
      // Golden Sun-Crown of Rohan!
      addCirclet(cg, gold, 0.98);
      addBox(cg, 0.16, 0.28, 0.36, 0.80, 1.06, 0, gold, 0, 0, 0, false);
      break;
    }
    case 'grimbold': {
      setSkaterBareHead(skinFair);
      addFace(cg, skinFair, 0x1e293b, hairMedBr);
      addCollarHair(cg, hairMedBr);
      addTrimmedBeard(cg, hairMedBr);
      // Iron & bronze Rohirrim Marshal combat helm
      addSphere(cg, 0.90, -0.02, 0.86, 0, darkSteel, 1.08, 1.02, 1.04);
      addBox(cg, 0.96, 0.22, 1.64, 0.35, 0.86, 0, bronze);
      addBox(cg, 0.18, 0.44, 0.18, 0.88, 0.66, 0, bronze, 0, 0, 0, false);
      addBox(cg, 1.28, 0.22, 0.20, 0.0, 1.44, 0, bronze);
      for (const s of [-1, 1]) addBox(cg, 0.66, 0.68, 0.20, 0.42, 0.44, s * 0.76, bronze);
      break;
    }
    case 'wormtongue': {
      const sallow = getMat(0xdadcd2, 0.56, 0);
      setSkaterBareHead(sallow);
      addFace(cg, sallow, 0x1e293b, null, { noBrows: true });
      // Lank greasy stringy black shoulder-length hair + dark fur collar
      addSphere(cg, 0.82, -0.10, 0.76, 0, hairBlack, 1.04, 0.90, 1.00);
      for (const s of [-1, 1]) {
        addBox(cg, 0.42, 1.25, 0.18, 0.18, 0.08, s * 0.68, hairBlack);
        addBox(cg, 0.48, 1.32, 0.22, -0.18, 0.02, s * 0.72, hairBlack);
      }
      addBox(cg, 0.46, 1.35, 1.36, -0.58, 0.05, 0, hairBlack);
      if (tg) addCone(tg, 1.35, 0.95, 0.48, 0.05, 1.08, 0, getMat(0x18181b, 0.85, 0), 0, 0, 0, 14);
      break;
    }
    case 'alfrid': {
      setSkaterBareHead(skinPale);
      addFace(cg, skinPale, 0x1f2937, hairBlack, { unibrow: true });
      // Greasy black medieval coif/skullcap + side-locks
      addSphere(cg, 0.86, -0.06, 0.80, 0, getMat(0x27241f, 0.8, 0), 1.06, 0.96, 1.04);
      for (const s of [-1, 1]) {
        addBox(cg, 0.46, 0.82, 0.20, 0.12, 0.26, s * 0.74, hairBlack);
      }
      break;
    }
    case 'billferney':
    case 'billferny': {
      setSkaterBareHead(skinRuddy);
      addFace(cg, skinRuddy, 0x1e293b, hairDarkBr);
      addCollarHair(cg, hairDarkBr);
      addBox(cg, 0.58, 0.24, 0.96, 0.48, 0.06, 0, getMat(0x3a281c, 0.75, 0));
      // Slouched Bree flat-cap!
      const capMat = getMat(0x3f2e1e, 0.78, 0);
      addSphere(cg, 0.88, 0.04, 1.04, 0, capMat, 1.15, 0.42, 1.08);
      addBox(cg, 0.62, 0.12, 1.36, 0.68, 0.94, 0, capMat, 0, 0, -0.14);
      break;
    }
    case 'elrond': {
      setSkaterBareHead(skinElf);
      addFace(cg, skinElf, 0x1e3a8a, hairDarkBr);
      addPointedEars(cg, skinElf);
      addLongFlowingHair(cg, hairDarkBr, 2.25, true);
      // Iconic interwoven silver-and-gold Vilya circlet!
      addCirclet(cg, silver, 0.96);
      addBox(cg, 0.16, 0.22, 0.34, 0.80, 0.98, 0, gold, 0, 0, 0, false);
      break;
    }
    case 'thranduil': {
      setSkaterBareHead(skinElf);
      addFace(cg, skinElf, 0x38bdf8, hairDarkBr); // Stark dark brows like movie Thranduil!
      addPointedEars(cg, skinElf);
      addLongFlowingHair(cg, hairPlat, 2.38, true);
      // Iconic Woodland Crown of twisted bronze-gold branches, red berries & antler tines!
      addCirclet(cg, bronze, 0.98);
      const berryMat = getMat(0xdc2626, 0.3, 0.1);
      for (const s of [-1, 1]) {
        addCone(cg, 0.07, 0.015, 0.72, 0.38, 1.34, s * 0.52, gold, s * 0.26, 0, -0.22, 8);
        addCone(cg, 0.06, 0.015, 0.64, -0.12, 1.32, s * 0.76, gold, s * 0.36, 0, 0.15, 8);
        addSphere(cg, 0.09, 0.66, 1.04, s * 0.36, berryMat, 1, 1, 1, false);
      }
      break;
    }
    case 'tauriel': {
      setSkaterBareHead(skinElf);
      addFace(cg, skinElf, 0x15803d, hairAuburn);
      addPointedEars(cg, skinElf);
      addLongFlowingHair(cg, getMat(0x9a2c10, 0.42, 0.05), 2.35, true);
      break;
    }
    case 'celebrimbor': {
      setSkaterBareHead(skinElf);
      addFace(cg, skinElf, 0x1d4ed8, hairBlack);
      addPointedEars(cg, skinElf);
      // High swept-back Feanorian Noldor hair + forged mithril headband & shoulder pauldrons!
      addSphere(cg, 0.88, -0.14, 0.88, 0, hairBlack, 1.12, 1.06, 1.02);
      addBox(cg, 0.54, 1.22, 1.44, -0.58, 0.24, 0, hairBlack, 0, 0, 0.20);
      addCirclet(cg, silver, 0.95);
      if (tg) {
        for (const s of [-1, 1]) addSphere(tg, 0.58, 0.06, 0.88, s * 1.36, silver, 1.1, 0.62, 0.95);
      }
      break;
    }
    case 'rumil': {
      setSkaterBareHead(skinElf);
      addFace(cg, skinElf, 0x1e3a8a, hairPlat);
      addPointedEars(cg, skinElf);
      addLongFlowingHair(cg, hairPlat, 2.15, false);
      // Golden-bronze Galadhrim War Helm (curved Elven eye-wings & high crest)!
      addSphere(cg, 0.89, -0.04, 0.90, 0, gold, 1.10, 1.02, 1.02);
      addBox(cg, 1.36, 0.42, 0.16, -0.08, 1.54, 0, gold, 0, 0, 0.16);
      for (const s of [-1, 1]) {
        addBox(cg, 0.72, 0.22, 0.48, 0.56, 0.84, s * 0.46, gold, s * 0.22, s * -0.25, -0.18);
        addBox(cg, 0.64, 0.68, 0.18, 0.36, 0.46, s * 0.76, gold);
      }
      break;
    }
    case 'lindir': {
      setSkaterBareHead(skinElf);
      addFace(cg, skinElf, 0x1e293b, hairDarkBr);
      addPointedEars(cg, skinElf);
      addLongFlowingHair(cg, getMat(0x361e10, 0.42, 0.04), 2.20, true);
      break;
    }
    case 'thorin':
    case 'thorinoakenshield': {
      setSkaterBareHead(skinRuddy);
      addFace(cg, skinRuddy, 0x2563eb, hairBlack);
      // Majestic wavy raven-black hair streaked with silver + trim royal beard + jagged Erebor crown!
      addLongFlowingHair(cg, hairBlack, 1.65, true);
      for (const s of [-1, 1]) {
        addBox(cg, 0.32, 1.18, 0.12, 0.22, -0.16, s * 0.72, hairSilver);
      }
      addTrimmedBeard(cg, hairBlack);
      addCirclet(cg, silver, 0.98);
      for (const zOff of [-0.52, -0.26, 0, 0.26, 0.52]) {
        addCone(cg, 0.11, 0.02, 0.34, 0.68 - Math.abs(zOff) * 0.35, 1.16, zOff, silver, 0, 0, 0, 6);
      }
      break;
    }
    case 'dainii':
    case 'dainironfoot': {
      setSkaterBareHead(skinRuddy);
      addFace(cg, skinRuddy, 0x1e293b, hairGinger);
      // Fiery ginger-red Mohawk + huge sideways boar-tusk braided mustache + spiked iron pauldrons!
      addBox(cg, 1.38, 0.58, 0.30, -0.04, 1.34, 0, hairGinger);
      addBox(cg, 0.56, 0.96, 1.24, 0.62, -0.18, 0, hairGinger);
      for (const s of [-1, 1]) {
        // Sideways jutting boar-tusk mustache braids!
        addCone(cg, 0.24, 0.07, 1.28, 0.76, 0.22, s * 0.88, hairGinger, s * 1.28, 0, -0.15, 10);
        addBox(cg, 0.28, 0.28, 0.14, 0.76, 0.14, s * 1.12, gold);
      }
      if (tg) {
        for (const s of [-1, 1]) {
          addSphere(tg, 0.66, 0.08, 0.88, s * 1.42, darkSteel, 1.15, 0.72, 1.05);
          addCone(tg, 0.12, 0.02, 0.45, 0.08, 1.36, s * 1.56, bronze, s * 0.35, 0, 0, 8);
        }
      }
      break;
    }
    case 'dwalin': {
      // Shaved muscular bald head with dark Khuzdul scalp tattoos + fierce dark beard + twin back war-axes!
      setSkaterBareHead(skinRuddy);
      addFace(cg, skinRuddy, 0x1e293b, hairDarkBr);
      const tatMat = getMat(0x1e293b, 0.65, 0);
      addBox(cg, 0.96, 0.06, 0.14, 0.04, 1.36, 0, tatMat, 0, 0, 0, false);
      for (const s of [-1, 1]) {
        addBox(cg, 0.76, 0.06, 0.12, 0.08, 1.22, s * 0.42, tatMat, s * 0.35, 0, 0, false);
      }
      addDwarfLongBeard(cg, hairDarkBr, bronze, false, false);
      if (tg) {
        for (const s of [-1, 1]) {
          addCone(tg, 0.07, 0.07, 2.25, -0.88, 0.24, 0, hairDarkBr, s * 0.58, 0, 0, 8);
          addBox(tg, 0.14, 0.56, 0.62, -0.94, 0.86, s * 0.62, silver, s * 0.58, 0, 0);
        }
      }
      break;
    }
    case 'kili': {
      setSkaterBareHead(skinFair);
      addFace(cg, skinFair, 0x291a10, hairDarkBr);
      addCollarHair(cg, hairDarkBr);
      // Youthful short dark scruff (no long beard!)
      addBox(cg, 0.58, 0.26, 0.96, 0.48, 0.06, 0, hairDarkBr);
      break;
    }
    case 'bofur': {
      setSkaterBareHead(skinRuddy);
      addFace(cg, skinRuddy, 0x1e293b, hairDarkBr);
      // Iconic fur-trimmed leather ear-flap miner's hat with sideways flaps + braided mustache!
      const leather = getMat(0x4a2e19, 0.72, 0);
      const fleece  = getMat(0xd6cbb5, 0.82, 0);
      addSphere(cg, 0.89, -0.02, 0.94, 0, leather, 1.06, 0.88, 1.05);
      addBox(cg, 0.36, 0.34, 1.38, 0.62, 1.02, 0, fleece);
      for (const s of [-1, 1]) {
        // Sideways sticking-out ear flaps!
        addBox(cg, 0.52, 0.22, 0.76, 0.06, 0.72, s * 1.08, leather, s * 0.22, 0, 0);
        addBox(cg, 0.48, 0.14, 0.70, 0.06, 0.64, s * 1.06, fleece, s * 0.22, 0, 0);
        // Long braided mustache tails!
        addBox(cg, 0.24, 0.95, 0.20, 0.76, -0.22, s * 0.36, hairDarkBr, s * 0.10, 0, -0.14);
      }
      break;
    }
    case 'oin': {
      setSkaterBareHead(skinRuddy);
      addFace(cg, skinRuddy, 0x1e293b, hairGrey);
      addCollarHair(cg, hairGrey);
      addDwarfLongBeard(cg, hairGrey, bronze, true, false);
      // Iconic brass Ear-Trumpet curving out from his right ear!
      addCone(cg, 0.32, 0.07, 0.92, 0.28, 0.68, 1.18, gold, -1.25, 0, -0.35, 14);
      break;
    }
    case 'ori': {
      setSkaterBareHead(skinFair);
      addFace(cg, skinFair, 0x1e293b, hairAuburn);
      // Iconic auburn bowl-cut fringe + knitted burgundy scarf!
      addSphere(cg, 0.88, 0.02, 0.90, 0, hairAuburn, 1.08, 0.82, 1.06);
      addBox(cg, 0.36, 0.28, 1.28, 0.64, 0.90, 0, hairAuburn);
      const scarf = getMat(0x6b1d2f, 0.85, 0);
      addCone(cg, 1.08, 0.92, 0.58, 0.14, -0.08, 0, scarf, 0, 0, 0, 16);
      addBox(cg, 0.28, 0.95, 0.42, 0.78, -0.58, 0.26, scarf, 0, 0, -0.15);
      break;
    }
    case 'bilbo': {
      setSkaterBareHead(skinFair);
      addFace(cg, skinFair, 0x2563eb, hairGinger);
      addHobbitCurls(cg, getMat(0x9a5824, 0.52, 0), skinFair);
      // Respectable burgundy ascot & brass waistcoat buttons!
      if (tg) {
        addBox(tg, 0.24, 0.46, 0.68, 0.78, 0.78, 0, getMat(0x7f1d1d, 0.7, 0), 0, 0, 0, false);
        for (const by of [0.35, 0.0, -0.35]) addSphere(tg, 0.10, 0.82, by, 0, gold, 0.5, 1, 1, false);
      }
      break;
    }
    case 'rosie':
    case 'rosiecotton': {
      setSkaterBareHead(skinFair);
      addFace(cg, skinFair, 0x1d4ed8, hairGold);
      addHobbitCurls(cg, hairGold, skinFair);
      addLongFlowingHair(cg, hairGold, 1.35, true);
      // Pretty rose-pink Shire hair ribbon!
      const ribbon = getMat(0xf43f5e, 0.45, 0.05);
      addBox(cg, 0.28, 0.24, 1.36, 0.18, 1.18, 0, ribbon);
      addSphere(cg, 0.24, 0.24, 1.28, 0.58, ribbon, 1, 0.7, 1.3, false);
      break;
    }
    case 'smeagol': {
      const stoorSkin = getMat(0xcbd5ce, 0.52, 0);
      setSkaterBareHead(stoorSkin);
      addFace(cg, stoorSkin, 0x60a5fa, null, { bigEyes: true, noBrows: true });
      addPointedEars(cg, stoorSkin, 0.95);
      // 6 thin wispy strands of hair across bald pate!
      const wisp = getMat(0x475569, 0.6, 0);
      for (const zOff of [-0.36, -0.12, 0.12, 0.36]) {
        addBox(cg, 0.96, 0.05, 0.04, -0.10, 1.24, zOff, wisp, 0, 0, 0.22, false);
      }
      break;
    }
    case 'deagol': {
      setSkaterBareHead(skinFair);
      addFace(cg, skinFair, 0x1e293b, hairMedBr);
      addHobbitCurls(cg, hairMedBr, skinFair);
      // Woven river-reed fisherman's sun-hat!
      const straw = getMat(0xd4b46a, 0.78, 0);
      addCone(cg, 1.48, 0.72, 0.48, -0.02, 1.18, 0, straw, 0, 0, 0, 18);
      addSphere(cg, 0.74, -0.02, 1.38, 0, straw, 1, 0.55, 1);
      break;
    }
    case 'bolg': {
      setSkaterBareHead(skinBolg);
      // Blind milky-white right eye + fierce amber left eye!
      addBox(cg, 0.26, 0.24, 0.24, 0.80, 0.54, 0, skinBolg, 0, 0, 0, false);
      addSphere(cg, 0.10, 0.76, 0.65, 0.26, getMat(0xf8fafc, 0.2, 0), 1, 1, 1, false);
      addSphere(cg, 0.10, 0.76, 0.65, -0.26, getMat(0xfacc15, 0.2, 0), 1, 1, 1, false);
      addOrcTusksAndEars(cg, skinBolg);
      // Iron plates riveted directly into Bolg's skull & shoulders!
      addBox(cg, 0.98, 0.18, 0.46, 0.14, 1.28, 0, darkSteel);
      addBox(cg, 0.22, 0.48, 1.28, 0.58, 0.96, 0, darkSteel);
      if (tg) {
        for (const s of [-1, 1]) {
          addSphere(tg, 0.62, 0.06, 0.88, s * 1.38, darkSteel, 1.1, 0.65, 1.0);
          addCone(tg, 0.11, 0.02, 0.52, 0.06, 1.38, s * 1.48, darkSteel, s * 0.28, 0, 0, 8);
        }
      }
      break;
    }
    case 'lurtz': {
      setSkaterBareHead(skinUruk);
      addOrcTusksAndEars(cg, skinUruk);
      // Iconic chalk-white Hand of Saruman warpaint stamped squarely across Lurtz's face & bare forehead!
      const whitePaint = getMat(0xf8fafc, 0.45, 0, { emissive: 0xe2e8f0, emissiveIntensity: 0.36 });
      // Splayed white palm across nose bridge, eyes & upper cheeks
      addBox(cg, 0.12, 0.36, 0.48, 0.78, 0.56, 0.04, whitePaint, 0, 0, 0, false);
      addBox(cg, 0.22, 0.22, 0.17, 0.80, 0.54, 0, whitePaint, 0, 0, 0.14, false); // paint-covered nose
      // Four splayed white fingers reaching up onto his bare dark forehead (curving back with skull)
      const fingerSpecs = [
        [-0.17, 0.34, -0.10],
        [-0.03, 0.42, -0.03],
        [0.11, 0.38, 0.05],
        [0.25, 0.30, 0.13]
      ];
      for (const [fz, fh, rxTilt] of fingerSpecs) {
        addBox(cg, 0.12, fh, 0.075, 0.72, 0.78 + fh * 0.42, fz + 0.04, whitePaint, rxTilt, 0, 0.28, false);
      }
      // Splayed white thumb angled out across right cheek + dripping warpaint streaks down chin
      addBox(cg, 0.12, 0.085, 0.30, 0.75, 0.50, -0.28, whitePaint, -0.42, 0.32, 0, false);
      addBox(cg, 0.10, 0.22, 0.06, 0.74, 0.30, -0.05, whitePaint, 0, 0, -0.18, false);
      addBox(cg, 0.10, 0.18, 0.055, 0.74, 0.32, 0.12, whitePaint, 0, 0, -0.18, false);
      // Fierce glowing yellow Uruk-hai eyes piercing straight through the White Hand warpaint!
      const urukEye = getMat(0xfacc15, 0.18, 0, { emissive: 0xeab308, emissiveIntensity: 0.30 });
      for (const s of [-1, 1]) {
        addSphere(cg, 0.095, 0.81, 0.65, s * 0.25, urukEye, 1, 1, 1, false);
        addSphere(cg, 0.048, 0.89, 0.65, s * 0.25, getMat(0x090d16, 0.2, 0), 1, 1, 1, false);
      }
      // Receding wild long black Uruk-hai hair pulled back behind his forehead & ears!
      addSphere(cg, 0.84, -0.32, 0.78, 0, hairBlack, 0.96, 0.96, 1.04);
      for (const s of [-1, 1]) {
        addBox(cg, 0.46, 0.95, 0.24, -0.22, 0.28, s * 0.72, hairBlack);
      }
      addBox(cg, 0.60, 2.05, 1.52, -0.72, -0.20, 0, hairBlack, 0, 0, 0.22);
      break;
    }
    case 'ugluk': {
      setSkaterBareHead(skinUruk);
      addFace(cg, skinUruk, 0xfacc15, hairBlack);
      addOrcTusksAndEars(cg, skinUruk);
      // Angular flat-blade crest Isengard Uruk-hai Iron War-Helm + grey-white Uruk hair!
      addBox(cg, 1.62, 0.86, 1.62, 0.02, 0.98, 0, darkSteel);
      addBox(cg, 1.72, 0.58, 0.14, 0.08, 1.62, 0, darkSteel);
      for (const s of [-1, 1]) addBox(cg, 0.72, 0.76, 0.20, 0.44, 0.46, s * 0.76, darkSteel);
      addBox(cg, 0.54, 1.56, 1.46, -0.68, -0.14, 0, hairSilver);
      break;
    }
    case 'gorbag': {
      setSkaterBareHead(skinMorgul);
      addFace(cg, skinMorgul, 0xfef08a, hairBlack);
      addOrcTusksAndEars(cg, skinMorgul);
      // Jagged dark-iron Minas Morgul spiked cap!
      addSphere(cg, 0.88, -0.04, 0.92, 0, ironBlack, 1.08, 0.85, 1.05);
      for (const zOff of [-0.46, 0, 0.46]) {
        addCone(cg, 0.12, 0.02, 0.48, 0.16, 1.48, zOff, ironBlack, 0, 0, -0.15, 6);
      }
      break;
    }
    case 'grishnakh': {
      const grishSkin = getMat(0x6e5d3e, 0.62, 0);
      setSkaterBareHead(grishSkin);
      addFace(cg, grishSkin, 0xfde047, hairBlack);
      addBox(cg, 0.36, 0.28, 0.18, 0.88, 0.50, 0, grishSkin, 0, 0, -0.28, false); // Hooked nose
      addOrcTusksAndEars(cg, grishSkin);
      for (const s of [-1, 1]) {
        addBox(cg, 0.52, 0.96, 0.20, -0.16, 0.22, s * 0.76, hairBlack);
      }
      break;
    }
    case 'torchorc': {
      // Uruk-hai Berserker of Helm's Deep:
      // Smooth round dark-metal pot-helm (taller than wide), small pierced eye-holes,
      // arched mouth opening at the bottom front, White Hand of Saruman on the front dome, + BLAZING TORCH!
      const ashUruk = getMat(0x78716c, 0.68, 0);
      const helmSteel = getMat(0x5f6b78, 0.34, 0.42);
      const rimSteel = getMat(0x768391, 0.28, 0.46);
      const holeDark = getMat(0x040507, 0.92, 0.0);
      const glintEye = getMat(0xfef08a, 0.25, 0.0);
      const whitePaint = getMat(0xf8fafc, 0.78, 0.02);
      const tuskMat = getMat(0xe7e5e4, 0.40, 0.05);

      // Hide default round head top; keep only lower jaw tucked inside the helmet
      setSkaterBareHead(helmSteel);

      // Smooth rounded metal dome — distinctly taller than wide!
      const domeGeo = new THREE.SphereGeometry(1, 22, 18);
      const dome = new THREE.Mesh(domeGeo, helmSteel);
      dome.scale.set(0.95, 1.34, 0.89);
      dome.position.set(0.01, 0.86, 0);
      dome.castShadow = true;
      cg.add(dome);

      // Smooth cylindrical cheek/nape guard around lower skull
      addCone(cg, 0.89, 0.91, 0.54, -0.02, 0.38, 0, helmSteel, 0, 0, 0, 20);

      // Arched opening for the mouth at bottom front (+X): dark interior + ash-grey jaw & small fangs + arched steel rim!
      addSphere(cg, 0.31, 0.77, 0.28, 0, holeDark, 0.55, 0.95, 0.96, false);
      addBox(cg, 0.26, 0.22, 0.44, 0.78, 0.17, 0, ashUruk, 0, 0, 0, false); // Exposed lower jaw/chin inside arch
      addBox(cg, 0.10, 0.07, 0.28, 0.89, 0.25, 0, holeDark, 0, 0, 0, false); // Grimacing mouth slit
      for (const s of [-1, 1]) {
        addCone(cg, 0.036, 0.01, 0.13, 0.88, 0.23, s * 0.11, tuskMat, 0, 0, -0.12, 6);
      }
      // Arched metal cutout rim framing the mouth opening
      const archRim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.048, 8, 18, Math.PI), rimSteel);
      archRim.rotation.y = Math.PI / 2;
      archRim.position.set(0.89, 0.24, 0);
      cg.add(archRim);

      // Small pierced eye-holes in the smooth front metal plate
      for (const s of [-1, 1]) {
        addSphere(cg, 0.092, 0.92, 0.72, s * 0.23, holeDark, 0.42, 0.76, 0.95, false);
        addSphere(cg, 0.028, 0.945, 0.72, s * 0.23, glintEye, 0.5, 0.8, 0.8, false);
      }

      // Iconic White Hand of Saruman painted on the curved front dome of the helmet!
      const handGrp = new THREE.Group();
      handGrp.position.set(0.91, 1.15, 0);
      handGrp.rotation.z = 0.21; // Follow upper dome curvature
      // Palm + paint-drip wrist
      addBox(handGrp, 0.045, 0.24, 0.26, 0, -0.04, 0, whitePaint, 0, 0, 0, false);
      addBox(handGrp, 0.040, 0.12, 0.05, -0.01, -0.20, -0.05, whitePaint, 0, 0, 0, false);
      addBox(handGrp, 0.040, 0.09, 0.04, -0.01, -0.19, 0.06, whitePaint, 0, 0, 0, false);
      // Four splayed fingers reaching up the front of the helm
      addBox(handGrp, 0.045, 0.26, 0.046, -0.01, 0.20, -0.105, whitePaint, -0.10, 0, 0.05, false);
      addBox(handGrp, 0.045, 0.30, 0.048, -0.015, 0.23, -0.034, whitePaint, -0.03, 0, 0.06, false);
      addBox(handGrp, 0.045, 0.28, 0.046, -0.012, 0.22, 0.038, whitePaint, 0.04, 0, 0.06, false);
      addBox(handGrp, 0.045, 0.22, 0.044, -0.008, 0.18, 0.106, whitePaint, 0.12, 0, 0.05, false);
      // Splayed thumb
      addBox(handGrp, 0.045, 0.20, 0.048, 0.005, 0.02, 0.195, whitePaint, 0.56, 0, 0.02, false);
      cg.add(handGrp);

      // Iconic Blazing Olympic-style Berserker Torch mounted over shoulder so flames dance above him!
      if (tg) {
        const torchGrp = new THREE.Group();
        torchGrp.position.set(-0.56, 0.85, 1.12);
        torchGrp.rotation.set(0.18, 0, -0.22);
        addCone(torchGrp, 0.10, 0.24, 1.85, 0, 0.85, 0, getMat(0x3f2a18, 0.75, 0), 0, 0, 0, 10);
        addCone(torchGrp, 0.28, 0.34, 0.32, 0, 1.82, 0, ironBlack, 0, 0, 0, 10);
        // Glowing multi-layered fire!
        const outerFire = getMat(0xf97316, 0.2, 0, { emissiveOnly: true, transparent: true, opacity: 0.92 });
        const innerFire = getMat(0xfef08a, 0.1, 0, { emissiveOnly: true });
        addCone(torchGrp, 0.44, 0.04, 1.25, 0, 2.48, 0, outerFire, 0, 0, 0.08, 10);
        addCone(torchGrp, 0.26, 0.03, 0.86, 0.04, 2.34, 0, innerFire, 0, 0, -0.06, 8);
        tg.add(torchGrp);
      }
      break;
    }
    case 'snaga': {
      setSkaterBareHead(skinOrcTan);
      addFace(cg, skinOrcTan, 0xfacc15, hairBlack);
      addOrcTusksAndEars(cg, skinOrcTan);
      addRangerHood(cg, getMat(0x3b2a1e, 0.78, 0.05));
      break;
    }
    default: {
      const expLook = player.look || EXPANSION_PLAYER_LOOKS[key] || null;
      if (expLook) {
        applyExpansionSkaterLook(cg, tg, expLook, setSkaterBareHead);
      }
      break;
    }
  }
}

function applyExpansionGoalieLook(cg, headPiv, look) {
  const kind = look.kind || 'human';
  const skinMat = getMat(look.skin ?? look.metal ?? 0xf2c6a6, look.metal != null ? 0.28 : 0.52, look.metal != null ? 0.65 : 0.0);
  const headMesh = headPiv.getObjectByName('Head');
  if (headMesh) headMesh.material = skinMat;

  if (kind === 'zoidberg') {
    for (const tz of [-0.36, -0.18, 0, 0.18, 0.36]) {
      addCone(cg, 0.10, 0.04, 0.55, 0.84, -0.18, tz, skinMat, 0, 0, -0.25, 8);
    }
  } else if (kind === 'nibbler') {
    addCone(cg, 0.07, 0.05, 0.58, 0.22, 1.48, 0, getMat(0x18181b, 0.5, 0));
    addSphere(cg, 0.17, 0.26, 1.82, 0, getMat(0xf8fafc, 0.2, 0));
    addSphere(cg, 0.08, 0.40, 1.82, 0, getMat(0x090b0f, 0.2, 0));
  } else if (kind === 'robot_santa') {
    addCone(cg, 0.88, 0.08, 1.45, -0.10, 1.65, 0, getMat(0xdc2626, 0.65, 0), 0, 0, 0.22, 14);
    addSphere(cg, 0.20, -0.32, 2.35, 0, getMat(0xf8fafc, 0.8, 0));
  } else if (kind === 'bmo') {
    addBox(cg, 1.50, 1.56, 1.46, 0.05, 0.72, 0, getMat(0x14b8a6, 0.42, 0.18));
    addBox(cg, 0.12, 0.82, 1.12, 0.80, 0.88, 0, getMat(0xa7f3d0, 0.25, 0.05));
  } else if (kind === 'borg' || kind === 'borg_human') {
    addSphere(cg, 0.18, 0.78, 0.72, 0.30, getMat(0x22c55e, 0.15, 0.2, { emissive: 0x16a34a, emissiveIntensity: 0.6 }));
  } else if (kind === 'vulcan') {
    addPointedEars(cg, skinMat, 1.05);
  } else if (look.crown != null) {
    addCirclet(cg, getMat(look.crown, 0.28, 0.68), 1.24);
  } else if (look.hat != null) {
    addCone(cg, 1.24, 0.76, 0.56, -0.02, 1.42, 0, getMat(look.hat, 0.65, 0), 0, 0, 0, 14);
  } else if (look.hair != null) {
    addBox(cg, 0.50, 1.05, 1.48, -0.62, 0.02, 0, getMat(look.hair, 0.48, 0.04));
  }
}

function applyExpansionSkaterLook(cg, tg, look, setSkaterBareHead) {
  const kind = look.kind || 'human';
  const skinHex = look.skin ?? look.metal ?? 0xf2c6a6;
  const isMetal = look.metal != null || kind.startsWith('robot') || kind === 'bmo';
  const skinMat = getMat(skinHex, isMetal ? 0.26 : 0.50, isMetal ? 0.70 : 0.02);
  const hairMat = look.hair != null ? getMat(look.hair, 0.46, 0.04) : null;

  setSkaterBareHead(skinMat);

  if (kind === 'robot' || kind === 'robot_horns') {
    addCone(cg, 0.74, 0.72, 1.38, 0.02, 0.72, 0, skinMat, 0, 0, 0, 16);
    addBox(cg, 0.26, 0.34, 1.04, 0.72, 0.76, 0, getMat(0x0f172a, 0.35, 0.4));
    const eyeMat = getMat(look.visor ?? 0xfef08a, 0.15, 0.1, { emissive: look.visor ?? 0xeab308, emissiveIntensity: 0.35 });
    for (const s of [-1, 1]) addSphere(cg, 0.13, 0.82, 0.76, s * 0.24, eyeMat, 0.6, 1, 1, false);
    addBox(cg, 0.12, 0.22, 0.66, 0.76, 0.34, 0, getMat(0xf8fafc, 0.3, 0.2));
    if (look.antenna) {
      addCone(cg, 0.07, 0.04, 0.62, 0.0, 1.65, 0, skinMat);
      addSphere(cg, 0.11, 0.0, 1.98, 0, skinMat);
    }
    if (kind === 'robot_horns') {
      const hornMat = getMat(0x991b1b, 0.3, 0.5);
      for (const s of [-1, 1]) addCone(cg, 0.13, 0.02, 0.65, 0.12, 1.62, s * 0.42, hornMat, s * -0.25, 0, 0, 8);
    }
    if (look.siren) {
      addSphere(cg, 0.20, 0.0, 1.54, 0, getMat(0xef4444, 0.2, 0.1, { emissive: 0xdc2626, emissiveIntensity: 0.5 }));
    }
    if (look.goatee) addCone(cg, 0.14, 0.02, 0.34, 0.80, 0.08, 0, getMat(0x1e293b, 0.3, 0.6), 0, 0, Math.PI, 6);
    if (look.crown != null) addCirclet(cg, getMat(look.crown, 0.28, 0.68), 1.38);
    return;
  }

  if (kind === 'cyclops') {
    addSphere(cg, 0.30, 0.72, 0.66, 0, getMat(0xf8fafc, 0.2, 0), 0.55, 1.0, 1.05, false);
    addSphere(cg, 0.13, 0.88, 0.66, 0, getMat(0x090b0f, 0.2, 0), 0.5, 1, 1, false);
    if (hairMat) {
      addSphere(cg, 0.86, -0.08, 0.80, 0, hairMat, 1.05, 0.94, 1.04);
      if (look.ponytail) {
        addCone(cg, 0.36, 0.12, 1.55, -0.88, 0.72, 0, hairMat, 0, 0, 0.85, 10);
      } else {
        addCollarHair(cg, hairMat);
      }
    }
    return;
  }

  if (kind === 'jar_head') {
    addFace(cg, skinMat, 0x1e293b, hairMat);
    if (hairMat) addSphere(cg, 0.83, -0.05, 0.82, 0, hairMat, 1.02, 0.88, 1.02);
    const glassJar = getMat(0x7dd3fc, 0.10, 0.15, { transparent: true, opacity: 0.34 });
    addCone(cg, 0.98, 0.98, 1.66, 0.0, 0.70, 0, glassJar, 0, 0, 0, 18);
    addCone(cg, 1.04, 1.04, 0.24, 0.0, -0.08, 0, getMat(0x64748b, 0.3, 0.7), 0, 0, 0, 18);
    return;
  }

  if (kind === 'finn_hat') {
    const hatMat = getMat(look.hatHex ?? 0xf8fafc, 0.75, 0.02);
    addSphere(cg, 0.92, -0.02, 0.70, 0, hatMat, 1.08, 1.06, 1.08);
    addSphere(cg, 0.56, 0.44, 0.56, 0, skinMat, 0.65, 0.82, 0.95, false);
    addFace(cg, skinMat, 0x0f172a, null, { noBrows: true });
    for (const s of [-1, 1]) addSphere(cg, 0.24, 0.04, 1.44, s * 0.58, hatMat);
    if (tg && !look.hatHex) addBox(tg, 0.62, 1.45, 1.56, -0.78, 0.28, 0, getMat(0x22c55e, 0.65, 0.02));
    return;
  }

  if (kind === 'jake_dog') {
    addFace(cg, skinMat, 0x090b0f, null, { bigEyes: true, noBrows: true });
    for (const s of [-1, 1]) {
      addSphere(cg, 0.26, 0.76, 0.44, s * 0.20, skinMat, 0.8, 0.7, 0.9, false);
      addBox(cg, 0.36, 0.72, 0.18, 0.02, 0.48, s * 0.84, skinMat, s * 0.16, 0, 0);
    }
    if (look.hat != null) addCone(cg, 0.94, 0.86, 0.38, 0.06, 1.24, 0, getMat(look.hat, 0.6, 0), 0, 0, -0.08, 14);
    return;
  }

  if (kind === 'ice_king') {
    const whiteMat = getMat(0xf8fafc, 0.55, 0);
    addFace(cg, skinMat, 0x0f172a, whiteMat);
    addCone(cg, 0.14, 0.03, 0.62, 0.96, 0.52, 0, skinMat, 0, 0, -Math.PI / 2, 8);
    addLongFlowingHair(cg, whiteMat, 1.85, true);
    addDwarfLongBeard(cg, whiteMat, null, false, true);
    const crownMat = getMat(look.crown ?? 0xfacc15, 0.25, 0.72);
    addCone(cg, 0.86, 0.78, 0.62, 0, 1.26, 0, crownMat, 0, 0, 0, 14);
    for (const s of [-1, 0, 1]) {
      addCone(cg, 0.20, 0.02, 0.58, 0.34 - Math.abs(s) * 0.18, 1.76, s * 0.46, crownMat, 0, 0, 0, 8);
      addSphere(cg, 0.09, 0.78 - Math.abs(s) * 0.16, 1.32, s * 0.42, getMat(0xdc2626, 0.2, 0.2), 0.6, 1.2, 1, false);
    }
    return;
  }

  if (kind === 'penguin') {
    const blk = getMat(0x0f172a, 0.55, 0.05);
    const wht = getMat(0xf8fafc, 0.55, 0.02);
    setSkaterBareHead(blk);
    addSphere(cg, 0.68, 0.32, 0.54, 0, wht, 0.75, 0.92, 0.88, false);
    addCone(cg, 0.20, 0.03, 0.48, 0.96, 0.50, 0, getMat(0xf59e0b, 0.4, 0.1), 0, 0, -Math.PI / 2, 8);
    for (const s of [-1, 1]) addSphere(cg, 0.11, 0.78, 0.68, s * 0.26, blk, 0.6, 1, 1, false);
    return;
  }

  if (kind === 'lich_skull') {
    addFace(cg, skinMat, 0x84cc16, null, { noBrows: true });
    const hornMat = getMat(0x44403c, 0.65, 0.1);
    for (const s of [-1, 1]) {
      addCone(cg, 0.20, 0.05, 1.05, 0.08, 1.42, s * 0.68, hornMat, s * -0.58, 0, -0.22, 10);
    }
    if (look.crown != null) addCirclet(cg, getMat(look.crown, 0.35, 0.55), 1.04);
    if (look.hat != null) addCone(cg, 1.45, 0.82, 0.35, 0, 1.18, 0, getMat(look.hat, 0.75, 0), 0, 0, 0, 16);
    return;
  }

  // Humanoid / Alien / Star Trek / Medical / Ooo base face
  const eyeHex = kind === 'android' ? 0xfacc15 : (kind === 'vampire' ? 0xdc2626 : 0x1e293b);
  addFace(cg, skinMat, eyeHex, hairMat, { bigEyes: Boolean(look.bigEyes), noBrows: kind === 'changeling' || kind === 'lemon' });

  if (kind === 'glasses_bald') {
    const gMat = getMat(look.glasses ?? 0xbae6fd, 0.15, 0.2, { transparent: true, opacity: 0.72 });
    for (const s of [-1, 1]) addSphere(cg, 0.23, 0.82, 0.66, s * 0.26, gMat, 0.45, 1, 1, false);
  } else if (kind === 'vulcan' || kind === 'vampire' || kind === 'princess') {
    addPointedEars(cg, skinMat, kind === 'vulcan' ? 1.08 : 0.92);
  } else if (kind === 'ferengi') {
    for (const s of [-1, 1]) addSphere(cg, 0.46, 0.04, 0.62, s * 0.84, skinMat, 0.95, 1.15, 0.48);
  } else if (kind === 'klingon') {
    addBox(cg, 0.22, 0.38, 0.34, 0.76, 0.98, 0, getMat(0x5c361e, 0.6, 0));
  } else if (kind === 'cardassian') {
    addSphere(cg, 0.14, 0.82, 0.88, 0, skinMat, 0.5, 1.2, 0.8, false);
    for (const s of [-1, 1]) addBox(cg, 0.22, 0.52, 0.12, 0.52, 0.78, s * 0.64, skinMat);
  } else if (kind === 'borg' || kind === 'borg_human') {
    addBox(cg, 0.34, 0.36, 0.46, 0.66, 0.68, 0.28, getMat(0x334155, 0.3, 0.7));
    addSphere(cg, 0.12, 0.86, 0.68, 0.28, getMat(0x22c55e, 0.15, 0.1, { emissive: 0x16a34a, emissiveIntensity: 0.65 }), 0.6, 1, 1, false);
  } else if (kind === 'alien_horned') {
    for (const s of [-1, 1]) addCone(cg, 0.13, 0.02, 0.52, 0.28, 1.26, s * 0.46, getMat(0xe7e5e4, 0.4, 0.1), s * -0.25, 0, -0.2, 8);
  } else if (kind === 'unicorn') {
    addCone(cg, 0.12, 0.01, 0.82, 0.62, 1.42, 0, getMat(0xfef08a, 0.25, 0.4), 0, 0, -0.45, 8);
  } else if (kind === 'flame_elemental') {
    const flameMat = getMat(look.hair ?? 0xf97316, 0.2, 0, { emissive: look.hair ?? 0xea580c, emissiveIntensity: 0.45 });
    addCone(cg, 0.78, 0.08, 1.35, -0.04, 1.38, 0, flameMat, 0, 0, 0.12, 10);
  }

  // Hair styles
  if (hairMat && kind !== 'bald' && kind !== 'glasses_bald' && kind !== 'flame_elemental') {
    if (look.heartHair) {
      for (const s of [-1, 1]) addSphere(cg, 0.62, -0.06, 1.18, s * 0.42, hairMat, 1.0, 1.15, 0.95);
    } else if (kind === 'vampire' || kind === 'princess' || kind === 'klingon') {
      addLongFlowingHair(cg, hairMat, 1.75, true);
    } else if (look.spikyFront) {
      addSphere(cg, 0.85, -0.06, 0.80, 0, hairMat, 1.04, 0.92, 1.03);
      addCone(cg, 0.34, 0.06, 0.62, 0.64, 1.16, 0, hairMat, 0, 0, -0.58, 8);
    } else {
      addCollarHair(cg, hairMat);
    }
  }

  if (look.beard && hairMat) addTrimmedBeard(cg, hairMat);
  if (look.mustache && hairMat) addBox(cg, 0.22, 0.12, 0.54, 0.80, 0.40, 0, hairMat);
  if (look.bandana != null) addCone(cg, 0.89, 0.89, 0.24, -0.01, 0.92, 0, getMat(look.bandana, 0.55, 0.05), 0, 0, 0, 16);
  if (look.crown != null) addCirclet(cg, getMat(look.crown, 0.26, 0.72), 1.02);
  if (look.hat != null) {
    const hMat = getMat(look.hat, 0.68, 0.04);
    addCone(cg, 1.42, 0.84, 0.16, -0.02, 1.12, 0, hMat, 0, 0, 0, 16);
    addCone(cg, 0.78, 0.14, 1.15, -0.08, 1.68, 0, hMat, 0, 0, 0.12, 14);
  }
}

// ============================================================================
// Far-Side Arena Coaches' Bench & 17 Legendary Middle-Earth Coach Sculptors
// ============================================================================
function createCoachBannerDecal(maxAnisotropy) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(4, maxAnisotropy || 4);

  const geo = new THREE.PlaneGeometry(16.5, 4.1);
  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    toneMapped: false,
    side: THREE.DoubleSide
  });
  const mesh = new THREE.Mesh(geo, mat);
  return { canvas, ctx, texture, mesh, lastKey: '' };
}

function updateCoachBannerCanvas(banner, coachName, teamName, hexStr) {
  const key = `${coachName}|${teamName}|${hexStr}`;
  if (banner.lastKey === key) return;
  banner.lastKey = key;

  const { canvas, ctx, texture } = banner;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Rounded dark broadcast nameplate with team-color accent bar
  ctx.fillStyle = 'rgba(9, 17, 31, 0.88)';
  ctx.strokeStyle = hexStr || '#fbbf24';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(8, 8, canvas.width - 16, canvas.height - 16, 18);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 24px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${String(teamName || '').toUpperCase()} BENCH`, canvas.width / 2, 44);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '900 34px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.fillText(`COACH: ${String(coachName || 'HEAD COACH').toUpperCase()}`, canvas.width / 2, 92);

  texture.needsUpdate = true;
}

export function buildCoachFigure(coachNameRaw, teamPrimaryHex = 0x3b82f6) {
  const key = normalizeCharKey(coachNameRaw);
  const root = new THREE.Group(); // Local +X = Forward, +Y = Up, ±Z = Left/Right
  const body = new THREE.Group();
  body.name = 'CoachBody';
  root.add(body);

  const headPiv = new THREE.Group();
  headPiv.name = 'CoachHead';
  body.add(headPiv);

  const armL = new THREE.Group();
  armL.name = 'CoachArmL';
  body.add(armL);
  const armR = new THREE.Group();
  armR.name = 'CoachArmR';
  body.add(armR);

  const skinFair  = getMat(0xf2c6a6, 0.52, 0);
  const skinRuddy = getMat(0xe8b08e, 0.55, 0);
  const silver    = getMat(0xdbe4ef, 0.25, 0.72);
  const gold      = getMat(0xd8a328, 0.25, 0.72);
  const ironBlack = getMat(0x14161c, 0.32, 0.68);
  const voidBlack = getMat(0x050608, 0.90, 0.0);
  const woodStaff = getMat(0x4a2e16, 0.72, 0.02);

  // Helper to build standard robed / costumed humanoid coach base
  const buildHumanoidCoach = ({
    scale = 1.0,
    width = 1.0,
    robeHex = teamPrimaryHex,
    cloakHex = null,
    skinMat = skinFair
  }) => {
    root.scale.set(scale, scale, scale * width);
    const robeMat = getMat(robeHex, 0.68, 0.04);
    // Lower robe / coat skirt & torso
    addCone(body, 1.32, 0.96, 2.85, 0, 1.42, 0, robeMat, 0, 0, 0, 16);
    addBox(body, 1.46, 2.35, 2.35, 0.08, 3.65, 0, robeMat);
    if (cloakHex !== null) {
      addBox(body, 0.42, 3.85, 2.52, -0.68, 2.85, 0, getMat(cloakHex, 0.74, 0.03), 0, 0, 0.08);
    }
    headPiv.position.set(0.16, 4.92, 0);
    if (skinMat) {
      addSphere(headPiv, 0.80, 0, 0.58, 0, skinMat, 1.02, 1.06, 0.96);
    }
    armL.position.set(0.12, 4.45, -1.36);
    armR.position.set(0.12, 4.45, 1.36);
    addCone(armL, 0.38, 0.34, 1.65, 0.28, -0.62, -0.15, robeMat, 0, 0, -0.35, 12);
    addCone(armR, 0.38, 0.34, 1.65, 0.28, -0.62, 0.15, robeMat, 0, 0, -0.35, 12);
  };

  const addWizardHat = (hatHex) => {
    const hatMat = getMat(hatHex, 0.72, 0.02);
    // Wide wizard brim + tall slightly tilted pointed cone!
    addCone(headPiv, 1.78, 0.92, 0.18, -0.02, 1.16, 0, hatMat, 0, 0, -0.06, 20);
    addCone(headPiv, 0.88, 0.06, 2.15, -0.14, 2.24, 0, hatMat, 0, 0, 0.18, 16);
  };

  const addStaff = (staffMat, crystalHex = null) => {
    addCone(armR, 0.11, 0.13, 5.4, 0.58, -0.45, 0.25, staffMat, 0, 0, -0.08, 10);
    if (crystalHex !== null) {
      addSphere(armR, 0.28, 0.78, 2.28, 0.25, getMat(crystalHex, 0.15, 0.1, { emissiveOnly: true }), 1, 1.3, 1, false);
    }
  };

  // 1. GANDALF THE GREY (Dale)
  if (key.includes('gandalf')) {
    buildHumanoidCoach({ scale: 1.06, robeHex: 0x64748b, cloakHex: 0x475569 });
    const beard = getMat(0xcbd5e1, 0.55, 0);
    addFace(headPiv, skinFair, 0x1e293b, beard);
    addLongFlowingHair(headPiv, beard, 1.75, true);
    addDwarfLongBeard(headPiv, beard, null, false, false);
    addWizardHat(0x526071);
    addStaff(woodStaff, 0xe0f2fe);
    return { root, body, headPiv, armL, armR };
  }

  // 2. SARUMAN THE WHITE (Lothlorien)
  if (key.includes('saruman')) {
    buildHumanoidCoach({ scale: 1.07, robeHex: 0xf1f5f9, cloakHex: 0xe2e8f0 });
    const whiteHair = getMat(0xf8fafc, 0.42, 0.04);
    addFace(headPiv, skinFair, 0x111827, getMat(0x334155, 0.5, 0));
    addLongFlowingHair(headPiv, whiteHair, 2.05, true);
    addDwarfLongBeard(headPiv, whiteHair, null, false, false);
    addStaff(ironBlack, 0xf8fafc);
    return { root, body, headPiv, armL, armR };
  }

  // 3. RADAGAST THE BROWN (Mirkwood)
  if (key.includes('radagast')) {
    buildHumanoidCoach({ scale: 1.02, robeHex: 0x5c3a21, cloakHex: 0x3f2817, skinMat: skinRuddy });
    const radBeard = getMat(0x8a7968, 0.65, 0);
    addFace(headPiv, skinRuddy, 0x1e293b, radBeard);
    addDwarfLongBeard(headPiv, radBeard, null, true, true);
    // Crooked brown ear-flapped wizard hat + green feather!
    const hatBr = getMat(0x4a2c16, 0.78, 0);
    addCone(headPiv, 1.32, 0.82, 0.22, 0, 1.12, 0, hatBr, 0, 0, 0, 16);
    addCone(headPiv, 0.84, 0.14, 1.65, -0.18, 1.96, 0.12, hatBr, 0.18, 0, 0.26, 14);
    for (const s of [-1, 1]) addBox(headPiv, 0.44, 0.78, 0.18, 0.08, 0.68, s * 0.84, hatBr);
    addStaff(woodStaff, 0x86efac);
    return { root, body, headPiv, armL, armR };
  }

  // 4 & 5. ALATAR & PALLANDO — THE BLUE WIZARDS (Moria & Lake-Town)
  if (key.includes('alatar') || key.includes('pallando')) {
    const isAlatar = key.includes('alatar');
    const robeCol = isAlatar ? 0x1d4ed8 : 0x0f766e;
    const hatCol  = isAlatar ? 0x1e40af : 0x115e59;
    buildHumanoidCoach({ scale: 1.05, robeHex: robeCol, cloakHex: hatCol });
    const bMat = getMat(isAlatar ? 0xdbeafe : 0x94a3b8, 0.5, 0);
    addFace(headPiv, skinFair, 0x1e293b, bMat);
    addLongFlowingHair(headPiv, bMat, 1.7, false);
    addDwarfLongBeard(headPiv, bMat, gold, !isAlatar, false);
    addWizardHat(hatCol);
    addStaff(woodStaff, 0x38bdf8);
    return { root, body, headPiv, armL, armR };
  }

  // 6. GALADRIEL — LADY OF LIGHT (Erebor)
  if (key.includes('galadriel')) {
    const skinElf = getMat(0xf8dac4, 0.44, 0);
    buildHumanoidCoach({ scale: 1.04, width: 0.84, robeHex: 0xf8fafc, cloakHex: 0xe0f2fe, skinMat: skinElf });
    const galGold = getMat(0xf6dc7a, 0.36, 0.08);
    addFace(headPiv, skinElf, 0x2563eb, galGold);
    addPointedEars(headPiv, skinElf);
    addLongFlowingHair(headPiv, galGold, 2.45, true);
    addCirclet(headPiv, silver, 0.98);
    // Glowing Phial of Earendil!
    addSphere(armR, 0.24, 0.62, -1.18, 0.18, getMat(0xe0f2fe, 0.1, 0, { emissiveOnly: true }), 0.8, 1.3, 0.8, false);
    return { root, body, headPiv, armL, armR };
  }

  // 7. CIRDAN THE SHIPWRIGHT — THE BEARDED ELF LORD (Rivendell)
  if (key.includes('cirdan')) {
    const skinElf = getMat(0xf4cfb6, 0.46, 0);
    buildHumanoidCoach({ scale: 1.08, width: 0.92, robeHex: 0x475569, cloakHex: 0x334155, skinMat: skinElf });
    const cirSilver = getMat(0xe2e8f0, 0.36, 0.08);
    addFace(headPiv, skinElf, 0x38bdf8, cirSilver);
    addPointedEars(headPiv, skinElf);
    addCirclet(headPiv, silver, 0.96);
    addLongFlowingHair(headPiv, cirSilver, 2.15, true);
    addDwarfLongBeard(headPiv, cirSilver, silver, false, false);
    return { root, body, headPiv, armL, armR };
  }

  // 8. GWAIHIR THE WINDLORD — LORD OF THE GREAT EAGLES (Rohan)
  if (key.includes('gwaihir')) {
    root.scale.set(1.18, 1.18, 1.18);
    const plumeDark = getMat(0x4a2e16, 0.68, 0.04);
    const plumeGold = getMat(0x926024, 0.56, 0.06);
    const beakGold  = getMat(0xf59e0b, 0.30, 0.25);
    // Perched Great Eagle feathered body & golden breast
    addCone(body, 1.48, 1.12, 3.65, -0.12, 2.15, 0, plumeDark, 0, 0, -0.12, 16);
    addSphere(body, 1.24, 0.28, 3.05, 0, plumeGold, 0.95, 1.35, 1.05);
    // Talons gripping the bench!
    for (const s of [-1, 1]) addBox(body, 0.72, 0.26, 0.52, 0.55, 0.22, s * 0.68, beakGold);
    // Eagle Head, fierce amber eyes & hooked golden beak!
    headPiv.position.set(0.32, 4.65, 0);
    addSphere(headPiv, 0.88, 0, 0.56, 0, plumeGold, 1.18, 1.02, 0.98);
    addCone(headPiv, 0.38, 0.04, 1.05, 1.16, 0.42, 0, beakGold, 0, 0, -1.32, 12);
    for (const s of [-1, 1]) {
      addSphere(headPiv, 0.13, 0.68, 0.68, s * 0.44, getMat(0xfbbf24, 0.15, 0), 1, 1, 1, false);
      addBox(headPiv, 0.78, 0.22, 0.18, -0.45, 0.98, s * 0.35, plumeDark, 0, 0, 0.35);
    }
    // Majestic folded/half-spread Great Eagle Wings on armL & armR!
    armL.position.set(-0.08, 3.85, -1.25);
    armR.position.set(-0.08, 3.85, 1.25);
    addBox(armL, 1.45, 2.85, 0.32, -0.25, -0.25, -0.42, plumeDark, -0.28, 0.18, 0.12);
    addBox(armR, 1.45, 2.85, 0.32, -0.25, -0.25, 0.42, plumeDark, 0.28, -0.18, 0.12);
    return { root, body, headPiv, armL, armR };
  }

  // 9. TREEBEARD / FANGORN THE ENT (Iron Hills)
  if (key.includes('treebeard')) {
    root.scale.set(1.26, 1.32, 1.24);
    const bark = getMat(0x4a3525, 0.88, 0.0);
    const moss = getMat(0x3f6212, 0.80, 0.0);
    const leaf = getMat(0x4d7c0f, 0.72, 0.0);
    // Towering gnarled tree-trunk torso & bark shoulders
    addCone(body, 1.35, 1.18, 4.45, 0, 2.22, 0, bark, 0, 0, 0, 12);
    headPiv.position.set(0.14, 4.55, 0);
    // Tall wooden Ent head + glowing amber eyes + mossy twig beard!
    addCone(headPiv, 0.96, 1.06, 2.05, 0, 0.92, 0, bark, 0, 0, 0, 10);
    for (const s of [-1, 1]) {
      addSphere(headPiv, 0.16, 0.88, 0.96, s * 0.34, getMat(0xf59e0b, 0.2, 0, { emissiveOnly: true }), 1, 1, 1, false);
      // Leafy branches sprouting from Treebeard's crown!
      addCone(headPiv, 0.14, 0.05, 1.65, -0.12, 2.45, s * 0.68, bark, s * 0.45, 0, 0.15, 8);
      addSphere(headPiv, 0.72, -0.16, 3.12, s * 1.05, leaf, 1.1, 0.85, 1.15);
    }
    addSphere(headPiv, 0.78, -0.22, 3.35, 0, moss, 1.1, 0.85, 1.2);
    addDwarfLongBeard(headPiv, moss, null, true, true);
    armL.position.set(0.05, 4.15, -1.35);
    armR.position.set(0.05, 4.15, 1.35);
    addCone(armL, 0.26, 0.34, 2.15, 0.22, -0.85, -0.18, bark, 0, 0, -0.25, 8);
    addCone(armR, 0.26, 0.34, 2.15, 0.22, -0.85, 0.18, bark, 0, 0, -0.25, 8);
    return { root, body, headPiv, armL, armR };
  }

  // 10. BEORN — GIANT BEAR SKIN-CHANGER (Michel Delving)
  if (key.includes('beorn')) {
    const bearHair = getMat(0x26170c, 0.68, 0);
    buildHumanoidCoach({ scale: 1.22, width: 1.22, robeHex: 0x5c4028, cloakHex: 0x26170c, skinMat: skinRuddy });
    addFace(headPiv, skinRuddy, 0x1e293b, bearHair);
    // Wild towering swept-back bear-mane hair & huge connected beard!
    addBox(headPiv, 1.18, 0.96, 1.68, -0.18, 1.18, 0, bearHair, 0, 0, 0.24);
    addBox(headPiv, 0.68, 1.65, 1.72, -0.66, 0.18, 0, bearHair);
    addDwarfLongBeard(headPiv, bearHair, null, false, true);
    return { root, body, headPiv, armL, armR };
  }

  // 11. SAURON — THE DARK LORD (Thorin's Hall)
  if (key.includes('sauron') && !key.includes('mouth')) {
    buildHumanoidCoach({ scale: 1.24, width: 1.10, robeHex: 0x181a20, cloakHex: 0x090a0d, skinMat: null });
    // Black-iron spiked plate pauldrons + towering 6-spiked Morgul Helm + fiery glowing visor slit!
    for (const s of [-1, 1]) {
      addSphere(body, 0.72, 0.08, 4.65, s * 1.48, ironBlack, 1.1, 0.68, 1.05);
      addCone(body, 0.12, 0.02, 0.62, 0.08, 5.18, s * 1.65, ironBlack, s * 0.35, 0, 0, 6);
    }
    addCone(headPiv, 0.88, 0.68, 1.55, 0, 0.82, 0, ironBlack, 0, 0, 0, 10);
    addBox(headPiv, 0.18, 0.14, 0.92, 0.82, 0.78, 0, getMat(0xf97316, 0.1, 0, { emissiveOnly: true }), 0, 0, 0, false);
    for (const zOff of [-0.62, -0.36, -0.12, 0.12, 0.36, 0.62]) {
      const h = 1.35 - Math.abs(zOff) * 0.55;
      addCone(headPiv, 0.11, 0.015, h, 0.28 - Math.abs(zOff) * 0.3, 1.55 + h * 0.42, zOff, ironBlack, 0, 0, 0, 6);
    }
    // Black Iron Mace of Sauron!
    addCone(armR, 0.11, 0.13, 3.8, 0.58, 0.15, 0.25, ironBlack, 0, 0, -0.12, 8);
    addSphere(armR, 0.52, 0.76, 2.08, 0.25, ironBlack, 0.9, 1.3, 0.9);
    return { root, body, headPiv, armL, armR };
  }

  // 12. WITCH-KING OF ANGMAR (Lindon)
  if (key.includes('witchking')) {
    buildHumanoidCoach({ scale: 1.14, robeHex: 0x0f1117, cloakHex: 0x07080c, skinMat: voidBlack });
    addRangerHood(headPiv, getMat(0x0b0d12, 0.88, 0));
    // Towering silver-steel jagged Angmar Crown & flared flared cheek/brow plates over void face!
    addBox(headPiv, 0.98, 0.28, 1.62, 0.36, 0.96, 0, silver);
    addBox(headPiv, 0.22, 0.72, 0.24, 0.92, 0.62, 0, silver);
    for (const zOff of [-0.58, -0.28, 0, 0.28, 0.58]) {
      const sh = zOff === 0 ? 1.45 : 1.05;
      addCone(headPiv, 0.11, 0.015, sh, 0.42 - Math.abs(zOff) * 0.35, 1.52, zOff, silver, 0, 0, 0, 6);
    }
    return { root, body, headPiv, armL, armR };
  }

  // 13. KHAMUL THE EASTERLING — SECOND OF THE NAZGUL (Osgiliath)
  if (key.includes('khamul')) {
    buildHumanoidCoach({ scale: 1.10, robeHex: 0x7f1d1d, cloakHex: 0x090b10, skinMat: voidBlack });
    addRangerHood(headPiv, getMat(0x11131a, 0.85, 0));
    // Ornate golden-horned Easterling armor helm & pauldrons over Nazgul void!
    addBox(headPiv, 0.96, 0.28, 1.68, 0.36, 0.94, 0, gold);
    for (const s of [-1, 1]) {
      addCone(headPiv, 0.16, 0.02, 1.15, 0.22, 1.38, s * 0.92, gold, s * 0.52, 0, -0.18, 8);
      addSphere(body, 0.64, 0.08, 4.55, s * 1.42, gold, 1.1, 0.58, 1.0);
    }
    return { root, body, headPiv, armL, armR };
  }

  // 14. KING OF THE DEAD — SPECTRAL OATHBREAKER (Hobbiton)
  if (key.includes('kingofthedead')) {
    const ghostRobe = getMat(0x34d399, 0.3, 0, { transparent: true, opacity: 0.74, emissive: 0x10b981, emissiveIntensity: 0.55 });
    const ghostBone = getMat(0xa7f3d0, 0.25, 0, { emissive: 0x34d399, emissiveIntensity: 0.65 });
    root.scale.set(1.08, 1.08, 1.02);
    addCone(body, 1.36, 0.96, 2.9, 0, 1.45, 0, ghostRobe, 0, 0, 0, 16);
    addBox(body, 1.44, 2.35, 2.32, 0.08, 3.65, 0, ghostRobe);
    headPiv.position.set(0.16, 4.92, 0);
    addSphere(headPiv, 0.78, 0, 0.58, 0, ghostBone, 1.0, 1.08, 0.92);
    for (const s of [-1, 1]) {
      addSphere(headPiv, 0.14, 0.72, 0.66, s * 0.26, getMat(0xecfdf5, 0.1, 0, { emissiveOnly: true }), 1, 1, 1, false);
    }
    addLongFlowingHair(headPiv, ghostBone, 1.65, false);
    addCirclet(headPiv, getMat(0x6ee7b7, 0.3, 0.5), 1.02);
    armL.position.set(0.12, 4.45, -1.36);
    armR.position.set(0.12, 4.45, 1.36);
    addCone(armL, 0.36, 0.32, 1.6, 0.28, -0.62, -0.15, ghostRobe, 0, 0, -0.35, 12);
    addCone(armR, 0.36, 0.32, 1.6, 0.28, -0.62, 0.15, ghostRobe, 0, 0, -0.35, 12);
    return { root, body, headPiv, armL, armR };
  }

  // 15. WILL WHITFOOT — PORTLY MAYOR OF MICHEL DELVING (Minas Tirith)
  if (key.includes('whitfoot')) {
    buildHumanoidCoach({ scale: 0.74, width: 1.32, robeHex: 0x1e3a5f, cloakHex: 0x7f1d1d, skinMat: skinFair });
    const whiteWhiskers = getMat(0xf1f5f9, 0.5, 0);
    addFace(headPiv, skinFair, 0x1e293b, whiteWhiskers);
    for (const s of [-1, 1]) addSphere(headPiv, 0.36, 0.38, 0.28, s * 0.68, whiteWhiskers);
    // Mayor's Top-Hat + Gold Chain of Office!
    const topHat = getMat(0x1e293b, 0.55, 0.1);
    addCone(headPiv, 1.22, 1.22, 0.14, 0, 1.12, 0, topHat, 0, 0, 0, 18);
    addCone(headPiv, 0.78, 0.84, 1.18, 0, 1.72, 0, topHat, 0, 0, 0, 18);
    addCirclet(body, gold, 4.55);
    return { root, body, headPiv, armL, armR };
  }

  // 16. GAFFER GAMGEE — SHIRE GARDENER (Breeland)
  if (key.includes('gaffer') || key.includes('gamgee')) {
    buildHumanoidCoach({ scale: 0.72, width: 1.12, robeHex: 0x785532, cloakHex: 0x4d6b3c, skinMat: skinRuddy });
    const greyCurls = getMat(0x9ca3af, 0.58, 0);
    addFace(headPiv, skinRuddy, 0x1e293b, greyCurls);
    addHobbitCurls(headPiv, greyCurls, skinRuddy);
    // Wide-brimmed Shire straw gardener's hat!
    const straw = getMat(0xd9b96b, 0.78, 0);
    addCone(headPiv, 1.56, 0.82, 0.18, 0, 1.14, 0, straw, 0, 0, 0, 18);
    addCone(headPiv, 0.82, 0.72, 0.62, 0, 1.48, 0, straw, 0, 0, 0, 18);
    return { root, body, headPiv, armL, armR };
  }

  // 17. MR. GRUBB — BUCKLAND HOBBIT ELDER (Buckland)
  if (key.includes('grubb')) {
    buildHumanoidCoach({ scale: 0.73, width: 1.08, robeHex: 0x3f3224, cloakHex: 0x27201a, skinMat: skinFair });
    const brGrey = getMat(0x6b5b4d, 0.55, 0);
    addFace(headPiv, skinFair, 0x1e293b, brGrey);
    addHobbitCurls(headPiv, brGrey, skinFair);
    // Gold spectacles!
    for (const s of [-1, 1]) addBox(headPiv, 0.08, 0.24, 0.28, 0.82, 0.64, s * 0.26, gold, 0, 0, 0, false);
    return { root, body, headPiv, armL, armR };
  }

  // 18. TOM BOMBADIL — MERRY MASTER OF WOOD, WATER & HILL (Luxury Suite VIP!)
  if (key.includes('bombadil') || key === 'tom') {
    buildHumanoidCoach({ scale: 0.96, width: 1.14, robeHex: 0x0284c7, cloakHex: 0x1d4ed8, skinMat: skinRuddy });
    const brBeard = getMat(0x5c3a21, 0.58, 0);
    addFace(headPiv, skinRuddy, 0x1e3a8a, brBeard);
    addDwarfLongBeard(headPiv, brBeard, null, false, true);
    const hatTan = getMat(0xb45309, 0.65, 0);
    addCone(headPiv, 1.58, 0.92, 0.18, 0, 1.14, 0, hatTan, 0, 0, -0.05, 18);
    addCone(headPiv, 0.88, 0.42, 1.25, -0.06, 1.72, 0, hatTan, 0, 0, 0.12, 16);
    addBox(headPiv, 0.14, 1.15, 0.28, -0.10, 2.25, 0.68, getMat(0x38bdf8, 0.3, 0), 0.25, 0, 0);
    return { root, body, headPiv, armL, armR };
  }

  // 19. GOLDBERRY — DAUGHTER OF THE RIVER (Luxury Suite VIP!)
  if (key.includes('goldberry')) {
    const skinElf = getMat(0xf8dac4, 0.44, 0);
    buildHumanoidCoach({ scale: 0.98, width: 0.86, robeHex: 0x10b981, cloakHex: 0x047857, skinMat: skinElf });
    const goldHair = getMat(0xfacc15, 0.36, 0.08);
    addFace(headPiv, skinElf, 0x059669, goldHair);
    addLongFlowingHair(headPiv, goldHair, 2.35, true);
    addCirclet(headPiv, getMat(0xfef08a, 0.3, 0.2), 0.98);
    return { root, body, headPiv, armL, armR };
  }

  // 20. LOBELIA SACKVILLE-BAGGINS (Luxury Suite VIP!)
  if (key.includes('lobelia')) {
    buildHumanoidCoach({ scale: 0.72, width: 1.02, robeHex: 0x6b21a8, cloakHex: 0x4c1d95, skinMat: skinFair });
    const bunHair = getMat(0x64748b, 0.55, 0);
    addFace(headPiv, skinFair, 0x1e293b, bunHair);
    addSphere(headPiv, 0.48, -0.45, 1.12, 0, bunHair);
    addCone(armR, 0.09, 0.18, 2.8, 0.48, -0.55, 0.2, getMat(0x3b0764, 0.6, 0), 0, 0, -0.1, 8);
    return { root, body, headPiv, armL, armR };
  }

  // 21. BARLIMAN BUTTERBUR / FARMER MAGGOT (Tavern & Shire VIPs with Frothy Ale Mugs!)
  if (key.includes('butterbur') || key.includes('maggot')) {
    const isMaggot = key.includes('maggot');
    buildHumanoidCoach({
      scale: isMaggot ? 0.75 : 1.0,
      width: 1.24,
      robeHex: isMaggot ? 0x4d7c0f : 0x7c2d12,
      cloakHex: 0xfef3c7,
      skinMat: skinRuddy
    });
    const whiskers = getMat(0x57534e, 0.6, 0);
    addFace(headPiv, skinRuddy, 0x1e293b, whiskers);
    addCollarHair(headPiv, whiskers);
    addCone(armR, 0.28, 0.28, 0.65, 0.55, -1.15, 0.22, getMat(0x92400e, 0.6, 0.1), 0, 0, 0, 10);
    addSphere(armR, 0.28, 0.55, -0.80, 0.22, getMat(0xffffff, 0.4, 0));
    return { root, body, headPiv, armL, armR };
  }

  // 22. OFF-DUTY MEHL STAR PLAYERS IN LUXURY SUITES (Thorin, Gimli, Dwalin, Legolas, Elrond, Azog!)
  if (key.includes('thorin') || key.includes('gimli') || key.includes('dwalin')) {
    const isGimli = key.includes('gimli');
    buildHumanoidCoach({ scale: 0.86, width: 1.28, robeHex: isGimli ? 0x7f1d1d : 0x1e3a8a, cloakHex: 0x1e293b, skinMat: skinRuddy });
    const bCol = getMat(isGimli ? 0x9a3412 : 0x1e293b, 0.55, 0);
    addFace(headPiv, skinRuddy, 0x1e293b, bCol);
    addDwarfLongBeard(headPiv, bCol, gold, true, false);
    if (key.includes('thorin')) addCirclet(headPiv, silver, 0.96);
    return { root, body, headPiv, armL, armR };
  }
  if (key.includes('legolas') || key.includes('elrond')) {
    const skinElf = getMat(0xf8dac4, 0.44, 0);
    const isLeg = key.includes('legolas');
    buildHumanoidCoach({ scale: 1.04, width: 0.88, robeHex: isLeg ? 0x166534 : 0x1e3a8a, cloakHex: 0x334155, skinMat: skinElf });
    const hMat = getMat(isLeg ? 0xfde047 : 0x291d12, 0.4, 0);
    addFace(headPiv, skinElf, 0x1d4ed8, hMat);
    addPointedEars(headPiv, skinElf);
    addLongFlowingHair(headPiv, hMat, 2.15, true);
    if (!isLeg) addCirclet(headPiv, silver, 0.96);
    return { root, body, headPiv, armL, armR };
  }
  if (key.includes('azog') || key.includes('bolg')) {
    const orcSkin = getMat(0xcbd5e1, 0.58, 0);
    buildHumanoidCoach({ scale: 1.12, width: 1.18, robeHex: 0x450a0a, cloakHex: 0x18181b, skinMat: orcSkin });
    addFace(headPiv, orcSkin, 0xfbbf24, ironBlack);
    return { root, body, headPiv, armL, armR };
  }

  // Fallback generic Middle-earth Coach in team coat
  buildHumanoidCoach({ scale: 1.0, robeHex: teamPrimaryHex, cloakHex: 0x1e293b });
  addFace(headPiv, skinFair, 0x1e293b, getMat(0x475569, 0.5, 0));
  addCollarHair(headPiv, getMat(0x334155, 0.5, 0));
  return { root, body, headPiv, armL, armR };
}

function createSmallStatusSign(maxAnisotropy = 4, widthUnits = 15.5, heightUnits = 3.0) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 104;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  const geo = new THREE.PlaneGeometry(widthUnits, heightUnits);
  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    side: THREE.DoubleSide
  });
  const mesh = new THREE.Mesh(geo, mat);
  return { canvas, ctx, texture, mesh, lastKey: '' };
}

function updateSmallStatusSign(sign, topLine, mainLine, borderHex = '#f59e0b', bgRgba = 'rgba(9, 17, 31, 0.90)') {
  const key = `${topLine}|${mainLine}|${borderHex}|${bgRgba}`;
  if (sign.lastKey === key) return;
  sign.lastKey = key;

  const { canvas, ctx, texture } = sign;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = bgRgba;
  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(6, 6, canvas.width - 12, canvas.height - 12, 16);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '700 20px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.fillText(topLine, canvas.width / 2, 36);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 28px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.fillText(mainLine, canvas.width / 2, 76);
  texture.needsUpdate = true;
}

export function createCoachesBenchController(scene, maxAnisotropy = 4) {
  const benchRoot = new THREE.Group();
  benchRoot.name = 'FarSideCoachesBenches';
  scene.add(benchRoot);

  const platformMat = getMat(0x162136, 0.80, 0.12);
  const woodBenchMat = getMat(0x6b4423, 0.65, 0.05);
  const railMat = getMat(0x334155, 0.45, 0.55);
  const sinBinTrimMat = getMat(0xf59e0b, 0.40, 0.25);
  const sinBinGlassMat = getMat(0xbae6fd, 0.12, 0.10, { transparent: true, opacity: 0.22 });

  const slots = {};
  for (const [side, benchX] of [['left', 76], ['right', 124]]) {
    const grp = new THREE.Group();
    grp.position.set(benchX, 0, -5.0);
    benchRoot.add(grp);

    // Raised bench deck & wooden coach bench right behind the far-side glass (z = -0.62)
    addBox(grp, 22.0, 2.2, 6.2, 0, 1.1, 0, platformMat);
    addBox(grp, 16.5, 1.15, 1.8, 0, 2.75, -0.9, woodBenchMat);
    // Side & back safety rails
    addBox(grp, 22.0, 3.4, 0.35, 0, 3.8, -2.95, railMat);
    for (const sx of [-10.8, 10.8]) {
      addBox(grp, 0.35, 3.4, 6.2, sx, 3.8, 0, railMat);
    }

    // Floating broadcast nameplate sign cleanly above tall wizard hats, Sauron spikes & Treebeard branches
    const banner = createCoachBannerDecal(maxAnisotropy);
    banner.mesh.name = 'CoachBanner';
    banner.mesh.position.set(0, 14.2, -3.2);
    grp.add(banner.mesh);

    // Coach character mount facing +Z (rotation.y = -Math.PI / 2 maps local +X forward -> world +Z toward the ice!)
    const figureMount = new THREE.Group();
    figureMount.name = 'CoachFigureMount';
    figureMount.position.set(0, 2.2, 0.25);
    figureMount.rotation.y = -Math.PI / 2;
    grp.add(figureMount);

    slots[side] = {
      group: grp,
      benchX,
      banner,
      figureMount,
      rig: null,
      sig: '',
      animClock: side === 'left' ? 0 : 1.7
    };
  }

  // Dual Center-Ice Penalty Boxes ("Sin Bin") at x = 94 (Away) & x = 106 (Home), z = -4.2
  const penaltyBoxGroup = new THREE.Group();
  penaltyBoxGroup.name = 'CenterPenaltyBoxes';
  penaltyBoxGroup.position.set(100, 0, -4.3);
  benchRoot.add(penaltyBoxGroup);

  addBox(penaltyBoxGroup, 22.4, 1.55, 6.0, 0, 0.775, 0, platformMat);
  addBox(penaltyBoxGroup, 22.4, 0.24, 0.36, 0, 1.65, 2.82, sinBinTrimMat);
  // Away & Home wooden sin-bin seats
  addBox(penaltyBoxGroup, 8.2, 1.05, 1.6, -6.0, 2.05, -1.35, woodBenchMat);
  addBox(penaltyBoxGroup, 8.2, 1.05, 1.6, 6.0, 2.05, -1.35, woodBenchMat);
  // Back rail + side rails + center divider between Away & Home sin bins
  addBox(penaltyBoxGroup, 22.4, 3.2, 0.32, 0, 3.15, -2.85, railMat);
  for (const px of [-11.0, 0.0, 11.0]) {
    addBox(penaltyBoxGroup, 0.30, 3.2, 5.8, px, 3.15, 0, railMat);
  }

  // Transparent glass enclosure on back & divider (kept separate from opaque merge)
  const glassWrap = new THREE.Group();
  glassWrap.name = 'PenaltyBoxGlass';
  addBox(glassWrap, 22.0, 3.8, 0.14, 0, 6.4, -2.85, sinBinGlassMat, 0, 0, 0, false);
  addBox(glassWrap, 0.14, 3.8, 5.6, 0, 6.4, 0, sinBinGlassMat, 0, 0, 0, false);
  penaltyBoxGroup.add(glassWrap);

  const penSign = createSmallStatusSign(maxAnisotropy, 16.5, 3.1);
  penSign.mesh.name = 'PenaltyBoxBanner';
  penSign.mesh.position.set(0, 11.2, -3.0);
  updateSmallStatusSign(penSign, 'CENTER ICE OFFICIAL BOOTH', 'PENALTY BOXES', '#64748b');
  penaltyBoxGroup.add(penSign.mesh);

  // Merge static platforms, wooden seats & steel rails into minimal draw calls
  mergeStaticLeafMeshes(
    benchRoot,
    new Set(['CoachFigureMount', 'PenaltyBoxGlass']),
    new Set(['CoachBanner', 'PenaltyBoxBanner'])
  );

  const coachBodyStop = new Set(['CoachHead', 'CoachArmL', 'CoachArmR']);

  function update(state, dt) {
    if (!state || !state.matchup) return;
    if (state.isLockerRoomShot) {
      benchRoot.visible = false;
      return;
    }
    benchRoot.visible = true;

    // Update Penalty Box overhead sign dynamically when anyone is in the box or delayed penalty is active
    const boxPlayers = Array.isArray(state.players)
      ? state.players.filter(p => p.penaltyState === 'box' && p.penaltyClock > 0)
      : [];
    if (boxPlayers.length > 0) {
      const bp = boxPlayers[0];
      const rem = Math.max(0, Math.ceil(bp.penaltyClock));
      const mm = Math.floor(rem / 60);
      const ss = String(rem % 60).padStart(2, '0');
      updateSmallStatusSign(
        penSign,
        `SIN BIN • ${(bp.penaltyCall || 'MINOR').toUpperCase()}`,
        `${bp.name.toUpperCase()} (${mm}:${ss})`,
        '#f59e0b',
        'rgba(69, 26, 3, 0.92)'
      );
    } else if (state.delayedPenalty) {
      const dpObj = state.players && state.players.find(p => p.id === state.delayedPenalty.playerId);
      updateSmallStatusSign(
        penSign,
        '✋ DELAYED PENALTY SIGNALED',
        `${dpObj ? dpObj.name.toUpperCase() : 'INFRACTION'} — ${state.delayedPenalty.callName.toUpperCase()}`,
        '#fbbf24',
        'rgba(69, 26, 3, 0.90)'
      );
    } else {
      updateSmallStatusSign(penSign, 'CENTER ICE OFFICIAL BOOTH', 'PENALTY BOXES', '#475569');
    }

    for (const side of ['left', 'right']) {
      const slot = slots[side];
      const teamKey = state.matchup[side] || (side === 'left' ? 'blue' : 'red');
      const pal = getSideJerseyPalette(state, side) || TEAM_PALETTES[teamKey] || TEAM_PALETTES.blue;
      const teamName = (state.teamNames && state.teamNames[side]) || pal.label || teamKey;
      const rawCoach = (state.teamCoaches && state.teamCoaches[side]) || DEFAULT_TEAM_COACHES[teamKey] || 'Head Coach';

      const isConcededGoal = state.phase === 'goal' && state.statusTeam && state.statusTeam !== side;
      const isCoachUpset =
        isConcededGoal ||
        state.coachCutsceneSide === side ||
        (state.coachUpsetSide === side && (state.coachUpsetTimer || 0) > 0);

      updateCoachBannerCanvas(
        slot.banner,
        isCoachUpset ? `${rawCoach} (FUMING!)` : rawCoach,
        teamName,
        isCoachUpset ? '#ef4444' : (pal.dotHex || pal.hex)
      );

      const sig = `${normalizeCharKey(rawCoach)}|${pal.skater}`;
      if (slot.sig !== sig) {
        slot.sig = sig;
        slot.figureMount.clear();
        slot.rig = buildCoachFigure(rawCoach, pal.skater);
        mergeStaticLeafMeshes(slot.rig.body, coachBodyStop);
        mergeStaticLeafMeshes(slot.rig.headPiv);
        mergeStaticLeafMeshes(slot.rig.armL);
        mergeStaticLeafMeshes(slot.rig.armR);
        slot.figureMount.add(slot.rig.root);
      }

      if (slot.rig) {
        slot.animClock += dt;
        const t = slot.animClock;
        const puckX = state.puck ? state.puck.x : 100;
        const dx = clamp((puckX - slot.benchX) / 75, -0.62, 0.62);
        slot.rig.headPiv.rotation.y = -dx;
        slot.rig.headPiv.rotation.x = 0;
        slot.rig.headPiv.rotation.z = 0;
        slot.rig.body.rotation.z = 0;
        slot.rig.body.position.x = 0;

        const isCelebrating = state.phase === 'goal' && state.statusTeam === side;
        const isCoachSpotlight = state.pregameCoachFocus === 'both' || state.pregameCoachFocus === side;
        if (isCelebrating) {
          slot.rig.body.position.y = Math.abs(Math.sin(t * 9.5)) * 0.65;
          slot.rig.armL.rotation.z = 2.15 + Math.sin(t * 12) * 0.25;
          slot.rig.armR.rotation.z = 2.15 - Math.sin(t * 12) * 0.25;
        } else if (isCoachUpset) {
          // Angry bench tantrum: stomping up and down, leaning forward over the boards, shaking head & flailing arms!
          const tantrumMode = state.coachCutsceneStyle || (side === 'left' ? 'arm_flail' : 'bark_point');
          slot.rig.body.position.y = Math.abs(Math.sin(t * 13.5)) * 0.42;
          slot.rig.body.position.x = Math.sin(t * 7.5) * 0.45;
          slot.rig.body.rotation.z = -0.14 + Math.sin(t * 11.0) * 0.08;
          slot.rig.headPiv.rotation.y = Math.sin(t * 15.0) * 0.46;
          slot.rig.headPiv.rotation.z = -0.12;
          if (tantrumMode === 'facepalm') {
            slot.rig.armL.rotation.z = 2.05;
            slot.rig.armR.rotation.z = 0.65 + Math.sin(t * 13.0) * 0.55;
          } else if (tantrumMode === 'bark_point') {
            slot.rig.armL.rotation.z = 1.45 + Math.sin(t * 14.0) * 0.38;
            slot.rig.armR.rotation.z = 1.85 - Math.cos(t * 14.0) * 0.45;
          } else {
            slot.rig.armL.rotation.z = 1.95 + Math.sin(t * 16.0) * 0.52;
            slot.rig.armR.rotation.z = 1.95 - Math.sin(t * 16.0) * 0.52;
          }
        } else if (isCoachSpotlight || state.isPreGame) {
          // Animated tactical gestures pointing across the rink during pre-game warmups!
          slot.rig.headPiv.rotation.y = Math.sin(t * 1.45) * 0.34;
          slot.rig.body.position.y = Math.abs(Math.sin(t * 3.2)) * 0.14;
          slot.rig.armL.rotation.z = 0.85 + Math.sin(t * 3.6) * 0.52;
          slot.rig.armR.rotation.z = 0.35 + Math.max(0, Math.cos(t * 2.7)) * 0.95;
        } else {
          slot.rig.body.position.y = Math.sin(t * 2.1) * 0.08;
          slot.rig.armL.rotation.z = Math.sin(t * 1.8) * 0.08;
          slot.rig.armR.rotation.z = -Math.sin(t * 1.8) * 0.08;
        }
      }
    }
  }

  return { update, benchRoot };
}

function buildRefereeFigure(refSpec) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  body.name = 'RefBody';
  root.add(body);

  const headPiv = new THREE.Group();
  headPiv.name = 'RefHead';
  body.add(headPiv);

  const armL = new THREE.Group();
  armL.name = 'RefArmL';
  body.add(armL);
  const armR = new THREE.Group();
  armR.name = 'RefArmR';
  body.add(armR);

  const stripeWhite = getMat(0xf8fafc, 0.55, 0.02);
  const stripeBlack = getMat(0x0f172a, 0.60, 0.04);
  const orangeBand  = getMat(0xf97316, 0.38, 0.08, { emissive: 0xea580c, emissiveIntensity: 0.22 });
  const pantsBlack  = getMat(0x111827, 0.72, 0.04);
  const silverBlade = getMat(0xe2e8f0, 0.20, 0.80);
  const skinMat     = getMat(new THREE.Color(refSpec.skin || '#efd2bd').getHex(), 0.52, 0);
  const hairMat     = getMat(new THREE.Color(refSpec.hairColor || '#4e342e').getHex(), 0.55, 0);

  if (refSpec.type === 'wizard') {
    // ISTARI WIZARD REFEREE: Flowing wizard robes + striped referee tabard + orange armbands + wizard hat + glowing staff!
    root.scale.set(1.06, 1.06, 1.06);
    const robeHex = new THREE.Color(refSpec.robeColor || '#475569').getHex();
    const hatHex  = new THREE.Color(refSpec.hatColor || '#334155').getHex();
    const glowHex = new THREE.Color(refSpec.staffGlow || '#7ef9ff').getHex();
    const robeMat = getMat(robeHex, 0.68, 0.04);
    const hatMat  = getMat(hatHex, 0.72, 0.02);
    const woodMat = getMat(0x4a2e16, 0.72, 0.02);

    addCone(body, 1.34, 0.98, 2.85, 0, 1.42, 0, robeMat, 0, 0, 0, 16);
    addBox(body, 1.46, 2.35, 2.36, 0.08, 3.65, 0, robeMat);
    // Striped Referee Tabard worn over wizard chest & back!
    const zStripes = [-0.90, -0.54, -0.18, 0.18, 0.54, 0.90];
    zStripes.forEach((zs, idx) => {
      const sMat = idx % 2 === 0 ? stripeWhite : stripeBlack;
      addBox(body, 1.54, 2.28, 0.35, 0.09, 3.66, zs, sMat);
    });

    headPiv.position.set(0.16, 4.92, 0);
    addSphere(headPiv, 0.80, 0, 0.58, 0, skinMat, 1.02, 1.06, 0.96);
    addFace(headPiv, skinMat, 0x1e293b, hairMat);
    addLongFlowingHair(headPiv, hairMat, 1.75, true);
    addDwarfLongBeard(headPiv, hairMat, null, false, false);
    addCone(headPiv, 1.78, 0.92, 0.18, -0.02, 1.16, 0, hatMat, 0, 0, -0.06, 20);
    addCone(headPiv, 0.88, 0.06, 2.15, -0.14, 2.24, 0, hatMat, 0, 0, 0.18, 16);

    armL.position.set(0.12, 4.45, -1.36);
    armR.position.set(0.12, 4.45, 1.36);
    addCone(armL, 0.38, 0.34, 1.65, 0.28, -0.62, -0.15, stripeBlack, 0, 0, -0.35, 12);
    addCone(armR, 0.38, 0.34, 1.65, 0.28, -0.62, 0.15, stripeBlack, 0, 0, -0.35, 12);
    // Official Referee Orange Armbands!
    addCone(armL, 0.41, 0.40, 0.42, 0.16, -0.32, -0.10, orangeBand, 0, 0, -0.35, 12);
    addCone(armR, 0.41, 0.40, 0.42, 0.16, -0.32, 0.10, orangeBand, 0, 0, -0.35, 12);
    // Glowing Lightning Wizard Staff!
    addCone(armR, 0.11, 0.13, 5.5, 0.58, -0.35, 0.25, woodMat, 0, 0, -0.08, 10);
    addSphere(armR, 0.34, 0.80, 2.45, 0.25, getMat(glowHex, 0.12, 0.1, { emissiveOnly: true }), 1, 1.35, 1, false);

    return { root, body, headPiv, armL, armR };
  }

  // STANDARD HOCKEY REFEREE (Man / Elf / Dwarf / Hobbit in striped Zebra jersey & orange armbands)
  const race = String(refSpec.race || 'man').toLowerCase();
  if (race === 'hobbit') {
    root.scale.set(0.74, 0.72, 0.86);
  } else if (race === 'dwarf') {
    root.scale.set(0.92, 0.84, 1.26);
  } else if (race === 'elf') {
    root.scale.set(0.98, 1.04, 0.90);
  } else {
    root.scale.set(1.0, 1.0, 1.0);
  }

  // Skates & black referee trousers
  for (const s of [-1, 1]) {
    addBox(body, 0.95, 0.16, 0.14, 0.12, 0.10, s * 0.62, silverBlade);
    addBox(body, 0.86, 0.42, 0.46, 0.10, 0.38, s * 0.62, stripeBlack);
    addCone(body, 0.44, 0.50, 2.05, 0.04, 1.55, s * 0.62, pantsBlack, 0, 0, 0, 12);
  }
  addBox(body, 1.38, 0.75, 2.08, 0.04, 2.55, 0, pantsBlack);

  // Vertical black-and-white striped Referee sweater!
  const zStripes = [-0.95, -0.63, -0.31, 0.0, 0.31, 0.63, 0.95];
  zStripes.forEach((zs, idx) => {
    const sMat = idx % 2 === 0 ? stripeWhite : stripeBlack;
    addBox(body, 1.46, 2.15, 0.33, 0.08, 3.82, zs, sMat);
  });

  headPiv.position.set(0.14, 4.95, 0);
  addSphere(headPiv, 0.78, 0, 0.56, 0, skinMat, 1.02, 1.05, 0.96);
  addFace(headPiv, skinMat, 0x1e293b, hairMat);
  if (race === 'elf') {
    addPointedEars(headPiv, skinMat);
    addLongFlowingHair(headPiv, hairMat, 1.5, true);
  } else if (race === 'dwarf') {
    const beardMat = getMat(new THREE.Color(refSpec.beardColor || '#4e342e').getHex(), 0.58, 0);
    addDwarfLongBeard(headPiv, beardMat, null, true, false);
  } else if (race === 'hobbit') {
    addHobbitCurls(headPiv, hairMat, skinMat);
  } else if (refSpec.beardColor) {
    addTrimmedBeard(headPiv, getMat(new THREE.Color(refSpec.beardColor).getHex(), 0.55, 0));
  }
  // Black Referee Helmet + clear visor!
  addSphere(headPiv, 0.86, -0.02, 0.78, 0, stripeBlack, 1.08, 0.96, 1.04);
  addBox(headPiv, 0.36, 0.30, 1.42, 0.68, 0.68, 0, getMat(0xcbd5e1, 0.12, 0.2, { transparent: true, opacity: 0.45 }), 0, 0, 0, false);

  armL.position.set(0.10, 4.52, -1.28);
  armR.position.set(0.10, 4.52, 1.28);
  addCone(armL, 0.34, 0.30, 1.58, 0.24, -0.58, -0.12, stripeWhite, 0, 0, -0.32, 12);
  addCone(armR, 0.34, 0.30, 1.58, 0.24, -0.58, 0.12, stripeWhite, 0, 0, -0.32, 12);
  // Bright Orange Referee Armbands!
  addCone(armL, 0.38, 0.36, 0.42, 0.14, -0.28, -0.08, orangeBand, 0, 0, -0.32, 12);
  addCone(armR, 0.38, 0.36, 0.42, 0.14, -0.28, 0.08, orangeBand, 0, 0, -0.32, 12);

  return { root, body, headPiv, armL, armR };
}

export function createRefereeController(scene, maxAnisotropy = 4) {
  const refGroup = new THREE.Group();
  refGroup.name = 'MatchRefereeCrew';
  scene.add(refGroup);

  const refBodyStop = new Set(['RefHead', 'RefArmL', 'RefArmR']);

  function makeRefSlot(idx) {
    const slotGroup = new THREE.Group();
    slotGroup.name = `MatchRefereeSlot_${idx}`;
    refGroup.add(slotGroup);

    const figureMount = new THREE.Group();
    slotGroup.add(figureMount);

    const badge = createSmallStatusSign(maxAnisotropy, 15.0, 2.8);
    badge.mesh.position.set(0, 10.6, 0);
    slotGroup.add(badge.mesh);

    return {
      idx,
      slotGroup,
      figureMount,
      badge,
      currentSig: '',
      rig: null,
      animT: idx * 1.3
    };
  }

  const slots = [makeRefSlot(0), makeRefSlot(1)];

  function update(state, dt) {
    const refs =
      state && Array.isArray(state.referees) && state.referees.length > 0
        ? state.referees
        : (state && state.referee ? [state.referee] : []);

    if (refs.length === 0 || (state && state.isLockerRoomShot) || (state && state.isPreGame && !state.showRefsInPreGame)) {
      refGroup.visible = false;
      return;
    }
    refGroup.visible = true;

    for (let i = 0; i < slots.length; i++) {
      const slot = slots[i];
      const ref = refs[i];
      if (!ref) {
        slot.slotGroup.visible = false;
        continue;
      }
      slot.slotGroup.visible = true;

      const sig = `${ref.type}|${ref.name}|${ref.race}`;
      if (slot.currentSig !== sig) {
        slot.currentSig = sig;
        slot.figureMount.clear();
        slot.rig = buildRefereeFigure(ref);
        mergeStaticLeafMeshes(slot.rig.body, refBodyStop);
        mergeStaticLeafMeshes(slot.rig.headPiv);
        mergeStaticLeafMeshes(slot.rig.armL);
        mergeStaticLeafMeshes(slot.rig.armR);
        slot.figureMount.add(slot.rig.root);
      }

      // Allow cutscene override to bring the official right onto the ice (e.g. pointing to Sin Bin or breaking up scrum!)
      const worldZ = ref.onIceCutscene ? clamp(ref.y || 50, 4.0, 96.0) : clamp(ref.y || 3.8, 2.4, 9.8);
      slot.slotGroup.position.set(ref.x || (i === 0 ? 74 : 126), 0, worldZ);
      slot.figureMount.rotation.y = -(ref.facing ?? Math.PI * 0.5);

      const isDelayedArm = Boolean(ref.armRaised || (state.delayedPenalty && (!state.delayedPenalty.refId || state.delayedPenalty.refId === ref.id) && ref.type === 'standard'));

      if (ref.castTimer > 0) {
        updateSmallStatusSign(
          slot.badge,
          `⚡ WIZARD REF • ${ref.name.toUpperCase()}`,
          'LIGHTNING PENALTY!!',
          '#38bdf8',
          'rgba(8, 47, 73, 0.94)'
        );
      } else if (ref.cutsceneBanner) {
        updateSmallStatusSign(
          slot.badge,
          `REF • ${ref.name.toUpperCase()}`,
          ref.cutsceneBanner,
          '#fbbf24',
          'rgba(69, 26, 3, 0.92)'
        );
      } else if (isDelayedArm) {
        updateSmallStatusSign(
          slot.badge,
          `REF • ${ref.name.toUpperCase()}`,
          '✋ DELAYED PENALTY!',
          '#fbbf24',
          'rgba(69, 26, 3, 0.92)'
        );
      } else {
        const roleStr = ref.type === 'wizard' ? '⚡ WIZARD REFEREE' : `REFEREE (${String(ref.race || 'man').toUpperCase()})`;
        updateSmallStatusSign(slot.badge, roleStr, ref.name.toUpperCase(), ref.type === 'wizard' ? '#38bdf8' : '#94a3b8');
      }

      if (slot.rig) {
        slot.animT += dt;
        const animT = slot.animT;
        const spd = Math.hypot(ref.vx || 0, ref.vy || 0);
        slot.rig.body.position.y = Math.abs(Math.sin(animT * 5.2)) * clamp(spd / 22, 0.03, 0.18);
        slot.rig.armL.rotation.z = ref.pointSinBin
          ? (0.45 + Math.sin(animT * 7) * 0.15)
          : (ref.breakScrum ? (1.35 + Math.sin(animT * 10) * 0.25) : Math.sin(animT * 4.5) * 0.16);
        if (ref.castTimer > 0) {
          // Wizard Ref thrusts glowing staff skyward!
          slot.rig.armR.rotation.z = 2.35 + Math.sin(animT * 18) * 0.12;
        } else if (ref.pointSinBin) {
          // Emphatically pointing arm straight toward the Penalty Box!
          slot.rig.armR.rotation.z = 1.62 + Math.sin(animT * 6.5) * 0.12;
        } else if (ref.breakScrum) {
          slot.rig.armR.rotation.z = 1.40 - Math.sin(animT * 10) * 0.25;
        } else if (isDelayedArm) {
          // Standard Ref holds right arm straight up for delayed penalty!
          slot.rig.armR.rotation.z = 2.58;
        } else {
          slot.rig.armR.rotation.z = -Math.sin(animT * 4.5) * 0.14;
        }
      }
    }
  }

  return { update, refGroup };
}

/**
 * Post-biomechanics rig upgrade for RingDude fan invaders:
 *  - Replaces ice-skate blades with fan street/adventurer boots (and gives Pwnage huge
 *    gleaming gold-and-team-trimmed Unstoppable Boots on both ankles!)
 *  - Replaces the pro hockey stick on `StickPivot` with each RingDude's signature
 *    team-colored fan prop / LOTRO class weapon (which also flies apart as their 7th shatter piece!)
 */
export function applyRingDudeRigUpgrades(modelRoot, player) {
  if (!modelRoot || !player || !player.isRingDude) return;

  const rdKey = normalizeCharKey(player.ringDudeKey || player.player_id || player.name);
  const colorKey = player.teamId || player.team || 'blue';
  const pal = TEAM_PALETTES[colorKey] || TEAM_PALETTES.blue;
  const priHex = typeof pal.skater === 'number' ? pal.skater : 0x2563eb;
  const secHex = typeof pal.secondary === 'number' ? pal.secondary : 0xfacc15;
  const trimHex = pal.trimHex ? parseInt(String(pal.trimHex).replace('#', ''), 16) : 0xffffff;

  const priMat = getMat(priHex, 0.42, 0.12);
  const secMat = getMat(secHex, 0.44, 0.12);
  const trimMat = getMat(Number.isFinite(trimHex) ? trimHex : 0xffffff, 0.45, 0.08);
  const woodMat = getMat(0x7c4a21, 0.62, 0.04);
  const darkWood = getMat(0x4a2a12, 0.68, 0.03);
  const goldMat = getMat(0xf59e0b, 0.24, 0.72);
  const steelMat = getMat(0xdbe4ef, 0.25, 0.70);
  const darkLeather = getMat(0x29221e, 0.72, 0.05);

  // 1. Boots: hide steel skate blades; give Pwnage oversized legendary Unstoppable Boots!
  for (const side of ['Left', 'Right']) {
    const ankle = modelRoot.getObjectByName(`SkaterAnkle${side}Pivot`);
    if (!ankle) continue;
    for (const ch of [...ankle.children]) {
      if (/blade/i.test(ch.name || '')) ch.visible = false;
    }
    if (rdKey === 'pwnage') {
      // Oversized gleaming gold & team-armored Unstoppable Sabaton Boots!
      addBox(ankle, 1.38, 0.62, 0.92, 0.18, 0.16, 0, goldMat);
      addBox(ankle, 0.92, 0.88, 0.96, -0.02, 0.56, 0, priMat);
      addBox(ankle, 0.98, 0.20, 1.00, 0.0, 0.88, 0, secMat);
      addSphere(ankle, 0.44, 0.64, 0.18, 0, goldMat, 1.15, 0.75, 0.98);
      // Winged speed fins on the sides of Pwnage's unstoppable boots!
      const zS = side === 'Left' ? -1 : 1;
      addBox(ankle, 0.68, 0.34, 0.10, -0.18, 0.74, zS * 0.52, goldMat, 0, zS * -0.18, 0.28);
    } else {
      // Adventurer leather fan boots with team-colored cuff trim
      addBox(ankle, 1.04, 0.44, 0.70, 0.10, 0.12, 0, darkLeather);
      addBox(ankle, 0.72, 0.16, 0.72, -0.02, 0.42, 0, priMat);
    }
  }

  // 2. Replace pro hockey stick with custom Team-Colored Fan / Kinship Prop on `StickPivot`
  const stickPiv = modelRoot.getObjectByName('StickPivot');
  if (!stickPiv) return;
  for (const ch of [...stickPiv.children]) {
    if (ch.name === 'StickBladePivot') {
      ch.clear();
    } else {
      stickPiv.remove(ch);
    }
  }

  if (rdKey === 'jory') {
    // Minstrel Lute decked out in cheered-team ribbons!
    addBox(stickPiv, 2.35, 0.16, 0.16, 1.05, 0, 0, darkWood);
    addSphere(stickPiv, 0.68, 2.35, 0.04, 0, woodMat, 1.28, 0.48, 0.92);
    addSphere(stickPiv, 0.24, 2.30, 0.36, 0, darkLeather, 1.0, 0.25, 1.0);
    // Team-colored ribbons fluttering from the lute pegbox!
    addBox(stickPiv, 0.16, 0.95, 0.22, 0.15, -0.45, 0.14, priMat, 0.15, 0, 0.24);
    addBox(stickPiv, 0.14, 0.82, 0.18, 0.22, -0.40, -0.14, secMat, -0.15, 0, 0.18);
  } else if (rdKey === 'slymathee' || rdKey === 'odo') {
    // Burglar foam dagger + waving Team-Colored Fan Pennant!
    addBox(stickPiv, 1.85, 0.12, 0.12, 0.85, 0, 0, darkWood);
    addCone(stickPiv, 0.22, 0.03, 1.05, 2.15, 0, 0, steelMat, 0, 0, -Math.PI / 2, 8);
    // Triangular team pennant flag near hilt
    addBox(stickPiv, 0.95, 0.62, 0.07, 1.25, 0.36, 0, priMat);
    addBox(stickPiv, 0.96, 0.14, 0.08, 1.25, 0.36, 0, secMat);
  } else if (rdKey === 'sal') {
    // Hateful Guardian's heavy painted Team-Colored Kite Shield & Club!
    addBox(stickPiv, 2.05, 0.18, 0.18, 0.95, 0, 0, darkWood);
    addBox(stickPiv, 0.20, 1.55, 1.25, 1.55, 0.22, 0.32, priMat, 0, 0.22, 0);
    addBox(stickPiv, 0.23, 1.62, 0.18, 1.55, 0.22, 0.32, secMat, 0, 0.22, 0);
    addBox(stickPiv, 0.23, 0.20, 1.30, 1.55, 0.34, 0.32, trimMat, 0, 0.22, 0);
  } else if (rdKey === 'bigmouthshadow') {
    // Giant Team-Colored Stadium Yelling Megaphone + Team Flag!
    addCone(stickPiv, 0.66, 0.18, 1.75, 1.45, 0.15, 0, priMat, 0, 0, -Math.PI / 2, 14);
    addCone(stickPiv, 0.68, 0.64, 0.18, 2.28, 0.15, 0, secMat, 0, 0, -Math.PI / 2, 14);
    addBox(stickPiv, 0.95, 0.13, 0.13, 0.42, 0, 0, trimMat);
  } else if (rdKey === 'crazytal') {
    // Reckless Dwarf's Big Team-Colored Foam Battle-Axe!
    addBox(stickPiv, 2.65, 0.16, 0.14, 1.22, 0, 0, woodMat);
    addBox(stickPiv, 0.68, 1.38, 0.16, 2.32, 0.05, 0, priMat);
    addBox(stickPiv, 0.74, 0.26, 0.18, 2.32, 0.05, 0, secMat);
    addSphere(stickPiv, 0.20, 2.32, 0.05, 0, goldMat);
  } else {
    // Pwnage: Tall waving Team-Colored Rally Banner Pole!
    addBox(stickPiv, 3.15, 0.14, 0.14, 1.45, 0, 0, goldMat);
    addBox(stickPiv, 1.18, 0.86, 0.08, 2.42, 0.48, 0, priMat);
    addBox(stickPiv, 1.20, 0.20, 0.09, 2.42, 0.48, 0, secMat);
    addBox(stickPiv, 0.20, 0.88, 0.09, 2.15, 0.48, 0, trimMat);
  }
}

