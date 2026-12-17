#!/usr/bin/env node
/**
 * Numismática de Chile — regenerates the per-type coin photos.
 *
 * Source of truth for the photos is World Coins Catalog (Foronum); the site's
 * own files in `public/images/numismatica/tipos/` had been re-encoded with
 * broken alpha (dark halos / blocky edges). This script downloads the clean
 * originals from each type's `sourceUrl` page, cleans the alpha, removes the
 * red inspection ellipse from the CHIIE source photo (inpainting + texture
 * transfer; the "CHIIE" lettering itself is preserved) and re-encodes both
 * AVIF and WebP with high-quality alpha.
 *
 * Usage:
 *   node scripts/sync-numismatica-photos.mjs           # download + rebuild
 *   node scripts/sync-numismatica-photos.mjs --check   # audit committed files (no network)
 *   node scripts/sync-numismatica-photos.mjs --only <wcSlug>
 *
 * Downloaded originals are cached in the OS temp directory; pass --refresh to
 * bypass the cache. Requires the `sharp` devDependency.
 */
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { denominations } from '../src/data/numismatica.ts';

const ROOT = new URL('..', import.meta.url).pathname.replace(/\/$/, '');
const OUT_DIR = join(ROOT, 'public/images/numismatica/tipos');
const CACHE_DIR = join(tmpdir(), 'tooltician-numismatica-photos');
const CHIIE_SLUG = '6853-50-pesos-error-chiie';
const CHIIE_SOURCE_PAGE = 'https://www.worldcoinscatalog.com/chile/6853-50-pesos-error-chiie';

const ARGS = new Set(process.argv.slice(2));
const CHECK_ONLY = ARGS.has('--check');
const REFRESH = ARGS.has('--refresh');
const ONLY = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1] : null;

/**
 * Alpha invariants for the committed files. The clean Foronum cutouts have
 * ~4-5% boundary pixels; the damaged re-encodes had 7-12% plus stray specks.
 * Thresholds leave headroom for codec differences while catching regressions.
 */
const LIMITS = {
  alphaFloor: 16,
  webpMaxSemiRatio: 0.05,
  avifMaxSemiRatio: 0.07,
  minComponentArea: 64,
  maxComponents: 4,
};

function sources() {
  const map = new Map();
  for (const d of denominations) {
    for (const t of d.types) map.set(t.wcSlug, t.sourceUrl);
  }
  map.set(CHIIE_SLUG, CHIIE_SOURCE_PAGE);
  return map;
}

async function fetchWithRetry(url, asBuffer = false) {
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; ToolticianCatalogBot/1.0)' },
        signal: AbortSignal.timeout(30000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return asBuffer ? Buffer.from(await res.arrayBuffer()) : await res.text();
    } catch (err) {
      lastError = err;
      await new Promise((r) => setTimeout(r, 600 * attempt));
    }
  }
  throw new Error(`No se pudo descargar ${url}: ${lastError?.message}`);
}

