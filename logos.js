// ============================================================================
// logos.js — Team Crest & Center-Ice Logo Generator / Async Image Loader
// ============================================================================
// Supports:
//   1. Bundled die-cut transparent PNG crests for all 17 MEHL franchises (./logos/<id>.png)
//   2. Built-in crisp SVG heraldic crests for the 8 Fellowship Color Teams (Blue..White)
//   3. Dynamic MEHL logo URLs / WebP or PNG data URIs (with automatic client-side
//      corner-flood-fill background removal if an un-keyed square logo is passed!)
//   4. Automatic custom SVG shield crest fallback using team colors + initials

const imageCache = new Map();
const listeners = new Set();

export function onLogoLoaded(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function notifyLogoListeners(key) {
  for (const fn of listeners) {
    try {
      fn(key);
    } catch (_) {}
  }
}

function svgToDataUri(svgString) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svgString.trim())}`;
}

export const BUNDLED_MEHL_LOGO_IDS = new Set([
  'minastirith', 'breeland', 'moria', 'rohan', 'rivendell', 'mirkwood',
  'erebor', 'dale', 'micheldelving', 'laketown', 'lothlorien', 'hobbiton',
  'thorinshall', 'lindon', 'buckland', 'ironhills', 'osgiliath'
]);

const BUILTIN_CREST_SVGS = {
  blue: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
      <path d="M128 16 L224 52 V132 C224 188 182 224 128 242 C74 224 32 188 32 132 V52 Z"
            fill="#1e3a8a" stroke="#ffffff" stroke-width="12" stroke-linejoin="round"/>
      <path d="M128 32 L208 62 V130 C208 177 172 208 128 224 C84 208 48 177 48 130 V62 Z"
            fill="#2563eb" stroke="#93c5fd" stroke-width="5"/>
      <polygon points="128,50 134,66 151,66 137,76 142,92 128,82 114,92 119,76 105,66 122,66" fill="#ffffff"/>
      <circle cx="84" cy="84" r="6" fill="#dbeafe"/>
      <circle cx="172" cy="84" r="6" fill="#dbeafe"/>
      <circle cx="70" cy="112" r="5" fill="#dbeafe"/>
      <circle cx="186" cy="112" r="5" fill="#dbeafe"/>
      <path d="M128 96 V192 M128 122 C108 118 92 104 86 92 M128 122 C148 118 164 104 170 92
               M128 144 C106 142 90 132 82 122 M128 144 C150 142 166 132 174 122
               M108 192 Q128 180 148 192"
            fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round"/>
    </svg>`,

  red: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
      <path d="M128 16 L224 52 V132 C224 188 182 224 128 242 C74 224 32 188 32 132 V52 Z"
            fill="#7f1d1d" stroke="#ffffff" stroke-width="12" stroke-linejoin="round"/>
      <path d="M128 32 L208 62 V130 C208 177 172 208 128 224 C84 208 48 177 48 130 V62 Z"
            fill="#dc2626" stroke="#fca5a5" stroke-width="5"/>
      <path d="M76 92 C76 148 126 178 182 164 L192 140 C146 148 108 126 104 84 Z"
            fill="#fbbf24" stroke="#ffffff" stroke-width="6" stroke-linejoin="round"/>
      <ellipse cx="187" cy="152" rx="10" ry="16" transform="rotate(20 187 152)" fill="#fef08a" stroke="#7f1d1d" stroke-width="4"/>
      <polygon points="128,54 135,72 154,72 139,83 144,101 128,90 112,101 117,83 102,72 121,72" fill="#fef08a"/>
    </svg>`,

  green: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
      <circle cx="128" cy="128" r="108" fill="#14532d" stroke="#ffffff" stroke-width="12"/>
      <circle cx="128" cy="128" r="92" fill="#16a34a" stroke="#fde047" stroke-width="6"/>
      <circle cx="128" cy="128" r="46" fill="#fef08a" opacity="0.22"/>
      <path d="M84 174 C88 136 104 108 126 84 L154 72 L148 92 L174 102 L166 118 L142 116
               C138 138 148 156 168 174 Z"
            fill="#ffffff" stroke="#14532d" stroke-width="6" stroke-linejoin="round"/>
      <path d="M128 42 V62 M128 194 V214 M42 128 H62 M194 128 H214" stroke="#fde047" stroke-width="8" stroke-linecap="round"/>
    </svg>`,

  yellow: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
      <path d="M128 16 L224 52 V132 C224 188 182 224 128 242 C74 224 32 188 32 132 V52 Z"
            fill="#1c1917" stroke="#ffffff" stroke-width="12" stroke-linejoin="round"/>
      <path d="M128 32 L208 62 V130 C208 177 172 208 128 224 C84 208 48 177 48 130 V62 Z"
            fill="#eab308" stroke="#1c1917" stroke-width="6"/>
      <path d="M88 68 C156 96 156 160 88 188" fill="none" stroke="#1c1917" stroke-width="12" stroke-linecap="round"/>
      <line x1="88" y1="68" x2="88" y2="188" stroke="#ffffff" stroke-width="5"/>
      <line x1="68" y1="128" x2="184" y2="128" stroke="#1c1917" stroke-width="10" stroke-linecap="round"/>
      <polygon points="194,128 166,112 172,128 166,144" fill="#1c1917"/>
    </svg>`,

  cyan: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
      <polygon points="128,14 232,74 232,182 128,242 24,182 24,74"
               fill="#0f172a" stroke="#ffffff" stroke-width="12" stroke-linejoin="round"/>
      <polygon points="128,32 216,83 216,173 128,224 40,173 40,83"
               fill="#06b6d4" stroke="#cffafe" stroke-width="5" stroke-linejoin="round"/>
      <polygon points="128,52 164,92 128,132 92,92" fill="#ffffff" stroke="#0f172a" stroke-width="6"/>
      <polygon points="62,178 128,112 194,178" fill="#0f172a" stroke="#ffffff" stroke-width="6" stroke-linejoin="round"/>
    </svg>`,

  purple: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
      <circle cx="128" cy="128" r="108" fill="#3b0764" stroke="#ffffff" stroke-width="12"/>
      <circle cx="128" cy="128" r="92" fill="#9333ea" stroke="#e9d5ff" stroke-width="5"/>
      <polygon points="128,42 146,102 206,102 156,136 174,196 128,160 82,196 100,136 50,102 110,102"
               fill="#fde047" stroke="#ffffff" stroke-width="6" stroke-linejoin="round"/>
      <circle cx="128" cy="128" r="16" fill="#ffffff"/>
    </svg>`,

  black: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
      <path d="M128 16 L224 52 V132 C224 188 182 224 128 242 C74 224 32 188 32 132 V52 Z"
            fill="#090b0f" stroke="#cbd5e1" stroke-width="12" stroke-linejoin="round"/>
      <path d="M128 32 L208 62 V130 C208 177 172 208 128 224 C84 208 48 177 48 130 V62 Z"
            fill="#1f242d" stroke="#ef4444" stroke-width="6"/>
      <polygon points="68,108 88,68 108,98 128,58 148,98 168,68 188,108"
               fill="#cbd5e1" stroke="#090b0f" stroke-width="5" stroke-linejoin="round"/>
      <path d="M68 146 Q128 106 188 146 Q128 186 68 146 Z" fill="#f97316" stroke="#ef4444" stroke-width="6"/>
      <ellipse cx="128" cy="146" rx="8" ry="20" fill="#090b0f"/>
    </svg>`,

  white: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
      <path d="M128 16 L224 52 V132 C224 188 182 224 128 242 C74 224 32 188 32 132 V52 Z"
            fill="#f8fafc" stroke="#1e293b" stroke-width="12" stroke-linejoin="round"/>
      <path d="M128 32 L208 62 V130 C208 177 172 208 128 224 C84 208 48 177 48 130 V62 Z"
            fill="#e2e8f0" stroke="#475569" stroke-width="5"/>
      <path d="M102 192 L110 86 L96 64 L116 74 L128 50 L140 74 L160 64 L146 86 L154 192 Z"
            fill="#0f172a" stroke="#ffffff" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="128" cy="124" r="10" fill="#f8fafc"/>
    </svg>`
};

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

import { EXPANSION_FRANCHISE_TEAMS } from './divisions_rosters.js';

function emblemGraphicSvg(emblem, sec, txt) {
  switch (emblem) {
    case 'rocket':
      return `<path d="M128 42 C142 54 146 74 144 92 L156 104 L142 104 L128 96 L114 104 L100 104 L112 92 C110 74 114 54 128 42 Z" fill="${sec}"/>
              <circle cx="128" cy="72" r="7" fill="${txt}"/>`;
    case 'planet':
      return `<circle cx="128" cy="74" r="19" fill="${sec}"/>
              <ellipse cx="128" cy="74" rx="36" ry="9" transform="rotate(-16 128 74)" fill="none" stroke="${txt}" stroke-width="5"/>`;
    case 'moon':
      return `<path d="M138 48 A24 24 0 1 0 152 90 A19 19 0 1 1 138 48 Z" fill="${sec}"/>
              <circle cx="108" cy="62" r="4" fill="${txt}"/>`;
    case 'alien':
      return `<path d="M128 46 C148 46 156 64 148 84 C142 96 134 102 128 102 C122 102 114 96 108 84 C100 64 108 46 128 46 Z" fill="${sec}"/>
              <ellipse cx="118" cy="74" rx="7" ry="10" transform="rotate(18 118 74)" fill="#090b0f"/>
              <ellipse cx="138" cy="74" rx="7" ry="10" transform="rotate(-18 138 74)" fill="#090b0f"/>`;
    case 'robot':
      return `<line x1="128" y1="42" x2="128" y2="56" stroke="${sec}" stroke-width="5" stroke-linecap="round"/>
              <circle cx="128" cy="40" r="5" fill="${txt}"/>
              <rect x="102" y="56" width="52" height="38" rx="10" fill="${sec}"/>
              <rect x="110" y="66" width="36" height="12" rx="4" fill="#0f172a"/>
              <circle cx="120" cy="72" r="4" fill="${txt}"/><circle cx="136" cy="72" r="4" fill="${txt}"/>`;
    case 'atom':
      return `<ellipse cx="128" cy="74" rx="30" ry="11" transform="rotate(30 128 74)" fill="none" stroke="${sec}" stroke-width="4.5"/>
              <ellipse cx="128" cy="74" rx="30" ry="11" transform="rotate(-30 128 74)" fill="none" stroke="${sec}" stroke-width="4.5"/>
              <circle cx="128" cy="74" r="7" fill="${txt}"/>`;
    case 'starfleet':
      return `<path d="M128 42 L152 102 L128 84 L104 102 Z" fill="${sec}" stroke="${txt}" stroke-width="3" stroke-linejoin="round"/>`;
    case 'klingon':
      return `<path d="M128 40 L138 76 L160 94 L134 90 L128 104 L122 90 L96 94 L118 76 Z" fill="${sec}"/>`;
    case 'borg':
      return `<polygon points="128,44 156,60 156,90 128,104 100,90 100,60" fill="none" stroke="${sec}" stroke-width="6"/>
              <circle cx="128" cy="74" r="10" fill="${sec}"/>`;
    case 'romulan':
      return `<path d="M92 66 Q128 84 164 66 L150 94 Q128 82 106 94 Z" fill="${sec}"/>
              <polygon points="128,46 135,66 128,76 121,66" fill="${txt}"/>`;
    case 'cosmic':
      return `<polygon points="128,42 135,66 160,73 135,80 128,104 121,80 96,73 121,66" fill="${sec}"/>
              <circle cx="128" cy="73" r="6" fill="${txt}"/>`;
    case 'caduceus':
    case 'medical_cross':
      return `<rect x="120" y="48" width="16" height="50" rx="4" fill="${sec}"/>
              <rect x="103" y="65" width="50" height="16" rx="4" fill="${sec}"/>`;
    case 'crown':
      return `<polygon points="98,94 94,58 114,74 128,50 142,74 162,58 158,94" fill="${sec}" stroke="${txt}" stroke-width="3" stroke-linejoin="round"/>`;
    case 'sword':
      return `<line x1="108" y1="94" x2="148" y2="50" stroke="${txt}" stroke-width="8" stroke-linecap="round"/>
              <line x1="106" y1="74" x2="128" y2="96" stroke="${sec}" stroke-width="6" stroke-linecap="round"/>`;
    case 'flame':
      return `<path d="M128 42 C146 60 154 74 146 92 C140 102 116 102 110 92 C102 76 114 60 128 42 Z" fill="${sec}"/>
              <path d="M128 64 C136 74 138 84 134 92 C130 98 122 98 120 90 C118 82 122 74 128 64 Z" fill="${txt}"/>`;
    case 'snowflake':
      return `<g stroke="${sec}" stroke-width="6" stroke-linecap="round">
                <line x1="128" y1="46" x2="128" y2="100"/>
                <line x1="104" y1="59" x2="152" y2="87"/>
                <line x1="152" y1="59" x2="104" y2="87"/>
              </g>`;
    case 'vampire':
      return `<path d="M90 66 C106 54 118 62 128 50 C138 62 150 54 166 66 C152 78 144 90 128 96 C112 90 104 78 90 66 Z" fill="${sec}"/>`;
    case 'lemon':
      return `<ellipse cx="128" cy="74" rx="28" ry="20" fill="${sec}"/>
              <circle cx="98" cy="74" r="5" fill="${sec}"/><circle cx="158" cy="74" r="5" fill="${sec}"/>`;
    case 'wizard':
      return `<polygon points="128,42 150,90 106,90" fill="${sec}"/>
              <ellipse cx="128" cy="90" rx="32" ry="7" fill="${sec}"/>`;
    case 'skull':
      return `<circle cx="128" cy="68" r="20" fill="${sec}"/>
              <rect x="116" y="82" width="24" height="14" rx="3" fill="${sec}"/>
              <circle cx="120" cy="68" r="5" fill="#090b0f"/><circle cx="136" cy="68" r="5" fill="#090b0f"/>`;
    default:
      return `<polygon points="128,50 135,68 154,68 139,79 144,97 128,86 112,97 117,79 102,68 121,68" fill="${sec}"/>`;
  }
}

export function buildProceduralTeamCrestDataUri({ short = 'MEHL', primaryHex = '#2563eb', secondaryHex = '#fbbf24', textHex = '#ffffff', emblem = null }) {
  const abbr = escapeXml(String(short || 'TM').slice(0, 4).toUpperCase());
  const fontSize = abbr.length >= 4 ? 52 : (abbr.length === 3 ? 62 : 74);
  const pri = escapeXml(primaryHex);
  const sec = escapeXml(secondaryHex);
  const txt = escapeXml(textHex);
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
      <path d="M128 14 L226 50 V132 C226 190 183 226 128 244 C73 226 30 190 30 132 V50 Z"
            fill="${sec}" stroke="#ffffff" stroke-width="10" stroke-linejoin="round"/>
      <path d="M128 30 L210 60 V130 C210 178 174 210 128 226 C82 210 46 178 46 130 V60 Z"
            fill="${pri}" stroke="${sec}" stroke-width="6"/>
      ${emblemGraphicSvg(emblem, sec, txt)}
      <text x="128" y="160" text-anchor="middle" dominant-baseline="central"
            font-family="system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
            font-weight="900" font-size="${fontSize}" letter-spacing="2"
            fill="${txt}" stroke="rgba(0,0,0,0.52)" stroke-width="4" paint-order="stroke">${abbr}</text>
    </svg>`;
  return svgToDataUri(svg);
}

