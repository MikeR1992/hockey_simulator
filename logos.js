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

export function buildProceduralTeamCrestDataUri({ short = 'MEHL', primaryHex = '#2563eb', secondaryHex = '#fbbf24', textHex = '#ffffff' }) {
  const abbr = escapeXml(String(short || 'TM').slice(0, 4).toUpperCase());
  const fontSize = abbr.length >= 4 ? 54 : (abbr.length === 3 ? 64 : 76);
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
      <path d="M128 14 L226 50 V132 C226 190 183 226 128 244 C73 226 30 190 30 132 V50 Z"
            fill="${escapeXml(secondaryHex)}" stroke="#ffffff" stroke-width="10" stroke-linejoin="round"/>
      <path d="M128 30 L210 60 V130 C210 178 174 210 128 226 C82 210 46 178 46 130 V60 Z"
            fill="${escapeXml(primaryHex)}" stroke="${escapeXml(secondaryHex)}" stroke-width="6"/>
      <polygon points="128,50 135,68 154,68 139,79 144,97 128,86 112,97 117,79 102,68 121,68"
               fill="${escapeXml(secondaryHex)}"/>
      <text x="128" y="158" text-anchor="middle" dominant-baseline="central"
            font-family="system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
            font-weight="900" font-size="${fontSize}" letter-spacing="2"
            fill="${escapeXml(textHex)}" stroke="rgba(0,0,0,0.45)" stroke-width="4" paint-order="stroke">${abbr}</text>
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
  return buildProceduralTeamCrestDataUri({
    short: (palette && palette.short) || String(teamId || 'TM').slice(0, 3).toUpperCase(),
    primaryHex: (palette && palette.hex) || '#2563eb',
    secondaryHex: (palette && palette.secondaryHex) || '#fbbf24',
    textHex: (palette && palette.textHex) || '#ffffff'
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
    const fbSrc = BUILTIN_CREST_SVGS[teamId]
      ? svgToDataUri(BUILTIN_CREST_SVGS[teamId])
      : buildProceduralTeamCrestDataUri({
          short: (palette && palette.short) || String(teamId || 'TM').slice(0, 3).toUpperCase(),
          primaryHex: (palette && palette.hex) || '#2563eb',
          secondaryHex: (palette && palette.secondaryHex) || '#fbbf24',
          textHex: (palette && palette.textHex) || '#ffffff'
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