async function originalFor(slug, pageUrl) {
  mkdirSync(CACHE_DIR, { recursive: true });
  const cached = join(CACHE_DIR, `${slug}.webp`);
  if (!REFRESH && existsSync(cached)) return cached;

  const htmlPath = join(CACHE_DIR, `${slug}.html`);
  let html;
  if (!REFRESH && existsSync(htmlPath)) {
    html = readFileSync(htmlPath, 'utf8');
  } else {
    html = await fetchWithRetry(pageUrl);
    writeFileSync(htmlPath, html);
  }

  const urls = [...html.matchAll(/https:\/\/www\.foronum\.com\/img\/monedas\/chile\/[^"'\s<>#]+\.webp/g)].map((m) => m[0]);
  const imgUrl = urls[0];
  if (!imgUrl) throw new Error(`No se encontró la imagen de Foronum en ${pageUrl}`);
  const buf = await fetchWithRetry(imgUrl, true);
  writeFileSync(cached, buf);
  await new Promise((r) => setTimeout(r, 250));
  return cached;
}

/**
 * Removes the faint alpha-1..11 fringe of the source cutouts (invisible on the
 * plate, but codecs turn it into alpha noise) and clears RGB under fully
 * transparent pixels so scalers never bleed hidden colour into the edge.
 */
function normalizeAlpha(rgba, width, height) {
  let cleared = 0;
  for (let i = 0; i < width * height; i++) {
    const a = rgba[i * 4 + 3];
    if (a === 0) {
      rgba[i * 4] = 0;
      rgba[i * 4 + 1] = 0;
      rgba[i * 4 + 2] = 0;
    } else if (a < LIMITS.alphaFloor) {
      rgba[i * 4] = 0;
      rgba[i * 4 + 1] = 0;
      rgba[i * 4 + 2] = 0;
      rgba[i * 4 + 3] = 0;
      cleared++;
    }
  }
  return cleared;
}

/** Removes tiny disconnected alpha islands left over from source cutouts. */
function cleanTinyAlphaIslands(rgba, width, height) {
  const visited = new Uint8Array(width * height);
  const stackX = new Int32Array(width * height);
  const stackY = new Int32Array(width * height);
  let removed = 0;
  const minAlpha = LIMITS.alphaFloor;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const start = y * width + x;
      if (visited[start] || rgba[start * 4 + 3] < minAlpha) continue;
      let top = 0;
      let count = 0;
      stackX[top] = x;
      stackY[top] = y;
      top++;
      visited[start] = 1;
      const pixels = [];
      while (top > 0) {
        top--;
        const cx = stackX[top];
        const cy = stackY[top];
        pixels.push(cy * width + cx);
        count++;
        const neighbors = [cx - 1, cy, cx + 1, cy, cx, cy - 1, cx, cy + 1];
        for (let i = 0; i < 8; i += 2) {
          const nx = neighbors[i];
          const ny = neighbors[i + 1];
          if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
          const idx = ny * width + nx;
          if (!visited[idx] && rgba[idx * 4 + 3] >= minAlpha) {
            visited[idx] = 1;
            stackX[top] = nx;
            stackY[top] = ny;
            top++;
          }
        }
      }
      if (count < LIMITS.minComponentArea) {
        for (const idx of pixels) {
          rgba[idx * 4] = 0;
          rgba[idx * 4 + 1] = 0;
          rgba[idx * 4 + 2] = 0;
          rgba[idx * 4 + 3] = 0;
          removed++;
        }
      }
    }
  }
  return removed;
}

/**
 * The Foronum CHIIE variety photo has a red inspection ellipse drawn around
 * the error lettering. Remove only the ellipse pixels (the obverse "CHIIE"
 * letters stay intact): harmonic fill for tone + high-frequency texture
 * copied from 46 px to the left of the same obverse field.
 */
function removeChiieRedEllipse(rgba, width, height) {
  const x0 = 225;
  const x1 = 295;
  const y0 = 70;
  const y1 = 210;
  const isRed = (i) => {
    const r = rgba[i * 4];
    const g = rgba[i * 4 + 1];
    const b = rgba[i * 4 + 2];
    const a = rgba[i * 4 + 3];
    return r - g > 50 && r - b > 28 && r > 120 && a > 60;
  };

  const mask = new Uint8Array(width * height);
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const idx = y * width + x;
      if (isRed(idx)) mask[idx] = 1;
    }
  }
  // Dilate 1 px (4-neighbour cross), same as scipy.ndimage.binary_dilation(iterations=1).
  const dilated = new Uint8Array(mask);
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const idx = y * width + x;
      if (mask[idx]) continue;
      if (
        (x > 0 && mask[idx - 1]) ||
        (x < width - 1 && mask[idx + 1]) ||
        (y > 0 && mask[idx - width]) ||
        (y < height - 1 && mask[idx + width])
      ) {
        if (rgba[idx * 4 + 3] > 10) dilated[idx] = 1;
      }
    }
  }

  const masked = [];
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const idx = y * width + x;
      if (dilated[idx] && rgba[idx * 4 + 3] > 10) masked.push({ idx, x, y });
    }
  }
  if (masked.length === 0) return 0;

  const orig = new Float32Array(width * height * 3);
  for (let i = 0; i < width * height; i++) {
    orig[i * 3] = rgba[i * 4];
    orig[i * 3 + 1] = rgba[i * 4 + 1];
    orig[i * 3 + 2] = rgba[i * 4 + 2];
  }

  // 1) Harmonic fill of the mask (Jacobi relaxation, fast enough on ~2.5k px).
  const filled = new Float32Array(orig);
  const ring = [];
  for (const { x, y, idx } of masked) {
    const ns = [idx - 1, idx + 1, idx - width, idx + width];
    if (ns.some((n) => !dilated[n])) ring.push(idx);
  }
  const init = [0, 0, 0];
  for (const idx of ring) {
    init[0] += orig[idx * 3];
    init[1] += orig[idx * 3 + 1];
    init[2] += orig[idx * 3 + 2];
  }
  for (let c = 0; c < 3; c++) init[c] /= Math.max(1, ring.length);
  for (const { idx } of masked) {
    filled[idx * 3] = init[0];
    filled[idx * 3 + 1] = init[1];
    filled[idx * 3 + 2] = init[2];
  }
  for (let iter = 0; iter < 500; iter++) {
    for (const { idx } of masked) {
      const a = (idx - 1) * 3;
      const b = (idx + 1) * 3;
      const c = (idx - width) * 3;
      const d = (idx + width) * 3;
      const t = idx * 3;
      filled[t] = (filled[a] + filled[b] + filled[c] + filled[d]) * 0.25;
      filled[t + 1] = (filled[a + 1] + filled[b + 1] + filled[c + 1] + filled[d + 1]) * 0.25;
      filled[t + 2] = (filled[a + 2] + filled[b + 2] + filled[c + 2] + filled[d + 2]) * 0.25;
    }
  }

  // 2) High-frequency texture from 46 px to the left (sigma=1.3 Gaussian high-pass).
  const sigma = 1.3;
  const radius = 4;
  const kernel = [];
  let sum = 0;
  for (let k = -radius; k <= radius; k++) {
    const v = Math.exp(-(k * k) / (2 * sigma * sigma));
    kernel.push(v);
    sum += v;
  }
  for (let k = 0; k < kernel.length; k++) kernel[k] /= sum;
  const blur = new Float32Array(orig.length);
  const tmp = new Float32Array(orig.length);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      for (let c = 0; c < 3; c++) {
        let acc = 0;
        for (let k = -radius; k <= radius; k++) {
          const sx = Math.min(width - 1, Math.max(0, x + k));
          acc += orig[(y * width + sx) * 3 + c] * kernel[k + radius];
        }
        tmp[(y * width + x) * 3 + c] = acc;
      }
    }
  }
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      for (let c = 0; c < 3; c++) {
        let acc = 0;
        for (let k = -radius; k <= radius; k++) {
          const sy = Math.min(height - 1, Math.max(0, y + k));
          acc += tmp[(sy * width + x) * 3 + c] * kernel[k + radius];
        }
        blur[(y * width + x) * 3 + c] = acc;
      }
    }
  }

  for (const { idx, x } of masked) {
    const donor = idx - 46; // x-46 falls on clean obverse field for the whole ellipse
    for (let c = 0; c < 3; c++) {
      const texture = orig[donor * 3 + c] - blur[donor * 3 + c];
      const value = Math.round(filled[idx * 3 + c] + texture);
      rgba[idx * 4 + c] = Math.min(255, Math.max(0, value));
    }
  }
  return masked.length;
}

