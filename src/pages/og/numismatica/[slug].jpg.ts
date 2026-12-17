import type { APIRoute, GetStaticPaths } from 'astro';
import { join } from 'node:path';
import sharp from 'sharp';
import {
  chiieValueForYear,
  coinYearEntries,
  denominations,
  formatCLPApprox,
  formatMintage,
  mintageSourceFor,
  PRICE_REF_DATE,
  typePhotos,
  usdToClpRef,
  valueTier,
  valueTierFromUsd,
  yearPhotos,
} from '../../../data/numismatica';

interface OgCard {
  slug: string;
  kicker: string;
  title: string;
  lines: string[];
  image: string;
  edition?: string;
}

const fallbackTypePhoto = typePhotos['341-500-pesos-cardinal-raul-silva-henriquez'];
function tp(slug: string): string {
  const path = typePhotos[slug] ?? fallbackTypePhoto;
  if (!path) throw new Error(`Missing type photo: ${slug}`);
  return path;
}

const ROOT = process.cwd();
const W = 1200;
const H = 630;

function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function wrapLines(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word.length > maxChars ? `${word.slice(0, maxChars - 1)}…` : word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

const imageCache = new Map<string, Promise<{ uri: string; width: number; height: number }>>();

async function loadImage(publicPath: string) {
  let pending = imageCache.get(publicPath);
  if (pending) return pending;
  pending = (async () => {
    const file = join(ROOT, 'public', publicPath.replace(/^\//, ''));
    const meta = await sharp(file).metadata();
    const png = await sharp(file)
      .resize({ width: 560, withoutEnlargement: true })
      .png()
      .toBuffer();
    return {
      uri: `data:image/png;base64,${png.toString('base64')}`,
      width: meta.width ?? 560,
      height: meta.height ?? 315,
    };
  })();
  imageCache.set(publicPath, pending);
  return pending;
}

async function renderCard(card: OgCard): Promise<Buffer> {
  const img = await loadImage(card.image);
  const wide = img.width / img.height > 1.45;
  const plate = wide
    ? { x: 700, y: 168, w: 430, h: 294 }
    : { x: 700, y: 112, w: 430, h: 408 };
  const pad = 20;
  const box = { x: plate.x + pad, y: plate.y + pad, w: plate.w - pad * 2, h: plate.h - pad * 2 };
  const scale = Math.min(box.w / img.width, box.h / img.height);
  const iw = Math.round(img.width * scale);
  const ih = Math.round(img.height * scale);
  const ix = box.x + Math.round((box.w - iw) / 2);
  const iy = box.y + Math.round((box.h - ih) / 2);

  const titleLines = wrapLines(card.title, 15).slice(0, 3);
  const titleSize = titleLines.length >= 3 ? 56 : 64;
  const titleLead = Math.round(titleSize * 1.06);
  const kickerY = 156;
  const titleStartY = kickerY + 78;
  let y = titleStartY + (titleLines.length - 1) * titleLead + 54;

  const subLines: string[] = [];
  for (const raw of card.lines) {
    const wrapped = wrapLines(raw, 36);
    subLines.push(...wrapped.slice(0, 3));
  }
  const maxSubLines = Math.max(0, Math.floor((552 - y) / 34) + 1);
  const visibleSub = subLines.slice(0, Math.max(1, maxSubLines));
  const titleSvg = titleLines
    .map(
      (line, i) =>
        `<text x="64" y="${titleStartY + i * titleLead}" font-family="DejaVu Sans, Liberation Sans, Arial, sans-serif" font-size="${titleSize}" font-weight="800" letter-spacing="-2" fill="#f3f6fa">${esc(line)}</text>`,
    )
    .join('');
  const subSvg = visibleSub
    .map(
      (line, i) =>
        `<text x="64" y="${y + i * 34}" font-family="DejaVu Sans, Liberation Sans, Arial, sans-serif" font-size="26" font-weight="500" fill="#b8c4d6">${esc(line)}</text>`,
    )
    .join('');
  const edition = (card.edition ?? PRICE_REF_DATE).toUpperCase();

  const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0d1528"/>
      <stop offset="1" stop-color="#080d18"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.82" cy="0.32" r="0.55">
      <stop offset="0" stop-color="#d4ae54" stop-opacity="0.24"/>
      <stop offset="1" stop-color="#d4ae54" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M48 0H0V48" fill="none" stroke="#cbd5e1" stroke-opacity="0.055"/>
    </pattern>
    <clipPath id="plateClip"><rect x="${plate.x}" y="${plate.y}" width="${plate.w}" height="${plate.h}" rx="14"/></clipPath>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  <rect width="${W}" height="${H}" fill="url(#grid)"/>
  <rect x="0" y="0" width="${W}" height="6" fill="#d4ae54"/>
  <text x="64" y="72" font-family="DejaVu Sans Mono, Liberation Mono, monospace" font-size="19" font-weight="700" letter-spacing="2.5" fill="#d4ae54">TOOLTICIAN</text>
  <text x="196" y="72" font-family="DejaVu Sans Mono, Liberation Mono, monospace" font-size="17" letter-spacing="1.8" fill="#93a4bd">/ NUMISMÁTICA DE CHILE</text>
  <text x="1136" y="72" text-anchor="end" font-family="DejaVu Sans Mono, Liberation Mono, monospace" font-size="15" letter-spacing="1.6" fill="#93a4bd">${esc(edition)}</text>
  <line x1="64" y1="96" x2="1136" y2="96" stroke="#cbd5e1" stroke-opacity="0.18"/>
  <text x="64" y="${kickerY}" font-family="DejaVu Sans Mono, Liberation Mono, monospace" font-size="19" font-weight="700" letter-spacing="2.2" fill="#d4ae54">${esc(card.kicker.toUpperCase())}</text>
  ${titleSvg}
  ${subSvg}
  <rect x="${plate.x}" y="${plate.y}" width="${plate.w}" height="${plate.h}" rx="14" fill="#f7f4ec" stroke="#d4ae54" stroke-opacity="0.45" stroke-width="2" clip-path="url(#plateClip)"/>
  <image x="${ix}" y="${iy}" width="${iw}" height="${ih}" href="${img.uri}" preserveAspectRatio="xMidYMid meet"/>
  <line x1="64" y1="566" x2="1136" y2="566" stroke="#cbd5e1" stroke-opacity="0.18"/>
  <text x="64" y="602" font-family="DejaVu Sans Mono, Liberation Mono, monospace" font-size="17" letter-spacing="1.2" fill="#93a4bd">tooltician.com/es/numismatica</text>
  <text x="1136" y="602" text-anchor="end" font-family="DejaVu Sans Mono, Liberation Mono, monospace" font-size="16" letter-spacing="1.4" fill="#d4ae54">CATÁLOGO · CHILE</text>
</svg>`;

  return sharp(Buffer.from(svg, 'utf8')).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
}

export const getStaticPaths: GetStaticPaths = () => {
  const entries = coinYearEntries();
  const cards: { params: { slug: string }; props: { card: OgCard } }[] = [];
  const add = (card: OgCard) => cards.push({ params: { slug: card.slug }, props: { card } });

  add({
    slug: 'hub',
    kicker: 'Catálogo numismático',
    title: '¿Esta moneda vale algo?',
    lines: [
      'Revisa el año, la acuñación y el estado.',
      `${entries.length} fichas por año · ${denominations.reduce((n, d) => n + d.types.length, 0)} tipos de cuño · 1975–2025`,
    ],
    image: tp('29216-100-pesos-100-years-of-the-central-bank-of-chile'),
  });

  const sectionCards: OgCard[] = [
    {
      slug: 'identificar',
      kicker: 'Identificador',
      title: '¿Qué moneda tengo?',
      lines: ['Color, tamaño y motivo para acotar el tipo.', 'Después confirma el año y abre su ficha.'],
      image: tp('342-100-pesos'),
    },
    {
      slug: 'errores',
      kicker: 'Guía de errores',
      title: 'Errores en monedas chilenas',
      lines: ['CHIIE, dobles cuños, cospeles recortados…', 'Y cómo distinguir un error real del desgaste.'],
      image: tp('6853-50-pesos-error-chiie'),
    },
    {
      slug: 'conservacion',
      kicker: 'Conservación',
      title: 'Estados de conservación',
      lines: ['De muy circulada a UNC y Proof.', 'Por qué la misma moneda vale distinto según su estado.'],
      image: tp('342-100-pesos'),
    },
    {
      slug: 'glosario',
      kicker: 'Glosario',
      title: 'Glosario numismático',
      lines: ['UNC, XF, VF, Proof, canto, ceca, módulo…', 'Las palabras para leer una ficha y una moneda.'],
      image: tp('29216-100-pesos-100-years-of-the-central-bank-of-chile'),
    },
    {
      slug: 'metodologia',
      kicker: 'Metodología',
      title: 'Fuentes, valores y límites',
      lines: ['De dónde salen los datos y su fecha.', 'Valores referenciales de catálogo, no tasaciones.'],
      image: tp('29216-100-pesos-100-years-of-the-central-bank-of-chile'),
    },
  ];
  for (const card of sectionCards) add(card);

  for (const d of denominations) {
    const dEntries = entries.filter((e) => e.denomination.slug === d.slug);
    const years = [...new Set(d.types.flatMap((t) => t.years.map((y) => y.year)))].sort((a, b) => a - b);
    const rep =
      (d.slug === '100-pesos' ? d.types.find((t) => t.wcSlug === '342-100-pesos') : undefined) ??
      d.types[d.types.length - 1]!;
    const known = dEntries.filter((e) => e.years.some((y) => y.mintage !== null)).length;
    add({
      slug: d.slug,
      kicker: 'Denominación',
      title: `${d.label} — ${d.name}`,
      lines: [
        `${years[0]}–${years[years.length - 1]} · ${dEntries.length} fichas · ${d.types.length} ${d.types.length === 1 ? 'tipo' : 'tipos'}`,
        known > 0
          ? `Acuñación publicada en ${known} de ${dEntries.length} fichas.`
          : 'Ninguna fuente consultada publica acuñación de esta denominación.',
      ],
      image: tp(rep.wcSlug),
    });
  }

  for (const entry of entries) {
    const { denomination: d, year, years, variants } = entry;
    const tier = valueTier(entry);
    let bestUsd: number | null = null;
    let mintage: number | null = null;
    let officialMintageLabel: string | null = null;
    for (let i = 0; i < years.length; i++) {
      const row = years[i]!;
      if (row.uncRefUSD !== null && (bestUsd === null || row.uncRefUSD > bestUsd)) bestUsd = row.uncRefUSD;
      if (row.mintage !== null && (mintage === null || row.mintage > mintage)) {
        mintage = row.mintage;
        const variant = variants[i] ?? variants[0];
        const src = variant ? mintageSourceFor(variant, row) : null;
        officialMintageLabel = src && src.id !== 'wcc' ? src.shortLabel : null;
      }
    }
    const bestClp = usdToClpRef(bestUsd);
    const refLine = bestClp !== null ? `Ref. catálogo UNC ${formatCLPApprox(bestClp)}` : 'Sin valor referencial en la fuente';
    const mintageLine =
      mintage !== null
        ? `Acuñación: ${formatMintage(mintage)}${officialMintageLabel ? ` (${officialMintageLabel})` : ''}`
        : 'Acuñación sin dato en la fuente';
    const chiieVal = d.slug === '50-pesos' ? chiieValueForYear(year) : null;
    let lines: string[];
    let image: string;
    if (chiieVal) {
      const clp = usdToClpRef(chiieVal.uncRefUSD);
      const chiieTier = valueTierFromUsd(chiieVal.uncRefUSD, d.value);
      lines = [
        `Tipo común: ${tier.label}`,
        `Error CHIIE: ${chiieTier.label} · UNC ${formatCLPApprox(clp)}`,
      ];
      image = tp('6853-50-pesos-error-chiie');
    } else {
      lines = [tier.label, mintageLine, refLine];
      image = yearPhotos[`${d.slug}-${year}`] ?? tp(variants[0]?.wcSlug ?? '');
    }
    add({
      slug: `${d.slug}-${year}`,
      kicker: `Ficha de año · ${year}`,
      title: `${d.label} de ${year}`,
      lines,
      image,
    });
  }

  return cards;
};

export const GET: APIRoute = async ({ props }) => {
  const png = await renderCard((props as { card: OgCard }).card);
  return new Response(new Uint8Array(png), {
    headers: {
      'Content-Type': 'image/jpeg',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
};