// Automatic client-side corner-flood-fill background remover so any square logo
// image with a solid background (e.g. raw WebP/PNG passed dynamically from MEHL)
// becomes a clean die-cut emblem on jerseys and center ice!
function keyOutSolidCornerBgIfOpaque(img) {
  if (typeof document === 'undefined' || !img || !img.naturalWidth) return img;
  try {
    const w = 256;
    const h = 256;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);
    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;

    // Fast path: if corners are already transparent (like our bundled ./logos/*.png or SVGs), return as-is!
    const cornerIndices = [0, (w - 1) * 4, (h - 1) * w * 4, ((h - 1) * w + (w - 1)) * 4];
    if (cornerIndices.some(idx => data[idx + 3] < 240)) {
      return img;
    }

    let br = 0, bg = 0, bb = 0;
    for (const idx of cornerIndices) {
      br += data[idx];
      bg += data[idx + 1];
      bb += data[idx + 2];
    }
    br /= 4; bg /= 4; bb /= 4;

    // Verify all 4 corners share a similar solid background color
    for (const idx of cornerIndices) {
      const cd = Math.hypot(data[idx] - br, data[idx + 1] - bg, data[idx + 2] - bb);
      if (cd > 28) return img;
    }

    const visited = new Uint8Array(w * h);
    const queue = new Int32Array(w * h);
    let qHead = 0, qTail = 0;
    const enqueue = (x, y) => {
      const p = y * w + x;
      if (!visited[p]) {
        visited[p] = 1;
        queue[qTail++] = p;
      }
    };
    for (let x = 0; x < w; x++) { enqueue(x, 0); enqueue(x, h - 1); }
    for (let y = 0; y < h; y++) { enqueue(0, y); enqueue(w - 1, y); }

    const hardT = 34;
    const softT = 48;
    while (qHead < qTail) {
      const p = queue[qHead++];
      const idx = p * 4;
      const dist = Math.hypot(data[idx] - br, data[idx + 1] - bg, data[idx + 2] - bb);
      if (dist <= hardT) {
        data[idx + 3] = 0;
        const x = p % w;
        const y = (p / w) | 0;
        if (x > 0) enqueue(x - 1, y);
        if (x < w - 1) enqueue(x + 1, y);
        if (y > 0) enqueue(x, y - 1);
        if (y < h - 1) enqueue(x, y + 1);
      } else if (dist <= softT) {
        data[idx + 3] = Math.round(255 * (dist - hardT) / (softT - hardT));
      }
    }

    // Draw subtle dark-slate halo onto output canvas so emblem edges pop on any jersey
    const cutCanvas = document.createElement('canvas');
    cutCanvas.width = w;
    cutCanvas.height = h;
    cutCanvas.getContext('2d').putImageData(imgData, 0, 0);

    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.shadowColor = 'rgba(15, 23, 42, 0.9)';
    ctx.shadowBlur = 4;
    ctx.drawImage(cutCanvas, 0, 0);
    ctx.drawImage(cutCanvas, 0, 0);
    ctx.restore();
    // Mark canvas duck-typed like HTMLImageElement (.complete & .naturalWidth) for drawImage()
    c.complete = true;
    c.naturalWidth = w;
    c.naturalHeight = h;
    return c;
  } catch (_) {
    return img;
  }
}

