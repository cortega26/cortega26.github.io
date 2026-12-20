// Search Console domain verification helper (no dependencies, Node >=18).
//
// The DNS TXT value is issued by Google when you add a Domain property in
// Search Console — this script cannot invent it. What it does automate:
//
//   node scripts/gsc-verify.mjs            # check-only (default)
//   node scripts/gsc-verify.mjs --apply    # add the TXT via Cloudflare API
//
// Check mode reports: google-site-verification TXT records in public DNS,
// live google*.html verification files from public/, and sitemap reachability.
// Apply mode is idempotent: if a google-site-verification TXT already exists
// it changes nothing. To add one it needs:
//   CLOUDFLARE_API_TOKEN   (Zone > DNS > Edit for tooltician.com)
//   CLOUDFLARE_ZONE_ID     (zone id from the Cloudflare dashboard/overview)
//   GSC_DNS_TXT_VALUE      (the google-site-verification=... value from GSC)
// Pressing "Verify" and submitting the sitemap happen in the GSC web UI —
// there is no supported API for verification.
import { resolveTxt } from 'node:dns/promises';
import { readdirSync, existsSync } from 'node:fs';

const DOMAIN = 'tooltician.com';
const APPLY = process.argv.includes('--apply');

async function dnsTxtValues() {
  const records = await resolveTxt(DOMAIN);
  return records.map((chunks) => chunks.join(''));
}

async function httpStatus(url) {
  try {
    const res = await fetch(url, { redirect: 'follow' });
    return res.status;
  } catch {
    return null;
  }
}

function fail(message) {
  console.error(`\n✗ ${message}`);
  process.exit(1);
}

console.log(`== Search Console verification check: ${DOMAIN} ==\n`);

// 1. DNS TXT
let txtValues = [];
try {
  txtValues = await dnsTxtValues();
} catch (err) {
  fail(`No se pudo consultar el DNS público (${err.code ?? err.message}). Revisa tu conexión o usa: dig +short TXT ${DOMAIN}`);
}
const gscTxt = txtValues.filter((v) => v.startsWith('google-site-verification='));
if (gscTxt.length > 0) {
  console.log('✓ TXT google-site-verification ya existe en DNS:');
  for (const v of gscTxt) console.log(`  ${v}`);
} else {
  console.log('✗ No hay TXT google-site-verification en el DNS público.');
}

// 2. HTML verification files
const publicDir = new URL('../public/', import.meta.url).pathname;
const htmlFiles = existsSync(publicDir)
  ? readdirSync(publicDir).filter((f) => /^google.*\.html$/.test(f))
  : [];
for (const file of htmlFiles) {
  const status = await httpStatus(`https://${DOMAIN}/${file}`);
  console.log(`${status === 200 ? '✓' : '✗'} https://${DOMAIN}/${file} -> ${status ?? 'sin respuesta'}`);
}
if (htmlFiles.length === 0) console.log('· Sin archivos google*.html en public/ (método TXT alcanza).');

// 3. Sitemap
const sitemapStatus = await httpStatus(`https://${DOMAIN}/sitemap-index.xml`);
console.log(`${sitemapStatus === 200 ? '✓' : '✗'} https://${DOMAIN}/sitemap-index.xml -> ${sitemapStatus ?? 'sin respuesta'}`);

if (!APPLY) {
  console.log('\n== Qué sigue (manual, en Search Console) ==');
  if (gscTxt.length > 0) {
    console.log('1. search.google.com/search-console -> Añadir propiedad -> Dominio -> tooltician.com');
    console.log('2. GSC puede mostrar el TXT ya detectado: pulsa "Verificar". Si la propiedad ya existe, entra a ella directamente.');
    console.log('   (El valor ya está en DNS; no agregues otro registro.)');
  } else {
    console.log('1. search.google.com/search-console -> Añadir propiedad -> Dominio -> tooltician.com');
    console.log('2. Copia el valor google-site-verification=... que entrega GSC y re-ejecuta con --apply (ver cabecera).');
    console.log('3. Pulsa "Verificar" en GSC.');
  }
  const sitemapStep = gscTxt.length > 0 ? 3 : 4;
  console.log(`${sitemapStep}. Panel Sitemaps -> enviar: sitemap-index.xml`);
  console.log(`${sitemapStep + 1}. Tras desplegar las guías nuevas: URL Inspection por URL -> "Solicitar indexación".`);
  process.exit(gscTxt.length > 0 ? 0 : 2);
}

// --apply: idempotent TXT creation via Cloudflare API
if (gscTxt.length > 0) {
  console.log('\n✓ --apply: ya existe el TXT, no se hizo ningún cambio en DNS.');
  process.exit(0);
}
const token = process.env.CLOUDFLARE_API_TOKEN;
const zoneId = process.env.CLOUDFLARE_ZONE_ID;
const value =
  process.env.GSC_DNS_TXT_VALUE ??
  fail('Falta GSC_DNS_TXT_VALUE (el valor google-site-verification=... que entrega Search Console).');
if (!token) fail('Falta CLOUDFLARE_API_TOKEN (permiso Zone DNS Edit para tooltician.com).');
if (!zoneId) fail('Falta CLOUDFLARE_ZONE_ID (Overview de la zona en el dashboard de Cloudflare).');

const res = await fetch(`https://api.cloudflare.com/client/v4/zones/${zoneId}/dns_records`, {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({ type: 'TXT', name: '@', content: value, ttl: 300 }),
});
const payload = await res.json().catch(() => ({}));
if (!res.ok || payload.success !== true) {
  fail(`Cloudflare API rechazó la creación (${res.status}): ${JSON.stringify(payload.errors ?? payload).slice(0, 300)}`);
}
console.log(`\n✓ TXT creado en Cloudflare para ${DOMAIN} (id ${payload.result?.id}).`);
console.log('  Espera la propagación (TTL 300) y pulsa "Verificar" en Search Console.');