async function syncOne(slug, pageUrl) {
  const srcPath = await originalFor(slug, pageUrl);
  const { data, info } = await sharp(srcPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const width = info.width;
  const height = info.height;
  const rgba = Buffer.from(data); // copy, we mutate
  const cleared = normalizeAlpha(rgba, width, height);
  const removed = cleanTinyAlphaIslands(rgba, width, height);
  const inpainted = slug === CHIIE_SLUG ? removeChiieRedEllipse(rgba, width, height) : 0;

  const webpPath = join(OUT_DIR, `${slug}.webp`);
  const avifPath = join(OUT_DIR, `${slug}.avif`);
  const raw = { raw: { width, height, channels: 4 } };
  await sharp(rgba, raw)
    .webp({ quality: 88, alphaQuality: 100, effort: 6, smartSubsample: true })
    .toFile(webpPath);
  await sharp(rgba, raw)
    .avif({ quality: 58, effort: 6, chromaSubsampling: '4:4:4', alphaQuality: 100 })
    .toFile(avifPath);
  return {
    slug,
    width,
    height,
    cleared,
    removed,
    inpainted,
    webpBytes: statSync(webpPath).size,
    avifBytes: statSync(avifPath).size,
  };
}

async function statsFor(path) {
  const meta = await sharp(path).metadata();
  const { data, info } = await sharp(path).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  let semi = 0;
  let opaque = 0;
  let nonZero = 0;
  const visited = new Uint8Array(width * height);
  const areas = [];
  const stack = [];
  for (let i = 0; i < width * height; i++) {
    const a = data[i * 4 + 3];
    if (a > 0) nonZero++;
    if (a > 0 && a < 255) semi++;
    if (a === 255) opaque++;
  }
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const start = y * width + x;
      if (visited[start] || data[start * 4 + 3] < LIMITS.alphaFloor) continue;
      let top = 0;
      stack[top++] = start;
      visited[start] = 1;
      let area = 0;
      while (top > 0) {
        const idx = stack[--top];
        area++;
        const cx = idx % width;
        const cy = (idx / width) | 0;
        const ns = [];
        if (cx > 0) ns.push(idx - 1);
        if (cx < width - 1) ns.push(idx + 1);
        if (cy > 0) ns.push(idx - width);
        if (cy < height - 1) ns.push(idx + width);
        for (const n of ns) {
          if (!visited[n] && data[n * 4 + 3] >= LIMITS.alphaFloor) {
            visited[n] = 1;
            stack[top++] = n;
          }
        }
      }
      areas.push(area);
    }
  }
  return {
    width: meta.width,
    height: meta.height,
    hasAlpha: !!meta.hasAlpha,
    semiRatio: semi / (width * height),
    opaqueRatio: opaque / (width * height),
    nonZero,
    components: areas.sort((a, b) => b - a),
  };
}