const logoOverrideMap = new Map();

export function registerTeamLogoOverrides(mapObj) {
  if (!mapObj || typeof mapObj !== 'object') return;
  for (const [k, v] of Object.entries(mapObj)) {
    if (k && typeof v === 'string' && v) {
      logoOverrideMap.set(k, v);
      notifyLogoListeners(k);
    }
  }
}

function isNonHierarchicalDoc() {
  if (typeof window === 'undefined' || !window.location) return false;
  const proto = window.location.protocol || '';
  return proto === 'about:' || proto === 'data:' || proto === 'blob:';
}

function resolveRelativeLogoUrl(u) {
  if (!u || typeof u !== 'string') return u;
  if (u.startsWith('data:') || u.startsWith('http://') || u.startsWith('https://')) return u;
  if (u.startsWith('./') && typeof import.meta !== 'undefined' && import.meta.url && /^https?:|^file:/i.test(import.meta.url)) {
    try {
      return new URL(u, import.meta.url).href;
    } catch (_) {
      return u;
    }
  }
  return u;
}

export function getTeamLogoSrc(teamId, palette = null, explicitLogoUrl = null) {
  if (explicitLogoUrl && explicitLogoUrl.startsWith('data:')) {
    return explicitLogoUrl;
  }
  if (logoOverrideMap.has(teamId)) {
    return logoOverrideMap.get(teamId);
  }
  if (!isNonHierarchicalDoc()) {
    // Prefer bundled studio-clean die-cut PNG for the 17 official MEHL franchises unless overridden by a custom data/http URL
    if (BUNDLED_MEHL_LOGO_IDS.has(teamId) && (!explicitLogoUrl || explicitLogoUrl.startsWith('./logos/'))) {
      return resolveRelativeLogoUrl(`./logos/${teamId}.png`);
    }
    if (explicitLogoUrl) return resolveRelativeLogoUrl(explicitLogoUrl);
    if (palette && palette.logoUrl) return resolveRelativeLogoUrl(palette.logoUrl);
  }
  if (BUILTIN_CREST_SVGS[teamId]) {
    return svgToDataUri(BUILTIN_CREST_SVGS[teamId]);
  }
  const expTeam = EXPANSION_FRANCHISE_TEAMS[teamId] || null;
  return buildProceduralTeamCrestDataUri({
    short: (palette && palette.short) || (expTeam && expTeam.short) || String(teamId || 'TM').slice(0, 3).toUpperCase(),
    primaryHex: (palette && palette.hex) || (expTeam && expTeam.color_1) || '#2563eb',
    secondaryHex: (palette && palette.secondaryHex) || (expTeam && expTeam.jersey && expTeam.jersey.secondary) || '#fbbf24',
    textHex: (palette && palette.textHex) || '#ffffff',
    emblem: expTeam ? expTeam.emblem : null
  });
}

