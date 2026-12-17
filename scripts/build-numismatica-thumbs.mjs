#!/usr/bin/env node
/**
 * Genera miniaturas ligeras (160 px de ancho, AVIF + WebP) para la tabla de
 * fichas por año a partir de las fotos por año verificadas.
 *
 * Uso: npm run photos:thumbs  (node scripts/build-numismatica-thumbs.mjs)
 * Salida: public/images/numismatica/thumbs/<clave>.{avif,webp}
 */
import { mkdirSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const SRC_DIR = join(ROOT, 'public/images/numismatica/anos');
const OUT_DIR = join(ROOT, 'public/images/numismatica/thumbs');
const WIDTH = 160;

mkdirSync(OUT_DIR, { recursive: true });
const sources = readdirSync(SRC_DIR).filter((f) => f.endsWith('.webp')).sort();
const expected = new Set();

for (const file of sources) {
  const key = basename(file, '.webp');
  expected.add(`${key}.avif`);
  expected.add(`${key}.webp`);
  const src = join(SRC_DIR, file);
  const base = sharp(src).resize({ width: WIDTH, withoutEnlargement: true, fit: 'inside' });
  await base.clone().avif({ quality: 45, effort: 4 }).toFile(join(OUT_DIR, `${key}.avif`));
  await base.clone().webp({ quality: 58, effort: 4 }).toFile(join(OUT_DIR, `${key}.webp`));
}

for (const file of existsSync(OUT_DIR) ? readdirSync(OUT_DIR) : []) {
  if (!expected.has(file)) rmSync(join(OUT_DIR, file));
}

// Variantes responsivas (480w / 800w) para las fotos de errores.
const ERR_SRC_DIR = join(ROOT, 'public/images/numismatica/errores');
const ERR_OUT_DIR = join(ERR_SRC_DIR, 'resp');
const ERR_WIDTHS = [480, 800];
mkdirSync(ERR_OUT_DIR, { recursive: true });
const errSources = readdirSync(ERR_SRC_DIR).filter((f) => f.endsWith('.webp')).sort();
const errExpected = new Set();
let errCount = 0;

for (const file of errSources) {
  const key = basename(file, '.webp');
  const src = join(ERR_SRC_DIR, file);
  const meta = await sharp(src).metadata();
  for (const width of ERR_WIDTHS) {
    if (!meta.width || meta.width <= width) continue;
    for (const ext of ['avif', 'webp']) {
      errExpected.add(`${key}-${width}.${ext}`);
    }
    await sharp(src)
      .resize({ width, withoutEnlargement: true })
      .avif({ quality: 48, effort: 4 })
      .toFile(join(ERR_OUT_DIR, `${key}-${width}.avif`));
    await sharp(src)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 68, effort: 4 })
      .toFile(join(ERR_OUT_DIR, `${key}-${width}.webp`));
    errCount += 2;
  }
}

for (const file of existsSync(ERR_OUT_DIR) ? readdirSync(ERR_OUT_DIR) : []) {
  if (!errExpected.has(file)) rmSync(join(ERR_OUT_DIR, file));
}

console.log(
  `Miniaturas generadas: ${sources.length} claves (${sources.length * 2} archivos) en ${OUT_DIR}; ${errCount} variantes responsivas de errores en ${ERR_OUT_DIR}`,
);
