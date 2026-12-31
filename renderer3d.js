// ============================================================================
// renderer3d.js — Real-Time 3D WebGL Renderer (Three.js + Blender .glb Assets)
// ============================================================================
// Pure read-only 3D view over the existing 2D simulation `state` from ai.js &
// physics.js. All game mechanics, collision math, ratings, and Utility AI stay
// 100% identical to the 2D mode.
//
// Customizing 3D Models in Blender:
//   Edit `models/skater.blend`, `models/goalie.blend`, `models/goal_net.blend`,
//   or `models/puck.blend` in Blender and export as glTF Binary (.glb) over the
//   matching file in `./models/`. Materials named `JerseyPrimary` and
//   `HelmetPrimary` automatically receive Blue/Red team colors.

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import {
  RINK,
  TEAM_PALETTES,
  ensureMatchJerseys,
  getPlayerJerseyPalette,
  getOpponentGoalX,
  isLeftSide,
  clamp,
  lerp
} from './ai.js';
import { getTeamLogoImage, getTeamLogoSrc, onLogoLoaded } from './logos.js';
import { getDestructionTag } from './physics.js';
import {
  applyProceduralPlayerCustomization,
  applyRingDudeRigUpgrades,
  createCoachesBenchController,
  createRefereeController,
  mergeStaticLeafMeshes
} from './character_customizer.js';
import { createArenaEnvironmentController } from './arena_environments.js';

const _SHARED_UNIT_PLANE_XZ = (() => {
  const g = new THREE.PlaneGeometry(1, 1);
  g.rotateX(-Math.PI / 2);
  return g;
})();

const _kdGroundBox = new THREE.Box3();

function createSoftIceShadowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0.00, 'rgba(15, 23, 42, 0.36)');
  grad.addColorStop(0.38, 'rgba(15, 23, 42, 0.24)');
  grad.addColorStop(0.72, 'rgba(15, 23, 42, 0.08)');
  grad.addColorStop(1.00, 'rgba(15, 23, 42, 0.00)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const _TMP_V1 = new THREE.Vector3();

const _HUMAN_TAG_TEX_CACHE = new Map();
function getHumanTagTexture(label, colorStr) {
  const txt = (String(label || 'P1').trim().slice(0, 14)) || 'P1';
  const key = `${txt}|${colorStr}`;
  if (_HUMAN_TAG_TEX_CACHE.has(key)) return _HUMAN_TAG_TEX_CACHE.get(key);
  if (_HUMAN_TAG_TEX_CACHE.size > 64) {
    const oldest = _HUMAN_TAG_TEX_CACHE.keys().next().value;
    const oldTex = _HUMAN_TAG_TEX_CACHE.get(oldest);
    if (oldTex && oldTex.dispose) oldTex.dispose();
    _HUMAN_TAG_TEX_CACHE.delete(oldest);
  }
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  let fontPx = 56;
  ctx.font = `bold ${fontPx}px "Segoe UI", Arial, sans-serif`;
  let textW = ctx.measureText(txt).width;
  if (textW > 432) {
    fontPx = Math.max(38, Math.floor((56 * 432) / textW));
    ctx.font = `bold ${fontPx}px "Segoe UI", Arial, sans-serif`;
    textW = ctx.measureText(txt).width;
  }
  const tw = clamp(textW + 52, 116, 492);
  const x0 = (512 - tw) / 2;
  ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
  ctx.strokeStyle = colorStr;
  ctx.lineWidth = 8;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x0, 14, tw, 78, 22); else ctx.rect(x0, 14, tw, 78);
  ctx.fill();
  ctx.stroke();
  // Down-pointing caret toward the player
  ctx.fillStyle = colorStr;
  ctx.beginPath();
  ctx.moveTo(256 - 16, 94);
  ctx.lineTo(256 + 16, 94);
  ctx.lineTo(256, 120);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(txt, 256, 54);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  _HUMAN_TAG_TEX_CACHE.set(key, tex);
  return tex;
}

function createIceTextDecal(maxAnisotropy, widthUnits, heightUnits, cw = 512, ch = 160) {
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d');

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;

  const geo = new THREE.PlaneGeometry(widthUnits, heightUnits);
  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthTest: true,
    depthWrite: false,
    toneMapped: false
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.renderOrder = 1;
  return { canvas, ctx, texture, mesh, lastKey: '' };
}

function safeModelUrl(relPath) {
  if (typeof import.meta !== 'undefined' && import.meta.url && /^https?:|^file:/i.test(import.meta.url)) {
    try {
      return new URL(relPath, import.meta.url).href;
    } catch (_) {}
  }
  return relPath;
}

export const MODEL_PATHS = {
  skater: safeModelUrl('./models/skater.glb'),
  goalie: safeModelUrl('./models/goalie.glb'),
  goalNet: safeModelUrl('./models/goal_net.glb'),
  puck: safeModelUrl('./models/puck.glb')
};

const TEAM_COLORS = TEAM_PALETTES;

function makeRoundedRinkShape(inset = 0) {
  const w = RINK.W - inset * 2;
  const h = RINK.H - inset * 2;
  const r = Math.max(1, RINK.CORNER_R - inset);
  const x0 = inset;
  const y0 = inset;

  const shape = new THREE.Shape();
  shape.moveTo(x0 + r, y0);
  shape.lineTo(x0 + w - r, y0);
  shape.absarc(x0 + w - r, y0 + r, r, -Math.PI / 2, 0, false);
  shape.lineTo(x0 + w, y0 + h - r);
  shape.absarc(x0 + w - r, y0 + h - r, r, 0, Math.PI / 2, false);
  shape.lineTo(x0 + r, y0 + h);
  shape.absarc(x0 + r, y0 + h - r, r, Math.PI / 2, Math.PI, false);
  shape.lineTo(x0, y0 + r);
  shape.absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5, false);
  shape.closePath();
  return shape;
}

function drawIceSheetCanvas(c, homeLogoImg = null, homePalette = null) {
  const cw = c.width;
  const ch = c.height;
  const ctx = c.getContext('2d');
  const sx = cw / RINK.W;
  const sy = ch / RINK.H;

  ctx.save();
  ctx.clearRect(0, 0, cw, ch);
  ctx.scale(sx, sy);

  // Base ice sheet gradient
  const grad = ctx.createLinearGradient(0, 0, RINK.W, RINK.H);
  grad.addColorStop(0, '#eef6fd');
  grad.addColorStop(0.5, '#f5faff');
  grad.addColorStop(1, '#e8f2fc');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, RINK.W, RINK.H);

  // Subtle skate-blade scratch micro-lines for realistic ice sheen
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 0.14;
  for (let i = 0; i < 160; i++) {
    const rx = (i * 37.3) % RINK.W;
    const ry = (i * 23.7) % RINK.H;
    const ang = ((i * 1.9) % Math.PI) - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(rx - Math.cos(ang) * 7, ry - Math.sin(ang) * 7);
    ctx.lineTo(rx + Math.cos(ang) * 7, ry + Math.sin(ang) * 7);
    ctx.stroke();
  }

  // Goal lines
  ctx.strokeStyle = 'rgba(220, 38, 38, 0.70)';
  ctx.lineWidth = 0.65;
  ctx.beginPath();
  ctx.moveTo(RINK.GOAL_LEFT_X, 0);
  ctx.lineTo(RINK.GOAL_LEFT_X, RINK.H);
  ctx.moveTo(RINK.GOAL_RIGHT_X, 0);
  ctx.lineTo(RINK.GOAL_RIGHT_X, RINK.H);
  ctx.stroke();

  // Blue lines
  ctx.strokeStyle = 'rgba(37, 99, 235, 0.68)';
  ctx.lineWidth = 1.45;
  ctx.beginPath();
  ctx.moveTo(72, 0);
  ctx.lineTo(72, RINK.H);
  ctx.moveTo(128, 0);
  ctx.lineTo(128, RINK.H);
  ctx.stroke();

  // Center faceoff circle base & Home Team Center-Ice Logo painted beneath the ice glaze!
  ctx.fillStyle = (homePalette && homePalette.lineRgba) ? homePalette.lineRgba.replace(/0\.\d+\)/, '0.07)') : 'rgba(37, 99, 235, 0.08)';
  ctx.beginPath();
  ctx.arc(100, 50, 15, 0, Math.PI * 2);
  ctx.fill();

  const hasCenterLogo = Boolean(homeLogoImg && homeLogoImg.complete && homeLogoImg.naturalWidth > 0);
  if (hasCenterLogo) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(100, 50, 14.2, 0, Math.PI * 2);
    ctx.clip();
    ctx.globalAlpha = 0.82;
    const logoSize = 23.2;
    ctx.drawImage(homeLogoImg, 100 - logoSize / 2, 50 - logoSize / 2, logoSize, logoSize);
    // Subtle sub-ice frost veil so the logo looks genuinely frozen under the ice surface
    ctx.globalAlpha = 1.0;
    ctx.fillStyle = 'rgba(242, 248, 255, 0.14)';
    ctx.fillRect(85, 35, 30, 30);
    ctx.restore();
  }

  // Red center line (split gently across center logo when present so the crest stays sharp)
  ctx.strokeStyle = 'rgba(220, 38, 38, 0.78)';
  ctx.lineWidth = 1.35;
  ctx.beginPath();
  if (hasCenterLogo) {
    ctx.moveTo(100, 0);
    ctx.lineTo(100, 35.2);
    ctx.moveTo(100, 64.8);
    ctx.lineTo(100, RINK.H);
    ctx.stroke();

    ctx.save();
    ctx.strokeStyle = 'rgba(220, 38, 38, 0.25)';
    ctx.beginPath();
    ctx.moveTo(100, 35.2);
    ctx.lineTo(100, 64.8);
    ctx.stroke();
    ctx.restore();
  } else {
    ctx.moveTo(100, 0);
    ctx.lineTo(100, RINK.H);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.lineWidth = 0.55;
  ctx.setLineDash([2.2, 2.6]);
  ctx.beginPath();
  ctx.moveTo(100, 0);
  ctx.lineTo(100, hasCenterLogo ? 35.2 : RINK.H);
  if (hasCenterLogo) {
    ctx.moveTo(100, 64.8);
    ctx.lineTo(100, RINK.H);
  }
  ctx.stroke();
  ctx.setLineDash([]);

  // Center circle ring & center faceoff dot
  ctx.strokeStyle = (homePalette && homePalette.hex && homePalette.hex !== '#f1f5f9') ? homePalette.hex : 'rgba(37, 99, 235, 0.68)';
  ctx.save();
  ctx.globalAlpha = 0.68;
  ctx.lineWidth = 0.78;
  ctx.beginPath();
  ctx.arc(100, 50, 15, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.beginPath();
  ctx.arc(100, 50, 1.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(37, 99, 235, 0.92)';
  ctx.beginPath();
  ctx.arc(100, 50, 1.15, 0, Math.PI * 2);
  ctx.fill();

  // Four zone faceoff circles, hashmarks & dots
  for (const [fx, fy] of [[38, 28], [38, 72], [162, 28], [162, 72]]) {
    ctx.strokeStyle = 'rgba(220, 38, 38, 0.50)';
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.arc(fx, fy, 13, 0, Math.PI * 2);
    ctx.stroke();

    // Outer hashmarks
    for (const dx of [-2.4, 2.4]) {
      ctx.beginPath();
      ctx.moveTo(fx + dx, fy - 13.1);
      ctx.lineTo(fx + dx, fy - 15.0);
      ctx.moveTo(fx + dx, fy + 13.1);
      ctx.lineTo(fx + dx, fy + 15.0);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(220, 38, 38, 0.78)';
    ctx.beginPath();
    ctx.arc(fx, fy, 1.0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Neutral zone dots
  for (const [nx, ny] of [[78, 28], [78, 72], [122, 28], [122, 72]]) {
    ctx.fillStyle = 'rgba(220, 38, 38, 0.72)';
    ctx.beginPath();
    ctx.arc(nx, ny, 0.9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Blue Goal Creases
  ctx.fillStyle = 'rgba(59, 130, 246, 0.34)';
  ctx.strokeStyle = 'rgba(220, 38, 38, 0.75)';
  ctx.lineWidth = 0.55;

  ctx.beginPath();
  ctx.arc(RINK.GOAL_LEFT_X, 50, 6.8, -Math.PI / 2, Math.PI / 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(RINK.GOAL_RIGHT_X, 50, 6.8, Math.PI / 2, -Math.PI / 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function createIceCanvasTexture(maxAnisotropy = 8) {
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 1024;
  drawIceSheetCanvas(c, null, null);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return { canvas: c, texture: tex };
}

function buildPerimeterBandGeometry(radiusOffset, yBottom, yTop, segments = 128) {
  const outer = makeRoundedRinkShape(-radiusOffset);
  const pts = outer.getSpacedPoints(segments);
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const prev = pts[(i - 1 + pts.length) % pts.length];
    const next = pts[(i + 1) % pts.length];
    const tx = next.x - prev.x;
    const tz = next.y - prev.y;
    const len = Math.hypot(tx, tz) || 1;
    // Inward normal toward rink center
    let nx = tz / len;
    let nz = -tx / len;
    const toCenterX = 100 - p.x;
    const toCenterZ = 50 - p.y;
    if (nx * toCenterX + nz * toCenterZ < 0) {
      nx = -nx;
      nz = -nz;
    }

    const u = i / (pts.length - 1);
    positions.push(p.x, yBottom, p.y);
    normals.push(nx, 0, nz);
    uvs.push(u, 0);

    positions.push(p.x, yTop, p.y);
    normals.push(nx, 0, nz);
    uvs.push(u, 1);
  }

  for (let i = 0; i < pts.length - 1; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, b, c, b, d, c);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

function createDasherBoardSponsorTexture(maxAnisotropy = 8) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 4096;
  c.height = 192;
  const ctx = c.getContext('2d');

  // Crisp off-white dasher board base so black puck & skaters pop with 100% clarity
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, c.width, c.height);

  const sponsors = [
    { title: 'OLD TOBY LEAF CO.',     sub: 'SOUTHFARTHING RESERVE',    color: '#2d5a3c', icon: '🌿' },
    { title: 'PRANCING PONY ALES',    sub: 'BREE CROSSROADS BREWERY',  color: '#7c4a1e', icon: '🍺' },
    { title: 'LOTHLÓRIEN LEMBAS',     sub: 'OFFICIAL MEHL WAYBREAD',   color: '#4d5e24', icon: '✨' },
    { title: 'EREBOR MITHRIL WORKS',  sub: 'FORGED UNDER THE MOUNTAIN', color: '#334e68', icon: '⚒' },
    { title: 'GREEN DRAGON INN',      sub: 'BYWATER PIES & ALES',      color: '#2b5948', icon: '🐉' },
    { title: 'GWAIHIR EXPRESS',       sub: 'EAGLE OVERNIGHT COURIER',  color: '#2b4c7e', icon: '🦅' },
    { title: "FARMER MAGGOT'S",       sub: 'BAMFURLONG MUSHROOMS',     color: '#6b4423', icon: '🍄' },
    { title: 'CÍRDAN SHIPYARDS',      sub: 'GREY HAVENS MARITIME',     color: '#365673', icon: '⛵' },
    { title: 'MIRUVOR TONIC',         sub: 'IMLADRIS HYDRATION',       color: '#285e61', icon: '💧' },
    { title: 'DURIN STONE & ANVIL',   sub: 'KHAZAD-DÛM OUTFITTERS',    color: '#475569', icon: '⛏' },
    { title: "BARLIMAN'S MALT",       sub: 'YES, IT COMES IN PINTS',   color: '#744210', icon: '🌾' },
    { title: 'DALE TOYMAKERS',        sub: 'GUILD OF THE NORTH',       color: '#742a2a', icon: '🔔' }
  ];

  // Subtle vertical dasher board panel seams
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
  ctx.lineWidth = 2;
  for (let x = 0; x < c.width; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, c.height);
    ctx.stroke();
  }

  // Render muted (~52% alpha), clean heritage sponsor wordmarks with generous white breathing space
  const slotW = c.width / sponsors.length;
  for (let i = 0; i < sponsors.length; i++) {
    const sp = sponsors[i];
    const cx = (i + 0.5) * slotW;
    const boxW = slotW * 0.62;
    const boxH = 122;
    const bx = cx - boxW * 0.5;
    const by = (c.height - boxH) * 0.5;

    ctx.save();
    ctx.globalAlpha = 0.50;

    // Soft tinted heritage border
    ctx.strokeStyle = sp.color;
    ctx.lineWidth = 3.5;
    ctx.strokeRect(bx, by, boxW, boxH);

    // Subtle top/bottom accent hairlines
    ctx.fillStyle = sp.color;
    ctx.font = '800 30px system-ui, -apple-system, "Segoe UI", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${sp.icon} ${sp.title}`, cx, by + 46, boxW - 22);

    ctx.font = '700 17px system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.fillText(sp.sub, cx, by + 88, boxW - 26);

    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function buildHollowWallGroup() {
  const group = new THREE.Group();

  // Thick 3D dasher board ring via ExtrudeGeometry with hole
  const outerBoard = makeRoundedRinkShape(-1.35);
  const innerBoard = makeRoundedRinkShape(0.0);
  outerBoard.holes.push(innerBoard);

  const opaqueBoards = new THREE.Group();
  const boardGeo = new THREE.ExtrudeGeometry(outerBoard, {
    depth: 3.85,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.10,
    bevelSegments: 1,
    curveSegments: 24
  });
  // Rotate shape (X, Y) so shape Y -> world +Z and extrude +Z -> world +Y
  boardGeo.rotateX(Math.PI / 2);
  boardGeo.translate(0, 3.85, 0);

  const boardMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.42,
    metalness: 0.05
  });
  const boardMesh = new THREE.Mesh(boardGeo, boardMat);
  boardMesh.castShadow = true;
  boardMesh.receiveShadow = true;
  opaqueBoards.add(boardMesh);

  // Subtle Middle-earth product sponsorships along inner dasher boards (1 draw call, muted contrast)
  const sponsorTex = createDasherBoardSponsorTexture(8);
  if (sponsorTex) {
    const adGeo = buildPerimeterBandGeometry(-0.125, 0.65, 3.92, 112);
    const adMat = new THREE.MeshStandardMaterial({
      map: sponsorTex,
      roughness: 0.46,
      metalness: 0.04,
      side: THREE.DoubleSide
    });
    group.add(new THREE.Mesh(adGeo, adMat));
  }

  // Yellow kickplate along bottom inside of boards (FrontSide facing ice)
  const kickGeo = buildPerimeterBandGeometry(-0.135, 0.02, 0.64, 96);
  const kickMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.45
  });
  opaqueBoards.add(new THREE.Mesh(kickGeo, kickMat));

  // Red/Blue top cap sill along top of dasher boards
  const capOuter = makeRoundedRinkShape(-1.42);
  const capInner = makeRoundedRinkShape(0.05);
  capOuter.holes.push(capInner);
  const capGeo = new THREE.ExtrudeGeometry(capOuter, {
    depth: 0.24,
    bevelEnabled: false,
    curveSegments: 24
  });
  capGeo.rotateX(Math.PI / 2);
  capGeo.translate(0, 4.02, 0);
  const capMat = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    roughness: 0.35,
    metalness: 0.12
  });
  opaqueBoards.add(new THREE.Mesh(capGeo, capMat));

  // Stanchions spaced cleanly around perimeter (merged together with opaque boards into 1 draw call!)
  const stanchionPts = makeRoundedRinkShape(-0.62).getSpacedPoints(36);
  const stanchionGeo = new THREE.BoxGeometry(0.24, 5.1, 0.24);
  const stanchionMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.72,
    roughness: 0.28
  });
  for (let i = 0; i < stanchionPts.length - 1; i++) {
    const pt = stanchionPts[i];
    const post = new THREE.Mesh(stanchionGeo, stanchionMat);
    post.position.set(pt.x, 6.55, pt.y);
    opaqueBoards.add(post);
  }
  mergeStaticLeafMeshes(opaqueBoards);
  group.add(opaqueBoards);

  // Tempered arena plexiglass above boards (single-pass MeshStandardMaterial avoids
  // Three.js's expensive full-scene transmissionRenderTarget double-render pass; ultra-low
  // tint opacity keeps goalies & skaters 100% vivid and solid when viewed through end glass!)
  const glassGeo = buildPerimeterBandGeometry(0.62, 4.02, 9.1, 96);
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    transparent: true,
    opacity: 0.052,
    roughness: 0.22,
    metalness: 0.02,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const glassMesh = new THREE.Mesh(glassGeo, glassMat);
  glassMesh.name = 'ArenaPlexiglassBand';
  glassMesh.userData.origIndices = glassGeo.index ? Array.from(glassGeo.index.array) : null;
  group.add(glassMesh);

  // Crisp top tempered-glass bevel edge so glass height remains readable without milky wall fog
  const glassRimGeo = buildPerimeterBandGeometry(0.62, 9.02, 9.12, 96);
  const glassRimMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.26,
    roughness: 0.20,
    metalness: 0.08,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const glassRimMesh = new THREE.Mesh(glassRimGeo, glassRimMat);
  glassRimMesh.name = 'ArenaPlexiglassTopRim';
  group.add(glassRimMesh);

  group.matrixAutoUpdate = false;
  group.updateMatrixWorld(true);
  return group;
}

function buildFallbackPlayerMesh(isGoalie) {
  const root = new THREE.Group();
  root.name = isGoalie ? 'GoalieRoot' : 'SkaterRoot';
  const hip = new THREE.Group();
  hip.name = 'HipPivot';
  hip.position.set(0, isGoalie ? 2.75 : 3.15, 0);
  root.add(hip);

  const jerseyMat = new THREE.MeshStandardMaterial({ name: 'JerseyPrimary', color: 0x2563eb, roughness: 0.55 });
  const helmetMat = new THREE.MeshStandardMaterial({ name: 'HelmetPrimary', color: 0x1e40af, roughness: 0.3 });
  const darkMat = new THREE.MeshStandardMaterial({ name: 'PantsDark', color: 0x1e293b, roughness: 0.65 });
  const skinMat = new THREE.MeshStandardMaterial({ name: 'Skin', color: 0xedc09f, roughness: 0.55 });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(isGoalie ? 1.8 : 1.5, 2.3, isGoalie ? 3.0 : 2.4), jerseyMat);
  torso.name = isGoalie ? 'GoalieTorso' : 'TorsoJersey';
  torso.position.set(0.1, 1.4, 0);
  torso.castShadow = true;
  hip.add(torso);

  const headPiv = new THREE.Group();
  headPiv.name = 'HeadPivot';
  headPiv.position.set(0.2, 2.8, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.8, 16, 12), skinMat);
  head.position.set(0, 0.55, 0);
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.88, 16, 12), helmetMat);
  helmet.position.set(-0.04, 0.72, 0);
  headPiv.add(head, helmet);
  hip.add(headPiv);

  if (isGoalie) {
    const thighGeo = new THREE.BoxGeometry(1.16, 1.02, 1.16);
    const calfGeo = new THREE.CylinderGeometry(0.36, 0.32, 1.32, 12);
    const shinPadGeo = new THREE.BoxGeometry(0.42, 2.38, 1.12);
    const legWrapMat = new THREE.MeshStandardMaterial({ color: 0x141922, roughness: 0.80 });
    for (const [side, zOff] of [['Left', -0.95], ['Right', 0.95]]) {
      const lp = new THREE.Group();
      lp.name = `Pad${side}Pivot`;
      lp.position.set(0.08, -0.04, zOff);
      const thigh = new THREE.Mesh(thighGeo, darkMat);
      thigh.name = `GoalieThigh${side}`;
      thigh.position.set(0.04, -0.48, 0);
      thigh.castShadow = true;
      lp.add(thigh);

      const kp = new THREE.Group();
      kp.name = `Knee${side}Pivot`;
      kp.position.set(0, -1.26, 0);
      const calf = new THREE.Mesh(calfGeo, legWrapMat);
      calf.position.set(0.0, -0.70, 0);
      const shin = new THREE.Mesh(shinPadGeo, new THREE.MeshStandardMaterial({ name: 'GoaliePadPrimary', color: 0xf8fafc, roughness: 0.34 }));
      shin.name = `LegPad${side}`;
      shin.position.set(0.60, -0.34, 0);
      shin.castShadow = true;
      kp.add(calf, shin);

      lp.add(kp);
      hip.add(lp);
    }

    const padFallbackMat = new THREE.MeshStandardMaterial({ name: 'GoaliePadPrimary', color: 0xf8fafc, roughness: 0.34 });
    const glovePiv = new THREE.Group();
    glovePiv.name = 'GloveArmPivot';
    glovePiv.position.set(0.32, 1.92, -1.82);
    const catchArm = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 1.15, 12), jerseyMat);
    catchArm.name = 'CatcherArm';
    catchArm.position.set(0.22, -0.35, -0.25);
    catchArm.rotation.set(-0.38, 0, 0.34);
    glovePiv.add(catchArm);
    hip.add(glovePiv);

    const blockerPiv = new THREE.Group();
    blockerPiv.name = 'BlockerArmPivot';
    blockerPiv.position.set(0.32, 1.92, 1.82);
    const blockArm = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 1.15, 12), jerseyMat);
    blockArm.name = 'BlockerArm';
    blockArm.position.set(0.25, -0.45, 0.20);
    blockArm.rotation.set(0.32, 0, 0.36);
    const blockBoard = new THREE.Mesh(new THREE.BoxGeometry(0.98, 1.48, 0.42), padFallbackMat);
    blockBoard.name = 'BlockerBoard';
    blockBoard.position.set(0.68, -0.88, 0.48);
    blockBoard.rotation.set(0.20, -0.40, 0);
    blockerPiv.add(blockArm, blockBoard);
    hip.add(blockerPiv);
  } else {
    const thighGeo = new THREE.CylinderGeometry(0.45, 0.50, 1.24, 14);
    const shinGeo = new THREE.CylinderGeometry(0.38, 0.45, 1.30, 14);
    const bootGeo = new THREE.BoxGeometry(1.30, 0.60, 0.62);
    const bladeGeo = new THREE.BoxGeometry(1.50, 0.24, 0.12);
    const bladeMat = new THREE.MeshStandardMaterial({ name: 'MetalBlade', color: 0xe2e8f0, metalness: 0.45, roughness: 0.22 });
    const equipMat = new THREE.MeshStandardMaterial({ name: 'EquipmentDark', color: 0x111827, roughness: 0.45 });
    for (const [side, zOff] of [['Left', -0.68], ['Right', 0.68]]) {
      const lp = new THREE.Group();
      lp.name = `Leg${side}Pivot`;
      lp.position.set(0, -0.15, zOff);
      const thigh = new THREE.Mesh(thighGeo, darkMat);
      thigh.name = `Thigh${side}`;
      thigh.position.set(0, -0.62, 0);
      const shin = new THREE.Mesh(shinGeo, jerseyMat);
      shin.name = `ShinSock${side}`;
      shin.position.set(0, -1.78, 0);
      const boot = new THREE.Mesh(bootGeo, equipMat);
      boot.name = `SkateBoot${side}`;
      boot.position.set(0.20, -2.58, 0);
      const blade = new THREE.Mesh(bladeGeo, bladeMat);
      blade.name = `SkateBlade${side}`;
      blade.position.set(0.22, -2.92, 0);
      lp.add(thigh, shin, boot, blade);
      hip.add(lp);

      const ap = new THREE.Group();
      ap.name = `Arm${side}Pivot`;
      ap.position.set(0.20, 2.36, zOff < 0 ? -1.46 : 1.46);
      const ua = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.40, 1.15, 12), jerseyMat);
      ua.name = `UpperArm${side}`;
      ua.position.set(0, -0.56, 0);
      const gl = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.60, 0.58), equipMat);
      gl.name = `Glove${side}`;
      gl.position.set(0, -1.24, 0);
      ap.add(ua, gl);
      hip.add(ap);
    }
  }
  return root;
}

let _goalNettingTex = null;
function _drawCrispNettingTile(sz) {
  const c = document.createElement('canvas');
  c.width = sz;
  c.height = sz;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, sz, sz);
  // At distant / shallow-angle mip levels (<= 16px), keep open so sloped net panels never collapse into a frosted white sheet!
  if (sz <= 16) return c;

  const cells = sz >= 64 ? 4 : 2;
  const step = sz / cells;
  const outerW = sz >= 256 ? 2.2 : (sz >= 128 ? 1.15 : 0.78);
  const innerW = sz >= 256 ? 1.4 : (sz >= 128 ? 0.85 : 0.62);

  ctx.strokeStyle = 'rgba(100, 116, 139, 0.70)';
  ctx.lineWidth = outerW;
  for (let i = 0; i < cells; i++) {
    const p = i * step + 0.5;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, sz);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(sz, p);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.98)';
  ctx.lineWidth = innerW;
  for (let i = 0; i < cells; i++) {
    const p = i * step + 0.5;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, sz);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(sz, p);
    ctx.stroke();
  }
  return c;
}

function getGoalNettingTexture() {
  if (_goalNettingTex) return _goalNettingTex;
  if (typeof document === 'undefined') return null;

  const baseCanvas = _drawCrispNettingTile(256);
  const mips = [baseCanvas];
  for (let s = 128; s >= 1; s >>= 1) {
    mips.push(_drawCrispNettingTile(s));
  }

  const tex = new THREE.CanvasTexture(baseCanvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.mipmaps = mips;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  _goalNettingTex = tex;
  return tex;
}

function applyGoalNettingUVs(geom, tileScale = 0.56) {
  if (!geom || !geom.attributes || !geom.attributes.position) return geom;
  const g = geom.index ? geom.toNonIndexed() : geom.clone();
  if (!g.attributes.normal) g.computeVertexNormals();
  const pos = g.attributes.position;
  const nrm = g.attributes.normal;
  const uv = new Float32Array(pos.count * 2);
  const fN = new THREE.Vector3();
  const tU = new THREE.Vector3();
  const tV = new THREE.Vector3();
  const upRef = new THREE.Vector3(0, 1, 0);
  const fwdRef = new THREE.Vector3(0, 0, 1);
  const vtx = new THREE.Vector3();
  for (let i = 0; i < pos.count; i += 3) {
    const end = Math.min(pos.count, i + 3);
    fN.set(nrm.getX(i), nrm.getY(i), nrm.getZ(i)).normalize();
    // Build orthonormal tangent basis on each net panel; use wider open mesh cells on top roof panels
    // so looking down through the net roof at our own goalie in 3D Game Cam stays 100% crystal-clear!
    const ref = Math.abs(fN.y) > 0.92 ? fwdRef : upRef;
    const panelScale = fN.y > 0.60 ? tileScale * 0.62 : tileScale;
    tU.crossVectors(ref, fN).normalize();
    tV.crossVectors(fN, tU).normalize();
    for (let k = i; k < end; k++) {
      vtx.set(pos.getX(k), pos.getY(k), pos.getZ(k));
      uv[k * 2] = vtx.dot(tU) * panelScale;
      uv[k * 2 + 1] = vtx.dot(tV) * panelScale;
    }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}

function createGoalNettingMaterial() {
  const tex = getGoalNettingTexture();
  if (tex) {
    return new THREE.MeshStandardMaterial({
      name: 'GoalNetting',
      color: 0xffffff,
      map: tex,
      transparent: false,
      alphaTest: 0.48,
      roughness: 0.68,
      metalness: 0.02,
      side: THREE.DoubleSide
    });
  }
  return new THREE.MeshStandardMaterial({
    name: 'GoalNetting',
    color: 0xf8fafc,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    side: THREE.DoubleSide
  });
}

function buildFallbackNetMesh() {
  const root = new THREE.Group();
  const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.4, roughness: 0.3 });
  const netMat = createGoalNettingMaterial();
  const postGeo = new THREE.CylinderGeometry(0.35, 0.35, 5.4, 14);
  const pL = new THREE.Mesh(postGeo, redMat);
  pL.position.set(0, 2.7, -6.8);
  const pR = new THREE.Mesh(postGeo, redMat);
  pR.position.set(0, 2.7, 6.8);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 13.8, 14), redMat);
  bar.rotation.x = Math.PI / 2;
  bar.position.set(0, 5.4, 0);
  const box = new THREE.Mesh(applyGoalNettingUVs(new THREE.BoxGeometry(4.6, 5.2, 13.4)), netMat);
  box.position.set(-2.4, 2.6, 0);
  root.add(pL, pR, bar, box);
  mergeStaticLeafMeshes(root);
  return root;
}

const TINY_DETAIL_RE = /eye|brow|nose|cagebar|badge|visor|dangler|blade|ring/i;

const _sweaterPatternTexCache = new Map();
const _sleevePatternTexCache = new Map();
const _sockPatternTexCache = new Map();
const _jerseyNumberTexCache = new Map();

function drawFrontVNeckCollar(ctx, cx, collarColor, innerDarkColor = '#0c121a', tipAccentColor = null) {
  // Start at y = 4 so row y = 0..3 stays pure shoulder color on flat top-shoulder faces!
  ctx.save();
  // Inner throat shadow V
  ctx.fillStyle = innerDarkColor;
  ctx.beginPath();
  ctx.moveTo(cx - 34, 4);
  ctx.lineTo(cx + 34, 4);
  ctx.lineTo(cx, 32);
  ctx.closePath();
  ctx.fill();

  // Outer V-neck rib band
  ctx.fillStyle = collarColor;
  ctx.beginPath();
  ctx.moveTo(cx - 48, 4);
  ctx.lineTo(cx - 33, 4);
  ctx.lineTo(cx, 31);
  ctx.lineTo(cx + 33, 4);
  ctx.lineTo(cx + 48, 4);
  ctx.lineTo(cx, 45);
  ctx.closePath();
  ctx.fill();

  if (tipAccentColor) {
    // Two-tone lower V-point (e.g. Erebor Forge orange lower collar insert + tiny league shield!)
    ctx.fillStyle = tipAccentColor;
    ctx.beginPath();
    ctx.moveTo(cx - 19, 28);
    ctx.lineTo(cx - 11, 21);
    ctx.lineTo(cx, 30);
    ctx.lineTo(cx + 11, 21);
    ctx.lineTo(cx + 19, 28);
    ctx.lineTo(cx, 46);
    ctx.closePath();
    ctx.fill();

    // Tiny league shield emblem at V-point
    ctx.fillStyle = '#161513';
    ctx.fillRect(cx - 5, 33, 10, 9);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(cx - 5, 33, 10, 9);
  }
  ctx.restore();
}

function getSweaterPatternTexture(palette) {
  const prim = palette.hex || '#2563eb';
  const sec = palette.secondaryHex || '#facc15';
  const trim = palette.trimHex || '#ffffff';
  const collar = palette.collarHex || sec;
  const pat = palette.jerseyPattern || 'classic_twin';
  const key = `${prim}|${sec}|${trim}|${collar}|${pat}`;
  if (_sweaterPatternTexCache.has(key)) return _sweaterPatternTexCache.get(key);

  if (typeof document === 'undefined') return null;
  const cw = 512;
  const ch = 256;
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d');

  // Base jersey fabric (u = 0.5 -> x=256 is Front +X, u = 0/1 -> x=0/512 is Back -X; y = 0 is Shoulders, y = ch is Waist Hem)
  ctx.fillStyle = prim;
  ctx.fillRect(0, 0, cw, ch);

  if (pat === 'lindon_voyagers') {
    // Lindon2.png: Warm silver-grey body + deep nautical navy shoulder yoke + cerulean V-collar + single navy waist band!
    ctx.fillStyle = sec; // #0e2947 deep nautical navy shoulder yoke
    ctx.fillRect(0, 0, cw, 50);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
    ctx.fillRect(0, 50, cw, 2);
    // Single crisp horizontal deep navy stripe above silver-grey bottom hem
    ctx.fillStyle = sec;
    ctx.fillRect(0, ch - 58, cw, 26);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
    ctx.fillRect(0, ch - 12, cw, 2);
    // Cerulean sea-blue V-neck collar (#226896)
    drawFrontVNeckCollar(ctx, 256, collar, '#081b31');
  } else if (pat === 'erebor_forge') {
    // Erebor2.png: Clean solid burnt forge orange torso (or dark shoulder yoke on light road kit) + two-tone V-collar
    if (hexLuminance(prim) > 0.68) {
      ctx.fillStyle = sec;
      ctx.fillRect(0, 0, cw, 38);
    }
    ctx.fillStyle = 'rgba(0, 0, 0, 0.13)';
    ctx.fillRect(0, 42, cw, 2);
    ctx.fillRect(0, ch - 18, cw, 2);
    drawFrontVNeckCollar(ctx, 256, collar, '#141312', prim);
  } else if (pat === 'lothlorien_gold') {
    // lothlorien.png: 100% pure clean monochromatic golden Mallorn yellow sweater (zero stripes, subtle tonal seams)
    ctx.fillStyle = 'rgba(120, 78, 4, 0.16)';
    ctx.fillRect(0, 40, cw, 2);
    ctx.fillRect(0, ch - 20, cw, 2);
    drawFrontVNeckCollar(ctx, 256, collar, '#b07e06');
  } else if (pat === 'ironhills_breakers') {
    // IronHills2.png: Deep iron-crimson red body + dark iron-charcoal V-collar + single wide charcoal waist band
    if (hexLuminance(prim) > 0.68) {
      ctx.fillStyle = sec;
      ctx.fillRect(0, 0, cw, 38);
    }
    ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
    ctx.fillRect(0, 40, cw, 2);
    ctx.fillStyle = sec; // #2b1f1b wide charcoal waist band
    ctx.fillRect(0, ch - 72, cw, 38);
    drawFrontVNeckCollar(ctx, 256, collar, '#1a1210');
  } else if (pat === 'rohan_riders') {
    // rohan.png: Deep Riddermark forest green body & green V-collar + adjacent dark-brown (#332112) & khaki-gold (#8e783e) waist band
    if (hexLuminance(prim) > 0.68) {
      ctx.fillStyle = sec;
      ctx.fillRect(0, 0, cw, 38);
    }
    ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
    ctx.fillRect(0, 40, cw, 2);
    ctx.fillStyle = sec; // #332112 dark saddle-brown upper stripe
    ctx.fillRect(0, ch - 68, cw, 20);
    ctx.fillStyle = trim; // #8e783e warm antique khaki-gold lower stripe
    ctx.fillRect(0, ch - 48, cw, 15);
    drawFrontVNeckCollar(ctx, 256, collar, '#082710');
  } else if (pat === 'buckland_bounders') {
    // buckland.png: Deep charcoal-black body (or charcoal road shoulder yoke on light clash kit) + pine-spruce & cream waist band
    if (hexLuminance(prim) > 0.68) {
      ctx.fillStyle = sec;
      ctx.fillRect(0, 0, cw, 38);
    }
    ctx.fillStyle = sec; // #253f37 muted Brandywine pine-spruce upper stripe
    ctx.fillRect(0, ch - 78, cw, 24);
    ctx.fillStyle = trim; // #b5ac94 warm oatmeal-parchment cream lower stripe
    ctx.fillRect(0, ch - 54, cw, 24);
    drawFrontVNeckCollar(ctx, 256, collar, '#0c0d0b');
  } else if (pat === 'royal_yoke') {
    ctx.fillStyle = sec;
    ctx.fillRect(0, 0, cw, 58);
    ctx.fillStyle = trim;
    ctx.fillRect(0, 58, cw, 9);
    ctx.fillStyle = trim;
    ctx.fillRect(0, ch - 52, cw, 8);
    ctx.fillStyle = sec;
    ctx.fillRect(0, ch - 44, cw, 28);
    ctx.fillStyle = trim;
    ctx.fillRect(0, ch - 16, cw, 7);
  } else if (pat === 'heritage_triple') {
    ctx.fillStyle = sec;
    ctx.fillRect(0, 0, cw, 34);
    ctx.fillStyle = trim;
    ctx.fillRect(0, 34, cw, 7);
    ctx.fillStyle = trim;
    ctx.fillRect(0, ch - 68, cw, 11);
    ctx.fillStyle = sec;
    ctx.fillRect(0, ch - 53, cw, 22);
    ctx.fillStyle = trim;
    ctx.fillRect(0, ch - 27, cw, 11);
  } else if (pat === 'chevron_band') {
    ctx.fillStyle = sec;
    ctx.fillRect(0, 0, cw, 36);
    const drawChevron = (color, yBase, thick) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, yBase + 26);
      ctx.lineTo(128, yBase - 14);
      ctx.lineTo(256, yBase + 28);
      ctx.lineTo(384, yBase - 14);
      ctx.lineTo(512, yBase + 26);
      ctx.lineTo(512, yBase + 26 + thick);
      ctx.lineTo(384, yBase - 14 + thick);
      ctx.lineTo(256, yBase + 28 + thick);
      ctx.lineTo(128, yBase - 14 + thick);
      ctx.lineTo(0, yBase + 26 + thick);
      ctx.closePath();
      ctx.fill();
    };
    drawChevron(trim, ch - 68, 9);
    drawChevron(sec, ch - 59, 26);
    drawChevron(trim, ch - 33, 8);
  } else if (pat === 'chest_sash') {
    ctx.fillStyle = sec;
    ctx.fillRect(0, 0, cw, 32);
    ctx.fillStyle = trim;
    ctx.fillRect(0, 92, cw, 8);
    ctx.fillStyle = sec;
    ctx.fillRect(0, 100, cw, 48);
    ctx.fillStyle = trim;
    ctx.fillRect(0, 148, cw, 8);
    ctx.fillStyle = sec;
    ctx.fillRect(0, ch - 26, cw, 18);
  } else if (pat === 'armor_trim') {
    ctx.fillStyle = sec;
    ctx.fillRect(0, 0, cw, 48);
    ctx.fillStyle = trim;
    ctx.fillRect(0, 48, cw, 7);
    for (const cx of [128, 384]) {
      ctx.fillStyle = sec;
      ctx.fillRect(cx - 28, 48, 56, ch - 48);
      ctx.fillStyle = trim;
      ctx.fillRect(cx - 32, 48, 5, ch - 48);
      ctx.fillRect(cx + 27, 48, 5, ch - 48);
    }
    ctx.fillStyle = sec;
    ctx.fillRect(0, ch - 34, cw, 22);
    ctx.fillStyle = trim;
    ctx.fillRect(0, ch - 39, cw, 6);
  } else {
    ctx.fillStyle = sec;
    ctx.fillRect(0, 0, cw, 42);
    ctx.fillStyle = trim;
    ctx.fillRect(0, 42, cw, 8);
    ctx.fillStyle = sec;
    ctx.fillRect(0, ch - 54, cw, 20);
    ctx.fillStyle = trim;
    ctx.fillRect(0, ch - 30, cw, 14);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  _sweaterPatternTexCache.set(key, tex);
  return tex;
}

/**
 * Generates 3D sleeve striping & wrist-cuff texture (`y = 0` is shoulder top `v = 1`, `y = ch` is wrist cuff `v = 0`).
 */
function getSleevePatternTexture(palette) {
  const prim = palette.hex || '#2563eb';
  const sec = palette.secondaryHex || '#facc15';
  const trim = palette.trimHex || '#ffffff';
  const pat = palette.jerseyPattern || 'classic_twin';
  const key = `slv|${prim}|${sec}|${trim}|${pat}`;
  if (_sleevePatternTexCache.has(key)) return _sleevePatternTexCache.get(key);
  if (typeof document === 'undefined') return null;

  const cw = 128;
  const ch = 256;
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = prim;
  ctx.fillRect(0, 0, cw, ch);

  if (pat === 'lindon_voyagers') {
    // Lindon2.png: Deep navy shoulder cap at very top + clean silver-grey mid-sleeve + solid deep navy wrist cuff!
    ctx.fillStyle = sec;
    ctx.fillRect(0, 0, cw, 34);
    ctx.fillStyle = sec;
    ctx.fillRect(0, ch - 76, cw, 76);
  } else if (pat === 'erebor_forge') {
    // Erebor2.png: Bold jet-black band + thin orange gap + molten forge-gold band at mid-sleeve!
    ctx.fillStyle = sec; // #161513 jet-black band
    ctx.fillRect(0, 94, cw, 40);
    ctx.fillStyle = trim; // #d6932a molten gold band directly below
    ctx.fillRect(0, 137, cw, 16);
  } else if (pat === 'lothlorien_gold') {
    // lothlorien.png: 100% pure clean monochromatic Mallorn gold sleeve!
    ctx.fillStyle = 'rgba(120, 78, 4, 0.15)';
    ctx.fillRect(0, ch - 14, cw, 2);
  } else if (pat === 'ironhills_breakers') {
    // IronHills2.png: Single solid dark iron-charcoal mid-sleeve elbow band (#2b1f1b), clean crimson cuff!
    ctx.fillStyle = sec;
    ctx.fillRect(0, 102, cw, 42);
  } else if (pat === 'rohan_riders') {
    // rohan.png: Adjacent dark saddle-brown (#332112) + warm antique khaki-gold (#8e783e) elbow band!
    ctx.fillStyle = sec;
    ctx.fillRect(0, 102, cw, 24);
    ctx.fillStyle = trim;
    ctx.fillRect(0, 126, cw, 18);
  } else if (pat === 'buckland_bounders') {
    // buckland.png: Adjacent Brandywine pine-spruce (#253f37) + warm parchment cream (#b5ac94) elbow band!
    ctx.fillStyle = sec;
    ctx.fillRect(0, 98, cw, 28);
    ctx.fillStyle = trim;
    ctx.fillRect(0, 126, cw, 28);
  } else if (pat === 'royal_yoke') {
    ctx.fillStyle = sec;
    ctx.fillRect(0, 0, cw, 42);
    ctx.fillStyle = trim;
    ctx.fillRect(0, 42, cw, 8);
    ctx.fillStyle = trim;
    ctx.fillRect(0, 114, cw, 8);
    ctx.fillStyle = sec;
    ctx.fillRect(0, 122, cw, 24);
    ctx.fillStyle = trim;
    ctx.fillRect(0, 146, cw, 8);
  } else {
    ctx.fillStyle = trim;
    ctx.fillRect(0, 104, cw, 10);
    ctx.fillStyle = sec;
    ctx.fillRect(0, 118, cw, 24);
    ctx.fillStyle = trim;
    ctx.fillRect(0, 146, cw, 10);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  _sleevePatternTexCache.set(key, tex);
  return tex;
}

/**
 * Generates matching hockey sock texture (`ShinSockLeft` / `ShinSockRight`).
 */
function getSockPatternTexture(palette) {
  const prim = palette.hex || '#2563eb';
  const sec = palette.secondaryHex || '#facc15';
  const trim = palette.trimHex || '#ffffff';
  const pat = palette.jerseyPattern || 'classic_twin';
  const key = `sck|${prim}|${sec}|${trim}|${pat}`;
  if (_sockPatternTexCache.has(key)) return _sockPatternTexCache.get(key);
  if (typeof document === 'undefined') return null;

  const cw = 64;
  const ch = 128;
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = prim;
  ctx.fillRect(0, 0, cw, ch);

  if (pat === 'lothlorien_gold') {
    // Pure clean Mallorn gold socks
  } else if (pat === 'lindon_voyagers' || pat === 'ironhills_breakers') {
    ctx.fillStyle = sec;
    ctx.fillRect(0, 48, cw, 24);
  } else if (pat === 'erebor_forge') {
    ctx.fillStyle = sec;
    ctx.fillRect(0, 44, cw, 22);
    ctx.fillStyle = trim;
    ctx.fillRect(0, 68, cw, 10);
  } else if (pat === 'rohan_riders' || pat === 'buckland_bounders') {
    ctx.fillStyle = sec;
    ctx.fillRect(0, 44, cw, 16);
    ctx.fillStyle = trim;
    ctx.fillRect(0, 60, cw, 15);
  } else {
    ctx.fillStyle = trim;
    ctx.fillRect(0, 44, cw, 6);
    ctx.fillStyle = sec;
    ctx.fillRect(0, 52, cw, 16);
    ctx.fillStyle = trim;
    ctx.fillRect(0, 70, cw, 6);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  _sockPatternTexCache.set(key, tex);
  return tex;
}

function hexLuminance(hexStr) {
  const clean = String(hexStr || '#000000').replace('#', '');
  if (clean.length !== 6) return 0.5;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

function getJerseyNumberTexture(numVal, palette) {
  const numStr = String(numVal ?? '').trim();
  if (!numStr || typeof document === 'undefined') return null;
  const prim = palette.hex || '#2563eb';
  const sec = palette.secondaryHex || '#facc15';
  const trim = palette.trimHex || '#ffffff';
  const customFill = palette.numberFill || '';
  const customStroke = palette.numberStroke || '';
  const key = `${numStr}|${prim}|${sec}|${trim}|${customFill}|${customStroke}`;
  if (_jerseyNumberTexCache.has(key)) return _jerseyNumberTexCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);

  const primLum = hexLuminance(prim);
  const fillCol = customFill || (primLum > 0.62 ? '#0f172a' : (hexLuminance(trim) > 0.65 ? trim : '#ffffff'));
  const strokeCol = customStroke || (
    Math.abs(hexLuminance(sec) - hexLuminance(fillCol)) > 0.22
      ? sec
      : (primLum > 0.62 ? sec : '#0f172a')
  );

  const fontSize = numStr.length >= 2 ? 156 : 172;
  ctx.font = `900 ${fontSize}px Impact, "Arial Black", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';

  // Outer contrast halo + team outline + crisp block fill
  const fillLum = hexLuminance(fillCol);
  ctx.strokeStyle = fillLum < 0.25 ? 'rgba(255,255,255,0.72)' : 'rgba(15,23,42,0.88)';
  ctx.lineWidth = 26;
  ctx.strokeText(numStr, 128, 134);

  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = 15;
  ctx.strokeText(numStr, 128, 134);

  ctx.fillStyle = fillCol;
  ctx.fillText(numStr, 128, 134);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  _jerseyNumberTexCache.set(key, tex);
  return tex;
}

function applyCylindricalTorsoUVs(geom) {
  if (!geom || !geom.attributes || !geom.attributes.position) return geom;
  const cloned = geom.clone();
  cloned.computeBoundingBox();
  const bb = cloned.boundingBox;
  const minY = bb ? bb.min.y : -1.2;
  const spanY = Math.max(0.05, (bb ? bb.max.y : 1.2) - minY);
  const pos = cloned.attributes.position;
  const uvArr = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const u = (Math.atan2(z, x) / (Math.PI * 2)) + 0.5;
    const v = clamp((y - minY) / spanY, 0, 1);
    uvArr[i * 2] = u;
    uvArr[i * 2 + 1] = v;
  }
  cloned.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
  return cloned;
}

const _goaliePadTexCache = new Map();

function hexToRgb01(hex) {
  const n = typeof hex === 'number' ? hex : parseInt(String(hex || '#ffffff').replace('#', ''), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function rgb01ToHex(r, g, b) {
  const ri = clamp(Math.round(r * 255), 0, 255);
  const gi = clamp(Math.round(g * 255), 0, 255);
  const bi = clamp(Math.round(b * 255), 0, 255);
  return (ri << 16) | (gi << 8) | bi;
}

function rgbDist01(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

function mixHex(hexA, hexB, t) {
  const a = hexToRgb01(hexA);
  const b = hexToRgb01(hexB);
  return rgb01ToHex(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t));
}

function rgbToHsl01(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) * 0.5;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h /= 6;
  }
  return [h, s, l];
}

function hsl01ToHex(h, s, l) {
  let r;
  let g;
  let b;
  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p, q, tOrig) => {
      let t = tOrig;
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }
  return rgb01ToHex(r, g, b);
}

/**
 * Computes bright, vivid primary-team-colored goalie pads (`padMain`) with crisp
 * team secondary/trim accents (`padAccent`, `padTrim`) so every team's goalie wears
 * unmistakable bright primary team pads with clean edge/pocket accents.
 */
function resolveGoaliePadColors(palette) {
  const pri = palette.skater ?? 0x2563eb;
  const sec = palette.secondary !== undefined ? palette.secondary : 0xfacc15;
  const trm = palette.trim !== undefined ? palette.trim : 0xf8fafc;
  const hlm = palette.helmet !== undefined ? palette.helmet : sec;

  const priRgb = hexToRgb01(pri);
  const secRgb = hexToRgb01(sec);
  const trmRgb = hexToRgb01(trm);
  const hlmRgb = hexToRgb01(hlm);
  const [h, s, l] = rgbToHsl01(priRgb[0], priRgb[1], priRgb[2]);
  const [hSec, sSec, lSec] = rgbToHsl01(secRgb[0], secRgb[1], secRgb[2]);
  const [, , lHlm] = rgbToHsl01(hlmRgb[0], hlmRgb[1], hlmRgb[2]);

  // On light road clash jerseys (`isAlternate: true` with `l > 0.60`), `sec` holds the team's true bold primary color!
  // Anchor goalie pads/glove/blocker to `sec` so road goalies keep their signature team gear instead of turning ice-white!
  const useSecForPads = Boolean(palette.isAlternate && l > 0.60 && lSec <= 0.68);
  const [pH, pS, pL] = useSecForPads ? [hSec, sSec, lSec] : [h, s, l];

  let padMain;
  if (pS >= 0.18 && pL <= 0.74) {
    // Chromatic team color: keep exact hue and ensure bright, vivid saturation & lightness!
    const sPad = clamp(Math.max(pS, pS + 0.12), 0.48, 0.94);
    const lPad = clamp(Math.max(pL + 0.05, 0.40 + pL * 0.28), 0.40, 0.61);
    padMain = hsl01ToHex(pH, sPad, lPad);
  } else if (pL > 0.60) {
    // Native light silver / stone-ivory primary (e.g. Lindon, Minas Tirith, Team White): warm pewter-ivory below ice-white so pads pop against #f5faff ice!
    padMain = hsl01ToHex(pH, clamp(Math.max(pS * 1.15, 0.08), 0.08, 0.36), clamp(pL - 0.06, 0.68, 0.79));
  } else {
    // Sleek charcoal/black primary (e.g. Buckland): clean lifted obsidian primary so 3D pad contours read clearly
    padMain = hsl01ToHex(pH, clamp(pS, 0, 0.18), clamp(Math.max(pL + 0.08, 0.17), 0.17, 0.25));
  }

  // Goalie mask shell: never ice-white (`l > 0.66`), so the goalie's head always stands out sharply against white ice!
  const maskMain = l <= 0.66
    ? pri
    : (lHlm <= 0.62 ? hlm : (lSec <= 0.64 ? sec : 0x1e293b));

  const mainRgb = hexToRgb01(padMain);
  const padAccent = rgbDist01(mainRgb, secRgb) >= 0.22
    ? sec
    : (rgbDist01(mainRgb, trmRgb) >= 0.22 ? trm : (pL > 0.52 ? 0x0f172a : 0xf8fafc));
  const padTrim = rgbDist01(mainRgb, trmRgb) >= 0.18 && trm !== padAccent
    ? trm
    : (rgbDist01(mainRgb, secRgb) >= 0.18 ? sec : 0xf8fafc);

  // Modern NHL Goalie Breezers / Pants (covering waist & upper thighs above the knees):
  // Dark black/charcoal or deep dark muted secondary nylon shell so the upper-leg pants
  // clearly contrast with the bright solid team-colored leg pads strapped over the shins & knees!
  const [, , lPadOut] = rgbToHsl01(mainRgb[0], mainRgb[1], mainRgb[2]);
  let pantMain;
  if (lPadOut < 0.28) {
    // Dark/black leg pads (e.g. Buckland): use a dark muted secondary / slate-navy pant shell for subtle pro contrast
    const baseHue = sSec >= 0.14 ? hSec : h;
    const baseSat = sSec >= 0.14 ? clamp(sSec * 0.48, 0.14, 0.36) : 0.14;
    pantMain = hsl01ToHex(baseHue, baseSat, 0.21);
  } else if (palette.pants !== undefined) {
    const pRgb = hexToRgb01(palette.pants);
    const [hp, sp, lp] = rgbToHsl01(pRgb[0], pRgb[1], pRgb[2]);
    // Keep pants dark & muted even if palette.pants was moderately bright
    const useSec = rgbDist01(pRgb, mainRgb) < 0.18 && sSec >= 0.12 && lSec < 0.55;
    const hueUse = useSec ? hSec : hp;
    const satUse = clamp((useSec ? sSec : sp) * 0.52, 0.05, 0.34);
    const litUse = clamp(Math.min(lp, 0.17), 0.10, 0.18);
    pantMain = hsl01ToHex(hueUse, satUse, litUse);
  } else if (lSec <= 0.42) {
    pantMain = hsl01ToHex(hSec, clamp(sSec * 0.50, 0.05, 0.34), clamp(lSec * 0.48, 0.10, 0.18));
  } else {
    // Default pro black/charcoal nylon shell tinted subtly with secondary/primary hue
    pantMain = mixHex(0x121720, sec, 0.14);
  }
  const pantPiping = mixHex(pantMain, padAccent, 0.58);

  return { padMain, padAccent, padTrim, pantMain, pantPiping, maskMain };
}

function applyPlanarPadUVs(geom) {
  if (!geom || !geom.attributes || !geom.attributes.position) return geom;
  const cloned = geom.clone();
  cloned.computeBoundingBox();
  const bb = cloned.boundingBox;
  const minY = bb ? bb.min.y : -1;
  const minZ = bb ? bb.min.z : -0.6;
  const spanY = Math.max(0.05, (bb ? bb.max.y : 1) - minY);
  const spanZ = Math.max(0.05, (bb ? bb.max.z : 0.6) - minZ);
  const pos = cloned.attributes.position;
  const uvArr = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uvArr[i * 2] = clamp((pos.getZ(i) - minZ) / spanZ, 0, 1);
    uvArr[i * 2 + 1] = clamp((pos.getY(i) - minY) / spanY, 0, 1);
  }
  cloned.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
  return cloned;
}

function getGoaliePadTexture(palette) {
  if (typeof document === 'undefined') return null;
  const { padMain, padAccent, padTrim } = resolveGoaliePadColors(palette);
  const key = `solidpri|${padMain}|${padAccent}|${padTrim}`;
  if (_goaliePadTexCache.has(key)) return _goaliePadTexCache.get(key);

  const hexCss = h => `#${h.toString(16).padStart(6, '0')}`;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  // Predominantly one bright solid primary team color across the pad face
  ctx.fillStyle = hexCss(padMain);
  ctx.fillRect(0, 0, 256, 256);

  // Clean, subtle outer leather binding accent & inner roll highlight
  const edgeAccent = mixHex(padMain, padAccent, 0.55);
  ctx.fillStyle = hexCss(edgeAccent);
  ctx.fillRect(0, 0, 8, 256);
  ctx.fillRect(248, 0, 8, 256);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.11)';
  ctx.fillRect(26, 0, 3, 256);
  ctx.fillRect(227, 0, 3, 256);

  // Subtle horizontal knee-roll stitch lines for padded 3D depth
  ctx.fillStyle = 'rgba(15, 23, 42, 0.15)';
  for (const sy of [42, 118, 198]) {
    ctx.fillRect(0, sy, 256, 3);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  _goaliePadTexCache.set(key, tex);
  return tex;
}

function getModelSignature(player, hasCustomLoaded = false) {
  const b = player.build || {};
  const colorKey = player.teamId || player.team || 'blue';
  const pal = getPlayerJerseyPalette(player) || TEAM_COLORS[colorKey] || TEAM_COLORS.blue;
  const charId = player.player_id || player.name || '';
  const hand = player.hand || 'R';
  const num = player.num || '';
  const villKey = player.isRingDude
    ? `RD:${player.ringDudeKey || ''}`
    : (player.isEmergencyVillager ? `V:${player.villagerHatStyle || 'straw'}` : 'P');
  return `${charId}|${num}|${villKey}|${player.model || ''}|${hasCustomLoaded ? 1 : 0}|${colorKey}|${pal.isAlternate ? 1 : 0}|${pal.hex}|${pal.secondaryHex || ''}|${pal.trimHex || ''}|${pal.collarHex || ''}|${pal.jerseyPattern || ''}|${pal.logoUrl || ''}|${player.isGoalie ? 1 : 0}|${player.isCaptain ? 1 : 0}|${hand}|${b.heightFt || 6}|${b.widthScale || 1}|${b.reachScale || 1}`;
}

/**
 * Reflects an Object3D subtree (e.g. ArmLeftPivot & ArmRightPivot + StickPivot) across
 * the local Z = 0 sagittal plane so Left-handed ('L') skaters hold their stick on the
 * left side while preserving 100% of head/face/jersey/scar asymmetry and FrontSide normals!
 */
function mirrorSubtreeAcrossZ(rootNode) {
  if (!rootNode) return;
  rootNode.traverse(node => {
    node.position.z = -node.position.z;
    node.quaternion.x = -node.quaternion.x;
    node.quaternion.y = -node.quaternion.y;
    node.rotation.setFromQuaternion(node.quaternion);

    if (node.isMesh && node.geometry && node.geometry.attributes && node.geometry.attributes.position) {
      const g = node.geometry.index ? node.geometry.toNonIndexed() : node.geometry.clone();
      const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        pos.setZ(i, -pos.getZ(i));
      }
      const norm = g.attributes.normal;
      if (norm) {
        for (let i = 0; i < norm.count; i++) {
          norm.setZ(i, -norm.getZ(i));
        }
      }
      // Swap vertices (i+1 <-> i+2) on each triangle so outward FrontSide winding stays intact
      for (const attr of Object.values(g.attributes)) {
        const itemSize = attr.itemSize;
        const arr = attr.array;
        for (let tri = 0; tri + 2 < attr.count; tri += 3) {
          const i1 = (tri + 1) * itemSize;
          const i2 = (tri + 2) * itemSize;
          for (let k = 0; k < itemSize; k++) {
            const tmp = arr[i1 + k];
            arr[i1 + k] = arr[i2 + k];
            arr[i2 + k] = tmp;
          }
        }
        attr.needsUpdate = true;
      }
      node.geometry = g;
    }
  });
}

const SKATER_UPPER_ARM_LEN = 1.28;
const SKATER_FOREARM_LEN = 1.40;
const SKATER_STICK_SHAFT_LEN = 4.90;

const _ikVecA = new THREE.Vector3();
const _ikVecB = new THREE.Vector3();
const _ikVecC = new THREE.Vector3();
const _ikVecD = new THREE.Vector3();
const _ikVecE = new THREE.Vector3();
const _ikVecF = new THREE.Vector3();
const _ikDownAxis = new THREE.Vector3(0, -1, 0);
const _ikFwdAxis = new THREE.Vector3(1, 0, 0);
const _ikQuatA = new THREE.Quaternion();
const _ikQuatB = new THREE.Quaternion();
const _ikQuatC = new THREE.Quaternion();
const _ikMat4 = new THREE.Matrix4();

function setQuaternionFromBasis(outQuat, xAxis, upHint) {
  _ikVecD.copy(xAxis).normalize();
  _ikVecE.crossVectors(_ikVecD, upHint);
  if (_ikVecE.lengthSq() < 1e-6) {
    _ikVecE.set(0, 0, 1);
    _ikVecE.addScaledVector(_ikVecD, -_ikVecE.dot(_ikVecD));
  }
  _ikVecE.normalize(); // Z = normalize(X x upHint)
  _ikVecF.crossVectors(_ikVecE, _ikVecD).normalize(); // Y = Z x X
  _ikMat4.makeBasis(_ikVecD, _ikVecF, _ikVecE);
  outQuat.setFromRotationMatrix(_ikMat4);
}

/**
 * Resolves each goalie's signature athletic crouch style:
 *  - 'low_athletic': deep wide crouch, aggressive active hands extended out & forward (Fili, Nori, Merry, Theodred, Smeagol)
 *  - 'hybrid_balanced': modern pro butterfly ready crouch with projected catcher & blocker (Sam, Gloin, Hama, Gamling, Bifur, Shagrat)
 *  - 'tall_positional': compact positional crouch — still clearly crouched with bent knees & extended hands, slightly taller chest (Celeborn, Durin IV, Beregrond, Dori, Bombur, Mouth of Sauron, Gothmog)
 */
const GOALIE_STANCE_BY_ID = {
  fili: 'low_athletic',
  nori: 'low_athletic',
  merry: 'low_athletic',
  merrybrandybuck: 'low_athletic',
  theodred: 'low_athletic',
  smeagol: 'low_athletic',
  sam: 'hybrid_balanced',
  samwise: 'hybrid_balanced',
  samgamgee: 'hybrid_balanced',
  gloin: 'hybrid_balanced',
  hama: 'hybrid_balanced',
  gamling: 'hybrid_balanced',
  bifur: 'hybrid_balanced',
  shagrat: 'hybrid_balanced',
  bilbo: 'hybrid_balanced',
  celeborn: 'tall_positional',
  duriniv: 'tall_positional',
  beregrond: 'tall_positional',
  dori: 'tall_positional',
  bombur: 'tall_positional',
  mouthofsauron: 'tall_positional',
  gothmog: 'tall_positional'
};

const GOALIE_STANCE_PROFILES = {
  low_athletic: {
    style: 'low_athletic',
    drop: 0.92,
    hipPitch: -0.40,
    headUp: 0.34,
    thighPitch: 1.12,
    thighRoll: 0.44,
    kneeBend: -1.48,
    kneeFlare: 0.26,
    gloveZ: 0.84,
    gloveX: 0.32,
    gloveY: 0.18,
    blockerZ: 0.62,
    blockerX: -0.26,
    blockerY: -0.15
  },
  hybrid_balanced: {
    style: 'hybrid_balanced',
    drop: 0.78,
    hipPitch: -0.34,
    headUp: 0.28,
    thighPitch: 1.00,
    thighRoll: 0.38,
    kneeBend: -1.36,
    kneeFlare: 0.22,
    gloveZ: 0.74,
    gloveX: 0.26,
    gloveY: 0.15,
    blockerZ: 0.54,
    blockerX: -0.21,
    blockerY: -0.12
  },
  tall_positional: {
    style: 'tall_positional',
    drop: 0.64,
    hipPitch: -0.28,
    headUp: 0.24,
    thighPitch: 0.88,
    thighRoll: 0.32,
    kneeBend: -1.22,
    kneeFlare: 0.18,
    gloveZ: 0.64,
    gloveX: 0.20,
    gloveY: 0.12,
    blockerZ: 0.46,
    blockerX: -0.17,
    blockerY: -0.09
  }
};

function resolveGoalieStanceProfile(player) {
  const rawId = String((player && (player.player_id || player.name)) || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '');
  let key = GOALIE_STANCE_BY_ID[rawId];
  if (!key) {
    const sk = (player && player.skills) || (player && player.ratings) || {};
    const ath = sk.athleticism || sk.reflexes || 84;
    const pos = sk.positioning || 84;
    key = ath - pos >= 5 ? 'low_athletic' : (pos - ath >= 4 ? 'tall_positional' : 'hybrid_balanced');
  }
  return GOALIE_STANCE_PROFILES[key] || GOALIE_STANCE_PROFILES.hybrid_balanced;
}

/**
 * Exact closed-form 2-bone analytical arm IK in `HipPivot` local space.
 * Places `armPivot` (shoulder, length `L1` along `-Y`) and `forearmPivot` (elbow, length `L2` along `-Y`)
 * so the hockey glove palm lands directly on `targetInHip` while bending the elbow naturally toward `poleHint`.
 */
function solveTwoBoneArmInHipSpace(armPivot, forearmPivot, targetInHip, poleHint, L1 = SKATER_UPPER_ARM_LEN, L2 = SKATER_FOREARM_LEN) {
  if (!armPivot || !forearmPivot) return;
  const S = armPivot.position;
  _ikVecA.subVectors(targetInHip, S);
  const rawDist = _ikVecA.length();
  if (rawDist < 1e-4) return;

  const maxReach = L1 + L2 - 0.015;
  const d = clamp(rawDist, 0.34, maxReach);
  _ikVecA.multiplyScalar(1 / rawDist); // u_dir (unit vector S -> T)

  // Orthogonalize poleHint against u_dir to get elbow bend plane normal
  const proj = poleHint.dot(_ikVecA);
  _ikVecB.copy(poleHint).addScaledVector(_ikVecA, -proj);
  if (_ikVecB.lengthSq() < 1e-5) {
    _ikVecB.set(-1, -0.2, S.z < 0 ? -1 : 1);
    _ikVecB.addScaledVector(_ikVecA, -_ikVecB.dot(_ikVecA));
  }
  _ikVecB.normalize(); // u_pole

  const cosAlpha = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
  const sinAlpha = Math.sqrt(Math.max(0, 1 - cosAlpha * cosAlpha));

  // Upper-arm unit direction d1: S -> Elbow
  _ikVecC.copy(_ikVecA).multiplyScalar(cosAlpha).addScaledVector(_ikVecB, sinAlpha).normalize();
  _ikQuatA.setFromUnitVectors(_ikDownAxis, _ikVecC);
  armPivot.quaternion.copy(_ikQuatA);

  // Elbow position E = S + L1 * d1; forearm direction d2 = normalize(clampedTarget - E)
  const clampedTargetX = S.x + _ikVecA.x * d;
  const clampedTargetY = S.y + _ikVecA.y * d;
  const clampedTargetZ = S.z + _ikVecA.z * d;
  const elbowX = S.x + _ikVecC.x * L1;
  const elbowY = S.y + _ikVecC.y * L1;
  const elbowZ = S.z + _ikVecC.z * L1;

  _ikVecB.set(clampedTargetX - elbowX, clampedTargetY - elbowY, clampedTargetZ - elbowZ);
  if (_ikVecB.lengthSq() > 1e-6) {
    _ikVecB.normalize();
    _ikQuatB.copy(_ikQuatA).invert();
    _ikVecB.applyQuaternion(_ikQuatB);
    forearmPivot.quaternion.setFromUnitVectors(_ikDownAxis, _ikVecB);
  } else {
    forearmPivot.quaternion.identity();
  }
}

/**
 * Upgrades any skater model (`.glb` or fallback) with:
 *  1. Articulated Knee (`SkaterKneeLeftPivot` / `SkaterKneeRightPivot`) & Skate Ankle (`SkaterAnkleLeftPivot` / `SkaterAnkleRightPivot`) joints
 *     for realistic bent-knee crouched skating, wide V-stride push-offs, heel recovery, crossovers & hockey stops.
 *  2. 2-bone Articulated Arms (`ArmLeftPivot` -> `ForearmLeftPivot`, `ArmRightPivot` -> `ForearmRightPivot`) with team-striped sleeves & padded gloves.
 *  3. `HipPivot`-mounted Two-Handed Pro Hockey Stick (`StickPivot` + `StickBladePivot`) gripped simultaneously by both top and bottom hands!
 */
function upgradeSkaterBiomechanicsRig(modelRoot, player) {
  if (!modelRoot || (player && player.isGoalie)) return;
  const hip = modelRoot.getObjectByName('HipPivot');
  if (!hip) return;

  // Extract team-styled materials already prepared by applyTeamStyleAndNormalize
  const torsoObj = modelRoot.getObjectByName('TorsoJersey');
  const oldUpperL = modelRoot.getObjectByName('UpperArmLeft');
  const oldGloveL = modelRoot.getObjectByName('GloveLeft');
  const oldThighL = modelRoot.getObjectByName('ThighLeft');
  const oldShaft = modelRoot.getObjectByName('StickShaft');
  const oldBlade = modelRoot.getObjectByName('StickBlade');

  const sleeveMat = (oldUpperL && oldUpperL.material) || (torsoObj && torsoObj.material) ||
    new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.55 });
  const pantsMat = (oldThighL && oldThighL.material) ||
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.65 });
  const gloveMat = (oldGloveL && oldGloveL.material) ||
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.45 });
  const stickMat = (oldShaft && oldShaft.material) ||
    new THREE.MeshStandardMaterial({ color: 0x1e242d, metalness: 0.35, roughness: 0.30 });
  const tapeMat = (oldBlade && oldBlade.material) ||
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.78 });

  // 1. Inject Knee & Ankle Pivots into Left & Right Skater Legs
  for (const side of ['Left', 'Right']) {
    const legPiv = hip.getObjectByName(`Leg${side}Pivot`);
    if (!legPiv || legPiv.getObjectByName(`SkaterKnee${side}Pivot`)) continue;

    const shinMesh = legPiv.getObjectByName(`ShinSock${side}`);
    const bootMesh = legPiv.getObjectByName(`SkateBoot${side}`);
    const bladeMesh = legPiv.getObjectByName(`SkateBlade${side}`);

    const kneeY = -1.16;
    const ankleRelY = -1.20; // total -2.36 below LegPivot

    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.43, 12, 10), pantsMat);
    kneeCap.name = `KneeJoint${side}`;
    kneeCap.position.set(0.04, kneeY, 0);
    kneeCap.castShadow = true;
    legPiv.add(kneeCap);

    const kneePiv = new THREE.Group();
    kneePiv.name = `SkaterKnee${side}Pivot`;
    kneePiv.position.set(0, kneeY, 0);
    legPiv.add(kneePiv);

    if (shinMesh) {
      legPiv.remove(shinMesh);
      shinMesh.position.y -= kneeY;
      kneePiv.add(shinMesh);
    }

    const anklePiv = new THREE.Group();
    anklePiv.name = `SkaterAnkle${side}Pivot`;
    anklePiv.position.set(0, ankleRelY, 0);
    kneePiv.add(anklePiv);

    for (const footPart of [bootMesh, bladeMesh]) {
      if (footPart) {
        legPiv.remove(footPart);
        footPart.position.y -= (kneeY + ankleRelY);
        anklePiv.add(footPart);
      }
    }
  }

  // 2. Rebuild Articulated 2-Bone Arms (Shoulder -> Elbow/Forearm -> Padded Hockey Glove) along local -Y
  for (const [side, defaultZ] of [['Left', -1.36], ['Right', 1.36]]) {
    let armPiv = hip.getObjectByName(`Arm${side}Pivot`);
    const shZ = armPiv ? clamp(armPiv.position.z, -1.62, 1.62) * 0.90 : defaultZ;
    if (!armPiv) {
      armPiv = new THREE.Group();
      armPiv.name = `Arm${side}Pivot`;
      hip.add(armPiv);
    } else {
      armPiv.clear();
    }
    armPiv.position.set(0.24, 2.32, shZ);
    armPiv.rotation.set(0, 0, 0);

    const shCap = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), sleeveMat);
    shCap.position.set(0, -0.04, 0);
    shCap.castShadow = true;
    armPiv.add(shCap);

    const uaGeo = applyCylindricalTorsoUVs(new THREE.CylinderGeometry(0.40, 0.36, SKATER_UPPER_ARM_LEN, 14));
    const uaMesh = new THREE.Mesh(uaGeo, sleeveMat);
    uaMesh.name = `UpperArm${side}`;
    uaMesh.position.set(0, -SKATER_UPPER_ARM_LEN * 0.5, 0);
    uaMesh.castShadow = true;
    armPiv.add(uaMesh);

    const forearmPiv = new THREE.Group();
    forearmPiv.name = `Forearm${side}Pivot`;
    forearmPiv.position.set(0, -SKATER_UPPER_ARM_LEN, 0);
    armPiv.add(forearmPiv);

    const elbowSphere = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8), sleeveMat);
    elbowSphere.castShadow = true;
    forearmPiv.add(elbowSphere);

    const faLen = 1.02;
    const faGeo = applyCylindricalTorsoUVs(new THREE.CylinderGeometry(0.35, 0.31, faLen, 14));
    const faMesh = new THREE.Mesh(faGeo, sleeveMat);
    faMesh.name = `Forearm${side}`;
    faMesh.position.set(0, -faLen * 0.5, 0);
    faMesh.castShadow = true;
    forearmPiv.add(faMesh);

    const gloveCuff = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.42, 0.60), gloveMat);
    gloveCuff.name = `GloveCuff${side}`;
    gloveCuff.position.set(0.02, -1.08, 0);
    gloveCuff.castShadow = true;
    forearmPiv.add(gloveCuff);

    const glovePalm = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.54, 0.54), gloveMat);
    glovePalm.name = `Glove${side}`;
    glovePalm.position.set(0.05, -SKATER_FOREARM_LEN, 0);
    glovePalm.castShadow = true;
    forearmPiv.add(glovePalm);
  }

  // 3. Build HipPivot-Mounted Two-Handed Pro Hockey Stick (`StickPivot` at Top-Hand Grip -> `+X` shaft to heel at +4.62)
  const staleStick = hip.getObjectByName('StickPivot');
  if (staleStick && staleStick.parent) staleStick.parent.remove(staleStick);

  const stickPiv = new THREE.Group();
  stickPiv.name = 'StickPivot';
  stickPiv.position.set(0.95, 0.72, -0.82);

  const knobMesh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.22), tapeMat);
  knobMesh.position.set(-0.22, 0, 0);
  stickPiv.add(knobMesh);

  const gripTape = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.15, 0.13), tapeMat);
  gripTape.position.set(0.02, 0, 0);
  stickPiv.add(gripTape);

  const shaftTotal = SKATER_STICK_SHAFT_LEN + 0.18;
  const shaftMesh = new THREE.Mesh(new THREE.BoxGeometry(shaftTotal, 0.13, 0.105), stickMat);
  shaftMesh.name = 'StickShaft';
  shaftMesh.position.set(SKATER_STICK_SHAFT_LEN * 0.5 - 0.09, 0, 0);
  shaftMesh.castShadow = true;
  stickPiv.add(shaftMesh);

  const bladePiv = new THREE.Group();
  bladePiv.name = 'StickBladePivot';
  bladePiv.position.set(SKATER_STICK_SHAFT_LEN, 0, 0);
  stickPiv.add(bladePiv);

  const handSign = (player && player.hand === 'L') ? -1 : 1;
  const heelJoint = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.11), stickMat);
  heelJoint.position.set(0.10, 0.06, 0);
  bladePiv.add(heelJoint);

  const bladeBody = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.36, 0.11), stickMat);
  bladeBody.position.set(0.56, 0.14, -handSign * 0.02);
  bladeBody.rotation.y = handSign * 0.06;
  bladeBody.castShadow = true;
  bladePiv.add(bladeBody);

  const bladeTape = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.37, 0.125), tapeMat);
  bladeTape.name = 'StickBlade';
  bladeTape.position.set(0.76, 0.145, -handSign * 0.06);
  bladeTape.rotation.y = handSign * 0.14;
  bladeTape.castShadow = true;
  bladePiv.add(bladeTape);

  hip.add(stickPiv);
}

function applyTeamStyleAndNormalize(modelRoot, player, crestTexture = null) {
  const colorKey = player.teamId || player.team || 'blue';
  const palette = getPlayerJerseyPalette(player) || TEAM_COLORS[colorKey] || TEAM_COLORS.blue;
  const primaryHex = palette.skater;
  const secondaryHex = palette.secondary !== undefined ? palette.secondary : primaryHex;

  // 1. Normalize arbitrary custom .glb height (e.g. 1.8m Mixamo) to 6ft base reference
  const bbox = new THREE.Box3().setFromObject(modelRoot);
  const size = new THREE.Vector3();
  bbox.getSize(size);
  const refHeight = player.isGoalie ? 6.6 : 7.2;
  let baseScale = 1.0;
  if (size.y > 0.05 && (size.y < 4.2 || size.y > 12.5)) {
    baseScale = refHeight / size.y;
  }

  // 2. Apply character-specific height & body build (e.g. 6'4" slim Aragorn, 5' heavy Gimli, 4' Hobbits)
  const build = player.build || { heightFt: 6.0, widthScale: 1.0, reachScale: 1.0 };
  const heightScale = (build.heightFt || 6.0) / 6.0;
  const widthScale = build.widthScale || 1.0;
  const reachScale = build.reachScale || heightScale;

  modelRoot.scale.set(
    baseScale * reachScale,
    baseScale * heightScale,
    baseScale * widthScale
  );
  const scaledBox = new THREE.Box3().setFromObject(modelRoot);
  if (isFinite(scaledBox.min.y)) {
    modelRoot.position.y -= scaledBox.min.y;
  }

  // Share cloned materials per source material within this player actor
  const matCache = new Map();
  let torsoMesh = null;
  const sleeveMeshes = [];
  const sockMeshes = [];
  const goaliePadMeshes = [];
  const goalieAccentMeshes = [];
  const staleGoalieStickParts = [];
  const goalieGearCols = player.isGoalie ? resolveGoaliePadColors(palette) : null;

  modelRoot.traverse(obj => {
    if (obj.name === 'CaptainBadge') {
      obj.visible = Boolean(player.isCaptain);
      obj.position.set(0.775, 0.84, 0.88);
      obj.scale.set(0.60, 0.60, 0.60);
    }
    if (
      player.isGoalie &&
      (obj.name === 'GoaliePaddle' ||
        obj.name === 'GoalieStickBlade' ||
        obj.name === 'ThighPadFaceLeft' ||
        obj.name === 'ThighPadFaceRight' ||
        obj.name === 'TrapperGlove' ||
        obj.name === 'TrapperPocket' ||
        obj.name === 'ProGoalieTrapperGroup')
    ) {
      staleGoalieStickParts.push(obj);
      return;
    }
    if (!obj.isMesh) return;
    if (obj.name === 'TorsoJersey' || obj.name === 'GoalieTorso') {
      torsoMesh = obj;
    } else if (
      obj.name === 'UpperArmLeft' ||
      obj.name === 'UpperArmRight' ||
      obj.name === 'BlockerArm' ||
      obj.name === 'CatcherArm'
    ) {
      sleeveMeshes.push(obj);
    } else if (obj.name === 'ShinSockLeft' || obj.name === 'ShinSockRight') {
      sockMeshes.push(obj);
    } else if (
      player.isGoalie &&
      (obj.name === 'LegPadLeft' ||
        obj.name === 'LegPadRight' ||
        obj.name === 'BlockerBoard' ||
        obj.name === 'TrapperGlove')
    ) {
      goaliePadMeshes.push(obj);
    } else if (
      player.isGoalie &&
      (obj.name === 'LegPadStripeLeft' ||
        obj.name === 'LegPadStripeRight' ||
        obj.name === 'KneeBlockLeft' ||
        obj.name === 'KneeBlockRight' ||
        obj.name === 'LegPadBootLeft' ||
        obj.name === 'LegPadBootRight' ||
        obj.name === 'TrapperPocket' ||
        obj.name === 'BlockerStripe')
    ) {
      goalieAccentMeshes.push(obj);
    }

    obj.castShadow = !TINY_DETAIL_RE.test(obj.name || '');
    obj.receiveShadow = false;

    const recolorMat = mat => {
      if (!mat) return mat;
      if (matCache.has(mat)) return matCache.get(mat);
      const cloned = mat.clone();
      const mName = (cloned.name || '').toLowerCase();
      if (player.isGoalie && !mName.includes('visor')) {
        cloned.transparent = false;
        cloned.opacity = 1.0;
        cloned.depthWrite = true;
      }
      if (!cloned.transparent && cloned.opacity >= 0.999) {
        cloned.side = THREE.FrontSide;
      }
      if (mName.includes('jerseytrim')) {
        cloned.color.setHex(secondaryHex);
      } else if (mName.includes('jerseyprimary') || mName === 'jersey') {
        cloned.color.setHex(primaryHex);
      } else if (mName.includes('goaliepadprimary') && goalieGearCols) {
        cloned.color.setHex(goalieGearCols.padMain);
      } else if (mName.includes('goaliemaskteam')) {
        cloned.color.setHex(goalieGearCols ? goalieGearCols.maskMain : palette.skater);
      } else if (mName.includes('helmetprimary') || mName === 'helmet') {
        cloned.color.setHex(player.isGoalie ? (goalieGearCols ? goalieGearCols.maskMain : palette.skater) : palette.helmet);
      } else if (mName.includes('pantsdark')) {
        if (player.isGoalie && goalieGearCols) {
          cloned.color.setHex(goalieGearCols.pantMain);
          cloned.roughness = 0.78;
          cloned.metalness = 0.02;
        } else if (palette.pants) {
          cloned.color.setHex(palette.pants);
        }
      } else if (mName.includes('captaingold') && (colorKey === 'yellow' || colorKey === 'lothlorien')) {
        cloned.color.setHex(0x232d36);
      }
      matCache.set(mat, cloned);
      return cloned;
    };

    if (Array.isArray(obj.material)) {
      obj.material = obj.material.map(recolorMat);
    } else if (obj.material) {
      obj.material = recolorMat(obj.material);
    }
  });

  // Upgrade Goalie 3D Equipment Anatomy:
  //  1. Dark/muted boxy padded Goalie Breezers/Pants protecting waist & upper thighs (`PadLeftPivot` / `PadRightPivot`)
  //  2. Dark inner leg/calf channel, medial knee landing blocks & calf straps behind the pads
  //  3. Bright solid team-colored flat-face Leg Pads strapped to the shins (`KneeLeftPivot` / `KneeRightPivot`),
  //     sticking out forward away from the legs and extending up OVER the knees (`LegPadThighRise`)!
  if (player.isGoalie && goalieGearCols) {
    for (const part of staleGoalieStickParts) {
      if (part.parent) part.parent.remove(part);
    }
    const prevStick = modelRoot.getObjectByName('GoalieStickPivot');
    if (prevStick && prevStick.parent) prevStick.parent.remove(prevStick);

    const goaliePantMat = new THREE.MeshStandardMaterial({
      color: goalieGearCols.pantMain,
      roughness: 0.78,
      metalness: 0.02
    });
    const goaliePantHemMat = new THREE.MeshStandardMaterial({
      color: mixHex(goalieGearCols.pantMain, 0x070a10, 0.32),
      roughness: 0.82,
      metalness: 0.02
    });
    const goaliePantPipeMat = new THREE.MeshStandardMaterial({
      color: goalieGearCols.pantPiping,
      roughness: 0.55,
      metalness: 0.06
    });
    const innerLegWrapMat = new THREE.MeshStandardMaterial({
      color: 0x141922,
      roughness: 0.80,
      metalness: 0.03
    });
    const strapDarkMat = new THREE.MeshStandardMaterial({
      color: 0x0d1118,
      roughness: 0.68,
      metalness: 0.08
    });
    const kneeStackMat = new THREE.MeshStandardMaterial({
      color: 0x1d2432,
      roughness: 0.66,
      metalness: 0.05
    });
    const padSolidMainMat = new THREE.MeshStandardMaterial({
      color: goalieGearCols.padMain,
      roughness: 0.34,
      metalness: 0.07
    });

    const waistPants = modelRoot.getObjectByName('GoaliePants');
    if (waistPants && waistPants.isMesh) {
      waistPants.material = goaliePantMat;
      waistPants.scale.set(1.08, 1.06, 1.06);
    }
    const hipNode = modelRoot.getObjectByName('HipPivot');
    if (hipNode && !hipNode.getObjectByName('GoalieBreezerSeat')) {
      // Solid padded breezer waist/seat bridge sealing the hip/groin gap between GoalieTorso and flared thighs
      // so goal lines and blue creases never peek through the crouched goalie from behind in 3D Game Cam!
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.94, 2.22), goaliePantMat);
      seat.name = 'GoalieBreezerSeat';
      seat.position.set(0.02, -0.14, 0);
      seat.castShadow = true;
      hipNode.add(seat);
    }

    for (const [side, sideSign] of [['Left', -1], ['Right', 1]]) {
      const padPiv = modelRoot.getObjectByName(`Pad${side}Pivot`);
      const kneePiv = modelRoot.getObjectByName(`Knee${side}Pivot`);
      const thighMesh = modelRoot.getObjectByName(`GoalieThigh${side}`);
      if (thighMesh && thighMesh.isMesh) {
        thighMesh.material = goaliePantMat;
      }

      // 1. Boxy Padded Goalie Breezer Thigh Barrel on upper leg (`PadPivot`)
      if (padPiv && !padPiv.getObjectByName(`GoaliePantShell${side}`)) {
        const shell = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.96, 1.18), goaliePantMat);
        shell.name = `GoaliePantShell${side}`;
        shell.position.set(0.03, -0.46, 0);
        shell.castShadow = true;
        padPiv.add(shell);

        const cuff = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.15, 1.24), goaliePantHemMat);
        cuff.name = `GoaliePantCuff${side}`;
        cuff.position.set(0.04, -0.90, 0);
        padPiv.add(cuff);

        const pipe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.92, 0.06), goaliePantPipeMat);
        pipe.name = `GoaliePantPipe${side}`;
        pipe.position.set(0.05, -0.46, sideSign * 0.60);
        padPiv.add(pipe);
      }

      // 2. Inner Shin/Calf Leg Channel + Straps + Seamless Protruding Over-the-Knee Flat-Face Leg Pad (`KneePivot`)
      if (kneePiv && !kneePiv.getObjectByName(`GoalieLegChannel${side}`)) {
        // Dark padded calf/shin wrap sitting BEHIND the leg pad so leg & pad separation is clearly visible!
        const legChan = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.33, 1.36, 12), innerLegWrapMat);
        legChan.name = `GoalieLegChannel${side}`;
        legChan.position.set(0.00, -0.68, 0);
        legChan.castShadow = true;
        kneePiv.add(legChan);

        for (const sy of [-0.16, -0.82]) {
          const strap = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.11, 0.80), strapDarkMat);
          strap.position.set(0.23, sy, 0);
          kneePiv.add(strap);
        }

        // Extend & offset the modern NHL flat-face leg pad outward (+X) and up well ABOVE the knee over the lower thigh!
        const shinPad = kneePiv.getObjectByName(`LegPad${side}`);
        if (shinPad) {
          shinPad.scale.set(0.64, 1.48, 1.15);
          shinPad.position.set(0.67, -0.22, 0);
          shinPad.rotation.z = -0.035;
        }
        const padStripe = kneePiv.getObjectByName(`LegPadStripe${side}`);
        if (padStripe) {
          padStripe.scale.set(0.64, 1.48, 1.04);
          padStripe.position.set(0.685, -0.22, sideSign * 0.49);
          padStripe.rotation.z = -0.035;
        }
        const padBoot = kneePiv.getObjectByName(`LegPadBoot${side}`);
        if (padBoot) {
          padBoot.scale.set(0.98, 1.04, 1.15);
          padBoot.position.set(0.80, -1.52, 0);
          padBoot.rotation.z = 0.15;
        }
        const kneeBlk = kneePiv.getObjectByName(`KneeBlock${side}`);
        if (kneeBlk) {
          kneeBlk.position.set(0.26, 0.10, -sideSign * 0.22);
          kneeBlk.scale.set(1.20, 1.28, 1.12);
        }

        // Modern NHL curved thigh-rise top flare extending high over the lower thigh to seal the five-hole in butterfly
        const thighRise = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 1.13), padSolidMainMat);
        thighRise.name = `LegPadThighRise${side}`;
        thighRise.position.set(0.64, 1.16, 0);
        thighRise.rotation.z = 0.08;
        thighRise.castShadow = true;
        kneePiv.add(thighRise);

        // Continuous raised vertical outer roll from boot break all the way up past the knee to top of thigh-rise
        const outerRoll = new THREE.Mesh(new THREE.BoxGeometry(0.52, 2.96, 0.17), padSolidMainMat);
        outerRoll.name = `LegPadOuterRoll${side}`;
        outerRoll.position.set(0.68, -0.14, sideSign * 0.57);
        outerRoll.rotation.z = -0.03;
        outerRoll.castShadow = true;
        kneePiv.add(outerRoll);
      }
    }

    const padTex = getGoaliePadTexture(palette);
    if (padTex && goaliePadMeshes.length > 0) {
      const padGraphicMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: padTex,
        roughness: 0.34,
        metalness: 0.07
      });
      for (const gpm of goaliePadMeshes) {
        gpm.geometry = applyPlanarPadUVs(gpm.geometry);
        gpm.material = padGraphicMat;
      }
    }
    if (goalieAccentMeshes.length > 0) {
      const padAccentMat = new THREE.MeshStandardMaterial({
        color: goalieGearCols.padAccent,
        roughness: 0.36,
        metalness: 0.10
      });
      const padSolidBodyMat = new THREE.MeshStandardMaterial({
        color: mixHex(goalieGearCols.padMain, goalieGearCols.padAccent, 0.04),
        roughness: 0.35,
        metalness: 0.07
      });
      for (const gam of goalieAccentMeshes) {
        if (gam.name === 'KneeBlockLeft' || gam.name === 'KneeBlockRight') {
          gam.material = kneeStackMat;
          continue;
        }
        const isSmallAccent =
          gam.name === 'TrapperPocket' ||
          gam.name === 'BlockerStripe' ||
          gam.name === 'LegPadStripeLeft' ||
          gam.name === 'LegPadStripeRight';
        gam.material = isSmallAccent ? padAccentMat : padSolidBodyMat;
      }
    }

    // Build sculpted 3D Pro Hockey Goalie Catching Glove (Trapper Mitt) on `GloveArmPivot`:
    //   - Flared wrist cuff + articulated wrist-break roll
    //   - Molded angled thumb lobe & wide 5-segment curved finger-perimeter crescent bowl
    //   - Recessed dark catching pocket with team-accent Double-T leather web & white skate-lace cross-webbing
    //   - `GoalieTrapperPocketAnchor` 3D socket so caught pucks sit visibly inside the webbed pocket!
    const gloveArmPiv = modelRoot.getObjectByName('GloveArmPivot');
    if (gloveArmPiv) {
      const trapperGroup = new THREE.Group();
      trapperGroup.name = 'ProGoalieTrapperGroup';
      trapperGroup.position.set(0.60, -0.48, -0.48);
      trapperGroup.rotation.set(-0.16, -0.20, 0.16);

      const mittLeatherMat = padSolidMainMat;
      const mittAccentMat = new THREE.MeshStandardMaterial({
        color: goalieGearCols.padAccent,
        roughness: 0.36,
        metalness: 0.10
      });
      const mittPalmDarkMat = new THREE.MeshStandardMaterial({
        color: 0x161d2a,
        roughness: 0.80,
        metalness: 0.03
      });
      const mittLaceMat = new THREE.MeshStandardMaterial({
        color: 0xf1f5f9,
        roughness: 0.58,
        metalness: 0.04
      });

      const addSpanTube = (parent, pA, pB, rA, rB, mat, cast = true) => {
        const vec = new THREE.Vector3().subVectors(pB, pA);
        const len = vec.length();
        if (len < 1e-4) return null;
        const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rB, rA, len, 10), mat);
        mesh.position.copy(pA).addScaledVector(vec, 0.5);
        mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vec.clone().normalize());
        mesh.castShadow = cast;
        parent.add(mesh);
        return mesh;
      };

      // 1. Flared Padded Wrist Cuff & Wrist-Break Hinge Roll
      const cuffMesh = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.44, 0.72), mittLeatherMat);
      cuffMesh.position.set(-0.04, -0.50, 0.10);
      cuffMesh.rotation.x = 0.10;
      cuffMesh.castShadow = true;
      trapperGroup.add(cuffMesh);

      const cuffTrim = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.11, 0.76), mittAccentMat);
      cuffTrim.position.set(-0.04, -0.69, 0.12);
      cuffTrim.rotation.x = 0.10;
      trapperGroup.add(cuffTrim);

      const wristBreak = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.70, 10), mittPalmDarkMat);
      wristBreak.rotation.x = Math.PI * 0.5;
      wristBreak.position.set(0.06, -0.26, 0.08);
      trapperGroup.add(wristBreak);

      // 2. Cushioned Palm Heel Base & Seasoned Dark Inner Catching Palm
      const palmShell = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 12), mittLeatherMat);
      palmShell.scale.set(0.40, 0.88, 1.06);
      palmShell.position.set(-0.03, -0.02, 0.02);
      palmShell.castShadow = true;
      trapperGroup.add(palmShell);

      const innerPalm = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), mittPalmDarkMat);
      innerPalm.scale.set(0.18, 0.78, 0.92);
      innerPalm.position.set(0.11, 0.00, 0.02);
      trapperGroup.add(innerPalm);

      // 3. Angled Molded Thumb Lobe (+Z / +Y inner rim) + Team-Accent Lip Welt
      const thumbBase = new THREE.Vector3(0.04, -0.06, 0.28);
      const thumbTip = new THREE.Vector3(0.16, 0.56, 0.54);
      addSpanTube(trapperGroup, thumbBase, thumbTip, 0.22, 0.16, mittLeatherMat);
      const thumbCap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), mittLeatherMat);
      thumbCap.position.copy(thumbTip);
      trapperGroup.add(thumbCap);
      addSpanTube(
        trapperGroup,
        new THREE.Vector3(0.18, -0.04, 0.30),
        new THREE.Vector3(0.27, 0.55, 0.53),
        0.055,
        0.050,
        mittAccentMat,
        false
      );

      // 4. Curved 4-Finger Open Crescent Perimeter Bowl (-Z outer rim sweeping up over +Y fingertips)
      const rimPts = [
        new THREE.Vector3(0.04, -0.18, -0.34),
        new THREE.Vector3(0.11, 0.06, -0.58),
        new THREE.Vector3(0.16, 0.36, -0.64),
        new THREE.Vector3(0.18, 0.64, -0.48),
        new THREE.Vector3(0.17, 0.78, -0.18)
      ];
      for (let ri = 0; ri < rimPts.length - 1; ri++) {
        const pA = rimPts[ri];
        const pB = rimPts[ri + 1];
        addSpanTube(trapperGroup, pA, pB, 0.185 - ri * 0.008, 0.175 - ri * 0.008, mittLeatherMat);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.175 - ri * 0.008, 10, 8), mittLeatherMat);
        cap.position.copy(pB);
        trapperGroup.add(cap);

        // Raised team-accent perimeter welt along the open +X catching lip
        const wA = new THREE.Vector3(pA.x + 0.13, pA.y, pA.z);
        const wB = new THREE.Vector3(pB.x + 0.13, pB.y, pB.z);
        addSpanTube(trapperGroup, wA, wB, 0.054, 0.052, mittAccentMat, false);
      }

      // Backhand segmented finger-stall gussets (-X side) so the glove looks authentic from behind the net too
      const knuckleOrigin = new THREE.Vector3(-0.11, -0.16, -0.06);
      for (let fi = 1; fi <= 3; fi++) {
        const rp = rimPts[fi];
        addSpanTube(
          trapperGroup,
          knuckleOrigin,
          new THREE.Vector3(rp.x - 0.12, rp.y * 0.90, rp.z * 0.88),
          0.115,
          0.095,
          mittLeatherMat,
          false
        );
      }

      // 5. Deep Recessed Double-T Laced Webbing Basket (spanning Thumb Tip <-> Index Finger Tip)
      const pocketCup = new THREE.Mesh(new THREE.SphereGeometry(0.43, 12, 10), mittPalmDarkMat);
      pocketCup.scale.set(0.18, 1.00, 0.88);
      pocketCup.position.set(0.01, 0.42, 0.15);
      trapperGroup.add(pocketCup);

      const indexTip = rimPts[rimPts.length - 1];
      // Top T-Web leather crossbar
      const webTopA = new THREE.Vector3(thumbTip.x + 0.04, thumbTip.y, thumbTip.z - 0.02);
      const webTopB = new THREE.Vector3(indexTip.x + 0.04, indexTip.y, indexTip.z + 0.02);
      addSpanTube(trapperGroup, webTopA, webTopB, 0.066, 0.066, mittAccentMat);

      // Twin Double-T vertical leather center spines
      const webTopMid = new THREE.Vector3().addVectors(webTopA, webTopB).multiplyScalar(0.5);
      const webBaseCenter = new THREE.Vector3(0.09, 0.10, 0.14);
      for (const zOff of [-0.065, 0.065]) {
        addSpanTube(
          trapperGroup,
          new THREE.Vector3(webBaseCenter.x, webBaseCenter.y, webBaseCenter.z + zOff * 0.8),
          new THREE.Vector3(webTopMid.x, webTopMid.y, webTopMid.z + zOff),
          0.042,
          0.042,
          mittAccentMat,
          false
        );
      }

      // Crisp white skate-lace cross-webbing cords woven across the dark catching pocket!
      for (const u of [0.26, 0.48, 0.68, 0.86]) {
        const lThumb = new THREE.Vector3().lerpVectors(new THREE.Vector3(0.08, 0.04, 0.30), webTopA, u);
        const lIndex = new THREE.Vector3().lerpVectors(new THREE.Vector3(0.12, 0.12, -0.44), webTopB, u);
        lThumb.x += 0.02;
        lIndex.x += 0.02;
        addSpanTube(trapperGroup, lThumb, lIndex, 0.024, 0.024, mittLaceMat, false);
      }

      // 6. 3D Catching Pocket Socket where caught pucks sit nestled inside the webbing!
      const pocketAnchor = new THREE.Group();
      pocketAnchor.name = 'GoalieTrapperPocketAnchor';
      pocketAnchor.position.set(0.24, 0.36, 0.12);
      trapperGroup.add(pocketAnchor);

      gloveArmPiv.add(trapperGroup);
    }

    // Build dedicated GoalieStickPivot anchored at the heel on the ice (x = +1.76 forward, z = +0.40 right of five-hole)
    const stickPiv = new THREE.Group();
    stickPiv.name = 'GoalieStickPivot';
    stickPiv.position.set(1.76, -0.04, 0.40);

    const paddleMat = new THREE.MeshStandardMaterial({
      color: goalieGearCols.padMain,
      roughness: 0.36,
      metalness: 0.08
    });
    const stripeMat = new THREE.MeshStandardMaterial({
      color: goalieGearCols.padAccent,
      roughness: 0.38,
      metalness: 0.10
    });
    const carbonMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.30,
      metalness: 0.35
    });
    const tapeMat = new THREE.MeshStandardMaterial({
      color: goalieGearCols.padTrim,
      roughness: 0.78,
      metalness: 0.02
    });

    // 1. Flat-on-the-ice Goalie Blade pointing forward (+X) & across the five-hole toward glove side (-Z)!
    const bladeLen = 1.72;
    const bladeYaw = 1.12; // ~64 deg around +Y -> extends (+0.75 forward, -1.55 across five-hole!)
    const bladeGeo = new THREE.BoxGeometry(bladeLen, 0.40, 0.15);
    const bladeMesh = new THREE.Mesh(bladeGeo, tapeMat);
    bladeMesh.position.set(
      Math.cos(bladeYaw) * (bladeLen * 0.48),
      0.21,
      -Math.sin(bladeYaw) * (bladeLen * 0.48)
    );
    bladeMesh.rotation.y = bladeYaw;
    bladeMesh.castShadow = true;
    stickPiv.add(bladeMesh);

    // 2. Wide Pro Goalie Paddle rising smoothly from the heel (0, 0.22, 0) up into the Blocker hand (-0.68, 2.74, +1.56)!
    const pStart = new THREE.Vector3(0.0, 0.22, 0.0);
    const pHand = new THREE.Vector3(-0.68, 2.74, 1.56);
    const pVec = new THREE.Vector3().subVectors(pHand, pStart);
    const pLen = pVec.length();
    const pQuat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), pVec.clone().normalize());

    const paddleMesh = new THREE.Mesh(new THREE.BoxGeometry(0.18, pLen, 0.42), paddleMat);
    paddleMesh.position.copy(pStart).addScaledVector(pVec, 0.5);
    paddleMesh.quaternion.copy(pQuat);
    paddleMesh.castShadow = true;
    stickPiv.add(paddleMesh);

    const paddleStripe = new THREE.Mesh(new THREE.BoxGeometry(0.20, pLen * 0.34, 0.44), stripeMat);
    paddleStripe.position.copy(pStart).addScaledVector(pVec, 0.56);
    paddleStripe.quaternion.copy(pQuat);
    stickPiv.add(paddleStripe);

    // 3. Upper Composite Shaft & Tape Knob extending above the Blocker hand!
    const sTop = new THREE.Vector3(-1.04, 4.08, 2.38);
    const sVec = new THREE.Vector3().subVectors(sTop, pHand);
    const sLen = sVec.length();
    const sQuat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), sVec.clone().normalize());
    const shaftMesh = new THREE.Mesh(new THREE.BoxGeometry(0.13, sLen, 0.14), carbonMat);
    shaftMesh.position.copy(pHand).addScaledVector(sVec, 0.5);
    shaftMesh.quaternion.copy(sQuat);
    stickPiv.add(shaftMesh);

    const knobMesh = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.18, 0.22), tapeMat);
    knobMesh.position.copy(sTop);
    knobMesh.quaternion.copy(sQuat);
    stickPiv.add(knobMesh);

    modelRoot.add(stickPiv);
  }

  // Apply custom sleeve striping & wrist cuffs onto both arms!
  const sleeveTex = getSleevePatternTexture(palette);
  if (sleeveTex && sleeveMeshes.length > 0) {
    let sharedSleeveMat = null;
    for (const sm of sleeveMeshes) {
      if (!sm.material || Array.isArray(sm.material)) continue;
      sm.geometry = applyCylindricalTorsoUVs(sm.geometry);
      if (!sharedSleeveMat) {
        sharedSleeveMat = sm.material.clone();
        sharedSleeveMat.color.setHex(0xffffff);
        sharedSleeveMat.map = sleeveTex;
        sharedSleeveMat.needsUpdate = true;
      }
      sm.material = sharedSleeveMat;
    }
  }

  // Apply coordinating hockey sock striping onto skater shin socks!
  const sockTex = getSockPatternTexture(palette);
  if (sockTex && sockMeshes.length > 0) {
    let sharedSockMat = null;
    for (const skm of sockMeshes) {
      if (!skm.material || Array.isArray(skm.material)) continue;
      skm.geometry = applyCylindricalTorsoUVs(skm.geometry);
      if (!sharedSockMat) {
        sharedSockMat = skm.material.clone();
        sharedSockMat.color.setHex(0xffffff);
        sharedSockMat.map = sockTex;
        sharedSockMat.needsUpdate = true;
      }
      skm.material = sharedSockMat;
    }
  }

  if (torsoMesh) {
    // Apply team secondary-color & striping pattern directly onto the 3D sweater torso!
    const sweaterTex = getSweaterPatternTexture(palette);
    if (sweaterTex && torsoMesh.material && !Array.isArray(torsoMesh.material)) {
      torsoMesh.geometry = applyCylindricalTorsoUVs(torsoMesh.geometry);
      const patMat = torsoMesh.material.clone();
      patMat.color.setHex(0xffffff);
      patMat.map = sweaterTex;
      patMat.needsUpdate = true;
      torsoMesh.material = patMat;
    }

    for (const childName of ['JerseyCrest', 'JerseyBackNumber', 'JerseyShoulderNumL', 'JerseyShoulderNumR', 'JerseyCollarRing']) {
      const prev = torsoMesh.getObjectByName(childName);
      if (prev) torsoMesh.remove(prev);
    }

    if (!torsoMesh.geometry.boundingBox) {
      torsoMesh.geometry.computeBoundingBox();
    }
    const bb = torsoMesh.geometry.boundingBox;
    const frontX = bb ? bb.max.x : (player.isGoalie ? 0.91 : 0.76);
    const backX = bb ? bb.min.x : (player.isGoalie ? -0.91 : -0.76);
    const topY = bb ? bb.max.y : 1.15;
    const maxZ = bb ? bb.max.z : (player.isGoalie ? 1.45 : 1.18);

    // Sleek 3D Sweater Collar Ring around the base of the neck (matches custom V-neck collar color!)
    const collarColor = palette.collar !== undefined ? palette.collar : secondaryHex;
    const collarGeo = new THREE.CylinderGeometry(0.50, 0.58, 0.14, 18);
    const collarMat = new THREE.MeshStandardMaterial({
      color: collarColor,
      roughness: 0.56,
      metalness: 0.04
    });
    const collarRing = new THREE.Mesh(collarGeo, collarMat);
    collarRing.name = 'JerseyCollarRing';
    collarRing.position.set(0.06, topY + 0.04, 0);
    collarRing.castShadow = false;
    collarRing.receiveShadow = false;
    torsoMesh.add(collarRing);

    // 3. Large Team Logo Crest flush onto the front of the Skater or Goalie Jersey!
    if (crestTexture) {
      const crestSize = player.isGoalie ? 2.04 : 1.72;
      const crestGeo = new THREE.PlaneGeometry(crestSize, crestSize);
      const crestMat = new THREE.MeshStandardMaterial({
        map: crestTexture,
        transparent: true,
        alphaTest: 0.04,
        depthWrite: false,
        roughness: 0.48,
        metalness: 0.04,
        polygonOffset: true,
        polygonOffsetFactor: -3,
        polygonOffsetUnits: -3
      });
      const crestMesh = new THREE.Mesh(crestGeo, crestMat);
      crestMesh.name = 'JerseyCrest';
      crestMesh.position.set(frontX + 0.024, player.isGoalie ? 0.14 : 0.10, 0);
      crestMesh.rotation.y = Math.PI / 2;
      crestMesh.castShadow = false;
      crestMesh.receiveShadow = false;
      torsoMesh.add(crestMesh);
    }

    // 4. Permanent Back & TV-Shoulder Jersey Numbers!
    const numTex = player.num !== undefined && player.num !== null ? getJerseyNumberTexture(player.num, palette) : null;
    if (numTex) {
      const numMat = new THREE.MeshStandardMaterial({
        map: numTex,
        transparent: true,
        alphaTest: 0.04,
        depthWrite: false,
        roughness: 0.50,
        metalness: 0.03,
        polygonOffset: true,
        polygonOffsetFactor: -3,
        polygonOffsetUnits: -3
      });
      const backSize = player.isGoalie ? 1.58 : 1.44;
      const backMesh = new THREE.Mesh(new THREE.PlaneGeometry(backSize, backSize), numMat);
      backMesh.name = 'JerseyBackNumber';
      backMesh.position.set(backX - 0.024, player.isGoalie ? 0.16 : 0.14, 0);
      backMesh.rotation.y = -Math.PI / 2;
      backMesh.castShadow = false;
      backMesh.receiveShadow = false;
      torsoMesh.add(backMesh);

      const shSize = player.isGoalie ? 0.64 : 0.58;
      const shGeo = new THREE.PlaneGeometry(shSize, shSize);
      const shZ = maxZ * 0.62;
      for (const [nm, zPos, zRot] of [
        ['JerseyShoulderNumL', -shZ, Math.PI / 2],
        ['JerseyShoulderNumR', shZ, -Math.PI / 2]
      ]) {
        const shMesh = new THREE.Mesh(shGeo, numMat);
        shMesh.name = nm;
        shMesh.position.set(0.02, topY + 0.016, zPos);
        shMesh.rotation.order = 'YXZ';
        shMesh.rotation.x = -Math.PI / 2;
        shMesh.rotation.z = zRot;
        shMesh.castShadow = false;
        shMesh.receiveShadow = false;
        torsoMesh.add(shMesh);
      }
    }
  }
}

export class HockeyRenderer3D {
  constructor(containerEl, options = {}) {
    this.container = containerEl;
    this.modelLoader = typeof options.modelLoader === 'function' ? options.modelLoader : null;
    this.cameraMode = 'broadcast'; // 'broadcast' | 'action' | 'orbit'
    this.qualityPreset = 'high';   // 'ultra' | 'high' | 'balanced' | 'performance'
    this.disposed = false;

    // 1. WebGL Renderer (analytical soft directional shadows by default so laptops & phones both fly at 60 FPS!)
    this.renderer = new THREE.WebGLRenderer(Object.assign(
      { antialias: true, powerPreference: 'high-performance' },
      options.glOptions || {}
    ));
    this.contextLost = false;
    this.renderer.domElement.addEventListener('webglcontextlost', ev => {
      ev.preventDefault(); // allow the browser to restore the context
      this.contextLost = true;
      if (typeof options.onContextLost === 'function') options.onContextLost(this);
    }, false);
    this.renderer.domElement.addEventListener('webglcontextrestored', () => {
      this.contextLost = false;
      if (typeof options.onContextRestored === 'function') options.onContextRestored(this);
    }, false);
    this.renderer.shadowMap.enabled = false;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.domElement.className = 'webgl-canvas';
    this.container.appendChild(this.renderer.domElement);

    // 2. Scene & Camera
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x09111f);
    this.scene.fog = new THREE.Fog(0x09111f, 185, 420);

    this.camera = new THREE.PerspectiveCamera(40, 2, 1, 650);
    this.camera.position.set(100, 82, 158);
    this.camTarget = new THREE.Vector3(100, 1.5, 50);
    this.camera.lookAt(this.camTarget);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.copy(this.camTarget);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 8;
    this.controls.maxDistance = 270;
    this.controls.maxPolarAngle = Math.PI * 0.475;
    this.controls.enabled = false;

    // Raycaster for click-to-select players
    this.raycaster = new THREE.Raycaster();
    this.icePlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

    // Shared analytical soft directional ice shadow texture & materials
    this.softShadowTex = createSoftIceShadowTexture();
    this.playerShadowMat = new THREE.MeshBasicMaterial({
      map: this.softShadowTex,
      transparent: true,
      opacity: 1.0,
      depthWrite: false,
      toneMapped: false
    });
    this.netShadowMat = new THREE.MeshBasicMaterial({
      map: this.softShadowTex,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
      toneMapped: false
    });

    // Model templates, team logo textures & per-character custom .glb cache
    this.gltfLoader = new GLTFLoader();
    this.templates = { skater: null, goalie: null, goalNet: null, puck: null };
    this.customTemplates = new Map();
    this.loadingCustomModels = new Set();
    this.logoTextures = new Map();
    this.lastHomeCenterKey = '';
    this.currentHomeTeamId = 'red';
    this.playerActors = new Map();
    this.goalNetAnchors = [];
    this.passPillPool = [];
    this.puckElevation = 0;
    this.prevPuckShot = false;
    this.shotOriginDist = 50;

    this._buildLighting();
    this._buildArenaAndRink();
    this._buildPuckAndTrails();
    this._buildAIOverlayObjects();
    this._loadGLBModels();
    this._unsubscribeLogos = onLogoLoaded(() => this._refreshLogos());
    this.resize();
  }

  _buildLighting() {
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.95);
    hemi.position.set(100, 120, 50);
    this.scene.add(hemi);

    // Main stadium key light (real-time shadow map optional via GFX: Ultra)
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.55);
    keyLight.position.set(85, 115, 95);
    keyLight.target.position.set(100, 0, 50);
    keyLight.castShadow = false;
    keyLight.shadow.mapSize.set(1536, 1536);
    keyLight.shadow.camera.left = -112;
    keyLight.shadow.camera.right = 112;
    keyLight.shadow.camera.top = 68;
    keyLight.shadow.camera.bottom = -68;
    keyLight.shadow.camera.near = 25;
    keyLight.shadow.camera.far = 260;
    keyLight.shadow.bias = -0.0006;
    this.keyLight = keyLight;
    this.scene.add(keyLight, keyLight.target);

    // Arena rim light from far stands for crisp jersey shoulder highlights
    const rimLight = new THREE.DirectionalLight(0xbfdbfe, 0.65);
    rimLight.position.set(115, 78, -55);
    rimLight.target.position.set(100, 0, 50);
    this.scene.add(rimLight, rimLight.target);

    // Red Goal Horn / Goal Beacons behind left & right nets
    this.goalBeacons = {
      left: this._createGoalBeacon(6.2, 50),
      right: this._createGoalBeacon(193.8, 50)
    };
  }

  _createGoalBeacon(x, z) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.34, 4.2, 12),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.35 })
    );
    post.position.y = 2.1;
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0x7f1d1d,
      emissive: 0xef4444,
      emissiveIntensity: 0.12,
      roughness: 0.2
    });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.85, 16, 12), bulbMat);
    bulb.position.y = 4.55;

    // Zero-PointLight red celebration ice glow disc (eliminates NUM_POINT_LIGHTS=2 loop from all PBR shaders!)
    const glowGeo = new THREE.CircleGeometry(9.5, 24);
    glowGeo.rotateX(-Math.PI / 2);
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      toneMapped: false
    });
    const glowDisc = new THREE.Mesh(glowGeo, glowMat);
    glowDisc.position.set(x < 100 ? 4.5 : -4.5, 0.028, 0);
    glowDisc.visible = false;

    group.add(post, bulb, glowDisc);
    this.scene.add(group);
    return { bulbMat, glowDisc, glowMat };
  }

  _buildArenaAndRink() {
    this.indoorRinkGroup = new THREE.Group();
    this.indoorRinkGroup.name = 'IndoorRinkSheetAndBoards';
    this.scene.add(this.indoorRinkGroup);

    // Dark arena floor surrounding the ice sheet
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(520, 360),
      new THREE.MeshStandardMaterial({ color: 0x0b1324, roughness: 0.9, metalness: 0.05 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(100, -0.15, 50);
    this.indoorRinkGroup.add(floor);

    // Home-Team Regional Indoor Arena Bowl + 1-Draw-Call GPU Instanced Audience + Sky-Cam Exterior!
    this.arenaEnv = createArenaEnvironmentController(this.scene, tid => this._getLogoTexture(tid));

    // Ice Sheet clipped to exact rounded rink perimeter
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    const { canvas: iceCanvas, texture: iceTex } = createIceCanvasTexture(maxAniso);
    this.iceCanvas = iceCanvas;
    this.iceTexture = iceTex;
    const iceShape = makeRoundedRinkShape(0);
    const iceGeo = new THREE.ShapeGeometry(iceShape, 40);
    // Map planar UVs [0..200] x [0..100] -> [0..1] x [0..1] (canvas top y=0 maps to world z=0)
    const posAttr = iceGeo.attributes.position;
    const uvArr = new Float32Array(posAttr.count * 2);
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getY(i);
      uvArr[i * 2] = x / RINK.W;
      uvArr[i * 2 + 1] = 1.0 - z / RINK.H;
    }
    iceGeo.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
    iceGeo.rotateX(Math.PI / 2);
    // Flip triangle winding so front face & normal point +Y (upward)
    const idx = iceGeo.getIndex();
    if (idx) {
      const arr = idx.array;
      for (let i = 0; i < arr.length; i += 3) {
        const tmp = arr[i + 1];
        arr[i + 1] = arr[i + 2];
        arr[i + 2] = tmp;
      }
      idx.needsUpdate = true;
    }
    iceGeo.computeVertexNormals();

    const iceMat = new THREE.MeshStandardMaterial({
      map: iceTex,
      roughness: 0.22,
      metalness: 0.04
    });
    const iceMesh = new THREE.Mesh(iceGeo, iceMat);
    iceMesh.receiveShadow = true;
    this.indoorRinkGroup.add(iceMesh);

    // Active Faceoff Spot Highlight Ring
    const foRingGeo = new THREE.RingGeometry(3.5, 4.5, 36);
    foRingGeo.rotateX(-Math.PI / 2);
    this.faceoffRing = new THREE.Mesh(
      foRingGeo,
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
    );
    this.faceoffRing.position.set(100, 0.04, 50);
    this.indoorRinkGroup.add(this.faceoffRing);

    // 3D Rounded Dasher Boards, Kickplate, Cap & Tempered Glass
    this.indoorRinkGroup.add(buildHollowWallGroup());

    // Goal Nets at exact physics coordinates + grounded analytical ice shadow pad
    const makeGoalAnchor = (gx, rotY) => {
      const anchor = new THREE.Group();
      anchor.position.set(gx, 0, 50);
      anchor.rotation.y = rotY;
      const netShadow = new THREE.Mesh(_SHARED_UNIT_PLANE_XZ, this.netShadowMat);
      netShadow.position.set(-2.3, 0.018, 0);
      netShadow.scale.set(8.8, 16.6, 1);
      anchor.add(netShadow);
      const netMount = new THREE.Group();
      netMount.add(buildFallbackNetMesh());
      anchor.add(netMount);
      anchor.userData.netMount = netMount;
      return anchor;
    };
    const leftAnchor = makeGoalAnchor(RINK.GOAL_LEFT_X, 0);       // opening faces +X
    const rightAnchor = makeGoalAnchor(RINK.GOAL_RIGHT_X, Math.PI); // opening faces -X

    this.indoorRinkGroup.add(leftAnchor, rightAnchor);
    this.goalNetAnchors = [leftAnchor, rightAnchor];

    // Far-side Coaches' Benches + Dual Center-Ice Penalty Boxes, plus 3D Striped / Wizard Referee!
    this.coachesBench = createCoachesBenchController(this.indoorRinkGroup, maxAniso);
    this.refereeActor = createRefereeController(this.indoorRinkGroup, maxAniso);
    this._buildLightningEffects();
  }

  _buildLightningEffects() {
    this.lightningGroup = new THREE.Group();
    this.lightningGroup.visible = false;
    this.scene.add(this.lightningGroup);

    const makeBoltLine = (numVerts, hex, opacity = 0.96) => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(numVerts * 3), 3));
      const mat = new THREE.LineBasicMaterial({
        color: hex,
        transparent: true,
        opacity,
        toneMapped: false
      });
      const line = new THREE.Line(geo, mat);
      this.lightningGroup.add(line);
      return { line, geo, mat, numVerts };
    };

    this.skyBoltCore = makeBoltLine(15, 0xf8fafc, 1.0);
    this.skyBoltHalo = makeBoltLine(15, 0x38bdf8, 0.90);
    this.staffBoltArc = makeBoltLine(10, 0x7dd3fc, 0.92);

    const flashGeo = new THREE.CircleGeometry(8.5, 28);
    flashGeo.rotateX(-Math.PI / 2);
    this.boltFlashMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      toneMapped: false
    });
    this.boltFlashDisc = new THREE.Mesh(flashGeo, this.boltFlashMat);
    this.boltFlashDisc.position.y = 0.065;
    this.lightningGroup.add(this.boltFlashDisc);
  }

  _updateLightningEffects(state) {
    if (!this.lightningGroup) return;
    const lb = state && state.lightningBolt;
    if (!lb || !(lb.timer > 0)) {
      this.lightningGroup.visible = false;
      return;
    }
    this.lightningGroup.visible = true;
    const alpha = clamp(lb.timer / (lb.maxTimer || 1.0), 0, 1);

    // 1. Sky-to-Ice Jagged Main Bolt + Outer Halo
    const corePos = this.skyBoltCore.geo.attributes.position;
    const haloPos = this.skyBoltHalo.geo.attributes.position;
    const topY = 56.0;
    const nV = this.skyBoltCore.numVerts;
    for (let i = 0; i < nV; i++) {
      const f = i / (nV - 1);
      const y = lerp(topY, 1.2, f);
      const jagScale = (i === 0 || i === nV - 1) ? 0 : (1 - Math.abs(f - 0.5) * 1.35) * 4.2;
      const jx = (Math.random() - 0.5) * 2 * jagScale;
      const jz = (Math.random() - 0.5) * 2 * jagScale;
      corePos.setXYZ(i, lb.x + jx, y, lb.y + jz);
      haloPos.setXYZ(i, lb.x + jx + (Math.random() - 0.5) * 0.9, y, lb.y + jz + (Math.random() - 0.5) * 0.9);
    }
    corePos.needsUpdate = true;
    haloPos.needsUpdate = true;
    this.skyBoltCore.mat.opacity = clamp(alpha * 1.35, 0, 1);
    this.skyBoltHalo.mat.opacity = clamp(alpha * 1.05, 0, 0.92);

    // 2. Wizard Staff-to-Target Electric Arc
    const staffPos = this.staffBoltArc.geo.attributes.position;
    const nS = this.staffBoltArc.numVerts;
    const sx = (state.referee && state.referee.x) || lb.fromX || 100;
    const sz = clamp((state.referee && state.referee.y) || lb.fromY || 3.8, 2.4, 8.5);
    for (let i = 0; i < nS; i++) {
      const f = i / (nS - 1);
      const bx = lerp(sx, lb.x, f);
      const bz = lerp(sz, lb.y, f);
      const by = lerp(7.6, 3.2, f) + Math.sin(f * Math.PI) * 3.8;
      const jag = (i === 0 || i === nS - 1) ? 0 : 1.6;
      staffPos.setXYZ(i, bx + (Math.random() - 0.5) * jag, by + (Math.random() - 0.5) * jag, bz + (Math.random() - 0.5) * jag);
    }
    staffPos.needsUpdate = true;
    this.staffBoltArc.mat.opacity = clamp(alpha * 1.2, 0, 0.95);

    // 3. Pulsing Ground Shockwave Flash Disc
    this.boltFlashDisc.position.set(lb.x, 0.065, lb.y);
    const pulse = 0.75 + 0.45 * Math.sin(performance.now() * 0.06);
    this.boltFlashDisc.scale.setScalar(lerp(1.45, 0.55, alpha) * pulse);
    this.boltFlashMat.opacity = clamp(alpha * 0.78, 0, 0.78);
  }

  _buildPuckAndTrails() {
    this.puckAnchor = new THREE.Group();
    const fallbackPuck = new THREE.Mesh(
      new THREE.CylinderGeometry(RINK.PUCK_R, RINK.PUCK_R, 0.30, 24),
      new THREE.MeshBasicMaterial({ color: 0x000000, toneMapped: false })
    );
    fallbackPuck.position.y = 0.15;
    fallbackPuck.castShadow = true;
    this.puckAnchor.add(fallbackPuck);
    this.scene.add(this.puckAnchor);

    this.extraWarmupPuck = new THREE.Mesh(
      new THREE.CylinderGeometry(RINK.PUCK_R, RINK.PUCK_R, 0.30, 24),
      new THREE.MeshBasicMaterial({ color: 0x000000, toneMapped: false })
    );
    this.extraWarmupPuck.position.y = 0.15;
    this.extraWarmupPuck.visible = false;
    this.scene.add(this.extraWarmupPuck);

    // Subtle ice-level shadow under elevated shots
    const shadowGeo = new THREE.CircleGeometry(RINK.PUCK_R * 1.12, 20);
    shadowGeo.rotateX(-Math.PI / 2);
    this.puckShadowDisc = new THREE.Mesh(
      shadowGeo,
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28 })
    );
    this.puckShadowDisc.position.y = 0.03;
    this.scene.add(this.puckShadowDisc);

    // Smooth 3D tapered comet ribbon trail behind passes & shots (max 19 sample points -> 38 vertices)
    const maxPts = 19;
    const ribPos = new Float32Array(maxPts * 2 * 3);
    const ribColors = new Float32Array(maxPts * 2 * 4);
    const ribIndices = [];
    for (let i = 0; i < maxPts - 1; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      ribIndices.push(a, b, c, b, d, c);
    }
    this.trailRibbonGeo = new THREE.BufferGeometry();
    this.trailRibbonGeo.setAttribute('position', new THREE.BufferAttribute(ribPos, 3));
    this.trailRibbonGeo.setAttribute('color', new THREE.BufferAttribute(ribColors, 4));
    this.trailRibbonGeo.setIndex(ribIndices);
    this.trailRibbonGeo.setDrawRange(0, 0);

    this.trailRibbonMesh = new THREE.Mesh(
      this.trailRibbonGeo,
      new THREE.MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        toneMapped: false
      })
    );
    this.trailRibbonMesh.renderOrder = 2;
    this.scene.add(this.trailRibbonMesh);
  }

  _buildAIOverlayObjects() {
    this.overlayGroup = new THREE.Group();
    this.scene.add(this.overlayGroup);

    // Pre-allocate dashed lines for off-puck movement targets (8 players), pass lanes (3), and shot lane (1)
    this.moveLines = [];
    for (let i = 0; i < 8; i++) {
      const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
      const mat = new THREE.LineDashedMaterial({ color: 0x3b82f6, dashSize: 1.6, gapSize: 1.4, transparent: true, opacity: 0.42 });
      const line = new THREE.Line(geo, mat);
      line.visible = false;
      this.overlayGroup.add(line);
      this.moveLines.push(line);
    }

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.passLines = [];
    for (let i = 0; i < 3; i++) {
      const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
      const mat = new THREE.LineDashedMaterial({ color: 0x10b981, dashSize: 2.0, gapSize: 1.4, transparent: true, opacity: 0.88 });
      const line = new THREE.Line(geo, mat);
      line.visible = false;
      this.overlayGroup.add(line);

      const decal = createIceTextDecal(maxAniso, 10.0, 3.75, 256, 96);
      decal.mesh.visible = false;
      this.overlayGroup.add(decal.mesh);

      this.passLines.push({ line, mat, decal });
    }

    const shotGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    this.shotMat = new THREE.LineDashedMaterial({ color: 0xef4444, dashSize: 1.4, gapSize: 1.1, transparent: true, opacity: 0.85 });
    this.shotLine = new THREE.Line(shotGeo, this.shotMat);
    this.shotLine.visible = false;
    this.overlayGroup.add(this.shotLine);
  }

  _loadModelGltf(urlOrPath, onSuccess, onError = null) {
    const cleanStr = String(urlOrPath || '');
    const fileName = cleanStr.split('?')[0].split('/').pop();
    if (this.modelLoader && fileName) {
      Promise.resolve(this.modelLoader(fileName))
        .then(buf => {
          if (this.disposed || !buf) return;
          this.gltfLoader.parse(buf, '', onSuccess, err => {
            if (onError) onError(err);
          });
        })
        .catch(err => {
          if (onError) onError(err);
        });
      return;
    }
    const resolvedUrl = cleanStr.startsWith('./') ? safeModelUrl(cleanStr) : cleanStr;
    this.gltfLoader.load(resolvedUrl, onSuccess, undefined, onError || undefined);
  }

  _loadGLBModels() {
    this._loadModelGltf(MODEL_PATHS.goalNet, gltf => {
      if (this.disposed) return;
      this.templates.goalNet = gltf;
      for (const anchor of this.goalNetAnchors) {
        const mount = anchor.userData.netMount || anchor;
        mount.clear();
        const net = gltf.scene.clone(true);
        let nettingMat = null;
        net.traverse(o => {
          if (o.isMesh) {
            o.receiveShadow = false;
            if (o.material && o.material.name === 'GoalNetting') {
              if (!nettingMat) {
                nettingMat = createGoalNettingMaterial();
              }
              o.geometry = applyGoalNettingUVs(o.geometry);
              o.material = nettingMat;
              o.castShadow = false;
            } else {
              o.castShadow = true;
            }
          }
        });
        mergeStaticLeafMeshes(net);
        mount.add(net);
      }
    });

    this._loadModelGltf(MODEL_PATHS.puck, gltf => {
      if (this.disposed) return;
      this.templates.puck = gltf;
      this.puckAnchor.clear();
      const puckMesh = gltf.scene.clone(true);
      const blackMat = new THREE.MeshBasicMaterial({ color: 0x000000, toneMapped: false });
      puckMesh.traverse(o => {
        if (o.isMesh) {
          o.material = blackMat;
          o.castShadow = true;
          o.receiveShadow = false;
        }
      });
      this.puckAnchor.add(puckMesh);
    });

    this._loadModelGltf(MODEL_PATHS.skater, gltf => {
      if (this.disposed) return;
      this.templates.skater = gltf;
      this._refreshPlayerModels(false);
    });

    this._loadModelGltf(MODEL_PATHS.goalie, gltf => {
      if (this.disposed) return;
      this.templates.goalie = gltf;
      this._refreshPlayerModels(true);
    });
  }

  _requestCustomModel(modelUrl) {
    if (!modelUrl || this.customTemplates.has(modelUrl) || this.loadingCustomModels.has(modelUrl)) return;
    this.loadingCustomModels.add(modelUrl);
    this._loadModelGltf(
      modelUrl,
      gltf => {
        this.loadingCustomModels.delete(modelUrl);
        if (this.disposed) return;
        this.customTemplates.set(modelUrl, gltf);
        for (const actor of this.playerActors.values()) {
          if (actor.player.model === modelUrl) {
            this._populateActorModel(actor);
          }
        }
      },
      err => {
        this.loadingCustomModels.delete(modelUrl);
        console.warn(`Custom model failed to load (${modelUrl}), using role fallback:`, err);
      }
    );
  }

  _refreshPlayerModels(isGoalieTarget) {
    for (const actor of this.playerActors.values()) {
      if (actor.player.isGoalie === isGoalieTarget && !(actor.player.model && this.customTemplates.has(actor.player.model))) {
        this._populateActorModel(actor);
      }
    }
  }

  _getLogoTexture(teamId) {
    const pal = TEAM_COLORS[teamId] || TEAM_COLORS.blue;
    const src = getTeamLogoSrc(teamId, pal);
    const cacheKey = `${teamId}|${src}`;

    if (this.logoTextures.has(cacheKey)) {
      const entry = this.logoTextures.get(cacheKey);
      const img = getTeamLogoImage(teamId, pal);
      if (img && img.complete && img.naturalWidth > 0 && entry.sourceImg !== img) {
        entry.sourceImg = img;
        entry.ctx.clearRect(0, 0, 256, 256);
        entry.ctx.drawImage(img, 0, 0, 256, 256);
        entry.texture.needsUpdate = true;
      }
      return entry.texture;
    }

    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(4, this.renderer.capabilities.getMaxAnisotropy());

    const img = getTeamLogoImage(teamId, pal);
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, 0, 0, 256, 256);
      tex.needsUpdate = true;
    }

    this.logoTextures.set(cacheKey, { canvas: c, ctx, texture: tex, sourceImg: img });
    return tex;
  }

  _refreshLogos() {
    if (this.disposed) return;
    // Update any cached jersey logo canvas textures whose images just finished decoding
    for (const [key, entry] of this.logoTextures.entries()) {
      const teamId = key.split('|')[0];
      const pal = TEAM_COLORS[teamId] || TEAM_COLORS.blue;
      const img = getTeamLogoImage(teamId, pal);
      if (img && img.complete && img.naturalWidth > 0) {
        entry.sourceImg = img;
        entry.ctx.clearRect(0, 0, 256, 256);
        entry.ctx.drawImage(img, 0, 0, 256, 256);
        entry.texture.needsUpdate = true;
      }
    }
    // Force center-ice logo re-check on next frame
    this.lastHomeCenterKey = '';
  }

  _updateCenterIceLogo(state) {
    if (!this.iceCanvas || !this.iceTexture) return;
    const homeTeamId = (state.matchup && state.matchup.right) || 'red';
    this.currentHomeTeamId = homeTeamId;
    const pal = TEAM_COLORS[homeTeamId] || TEAM_COLORS.red;
    const src = getTeamLogoSrc(homeTeamId, pal);
    const img = getTeamLogoImage(homeTeamId, pal);
    const imgReady = Boolean(img && img.complete && img.naturalWidth > 0);
    const key = `${homeTeamId}|${src}|${pal.hex}|${imgReady ? 1 : 0}`;

    if (this.lastHomeCenterKey !== key) {
      this.lastHomeCenterKey = key;
      drawIceSheetCanvas(this.iceCanvas, imgReady ? img : null, pal);
      this.iceTexture.needsUpdate = true;
    }
  }

  _applyPixelRatio(w, h) {
    const rawDpr = window.devicePixelRatio || 1;
    const cssPixels = Math.max(1, w * h);
    let dpr = 1.0;
    if (this.qualityPreset === 'ultra') {
      dpr = Math.min(rawDpr, 2.0);
    } else if (this.qualityPreset === 'high') {
      // Smart Viewport Pixel Budget (~1.25M physical pixels):
      // Keeps crisp Retina on compact screens while allowing dpr < 1.0 on full-window /
      // fullscreen 1080p, 1440p, and 4K displays so larger viewports add zero GPU lag!
      const budgetDpr = Math.max(0.62, Math.sqrt(1250000 / cssPixels));
      dpr = Math.min(rawDpr, 1.75, budgetDpr);
    } else if (this.qualityPreset === 'balanced') {
      const budgetDpr = Math.max(0.55, Math.sqrt(960000 / cssPixels));
      dpr = Math.min(rawDpr, 1.0, budgetDpr);
    } else {
      const budgetDpr = Math.max(0.50, Math.sqrt(720000 / cssPixels));
      dpr = Math.min(rawDpr, 0.85, budgetDpr);
    }
    this.renderer.setPixelRatio(dpr);
  }

  setQualityPreset(preset) {
    this.qualityPreset = preset || 'high';
    const useRealtimeShadowMap = this.qualityPreset === 'ultra';
    this.renderer.shadowMap.enabled = useRealtimeShadowMap;
    if (useRealtimeShadowMap) {
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      if (this.keyLight) {
        this.keyLight.castShadow = true;
        this.keyLight.shadow.mapSize.set(1536, 1536);
      }
      this.playerShadowMat.opacity = 0.14;
      this.netShadowMat.opacity = 0.16;
    } else {
      if (this.keyLight) {
        this.keyLight.castShadow = false;
        if (this.keyLight.shadow && this.keyLight.shadow.map) {
          this.keyLight.shadow.map.dispose();
          this.keyLight.shadow.map = null;
        }
      }
      this.playerShadowMat.opacity = this.qualityPreset === 'performance' ? 0.82 : 1.0;
      this.netShadowMat.opacity = this.qualityPreset === 'performance' ? 0.68 : 0.82;
    }
    this.renderer.shadowMap.needsUpdate = true;
    this.resize();
  }

  _disposeActorShatterRig(actor) {
    if (actor && actor.shatterRig) {
      if (actor.shatterRig.group && actor.shatterRig.group.parent) {
        actor.shatterRig.group.parent.remove(actor.shatterRig.group);
      }
      actor.shatterRig = null;
    }
  }

  _ensureShatterRig(actor) {
    if (actor.shatterRig && actor.shatterRig.sig === actor.modelSig) {
      return actor.shatterRig;
    }
    this._disposeActorShatterRig(actor);

    const n = actor.nodes || {};
    const inst = actor.modelInstance;
    const baseScale = inst ? inst.scale.clone() : new THREE.Vector3(1, 1, 1);
    const group = new THREE.Group();
    group.visible = false;
    this.scene.add(group);

    const parts = {};
    const stripNamedChildren = (rootObj, namesToRemove) => {
      const toRemove = [];
      rootObj.traverse(ch => {
        if (ch !== rootObj && namesToRemove.has(ch.name)) {
          toRemove.push(ch);
        }
      });
      for (const rem of toRemove) {
        if (rem.parent) rem.parent.remove(rem);
      }
    };

    const buildCenteredPiece = (partKey, sourceNode, stripSet = null) => {
      const wrapper = new THREE.Group();
      if (sourceNode) {
        const cloned = sourceNode.clone(true);
        if (stripSet) stripNamedChildren(cloned, stripSet);
        cloned.position.set(0, 0, 0);
        cloned.rotation.set(0, 0, 0);
        cloned.scale.copy(baseScale);
        cloned.visible = true;
        cloned.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(cloned);
        if (!box.isEmpty()) {
          const center = new THREE.Vector3();
          box.getCenter(center);
          cloned.position.sub(center);
        }
        wrapper.add(cloned);
      } else {
        const fallback = new THREE.Mesh(
          new THREE.BoxGeometry(1.1, 0.7, 0.9),
          new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.5 })
        );
        wrapper.add(fallback);
      }
      // Subtle contact shadow disc on ice beneath each detached component
      const pieceShadow = new THREE.Mesh(_SHARED_UNIT_PLANE_XZ, this.playerShadowMat);
      pieceShadow.position.y = 0.021;
      const shS = partKey === 'torso' ? 3.8 : (partKey === 'head' ? 2.6 : 2.2);
      pieceShadow.scale.set(shS, shS * 0.85, 1);
      group.add(pieceShadow);
      group.add(wrapper);
      parts[partKey] = { wrapper, shadow: pieceShadow };
    };

    buildCenteredPiece('head', n.head);
    buildCenteredPiece(
      'torso',
      n.hip,
      new Set(['HeadPivot', 'LegLeftPivot', 'LegRightPivot', 'ArmLeftPivot', 'ArmRightPivot', 'StickPivot'])
    );
    buildCenteredPiece('armL', n.armL, new Set(['StickPivot']));
    buildCenteredPiece('armR', n.armR, new Set(['StickPivot']));
    buildCenteredPiece('legL', n.legL);
    buildCenteredPiece('legR', n.legR);
    buildCenteredPiece('stick', n.stick || n.goalieStick);

    actor.shatterRig = {
      sig: actor.modelSig,
      group,
      parts
    };
    return actor.shatterRig;
  }

  _populateActorModel(actor) {
    this._disposeActorShatterRig(actor);
    actor.VisualMount.clear();
    actor.mixer = null;

    const customUrl = actor.player.model || null;
    if (customUrl && !this.customTemplates.has(customUrl)) {
      this._requestCustomModel(customUrl);
    }
    const customGltf = customUrl ? this.customTemplates.get(customUrl) : null;
    const tpl = customGltf || (actor.player.isGoalie ? this.templates.goalie : this.templates.skater);

    let instance;
    if (tpl && tpl.scene) {
      instance = SkeletonUtils.clone(tpl.scene);
      if (tpl.animations && tpl.animations.length > 0) {
        actor.mixer = new THREE.AnimationMixer(instance);
        actor.mixer.clipAction(tpl.animations[0]).play();
      }
    } else {
      instance = buildFallbackPlayerMesh(actor.player.isGoalie);
    }

    const teamKey = actor.player.teamId || actor.player.team || 'blue';
    const crestTex = this._getLogoTexture(teamKey);
    applyTeamStyleAndNormalize(instance, actor.player, crestTex);
    applyProceduralPlayerCustomization(instance, actor.player);
    upgradeSkaterBiomechanicsRig(instance, actor.player);
    if (actor.player.isRingDude) {
      applyRingDudeRigUpgrades(instance, actor.player);
    }

    // Cache named articulation pivots for real-time procedural skating/stick/save animation
    const n = {
      hip: instance.getObjectByName('HipPivot'),
      head: instance.getObjectByName('HeadPivot'),
      torsoProps: instance.getObjectByName('CustomTorsoProps'),
      legL: instance.getObjectByName('LegLeftPivot'),
      legR: instance.getObjectByName('LegRightPivot'),
      skaterKneeL: instance.getObjectByName('SkaterKneeLeftPivot'),
      skaterKneeR: instance.getObjectByName('SkaterKneeRightPivot'),
      skaterAnkleL: instance.getObjectByName('SkaterAnkleLeftPivot'),
      skaterAnkleR: instance.getObjectByName('SkaterAnkleRightPivot'),
      armL: instance.getObjectByName('ArmLeftPivot'),
      armR: instance.getObjectByName('ArmRightPivot'),
      forearmL: instance.getObjectByName('ForearmLeftPivot'),
      forearmR: instance.getObjectByName('ForearmRightPivot'),
      stick: instance.getObjectByName('StickPivot'),
      stickBladePiv: instance.getObjectByName('StickBladePivot'),
      goalieStick: instance.getObjectByName('GoalieStickPivot'),
      padL: instance.getObjectByName('PadLeftPivot'),
      padR: instance.getObjectByName('PadRightPivot'),
      kneeL: instance.getObjectByName('KneeLeftPivot'),
      kneeR: instance.getObjectByName('KneeRightPivot'),
      glove: instance.getObjectByName('GloveArmPivot'),
      gloveTrapper: instance.getObjectByName('ProGoalieTrapperGroup'),
      glovePocket: instance.getObjectByName('GoalieTrapperPocketAnchor'),
      blocker: instance.getObjectByName('BlockerArmPivot'),
      captainBadge: instance.getObjectByName('CaptainBadge')
    };

    // Batch static leaf sub-meshes per articulated joint (~5x fewer draw calls, 100% identical joint animation!)
    // Back + L/R Shoulder jersey numbers share `numMat` and now merge into 1 single draw call per player!
    const excludeBadges = new Set([
      'CaptainBadge',
      'JerseyCrest',
      'TorsoJersey',
      'GoalieTorso'
    ]);
    if (n.hip) {
      mergeStaticLeafMeshes(
        n.hip,
        new Set([
          'HeadPivot', 'CustomTorsoProps',
          'LegLeftPivot', 'LegRightPivot', 'ArmLeftPivot', 'ArmRightPivot', 'StickPivot',
          'PadLeftPivot', 'PadRightPivot', 'GloveArmPivot', 'BlockerArmPivot'
        ]),
        excludeBadges
      );
    }
    if (n.torsoProps) mergeStaticLeafMeshes(n.torsoProps, undefined, excludeBadges);
    if (n.head) mergeStaticLeafMeshes(n.head);
    if (n.legL) mergeStaticLeafMeshes(n.legL, new Set(['SkaterKneeLeftPivot']));
    if (n.skaterKneeL) mergeStaticLeafMeshes(n.skaterKneeL, new Set(['SkaterAnkleLeftPivot']));
    if (n.skaterAnkleL) mergeStaticLeafMeshes(n.skaterAnkleL);
    if (n.legR) mergeStaticLeafMeshes(n.legR, new Set(['SkaterKneeRightPivot']));
    if (n.skaterKneeR) mergeStaticLeafMeshes(n.skaterKneeR, new Set(['SkaterAnkleRightPivot']));
    if (n.skaterAnkleR) mergeStaticLeafMeshes(n.skaterAnkleR);
    if (n.armL) mergeStaticLeafMeshes(n.armL, new Set(['ForearmLeftPivot']));
    if (n.forearmL) mergeStaticLeafMeshes(n.forearmL);
    if (n.armR) mergeStaticLeafMeshes(n.armR, new Set(['ForearmRightPivot', 'StickPivot']));
    if (n.forearmR) mergeStaticLeafMeshes(n.forearmR);
    if (n.stick) mergeStaticLeafMeshes(n.stick, new Set(['StickBladePivot']));
    if (n.stickBladePiv) mergeStaticLeafMeshes(n.stickBladePiv);
    if (n.goalieStick) mergeStaticLeafMeshes(n.goalieStick);
    if (n.padL) mergeStaticLeafMeshes(n.padL, new Set(['KneeLeftPivot']));
    if (n.kneeL) mergeStaticLeafMeshes(n.kneeL);
    if (n.padR) mergeStaticLeafMeshes(n.padR, new Set(['KneeRightPivot']));
    if (n.kneeR) mergeStaticLeafMeshes(n.kneeR);
    if (n.glove) mergeStaticLeafMeshes(n.glove, new Set(['ProGoalieTrapperGroup']));
    if (n.gloveTrapper) mergeStaticLeafMeshes(n.gloveTrapper, new Set(['GoalieTrapperPocketAnchor']));
    if (n.blocker) mergeStaticLeafMeshes(n.blocker);

    actor.VisualMount.add(instance);
    actor.modelInstance = instance;
    actor.nodes = n;
    actor.baseHipY = n.hip ? n.hip.position.y : (actor.player.isGoalie ? 2.92 : 3.15);
    actor.modelSig = getModelSignature(actor.player, Boolean(customGltf));
  }

  _ensureActor(player) {
    let actor = this.playerActors.get(player.id);
    if (actor) {
      actor.player = player;
      const hasCustom = Boolean(player.model && this.customTemplates.has(player.model));
      const sig = getModelSignature(player, hasCustom);
      if (actor.modelSig !== sig) {
        this._populateActorModel(actor);
      }
      return actor;
    }

    const root = new THREE.Group();
    const visualMount = new THREE.Group();
    root.add(visualMount);

    // Soft directional stadium shadow on the ice beneath skates
    const iceShadow = new THREE.Mesh(_SHARED_UNIT_PLANE_XZ, this.playerShadowMat);
    iceShadow.position.y = 0.022;
    this.scene.add(iceShadow);

    // Selection & Possession rings flat on the ice beneath skates
    const selRingGeo = new THREE.RingGeometry(player.r + 0.85, player.r + 1.65, 32);
    selRingGeo.rotateX(-Math.PI / 2);
    const selRing = new THREE.Mesh(
      selRingGeo,
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide })
    );
    selRing.position.y = 0.05;
    selRing.visible = false;
    root.add(selRing);

    const possRingGeo = new THREE.RingGeometry(player.r + 0.1, player.r + 0.78, 32);
    possRingGeo.rotateX(-Math.PI / 2);
    const possRingMat = new THREE.MeshBasicMaterial({
      color: player.isGoalie ? 0xf59e0b : 0x10b981,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide
    });
    const possRing = new THREE.Mesh(possRingGeo, possRingMat);
    possRing.position.y = 0.06;
    possRing.visible = false;
    root.add(possRing);

    // Playable-game controller indicator (P1–P4 colored ring + floating tag), driven by `p.humanCtrl`
    const humanRingGeo = new THREE.RingGeometry(player.r + 1.05, player.r + 2.05, 40);
    humanRingGeo.rotateX(-Math.PI / 2);
    const humanRing = new THREE.Mesh(
      humanRingGeo,
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false })
    );
    humanRing.position.y = 0.07;
    humanRing.visible = false;
    root.add(humanRing);
    const humanTag = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false, depthWrite: false }));
    humanTag.scale.set(5.2, 2.6, 1);
    humanTag.position.y = (player.isGoalie ? 9.0 : 9.6) * (((player.build && player.build.heightFt) || 6.0) / 6.0);
    humanTag.renderOrder = 999;
    humanTag.visible = false;
    root.add(humanTag);

    // Slapshot windup indicator ring on ice
    const slapRingGeo = new THREE.RingGeometry(player.r + 0.35, player.r + 1.15, 32);
    slapRingGeo.rotateX(-Math.PI / 2);
    const slapRing = new THREE.Mesh(
      slapRingGeo,
      new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
    );
    slapRing.position.y = 0.07;
    slapRing.visible = false;
    root.add(slapRing);

    // Pass charge-up indicator ring on ice (~1s hold shifts cyan -> emerald -> gold!)
    const passRingGeo = new THREE.RingGeometry(player.r + 0.30, player.r + 1.05, 36);
    passRingGeo.rotateX(-Math.PI / 2);
    const passRing = new THREE.Mesh(
      passRingGeo,
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.88, side: THREE.DoubleSide, toneMapped: false })
    );
    passRing.position.y = 0.066;
    passRing.visible = false;
    root.add(passRing);

    // Crackling electric ring & 3D arcs when immobilized by Wizard Referee Lightning Penalty!
    const elecRingGeo = new THREE.RingGeometry(player.r + 0.25, player.r + 1.25, 28);
    elecRingGeo.rotateX(-Math.PI / 2);
    const electricRing = new THREE.Mesh(
      elecRingGeo,
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85, side: THREE.DoubleSide, toneMapped: false })
    );
    electricRing.position.y = 0.068;
    electricRing.visible = false;
    root.add(electricRing);

    const elecArcGeo = new THREE.BufferGeometry();
    elecArcGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12 * 2 * 3), 3));
    const electricArcs = new THREE.LineSegments(
      elecArcGeo,
      new THREE.LineBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.94, toneMapped: false })
    );
    electricArcs.visible = false;
    root.add(electricArcs);

    // Radiant House-of-Healing 150% Restoration Aura Ring beneath skates!
    const healedRingGeo = new THREE.RingGeometry(player.r + 0.42, player.r + 1.48, 32);
    healedRingGeo.rotateX(-Math.PI / 2);
    const healedRing = new THREE.Mesh(
      healedRingGeo,
      new THREE.MeshBasicMaterial({
        color: 0x34d399,
        transparent: true,
        opacity: 0.78,
        side: THREE.DoubleSide,
        toneMapped: false
      })
    );
    healedRing.position.y = 0.056;
    healedRing.visible = false;
    root.add(healedRing);

    // Flat-on-ice black text nameplate underneath player (depth-tested so 3D models always occlude it)
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    const iceLabel = createIceTextDecal(maxAniso, 22.0, 6.875, 512, 160);
    this.scene.add(iceLabel.mesh);
    this.scene.add(root);

    const gProf = player.isGoalie ? resolveGoalieStanceProfile(player) : null;
    const hSign = player.hand === 'L' ? -1 : 1;

    actor = {
      player,
      root,
      VisualMount: visualMount,
      iceShadow,
      selRing,
      possRing,
      humanRing,
      humanTag,
      humanTagKey: null,
      slapRing,
      passRing,
      electricRing,
      electricArcs,
      healedRing,
      iceLabel,
      nodes: {},
      mixer: null,
      shatterRig: null,
      stridePhase: Math.random() * Math.PI * 2,
      actionSwing: 0,
      prevFacing: player.facing,
      prevSpeed: 0,
      smoothAccel: 0,
      smoothCut: 0,
      smoothBank: 0,
      knockdownTilt: 0,
      smoothHeelX: 3.85,
      smoothHeelY: 0.11,
      smoothHeelZ: 1.48 * hSign,
      smoothTopX: 1.24,
      smoothTopY: 3.68,
      smoothTopZ: -0.34 * hSign,
      shotReleaseTimer: 0,
      prevHasPuck: false,
      saveDrop: gProf ? gProf.drop : 0,
      hipPitch: gProf ? gProf.hipPitch : 0,
      saveSprawl: 0,
      saveYaw: 0,
      thighPitchL: gProf ? gProf.thighPitch : 0,
      thighPitchR: gProf ? gProf.thighPitch : 0,
      thighRollL: gProf ? gProf.thighRoll : 0,
      thighRollR: gProf ? -gProf.thighRoll : 0,
      kneeBendL: gProf ? gProf.kneeBend : 0,
      kneeBendR: gProf ? gProf.kneeBend : 0,
      kneeFlareL: gProf ? -gProf.kneeFlare : 0,
      kneeFlareR: gProf ? gProf.kneeFlare : 0,
      saveGlove: gProf ? gProf.gloveZ : 0,
      saveGloveX: gProf ? gProf.gloveX : 0,
      saveGloveY: gProf ? gProf.gloveY : 0,
      saveBlocker: gProf ? gProf.blockerZ : 0,
      saveBlockerX: gProf ? gProf.blockerX : 0,
      saveBlockerY: gProf ? gProf.blockerY : 0,
      baseHipY: player.isGoalie ? 2.92 : 3.15
    };
    this._populateActorModel(actor);
    this.playerActors.set(player.id, actor);
    return actor;
  }

  setCameraMode(mode) {
    if (this.cameraMode !== mode) this._camModeSnap = true;
    this.cameraMode = mode;
    if (mode === 'orbit') {
      this.controls.enabled = true;
    } else {
      this.controls.enabled = false;
    }
  }

  _getGameCamAttackDir(state) {
    const fp = state && state.gameCamFocus;
    const team = (state && state.gameCamTeam) || (fp && fp.team) || (state && state.puck && state.puck.owner && state.puck.owner.team) || 'left';
    return isLeftSide(team) ? 1 : -1;
  }

  getActionCamZoom() {
    if (!this.actionCamZoom) {
      try {
        const saved = typeof localStorage !== 'undefined' ? localStorage.getItem('hsim_action_zoom') : null;
        this.actionCamZoom = saved === 'close' ? 'close' : 'standard';
      } catch (_) {
        this.actionCamZoom = 'standard';
      }
    }
    return this.actionCamZoom;
  }

  setActionCamZoom(level) {
    this.actionCamZoom = level === 'close' ? 'close' : 'standard';
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('hsim_action_zoom', this.actionCamZoom);
      }
    } catch (_) {}
    return this.actionCamZoom;
  }

  cycleActionCamZoom() {
    const next = this.getActionCamZoom() === 'close' ? 'standard' : 'close';
    return this.setActionCamZoom(next);
  }

  getActionCamZoomLabel() {
    return this.getActionCamZoom() === 'close' ? 'Action Zoom: Close' : 'Action Zoom: Standard';
  }

  resize() {
    if (!this.container) return;
    const rect = this.container.getBoundingClientRect();
    const w = Math.max(320, rect.width);
    const h = Math.max(160, rect.height);
    const aspect = w / h;
    const baseVFov = 40;
    this.camera.fov = aspect >= 2.0
      ? baseVFov
      : Math.min(54, (2 * Math.atan((2.0 / Math.max(0.85, aspect)) * Math.tan((baseVFov * Math.PI) / 360)) * 180) / Math.PI);
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    this._applyPixelRatio(w, h);
    this.renderer.setSize(w, h, false);
  }

  pickPlayerAtClientPos(clientX, clientY, state) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    this.raycaster.setFromCamera(ndc, this.camera);

    // 1. Direct ray hit on 3D skater meshes
    const roots = [];
    for (const actor of this.playerActors.values()) {
      if (actor.player && actor.player.practiceInactive) continue;
      roots.push(actor.VisualMount);
    }
    const hits = this.raycaster.intersectObjects(roots, true);
    if (hits.length > 0) {
      let cur = hits[0].object;
      while (cur) {
        for (const [pid, actor] of this.playerActors.entries()) {
          if (actor.VisualMount === cur) {
            return state.players.find(p => p.id === pid && !p.practiceInactive) || null;
          }
        }
        cur = cur.parent;
      }
    }

    // 2. Fallback ray-plane intersection on ice sheet (clicking near skates)
    const iceHit = new THREE.Vector3();
    if (this.raycaster.ray.intersectPlane(this.icePlane, iceHit)) {
      let closest = null;
      let bestD = 9.5;
      for (const p of state.players) {
        if (p.practiceInactive) continue;
        const d = Math.hypot(p.x - iceHit.x, p.y - iceHit.z);
        if (d < bestD) {
          bestD = d;
          closest = p;
        }
      }
      return closest;
    }
    return null;
  }

  _animateActor(actor, state, dt, simDt = dt) {
    const p = actor.player;
    const hasPuck = state.puck.owner === p;
    const speed = Math.hypot(p.vx, p.vy);
    const inSinBin = p.penaltyState === 'box' && p.penaltyClock > 0;
    const isZapped = p.penaltyState === 'lightning' && p.penaltyClock > 0;

    if (p.practiceInactive || state.isExteriorSkyShot || (state.isLockerRoomShot && p.team !== state.lockerRoomTeamSide)) {
      actor.root.visible = false;
      if (actor.shatterRig) actor.shatterRig.group.visible = false;
      if (actor.iceShadow) actor.iceShadow.visible = false;
      if (actor.iceLabel) actor.iceLabel.mesh.visible = false;
      if (actor.selRing) actor.selRing.visible = false;
      if (actor.possRing) actor.possRing.visible = false;
      if (actor.humanRing) actor.humanRing.visible = false;
      if (actor.humanTag) actor.humanTag.visible = false;
      if (actor.healedRing) actor.healedRing.visible = false;
      if (actor.slapRing) actor.slapRing.visible = false;
      if (actor.passRing) actor.passRing.visible = false;
      return;
    }

    // Detached 3D Body-Component Destruction Physics State (live on ice, slow-mo stoppage replay, OR loaded onto stretcher!)
    if (Array.isArray(p.shatterPieces) && p.shatterPieces.length > 0 && !state.isLockerRoomShot) {
      actor.root.visible = false;
      if (actor.iceShadow) actor.iceShadow.visible = false;
      const sRig = this._ensureShatterRig(actor);
      sRig.group.visible = true;
      let torsoX = p.x;
      let torsoY = p.y;
      const isIceDrill = p.destructionKind === 'ice_drill_bury';
      for (const sp of p.shatterPieces) {
        const entry = sRig.parts[sp.part];
        if (!entry) continue;
        const y3d = sp.pinnedFlat ? 0.065 : Math.max(0.20, (sp.z ?? 0.5) * 1.12);
        entry.wrapper.position.set(sp.x, y3d, sp.y);
        entry.wrapper.scale.set(sp.sx || 1, sp.sy || 1, sp.sz || 1);
        if (p.isRingDude && p.bootsNeverStop && (sp.part === 'legL' || sp.part === 'legR')) {
          const kick = Math.sin(performance.now() * 0.022 + (sp.part === 'legL' ? 0 : Math.PI)) * 0.68;
          entry.wrapper.rotation.set((sp.rx || 0) + kick, -(sp.ry || 0), (sp.rz || 0) + kick * 0.38);
        } else if (sp.buriedLegsUp) {
          const kick = Math.sin(performance.now() * 0.016 + (sp.part === 'legL' ? 0 : Math.PI)) * 0.42;
          entry.wrapper.rotation.set((sp.rx || Math.PI) + kick, -(sp.ry || 0), (sp.rz || 0) + kick * 0.22);
        } else {
          entry.wrapper.rotation.set(sp.rx || 0, -(sp.ry || 0), sp.rz || 0);
        }
        entry.shadow.visible = y3d < 4.5 && !p.onStretcher && !sp.pinnedFlat;
        if (entry.shadow.visible) {
          if (isIceDrill && sp.part === 'head') {
            entry.shadow.position.set(sp.x, 0.024, sp.y);
            entry.shadow.scale.set(5.8, 1, 5.8);
          } else {
            const shS = sp.part === 'torso' ? 3.8 : (sp.part === 'head' ? 2.6 : 2.2);
            entry.shadow.position.set(sp.x + 0.32, 0.021, sp.y - 0.52);
            entry.shadow.scale.set(shS, 1, shS * 0.85);
          }
        }
        if (sp.part === 'torso') {
          torsoX = sp.x;
          torsoY = sp.y;
        }
      }
      const lbl = actor.iceLabel;
      if (lbl && lbl.mesh) {
        lbl.mesh.visible = !p.onStretcher && torsoY >= 0 && torsoY <= 100;
        if (lbl.mesh.visible) {
          const numPrefix = (!p.isRingDude && p.num !== undefined && p.num !== null) ? `#${p.num} ` : '';
          const dispName = `${numPrefix}${p.name}`;
          const tagStr = p.isRingDude
            ? (p.bootsNeverStop
                ? `💥 SHATTERED! (BOOTS STILL GOING!)`
                : `💥 SHATTERED FAN! (GO ${p.cheerShort || 'TEAM'}!)`)
            : getDestructionTag(p.destructionKind);
          const cacheKey = `${dispName}|${tagStr}|10`;
          lbl.mesh.position.set(clamp(torsoX, 12, RINK.W - 12), 0.035, clamp(torsoY + 4.4, 5.0, RINK.H - 3.0));
          if (lbl.lastKey !== cacheKey) {
            lbl.lastKey = cacheKey;
            const { ctx, canvas, texture } = lbl;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#000000';
            ctx.font = '800 42px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
            ctx.fillText(dispName, canvas.width / 2, 50);
            ctx.fillStyle = '#dc2626';
            ctx.font = '800 29px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
            ctx.fillText(tagStr, canvas.width / 2, 102);
            texture.needsUpdate = true;
          }
        }
      }
      return;
    }

    if (actor.shatterRig) actor.shatterRig.group.visible = false;
    actor.root.visible = true;

    const animSec = performance.now() * 0.001;
    const liftY = p.brawlLiftY || 0;
    const isLeftGoalie = p.isGoalie && isLeftSide(p.team);
    const isRightGoalie = p.isGoalie && !isLeftSide(p.team);
    const puckPastGoalieBody =
      p.isGoalie &&
      !state.isLockerRoomShot &&
      ((isLeftGoalie && state.puck.x <= p.x + 0.8) || (isRightGoalie && state.puck.x >= p.x - 0.8));
    const goalieConceded =
      p.isGoalie &&
      !state.isLockerRoomShot &&
      (Boolean(p.concededReaction) ||
        (state.phase === 'goal' &&
          ((isLeftGoalie && state.puck.x < 100) || (isRightGoalie && state.puck.x > 100))));

    // Goalies never spin around backward when a shot beats them or during goal celebrations!
    let effectiveFacing = p.facing;
    if (p.isGoalie && !state.isLockerRoomShot) {
      const fwd = isLeftGoalie ? 0 : Math.PI;
      if (goalieConceded || state.phase === 'goal') {
        effectiveFacing = fwd;
      } else {
        let diff = effectiveFacing - fwd;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        effectiveFacing = fwd + clamp(diff, -Math.PI * 0.40, Math.PI * 0.40);
      }
    }

    if (inSinBin && !state.isLockerRoomShot) {
      actor.root.position.set(p.x, 1.55, p.y);
      actor.root.rotation.y = -effectiveFacing;
    } else if (isZapped && !state.isLockerRoomShot) {
      const jx = (Math.random() - 0.5) * 0.16;
      const jz = (Math.random() - 0.5) * 0.16;
      actor.root.position.set(p.x + jx, liftY, p.y + jz);
      actor.root.rotation.y = -effectiveFacing;
    } else {
      actor.root.position.set(p.x, liftY, p.y);
      actor.root.rotation.y = -effectiveFacing;
    }

    // Banking into high-speed turns & sharp punch-turn / Mohawk edge carves
    let angDiff = effectiveFacing - actor.prevFacing;
    while (angDiff > Math.PI) angDiff -= Math.PI * 2;
    while (angDiff < -Math.PI) angDiff += Math.PI * 2;
    actor.prevFacing = effectiveFacing;
    const angVel = simDt > 1e-4 ? angDiff / simDt : 0;
    const punchBoost = (p.punchTurnTimer || 0) > 0 ? (0.14 * (p.punchTurnDir || 0) * clamp((p.punchTurnTimer || 0) / 0.24, 0, 1)) : 0;
    const targetBank = (p.isGoalie || p.knockdownTimer > 0 || inSinBin || isZapped || state.isLockerRoomShot)
      ? 0
      : clamp(-angVel * (speed / 36) * 0.19 - punchBoost, -0.44, 0.44);
    actor.smoothBank = lerp(actor.smoothBank, targetBank, clamp(dt * 14, 0, 1));

    if (actor.mixer && simDt > 0 && !isZapped && !inSinBin) {
      actor.mixer.update(simDt * clamp(speed / 28, 0.35, 1.6));
    }

    const n = actor.nodes;
    if (n.captainBadge) {
      n.captainBadge.visible = Boolean(p.isCaptain);
    }

    // Head tracking toward puck (unless immobilized by lightning, in locker room, or goalie was beaten behind!)
    if (n.head && !(p.knockdownTimer > 0) && !isZapped && !state.isLockerRoomShot) {
      if (goalieConceded) {
        const reactKind = p.concededReaction || 'disappointed_sky';
        let wantHeadY = 0;
        let wantHeadZ = -0.24;
        if (reactKind === 'frustrated_slam') {
          wantHeadY = Math.sin(animSec * 13.0) * 0.34;
          wantHeadZ = -0.18;
        } else if (reactKind === 'distraught_slump') {
          wantHeadY = Math.sin(animSec * 3.5) * 0.12;
          wantHeadZ = -0.44;
        } else if (reactKind === 'disappointed_sky') {
          wantHeadY = 0;
          wantHeadZ = 0.42; // Tilts mask skyward toward the rafters!
        } else if (reactKind === 'shake_it_off') {
          wantHeadY = Math.sin(animSec * 12.5) * 0.36; // Crisp side-to-side head shake!
          wantHeadZ = 0.0;
        }
        n.head.rotation.y = lerp(n.head.rotation.y, wantHeadY, clamp(dt * 10, 0, 1));
        n.head.rotation.z = lerp(n.head.rotation.z || 0, wantHeadZ, clamp(dt * 10, 0, 1));
      } else if (puckPastGoalieBody && !p.postHugMode) {
        n.head.rotation.y = lerp(n.head.rotation.y, 0, clamp(dt * 8, 0, 1));
        n.head.rotation.z = lerp(n.head.rotation.z || 0, 0, clamp(dt * 8, 0, 1));
      } else {
        const toPuckAng = Math.atan2(state.puck.y - p.y, state.puck.x - p.x);
        let headYaw = -(toPuckAng - effectiveFacing);
        while (headYaw > Math.PI) headYaw -= Math.PI * 2;
        while (headYaw < -Math.PI) headYaw += Math.PI * 2;
        const maxHead = p.isGoalie ? 0.48 : 0.62;
        n.head.rotation.y = lerp(n.head.rotation.y, clamp(headYaw, -maxHead, maxHead), clamp(dt * 8, 0, 1));
        if (p.isGoalie) {
          n.head.rotation.z = lerp(n.head.rotation.z || 0, 0, clamp(dt * 8, 0, 1));
        }
      }
    }

    // Update crackling electric arcs around zapped player!
    if (actor.electricRing && actor.electricArcs) {
      const showArcs = isZapped && !state.isLockerRoomShot;
      actor.electricRing.visible = showArcs;
      actor.electricArcs.visible = showArcs;
      if (showArcs) {
        actor.electricRing.scale.setScalar(0.92 + 0.16 * Math.sin(performance.now() * 0.04));
        const pos = actor.electricArcs.geometry.attributes.position;
        const hMax = ((p.build && p.build.heightFt) || 6.0) * 0.92;
        for (let i = 0; i < 12; i++) {
          const a1 = Math.random() * Math.PI * 2;
          const a2 = a1 + (Math.random() - 0.5) * 1.4;
          const rad = (p.r || 3.3) * (0.62 + Math.random() * 0.42);
          const y1 = 0.5 + Math.random() * hMax;
          const y2 = clamp(y1 + (Math.random() - 0.5) * 2.2, 0.4, hMax + 0.6);
          pos.setXYZ(i * 2, Math.cos(a1) * rad, y1, Math.sin(a1) * rad);
          pos.setXYZ(i * 2 + 1, Math.cos(a2) * rad, y2, Math.sin(a2) * rad);
        }
        pos.needsUpdate = true;
      }
    }

    if (p.isGoalie) {
      const prof = resolveGoalieStanceProfile(p);
      const puckDist = Math.hypot(state.puck.x - p.x, state.puck.y - p.y);
      const shotIncoming = !state.isLockerRoomShot && state.puck.isShot && state.puck.shotTeam !== p.team && puckDist < 26;
      const heldKind = (state.puck.owner === p && p.heldSaveType) ? p.heldSaveType : null;
      const activeSave = state.isLockerRoomShot
        ? null
        : ((p.saveTimer > 0 && p.saveType) ? p.saveType : (heldKind || (shotIncoming ? 'butterfly' : null)));
      const side = p.saveSide || 1;

      // Local lateral velocity (+ = sliding toward Goalie's Right / Blocker +Z; - = sliding toward Goalie's Left / Glove -Z)
      const lateralVel = -p.vx * Math.sin(effectiveFacing) + p.vy * Math.cos(effectiveFacing);
      const absLatVel = Math.abs(lateralVel);
      const slideAmt = clamp((absLatVel - 2.0) / 9.5, 0, 1);
      const autoLateralButterfly =
        !state.isLockerRoomShot && !goalieConceded && state.phase !== 'goal' &&
        !activeSave && !p.postHugMode && absLatVel > 7.2 && puckDist < 68;

      // Goalies coil deeper into their athletic crouch as the puck enters scoring range & drive T-push / C-cut crease shuffles!
      const threatFrac = (!state.isLockerRoomShot && !goalieConceded && state.phase !== 'goal')
        ? clamp((66 - puckDist) / 44, 0, 1)
        : 0;
      const threatLoad = threatFrac * 0.16;
      const crouchSway = Math.sin(performance.now() * 0.0062) * (0.022 + threatFrac * 0.016) + clamp(speed / 22, 0, 1) * 0.045;

      const inAthleticShuffle =
        !state.isLockerRoomShot && !goalieConceded && state.phase !== 'goal' &&
        !activeSave && !autoLateralButterfly && !p.postHugMode && absLatVel > 0.75;
      if (inAthleticShuffle) {
        actor.goalieShufflePhase = (actor.goalieShufflePhase || 0) + simDt * (6.2 + absLatVel * 1.05);
      }
      const shufAmt = inAthleticShuffle ? clamp((absLatVel - 0.75) / 5.4, 0, 1) : 0;
      const shufWave = Math.sin(actor.goalieShufflePhase || 0);
      const pushPulse = Math.max(0, shufWave) * shufAmt;
      const handPoiseWave = Math.sin(animSec * 6.8 + (Number(p.num) || 1)) * 0.032 * threatFrac;

      let wantDrop = prof.drop + threatLoad + crouchSway + (shufAmt > 0 ? Math.cos((actor.goalieShufflePhase || 0) * 2) * 0.045 * shufAmt : 0);
      let wantHipPitch = prof.hipPitch - threatLoad * 0.24;
      let wantSprawl = 0;
      let wantYaw = inAthleticShuffle ? clamp(-lateralVel * 0.018, -0.10, 0.10) : 0;
      let wantThighPitchL = prof.thighPitch + threatLoad * 0.24;
      let wantThighPitchR = prof.thighPitch + threatLoad * 0.24;
      let wantThighRollL = prof.thighRoll;
      let wantThighRollR = -prof.thighRoll;
      let wantKneeBendL = prof.kneeBend - threatLoad * 0.30;
      let wantKneeBendR = prof.kneeBend - threatLoad * 0.30;
      let wantKneeFlareL = -prof.kneeFlare;
      let wantKneeFlareR = prof.kneeFlare;
      let wantGlove = prof.gloveZ + threatLoad * 0.18 + shufAmt * 0.08 + handPoiseWave;
      let wantGloveX = prof.gloveX + threatFrac * 0.04;
      let wantGloveY = prof.gloveY;
      let wantBlocker = prof.blockerZ + threatLoad * 0.14 + shufAmt * 0.06 - handPoiseWave;
      let wantBlockerX = prof.blockerX - threatFrac * 0.03;
      let wantBlockerY = prof.blockerY;
      let stickSlamChop = 0;
      let isAsymSlide = false;
      let slideLeadRight = lateralVel >= 0;

      if (shufAmt > 0) {
        if (lateralVel >= 0) {
          // Shuffling Right (+Z Blocker side): Left inside edge drives T-push extension while Right leg leads & loads!
          wantThighRollL += 0.24 * pushPulse;
          wantKneeBendL += 0.28 * pushPulse;
          wantThighPitchL -= 0.15 * pushPulse;
          wantThighRollR -= 0.12 * shufAmt * (1 - 0.4 * pushPulse);
          wantKneeBendR -= 0.10 * shufAmt;
        } else {
          // Shuffling Left (-Z Glove side): Right inside edge drives T-push extension while Left leg leads & loads!
          wantThighRollR -= 0.24 * pushPulse;
          wantKneeBendR += 0.28 * pushPulse;
          wantThighPitchR -= 0.15 * pushPulse;
          wantThighRollL += 0.12 * shufAmt * (1 - 0.4 * pushPulse);
          wantKneeBendL -= 0.10 * shufAmt;
        }
      }

      if (state.isLockerRoomShot && p.lockerPose) {
        wantGloveX = 0;
        wantGloveY = 0;
        wantBlockerX = 0;
        wantBlockerY = 0;
        if (p.lockerPose === 'postgame_victory') {
          const hop = Math.abs(Math.sin(animSec * 8.5 + 1.2));
          actor.root.position.y += hop * 0.72;
          wantDrop = 0.18;
          wantHipPitch = 0.06;
          wantGlove = 1.58 + Math.sin(animSec * 12) * 0.25;
          wantBlocker = 1.32 - Math.sin(animSec * 12) * 0.25;
          if (n.head) {
            n.head.rotation.y = Math.sin(animSec * 4.5) * 0.24;
            n.head.rotation.z = 0.10;
          }
        } else if (p.lockerPose === 'postgame_defeat') {
          wantDrop = 0.74;
          wantHipPitch = -0.44;
          wantGlove = -0.22;
          wantBlocker = -0.20;
          if (n.head) {
            n.head.rotation.y = Math.sin(animSec * 4.2) * 0.26;
            n.head.rotation.z = -0.38;
          }
        } else {
          // Pre-Game Locker Room Focus
          wantDrop = 0.52;
          wantHipPitch = -0.18;
          wantGlove = 0.34;
          wantBlocker = 0.26 + Math.abs(Math.sin(animSec * 6.5)) * 0.18;
          if (n.head) {
            n.head.rotation.y = Math.sin(animSec * 1.8) * 0.16;
            n.head.rotation.z = Math.sin(animSec * 4.6) * 0.10;
          }
        }
      } else if (goalieConceded) {
        // 4 Distinct Beaten Goalie Reactions (facing strictly forward out of the crease!)
        wantGloveX = 0.06;
        wantGloveY = 0;
        wantBlockerX = -0.06;
        wantBlockerY = 0;
        const reactKind = p.concededReaction || 'disappointed_sky';
        if (reactKind === 'frustrated_slam') {
          const slamWave = Math.sin(animSec * 10.5);
          stickSlamChop = slamWave;
          wantDrop = 0.48;
          wantHipPitch = slamWave > 0 ? 0.08 : -0.34;
          wantGlove = 0.48 + Math.sin(animSec * 9.0) * 0.25;
          wantBlocker = slamWave > 0 ? 1.15 : -0.25;
        } else if (reactKind === 'distraught_slump') {
          wantDrop = 1.34;
          wantHipPitch = -0.48;
          wantThighPitchL = 0.08;
          wantThighPitchR = 0.08;
          wantThighRollL = 0.06;
          wantThighRollR = -0.06;
          wantKneeBendL = 0.0;
          wantKneeBendR = 0.0;
          wantKneeFlareL = 1.46;
          wantKneeFlareR = -1.46;
          wantGlove = -0.28;
          wantBlocker = -0.24;
        } else if (reactKind === 'shake_it_off') {
          wantDrop = 0.30;
          wantHipPitch = -0.10;
          wantThighPitchL = 0.46;
          wantThighPitchR = 0.46;
          wantKneeBendL = -0.66;
          wantKneeBendR = -0.66;
          wantGlove = 0.42 + Math.sin(animSec * 7.5) * 0.18;
          wantBlocker = 0.28;
        } else {
          wantDrop = 0.38;
          wantHipPitch = 0.12;
          wantGlove = -0.22;
          wantBlocker = -0.20;
        }
      } else if (state.phase === 'goal' && !goalieConceded) {
        // Scoring team's goalie pumps catching glove in celebration down at the other end!
        wantDrop = 0.34;
        wantHipPitch = -0.06;
        wantThighPitchL = 0.52;
        wantThighPitchR = 0.52;
        wantKneeBendL = -0.76;
        wantKneeBendR = -0.76;
        wantGlove = 1.38 + Math.sin(animSec * 9.5) * 0.32;
        wantBlocker = 0.42;
      } else if (!activeSave && p.postHugMode === 'stand') {
        const leadLeft = isLeftGoalie ? (p.postHugSide < 0) : (p.postHugSide > 0);
        wantDrop = 0.38;
        wantHipPitch = -0.16;
        wantYaw = leadLeft ? 0.22 : -0.22;
        if (leadLeft) {
          wantThighPitchL = 0.42;
          wantThighRollL = 0.08;
          wantKneeBendL = -0.58;
          wantKneeFlareL = 0.06;
          wantThighPitchR = 0.78;
          wantThighRollR = -0.30;
          wantKneeBendR = -1.08;
          wantKneeFlareR = 0.16;
          wantGlove = 0.74;
          wantBlocker = 0.38;
        } else {
          wantThighPitchR = 0.42;
          wantThighRollR = -0.08;
          wantKneeBendR = -0.58;
          wantKneeFlareR = -0.06;
          wantThighPitchL = 0.78;
          wantThighRollL = 0.30;
          wantKneeBendL = -1.08;
          wantKneeFlareL = -0.16;
          wantBlocker = 0.68;
          wantGlove = 0.48;
        }
      } else if (!activeSave && p.postHugMode === 'rvh') {
        const leadLeft = isLeftGoalie ? (p.postHugSide < 0) : (p.postHugSide > 0);
        wantDrop = 1.20;
        wantHipPitch = -0.10;
        wantYaw = leadLeft ? 0.24 : -0.24;
        if (leadLeft) {
          wantThighPitchL = 0.08;
          wantThighRollL = 0.06;
          wantKneeBendL = 0.0;
          wantKneeFlareL = 1.48;
          wantThighPitchR = 0.50;
          wantThighRollR = -0.56;
          wantKneeBendR = -0.72;
          wantKneeFlareR = -0.28;
          wantGlove = 0.76;
          wantBlocker = 0.46;
        } else {
          wantThighPitchR = 0.08;
          wantThighRollR = -0.06;
          wantKneeBendR = 0.0;
          wantKneeFlareR = -1.48;
          wantThighPitchL = 0.50;
          wantThighRollL = 0.56;
          wantKneeBendL = -0.72;
          wantKneeFlareL = 0.28;
          wantBlocker = 0.70;
          wantGlove = 0.52;
        }
      } else if (activeSave === 'butterfly' || autoLateralButterfly) {
        // Real-life butterfly lateral mechanics:
        // When sliding laterally (`slideAmt > 0.08`), the LEADING pad drops flat onto the ice FIRST to seal the bottom corner
        // while the TRAILING leg stays loaded up on its inside skate blade edge pushing off, settling flat as the slide finishes!
        wantGlove = Math.max(prof.gloveZ, 0.68);
        wantGloveX = prof.gloveX + 0.08;
        wantBlocker = Math.max(prof.blockerZ, 0.52);
        wantBlockerX = prof.blockerX - 0.06;

        if (slideAmt > 0.08) {
          isAsymSlide = true;
          slideLeadRight = lateralVel >= 0;
          wantDrop = lerp(1.34, 1.16, slideAmt);
          wantHipPitch = lerp(-0.14, -0.24, slideAmt);
          wantYaw = (slideLeadRight ? -1 : 1) * 0.14 * slideAmt;

          if (slideLeadRight) {
            // Sliding RIGHT (+Z / Blocker side): Right pad seals the ice first; Left skate pushes off on inside edge!
            wantThighPitchR = 0.06;
            wantThighRollR = -0.10;
            wantKneeBendR = 0.0;
            wantKneeFlareR = -1.52;

            wantThighPitchL = lerp(0.08, 0.64, slideAmt);
            wantThighRollL = lerp(0.06, 0.62, slideAmt);
            wantKneeBendL = lerp(0.0, -0.88, slideAmt);
            wantKneeFlareL = lerp(1.48, 0.18, slideAmt);

            wantBlockerX -= 0.12 * slideAmt;
            wantBlocker += 0.12 * slideAmt;
          } else {
            // Sliding LEFT (-Z / Glove side): Left pad seals the ice first; Right skate pushes off on inside edge!
            wantThighPitchL = 0.06;
            wantThighRollL = 0.10;
            wantKneeBendL = 0.0;
            wantKneeFlareL = 1.52;

            wantThighPitchR = lerp(0.08, 0.64, slideAmt);
            wantThighRollR = lerp(-0.06, -0.62, slideAmt);
            wantKneeBendR = lerp(0.0, -0.88, slideAmt);
            wantKneeFlareR = lerp(-1.48, -0.18, slideAmt);

            wantGloveX += 0.14 * slideAmt;
            wantGlove += 0.14 * slideAmt;
          }
        } else {
          wantDrop = 1.34;
          wantHipPitch = state.puck.owner === p ? -0.28 : -0.14;
          wantThighPitchL = 0.08;
          wantThighPitchR = 0.08;
          wantThighRollL = 0.06;
          wantThighRollR = -0.06;
          wantKneeBendL = 0.0;
          wantKneeBendR = 0.0;
          wantKneeFlareL = 1.48;
          wantKneeFlareR = -1.48;
          if (state.puck.owner === p) {
            // Covering a low puck on the ice: reach the catching glove down in front of the pads to freeze it!
            wantGlove = -0.16;
            wantGloveX = -0.18;
            wantGloveY = -0.46;
          }
        }
      } else if (activeSave === 'sprawl') {
        wantDrop = 1.44;
        wantHipPitch = -0.24;
        wantSprawl = side * 1.32;
        wantYaw = side * 0.24;
        wantThighPitchL = -0.32;
        wantThighPitchR = -0.32;
        wantThighRollL = 0.28;
        wantThighRollR = -0.28;
        wantKneeBendL = -0.35;
        wantKneeBendR = -0.35;
        wantKneeFlareL = 0.45;
        wantKneeFlareR = -0.45;
        wantGlove = 1.58;
        wantGloveX = 0.36;
        wantBlocker = 1.22;
        wantBlockerX = -0.30;
      } else if (activeSave === 'stack') {
        wantDrop = 1.36;
        wantHipPitch = 0.06;
        wantSprawl = side * 1.46;
        wantYaw = -side * 0.22;
        wantThighPitchL = 0.64;
        wantThighPitchR = 0.64;
        wantThighRollL = -0.06;
        wantThighRollR = 0.06;
        wantKneeBendL = -0.14;
        wantKneeBendR = -0.14;
        wantKneeFlareL = 0.0;
        wantKneeFlareR = 0.0;
        wantGlove = 1.62;
        wantBlocker = 0.65;
      } else if (activeSave === 'windmill') {
        wantDrop = 1.48;
        wantHipPitch = 0.14;
        wantThighPitchL = 0.10;
        wantThighPitchR = 0.10;
        wantThighRollL = 1.28;
        wantThighRollR = -1.28;
        wantKneeBendL = 0.0;
        wantKneeBendR = 0.0;
        wantKneeFlareL = 0.26;
        wantKneeFlareR = -0.26;
        wantGlove = 1.68;
        wantGloveX = 0.42;
        wantBlocker = 0.85;
      } else if (activeSave === 'kick') {
        wantDrop = 1.18;
        wantHipPitch = -0.08;
        if (side < 0) {
          wantThighPitchL = 0.22;
          wantThighRollL = 1.12;
          wantKneeBendL = 0.0;
          wantKneeFlareL = 0.38;
          wantThighPitchR = 0.16;
          wantThighRollR = 0.16;
          wantKneeBendR = -0.05;
          wantKneeFlareR = -1.66;
        } else {
          wantThighPitchL = 0.16;
          wantThighRollL = -0.16;
          wantKneeBendL = -0.05;
          wantKneeFlareL = 1.66;
          wantThighPitchR = 0.22;
          wantThighRollR = -1.12;
          wantKneeBendR = 0.0;
          wantKneeFlareR = -0.38;
        }
        wantGlove = 0.78;
        wantBlocker = 0.62;
      } else if (activeSave === 'glove') {
        // Dynamic height & lateral reach matching actual shot catch point (`saveCatchZ` & `saveCatchSide`)!
        const catchZ = clamp(p.saveCatchZ || 2.35, 1.35, 3.60);
        const catchHFrac = clamp((catchZ - 1.35) / 2.15, 0, 1);
        const latOff = clamp(p.saveCatchSide ?? -1.2, -3.2, 1.15);
        wantDrop = lerp(1.06, Math.max(0.48, prof.drop), catchHFrac);
        wantHipPitch = lerp(-0.18, -0.04, catchHFrac);
        wantYaw = clamp(-latOff * 0.07, -0.14, 0.20);
        wantThighPitchL = lerp(0.32, 0.64, catchHFrac);
        wantThighPitchR = lerp(0.32, 0.64, catchHFrac);
        wantThighRollL = 0.14;
        wantThighRollR = -0.14;
        wantKneeBendL = lerp(-0.34, -0.78, catchHFrac);
        wantKneeBendR = lerp(-0.34, -0.78, catchHFrac);
        wantKneeFlareL = lerp(1.18, 0.66, catchHFrac);
        wantKneeFlareR = lerp(-1.18, -0.66, catchHFrac);
        wantGlove = lerp(0.96, 1.62, catchHFrac);
        wantGloveX = clamp(0.18 - latOff * 0.11, -0.12, 0.50);
        wantGloveY = latOff > 0.25 ? -0.34 : 0.16;
        wantBlocker = 0.48;
      } else if (activeSave === 'chest') {
        // Dynamic Body / Chest Absorb: torso cushions impact & BOTH glove and blocker clamp inward over the breadbasket!
        const impactRecoil = (p.saveTimer || 0) > 0.72 ? clamp(((p.saveTimer || 0) - 0.72) / 0.24, 0, 1) : 0;
        wantDrop = 1.14;
        wantHipPitch = lerp(-0.30, -0.08, impactRecoil);
        wantThighPitchL = 0.14;
        wantThighPitchR = 0.14;
        wantThighRollL = 0.08;
        wantThighRollR = -0.08;
        wantKneeBendL = -0.12;
        wantKneeBendR = -0.12;
        wantKneeFlareL = 1.38;
        wantKneeFlareR = -1.38;
        wantGlove = 0.16;
        wantGloveX = -0.82;
        wantGloveY = -0.78;
        wantBlocker = 0.22;
        wantBlockerX = 0.76;
        wantBlockerY = 0.72;
      } else if (activeSave === 'blocker') {
        wantDrop = Math.max(0.78, prof.drop + 0.14);
        wantHipPitch = -0.18;
        wantThighPitchL = 0.64;
        wantThighPitchR = 0.64;
        wantThighRollL = 0.14;
        wantThighRollR = -0.14;
        wantKneeBendL = -0.78;
        wantKneeBendR = -0.78;
        wantKneeFlareL = 0.62;
        wantKneeFlareR = -0.62;
        wantBlocker = 1.16;
        wantBlockerX = -0.34;
      }

      const blend = clamp(dt * 20, 0, 1);
      // During lateral butterfly slides, the leading leg snaps down onto the ice faster than the trailing push leg!
      const blendL = isAsymSlide ? clamp(dt * (slideLeadRight ? 14 : 32), 0, 1) : blend;
      const blendR = isAsymSlide ? clamp(dt * (slideLeadRight ? 32 : 14), 0, 1) : blend;

      actor.saveDrop = lerp(actor.saveDrop, wantDrop, blend);
      actor.hipPitch = lerp(actor.hipPitch, wantHipPitch, blend);
      actor.saveSprawl = lerp(actor.saveSprawl, wantSprawl, blend);
      actor.saveYaw = lerp(actor.saveYaw, wantYaw, blend);
      actor.thighPitchL = lerp(actor.thighPitchL, wantThighPitchL, blendL);
      actor.thighPitchR = lerp(actor.thighPitchR, wantThighPitchR, blendR);
      actor.thighRollL = lerp(actor.thighRollL, wantThighRollL, blendL);
      actor.thighRollR = lerp(actor.thighRollR, wantThighRollR, blendR);
      actor.kneeBendL = lerp(actor.kneeBendL, wantKneeBendL, blendL);
      actor.kneeBendR = lerp(actor.kneeBendR, wantKneeBendR, blendR);
      actor.kneeFlareL = lerp(actor.kneeFlareL, wantKneeFlareL, blendL);
      actor.kneeFlareR = lerp(actor.kneeFlareR, wantKneeFlareR, blendR);
      actor.saveGlove = lerp(actor.saveGlove, wantGlove, blend);
      actor.saveGloveX = lerp(actor.saveGloveX ?? prof.gloveX, wantGloveX, blend);
      actor.saveGloveY = lerp(actor.saveGloveY ?? prof.gloveY, wantGloveY, blend);
      actor.saveBlocker = lerp(actor.saveBlocker, wantBlocker, blend);
      actor.saveBlockerX = lerp(actor.saveBlockerX ?? prof.blockerX, wantBlockerX, blend);
      actor.saveBlockerY = lerp(actor.saveBlockerY ?? prof.blockerY, wantBlockerY, blend);

      const gHScale = ((p.build && p.build.heightFt) || 6.0) / 6.0;
      const wantGoalieLean = (!activeSave && !goalieConceded && !state.isLockerRoomShot)
        ? clamp(-lateralVel * 0.015, -0.13, 0.13)
        : 0;
      actor.goalieLatLean = lerp(actor.goalieLatLean || 0, wantGoalieLean, clamp(dt * 14, 0, 1));
      actor.VisualMount.rotation.x = actor.saveSprawl + actor.goalieLatLean;
      actor.VisualMount.rotation.y = actor.saveYaw;
      actor.VisualMount.rotation.z = 0;
      actor.VisualMount.position.y = Math.abs(actor.saveSprawl) * 0.58 * gHScale;

      if (n.hip) {
        n.hip.position.y = actor.baseHipY - actor.saveDrop;
        n.hip.rotation.z = actor.hipPitch;
      }
      // Keep crouched goalie's mask up and eyes square to the shooter!
      if (n.head && !goalieConceded && !state.isLockerRoomShot && !(p.knockdownTimer > 0) && !isZapped) {
        const headsUpPitch = clamp(-actor.hipPitch * 0.82, 0.06, 0.38);
        n.head.rotation.z = lerp(n.head.rotation.z || 0, headsUpPitch, clamp(dt * 12, 0, 1));
      }
      if (n.padL) {
        n.padL.rotation.x = actor.thighRollL;
        n.padL.rotation.z = actor.thighPitchL;
      }
      if (n.padR) {
        n.padR.rotation.x = actor.thighRollR;
        n.padR.rotation.z = actor.thighPitchR;
      }
      if (n.kneeL) {
        n.kneeL.rotation.x = actor.kneeFlareL;
        n.kneeL.rotation.z = actor.kneeBendL;
      }
      if (n.kneeR) {
        n.kneeR.rotation.x = actor.kneeFlareR;
        n.kneeR.rotation.z = actor.kneeBendR;
      }
      if (n.glove) {
        n.glove.rotation.set(actor.saveGloveX, actor.saveGloveY, actor.saveGlove);
      }
      if (n.gloveTrapper) {
        // Articulated wrist flex: keeps the open laced catching pocket facing forward toward the shooter on high glove snags,
        // and cups the palm inward over the jersey crest during body/chest absorbs!
        if (activeSave === 'chest') {
          n.gloveTrapper.rotation.set(-0.10, 0.88, 0.12);
        } else {
          const highFlex = Math.max(0, actor.saveGlove - 0.54);
          n.gloveTrapper.rotation.set(-0.16 - highFlex * 0.30, -0.20 + highFlex * 0.18, 0.16 - highFlex * 1.12);
        }
      }
      if (n.blocker) {
        n.blocker.rotation.set(actor.saveBlockerX, actor.saveBlockerY, actor.saveBlocker);
      }

      // Dynamic Ice-Surface Grounding: keep goalie boots/pads flush on top of the ice (y = 0.02)
      // across standing, tall/low crouch, butterfly drops, lateral slides, and all goalie heights/races.
      let goalieGroundLift = 0;
      if (
        n.kneeL &&
        n.kneeR &&
        !goalieConceded &&
        !state.isLockerRoomShot &&
        !(p.knockdownTimer > 0) &&
        !isZapped &&
        Math.abs(actor.saveSprawl) < 0.18
      ) {
        actor.VisualMount.position.y = 0;
        actor.root.updateMatrixWorld(true);
        const iceRefY = actor.root.position.y;
        let minRelY = Infinity;
        const sampleLeg = (kneeNode, sideSign) => {
          const pts = [
            [1.26, -1.72, 0],
            [0.68, -1.74, 0],
            [0.68, -1.74, sideSign * 0.64],
            [0.68, -0.22, -sideSign * 0.64],
            [0.64, 1.12, -sideSign * 0.62],
            [0.26, 0.10, -sideSign * 0.62]
          ];
          for (let i = 0; i < pts.length; i++) {
            const pt = pts[i];
            _TMP_V1.set(pt[0], pt[1], pt[2]);
            kneeNode.localToWorld(_TMP_V1);
            const relY = _TMP_V1.y - iceRefY;
            if (relY < minRelY) minRelY = relY;
          }
        };
        sampleLeg(n.kneeL, -1);
        sampleLeg(n.kneeR, 1);
        if (Number.isFinite(minRelY)) {
          goalieGroundLift = clamp(0.02 - minRelY, -0.35, 1.35);
          actor.VisualMount.position.y = goalieGroundLift;
        }
      }

      if (n.goalieStick) {
        const crouchDelta = actor.saveDrop - 0.35;
        const stickScaleY = (actor.modelRoot && actor.modelRoot.scale && actor.modelRoot.scale.y) || 1;
        const stickIceBaseY = -0.04 - (goalieGroundLift / Math.max(0.2, stickScaleY));
        if (stickSlamChop !== 0) {
          const lift = Math.max(0, stickSlamChop);
          n.goalieStick.position.set(1.86, stickIceBaseY + lift * 1.35, 0.46);
          n.goalieStick.rotation.set(0, 0, -lift * 0.72);
        } else {
          n.goalieStick.position.set(
            p.postHugMode ? 1.62 : (1.88 + clamp(crouchDelta, 0, 0.9) * 0.24),
            stickIceBaseY,
            p.postHugMode ? 0.28 : (0.48 - actor.saveBlockerX * 0.35)
          );
          n.goalieStick.rotation.x = -crouchDelta * 0.26;
          n.goalieStick.rotation.y = p.postHugMode ? 0.18 : 0.04;
          n.goalieStick.rotation.z = crouchDelta * 0.12 - (actor.saveBlocker - 0.35) * 0.16;
        }
      }
      actor.slapRing.visible = false;
      if (actor.passRing) actor.passRing.visible = false;
    } else {
      const hScale = ((p.build && p.build.heightFt) || 6.0) / 6.0;
      const cadenceMult = clamp(1.0 / Math.pow(hScale, 0.55), 0.92, 1.50);

      const isKnockedDown = p.knockdownTimer > 0 && !state.isLockerRoomShot;
      const kdTotal = Math.max(0.4, p.knockdownTotal || 1.25);
      const kdProg = isKnockedDown ? clamp(1 - p.knockdownTimer / kdTotal, 0, 1) : 0;
      const kdEnv = isKnockedDown
        ? (p.knockdownTimer > 0.36 ? clamp(kdProg / 0.14, 0.25, 1.0) : clamp(p.knockdownTimer / 0.36, 0, 1))
        : 0;
      const kdStyle = p.knockdownStyle || 'back_slide';
      const kdDir = p.knockdownDir || 1;

      const isCheckingLunge = p.hitAnimTimer > 0 && !isKnockedDown;
      const chkTotal = Math.max(0.2, p.hitAnimTotal || 0.48);
      const chkProg = isCheckingLunge ? clamp(1 - p.hitAnimTimer / chkTotal, 0, 1) : 0;
      const chkArc = isCheckingLunge ? Math.sin(chkProg * Math.PI) : 0;
      const chkStyle = p.checkAnimStyle || 'shoulder_drive';
      const chkSide = p.checkSide || 1;

      const isStumbling = !isKnockedDown && (p.stumbleTimer || 0) > 0 && !state.isLockerRoomShot;
      const stTotal = Math.max(0.25, p.stumbleTotal || 0.65);
      const stProg = isStumbling ? clamp(1 - p.stumbleTimer / stTotal, 0, 1) : 0;
      const stEnv = isStumbling ? Math.sin(clamp(p.stumbleTimer / stTotal, 0, 1) * Math.PI * 0.85) : 0;
      const stStyle = p.stumbleStyle || 'side_stagger';
      const stDir = p.stumbleDir || 1;

      const isCheckerOffBalance = !isKnockedDown && !isCheckingLunge && (p.checkOffBalanceTimer || 0) > 0 && !state.isLockerRoomShot;
      const obEnv = isCheckerOffBalance ? clamp(p.checkOffBalanceTimer / 0.52, 0, 1) : 0;

      let wantKdRoll = 0;
      let wantKdPitch = 0;
      let wantMountYaw = 0;
      let barrelSpinY = 0;
      if (isKnockedDown) {
        if (kdStyle === 'barrel_roll') {
          // Pitch body horizontal onto the ice and log-roll 360° around the skater's horizontal spine (n.hip.rotation.y)
          // instead of cartwheeling VisualMount.rotation.x vertically underneath the ice!
          const spinFrac = clamp(kdProg / 0.76, 0, 1);
          const standFade = p.knockdownTimer > 0.34 ? 1.0 : clamp(p.knockdownTimer / 0.34, 0, 1);
          barrelSpinY = kdDir * spinFrac * Math.PI * 2 * standFade;
          wantKdPitch = 1.40 * kdEnv;
          wantKdRoll = 0;
          wantMountYaw = kdDir * 0.32 * kdEnv;
        } else if (kdStyle === 'spin_sprawl') {
          wantKdPitch = -1.36 * kdEnv;
          wantKdRoll = kdDir * 0.16 * kdEnv;
          wantMountYaw = kdDir * clamp(kdProg / 0.62, 0, 1) * 3.6 * (p.knockdownTimer > 0.34 ? 1.0 : clamp(p.knockdownTimer / 0.34, 0, 1));
        } else if (kdStyle === 'board_crumple') {
          wantKdRoll = kdDir * 1.38 * kdEnv;
          wantKdPitch = -0.24 * kdEnv;
          wantMountYaw = -kdDir * 0.42 * kdEnv;
        } else {
          // 'back_slide': flat-on-back yard-sale slide
          wantKdPitch = 1.40 * kdEnv;
          wantKdRoll = kdDir * 0.16 * kdEnv;
          wantMountYaw = kdDir * 0.32 * kdEnv;
        }
      }

      let extraRoll = 0;
      let extraPitch = 0;
      if (isStumbling) {
        if (stStyle === 'chest_recoil') {
          extraPitch += 0.32 * stEnv;
          extraRoll += stDir * 0.14 * stEnv;
        } else if (stStyle === 'spin_stumble') {
          wantMountYaw += stDir * Math.sin(stProg * Math.PI) * 1.75;
          extraRoll += stDir * 0.26 * stEnv;
        } else {
          extraRoll += stDir * 0.40 * stEnv + Math.sin(animSec * 19.0) * 0.12 * stEnv;
        }
      }
      if (isCheckingLunge) {
        if (chkStyle === 'hip_check') extraRoll += chkSide * 0.32 * chkArc;
        else if (chkStyle === 'shoulder_drive') extraRoll += chkSide * 0.26 * chkArc;
        else if (chkStyle === 'board_pin') extraRoll += chkSide * 0.20 * chkArc;
      }
      if (isCheckerOffBalance) {
        extraRoll += Math.sin(animSec * 17.5 + (Number(p.num) || 1)) * 0.22 * obEnv;
        extraPitch -= 0.14 * obEnv;
      }
      if (!isKnockedDown && (p.dazedTimer || 0) > 0 && !state.isLockerRoomShot) {
        const dzPh = animSec * 4.4 + (Number(p.num) || 1) * 1.3;
        extraRoll += Math.sin(dzPh) * 0.11;
        extraPitch += Math.cos(dzPh * 0.85) * 0.07;
      }

      actor.knockdownRoll = lerp(actor.knockdownRoll || 0, wantKdRoll, clamp(dt * 14, 0, 1));
      actor.knockdownTilt = lerp(actor.knockdownTilt || 0, wantKdPitch, clamp(dt * 14, 0, 1));
      actor.mountYaw = lerp(actor.mountYaw || 0, wantMountYaw, clamp(dt * 15, 0, 1));

      const brawlPitch = p.brawlPitch || 0;
      const brawlRoll = p.brawlRoll || 0;
      const hasBrawlPose = Math.abs(brawlRoll) > 0.01 || Math.abs(brawlPitch) > 0.01;
      const effRoll = hasBrawlPose ? brawlRoll : clamp(actor.knockdownRoll + extraRoll, -1.44, 1.44);
      const effPitch = hasBrawlPose ? -brawlPitch : clamp(actor.knockdownTilt + extraPitch, -1.44, 1.44);
      const totalRoll = hasBrawlPose ? (actor.smoothBank + effRoll) : clamp(actor.smoothBank + effRoll, -1.44, 1.44);

      // 360° Spin-o-Rama visual yaw synced 1-to-1 with physical 3D puck blade orbit!
      const isSpinning = !isKnockedDown && p.finesseMove === 'spin_o_rama' && (p.finesseTimer || 0) > 0;
      const spinProg = isSpinning ? clamp(1 - (p.finesseTimer || 0) / Math.max(0.2, p.finesseTotal || 0.50), 0, 1) : 0;
      const spinFaceDelta = isSpinning ? (p.finesseDir || 1) * (spinProg * spinProg * (3 - 2 * spinProg)) * Math.PI * 2 : 0;
      const visualFacing = effectiveFacing + spinFaceDelta;

      // Apply horizontal spin yaw on actor.root (pure world +Y vertical axis) and pivot VisualMount around
      // the skater's waist so knocked-down spins never precess into the ice or orbit around the skate blades!
      if (!inSinBin && !isZapped && !hasBrawlPose && !state.isLockerRoomShot) {
        actor.root.rotation.y = -visualFacing + (actor.mountYaw || 0);
      }
      actor.VisualMount.rotation.x = totalRoll;
      actor.VisualMount.rotation.y = 0;
      actor.VisualMount.rotation.z = effPitch;

      if (!(p.brawlLiftY > 0.5) && !inSinBin && !state.isLockerRoomShot) {
        const comPivot = (!hasBrawlPose && (isKnockedDown || Math.abs(actor.knockdownTilt) > 0.02 || Math.abs(actor.knockdownRoll) > 0.02))
          ? (2.55 * hScale * clamp(Math.max(kdEnv, Math.abs(actor.knockdownTilt) / 1.4, Math.abs(actor.knockdownRoll) / 1.4), 0, 1))
          : 0;
        const baseLift = (isKnockedDown || hasBrawlPose)
          ? Math.max(Math.abs(Math.sin(totalRoll)), Math.abs(Math.sin(effPitch))) * 1.15 * hScale
          : 0;
        actor.VisualMount.position.set(
          Math.sin(effPitch) * comPivot,
          baseLift,
          -Math.sin(totalRoll) * Math.cos(effPitch) * comPivot
        );
      } else {
        actor.VisualMount.position.set(0, 0, 0);
      }

      // Local forward & lateral velocity in skater's visual facing frame
      const fwdCos = Math.cos(visualFacing);
      const fwdSin = Math.sin(visualFacing);
      const skateFwdCos = Math.cos(effectiveFacing);
      const skateFwdSin = Math.sin(effectiveFacing);
      const fwdVel = p.vx * skateFwdCos + p.vy * skateFwdSin;
      const latVel = -p.vx * skateFwdSin + p.vy * skateFwdCos;
      const isBackwardSkating = Boolean(p.isBackskating) || (!isSpinning && fwdVel < -2.6);

      const rawAccel = simDt > 1e-4 ? clamp((speed - (actor.prevSpeed || 0)) / simDt, -55, 55) : 0;
      actor.prevSpeed = speed;
      actor.smoothAccel = lerp(actor.smoothAccel || 0, rawAccel, clamp(dt * 9, 0, 1));
      actor.smoothCut = lerp(actor.smoothCut || 0, clamp(Math.abs(latVel) / 15, 0, 1), clamp(dt * 11, 0, 1));

      // Detect shot/pass release so wrist shots, snap shots, screened D shots & passes play a full follow-through!
      if ((actor.prevHasPuck && !hasPuck && p.pickupCooldown > 0.14) || p.slapFollowTimer > 0) {
        actor.shotReleaseTimer = Math.max(actor.shotReleaseTimer || 0, p.slapFollowTimer > 0 ? 0.34 : 0.28);
      } else if ((actor.shotReleaseTimer || 0) > 0) {
        actor.shotReleaseTimer = Math.max(0, actor.shotReleaseTimer - (simDt > 0 ? simDt : dt * 0.5));
      }
      actor.prevHasPuck = hasPuck;

      const chopCadence = (isStumbling || isCheckerOffBalance) ? 1.45 : 1.0;
      const strideRatio = isKnockedDown ? 0 : clamp((speed / 38) + (isStumbling ? 0.35 * stEnv : 0), 0, 1);
      if (p.isRingDude && p.bootsNeverStop && !isKnockedDown) {
        actor.stridePhase += (simDt > 0 ? simDt : dt * 0.5) * 16.5;
      } else if ((speed > 1.0 || isStumbling) && !isKnockedDown && !(p.slapWindupTimer > 0)) {
        const dirSign = isBackwardSkating ? -0.85 : 1.0;
        actor.stridePhase += simDt * (4.8 + strideRatio * 8.8) * cadenceMult * chopCadence * dirSign;
      }

      const handSign = p.hand === 'L' ? -1 : 1;
      const inSpecialPose = Boolean(
        state.isLockerRoomShot || p.celebRole || p.cutsceneEmote || isKnockedDown || p.introSalute
      );
      const wantHandleSide = hasPuck ? (p.puckHandleSide ?? 1.0) : 1.0;
      const wantHandleFwd = hasPuck ? (p.puckHandleFwd ?? 0.0) : 0.0;
      actor.smoothHandleSide = lerp(actor.smoothHandleSide ?? 1.0, wantHandleSide, clamp(dt * 22.0, 0, 1));
      actor.smoothHandleFwd = lerp(actor.smoothHandleFwd ?? 0.0, wantHandleFwd, clamp(dt * 20.0, 0, 1));
      const hs = actor.smoothHandleSide; // +1 = Forehand on handSign side, -1 = Backhand across body, up to ±1.82 on wide dekes
      const backhandFrac = clamp((1.0 - hs) * 0.5, 0, 1);
      const localLatReach = hs * handSign; // + = Skater Right (+Z), - = Skater Left (-Z)

      const humanDeke = p.humanCtrl ? (p.humanCtrl.dekeSide || 0) : 0;
      const isFinesseDeke = hasPuck && (p.finesseTimer || 0) > 0 && p.finesseMove !== 'spin_o_rama';
      const isToeDragPose = Boolean(
        hasPuck &&
        ((p.humanCtrl && p.humanCtrl.isToeDrag && Math.abs(humanDeke) > 0.15) ||
          (p.finesseMove === 'toe_drag' && (p.finesseTimer || 0) > 0))
      );
      const dekeVisualSide = Math.abs(humanDeke) > 0.08
        ? humanDeke
        : (hasPuck && Math.abs(localLatReach) > 1.08
            ? clamp((localLatReach - Math.sign(localLatReach) * 0.45) / 1.35, -1.15, 1.15)
            : 0);
      const dekeAmt = hasPuck
        ? clamp(Math.max(Math.abs(humanDeke), isFinesseDeke ? 0.95 : 0, (Math.abs(hs) - 1.02) * 1.25), 0, 1.20)
        : 0;

      const isWindingSlap = p.slapWindupTimer > 0 && hasPuck;
      const slapCharge = isWindingSlap
        ? clamp(1 - p.slapWindupTimer / (p.slapWindupTotal || 0.45), 0, 1)
        : 0;
      const passCharge = (hasPuck && !isWindingSlap)
        ? clamp(p.passChargeRatio || (p.humanCtrl && p.humanCtrl.passCharge) || 0, 0, 1)
        : 0;
      const relTimer = actor.shotReleaseTimer || 0;
      const isReleasingShot = relTimer > 0 && !hasPuck && !isWindingSlap;
      const relProg = isReleasingShot ? (1.0 - clamp(relTimer / 0.30, 0, 1)) : 0;
      const followArc = isReleasingShot ? Math.sin(clamp(relProg * 1.35, 0, 1) * Math.PI * 0.5) : 0;

      if (!inSpecialPose && !isZapped) {
        // 1. ATHLETIC CROUCH & ARTICULATED 3-SEGMENT SKATING BIOMECHANICS (Hip -> Knee -> Skate Ankle)
        const accelLean = clamp(actor.smoothAccel / 38, -0.10, 0.18);
        const stopDig = (actor.smoothCut > 0.26 && actor.smoothAccel < -7)
          ? clamp((-actor.smoothAccel - 7) / 26, 0, 1) * actor.smoothCut
          : 0;
        const turnRate = (!isBackwardSkating && speed > 6.5)
          ? clamp(angVel * (speed / 28), -1.0, 1.0)
          : 0;

        let checkHipPitch = -0.52;
        if (chkStyle === 'hip_check') checkHipPitch = -0.64 * (0.45 + 0.55 * chkArc);
        else if (chkStyle === 'cross_shove') checkHipPitch = -0.34 - 0.12 * chkArc;
        else if (chkStyle === 'board_pin') checkHipPitch = -0.44 - 0.10 * chkArc;
        else checkHipPitch = -0.60 + 0.28 * chkProg; // coil low -> upward shoulder pop!

        const stumblePitch = isStumbling
          ? (stStyle === 'chest_recoil' ? 0.24 * stEnv : -0.48 * stEnv)
          : (isCheckerOffBalance ? -0.44 * obEnv : 0);

        const punchCrouch = (p.punchTurnTimer || 0) > 0 ? 0.08 * clamp((p.punchTurnTimer || 0) / 0.24, 0, 1) : 0;
        const dekeCrouch = dekeAmt * 0.09 + (isSpinning ? 0.12 : 0);
        const baseHipPitch = isCheckingLunge
          ? checkHipPitch
          : ((isStumbling || isCheckerOffBalance)
              ? lerp(-0.31 - 0.14 * strideRatio, stumblePitch, clamp(stEnv + obEnv * 0.75, 0, 1))
              : (isBackwardSkating
                  ? (-0.27 - 0.08 * strideRatio)
                  : (-0.31 - 0.14 * strideRatio - accelLean * 0.35 - (hasPuck ? 0.05 : 0) - dekeCrouch - punchCrouch - slapCharge * 0.12 + followArc * 0.10)));

        const computeLegPose = (ph, sideSign) => {
          // sideSign: -1 for Left leg (-Z), +1 for Right leg (+Z)
          const s = Math.sin(ph); // +1 = front glide load, -1 = rear-lateral V-stride extension
          const c = Math.cos(ph); // < 0 = power push stroke, > 0 = heel-to-glute recovery
          const pushAmt = Math.max(0, -s) * strideRatio;
          const pushDrive = Math.max(0, -c) * strideRatio;
          const recoverAmt = Math.max(0, c) * clamp(0.65 - 0.35 * s, 0, 1) * strideRatio;

          // Bent-knee athletic base stance (even stationary) + full hip/knee drive & extension on push-off!
          let legZ = lerp(0.58, 0.86, strideRatio) + stopDig * 0.18 + (dekeAmt * 0.10);
          let kneeZ = lerp(-0.80, -1.10, strideRatio) - stopDig * 0.24 - (dekeAmt * 0.14);

          if (isBackwardSkating) {
            // Backward C-cut surfing (defensemen maintaining gap control!)
            legZ = lerp(0.64, 0.80, strideRatio) + s * 0.28 * strideRatio;
            kneeZ = lerp(-0.88, -1.10, strideRatio) + pushAmt * 0.42 - recoverAmt * 0.20;
          } else {
            // Forward V-stride: front glide loads deep over toe, rear push extends hip & straightens knee cleanly!
            legZ += Math.max(0, s) * 0.14 * strideRatio - pushAmt * 1.08;
            kneeZ = lerp(kneeZ, -0.14, pushAmt) - recoverAmt * 0.36;
          }

          // Shot release weight transfer: front leg plants & flexes while back leg counter-kicks!
          if (isReleasingShot) {
            const isFrontLeg = (sideSign * handSign) < 0;
            if (isFrontLeg) {
              legZ = lerp(legZ, 0.84, followArc * 0.65);
              kneeZ = lerp(kneeZ, -0.96, followArc * 0.65);
            } else {
              legZ = lerp(legZ, -0.22, followArc * 0.70);
              kneeZ = lerp(kneeZ, -0.34, followArc * 0.70);
            }
          }

          // Outward V-stride / C-cut lateral push-off (around +X: +rotX -> -Z Left, -rotX -> +Z Right => -sideSign * outwardAngle)
          const vFlare = 0.09 + (p.isBackskating ? 0.045 : 0) + (0.36 * Math.max(pushAmt, pushDrive * 0.82)) + stopDig * 0.14 + dekeAmt * 0.07;
          let legX = -sideSign * vFlare;

          // High-speed turn crossovers: outside skate tucks across inside knee during forward recovery!
          // turnRate > 0 = turning Left (-Z, outside leg = Right sideSign +1); turnRate < 0 = turning Right (+Z, outside leg = Left sideSign -1)
          const isOutsideLeg = (turnRate * sideSign) > 0.08;
          if (isOutsideLeg) {
            const crossTuck = Math.abs(turnRate) * Math.max(0, s) * 0.44;
            legX += sideSign * crossTuck; // Adducts across midline in front of inside leg!
          }

          // Skate blade toe-out angle during V-stride edge push (+rotY -> -Z Left, -rotY -> +Z Right => -sideSign * toeOut)
          const legY = -sideSign * (0.06 + 0.25 * Math.max(pushAmt, pushDrive * 0.70));

          // Ankle dorsiflexion keeps glide blade level with the ice, then snaps into plantarflexion at peak push!
          const worldShin = baseHipPitch + legZ + kneeZ;
          const toeSnap = pushAmt * 0.44 + recoverAmt * 0.22;
          const ankleZ = clamp(-worldShin - toeSnap, -0.52, 0.86);

          // Exact vertical reach from HipPivot to skate blade bottom so supporting skate always contacts y = 0 on the ice!
          const thighW = baseHipPitch + legZ;
          const shinW = thighW + kneeZ;
          const footW = shinW + ankleZ;
          const cosRoll = Math.cos(legX);
          const reachY = 0.15 + (1.16 * Math.cos(thighW) + 1.20 * Math.cos(shinW)) * cosRoll + 0.64 * Math.cos(footW);

          return { legX, legY, legZ, kneeZ, ankleZ, reachY };
        };

        const poseL = computeLegPose(actor.stridePhase, -1);
        const poseR = computeLegPose(actor.stridePhase + Math.PI, 1);

        if (n.legL) n.legL.rotation.set(poseL.legX, poseL.legY, poseL.legZ);
        if (n.skaterKneeL) n.skaterKneeL.rotation.set(0, 0, poseL.kneeZ);
        if (n.skaterAnkleL) n.skaterAnkleL.rotation.set(0, 0, poseL.ankleZ);

        if (n.legR) n.legR.rotation.set(poseR.legX, poseR.legY, poseR.legZ);
        if (n.skaterKneeR) n.skaterKneeR.rotation.set(0, 0, poseR.kneeZ);
        if (n.skaterAnkleR) n.skaterAnkleR.rotation.set(0, 0, poseR.ankleZ);

        const checkHipDrop = isCheckingLunge
          ? (chkStyle === 'hip_check' ? 0.34 : (chkStyle === 'cross_shove' ? 0.10 : 0.18)) * chkArc
          : 0;
        const finesseHipDrop = dekeAmt * 0.11 + (isSpinning ? 0.15 : 0) + punchCrouch * 0.8;
        const plantedHipY = clamp(
          Math.max(poseL.reachY, poseR.reachY) - (isWindingSlap ? 0.08 : 0) - checkHipDrop - finesseHipDrop,
          isCheckingLunge ? 1.96 : 2.04,
          actor.baseHipY
        );
        const stopHipYaw = stopDig * clamp(latVel / 14, -0.32, 0.32);
        const stickTwistY = hasPuck
          ? clamp(-localLatReach * 0.24 - dekeVisualSide * 0.14, -0.46, 0.46)
          : (lerp(-0.18, 0.26, backhandFrac) * handSign);
        const dekeShoulderRoll = (hasPuck && !isWindingSlap && !isCheckingLunge)
          ? clamp(-dekeVisualSide * 0.22, -0.26, 0.26)
          : 0;
        let checkHipYaw = 0.36;
        if (chkStyle === 'hip_check') checkHipYaw = 1.22 * chkSide * chkArc;
        else if (chkStyle === 'shoulder_drive') checkHipYaw = 0.62 * chkSide * chkArc;
        else if (chkStyle === 'board_pin') checkHipYaw = 0.40 * chkSide * chkArc;
        else if (chkStyle === 'cross_shove') checkHipYaw = 0.14 * chkSide * (1 - 0.5 * chkProg);
        const hipYaw = isWindingSlap
          ? (0.16 + slapCharge * 0.42) * handSign
          : (isReleasingShot
              ? -0.38 * followArc * handSign
              : (isCheckingLunge ? checkHipYaw : (stickTwistY + stopHipYaw)));

        if (n.hip) {
          n.hip.position.y = plantedHipY;
          n.hip.rotation.set(dekeShoulderRoll, hipYaw, baseHipPitch);
        }

        // Heads-up counter-pitch so crouched skaters scan up-ice while preserving puck-tracking head yaw!
        if (n.head) {
          n.head.rotation.z = clamp(-baseHipPitch * 0.74, 0.14, 0.44);
        }

        // 2. CLOSED-CHAIN TWO-HANDED STICK KINEMATICS & 2-BONE ANALYTICAL ARM IK
        const puckDist = Math.hypot(state.puck.x - p.x, state.puck.y - p.y);
        const weavePhase = (this._simTime || 0) * 12.8 + (Number(p.num) || 0) * 1.7;
        const hipY = n.hip ? n.hip.position.y : 2.78;

        let wantHeelX = 4.22;
        let wantHeelY = 0.10;
        let wantHeelZ = 1.46 * handSign;
        let wantTopX = 1.62;
        let wantTopY = hipY + 0.90;
        let wantTopZ = -0.74 * handSign;
        let gripDist = 1.44;
        let twoHandWeight = 1.0;
        let bladeOnIceFrac = 1.0;
        let customFreeArmHip = null;

        const isPokeChecking = !hasPuck && ((p.pokeLungeTimer || 0) > 0 || p.checkCooldown > 0.92) && !isCheckingLunge;

        if (isWindingSlap) {
          // Two-handed slapshot windup: torso coiled, both hands hoist stick behind back shoulder!
          wantTopX = 0.88 - 0.14 * slapCharge;
          wantTopY = hipY + 1.18 + 0.24 * slapCharge;
          wantTopZ = 0.62 * handSign;
          wantHeelX = -2.35 - 0.95 * slapCharge;
          wantHeelY = 2.75 + 2.25 * slapCharge;
          wantHeelZ = 2.15 * handSign;
          gripDist = 1.66;
          twoHandWeight = 1.0;
          bladeOnIceFrac = 0.0;
        } else if (isReleasingShot) {
          // Wrist / Snap / Slap / Pass Follow-Through: hands drive out front & whip blade upward toward target!
          wantTopX = 1.78 + 0.30 * followArc;
          wantTopY = hipY + 1.08 + 0.22 * followArc;
          wantTopZ = -0.58 * handSign;
          wantHeelX = 4.88;
          wantHeelY = 0.25 + 2.30 * followArc;
          wantHeelZ = lerp(0.88, -0.45, followArc) * handSign;
          gripDist = 1.62;
          twoHandWeight = 1.0;
          bladeOnIceFrac = clamp(1.0 - followArc * 1.35, 0, 1);
        } else if (hasPuck) {
          // Live Expressive 2D Puck-Handling: wide lateral dekes, close-in toe-drags, rhythmic dribbling & full 360° spins!
          const dxP = state.puck.x - p.x;
          const dyP = state.puck.y - p.y;
          const latLim = 4.35;
          const puckFwd = clamp(dxP * fwdCos + dyP * fwdSin, 2.20, 4.95);
          const puckLat = clamp(-dxP * fwdSin + dyP * fwdCos, -latLim, latLim);
          const dribbleSuppress = clamp(dekeAmt * 0.80, 0, 0.88);
          const dribbleZ = Math.sin(weavePhase) * (0.28 + 0.14 * strideRatio) * (1 - dribbleSuppress);
          const dribbleX = Math.cos(weavePhase * 0.5) * 0.14 * (1 - dribbleSuppress * 0.6);

          wantHeelX = clamp(puckFwd - (isToeDragPose ? 0.18 : 0.28) + dribbleX - 0.56 * passCharge, 2.10, 4.95);
          wantHeelY = 0.10;
          wantHeelZ = clamp(
            puckLat + dribbleZ + (0.20 + 0.32 * passCharge) * Math.sign(localLatReach || handSign) + humanDeke * 0.35,
            -latLim,
            latLim
          );

          wantTopX = clamp(
            1.62 + (isToeDragPose ? -0.24 : 0.24 * clamp(dekeAmt, 0, 1)) + actor.smoothHandleFwd * 0.22 - 0.18 * passCharge,
            1.18,
            2.15
          );
          wantTopY = hipY + 0.90 - clamp(dekeAmt, 0, 1) * 0.14 - (isToeDragPose ? 0.08 : 0) + 0.06 * passCharge;
          wantTopZ = clamp(
            lerp(-0.82, 0.48, backhandFrac) * handSign + localLatReach * 0.48 + humanDeke * 0.52,
            -1.78,
            1.78
          );
          gripDist = 1.46 + clamp(dekeAmt, 0, 1) * 0.20 + 0.10 * passCharge;
          twoHandWeight = 1.0;
          bladeOnIceFrac = 1.0;
        } else if (isPokeChecking) {
          // Aggressive one-handed defensive poke-check lunging stick blade out along the ice!
          wantTopX = 1.98;
          wantTopY = hipY + 0.78;
          wantTopZ = -0.42 * handSign;
          wantHeelX = 6.35;
          wantHeelY = 0.10;
          wantHeelZ = 0.12 * handSign;
          twoHandWeight = 0.0;
          bladeOnIceFrac = 1.0;
        } else if (isCheckingLunge) {
          if (chkStyle === 'cross_shove') {
            // Horizontal stick-shaft shove across chest punching forward!
            const punch = Math.sin(clamp(chkProg * 1.15, 0, 1) * Math.PI);
            wantTopX = 1.28 + 0.96 * punch;
            wantTopY = hipY + 1.18 + 0.12 * punch;
            wantTopZ = -0.96 * handSign;
            wantHeelX = 1.42 + 1.02 * punch;
            wantHeelY = hipY + 1.06 + 0.10 * punch;
            wantHeelZ = 2.65 * handSign;
            gripDist = 1.72;
            twoHandWeight = 1.0;
            bladeOnIceFrac = 0.0;
          } else if (chkStyle === 'hip_check') {
            // Low crouched hip throw: stick tucked low behind hip so hip leads into contact!
            wantTopX = 1.18 - 0.22 * chkArc;
            wantTopY = hipY + 0.72;
            wantTopZ = -0.88 * handSign;
            wantHeelX = -1.65 - 0.85 * chkArc;
            wantHeelY = 0.65 + 0.35 * chkArc;
            wantHeelZ = 1.65 * handSign;
            gripDist = 1.48;
            twoHandWeight = 1.0;
            bladeOnIceFrac = 0.0;
          } else if (chkStyle === 'board_pin') {
            // One-handed stick trailed back while free forearm drives forward to pin opponent!
            wantTopX = 1.16;
            wantTopY = hipY + 0.88;
            wantTopZ = -1.08 * handSign;
            wantHeelX = -1.95;
            wantHeelY = 0.85;
            wantHeelZ = -1.65 * handSign;
            twoHandWeight = 0.0;
            bladeOnIceFrac = 0.0;
            customFreeArmHip = new THREE.Vector3(1.88 + 0.35 * chkArc, 1.48 + 0.16 * chkArc, 0.36 * handSign);
          } else {
            // 'shoulder_drive': braced two-handed low-to-high shoulder explosion!
            wantTopX = 1.48 + 0.34 * chkArc;
            wantTopY = hipY + 0.96 + 0.24 * chkArc;
            wantTopZ = -0.86 * handSign;
            wantHeelX = 3.25 + 0.45 * chkArc;
            wantHeelY = 1.45 + 0.55 * chkArc;
            wantHeelZ = 1.62 * handSign;
            gripDist = 1.54;
            twoHandWeight = 1.0;
            bladeOnIceFrac = 0.0;
          }
        } else if (!hasPuck && (isStumbling || isCheckerOffBalance)) {
          // Fighting for balance on skates: one-handed balance-pole stick + windmilling free arm!
          const balAmt = clamp(stEnv + obEnv, 0, 1);
          const flail = Math.sin(animSec * 21.0 + (Number(p.num) || 0));
          wantTopX = 1.42 + 0.25 * flail * balAmt;
          wantTopY = hipY + 1.08 + 0.28 * balAmt;
          wantTopZ = (-1.12 - 0.30 * balAmt) * handSign;
          wantHeelX = 2.65 + 0.65 * flail * balAmt;
          wantHeelY = 1.55 + (0.85 + 0.45 * flail) * balAmt;
          wantHeelZ = (-2.85 - 0.55 * balAmt) * handSign;
          twoHandWeight = clamp(1.0 - balAmt * 1.25, 0, 1);
          bladeOnIceFrac = clamp(1.0 - balAmt * 1.35, 0, 1);
          customFreeArmHip = new THREE.Vector3(
            1.05 - 0.55 * flail * balAmt,
            1.65 + (0.55 + 0.38 * Math.cos(animSec * 19.0)) * balAmt,
            (1.62 + 0.35 * balAmt) * handSign
          );
        } else if (p.isBackskating) {
          // Backskating Gap-Control Stance: active extended defensive stick sweeping the lane in front of the rusher!
          const activeGapStick = clamp((20.0 - puckDist) / 10.0, 0, 0.72);
          const gapSweep = Math.sin(animSec * 5.4 + (Number(p.num) || 0) * 1.3) * (0.28 + 0.42 * activeGapStick);
          wantHeelX = lerp(4.40, 5.42, activeGapStick);
          wantHeelY = 0.10;
          wantHeelZ = lerp(1.32 * handSign, 0.28 * handSign + gapSweep, activeGapStick);
          wantTopX = lerp(1.64, 1.88, activeGapStick);
          wantTopY = hipY + lerp(0.88, 0.80, activeGapStick);
          wantTopZ = lerp(-0.72, -0.48, activeGapStick) * handSign;
          gripDist = 1.42;
          twoHandWeight = 1.0 - activeGapStick * 0.85;
          bladeOnIceFrac = 1.0;
        } else {
          // Off-Puck Skating: Two-handed active stick-on-ice ready stance; blends to one-handed top-hand carry ONLY on open-ice sprints far from puck!
          const sprintOneHand = (speed > 31.0 && puckDist > 34.0 && !isBackwardSkating)
            ? clamp((speed - 31.0) / 4.5, 0, 1) * clamp((puckDist - 34.0) / 14.0, 0, 1)
            : 0;
          const strideSway = Math.sin(actor.stridePhase) * 0.18 * strideRatio;
          wantHeelX = lerp(4.22 + strideSway * 0.5, 3.65, sprintOneHand);
          wantHeelY = lerp(0.10, 0.48, sprintOneHand);
          wantHeelZ = lerp(1.42, -1.68, sprintOneHand) * handSign;
          wantTopX = lerp(1.60, 1.38 - strideSway * 0.25, sprintOneHand);
          wantTopY = hipY + 0.90;
          wantTopZ = lerp(-0.74, -1.12, sprintOneHand) * handSign;
          gripDist = 1.42;
          twoHandWeight = 1.0 - sprintOneHand;
          bladeOnIceFrac = 1.0 - sprintOneHand;
        }

        const stickBlend = clamp(dt * (hasPuck || isReleasingShot ? 26 : 18), 0, 1);
        actor.smoothHeelX = lerp(actor.smoothHeelX ?? wantHeelX, wantHeelX, stickBlend);
        actor.smoothHeelY = lerp(actor.smoothHeelY ?? wantHeelY, wantHeelY, stickBlend);
        actor.smoothHeelZ = lerp(actor.smoothHeelZ ?? wantHeelZ, wantHeelZ, stickBlend);
        actor.smoothTopX = lerp(actor.smoothTopX ?? wantTopX, wantTopX, stickBlend);
        actor.smoothTopY = lerp(actor.smoothTopY ?? wantTopY, wantTopY, stickBlend);
        actor.smoothTopZ = lerp(actor.smoothTopZ ?? wantTopZ, wantTopZ, stickBlend);

        // Enforce exact rigid shaft length (SKATER_STICK_SHAFT_LEN) between Top-Hand Grip & Blade Heel in VisualMount space
        let topRootX = actor.smoothTopX;
        let topRootY = actor.smoothTopY;
        let topRootZ = actor.smoothTopZ;
        let heelRootX = actor.smoothHeelX;
        let heelRootY = actor.smoothHeelY;
        let heelRootZ = actor.smoothHeelZ;

        let dxS = heelRootX - topRootX;
        let dyS = heelRootY - topRootY;
        let dzS = heelRootZ - topRootZ;
        const rawStickLen = Math.hypot(dxS, dyS, dzS) || 1.0;
        dxS /= rawStickLen;
        dyS /= rawStickLen;
        dzS /= rawStickLen;

        if (bladeOnIceFrac > 0.5) {
          // Pin blade heel flush to the ice and place Top-Hand knob along the rigid shaft
          topRootX = heelRootX - dxS * SKATER_STICK_SHAFT_LEN;
          topRootY = heelRootY - dyS * SKATER_STICK_SHAFT_LEN;
          topRootZ = heelRootZ - dzS * SKATER_STICK_SHAFT_LEN;
        } else {
          // Pin Top-Hand knob and project elevated blade heel along rigid shaft (slapshot windup / shot follow-through)
          heelRootX = topRootX + dxS * SKATER_STICK_SHAFT_LEN;
          heelRootY = topRootY + dyS * SKATER_STICK_SHAFT_LEN;
          heelRootZ = topRootZ + dzS * SKATER_STICK_SHAFT_LEN;
        }

        // Transform Top-Hand, Bottom-Hand & Stick Axis from VisualMount space into HipPivot local space
        const topArm = handSign > 0 ? n.armL : n.armR;
        const topForearm = handSign > 0 ? n.forearmL : n.forearmR;
        const botArm = handSign > 0 ? n.armR : n.armL;
        const botForearm = handSign > 0 ? n.forearmR : n.forearmL;

        if (n.hip && n.stick) {
          n.stick.visible = !Boolean(p.hideStick);
          _ikQuatC.copy(n.hip.quaternion).invert(); // VisualMount -> HipPivot rotation

          const topHip = new THREE.Vector3(
            topRootX - n.hip.position.x,
            topRootY - n.hip.position.y,
            topRootZ - n.hip.position.z
          ).applyQuaternion(_ikQuatC);

          const heelHip = new THREE.Vector3(
            heelRootX - n.hip.position.x,
            heelRootY - n.hip.position.y,
            heelRootZ - n.hip.position.z
          ).applyQuaternion(_ikQuatC);

          // Keep Top-Hand glove & stick knob cleanly in front of TorsoJersey (never clipping inside waist/ribs!)
          if (!isWindingSlap && topHip.x < 1.04 && Math.abs(topHip.z) < 1.08) {
            topHip.x = 1.04;
            if (bladeOnIceFrac > 0.5) {
              const dxH = heelHip.x - topHip.x;
              const dzH = heelHip.z - topHip.z;
              const remSq = SKATER_STICK_SHAFT_LEN * SKATER_STICK_SHAFT_LEN - dxH * dxH - dzH * dzH;
              if (remSq > 0.64) {
                topHip.y = heelHip.y + Math.sqrt(remSq);
              }
            }
          }

          // Clamp Top-Hand within comfortable 2-bone reach of topArm shoulder so hands never separate from shaft
          if (topArm) {
            const toTop = _ikVecA.subVectors(topHip, topArm.position);
            const maxTopReach = SKATER_UPPER_ARM_LEN + SKATER_FOREARM_LEN - 0.05;
            if (toTop.length() > maxTopReach) {
              toTop.setLength(maxTopReach);
              topHip.copy(topArm.position).add(toTop);
            }
          }

          const stickDirHip = heelHip.clone().sub(topHip).normalize();

          n.stick.position.copy(topHip);
          const upInHip = new THREE.Vector3(0, 1, 0).applyQuaternion(_ikQuatC);
          setQuaternionFromBasis(n.stick.quaternion, stickDirHip, upInHip);

          // Orient StickBladePivot so the blade glides parallel to the ice surface cupping the puck!
          if (n.stickBladePiv) {
            if (bladeOnIceFrac > 0.05) {
              // On Forehand (hs > 0), blade angles inward across body (-handSign); on Backhand (hs < 0), angles back toward center (+handSign); toe-drags hook steeper!
              const hookScale = isToeDragPose ? 1.42 : (1.0 + clamp(dekeAmt, 0, 1) * 0.25);
              const bladeInwardZ = clamp(-localLatReach * 0.52 * hookScale, -0.92, 0.92);
              const bladeDirRoot = new THREE.Vector3(isToeDragPose ? 0.72 : 0.86, 0, bladeInwardZ).normalize();
              const cupRoll = hasPuck ? clamp(-0.18 * localLatReach * (isToeDragPose ? 1.35 : 1.0), -0.34, 0.34) : 0;
              const bladeUpRoot = new THREE.Vector3(cupRoll, 1.0, 0).normalize();

              const invStickInRoot = n.hip.quaternion.clone().multiply(n.stick.quaternion).invert();
              bladeDirRoot.applyQuaternion(invStickInRoot);
              bladeUpRoot.applyQuaternion(invStickInRoot);

              const iceBladeQuat = new THREE.Quaternion();
              setQuaternionFromBasis(iceBladeQuat, bladeDirRoot, bladeUpRoot);

              if (bladeOnIceFrac < 0.99) {
                const airLieQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0.62));
                n.stickBladePiv.quaternion.copy(airLieQuat).slerp(iceBladeQuat, bladeOnIceFrac);
              } else {
                n.stickBladePiv.quaternion.copy(iceBladeQuat);
              }
            } else {
              n.stickBladePiv.rotation.set(0, 0, 0.62);
            }
          }

          // Solve 2-Bone Analytical Arm IK for Top Hand (on butt-end knob) & Bottom Hand (sliding naturally along shaft within reach)!
          const topPole = new THREE.Vector3(-0.55, -0.35, -0.95 * handSign);
          solveTwoBoneArmInHipSpace(topArm, topForearm, topHip, topPole);

          let effGrip = gripDist;
          if (twoHandWeight >= 0.99 && botArm) {
            const maxBotReach = SKATER_UPPER_ARM_LEN + SKATER_FOREARM_LEN - 0.04;
            while (effGrip > 0.88 && _ikVecA.copy(topHip).addScaledVector(stickDirHip, effGrip).distanceTo(botArm.position) > maxBotReach) {
              effGrip -= 0.07;
            }
          }
          const botGripHip = topHip.clone().addScaledVector(stickDirHip, effGrip);
          if (twoHandWeight < 0.99) {
            if (customFreeArmHip) {
              botGripHip.lerp(customFreeArmHip, 1.0 - twoHandWeight);
            } else {
              const pumpSwing = Math.sin(actor.stridePhase) * 0.65 * strideRatio * handSign;
              const sprintPumpHip = new THREE.Vector3(
                0.72 + pumpSwing * 0.85,
                1.18 + Math.abs(pumpSwing) * 0.25,
                1.48 * handSign
              );
              botGripHip.lerp(sprintPumpHip, 1.0 - twoHandWeight);
            }
          }
          const botPole = new THREE.Vector3(-0.62, -0.25, 0.98 * handSign);
          solveTwoBoneArmInHipSpace(botArm, botForearm, botGripHip, botPole);
        }
      } else {
        // Reset sub-pivots cleanly for celebrations, locker-room poses, spotlight salutes, knocked-down & brawl cutscenes!
        if (n.hip) n.hip.rotation.set(0, 0, 0);
        if (n.legL) n.legL.rotation.set(0, 0, 0);
        if (n.legR) n.legR.rotation.set(0, 0, 0);
        if (n.skaterKneeL) n.skaterKneeL.rotation.set(0, 0, -0.10);
        if (n.skaterKneeR) n.skaterKneeR.rotation.set(0, 0, -0.10);
        if (n.skaterAnkleL) n.skaterAnkleL.rotation.set(0, 0, 0.08);
        if (n.skaterAnkleR) n.skaterAnkleR.rotation.set(0, 0, 0.08);
        if (n.armL) n.armL.rotation.set(0, 0, 0);
        if (n.armR) n.armR.rotation.set(0, 0, 0);
        if (n.forearmL) n.forearmL.rotation.set(0, 0, 0.24);
        if (n.forearmR) n.forearmR.rotation.set(0, 0, 0.24);
        if (n.stick) {
          n.stick.visible = !Boolean(p.hideStick);
          n.stick.position.set(0.95, 1.15, 1.18 * handSign);
          n.stick.rotation.set(0.18 * handSign, -0.12 * handSign, -0.72);
        }
        if (n.stickBladePiv) {
          n.stickBladePiv.rotation.set(0, 0, 0.58);
        }

        // Expressive multi-style Knockdown limb flails & one-knee push-up recovery!
        if (isKnockedDown && !p.cutsceneEmote) {
          const getUp = p.knockdownTimer < 0.38 ? clamp(1 - p.knockdownTimer / 0.38, 0, 1) : 0;
          const downW = 1 - getUp;
          const flail = Math.sin(animSec * 14.0 + (Number(p.num) || 0)) * Math.max(0, 1 - kdProg * 1.1);

          let legLX = 0, legLZ = 0, kneeLZ = -0.25;
          let legRX = 0, legRZ = 0, kneeRZ = -0.25;
          let armLX = 0, armLZ = 0, foreLZ = 0.35;
          let armRX = 0, armRZ = 0, foreRZ = 0.35;
          let stickPosX = 0.95, stickPosY = 1.15, stickPosZ = 1.18 * handSign, stickRotZ = -0.72;

          if (kdStyle === 'barrel_roll') {
            // Tucked log-roll tumble spinning 360° around horizontal spine (stick tucked lengthwise along body!)
            legLX = 0.10; legLZ = 0.34 + 0.12 * flail; kneeLZ = -0.68;
            legRX = -0.10; legRZ = 0.24 - 0.12 * flail; kneeRZ = -0.62;
            armLX = 0.16; armLZ = 0.48; foreLZ = 1.12;
            armRX = -0.16; armRZ = 0.42; foreRZ = 1.08;
            stickPosX = 0.38; stickPosY = 0.55; stickPosZ = 0.48 * handSign; stickRotZ = 1.38;
          } else if (kdStyle === 'spin_sprawl') {
            // Face-down eagle-spread belly slide after spinning out (arms & stick spread flat along the ice!)
            legLX = 0.40; legLZ = 0.10 + 0.10 * flail; kneeLZ = -0.24;
            legRX = -0.40; legRZ = 0.08 - 0.10 * flail; kneeRZ = -0.20;
            armLX = 0.86; armLZ = 2.62 + 0.14 * flail; foreLZ = 0.28;
            armRX = -0.86; armRZ = 2.54 - 0.14 * flail; foreRZ = 0.25;
            stickPosX = -0.12; stickPosY = 1.25; stickPosZ = 1.18 * handSign; stickRotZ = 1.50;
          } else if (kdStyle === 'board_crumple') {
            // Folded side-crunch collapse along the boards!
            legLX = 0.10; legLZ = 0.72; kneeLZ = -1.04;
            legRX = -0.16; legRZ = 0.52; kneeRZ = -0.88;
            armLX = 0.18; armLZ = 0.72 + 0.10 * flail; foreLZ = 1.05;
            armRX = -0.24; armRZ = 0.96; foreRZ = 0.92;
            stickPosX = 0.42; stickPosY = 0.58; stickPosZ = 0.38 * handSign; stickRotZ = 1.32;
          } else {
            // 'back_slide': flat-on-back yard-sale with skates kicked up & arms flung wide along the ice!
            const kick = Math.max(0, 1 - kdProg * 1.45);
            legLX = 0.30; legLZ = 0.56 * kick + 0.14 * flail; kneeLZ = -0.28 - 0.18 * kick;
            legRX = -0.30; legRZ = 0.44 * kick - 0.14 * flail; kneeRZ = -0.24 - 0.14 * kick;
            armLX = 1.08; armLZ = 0.72 + 0.18 * flail; foreLZ = 0.38;
            armRX = -1.08; armRZ = 0.64 - 0.18 * flail; foreRZ = 0.34;
            stickPosX = 0.28; stickPosY = 0.62; stickPosZ = 1.22 * handSign; stickRotZ = 1.36;
          }

          // Smooth blend into athletic one-knee push-up get-up during final 0.38s!
          if (n.hip) {
            n.hip.position.y = lerp(actor.baseHipY - 0.18, actor.baseHipY - 0.48 + 0.38 * getUp, getUp);
            n.hip.rotation.set(0, barrelSpinY * downW, lerp(0, -0.46 * (1 - getUp * 0.65), getUp));
          }
          if (n.head) n.head.rotation.z = lerp(-0.18, 0.26, getUp);
          if (n.legL) n.legL.rotation.set(legLX * downW, 0, lerp(legLZ, 0.92, getUp));
          if (n.skaterKneeL) n.skaterKneeL.rotation.set(0, 0, lerp(kneeLZ, -1.08, getUp));
          if (n.legR) n.legR.rotation.set(legRX * downW, 0, lerp(legRZ, -0.34, getUp));
          if (n.skaterKneeR) n.skaterKneeR.rotation.set(0, 0, lerp(kneeRZ, -0.95, getUp));
          if (n.armL) n.armL.rotation.set(armLX * downW, 0, lerp(armLZ, 0.68, getUp));
          if (n.forearmL) n.forearmL.rotation.set(0, 0, lerp(foreLZ, 0.52, getUp));
          if (n.armR) n.armR.rotation.set(armRX * downW, 0, lerp(armRZ, 0.58, getUp));
          if (n.forearmR) n.forearmR.rotation.set(0, 0, lerp(foreRZ, 0.45, getUp));
          if (n.stick) {
            n.stick.position.set(
              lerp(stickPosX, 1.15, getUp),
              lerp(stickPosY, 1.02, getUp),
              lerp(stickPosZ, 1.18 * handSign, getUp)
            );
            n.stick.rotation.set(0.18 * handSign, -0.12 * handSign, lerp(stickRotZ, -0.82, getUp));
          }
        }
      }

      // Hometown Starting Lineup Spotlight Salute at Center Ice!
      if (p.introSalute) {
        const st = animSec * 5.6;
        if (n.hip) {
          n.hip.position.y = actor.baseHipY - 0.06;
          n.hip.rotation.z = 0.06;
          n.hip.rotation.y = Math.sin(st * 0.5) * 0.18;
        }
        if (n.head) {
          n.head.rotation.z = 0.12;
          n.head.rotation.y = Math.sin(st * 0.6) * 0.22;
        }
        if (n.armL) {
          n.armL.rotation.x = 0;
          n.armL.rotation.y = 0;
          n.armL.rotation.z = 2.18 + Math.sin(st * 1.5) * 0.24; // High salute wave to hometown crowd!
        }
        if (n.armR) {
          n.armR.rotation.x = 0.08 * handSign;
          n.armR.rotation.y = -0.10 * handSign;
          n.armR.rotation.z = 0.18;
        }
      }

      // 1. Pre-Game & Post-Game Locker Room Skater Poses!
      if (state.isLockerRoomShot && p.lockerPose) {
        const ph = (p.num || 7) * 0.7;
        if (p.lockerPose === 'postgame_victory') {
          const hop = Math.abs(Math.sin(animSec * 9.2 + ph));
          actor.root.position.y += hop * 0.88;
          if (n.hip) n.hip.rotation.z = 0.14;
          if (n.head) {
            n.head.rotation.y = Math.sin(animSec * 5.5 + ph) * 0.28;
            n.head.rotation.z = 0.14;
          }
          if (n.armL) n.armL.rotation.z = 2.25 + Math.sin(animSec * 12.0 + ph) * 0.30;
          if (n.armR) n.armR.rotation.z = -1.55 + Math.cos(animSec * 12.0 + ph) * 0.26;
        } else if (p.lockerPose === 'postgame_defeat') {
          if (n.hip) {
            n.hip.position.y = actor.baseHipY - 0.52;
            n.hip.rotation.z = -0.38;
          }
          if (n.legL) n.legL.rotation.z = 0.52;
          if (n.legR) n.legR.rotation.z = 0.52;
          if (n.head) {
            n.head.rotation.z = -0.36;
            n.head.rotation.y = Math.sin(animSec * 5.2 + ph) * 0.26;
          }
          if (p.role === 'F') {
            // Forward angrily whacks stick in the losing room!
            const chop = Math.sin(animSec * 9.5);
            if (n.armL) n.armL.rotation.z = 0.65;
            if (n.armR) n.armR.rotation.z = chop > 0 ? -0.95 : 0.82;
          } else {
            if (n.armL) n.armL.rotation.z = 1.45; // Head in hands!
            if (n.armR) n.armR.rotation.z = 0.32;
          }
        } else {
          // 'pregame_focus': Seated on dressing bench nodding & tapping sticks to Coach's pep talk!
          if (n.hip) {
            n.hip.position.y = actor.baseHipY - 0.42;
            n.hip.rotation.z = -0.14;
          }
          if (n.legL) n.legL.rotation.z = 0.44;
          if (n.legR) n.legR.rotation.z = 0.44;
          if (n.head) {
            n.head.rotation.z = Math.sin(animSec * 4.8 + ph) * 0.11;
            n.head.rotation.y = Math.sin(animSec * 2.1 + ph) * 0.16;
          }
          if (n.armL) n.armL.rotation.z = 0.35;
          if (n.armR) n.armR.rotation.z = 0.24 + Math.abs(Math.sin(animSec * 7.5 + ph)) * 0.26;
        }
      }
      // 2. Personality-Matched Goal Celebrations & Teammate Huddle!
      else if (p.celebRole && !p.cutsceneEmote) {
        const gt = animSec;
        if (p.celebRole === 'scorer') {
          const cs = p.celebStyle || 'knee_fist_pump';
          if (cs === 'regal_salute') {
            const kneel = speed < 7.0 ? 1.0 : 0.35;
            if (n.hip) {
              n.hip.position.y = actor.baseHipY - 0.54 * kneel;
              n.hip.rotation.z = 0.10;
            }
            if (kneel > 0.6) {
              if (n.legL) n.legL.rotation.z = 0.72;
              if (n.legR) n.legR.rotation.z = -0.68;
            }
            if (n.head) n.head.rotation.z = 0.14;
            if (n.armL) n.armL.rotation.z = 2.08 + Math.sin(gt * 5.2) * 0.14;
            if (n.armR) n.armR.rotation.z = -1.52;
          } else if (cs === 'warrior_roar') {
            actor.root.position.y += Math.abs(Math.sin(gt * 8.6)) * 0.68;
            if (n.hip) n.hip.rotation.z = 0.18;
            if (n.head) {
              n.head.rotation.z = 0.22;
              n.head.rotation.y = Math.sin(gt * 7.0) * 0.22;
            }
            if (n.armL) n.armL.rotation.z = 2.40 + Math.sin(gt * 11.5) * 0.22;
            if (n.armR) n.armR.rotation.z = -1.68 - Math.sin(gt * 11.5) * 0.22;
          } else if (cs === 'joyful_hop') {
            const hop = Math.abs(Math.sin(gt * 10.6));
            actor.root.position.y += hop * 1.15;
            if (n.legL) n.legL.rotation.z = hop * 0.45;
            if (n.legR) n.legR.rotation.z = hop * 0.45;
            if (n.head) n.head.rotation.z = 0.16;
            if (n.armL) n.armL.rotation.z = 2.35 + Math.sin(gt * 14.0) * 0.34;
            if (n.armR) n.armR.rotation.z = -1.55 + Math.cos(gt * 14.0) * 0.30;
          } else if (cs === 'ice_guitar') {
            if (n.hip) {
              n.hip.rotation.z = 0.14;
              n.hip.rotation.y = Math.sin(gt * 6.5) * 0.28;
            }
            if (n.legL) n.legL.rotation.x = -0.22;
            if (n.legR) n.legR.rotation.x = 0.22;
            if (n.head) n.head.rotation.z = Math.sin(gt * 12.0) * 0.20;
            if (n.armR) n.armR.rotation.z = 0.58;
            if (n.stick) n.stick.rotation.y = 0.72;
            if (n.armL) n.armL.rotation.z = 1.12 + Math.sin(gt * 24.0) * 0.46;
          } else if (cs === 'villain_taunt') {
            if (n.hip) {
              n.hip.rotation.z = 0.20;
              n.hip.rotation.y = Math.sin(gt * 5.2) * 0.34;
            }
            if (n.head) n.head.rotation.y = Math.sin(gt * 5.2) * 0.28;
            if (n.armL) n.armL.rotation.z = 1.92; // Glove cupped to ear ("Can't hear you!")
            if (n.armR) n.armR.rotation.z = -1.20 + Math.sin(gt * 9.5) * 0.32;
          } else {
            // 'knee_fist_pump'
            const kneel = speed < 7.5 ? 1.0 : 0.4;
            if (n.hip) n.hip.position.y = actor.baseHipY - 0.58 * kneel;
            if (kneel > 0.6) {
              if (n.legL) n.legL.rotation.z = 0.76;
              if (n.legR) n.legR.rotation.z = -0.72;
            }
            if (n.armL) n.armL.rotation.z = 1.32 + Math.abs(Math.sin(gt * 9.5)) * 1.15;
            if (n.armR) n.armR.rotation.z = -1.32;
          }
        } else if (p.celebRole === 'teammate') {
          const ph = (p.celebSlotIdx || 0) * 1.65;
          actor.root.position.y += Math.abs(Math.sin(gt * 8.8 + ph)) * 0.48;
          if (n.hip) n.hip.rotation.z = 0.08;
          if (n.armL) n.armL.rotation.z = 2.12 + Math.sin(gt * 10.5 + ph) * 0.26;
          if (n.armR) n.armR.rotation.z = -1.36 + Math.cos(gt * 10.5 + ph) * 0.22;
        } else if (p.celebRole === 'opponent_dejected') {
          if (n.hip) n.hip.rotation.z = -0.24;
          if (n.head) n.head.rotation.z = -0.30;
          if (n.armL) n.armL.rotation.z = 0.12;
          if (n.armR) n.armR.rotation.z = 0.15;
        }
      }

      // Broadcast Reaction & Major Comedic Brawl Cutscene Emotes!
      if (p.cutsceneEmote) {
        const ct = p.cutsceneTimer || 0;
        const ph = p.cutscenePhase || 0;
        if (p.cutsceneEmote === 'angry_slam') {
          if (n.hip) {
            n.hip.rotation.z = -0.18 + Math.sin(ct * 9.0) * 0.08;
            n.hip.rotation.y = Math.sin(ct * 6.5) * 0.22;
          }
          if (n.head) {
            n.head.rotation.y = Math.sin(ct * 14.0) * 0.34;
            n.head.rotation.z = -0.10;
          }
          if (n.armL) n.armL.rotation.z = 1.25 + Math.sin(ct * 12.0) * 0.38;
          if (n.armR) {
            const slamWave = ct < 0.95
              ? -1.25 * clamp(ct / 0.95, 0, 1)
              : (ct < 1.25 ? lerp(-1.25, 0.92, (ct - 0.95) / 0.30) : 0.42 + Math.sin(ct * 11.0) * 0.32);
            n.armR.rotation.z = slamWave;
          }
        } else if (p.cutsceneEmote === 'argue') {
          const shove = Math.sin(ct * 10.5 + ph);
          if (n.hip) {
            n.hip.rotation.z = -0.22 + shove * 0.10;
            n.hip.rotation.y = shove * 0.18;
          }
          if (n.head) {
            n.head.rotation.y = Math.sin(ct * 12.0 + ph) * 0.22;
            n.head.rotation.z = -0.08;
          }
          if (n.armL) n.armL.rotation.z = 0.98 + shove * 0.38;
          if (n.armR) n.armR.rotation.z = 0.72 - shove * 0.30;
        } else if (p.cutsceneEmote === 'frustrated') {
          if (n.hip) n.hip.rotation.z = ct < 0.95 ? 0.18 : -0.26;
          if (n.head) {
            n.head.rotation.z = ct < 1.0 ? 0.46 : -0.24;
            n.head.rotation.y = Math.sin(ct * 10.5) * 0.28;
          }
          if (n.armL) n.armL.rotation.z = ct < 0.95 ? 1.05 : 0.35;
          if (n.armR) {
            n.armR.rotation.z = ct < 0.95
              ? -1.18 * clamp(ct / 0.95, 0, 1)
              : (ct < 1.22 ? lerp(-1.18, 0.95, (ct - 0.95) / 0.27) : 0.35 + Math.sin(ct * 8.0) * 0.18);
          }
        } else if (p.cutsceneEmote === 'squat_hoist') {
          // Stage 1a (ct < 0.52): Deep knee & waist bend reaching down low to grab opponent!
          // Stage 1b (0.52..1.20): Power-clean drive straightening up & pressing opponent high overhead!
          if (ct < 0.52) {
            const bendEase = Math.sin(clamp(ct / 0.52, 0, 1) * Math.PI * 0.5);
            if (n.hip) {
              n.hip.position.y = actor.baseHipY - 1.08 * bendEase;
              n.hip.rotation.z = -0.84 * bendEase;
            }
            if (n.legL) {
              n.legL.rotation.z = 0.52 * bendEase;
              n.legL.rotation.x = -0.14 * bendEase;
            }
            if (n.legR) {
              n.legR.rotation.z = -0.38 * bendEase;
              n.legR.rotation.x = 0.14 * bendEase;
            }
            if (n.head) n.head.rotation.z = 0.36 * bendEase;
            if (n.armL) n.armL.rotation.z = lerp(0.18, 0.78, bendEase);
            if (n.armR) n.armR.rotation.z = lerp(0.18, 0.78, bendEase);
          } else {
            const u = clamp((ct - 0.52) / 0.68, 0, 1);
            const pressEase = u * u * (3 - 2 * u);
            if (n.hip) {
              n.hip.position.y = actor.baseHipY + lerp(-1.08, 0.10, pressEase);
              n.hip.rotation.z = lerp(-0.84, 0.14, pressEase);
            }
            if (n.legL) {
              n.legL.rotation.z = lerp(0.52, 0.06, pressEase);
              n.legL.rotation.x = lerp(-0.14, -0.06, pressEase);
            }
            if (n.legR) {
              n.legR.rotation.z = lerp(-0.38, -0.06, pressEase);
              n.legR.rotation.x = lerp(0.14, 0.06, pressEase);
            }
            if (n.head) n.head.rotation.z = lerp(0.36, 0.14, pressEase);
            if (n.armL) n.armL.rotation.z = lerp(0.78, 2.78, pressEase);
            if (n.armR) n.armR.rotation.z = lerp(0.78, 2.78, pressEase);
          }
        } else if (p.cutsceneEmote === 'overhead_carry_skate') {
          // Stage 2: Vigorous hockey skating strides across the ice while locking opponent high overhead!
          const strideAng = (ct - 1.20) * 14.5;
          const sw = Math.sin(strideAng) * 0.66;
          const bob = Math.abs(Math.sin(strideAng)) * 0.22;
          if (n.hip) {
            n.hip.position.y = actor.baseHipY + bob;
            n.hip.rotation.z = -0.06;
            n.hip.rotation.y = Math.sin(strideAng) * 0.10;
          }
          if (n.legL) {
            n.legL.rotation.z = sw;
            n.legL.rotation.x = -Math.max(0, Math.cos(strideAng)) * 0.22;
          }
          if (n.legR) {
            n.legR.rotation.z = -sw;
            n.legR.rotation.x = Math.max(0, -Math.cos(strideAng)) * 0.22;
          }
          if (n.head) n.head.rotation.z = 0.12;
          if (n.armL) n.armL.rotation.z = 2.78 + Math.sin(strideAng) * 0.05;
          if (n.armR) n.armR.rotation.z = 2.78 - Math.sin(strideAng) * 0.05;
        } else if (p.cutsceneEmote === 'overhead_hurl') {
          // Stage 3: Cock back at the glass (2.95..3.22s), then whip torso & both arms forward to hurl into the seats!
          if (ct < 3.22) {
            const windP = clamp((ct - 2.95) / 0.27, 0, 1);
            if (n.hip) {
              n.hip.position.y = actor.baseHipY - 0.12 * windP;
              n.hip.rotation.z = lerp(-0.06, 0.36, windP);
            }
            if (n.head) n.head.rotation.z = 0.22;
            if (n.armL) n.armL.rotation.z = lerp(2.78, 3.06, windP);
            if (n.armR) n.armR.rotation.z = lerp(2.78, 3.06, windP);
          } else {
            const snapP = clamp((ct - 3.22) / 0.28, 0, 1);
            if (n.hip) {
              n.hip.position.y = actor.baseHipY;
              n.hip.rotation.z = lerp(0.36, -0.42, snapP);
            }
            if (n.legL) n.legL.rotation.z = 0.36 * snapP;
            if (n.legR) n.legR.rotation.z = -0.32 * snapP;
            if (n.head) n.head.rotation.z = 0.16;
            if (n.armL) n.armL.rotation.z = lerp(3.06, 1.28, snapP);
            if (n.armR) n.armR.rotation.z = lerp(3.06, 1.28, snapP);
          }
        } else if (p.cutsceneEmote === 'overhead_heave') {
          if (n.hip) n.hip.rotation.z = 0.14;
          if (n.armL) n.armL.rotation.z = 2.65;
          if (n.armR) n.armR.rotation.z = 2.65;
        } else if (p.cutsceneEmote === 'flail_air') {
          if (n.armL) n.armL.rotation.z = 1.9 + Math.sin(ct * 24) * 0.75;
          if (n.armR) n.armR.rotation.z = 1.9 - Math.sin(ct * 24) * 0.75;
          if (n.legL) n.legL.rotation.z = Math.sin(ct * 22) * 0.75;
          if (n.legR) n.legR.rotation.z = -Math.sin(ct * 22) * 0.75;
        } else if (p.cutsceneEmote === 'gloat_flex') {
          if (n.hip) n.hip.rotation.z = 0.12;
          if (n.armL) n.armL.rotation.z = 2.15 + Math.sin(ct * 10) * 0.22;
          if (n.armR) n.armR.rotation.z = 2.15 - Math.sin(ct * 10) * 0.22;
        } else if (p.cutsceneEmote === 'lumberjack_windup') {
          if (n.hip) n.hip.rotation.z = 0.22;
          if (n.armL) n.armL.rotation.z = 2.45;
          if (n.armR) n.armR.rotation.z = -1.65;
        } else if (p.cutsceneEmote === 'lumberjack_chop') {
          if (n.hip) n.hip.rotation.z = -0.36;
          if (n.armL) n.armL.rotation.z = 0.85;
          if (n.armR) n.armR.rotation.z = 1.28;
        } else if (p.cutsceneEmote === 'haymaker_windup') {
          if (n.hip) n.hip.rotation.y = 0.55;
          if (n.armL) n.armL.rotation.z = 1.15;
          if (n.armR) n.armR.rotation.z = -1.45;
        } else if (p.cutsceneEmote === 'can_opener_yank') {
          if (n.hip) n.hip.rotation.z = -0.35;
          if (n.armR) n.armR.rotation.z = 0.95 + Math.sin(ct * 16) * 0.25;
        } else if (p.cutsceneEmote === 'helmet_drum') {
          if (n.armL) n.armL.rotation.z = 1.45 + Math.sin(ct * 28) * 0.62;
          if (n.armR) n.armR.rotation.z = 1.45 - Math.sin(ct * 28) * 0.62;
        } else if (p.cutsceneEmote === 'sneaky_shrug') {
          if (n.head) n.head.rotation.y = Math.sin(ct * 9) * 0.32;
          if (n.armL) n.armL.rotation.z = 1.35;
          if (n.armR) n.armR.rotation.z = 1.15;
        } else if (p.cutsceneEmote === 'team_outrage') {
          if (n.hip) n.hip.rotation.z = -0.14 + Math.sin(ct * 12 + ph) * 0.08;
          if (n.head) n.head.rotation.y = Math.sin(ct * 11 + ph) * 0.28;
          if (n.armL) n.armL.rotation.z = 1.85 + Math.sin(ct * 13 + ph) * 0.55;
          if (n.armR) n.armR.rotation.z = 1.45 - Math.sin(ct * 11 + ph) * 0.48;
        } else if (p.cutsceneEmote === 'dazed_flat') {
          if (n.head) n.head.rotation.y = Math.sin(ct * 9) * 0.35;
          if (n.armL) n.armL.rotation.z = 0.55;
          if (n.armR) n.armR.rotation.z = 0.45;
        }
      }

      if (isZapped && !state.isLockerRoomShot) {
        if (n.armL) n.armL.rotation.z = 0.88 + Math.sin(performance.now() * 0.05) * 0.14;
        if (n.armR) n.armR.rotation.z = -0.58 - Math.cos(performance.now() * 0.05) * 0.14;
      }

      if (
        !inSinBin &&
        !state.isLockerRoomShot &&
        !(p.brawlLiftY > 0.5) &&
        !hasBrawlPose &&
        (isKnockedDown || isStumbling || Math.abs(actor.knockdownTilt) > 0.015 || Math.abs(actor.knockdownRoll) > 0.015)
      ) {
        actor.root.updateMatrixWorld(true);
        _kdGroundBox.setFromObject(actor.VisualMount);
        if (isFinite(_kdGroundBox.min.y)) {
          const floorY = liftY + (isKnockedDown ? 0.025 : 0.0);
          if (isKnockedDown || _kdGroundBox.min.y < floorY) {
            actor.VisualMount.position.y += floorY - _kdGroundBox.min.y;
          }
        }
      }

      actor.slapRing.visible = isWindingSlap && !state.isLockerRoomShot;
      if (isWindingSlap) {
        actor.slapRing.scale.setScalar(0.85 + slapCharge * 0.35);
        actor.slapRing.material.color.setHex(slapCharge > 0.65 ? 0xef4444 : 0xf97316);
      }
      if (actor.passRing) {
        const showPassCharge = passCharge > 0.06 && !isWindingSlap && !state.isLockerRoomShot;
        actor.passRing.visible = showPassCharge;
        if (showPassCharge) {
          actor.passRing.scale.setScalar(0.80 + passCharge * 0.44);
          actor.passRing.material.color.setHex(
            passCharge >= 0.88 ? 0xfacc15 : (passCharge >= 0.45 ? 0x22c55e : 0x38bdf8)
          );
        }
      }
    }

    // Soft directional stadium ice shadow beneath skates (hidden when sitting off-ice in Penalty Box or Locker Room!)
    if (actor.iceShadow) {
      actor.iceShadow.visible = !inSinBin && !state.isLockerRoomShot && p.y >= 0 && p.y <= 100;
      if (actor.iceShadow.visible) {
        const b = p.build || {};
        const hs = (b.heightFt || 6.0) / 6.0;
        const ws = Math.sqrt(b.widthScale || 1.0);
        if (p.isGoalie) {
          actor.iceShadow.position.set(p.x + 0.45 * hs, 0.022, p.y - 0.85 * hs);
          actor.iceShadow.scale.set(7.4 * ws, (7.6 + actor.saveDrop * 2.4) * ws, 1);
        } else {
          const kdWide = actor.knockdownTilt * 1.4;
          actor.iceShadow.position.set(p.x + 0.52 * hs, 0.022, p.y - 0.95 * hs);
          actor.iceShadow.scale.set((6.8 + kdWide) * ws * (0.85 + 0.15 * hs), (5.5 + kdWide) * ws * (0.85 + 0.15 * hs), 1);
        }
      }
    }

    // Rings & Ice-level Nameplate underneath skates
    actor.selRing.visible = !inSinBin && !state.isLockerRoomShot && p.id === state.selectedId;
    actor.possRing.visible =
      !inSinBin &&
      !state.isLockerRoomShot &&
      hasPuck &&
      !(p.slapWindupTimer > 0) &&
      !((p.passChargeRatio || (p.humanCtrl && p.humanCtrl.passCharge) || 0) > 0.06);
    if (actor.humanRing) {
      const hc = p.humanCtrl;
      const showHc = Boolean(hc) && !inSinBin && !state.isLockerRoomShot;
      actor.humanRing.visible = showHc;
      actor.humanTag.visible = showHc;
      if (showHc) {
        const colStr = hc.color || '#38bdf8';
        actor.humanRing.material.color.set(colStr);
        const pulse = 0.96 + 0.08 * Math.sin(performance.now() * 0.009);
        actor.humanRing.scale.setScalar(pulse);
        const tagKey = `${hc.label || 'P1'}|${colStr}`;
        if (actor.humanTagKey !== tagKey) {
          actor.humanTagKey = tagKey;
          actor.humanTag.material.map = getHumanTagTexture(hc.label || 'P1', colStr);
          actor.humanTag.material.needsUpdate = true;
        }
        const camDist = actor.root.position.distanceTo(this.camera.position);
        const tagScale = clamp(camDist / 66, 0.42, 1.05);
        actor.humanTag.scale.set(10.4 * tagScale, 2.6 * tagScale, 1);
      }
    }

    const isHealedBoosted = (p.healedBoostClock || 0) > 0;
    const isVillagerSub = Boolean(p.isEmergencyVillager && (p.healingClock || 0) > 0);
    const isDazed = (p.dazedTimer || 0) > 0;
    const isShattered = p.shatteredState === 'on_ice';

    if (actor.healedRing) {
      actor.healedRing.visible = isHealedBoosted && !inSinBin && !state.isLockerRoomShot;
      if (actor.healedRing.visible) {
        actor.healedRing.material.color.setHex(p.healedAuraHex || 0x34d399);
        const pulse = 0.94 + 0.14 * Math.sin(performance.now() * 0.008);
        actor.healedRing.scale.setScalar(pulse);
        actor.healedRing.material.opacity = 0.62 + 0.26 * Math.sin(performance.now() * 0.008);
      }
    }

    // 3D Orbiting Golden Dizzy Stars above helmet when dazed by Big Ben's glass crash!
    if (isDazed && !isShattered && !inSinBin && !state.isLockerRoomShot) {
      if (!actor.dazedHalo) {
        const halo = new THREE.Group();
        const starGeo = new THREE.OctahedronGeometry(0.30, 0);
        const starMat = new THREE.MeshStandardMaterial({
          color: 0xfacc15,
          emissive: 0xf59e0b,
          emissiveIntensity: 0.65,
          roughness: 0.25,
          metalness: 0.35
        });
        const ringGeo = new THREE.TorusGeometry(1.18, 0.045, 8, 24);
        ringGeo.rotateX(Math.PI / 2);
        const ringMat = new THREE.MeshBasicMaterial({
          color: 0xfde047,
          transparent: true,
          opacity: 0.45
        });
        halo.add(new THREE.Mesh(ringGeo, ringMat));
        const stars = [];
        for (let si = 0; si < 4; si++) {
          const ang = (si / 4) * Math.PI * 2;
          const sm = new THREE.Mesh(starGeo, starMat);
          sm.position.set(Math.cos(ang) * 1.18, 0, Math.sin(ang) * 1.18);
          sm.scale.set(1.0, 1.35, 0.55);
          halo.add(sm);
          stars.push(sm);
        }
        halo.userData.stars = stars;
        actor.root.add(halo);
        actor.dazedHalo = halo;
      }
      const hScale = (p.build && p.build.heightScale) || 1.0;
      const tSec = performance.now() * 0.001;
      actor.dazedHalo.visible = true;
      actor.dazedHalo.position.set(0, (p.isGoalie ? 5.95 : 6.65) * hScale, 0);
      actor.dazedHalo.rotation.y = tSec * 4.2;
      actor.dazedHalo.rotation.z = Math.sin(tSec * 2.7) * 0.18;
      actor.dazedHalo.rotation.x = Math.cos(tSec * 2.3) * 0.14;
      for (let si = 0; si < actor.dazedHalo.userData.stars.length; si++) {
        const sm = actor.dazedHalo.userData.stars[si];
        sm.rotation.y = -tSec * 6.5;
        sm.position.y = Math.sin(tSec * 5.5 + si * 1.57) * 0.14;
      }
    } else if (actor.dazedHalo) {
      actor.dazedHalo.visible = false;
    }

    const lbl = actor.iceLabel;
    lbl.mesh.visible = !inSinBin && !state.isLockerRoomShot && p.y >= -2 && p.y <= 102;
    if (!lbl.mesh.visible) return;

    const isRattled = (p.rattledTimer || 0) > 0;
    const numPrefix = (!p.isRingDude && p.num !== undefined && p.num !== null) ? `#${p.num} ` : '';
    const dispName = `${numPrefix}${p.name}${p.isCaptain ? ' (C)' : ''}`;
    let tagStr = '';
    let tagMode = 0;
    if (p.isChasedByBigBen) {
      const shoutTxt = p.shout ? ` • ${p.shout}` : '';
      tagStr = `😱 FLEEING BIG BEN!${shoutTxt}`;
      tagMode = 6;
    } else if (p.isRingDude) {
      const maxH = Math.max(1, p.maxHits || 2);
      const remH = Math.max(0, maxH - (p.hitsTaken || 0));
      const hpBadge = (p.hitsTaken || 0) > 0 ? ` [${'♥'.repeat(remH)}${'♡'.repeat(maxH - remH)}]` : '';
      const shoutTxt = p.shout ? ` • ${p.shout}` : '';
      tagStr = `📣 GO ${p.cheerShort || 'TEAM'}!${hpBadge}${shoutTxt}`;
      tagMode = 6;
    } else if (p.knockedOutByBigBen && (p.knockdownTimer || 0) > 0) {
      tagStr = `💫 KNOCKED OUT BY BIG BEN (${Math.ceil(p.knockdownTimer)}s)`;
      tagMode = 1;
    } else if (isZapped) {
      const rem = Math.max(0, Math.ceil(p.penaltyClock || 0));
      const mm = Math.floor(rem / 60);
      const ss = String(rem % 60).padStart(2, '0');
      tagStr = `⚡ ZAPPED! (${mm}:${ss})`;
      tagMode = 1;
    } else if (isHealedBoosted) {
      const rem = Math.max(0, Math.ceil(p.healedBoostClock || 0));
      const mm = Math.floor(rem / 60);
      const ss = String(rem % 60).padStart(2, '0');
      tagStr = `✨ 150% HEALED (${mm}:${ss})`;
      tagMode = 3;
    } else if (isVillagerSub) {
      const rem = Math.max(0, Math.ceil(p.healingClock || 0));
      const mm = Math.floor(rem / 60);
      const ss = String(rem % 60).padStart(2, '0');
      tagStr = `🌾 30 OVR SUB (${mm}:${ss})`;
      tagMode = 4;
    } else if (isDazed && !isShattered) {
      const rem = Math.max(0, Math.ceil(p.dazedTimer || 0));
      const mm = Math.floor(rem / 60);
      const ss = String(rem % 60).padStart(2, '0');
      tagStr = `😵 DAZED (${mm}:${ss})`;
      tagMode = 5;
    } else if (isRattled) {
      const rem = Math.max(0, Math.ceil(p.rattledTimer || 0));
      const mm = Math.floor(rem / 60);
      const ss = String(rem % 60).padStart(2, '0');
      tagStr = `💫 RATTLED (${mm}:${ss})`;
      tagMode = 2;
    } else if (state.showOverlay && (!p.isGoalie || hasPuck || p.saveTimer > 0)) {
      tagStr = p.aiTag;
    }
    const cacheKey = `${dispName}|${tagStr}|${tagMode}`;

    const isLiveGameCam = this.cameraMode === 'game'
      && !state.replayCam
      && !state.cutsceneCamera
      && !state.pregameCamera
      && !(state.phase === 'goal' && state.goalCelebration);
    if (isLiveGameCam) {
      const attackDir = this._getGameCamAttackDir(state);
      lbl.mesh.rotation.z = -attackDir * (Math.PI / 2);
      lbl.mesh.position.set(
        clamp(p.x - attackDir * (p.r + 3.0), 5.0, RINK.W - 5.0),
        0.035,
        clamp(p.y, 11.0, RINK.H - 11.0)
      );
    } else {
      lbl.mesh.rotation.z = 0;
      const labelX = p.isGoalie
        ? (isLeftSide(p.team) ? p.x + 2.5 : p.x - 2.5)
        : clamp(p.x, 12, RINK.W - 12);
      lbl.mesh.position.set(
        labelX,
        0.035,
        clamp(p.y + p.r + 3.1, 5.0, RINK.H - 3.0)
      );
    }

    if (lbl.lastKey !== cacheKey) {
      lbl.lastKey = cacheKey;
      const { ctx, canvas, texture } = lbl;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Pure black player number + name with no background
      ctx.fillStyle = '#000000';
      ctx.font = '800 42px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
      ctx.fillText(dispName, canvas.width / 2, 50, canvas.width - 24);

      // Optional AI state tag, electric zapped timer, healed boost, villager sub, dazed, rattled, or RingDude cheer status underneath name on ice
      if (tagStr) {
        ctx.fillStyle =
          tagMode === 1 ? '#0369a1' :
          tagMode === 3 ? '#047857' :
          tagMode === 4 ? '#7c2d12' :
          tagMode === 5 ? '#9333ea' :
          tagMode === 6 ? '#be123c' :
          tagMode === 2 ? '#b45309' :
          'rgba(0, 0, 0, 0.68)';
        ctx.font = tagMode === 6
          ? '800 24px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'
          : '800 29px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
        ctx.fillText(tagStr, canvas.width / 2, 102, canvas.width - 24);
      }
      texture.needsUpdate = true;
    }
  }

  _updatePuckAndBeacons(state, dt) {
    if (state.isExteriorSkyShot || state.isLockerRoomShot) {
      this.puckAnchor.visible = false;
      this.puckShadowDisc.visible = false;
      this.trailRibbonMesh.visible = false;
      this.faceoffRing.visible = false;
      if (this.extraWarmupPuck) this.extraWarmupPuck.visible = false;
      return;
    }
    this.puckAnchor.visible = true;
    this.puckShadowDisc.visible = true;

    const puck = state.puck;
    // Scale 4.0 ft physics crossbar height -> 5.4 Three.js 3D crossbar height (1.32x) so top-corner snipes visually roof right under the bar!
    const PUCK_Z_TO_3D = 1.32;

    if (puck.isShot && !this.prevPuckShot) {
      const targetGoalX = isLeftSide(puck.shotTeam) ? RINK.GOAL_RIGHT_X : RINK.GOAL_LEFT_X;
      this.shotOriginDist = Math.max(14, Math.hypot(targetGoalX - puck.x, 50 - puck.y));
    }
    this.prevPuckShot = Boolean(puck.isShot);

    let puckRenderX = puck.x;
    let puckRenderZ = puck.y;
    let puckHeldInGear = false;

    if (puck.owner) {
      const owner = puck.owner;
      const heldKind = owner.isGoalie
        ? ((owner.saveTimer > 0 && owner.saveType) ? owner.saveType : (owner.heldSaveType || null))
        : null;
      const gActor = owner.isGoalie ? this.playerActors.get(owner.id) : null;
      if (gActor && gActor.root.visible && !state.isLockerRoomShot && (heldKind === 'glove' || heldKind === 'windmill') && gActor.nodes && gActor.nodes.glovePocket) {
        gActor.root.updateMatrixWorld(true);
        _TMP_V1.set(0, 0, 0);
        gActor.nodes.glovePocket.localToWorld(_TMP_V1);
        puckRenderX = _TMP_V1.x;
        this.puckElevation = clamp(_TMP_V1.y, 0.25, 7.6);
        puckRenderZ = _TMP_V1.z;
        this.puckAnchor.rotation.set(0, -(owner.facing || 0), 0.72);
        puckHeldInGear = true;
      } else if (gActor && gActor.root.visible && !state.isLockerRoomShot && heldKind === 'chest' && gActor.nodes && gActor.nodes.hip) {
        gActor.root.updateMatrixWorld(true);
        _TMP_V1.set(1.26, 1.28, 0);
        gActor.nodes.hip.localToWorld(_TMP_V1);
        puckRenderX = _TMP_V1.x;
        this.puckElevation = clamp(_TMP_V1.y, 0.35, 7.2);
        puckRenderZ = _TMP_V1.z;
        this.puckAnchor.rotation.set(0, -(owner.facing || 0), Math.PI * 0.46);
        puckHeldInGear = true;
      } else if (owner.isGoalie && typeof puck.z === 'number' && puck.z > 0.25) {
        this.puckElevation = clamp(puck.z * PUCK_Z_TO_3D, 0, 7.6);
      } else {
        this.puckElevation = 0;
      }
    } else if (typeof puck.z === 'number' && (state.shotModel !== 'classic' || state.isPreGame || state.phase === 'goal' || puck.z > 0.01)) {
      this.puckElevation = clamp(puck.z * PUCK_Z_TO_3D, 0, 7.6);
    } else {
      let targetY = 0;
      if (puck.isShot) {
        const targetGoalX = isLeftSide(puck.shotTeam) ? RINK.GOAL_RIGHT_X : RINK.GOAL_LEFT_X;
        const remDist = Math.hypot(targetGoalX - puck.x, 50 - puck.y);
        const progress = clamp(1 - remDist / this.shotOriginDist, 0, 1);
        const peakH = puck.isSlapshot ? 4.3 : 3.5;
        targetY = Math.sin(Math.min(1, progress * 1.15) * Math.PI * 0.82) * peakH;
      }
      this.puckElevation = lerp(this.puckElevation, targetY, clamp(dt * 16, 0, 1));
    }

    if (!puckHeldInGear) {
      this.puckAnchor.rotation.x = 0;
      this.puckAnchor.rotation.z = 0;
    }
    this.puckAnchor.scale.setScalar(puckHeldInGear ? 0.54 : 1.0);
    this.puckAnchor.position.set(puckRenderX, this.puckElevation, puckRenderZ);
    const puckSpeed = Math.hypot(puck.vx, puck.vy);
    if (!puck.owner && puckSpeed > 5) {
      this.puckAnchor.rotation.y += dt * puckSpeed * 0.25;
    }

    this.puckShadowDisc.position.set(puckRenderX, 0.03, puckRenderZ);
    const shadowScale = clamp(1 - this.puckElevation * 0.09, 0.50, 1.0);
    this.puckShadowDisc.scale.setScalar(shadowScale);

    // Update 3D tapered grey comet ribbon trail so the solid black puck is easy to see at any speed!
    const rawTrail = puck.trail || [];
    const pts = [];
    for (let i = 0; i < rawTrail.length; i++) {
      const rt = rawTrail[i];
      pts.push({
        x: rt.x,
        y: rt.y,
        z3d: typeof rt.z === 'number' ? clamp(rt.z * PUCK_Z_TO_3D, 0, 7.6) : undefined
      });
    }
    pts.push({ x: puckRenderX, y: puckRenderZ, z3d: this.puckElevation });

    if (pts.length >= 2 && puckSpeed > 7) {
      const posAttr = this.trailRibbonGeo.attributes.position;
      const colAttr = this.trailRibbonGeo.attributes.color;
      const count = Math.min(pts.length, 19);
      const startIdx = pts.length - count;

      const cr = 0.45, cg = 0.48, cb = 0.53;
      let maxAlpha = puck.owner ? 0.30 : 0.52;
      let halfWidth = RINK.PUCK_R * 1.05;
      if (puck.isSlapshot) {
        maxAlpha = 0.72;
        halfWidth = RINK.PUCK_R * 1.65;
      } else if (puck.isShot) {
        maxAlpha = 0.62;
        halfWidth = RINK.PUCK_R * 1.35;
      }

      for (let i = 0; i < count; i++) {
        const cur = pts[startIdx + i];
        const prev = pts[startIdx + Math.max(0, i - 1)];
        const next = pts[startIdx + Math.min(count - 1, i + 1)];
        const frac = i / Math.max(1, count - 1);
        const yH = typeof cur.z3d === 'number'
          ? 0.14 + cur.z3d
          : 0.14 + this.puckElevation * Math.pow(frac, 1.35);

        let tx = next.x - prev.x;
        let tz = next.y - prev.y;
        const tLen = Math.hypot(tx, tz) || 1;
        tx /= tLen;
        tz /= tLen;

        const px = -tz;
        const pz = tx;
        const w = halfWidth * (0.12 + 0.88 * frac);

        const vIdx = i * 2;
        posAttr.setXYZ(vIdx, cur.x + px * w, yH, cur.y + pz * w);
        posAttr.setXYZ(vIdx + 1, cur.x - px * w, yH, cur.y - pz * w);

        const alpha = Math.pow(frac, 1.55) * maxAlpha;
        colAttr.setXYZW(vIdx, cr, cg, cb, alpha);
        colAttr.setXYZW(vIdx + 1, cr, cg, cb, alpha);
      }
      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;
      this.trailRibbonGeo.setDrawRange(0, (count - 1) * 6);
      this.trailRibbonMesh.visible = true;
    } else {
      this.trailRibbonMesh.visible = false;
    }

    if (this.extraWarmupPuck) {
      if (state.extraWarmupPuck) {
        this.extraWarmupPuck.visible = true;
        this.extraWarmupPuck.position.set(
          state.extraWarmupPuck.x,
          0.15 + (state.extraWarmupPuck.z || 0) * PUCK_Z_TO_3D,
          state.extraWarmupPuck.y
        );
      } else {
        this.extraWarmupPuck.visible = false;
      }
    }

    // Faceoff spot ring & Goal Lamp Beacons
    this.faceoffRing.visible = state.phase === 'faceoff' || state.phase === 'whistle';
    if (this.faceoffRing.visible && state.nextFaceoffDot) {
      this.faceoffRing.position.set(state.nextFaceoffDot.x, 0.05, state.nextFaceoffDot.y);
    }

    const pulse = 0.55 + 0.45 * Math.sin(performance.now() * 0.022);
    const leftGoalLit = state.phase === 'goal' && state.statusTeam && !isLeftSide(state.statusTeam);
    const rightGoalLit = state.phase === 'goal' && state.statusTeam && isLeftSide(state.statusTeam);

    this.goalBeacons.left.bulbMat.emissiveIntensity = leftGoalLit ? 2.6 * pulse : 0.08;
    this.goalBeacons.left.glowDisc.visible = Boolean(leftGoalLit);
    if (leftGoalLit) this.goalBeacons.left.glowMat.opacity = 0.36 * pulse;

    this.goalBeacons.right.bulbMat.emissiveIntensity = rightGoalLit ? 2.6 * pulse : 0.08;
    this.goalBeacons.right.glowDisc.visible = Boolean(rightGoalLit);
    if (rightGoalLit) this.goalBeacons.right.glowMat.opacity = 0.36 * pulse;
  }

  _updateAIOverlay3D(state) {
    this.overlayGroup.visible = Boolean(state.showOverlay);
    if (!state.showOverlay) {
      for (const item of this.passLines) item.decal.mesh.visible = false;
      return;
    }

    const owner = state.puck.owner;

    // 1. Off-puck skater target lines
    for (let i = 0; i < this.moveLines.length; i++) {
      const line = this.moveLines[i];
      const p = state.players[i];
      const isPen = p && p.penaltyState && p.penaltyClock > 0;
      if (!p || p.isGoalie || isPen || p === owner || Math.hypot(p.targetX - p.x, p.targetY - p.y) < 4) {
        line.visible = false;
        continue;
      }
      line.visible = true;
      const pal = getPlayerJerseyPalette(p, state) || TEAM_COLORS[p.teamId || p.team] || TEAM_COLORS.blue;
      line.material.color.setHex((p.teamId === 'white') ? 0x475569 : pal.skater);
      const pos = line.geometry.attributes.position;
      pos.setXYZ(0, p.x, 0.12, p.y);
      pos.setXYZ(1, p.targetX, 0.12, p.targetY);
      pos.needsUpdate = true;
      line.computeLineDistances();
    }

    // 2. Puck-carrier pass & shot utility lanes
    const passOpts = (owner && !owner.isGoalie && owner.debugScores && owner.debugScores.passOptions) || [];
    for (let i = 0; i < this.passLines.length; i++) {
      const slot = this.passLines[i];
      const opt = passOpts[i];
      if (!opt || !owner) {
        slot.line.visible = false;
        slot.decal.mesh.visible = false;
        continue;
      }
      const tm = opt.target;
      slot.line.visible = true;
      slot.mat.color.setHex(opt.blocked ? 0xef4444 : (opt.score >= 52 ? 0x10b981 : 0x64748b));
      slot.mat.opacity = opt.score >= 52 && !opt.blocked ? 0.9 : 0.48;
      const pos = slot.line.geometry.attributes.position;
      pos.setXYZ(0, owner.x, 0.10, owner.y);
      pos.setXYZ(1, tm.x, 0.10, tm.y);
      pos.needsUpdate = true;
      slot.line.computeLineDistances();

      const lblText = `P:${opt.score}`;
      const decal = slot.decal;
      decal.mesh.visible = true;
      decal.mesh.position.set((owner.x + tm.x) * 0.5, 0.055, (owner.y + tm.y) * 0.5 + 1.8);
      if (decal.lastKey !== lblText) {
        decal.lastKey = lblText;
        decal.ctx.clearRect(0, 0, decal.canvas.width, decal.canvas.height);
        decal.ctx.fillStyle = '#000000';
        decal.ctx.font = '800 46px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
        decal.ctx.textAlign = 'center';
        decal.ctx.textBaseline = 'middle';
        decal.ctx.fillText(lblText, decal.canvas.width / 2, decal.canvas.height / 2);
        decal.texture.needsUpdate = true;
      }
    }

    if (owner && !owner.isGoalie && owner.debugScores && owner.debugScores.shoot > 20) {
      const gx = getOpponentGoalX(owner.team);
      this.shotLine.visible = true;
      this.shotMat.color.setHex(owner.debugScores.shoot >= 52 ? 0xef4444 : 0xf59e0b);
      const pos = this.shotLine.geometry.attributes.position;
      pos.setXYZ(0, owner.x, 0.12, owner.y);
      pos.setXYZ(1, gx, 0.8, 50);
      pos.needsUpdate = true;
      this.shotLine.computeLineDistances();
    } else {
      this.shotLine.visible = false;
    }
  }

  _updateCamera(state, dt) {
    const puck = state.puck;

    // 2-Angle Instant Replay Cameras (Angle 1: High-Slot Attack Cam, Angle 2: Goal-Line Crease Cam)
    if (state.replayCam) {
      const rc = state.replayCam;
      const isNewCut = this._lastReplayCutKey !== rc.cutKey;
      this._lastReplayCutKey = rc.cutKey;
      if (isNewCut) {
        this.prevPuckShot = false;
        this.puckElevation = 0;
      }

      const goalX = rc.goalX;
      const inwardDir = rc.goalSide === 'left' ? 1 : -1;
      let desiredPos;
      let desiredLook;

      if (rc.kind === 'clean_shatter_hit') {
        const hx = clamp(rc.impactX ?? puck.x ?? 100, 18, 182);
        const hz = clamp(rc.impactY ?? puck.y ?? 50, 8, 92);
        const bb = state.bigBen;
        if (bb) {
          const inZ = bb.boardY === 0 ? 1 : -1;
          if (rc.angleIndex === 0) {
            const sideX = hx < 100 ? hx + 26 : hx - 26;
            desiredPos = new THREE.Vector3(clamp(sideX, 18, 182), 21.0, clamp(bb.boardY + inZ * 42, 18, 82));
            desiredLook = new THREE.Vector3(hx, 5.2, bb.boardY + inZ * 4.0);
          } else {
            const sideX = hx < 100 ? hx - 20 : hx + 20;
            desiredPos = new THREE.Vector3(clamp(sideX, 14, 186), 8.6, clamp(bb.boardY + inZ * 26, 16, 84));
            desiredLook = new THREE.Vector3(hx, 3.8, bb.boardY + inZ * 6.0);
          }
        } else if (rc.angleIndex === 0) {
          // Angle 1: Medium-wide broadcast Crunch Cam tracking collision & flying debris field
          const sideX = hx < 100 ? hx + 22 : hx - 22;
          desiredPos = new THREE.Vector3(clamp(sideX, 18, 182), 20.5, clamp(hz + 34, 38, 112));
          desiredLook = new THREE.Vector3(hx, 2.5, hz);
        } else {
          // Angle 2: Low ice-level Impact Cam right on the exploding components!
          const sideX = hx < 100 ? hx - 16 : hx + 16;
          const sideZ = hz > 54 ? hz - 22 : hz + 22;
          desiredPos = new THREE.Vector3(clamp(sideX, 12, 188), 9.4, clamp(sideZ, 12, 92));
          desiredLook = new THREE.Vector3(hx, 2.2, hz);
        }
      } else if (rc.angleIndex === 0) {
        const puckDist = Math.abs(puck.x - goalX);
        const backDist = clamp(Math.max(74, puckDist + 24), 74, 108);
        const camX = clamp(goalX + inwardDir * backDist, 18, 182);
        const camZ = clamp(50 + ((rc.originY ?? puck.y ?? 50) - 50) * 0.62, 20, 80);
        desiredPos = new THREE.Vector3(camX, 24.0, camZ);
        desiredLook = new THREE.Vector3(
          lerp(puck.x, goalX, 0.58),
          2.6,
          lerp(puck.y, 50, 0.58)
        );
      } else {
        const camX = clamp(goalX + inwardDir * 24, 24, 176);
        const camZ = (rc.originY || 50) < 50 ? 77 : 23;
        desiredPos = new THREE.Vector3(camX, 12.6, camZ);
        desiredLook = new THREE.Vector3(
          lerp(goalX, puck.x, 0.30),
          2.25,
          lerp(50, puck.y, 0.35)
        );
      }

      if (isNewCut) {
        this.camera.position.copy(desiredPos);
        this.camTarget.copy(desiredLook);
      } else {
        this.camera.position.lerp(desiredPos, clamp(dt * 3.8, 0, 1));
        this.camTarget.lerp(desiredLook, clamp(dt * 6.0, 0, 1));
      }
      this.camera.lookAt(this.camTarget);
      this.controls.target.copy(this.camTarget);
      return;
    }

    // Broadcast Reaction Cutscene Camera (Penalty Anger, Post-Whistle Argument, Frustration!)
    if (state.cutsceneCamera) {
      const cc = state.cutsceneCamera;
      const isNewCut = this._lastCutsceneKey !== cc.cutKey;
      this._lastCutsceneKey = cc.cutKey;
      const desiredPos = new THREE.Vector3(cc.pos.x, cc.pos.y, cc.pos.z);
      const desiredLook = new THREE.Vector3(cc.look.x, cc.look.y, cc.look.z);
      if (isNewCut) {
        this.camera.position.copy(desiredPos);
        this.camTarget.copy(desiredLook);
      } else {
        const sp = cc.lerpSpeed || 6.0;
        this.camera.position.lerp(desiredPos, clamp(dt * sp, 0, 1));
        this.camTarget.lerp(desiredLook, clamp(dt * (sp * 1.25), 0, 1));
      }
      this.camera.lookAt(this.camTarget);
      this.controls.target.copy(this.camTarget);
      return;
    }

    // Pre-Game Show Broadcast Cameras (Wide Warmups, Behind-the-Benches Pan, Spotlights, Shooting Gallery)
    if (state.pregameCam) {
      const pc = state.pregameCam;
      const isNewCut = this._lastPregameCutKey !== pc.cutKey;
      this._lastPregameCutKey = pc.cutKey;
      if (isNewCut) {
        this.prevPuckShot = false;
        this.puckElevation = 0;
      }
      const desiredPos = new THREE.Vector3(pc.pos.x, pc.pos.y, pc.pos.z);
      const desiredLook = new THREE.Vector3(pc.look.x, pc.look.y, pc.look.z);
      if (isNewCut) {
        this.camera.position.copy(desiredPos);
        this.camTarget.copy(desiredLook);
      } else {
        const sp = pc.lerpSpeed || 4.2;
        this.camera.position.lerp(desiredPos, clamp(dt * sp, 0, 1));
        this.camTarget.lerp(desiredLook, clamp(dt * (sp * 1.25), 0, 1));
      }
      this.camera.lookAt(this.camTarget);
      this.controls.target.copy(this.camTarget);
      return;
    }

    const justExitedCut = Boolean(this._lastReplayCutKey || this._lastPregameCutKey || this._lastCutsceneKey);
    this._lastReplayCutKey = null;
    this._lastPregameCutKey = null;
    this._lastCutsceneKey = null;

    if (this.cameraMode === 'orbit') {
      if (justExitedCut) {
        this.camera.position.set(100, 76, 152);
        this.camTarget.set(100, 1.4, 48);
        this.controls.target.copy(this.camTarget);
      }
      this.controls.update();
      return;
    }

    // Live Goal Celebration, Teammate Huddle & Beaten Goalie Reaction Zoom!
    if (state.phase === 'goal' && state.goalCelebration) {
      const gc = state.goalCelebration;
      const cx = clamp(gc.spotX ?? gc.celebX ?? puck.x ?? 100, 32, 168);
      const cz = clamp(gc.spotY ?? gc.celebY ?? puck.y ?? 50, 24, 76);
      const sideBias = gc.scoringSide === 'left' ? -10 : 10;
      const desiredPos = new THREE.Vector3(
        clamp(cx + sideBias, 28, 172),
        22.5,
        clamp(cz + 42, 72, 114)
      );
      const desiredLook = new THREE.Vector3(cx, 3.2, cz);
      this.camera.position.lerp(desiredPos, clamp(dt * 3.4, 0, 1));
      this.camTarget.lerp(desiredLook, clamp(dt * 5.2, 0, 1));
      this.camera.lookAt(this.camTarget);
      this.controls.target.copy(this.camTarget);
      return;
    }

    if (this.cameraMode === 'broadcast') {
      // Smooth NHL TV broadcast camera tracking horizontal flow
      const focusX = clamp(100 + (puck.x - 100) * 0.38, 66, 134);
      const focusZ = clamp(50 + (puck.y - 50) * 0.16, 42, 58);
      const desiredPos = new THREE.Vector3(focusX, 76, 152);
      const desiredLook = new THREE.Vector3(focusX, 1.4, focusZ - 2);

      if (justExitedCut) {
        this.camera.position.copy(desiredPos);
        this.camTarget.copy(desiredLook);
      } else {
        this.camera.position.lerp(desiredPos, clamp(dt * 3.6, 0, 1));
        this.camTarget.lerp(desiredLook, clamp(dt * 4.5, 0, 1));
      }
      this.camera.lookAt(this.camTarget);
      this.controls.target.copy(this.camTarget);
    } else if (this.cameraMode === 'action') {
      // Dynamic ice-side / corner broadcast rush camera (Standard vs Close zoom)
      const isCloseZoom = this.getActionCamZoom() === 'close';
      let desiredPos;
      let desiredLook;
      if (isCloseZoom) {
        const sideOff = 32;
        const sideX = puck.x < 100 ? clamp(puck.x + sideOff, 38, 155) : clamp(puck.x - sideOff, 45, 162);
        desiredPos = new THREE.Vector3(sideX, 20.5, clamp(puck.y + 40, 68, 108));
        desiredLook = new THREE.Vector3(clamp(puck.x, 14, 186), 2.5, clamp(puck.y, 12, 88));
      } else {
        const sideX = puck.x < 100 ? clamp(puck.x + 52, 65, 145) : clamp(puck.x - 52, 55, 135);
        desiredPos = new THREE.Vector3(sideX, 34, 114);
        desiredLook = new THREE.Vector3(clamp(puck.x, 22, 178), 2.2, clamp(puck.y, 18, 82));
      }

      if (justExitedCut) {
        this.camera.position.copy(desiredPos);
        this.camTarget.copy(desiredLook);
      } else {
        this.camera.position.lerp(desiredPos, clamp(dt * (isCloseZoom ? 3.1 : 2.4), 0, 1));
        this.camTarget.lerp(desiredLook, clamp(dt * (isCloseZoom ? 5.0 : 4.2), 0, 1));
      }
      this.camera.lookAt(this.camTarget);
      this.controls.target.copy(this.camTarget);
    } else if (this.cameraMode === 'game') {
      // Playable-game camera: follows the controlled skater while facing our attacking net,
      // dynamically zooming out to keep BOTH the controlled skater and the puck in view,
      // framing the offensive blue line + full offensive zone on attack, and framing our own
      // goalie + defensive zone + distant skater whenever the puck goes back toward our end.
      const attackDir = this._getGameCamAttackDir(state); // +1 -> Right Net (x=187), -1 -> Left Net (x=13)
      const fp = state.gameCamFocus || (puck.owner && !puck.owner.isGoalie ? puck.owner : null) || puck;
      const px = clamp(fp.x ?? puck.x ?? 100, 2, 198);
      const pz = clamp(fp.y ?? puck.y ?? 50, 3, 97);
      const kx = clamp(puck.x ?? px, 2, 198);
      const kz = clamp(puck.y ?? pz, 3, 97);

      // Normalized forward progress (0 = own end boards, 75 = def blue line, 125 = off blue line, 187 = attacking net)
      const playerProg = attackDir > 0 ? px : (RINK.W - px);
      const puckProg = attackDir > 0 ? kx : (RINK.W - kx);
      const minProg = Math.min(playerProg, puckProg);
      const maxProg = Math.max(playerProg, puckProg);
      const spread = maxProg - minProg;

      const offZone = clamp((maxProg - 110) / 30, 0, 1); // 0 -> 1 entering offensive zone
      const defZone = clamp((88 - minProg) / 62, 0, 1);  // 0 -> 1 whenever skater OR puck is in own zone
      const spreadT = clamp((spread - 18) / 88, 0, 1);   // 0 -> 1 when skater & puck separate across zones

      // Rear-most progress that MUST remain visible above the bottom edge of the screen:
      // - Always at least 16 ft behind whichever of {player, puck} is further back
      // - In the offensive zone, cap at <= 114 so the offensive blue line (125) & point are always visible!
      // - When puck or skater enters our defensive zone, pull smoothly back to 8 so our goalie (16.8) is visible!
      let rearMustSee = minProg - 16;
      if (offZone > 0) {
        rearMustSee = Math.min(rearMustSee, lerp(rearMustSee, 114, offZone));
      }
      if (defZone > 0) {
        rearMustSee = Math.min(rearMustSee, lerp(minProg - 16, 8, defZone));
      }

      // Elevation: stays safely below indoor roof trusses (y = 58.7) while opening full zone / cross-zone sightlines
      const baseY = lerp(35.0, 39.5, offZone);
      const camY = clamp(Math.max(baseY + defZone * 11.0, lerp(baseY, 53.5, spreadT)), 34.0, 53.8);

      // Pull camera back behind rearMustSee while staying cleanly inside arena end pillars (-33.8 / 233.8)
      const camProg = clamp(rearMustSee - camY * 0.96, -31.2, 231.2);
      const camX = attackDir > 0 ? camProg : (RINK.W - camProg);

      // Desired look-ahead progress blending controlled skater, puck, and active zone
      const focusProg = lerp(playerProg, (playerProg + puckProg) * 0.5, clamp(0.28 + spreadT * 0.50, 0.28, 0.78));
      const softFocus = focusProg <= 166 ? focusProg : 166 + (focusProg - 166) * 0.34;
      let lookProg = clamp(softFocus + lerp(28, 14, Math.max(defZone, spreadT)), 22, 188);
      if (offZone > 0 && spreadT < 0.45) {
        const netLock = clamp((maxProg - 112) / 68, 0, 0.62) * (1 - spreadT * 1.6);
        lookProg = lerp(lookProg, 160, clamp(netLock, 0, 0.62));
      }

      // Analytical dual-frustum guarantee:
      // 1) `lookProg <= maxLookProg` keeps `keepBottomProg` (own goalie / def puck / off blue line / trailing skater) above bottom edge
      // 2) `lookProg >= minLookProg` keeps `keepTopProg` (distant controlled skater / puck / attacking net) below top edge
      const halfVFov = ((this.camera.fov || 42) * Math.PI) / 360;
      const frustumMargin = halfVFov * 0.83;
      const keepBottomProg = Math.max(11, rearMustSee);
      const dRear = Math.max(12, keepBottomProg - camProg);
      const bottomRayAngle = Math.atan2(Math.max(2, camY - 0.6), dRear);
      const minPitchDown = clamp(bottomRayAngle - frustumMargin, 0.16, 0.85);
      const maxLookProg = camProg + (camY - 2.2) / Math.tan(minPitchDown);

      const keepTopProg = Math.min(194, Math.max(maxProg + 10, offZone > 0.25 ? 189 : maxProg + 10));
      const dFar = Math.max(24, keepTopProg - camProg);
      const topRayAngle = Math.atan2(Math.max(2, camY - 3.5), dFar);
      const maxPitchDown = clamp(topRayAngle + frustumMargin, 0.20, 0.95);
      const minLookProg = camProg + (camY - 2.2) / Math.tan(maxPitchDown);

      if (minLookProg <= maxLookProg) {
        lookProg = clamp(lookProg, minLookProg, maxLookProg);
      } else {
        lookProg = (minLookProg + maxLookProg) * 0.5;
      }
      lookProg = clamp(lookProg, 20, 188);
      const lookX = attackDir > 0 ? lookProg : (RINK.W - lookProg);

      // Lateral framing: follow controlled skater + puck, centering toward z=50 as zoom widens so both boards stay framed
      const wideBlend = clamp(Math.max(defZone * 0.6, offZone * 0.42, spreadT * 0.85, Math.abs(pz - kz) / 72), 0, 0.88);
      const pairZ = lerp(pz, (pz + kz) * 0.5, clamp(0.25 + spreadT * 0.55 + Math.abs(pz - kz) / 90, 0.25, 0.75));
      const camZ = clamp(50 + (pairZ - 50) * lerp(0.62, 0.22, wideBlend), 18, 82);
      const lookZ = clamp(50 + (pairZ - 50) * lerp(0.40, 0.12, wideBlend), 22, 78);

      const desiredPos = new THREE.Vector3(camX, camY, camZ);
      const desiredLook = new THREE.Vector3(lookX, 2.2, lookZ);
      const snapNow = justExitedCut || this._camModeSnap || this._lastGameCamDir !== attackDir;
      this._camModeSnap = false;
      this._lastGameCamDir = attackDir;
      if (snapNow) {
        this.camera.position.copy(desiredPos);
        this.camTarget.copy(desiredLook);
      } else {
        this.camera.position.lerp(desiredPos, clamp(dt * 4.5, 0, 1));
        this.camTarget.lerp(desiredLook, clamp(dt * 5.8, 0, 1));
      }
      this.camera.lookAt(this.camTarget);
      this.controls.target.copy(this.camTarget);
    }
  }

  _ensureStretcherCrewRig() {
    if (this.stretcherCrewRig) return this.stretcherCrewRig;

    const root = new THREE.Group();
    root.visible = false;
    this.scene.add(root);

    const woodMat = new THREE.MeshStandardMaterial({ color: 0x7c4a21, roughness: 0.68, metalness: 0.05 });
    const canvasMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.75, metalness: 0.02 });
    const crossMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.45, metalness: 0.08 });
    const robeMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.58, metalness: 0.06 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.42, metalness: 0.20 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf3d4be, roughness: 0.52, metalness: 0.02 });
    const bootMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.70, metalness: 0.05 });

    // 1. 3D Wooden & White-Linen Stretcher Bed (centered at local origin, +X forward direction of travel!)
    const bedGroup = new THREE.Group();
    bedGroup.position.y = 2.45;
    root.add(bedGroup);

    const poleGeo = new THREE.CylinderGeometry(0.11, 0.11, 8.8, 10);
    poleGeo.rotateZ(Math.PI / 2);
    for (const sz of [-1.32, 1.32]) {
      const pole = new THREE.Mesh(poleGeo, woodMat);
      pole.position.set(0, 0, sz);
      bedGroup.add(pole);
    }
    const crossBarGeo = new THREE.BoxGeometry(0.22, 0.18, 2.75);
    for (const sx of [-3.1, 3.1]) {
      const cb = new THREE.Mesh(crossBarGeo, woodMat);
      cb.position.set(sx, -0.02, 0);
      bedGroup.add(cb);
    }
    const bedMesh = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.14, 2.48), canvasMat);
    bedMesh.position.set(0, 0.06, 0);
    bedGroup.add(bedMesh);

    const pillowMesh = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.30, 1.85), canvasMat);
    pillowMesh.position.set(2.25, 0.24, 0);
    bedGroup.add(pillowMesh);

    // House of Healing emerald emblem cross on stretcher blanket
    const crossA = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.04, 0.38), crossMat);
    crossA.position.set(-0.3, 0.15, 0);
    const crossB = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.04, 1.35), crossMat);
    crossB.position.set(-0.3, 0.15, 0);
    bedGroup.add(crossA, crossB);

    // 2. Front & Rear Robed Healers carrying the stretcher handles!
    const buildHealer = (xOffset) => {
      const hg = new THREE.Group();
      hg.position.set(xOffset, 0, 0);

      const shadow = new THREE.Mesh(_SHARED_UNIT_PLANE_XZ, this.playerShadowMat);
      shadow.position.set(0.25, 0.021, -0.35);
      shadow.scale.set(4.8, 4.2, 1);
      hg.add(shadow);

      const legL = new THREE.Group();
      legL.position.set(0, 2.2, -0.45);
      const legMeshL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.15, 0.55), bootMat);
      legMeshL.position.y = -1.05;
      legL.add(legMeshL);
      hg.add(legL);

      const legR = new THREE.Group();
      legR.position.set(0, 2.2, 0.45);
      const legMeshR = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.15, 0.55), bootMat);
      legMeshR.position.y = -1.05;
      legR.add(legMeshR);
      hg.add(legR);

      const robe = new THREE.Mesh(new THREE.ConeGeometry(1.22, 3.35, 12), robeMat);
      robe.position.y = 2.65;
      hg.add(robe);

      const sash = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.36, 1.48), trimMat);
      sash.position.y = 3.25;
      hg.add(sash);

      const shoulders = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.85, 2.15), robeMat);
      shoulders.position.y = 4.05;
      hg.add(shoulders);

      // Arms reaching down/out to grip stretcher poles at z = ±1.32, y = 2.45
      const reachDir = xOffset > 0 ? -1 : 1;
      for (const sz of [-1, 1]) {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.42, 0.42), robeMat);
        arm.position.set(reachDir * 0.48, 3.18, sz * 1.24);
        arm.rotation.z = reachDir * -0.68;
        hg.add(arm);
        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), skinMat);
        hand.position.set(reachDir * 0.92, 2.52, sz * 1.30);
        hg.add(hand);
      }

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.68, 12, 10), skinMat);
      head.position.y = 5.08;
      hg.add(head);

      const hood = new THREE.Mesh(new THREE.ConeGeometry(0.76, 1.08, 10), trimMat);
      hood.position.set(-0.08, 5.58, 0);
      hood.rotation.z = 0.16;
      hg.add(hood);

      root.add(hg);
      return { group: hg, legL, legR };
    };

    const healerFront = buildHealer(4.85);
    const healerBack = buildHealer(-4.85);

    this.stretcherCrewRig = {
      root,
      bedGroup,
      robeMat,
      trimMat,
      crossMat,
      healerFront,
      healerBack
    };
    return this.stretcherCrewRig;
  }

  _updateStretcherCrew(state) {
    const sc = state.stretcherCutscene;
    if (!sc || !sc.active || state.isExteriorSkyShot || state.isLockerRoomShot) {
      if (this.stretcherCrewRig) this.stretcherCrewRig.root.visible = false;
      return;
    }
    const rig = this._ensureStretcherCrewRig();
    rig.root.visible = true;
    rig.robeMat.color.setHex(sc.healerRobeHex || 0x3b82f6);
    rig.trimMat.color.setHex(sc.healerTrimHex || 0xe2e8f0);
    rig.crossMat.color.setHex(sc.auraHex || 0x10b981);

    rig.root.position.set(sc.x, 0, sc.y);
    rig.root.rotation.y = -(sc.facing || 0);
    rig.bedGroup.position.y = sc.bedHeight ?? 2.45;

    const stride = Math.sin(sc.walkPhase || 0) * (sc.isWalking ? 0.52 : 0.06);
    rig.healerFront.legL.rotation.z = stride;
    rig.healerFront.legR.rotation.z = -stride;
    rig.healerBack.legL.rotation.z = -stride;
    rig.healerBack.legR.rotation.z = stride;
  }

  _syncArenaGlassBreak(bb) {
    if (!this.indoorRinkGroup) return;
    if (!this._rinkGlassMesh) {
      this._rinkGlassMesh = this.indoorRinkGroup.getObjectByName('ArenaPlexiglassBand') || null;
    }
    const gm = this._rinkGlassMesh;
    if (!gm || !gm.geometry || !gm.userData || !gm.userData.origIndices) return;

    const wantKey = (bb && bb.glassBroken) ? `${Math.round(bb.x)}_${bb.boardY}` : '';
    if ((this._glassHoleKey || '') === wantKey) return;
    this._glassHoleKey = wantKey;

    const orig = gm.userData.origIndices;
    if (!wantKey) {
      gm.geometry.setIndex(orig);
      gm.geometry.index.needsUpdate = true;
      return;
    }

    const pos = gm.geometry.attributes.position;
    const bx = bb.x;
    const bz = bb.boardY;
    const filtered = [];
    for (let i = 0; i < orig.length; i += 3) {
      const a = orig[i];
      const b = orig[i + 1];
      const c = orig[i + 2];
      let inside = 0;
      if (Math.abs(pos.getX(a) - bx) < 8.8 && Math.abs(pos.getZ(a) - bz) < 4.5) inside++;
      if (Math.abs(pos.getX(b) - bx) < 8.8 && Math.abs(pos.getZ(b) - bz) < 4.5) inside++;
      if (Math.abs(pos.getX(c) - bx) < 8.8 && Math.abs(pos.getZ(c) - bz) < 4.5) inside++;
      if (inside < 2) {
        filtered.push(a, b, c);
      }
    }
    gm.geometry.setIndex(filtered);
    gm.geometry.index.needsUpdate = true;
  }

  _ensureBigBenRig() {
    if (this.bigBenRig) return this.bigBenRig;

    const root = new THREE.Group();
    root.name = 'BigBenSuperfanRoot';
    root.visible = false;
    this.scene.add(root);

    // 1. Procedural Face Texture: Chubby Caucasian face with 5:00 shadow stubble & deep upper hood shadow
    let faceTex = null;
    if (typeof document !== 'undefined') {
      const fc = document.createElement('canvas');
      fc.width = 256;
      fc.height = 256;
      const fctx = fc.getContext('2d');
      // Warm fair Caucasian skin tone matching hands & nose
      fctx.fillStyle = '#f8d5bd';
      fctx.fillRect(0, 0, 256, 256);

      // Soft rosy chubby cheeks
      for (const cx of [86, 170]) {
        const rg = fctx.createRadialGradient(cx, 134, 4, cx, 134, 30);
        rg.addColorStop(0, 'rgba(232, 150, 132, 0.42)');
        rg.addColorStop(1, 'rgba(232, 150, 132, 0.0)');
        fctx.fillStyle = rg;
        fctx.fillRect(cx - 32, 102, 64, 64);
      }

      // 5:00 shadow beard/mustache stubble zone strictly on lower jaw, chin & upper lip
      const sg = fctx.createRadialGradient(128, 192, 10, 128, 188, 74);
      sg.addColorStop(0, 'rgba(68, 64, 62, 0.30)');
      sg.addColorStop(0.75, 'rgba(68, 64, 62, 0.22)');
      sg.addColorStop(1, 'rgba(68, 64, 62, 0.0)');
      fctx.fillStyle = sg;
      fctx.fillRect(42, 146, 172, 102);

      // Upper-lip 5:00 shadow mustache band
      fctx.fillStyle = 'rgba(62, 58, 56, 0.30)';
      fctx.beginPath();
      fctx.ellipse(128, 156, 30, 8.5, 0, 0, Math.PI * 2);
      fctx.fill();

      // Deterministic fine 5:00 shadow stubble follicles across lower jaw & chin
      fctx.fillStyle = 'rgba(48, 44, 42, 0.55)';
      for (let k = 0; k < 460; k++) {
        const u = ((k * 73 + 19) % 148) + 54;
        const v = ((k * 127 + 31) % 86) + 150;
        const dx = (u - 128) / 70;
        const dy = (v - 190) / 46;
        if (dx * dx + dy * dy <= 1.0) {
          fctx.fillRect(u, v, 2, 2);
        }
      }

      // Mouth & chubby double-chin contour crease
      fctx.strokeStyle = 'rgba(124, 72, 60, 0.72)';
      fctx.lineWidth = 3.2;
      fctx.beginPath();
      fctx.arc(128, 162, 16, 0.16 * Math.PI, 0.84 * Math.PI);
      fctx.stroke();

      fctx.strokeStyle = 'rgba(156, 112, 92, 0.45)';
      fctx.lineWidth = 2.8;
      fctx.beginPath();
      fctx.arc(128, 192, 32, 0.22 * Math.PI, 0.78 * Math.PI);
      fctx.stroke();

      // Eyes & brows tucked beneath overhanging white hood shadow
      fctx.fillStyle = '#292524';
      for (const ex of [105, 151]) {
        fctx.beginPath();
        fctx.ellipse(ex, 110, 6.0, 4.2, 0, 0, Math.PI * 2);
        fctx.fill();
        fctx.fillRect(ex - 10, 99, 20, 3.5);
      }

      // Soft overhanging hood shadow across forehead/eyes while keeping chubby fair cheeks clearly visible!
      const hg = fctx.createLinearGradient(0, 52, 0, 116);
      hg.addColorStop(0, 'rgba(15, 23, 42, 0.55)');
      hg.addColorStop(0.55, 'rgba(15, 23, 42, 0.26)');
      hg.addColorStop(1, 'rgba(15, 23, 42, 0.0)');
      fctx.fillStyle = hg;
      fctx.fillRect(0, 0, 256, 118);

      faceTex = new THREE.CanvasTexture(fc);
      faceTex.colorSpace = THREE.SRGBColorSpace;
    }

    // 2. Materials (cozy oversized white fleece hoodie, trim, dark hood recess, sweatpants, sneakers)
    const hoodieMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.86, metalness: 0.02 });
    const hoodieTrimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.88, metalness: 0.02 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf4cab0, roughness: 0.60 });
    const faceMat = faceTex
      ? new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.62, emissive: 0x261a14, emissiveIntensity: 0.14 })
      : skinMat;
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.60 });
    const soleMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.80 });

    // Soft ground/ice shadow under Big Ben
    const shadow = new THREE.Mesh(_SHARED_UNIT_PLANE_XZ, this.playerShadowMat);
    shadow.position.set(0, 0.024, 0);
    shadow.scale.set(13.5, 13.5, 1);
    root.add(shadow);

    // 3.5x Human Scale Actor Mount (+Z = Big Ben's front!)
    const actorMount = new THREE.Group();
    actorMount.scale.setScalar(3.5);
    root.add(actorMount);

    const hipPiv = new THREE.Group();
    hipPiv.position.set(0, 2.35, 0);
    actorMount.add(hipPiv);

    // Chubby Upper Torso & Round Belly in Oversized White Hoodie
    const torsoGrp = new THREE.Group();
    hipPiv.add(torsoGrp);

    const chest = new THREE.Mesh(new THREE.SphereGeometry(1.18, 18, 14), hoodieMat);
    chest.position.set(0, 1.55, 0.04);
    chest.scale.set(1.26, 1.05, 1.04);
    chest.castShadow = true;
    torsoGrp.add(chest);

    // Big round chubby belly bulging out front under the white hoodie!
    const belly = new THREE.Mesh(new THREE.SphereGeometry(1.34, 20, 16), hoodieMat);
    belly.position.set(0, 0.72, 0.28);
    belly.scale.set(1.20, 1.06, 1.16);
    belly.castShadow = true;
    torsoGrp.add(belly);

    // Kangaroo front pouch pocket & ribbed waistband hem
    const pouch = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.28, 0.74, 16, 1, false, -0.85, 1.70), hoodieTrimMat);
    pouch.rotation.y = 0;
    pouch.position.set(0, 0.48, 0.50);
    pouch.scale.set(1.14, 1.0, 1.02);
    torsoGrp.add(pouch);

    const hem = new THREE.Mesh(new THREE.CylinderGeometry(1.36, 1.30, 0.28, 18), hoodieTrimMat);
    hem.position.set(0, -0.04, 0.14);
    hem.scale.set(1.18, 1.0, 1.08);
    torsoGrp.add(hem);

    // White hoodie drawstrings hanging down front of chest
    for (const sx of [-0.24, 0.24]) {
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.86, 8), hoodieTrimMat);
      cord.position.set(sx, 1.88, 1.06);
      cord.rotation.x = -0.14;
      torsoGrp.add(cord);
    }

    // Deep Pulled-Up White Hoodie Cowl & Recessed Chubby 5:00-Shadow Face
    const headPiv = new THREE.Group();
    headPiv.position.set(0, 2.52, 0.18);
    torsoGrp.add(headPiv);

    const hoodOuter = new THREE.Mesh(new THREE.SphereGeometry(1.04, 18, 14), hoodieMat);
    hoodOuter.position.set(0, 0.58, -0.34);
    hoodOuter.scale.set(1.12, 1.08, 0.96);
    hoodOuter.castShadow = true;
    headPiv.add(hoodOuter);

    const hoodInner = new THREE.Mesh(
      new THREE.SphereGeometry(0.96, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.96, side: THREE.BackSide })
    );
    hoodInner.position.set(0, 0.58, -0.22);
    headPiv.add(hoodInner);

    // Rolled white hood opening framing his chubby face + overhanging upper hood brow casting shadow!
    const hoodRim = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.18, 12, 26), hoodieTrimMat);
    hoodRim.position.set(0, 0.56, 0.72);
    hoodRim.rotation.x = 0.14;
    hoodRim.scale.set(1.08, 1.02, 0.95);
    headPiv.add(hoodRim);

    const hoodVisor = new THREE.Mesh(new THREE.TorusGeometry(0.77, 0.21, 12, 16, Math.PI), hoodieMat);
    hoodVisor.position.set(0, 0.60, 0.88);
    hoodVisor.rotation.x = 0.24;
    hoodVisor.scale.set(1.08, 0.96, 1.15);
    headPiv.add(hoodVisor);

    // Chubby Caucasian head rotated so u=0.5 faces +Z out of the hood opening
    const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.74, 20, 16), faceMat);
    headMesh.position.set(0, 0.55, 0.28);
    headMesh.rotation.y = -Math.PI * 0.5;
    headMesh.scale.set(1.08, 1.0, 1.12);
    headPiv.add(headMesh);

    // Chubby 5:00-shadow double-chin / round lower jaw + nose tip peeking out from under hood shadow
    const stubbleChinMat = new THREE.MeshStandardMaterial({ color: 0xb99680, roughness: 0.78 });
    const doubleChin = new THREE.Mesh(new THREE.SphereGeometry(0.50, 14, 10), stubbleChinMat);
    doubleChin.position.set(0, 0.20, 0.44);
    doubleChin.scale.set(1.18, 0.58, 0.96);
    headPiv.add(doubleChin);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), skinMat);
    nose.position.set(0, 0.53, 1.10);
    headPiv.add(nose);

    // Thick Baggy White-Hoodie Arms & Chubby Fists
    const buildArm = (xSign) => {
      const armPiv = new THREE.Group();
      armPiv.position.set(xSign * 1.46, 2.12, 0.06);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.42, 1.24, 12), hoodieMat);
      upper.position.set(0, -0.56, 0);
      upper.castShadow = true;
      armPiv.add(upper);

      const elbowPiv = new THREE.Group();
      elbowPiv.position.set(0, -1.14, 0);
      const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 1.16, 12), hoodieMat);
      fore.position.set(0, -0.52, 0);
      fore.castShadow = true;
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.35, 0.20, 12), hoodieTrimMat);
      cuff.position.set(0, -1.06, 0);
      const fist = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 10), skinMat);
      fist.position.set(0, -1.30, 0.04);
      fist.scale.set(1.08, 0.95, 1.12);
      elbowPiv.add(fore, cuff, fist);
      armPiv.add(elbowPiv);
      torsoGrp.add(armPiv);
      return { armPiv, elbowPiv };
    };
    const armL = buildArm(1);
    const armR = buildArm(-1);

    // Chubby Sweatpants Legs & Chunky Sneakers
    const buildLeg = (xSign) => {
      const legPiv = new THREE.Group();
      legPiv.position.set(xSign * 0.68, -0.05, 0.04);
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.46, 1.22, 12), pantsMat);
      thigh.position.set(0, -0.58, 0);
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.40, 1.12, 12), pantsMat);
      shin.position.set(0, -1.58, 0);
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.42, 1.24), shoeMat);
      shoe.position.set(0, -2.14, 0.22);
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.80, 0.14, 1.28), soleMat);
      sole.position.set(0, -2.32, 0.22);
      legPiv.add(thigh, shin, shoe, sole);
      hipPiv.add(legPiv);
      return legPiv;
    };
    const legL = buildLeg(1);
    const legR = buildLeg(-1);

    // Floating "BIG BEN" Name Sprite above his hood
    let nameSprite = null;
    if (typeof document !== 'undefined') {
      const nc = document.createElement('canvas');
      nc.width = 512;
      nc.height = 128;
      const nctx = nc.getContext('2d');
      nctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
      nctx.beginPath();
      nctx.roundRect(46, 18, 420, 92, 46);
      nctx.fill();
      nctx.lineWidth = 6;
      nctx.strokeStyle = '#facc15';
      nctx.stroke();
      nctx.fillStyle = '#ffffff';
      nctx.font = '900 54px system-ui, -apple-system, "Segoe UI", sans-serif';
      nctx.textAlign = 'center';
      nctx.textBaseline = 'middle';
      nctx.fillText('🍔 BIG BEN', 256, 66);
      const nTex = new THREE.CanvasTexture(nc);
      nTex.colorSpace = THREE.SRGBColorSpace;
      const sMat = new THREE.SpriteMaterial({ map: nTex, transparent: true, depthTest: false });
      nameSprite = new THREE.Sprite(sMat);
      nameSprite.scale.set(14.5, 3.6, 1);
      root.add(nameSprite);
    }

    // 3. Spiderweb Cracking Plexiglass Panel Decal (visible during 'banging'!)
    const glassFxGroup = new THREE.Group();
    this.scene.add(glassFxGroup);

    let crackMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
    if (typeof document !== 'undefined') {
      const cc = document.createElement('canvas');
      cc.width = 512;
      cc.height = 256;
      const cctx = cc.getContext('2d');
      cctx.strokeStyle = 'rgba(240, 249, 255, 0.95)';
      cctx.shadowColor = '#bae6fd';
      cctx.shadowBlur = 4;
      const ox = 256, oy = 116;
      for (let r = 0; r < 18; r++) {
        const ang = (r / 18) * Math.PI * 2 + ((r * 7) % 5) * 0.06;
        cctx.lineWidth = r % 3 === 0 ? 3.4 : 2.0;
        cctx.beginPath();
        let px = ox, py = oy;
        cctx.moveTo(px, py);
        for (let st = 1; st <= 5; st++) {
          const rad = st * 44;
          const jigg = ((r * 13 + st * 29) % 19) - 9;
          px = ox + Math.cos(ang) * rad * 1.15 + jigg;
          py = oy + Math.sin(ang) * rad * 0.72 + jigg * 0.5;
          cctx.lineTo(px, py);
        }
        cctx.stroke();
      }
      for (const ringR of [36, 76, 122]) {
        cctx.lineWidth = 1.8;
        cctx.beginPath();
        for (let a = 0; a <= 18; a++) {
          const th = (a / 18) * Math.PI * 2;
          const rr = ringR + ((a * 11) % 12) - 6;
          const x = ox + Math.cos(th) * rr * 1.15;
          const y = oy + Math.sin(th) * rr * 0.70;
          if (a === 0) cctx.moveTo(x, y);
          else cctx.lineTo(x, y);
        }
        cctx.stroke();
      }
      const cTex = new THREE.CanvasTexture(cc);
      cTex.colorSpace = THREE.SRGBColorSpace;
      crackMat = new THREE.MeshBasicMaterial({
        map: cTex,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false
      });
    }
    const crackPlane = new THREE.Mesh(new THREE.PlaneGeometry(16.2, 5.05), crackMat);
    glassFxGroup.add(crackPlane);

    // 4. Jagged Broken Glass Frame Teeth + 42 Glittering 3D Flying Plexiglass Shards!
    const shardMat = new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.20,
      transparent: true,
      opacity: 0.72,
      roughness: 0.08,
      metalness: 0.25,
      side: THREE.DoubleSide
    });
    const teethGroup = new THREE.Group();
    const toothGeo = new THREE.ConeGeometry(0.58, 1.05, 3);
    for (let ti = 0; ti < 14; ti++) {
      const tm = new THREE.Mesh(toothGeo, shardMat);
      const u = -7.6 + (ti / 13) * 15.2;
      const hScale = 0.55 + ((ti * 7) % 9) * 0.11;
      tm.position.set(u, 4.02 + 0.42 * hScale, 0);
      tm.scale.set(0.95, hScale, 0.14);
      tm.rotation.z = (((ti * 13) % 7) - 3) * 0.08;
      teethGroup.add(tm);
    }
    teethGroup.visible = false;
    glassFxGroup.add(teethGroup);

    const shardGeo = new THREE.ConeGeometry(0.62, 1.15, 3);
    shardGeo.scale(1.0, 1.0, 0.10);
    const shards = [];
    for (let si = 0; si < 42; si++) {
      const sm = new THREE.Mesh(shardGeo, shardMat);
      sm.visible = false;
      this.scene.add(sm);
      shards.push(sm);
    }

    // Ground warning bullseye (for Big Ben rafter cannonball drop)
    const targetBullseyeGroup = new THREE.Group();
    const outerBullGeo = new THREE.RingGeometry(13.5, 16.5, 40);
    outerBullGeo.rotateX(-Math.PI * 0.5);
    const innerBullGeo = new THREE.RingGeometry(4.5, 7.2, 32);
    innerBullGeo.rotateX(-Math.PI * 0.5);
    const centerBullGeo = new THREE.CircleGeometry(2.2, 24);
    centerBullGeo.rotateX(-Math.PI * 0.5);
    const bullMatRed = new THREE.MeshBasicMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const bullMatAmber = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.58,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    targetBullseyeGroup.add(
      new THREE.Mesh(outerBullGeo, bullMatRed),
      new THREE.Mesh(innerBullGeo, bullMatAmber),
      new THREE.Mesh(centerBullGeo, bullMatRed)
    );
    targetBullseyeGroup.visible = false;
    this.scene.add(targetBullseyeGroup);

    // Expanding 3D ice shockwave ring (for cannonball splash, seismic butt-drop, and barrel-roll bowling)
    const shockwaveGeo = new THREE.RingGeometry(0.82, 1.0, 44);
    shockwaveGeo.rotateX(-Math.PI * 0.5);
    const shockwaveMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const shockwaveRing = new THREE.Mesh(shockwaveGeo, shockwaveMat);
    shockwaveRing.visible = false;
    this.scene.add(shockwaveRing);

    this.bigBenRig = {
      root,
      shadow,
      actorMount,
      hipPiv,
      torsoGrp,
      headPiv,
      belly,
      armL,
      armR,
      legL,
      legR,
      nameSprite,
      glassFxGroup,
      crackPlane,
      crackMat,
      teethGroup,
      shards,
      targetBullseyeGroup,
      shockwaveRing,
      shockwaveMat
    };
    return this.bigBenRig;
  }

  _updateBigBen(state, dt) {
    const bb = state && state.bigBen;
    const hideAll = !bb || state.isExteriorSkyShot || state.isLockerRoomShot;
    this._syncArenaGlassBreak(hideAll ? null : bb);

    if (hideAll) {
      if (this.bigBenRig) {
        this.bigBenRig.root.visible = false;
        this.bigBenRig.glassFxGroup.visible = false;
        this.bigBenRig.targetBullseyeGroup.visible = false;
        this.bigBenRig.shockwaveRing.visible = false;
        for (const sm of this.bigBenRig.shards) sm.visible = false;
      }
      return;
    }

    const rig = this._ensureBigBenRig();
    const variant = bb.variant || 'glass_crash';
    rig.root.visible = true;
    rig.actorMount.position.set(0, 0, 0);
    rig.targetBullseyeGroup.visible = false;
    rig.shockwaveRing.visible = false;

    const inZ = bb.boardY === 0 ? 1 : -1;
    const glassZ = bb.boardY === 0 ? -0.62 : 100.62;
    const rotY = bb.boardY === 0 ? 0 : Math.PI;
    rig.root.rotation.y = rotY;

    if ((bb.shockwaveTimer || 0) > 0 && bb.shockwaveTimer < 1.35) {
      const swU = clamp(bb.shockwaveTimer / 1.15, 0, 1);
      const swRadius = lerp(5.5, 52.0, 1 - Math.pow(1 - swU, 2.1));
      rig.shockwaveRing.visible = true;
      rig.shockwaveRing.position.set(bb.landingX ?? bb.x, 0.055, bb.landingY ?? 50);
      rig.shockwaveRing.scale.set(swRadius, 1, swRadius);
      rig.shockwaveMat.opacity = clamp((1 - swU) * 0.78, 0, 0.8);
    }

    // VARIETY 5: Big Ben hurls a RingDude onto the ice, vaults over the glass, chases them down & delivers a MEGATON PUNCH!
    if (variant === 'ring_dude_chase') {
      rig.glassFxGroup.visible = false;
      for (const sm of rig.shards) sm.visible = false;
      if (bb.benGone || bb.phase === 'aftermath') {
        rig.root.visible = false;
        return;
      }
      const lx = bb.landingX ?? bb.x;
      const ly = bb.landingY ?? 50;
      const airY = Math.max(0, bb.airY || 0);
      rig.root.position.set(lx, 0, ly);
      rig.root.rotation.y = Math.PI * 0.5 - (bb.facing || 0);
      rig.actorMount.position.y = airY;
      const shS = clamp(15.5 - airY * 0.6, 8.0, 15.5);
      rig.shadow.position.set(0, 0.024, 0);
      rig.shadow.scale.set(shS, shS, 1);
      rig.belly.scale.set(1.22, 1.05, 1.18);
      rig.headPiv.rotation.set(-0.12, 0, 0);
      if (rig.nameSprite) rig.nameSprite.position.set(0, 19.0, 0);
      const t = bb.timer || 0;

      if (bb.phase === 'throwing') {
        const dur = Math.max(0.30, bb.throwDuration || 1.12);
        const u = clamp(t / dur, 0, 1);
        const holdFrac = 0.34;
        rig.hipPiv.position.set(0, 2.18, 0);
        if (u < holdFrac) {
          // Hoisting the squirming RingDude overhead!
          rig.hipPiv.rotation.set(-0.18, Math.sin(t * 9.0) * 0.08, 0);
          rig.armL.armPiv.rotation.set(-2.95, 0, -0.22);
          rig.armL.elbowPiv.rotation.set(-0.45, 0, 0);
          rig.armR.armPiv.rotation.set(-2.95, 0, 0.22);
          rig.armR.elbowPiv.rotation.set(-0.45, 0, 0);
        } else {
          // Two-handed overhead heave forward!
          const fu = clamp((u - holdFrac) / 0.30, 0, 1);
          rig.hipPiv.rotation.set(lerp(-0.18, 0.55, fu), 0, 0);
          const armP = lerp(-2.95, -0.9, fu);
          rig.armL.armPiv.rotation.set(armP, 0, -0.22);
          rig.armL.elbowPiv.rotation.set(lerp(-0.45, -0.05, fu), 0, 0);
          rig.armR.armPiv.rotation.set(armP, 0, 0.22);
          rig.armR.elbowPiv.rotation.set(lerp(-0.45, -0.05, fu), 0, 0);
        }
        rig.legL.rotation.set(-0.20, 0, 0.08);
        rig.legR.rotation.set(0.18, 0, -0.08);
        return;
      }

      if (bb.phase === 'jumping_in' || bb.phase === 'jumping_out') {
        // Tucked hurdle vault over the dasher boards & plexiglass!
        rig.hipPiv.position.set(0, 1.9, 0);
        rig.hipPiv.rotation.set(0.42, 0, 0);
        rig.headPiv.rotation.set(-0.30, 0, 0);
        rig.armL.armPiv.rotation.set(-2.6, 0, -0.55);
        rig.armL.elbowPiv.rotation.set(-0.2, 0, 0);
        rig.armR.armPiv.rotation.set(-2.6, 0, 0.55);
        rig.armR.elbowPiv.rotation.set(-0.2, 0, 0);
        rig.legL.rotation.set(-1.35, 0, 0.16);
        rig.legR.rotation.set(-0.55, 0, -0.16);
        if (rig.nameSprite) rig.nameSprite.position.set(0, 19.0, 0);
        return;
      }

      if (bb.phase === 'punching') {
        const pd = Math.max(0.3, bb.punchDuration || 0.62);
        rig.hipPiv.position.set(0, 2.1, 0);
        rig.legL.rotation.set(-0.45, 0, 0.12);
        rig.legR.rotation.set(0.35, 0, -0.12);
        rig.armL.armPiv.rotation.set(-0.9, 0, -0.35);
        rig.armL.elbowPiv.rotation.set(-1.4, 0, 0);
        if (t < 0.25) {
          // Wind-up: cock the right fist way back
          const wu = clamp(t / 0.25, 0, 1);
          rig.hipPiv.rotation.set(0.05, lerp(0, 0.75, wu), 0);
          rig.armR.armPiv.rotation.set(lerp(-0.6, 0.55, wu), 0, lerp(0.2, 0.75, wu));
          rig.armR.elbowPiv.rotation.set(lerp(-0.8, -1.9, wu), 0, 0);
        } else {
          // HAYMAKER: full extension straight through the RingDude!
          const fu = clamp((t - 0.25) / Math.max(0.1, pd - 0.25), 0, 1);
          const snap = Math.min(1, fu * 4.0);
          rig.hipPiv.rotation.set(0.32, lerp(0.75, -0.55, snap), 0);
          rig.armR.armPiv.rotation.set(lerp(0.55, -1.62, snap), 0, lerp(0.75, 0.05, snap));
          rig.armR.elbowPiv.rotation.set(lerp(-1.9, -0.02, snap), 0, 0);
        }
        return;
      }

      // chasing / running_to_exit: thunderous sprint with pumping arms
      const spd = Math.hypot(bb.vx || 0, bb.vy || 0);
      const cadence = 6.5 + spd * 0.26;
      const ph = (this._simTime || 0) * cadence;
      const stride = Math.sin(ph);
      const amp = clamp(spd / 24.0, 0.2, 1.0);
      rig.hipPiv.position.set(0, 2.12 + Math.abs(Math.cos(ph)) * 0.32 * amp, 0);
      rig.hipPiv.rotation.set(0.30 * amp, stride * 0.10, 0);
      rig.headPiv.rotation.set(-0.30, 0, 0);
      rig.legL.rotation.set(stride * 0.95 * amp, 0, 0.06);
      rig.legR.rotation.set(-stride * 0.95 * amp, 0, -0.06);
      rig.armL.armPiv.rotation.set(-stride * 1.05 * amp - 0.25, 0, -0.18);
      rig.armL.elbowPiv.rotation.set(-1.25, 0, 0);
      rig.armR.armPiv.rotation.set(stride * 1.05 * amp - 0.25, 0, 0.18);
      rig.armR.elbowPiv.rotation.set(-1.25, 0, 0);
      return;
    }

    // VARIETY 2: Rafter Cannonball Splash (pulsing target bullseye -> 33-ft vertical tucked cannonball drop -> seismic shockwave!)
    if (variant === 'cannonball_splash') {
      rig.glassFxGroup.visible = false;
      for (const sm of rig.shards) sm.visible = false;

      const lx = bb.landingX ?? bb.x;
      const ly = bb.landingY ?? 50;
      rig.root.position.set(lx, 0, ly);

      if (bb.phase === 'banging') {
        const t = bb.timer || 0;
        const u = clamp(t / Math.max(0.4, bb.bangDuration || 2.45), 0, 1);
        const pulse = 1.0 + Math.sin(t * 14.0) * 0.08;
        rig.targetBullseyeGroup.visible = true;
        rig.targetBullseyeGroup.position.set(lx, 0.045, ly);
        rig.targetBullseyeGroup.scale.set(pulse, 1, pulse);

        const shS = lerp(5.5, 16.5, u);
        rig.shadow.position.set(0, 0.024, 0);
        rig.shadow.scale.set(shS, shS, 1);

        rig.actorMount.position.y = 33.0;
        rig.hipPiv.position.set(0, 2.0, 0);
        rig.hipPiv.rotation.set(0.35 + Math.sin(t * 9.0) * 0.25, t * 1.4, Math.sin(t * 7.5) * 0.22);
        rig.headPiv.rotation.set(0.42, 0, 0);
        rig.belly.scale.set(1.22, 1.04, 1.18);
        const flail = Math.sin(t * 18.0);
        rig.armL.armPiv.rotation.set(-2.3 + flail * 0.5, 0, -0.55);
        rig.armL.elbowPiv.rotation.set(-0.3, 0, 0);
        rig.armR.armPiv.rotation.set(-2.3 - flail * 0.5, 0, 0.55);
        rig.armR.elbowPiv.rotation.set(-0.3, 0, 0);
        rig.legL.rotation.set(0.3 * flail, 0, 0.14);
        rig.legR.rotation.set(-0.3 * flail, 0, -0.14);
        if (rig.nameSprite) rig.nameSprite.position.set(0, 49.0, 0);
      } else if (bb.phase === 'falling') {
        const u = clamp((bb.timer || 0) / Math.max(0.25, bb.fallDuration || 0.68), 0, 1);
        if (u < 0.72) {
          rig.targetBullseyeGroup.visible = true;
          rig.targetBullseyeGroup.position.set(lx, 0.045, ly);
          rig.targetBullseyeGroup.scale.set(1.0, 1, 1.0);
        }
        const airY = Math.max(0, (1 - u * u) * 33.0);
        rig.actorMount.position.y = airY;
        const shS = lerp(16.5, 20.5, u);
        rig.shadow.position.set(0, 0.024, 0);
        rig.shadow.scale.set(shS, shS, 1);

        // Tucked white-hoodied cannonball spin!
        rig.hipPiv.position.set(0, 1.25, 0);
        rig.hipPiv.rotation.set(u * 7.2, u * 3.4, 0);
        rig.headPiv.rotation.set(0.48, 0, 0);
        rig.belly.scale.set(1.30, 1.02, 1.24);
        rig.armL.armPiv.rotation.set(-1.38, 0, -0.28);
        rig.armL.elbowPiv.rotation.set(-1.12, 0, 0.35);
        rig.armR.armPiv.rotation.set(-1.38, 0, 0.28);
        rig.armR.elbowPiv.rotation.set(-1.12, 0, -0.35);
        rig.legL.rotation.set(-1.48, 0, 0.20);
        rig.legR.rotation.set(-1.48, 0, -0.20);
        if (rig.nameSprite) rig.nameSprite.position.set(0, airY + 14.5, 0);
      } else {
        const gt = bb.timer || 0;
        const jiggle = Math.exp(-gt * 3.5) * Math.sin(gt * 18.0) * 0.12;
        rig.shadow.position.set(0, 0.024, 0);
        rig.shadow.scale.set(19.5, 19.5, 1);
        rig.hipPiv.position.set(0, 0.56, 0);
        rig.hipPiv.rotation.set(-Math.PI * 0.48, 0, Math.sin(gt * 2.2) * 0.05);
        rig.belly.scale.set(1.34 + jiggle, 0.94 - jiggle * 0.4, 1.24 + jiggle);
        rig.headPiv.rotation.set(0.32, Math.sin(gt * 2.0) * 0.25, 0);
        rig.armL.armPiv.rotation.set(-1.65 + Math.sin(gt * 2.6) * 0.16, 0, -1.05);
        rig.armL.elbowPiv.rotation.set(-0.35, 0, 0);
        rig.armR.armPiv.rotation.set(-1.65, 0, 1.05);
        rig.armR.elbowPiv.rotation.set(-0.35, 0, 0);
        rig.legL.rotation.set(-0.22, 0, 0.36);
        rig.legR.rotation.set(-0.18, 0, -0.36);
        if (rig.nameSprite) rig.nameSprite.position.set(0, 7.6, 0);
      }
      return;
    }

    // VARIETY 3: Runaway Nacho-Chase Bowling-Ball Barrel Roll across active ice!
    if (variant === 'runaway_cart') {
      rig.glassFxGroup.visible = false;
      for (const sm of rig.shards) sm.visible = false;

      const rollYaw = Math.atan2(
        (bb.endX ?? bb.x) - (bb.startX ?? bb.x),
        (bb.endY ?? 50) - (bb.startY ?? 50)
      );
      rig.root.rotation.y = rollYaw;

      if (bb.phase === 'banging') {
        const t = bb.timer || 0;
        rig.root.position.set(bb.startX ?? bb.x, 0, bb.startY ?? (bb.boardY + inZ * 3.5));
        rig.shadow.position.set(0, 0.024, 0);
        rig.shadow.scale.set(14.5, 14.5, 1);

        rig.hipPiv.position.set(0, 2.08 + Math.abs(Math.sin(t * 14.0)) * 0.18, 0);
        rig.hipPiv.rotation.set(0.58 + t * 0.38, 0, Math.sin(t * 13.0) * 0.16);
        rig.headPiv.rotation.set(-0.30, 0, 0);
        rig.belly.scale.set(1.22, 1.05, 1.18);
        const flail = Math.sin(t * 22.0);
        rig.armL.armPiv.rotation.set(-1.75 + flail * 0.75, 0, -0.45);
        rig.armL.elbowPiv.rotation.set(-0.35, 0, 0);
        rig.armR.armPiv.rotation.set(-1.75 - flail * 0.75, 0, 0.45);
        rig.armR.elbowPiv.rotation.set(-0.35, 0, 0);
        rig.legL.rotation.set(flail * 0.65, 0, 0.10);
        rig.legR.rotation.set(-flail * 0.65, 0, -0.10);
        if (rig.nameSprite) rig.nameSprite.position.set(0, 18.8, 0);
      } else if (bb.phase === 'rolling') {
        const rt = bb.timer || 0;
        const lx = bb.landingX ?? bb.x;
        const ly = bb.landingY ?? 50;
        rig.root.position.set(lx, 0, ly);
        rig.shadow.position.set(0, 0.024, 0);
        rig.shadow.scale.set(17.5, 17.5, 1);

        // Giant white-hoodied bowling ball somersaulting end-over-end across the rink!
        rig.hipPiv.position.set(0, 1.38 + Math.abs(Math.sin(rt * 10.5)) * 0.24, 0);
        rig.hipPiv.rotation.set(rt * 10.5, 0, 0);
        rig.headPiv.rotation.set(0.45, 0, 0);
        rig.belly.scale.set(1.32, 1.02, 1.26);
        rig.armL.armPiv.rotation.set(-1.25, 0, -0.25);
        rig.armL.elbowPiv.rotation.set(-1.05, 0, 0.30);
        rig.armR.armPiv.rotation.set(-1.25, 0, 0.25);
        rig.armR.elbowPiv.rotation.set(-1.05, 0, -0.30);
        rig.legL.rotation.set(-1.35, 0, 0.18);
        rig.legR.rotation.set(-1.35, 0, -0.18);

        rig.shockwaveRing.visible = true;
        rig.shockwaveRing.position.set(lx, 0.055, ly);
        const pulseR = 14.5 + Math.sin(rt * 18.0) * 2.5;
        rig.shockwaveRing.scale.set(pulseR, 1, pulseR);
        rig.shockwaveMat.opacity = 0.55;
        if (rig.nameSprite) rig.nameSprite.position.set(0, 13.0, 0);
      } else {
        const gt = bb.timer || 0;
        const jiggle = Math.exp(-gt * 3.5) * Math.sin(gt * 18.0) * 0.10;
        rig.root.position.set(bb.landingX ?? bb.x, 0, bb.landingY ?? 50);
        rig.shadow.position.set(0, 0.024, 0);
        rig.shadow.scale.set(18.0, 18.5, 1);
        rig.hipPiv.position.set(0, 0.54, 0);
        rig.hipPiv.rotation.set(Math.PI * 0.5, gt < 1.2 ? (1.2 - gt) * 1.6 : 0, 0);
        rig.belly.scale.set(1.28 + jiggle, 0.96 - jiggle * 0.5, 1.18 + jiggle);
        rig.headPiv.rotation.set(-0.38, Math.sin(gt * 3.2) * 0.30, 0);
        rig.armL.armPiv.rotation.set(-2.25, 0, -0.82);
        rig.armL.elbowPiv.rotation.set(-0.32, 0, 0);
        rig.armR.armPiv.rotation.set(-1.95, 0, 0.85);
        rig.armR.elbowPiv.rotation.set(-0.45, 0, 0);
        rig.legL.rotation.set(Math.max(0, Math.sin(gt * 3.6)) * 0.35, 0, 0.26);
        rig.legR.rotation.set(0.08, 0, -0.26);
        if (rig.nameSprite) rig.nameSprite.position.set(0, 7.4, 0);
      }
      return;
    }

    // VARIETY 4: Top-of-Boards Wave / Selfie Vault OVER Intact Glass -> Seismic Butt-Drop!
    if (variant === 'bench_crowd_surf') {
      rig.glassFxGroup.visible = false;
      for (const sm of rig.shards) sm.visible = false;

      if (bb.phase === 'banging') {
        const t = bb.timer || 0;
        rig.root.position.set(bb.x, 0, glassZ - inZ * 1.55);
        rig.actorMount.position.y = 4.1;
        rig.shadow.position.set(0, 0.024, 0);
        rig.shadow.scale.set(13.5, 13.5, 1);

        rig.hipPiv.position.set(0, 2.22, 0);
        rig.hipPiv.rotation.set(0.22 + Math.sin(t * 6.5) * 0.26, Math.sin(t * 3.5) * 0.16, Math.sin(t * 5.4) * 0.18);
        rig.headPiv.rotation.set(-0.18, Math.sin(t * 4.0) * 0.22, 0);
        rig.belly.scale.set(1.22, 1.05, 1.18);
        const wave = Math.sin(t * 10.5);
        rig.armL.armPiv.rotation.set(-2.55 + wave * 0.35, 0, -0.45);
        rig.armL.elbowPiv.rotation.set(-0.25, 0, 0);
        rig.armR.armPiv.rotation.set(-2.55 - wave * 0.35, 0, 0.45);
        rig.armR.elbowPiv.rotation.set(-0.25, 0, 0);
        rig.legL.rotation.set(-0.18, 0, 0.12);
        rig.legR.rotation.set(-0.18, 0, -0.12);
        if (rig.nameSprite) rig.nameSprite.position.set(0, 23.5, 0);
      } else {
        const isFalling = bb.phase === 'falling';
        const u = isFalling ? clamp((bb.timer || 0) / Math.max(0.25, bb.fallDuration || 0.76), 0, 1) : 1.0;
        const startZ = glassZ - inZ * 1.55;
        const endZ = bb.landingY ?? (bb.boardY + inZ * 11.5);
        const curZ = lerp(startZ, endZ, u);
        const airY = isFalling ? (lerp(4.1, 0, u) + Math.sin(u * Math.PI) * 8.8) : 0;

        rig.root.position.set(bb.landingX ?? bb.x, 0, curZ);
        rig.actorMount.position.y = airY;
        rig.shadow.position.set(0, 0.024, 0);
        rig.shadow.scale.set(18.5, 18.5, 1);

        const gt = isFalling ? 0 : (bb.timer || 0);
        const jiggle = (!isFalling) ? Math.exp(-gt * 3.2) * Math.sin(gt * 17.0) * 0.12 : 0;
        // Seated V-sit seismic butt-drop right onto the ice!
        rig.hipPiv.position.set(0, isFalling ? 1.05 : 0.42, 0);
        rig.hipPiv.rotation.set(-0.18, 0, (!isFalling) ? Math.sin(gt * 2.5) * 0.05 : 0);
        rig.belly.scale.set(1.30 + jiggle, 0.98 - jiggle * 0.4, 1.22 + jiggle);
        rig.headPiv.rotation.set(0.15, (!isFalling) ? Math.sin(gt * 2.4) * 0.28 : 0, 0);
        rig.armL.armPiv.rotation.set(isFalling ? -2.2 : -0.45, 0, -0.68);
        rig.armL.elbowPiv.rotation.set(-0.35, 0, 0);
        rig.armR.armPiv.rotation.set(isFalling ? -2.2 : -0.45, 0, 0.68);
        rig.armR.elbowPiv.rotation.set(-0.35, 0, 0);
        rig.legL.rotation.set(-1.42, 0, 0.28);
        rig.legR.rotation.set(-1.42, 0, -0.28);
        if (rig.nameSprite) rig.nameSprite.position.set(0, airY + (isFalling ? 16.5 : 13.8), 0);
      }
      return;
    }

    // VARIETY 1 (CLASSIC): Glass-Banging -> Tempered Plexiglass Shatters -> Belly-Flop Sprawl!
    rig.glassFxGroup.visible = true;

    // Position glass FX plane & jagged broken frame teeth right along the impacted panel
    rig.glassFxGroup.position.set(bb.x, 0, glassZ + inZ * 0.06);
    rig.glassFxGroup.rotation.y = rotY;

    if (bb.phase === 'banging' && !bb.glassBroken) {
      const t = bb.timer || 0;
      // Compute impulsive bang slam curve synced with BIG_BEN_BANG_TIMES = [0.28, 1.05, 1.80, 2.52, 3.22]
      const bangTimes = [0.25, 0.98, 1.70, 2.42, 3.04];
      let slam = 0;
      let glassShake = 0;
      for (const bt of bangTimes) {
        const d = t - bt;
        if (d >= -0.18 && d < 0.34) {
          if (d < 0) {
            slam = Math.min(slam, (d / 0.18) * 0.45); // wind-up pull back!
          } else {
            const decay = Math.exp(-d * 11.0);
            slam = Math.max(slam, decay);
            glassShake += Math.sin(d * 58.0) * decay * 0.32;
          }
        }
      }

      const standZ = glassZ - inZ * (4.15 - slam * 0.65);
      const bounceY = Math.abs(Math.sin(t * 7.5)) * 0.38;
      rig.root.position.set(bb.x, 0, standZ);
      rig.shadow.position.set(0, 0.024, 0);
      rig.shadow.scale.set(13.5, 13.5, 1);

      rig.hipPiv.position.set(0, 2.18 + bounceY * 0.12, 0);
      rig.hipPiv.rotation.set(0.34 + slam * 0.18, Math.sin(t * 4.2) * 0.08, 0);
      rig.headPiv.rotation.set(-0.26 + slam * 0.10, Math.sin(t * 3.1) * 0.12, 0);
      rig.belly.scale.set(1.20 + slam * 0.06, 1.06 - slam * 0.04, 1.16 + slam * 0.08);

      // Both giant white-hoodied fists raise up and pound directly onto the plexiglass pane (y ≈ 7.8 ft)!
      const armPitch = -1.12 - slam * 0.42;
      const elbowBend = -0.58 + slam * 0.30;
      rig.armL.armPiv.rotation.set(armPitch, 0, -0.18);
      rig.armL.elbowPiv.rotation.set(elbowBend, 0, 0.14);
      rig.armR.armPiv.rotation.set(armPitch, 0, 0.18);
      rig.armR.elbowPiv.rotation.set(elbowBend, 0, -0.14);
      rig.legL.rotation.set(-0.26, 0, 0.08);
      rig.legR.rotation.set(-0.26, 0, -0.08);

      if (rig.nameSprite) {
        rig.nameSprite.position.set(0, 19.6 + bounceY, 0);
      }

      rig.crackPlane.visible = true;
      rig.crackPlane.position.set(0, 6.55, glassShake);
      const cLvl = clamp(bb.crackLevel || 0.15, 0.12, 1.0);
      rig.crackPlane.scale.set(0.45 + 0.55 * cLvl, 0.50 + 0.50 * cLvl, 1);
      rig.crackMat.opacity = clamp(0.22 + cLvl * 0.72, 0, 0.95);
      rig.teethGroup.visible = false;
      for (const sm of rig.shards) sm.visible = false;
    } else {
      // GLASS SHATTERED! ('falling' belly-flop over boards -> 'on_ice' groggy giant sprawl!)
      rig.crackPlane.visible = false;
      rig.teethGroup.visible = true;

      const isFalling = bb.phase === 'falling';
      const u = isFalling ? clamp((bb.timer || 0) / (bb.fallDuration || 0.72), 0, 1) : 1.0;
      const startZ = glassZ - inZ * 3.8;
      const endZ = bb.landingY ?? (bb.boardY + inZ * 8.2);
      const curZ = lerp(startZ, endZ, clamp(u * 1.06, 0, 1));
      // Arc clean over the 4.0-ft dasher boards and crash belly-first onto the ice!
      const arcH = isFalling ? Math.sin(clamp(u / 0.78, 0, 1) * Math.PI) * 4.4 : 0;
      const settleBounce = (!isFalling && (bb.timer || 0) < 0.45)
        ? Math.abs(Math.sin((bb.timer || 0) * 14.0)) * Math.exp(-(bb.timer || 0) * 6.0) * 0.55
        : 0;

      rig.root.position.set(bb.x, 0, curZ);
      rig.shadow.position.set(0, 0.024, 0.6);
      rig.shadow.scale.set(15.5, 18.5, 1);

      const pitchFwd = lerp(0.52, Math.PI * 0.5, clamp(u * 1.25, 0, 1));
      const hipHeight = lerp(2.15, 0.52, clamp(u * 1.18, 0, 1)) + (arcH + settleBounce) / 3.5;
      rig.hipPiv.position.set(0, hipHeight, 0);
      rig.hipPiv.rotation.set(pitchFwd, 0, (!isFalling ? Math.sin((bb.timer || 0) * 2.2) * 0.04 : 0));

      if (isFalling) {
        // Frantic windmilling arms & kicking legs mid-air!
        const flail = Math.sin(u * 24.0);
        rig.headPiv.rotation.set(-0.35, 0, 0);
        rig.armL.armPiv.rotation.set(-2.1 + flail * 0.55, 0, -0.65);
        rig.armL.elbowPiv.rotation.set(-0.25, 0, 0);
        rig.armR.armPiv.rotation.set(-2.1 - flail * 0.55, 0, 0.65);
        rig.armR.elbowPiv.rotation.set(-0.25, 0, 0);
        rig.legL.rotation.set(0.35 * flail, 0, 0.22);
        rig.legR.rotation.set(-0.35 * flail, 0, -0.22);
      } else {
        // Sprawled belly-down on the ice: snow-angel arms & groggy weakly kicking sneaker!
        const gt = bb.timer || 0;
        const jiggle = Math.exp(-gt * 3.5) * Math.sin(gt * 18.0) * 0.10;
        rig.belly.scale.set(1.28 + jiggle, 0.96 - jiggle * 0.5, 1.18 + jiggle);
        rig.headPiv.rotation.set(-0.42, Math.sin(gt * 1.9) * 0.22, 0);
        rig.armL.armPiv.rotation.set(-2.35 + Math.sin(gt * 2.8) * 0.18, 0, -0.78);
        rig.armL.elbowPiv.rotation.set(-0.32, 0, 0);
        rig.armR.armPiv.rotation.set(-1.95, 0, 0.85);
        rig.armR.elbowPiv.rotation.set(-0.48, 0, 0);
        rig.legL.rotation.set(Math.max(0, Math.sin(gt * 3.4)) * 0.32, 0, 0.26);
        rig.legR.rotation.set(0.06, 0, -0.26);
      }

      if (rig.nameSprite) {
        rig.nameSprite.position.set(0, (isFalling ? 12.5 + arcH : 7.4), 0.5);
      }

      // Deterministic 3D glittering plexiglass shard shower exploding across the ice!
      const bt = Math.max(0, bb.breakElapsed || 0);
      const seed = bb.seed || 1337;
      for (let si = 0; si < rig.shards.length; si++) {
        const sm = rig.shards[si];
        sm.visible = true;
        const h1 = ((si * 97 + seed) % 100) / 100;
        const h2 = ((si * 53 + seed * 3) % 100) / 100;
        const h3 = ((si * 131 + seed * 7) % 100) / 100;

        const x0 = bb.x + (h1 - 0.5) * 15.2;
        const y0 = 4.2 + h2 * 4.7;
        const vx = (h1 - 0.5) * 15.0 + (h3 - 0.5) * 6.0;
        const vz = inZ * (8.5 + h2 * 24.0 + h3 * 8.0);
        const vy0 = 2.2 + h3 * 6.8;
        const grav = 28.0;

        // Time when shard first hits ice y = 0.07
        const disc = Math.max(0, vy0 * vy0 + 2 * grav * (y0 - 0.07));
        const tHit = (vy0 + Math.sqrt(disc)) / grav;

        let sx, sy, sz, rx, ry, rz;
        if (bt < tHit) {
          sx = x0 + vx * bt;
          sz = glassZ + vz * bt;
          sy = y0 + vy0 * bt - 0.5 * grav * bt * bt;
          rx = bt * (6.0 + h1 * 9.0);
          ry = bt * (5.0 + h2 * 8.0);
          rz = bt * (7.0 + h3 * 8.0);
        } else {
          const slideT = bt - tHit;
          const slideDist = (1 - Math.exp(-slideT * 2.6)) / 2.6;
          sx = x0 + vx * tHit + vx * 0.45 * slideDist;
          sz = glassZ + vz * tHit + vz * 0.52 * slideDist;
          const bounceT = slideT;
          sy = bounceT < 0.24 ? 0.07 + Math.sin((bounceT / 0.24) * Math.PI) * (0.45 * h3) : 0.07;
          const settle = clamp(slideT / 0.35, 0, 1);
          rx = lerp(tHit * (6.0 + h1 * 9.0), Math.PI * 0.5, settle);
          ry = tHit * (5.0 + h2 * 8.0) + slideDist * 2.2;
          rz = lerp(tHit * (7.0 + h3 * 8.0), h2 * Math.PI * 2, settle);
        }
        sm.position.set(clamp(sx, 4, 196), sy, clamp(sz, 1.2, 98.8));
        sm.rotation.set(rx, ry, rz);
        const sScale = 0.65 + h3 * 0.85;
        sm.scale.setScalar(sScale);
      }
    }
  }

  render(state, dt, simDt = dt) {
    ensureMatchJerseys(state);
    this._simTime = (this._simTime || 0) + simDt;
    this._updateCenterIceLogo(state);

    const isSky = Boolean(state.isExteriorSkyShot);
    const isLocker = Boolean(state.isLockerRoomShot);
    if (this.indoorRinkGroup) {
      this.indoorRinkGroup.visible = !isSky && !isLocker;
    }
    if (this.arenaEnv) {
      this.arenaEnv.update(state, dt, this.qualityPreset);
    }

    for (const p of state.players) {
      const actor = this._ensureActor(p);
      this._animateActor(actor, state, dt, simDt);
    }
    const ringInvaders = (state.ringDudes && Array.isArray(state.ringDudes.invaders) && !isSky && !isLocker)
      ? state.ringDudes.invaders
      : [];
    const activeRingIds = new Set();
    for (const dude of ringInvaders) {
      activeRingIds.add(dude.id);
      const actor = this._ensureActor(dude);
      this._animateActor(actor, state, dt, simDt);
    }
    const chaseDude = (state.bigBen && state.bigBen.variant === 'ring_dude_chase' && !isSky && !isLocker)
      ? state.bigBen.chaseDude
      : null;
    if (chaseDude) {
      activeRingIds.add(chaseDude.id);
      const actor = this._ensureActor(chaseDude);
      this._animateActor(actor, state, dt, simDt);
    }
    for (const [aid, actor] of this.playerActors.entries()) {
      if (typeof aid === 'string' && aid.startsWith('RD_') && !activeRingIds.has(aid)) {
        actor.root.visible = false;
        if (actor.shatterRig) actor.shatterRig.group.visible = false;
        if (actor.iceShadow) actor.iceShadow.visible = false;
        if (actor.iceLabel && actor.iceLabel.mesh) actor.iceLabel.mesh.visible = false;
      }
    }
    this._updateStretcherCrew(state);
    this._updateBigBen(state, dt);

    if (!isSky && !isLocker && this.coachesBench) {
      this.coachesBench.update(state, simDt);
    }
    if (!isSky && !isLocker && this.refereeActor) {
      this.refereeActor.update(state, simDt);
    }
    this._updateLightningEffects(state);
    this._updatePuckAndBeacons(state, dt);
    if (isSky || isLocker) {
      this.overlayGroup.visible = false;
    } else {
      this._updateAIOverlay3D(state);
    }
    this._updateCamera(state, dt);

    this.renderer.render(this.scene, this.camera);
  }
}