export function getTeamLogoImage(teamId, palette = null, explicitLogoUrl = null) {
  if (typeof Image === 'undefined') return null; // Headless Node safety
  const src = getTeamLogoSrc(teamId, palette, explicitLogoUrl);
  const cacheKey = `${teamId}|${src}`;

  if (imageCache.has(cacheKey)) {
    const entry = imageCache.get(cacheKey);
    return entry.ready ? entry.processed : entry.fallbackImg;
  }

  const entry = { img: new Image(), processed: null, ready: false, fallbackImg: null };
  if (!src.startsWith('data:')) {
    entry.img.crossOrigin = 'anonymous';
    const expTeam = EXPANSION_FRANCHISE_TEAMS[teamId] || null;
    const fbSrc = BUILTIN_CREST_SVGS[teamId]
      ? svgToDataUri(BUILTIN_CREST_SVGS[teamId])
      : buildProceduralTeamCrestDataUri({
          short: (palette && palette.short) || (expTeam && expTeam.short) || String(teamId || 'TM').slice(0, 3).toUpperCase(),
          primaryHex: (palette && palette.hex) || (expTeam && expTeam.color_1) || '#2563eb',
          secondaryHex: (palette && palette.secondaryHex) || (expTeam && expTeam.jersey && expTeam.jersey.secondary) || '#fbbf24',
          textHex: (palette && palette.textHex) || '#ffffff',
          emblem: expTeam ? expTeam.emblem : null
        });
    const fb = new Image();
    fb.onload = () => notifyLogoListeners(teamId);
    fb.src = fbSrc;
    entry.fallbackImg = fb;
  }

  entry.img.onload = () => {
    entry.processed = keyOutSolidCornerBgIfOpaque(entry.img);
    entry.ready = true;
    notifyLogoListeners(teamId);
  };
  entry.img.onerror = () => {
    notifyLogoListeners(teamId);
  };
  imageCache.set(cacheKey, entry);
  entry.img.src = src;
  return entry.ready ? entry.processed : entry.fallbackImg;
}