async function checkOne(slug) {
  const errors = [];
  const webpPath = join(OUT_DIR, `${slug}.webp`);
  const avifPath = join(OUT_DIR, `${slug}.avif`);
  if (!existsSync(webpPath)) errors.push(`falta ${slug}.webp`);
  if (!existsSync(avifPath)) errors.push(`falta ${slug}.avif`);
  if (errors.length) return errors;
  const webp = await statsFor(webpPath);
  const avif = await statsFor(avifPath);
  for (const [label, st, maxSemi] of [
    ['webp', webp, LIMITS.webpMaxSemiRatio],
    ['avif', avif, LIMITS.avifMaxSemiRatio],
  ]) {
    if (!st.hasAlpha) errors.push(`${slug}.${label}: sin canal alfa`);
    if (st.components.length < 2) errors.push(`${slug}.${label}: se esperaban 2 monedas (componentes: ${st.components.length})`);
    if (st.components.length > LIMITS.maxComponents) errors.push(`${slug}.${label}: demasiados componentes (${st.components.length})`);
    const tiny = st.components.filter((a) => a < LIMITS.minComponentArea);
    if (tiny.length) errors.push(`${slug}.${label}: ${tiny.length} isla(s) de alfa < ${LIMITS.minComponentArea}px`);
    if (st.semiRatio > maxSemi) errors.push(`${slug}.${label}: borde semitransparente ${(st.semiRatio * 100).toFixed(1)}% > ${(maxSemi * 100).toFixed(0)}%`);
  }
  if (webp.width !== avif.width || webp.height !== avif.height) {
    errors.push(`${slug}: dimensiones AVIF ${avif.width}x${avif.height} != WebP ${webp.width}x${webp.height}`);
  }
  if (slug === CHIIE_SLUG) {
    // The red ellipse must be gone from the obverse (ROI, decoded WebP).
    const { data, info } = await sharp(webpPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    let red = 0;
    for (let y = 70; y < 210; y++) {
      for (let x = 225; x < 295; x++) {
        const i = (y * info.width + x) * 4;
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        if (r - g > 60 && r - b > 35 && r > 140 && data[i + 3] > 100) red++;
      }
    }
    if (red > 10) errors.push(`${slug}: quedan ${red} píxeles rojos del óvalo de inspección`);
  }
  return errors;
}

const map = sources();
if (ONLY && !map.has(ONLY)) {
  console.error(`wcSlug desconocido: ${ONLY}`);
  process.exit(1);
}
if (!CHECK_ONLY) mkdirSync(OUT_DIR, { recursive: true });

if (CHECK_ONLY) {
  console.log('── Numismática: QA de fotos por tipo');
  let failures = 0;
  for (const slug of map.keys()) {
    const errors = await checkOne(slug);
    if (errors.length) {
      failures++;
      console.error(`  ✗ ${slug}`);
      for (const e of errors) console.error(`      → ${e}`);
    } else {
      console.log(`  ✓ ${slug}`);
    }
  }
  console.log(`\n${map.size - failures}/${map.size} pares AVIF+WebP verificados`);
  if (failures) process.exit(1);
} else {
  const entries = [...map.entries()].filter(([slug]) => !ONLY || slug === ONLY);
  console.log(`── Numismática: sincronizando ${entries.length} par(es) de fotos`);
  let totalW = 0;
  let totalA = 0;
  for (const [slug, pageUrl] of entries) {
    const r = await syncOne(slug, pageUrl);
    totalW += r.webpBytes;
    totalA += r.avifBytes;
    const extras = [
      r.cleared ? `${r.cleared}px de alfa < ${LIMITS.alphaFloor} limpiados` : '',
      r.removed ? `${r.removed}px de islas alfa` : '',
      r.inpainted ? `óvalo rojo eliminado (${r.inpainted}px)` : '',
    ].filter(Boolean).join(' · ');
    console.log(`  ✓ ${slug} ${r.width}x${r.height} · WebP ${(r.webpBytes / 1024).toFixed(1)} KB · AVIF ${(r.avifBytes / 1024).toFixed(1)} KB${extras ? ' · ' + extras : ''}`);
  }
  if (!ONLY) {
    console.log(`\nTotal: ${(totalW / 1024).toFixed(0)} KB WebP + ${(totalA / 1024).toFixed(0)} KB AVIF`);
    const failures = [];
    for (const slug of map.keys()) {
      const errors = await checkOne(slug);
      if (errors.length) failures.push({ slug, errors });
    }
    if (failures.length) {
      for (const { slug, errors } of failures) {
        console.error(`  ✗ ${slug}`);
        for (const e of errors) console.error(`      → ${e}`);
      }
      process.exit(1);
    }
    console.log(`QA: ${map.size}/${map.size} pares verificados`);
  }
}
