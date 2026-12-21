// Capa de servicio: TODAS las llamadas a fuentes externas pasan por este módulo.
// Si mañana cambia una fuente, solo se toca este archivo.
//
// Fuentes: iNaturalist (taxonomía, nombres, fotos), GBIF (UICN, mapa, nombre con autor),
// Wikipedia (descripción), Wikidata (datos físicos), Wikimedia Commons y GBIF (fotos de reserva).

import { CONFIG } from './config.js?v=20261221v';
import { cacheGet, cacheSet } from './cache.js?v=20261221v';
import { sleep, licenseLabel, licenseUrl } from './util.js?v=20261221v';

const INAT = 'https://api.inaturalist.org/v1';
const GBIF = 'https://api.gbif.org/v1';
const DAY = 864e5;

// ---------- Cola por servidor (throttling) ----------
const queues = {};
function waitTurn(host, spacingMs) {
  const q = queues[host] || (queues[host] = { last: 0, chain: Promise.resolve() });
  const turn = q.chain.then(async () => {
    const wait = q.last + spacingMs - Date.now();
    if (wait > 0) await sleep(wait);
    q.last = Date.now();
  });
  q.chain = turn.catch(() => {});
  return turn;
}

// ---------- Petición JSON con caché, deduplicación y reintentos ----------
const inflight = new Map();

export async function getJSON(url, { spacing = 0, ttl = CONFIG.cacheDays * DAY } = {}) {
  const cached = await cacheGet(url);
  if (cached) return cached;
  if (inflight.has(url)) return inflight.get(url);

  const job = (async () => {
    const host = new URL(url).host;
    for (let attempt = 0; attempt < 4; attempt++) {
      await waitTurn(host, spacing);
      let res;
      try {
        res = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(30000) }); // sin respuesta en 30 s: reintenta
      } catch (err) {
        if (attempt === 3) throw new Error(`No se pudo conectar con ${host}`);
        await sleep(1000 * 2 ** attempt);
        continue;
      }
      if (res.status === 404) return null;
      if (res.status === 429 || res.status >= 500) {   // saturado: espera exponencial
        await sleep(1500 * 2 ** attempt);
        continue;
      }
      if (!res.ok) throw new Error(`Error ${res.status} en ${host}`);
      let data;
      try { data = await res.json(); } catch { await sleep(1000 * 2 ** attempt); continue; }
      cacheSet(url, data, ttl);
      return data;
    }
    throw new Error(`${host} no responde ahora mismo. Prueba de nuevo en un minuto.`);
  })();

  inflight.set(url, job);
  try { return await job; } finally { inflight.delete(url); }
}

// ---------- iNaturalist ----------
const inat = (path, params = {}, ttl) => getJSON(
  `${INAT}${path}?${new URLSearchParams({ locale: CONFIG.locale, ...params })}`,
  { spacing: CONFIG.inatSpacingMs, ttl },
);

export async function getTaxon(id) {
  const d = await inat(`/taxa/${id}`);
  return d?.results?.[0] ?? null;
}

export async function getTaxa(ids) {
  if (!ids.length) return [];
  const d = await inat(`/taxa/${ids.join(',')}`);
  return d?.results ?? [];
}

// Foto de reserva: la foto con licencia abierta más votada de un avistamiento verificado.
export async function getObservationPhoto(taxonId) {
  const licenses = ['cc0', 'cc-by', 'cc-by-sa', ...(CONFIG.allowNC ? ['cc-by-nc', 'cc-by-nc-sa'] : [])];
  const d = await inat('/observations', {
    taxon_id: taxonId, photo_license: licenses.join(','), quality_grade: 'research',
    order_by: 'votes', per_page: 1,
  }, 30 * DAY);
  const obs = d?.results?.[0];
  const p = obs?.photos?.find(x => licenses.includes((x.license_code || '').toLowerCase()));
  if (!p?.url) return null;
  return {
    ...p,
    square_url: p.url,
    medium_url: p.url.replace('/square.', '/medium.'),
    large_url: p.url.replace('/square.', '/large.'),
    page_url: `https://www.inaturalist.org/photos/${p.id}`,
  };
}

// Busca un taxón por su nombre científico exacto (cualquier rango).
export async function resolveTaxon(name) {
  const d = await inat('/taxa', { q: name, per_page: 10 }, 30 * DAY);
  return d?.results?.find(t => t.name.toLowerCase() === name.toLowerCase()) ?? null;
}

// Hijos directos de un taxón (p. ej. los órdenes de una clase).
export function getChildren(id, page = 1, perPage = CONFIG.pageSize) {
  return inat('/taxa', {
    parent_id: id, is_active: true, per_page: perPage, page,
    order_by: 'observations_count', order: 'desc',
  });
}

// Todas las especies por debajo de un taxón, de la más observada a la menos.
export function getSpeciesUnder(id, page = 1) {
  return inat('/taxa', {
    taxon_id: id, rank: 'species', is_active: true, per_page: CONFIG.pageSize, page,
    order_by: 'observations_count', order: 'desc',
  });
}

export async function countSpecies(id) {
  const d = await inat('/taxa', { taxon_id: id, rank: 'species', is_active: true, per_page: 1 });
  return d?.total_results ?? null;
}

let vertebrataPromise;
// El buscador abarca todo el reino animal (Animalia, id 1 en iNaturalist).
export function animaliaId() {
  return Promise.resolve(1);
}
export function vertebrataId() {
  // Para limitar el buscador a vertebrados. Si no se encuentra, busca en todo Animalia (id 1).
  vertebrataPromise ||= resolveTaxon('Vertebrata').then(t => t?.id ?? 1).catch(() => 1);
  return vertebrataPromise;
}

export async function autocomplete(q) {
  const taxon_id = await animaliaId();
  return inat('/taxa/autocomplete', { q, taxon_id, per_page: 8, is_active: true });
}

export async function searchTaxa(q, page = 1) {
  const taxon_id = await animaliaId();
  return inat('/taxa', { q, taxon_id, is_active: true, per_page: CONFIG.pageSize, page });
}

// Resuelve los taxones de un grupo de la portada (con su id de pista o por nombre).
export async function resolveGroup(group) {
  const hinted = group.taxa.filter(x => x.id);
  const byId = await getTaxa(hinted.map(x => x.id)).catch(() => []);
  const out = [];
  for (const x of group.taxa) {
    let tx = x.id ? byId.find(r => r.id === x.id && r.name === x.name) : null;
    if (!tx) tx = await resolveTaxon(x.name).catch(() => null);
    if (tx && !out.some(o => o.id === tx.id)) out.push(tx);
  }
  return out;
}

// ---------- GBIF ----------
export async function gbifMatch(name) {
  const d = await getJSON(`${GBIF}/species/match?${new URLSearchParams({ name, kingdom: 'Animalia' })}`, { ttl: 30 * DAY });
  return d && d.matchType && d.matchType !== 'NONE' ? d : null;
}

export function gbifIUCN(key) {
  return getJSON(`${GBIF}/species/${key}/iucnRedListCategory`, { ttl: 30 * DAY });
}

export async function gbifCount(key) {
  const d = await getJSON(`${GBIF}/occurrence/search?taxonKey=${key}&limit=0`);
  return d?.count ?? null;
}

export const gbifTileUrl = key =>
  `https://api.gbif.org/v2/map/occurrence/density/{z}/{x}/{y}@1x.png?taxonKey=${key}&bin=hex&hexPerTile=40&style=classic.poly`;

// Fotos de los registros de GBIF (museos, colecciones científicas y ciencia ciudadana).
// Se aceptan las mismas licencias que en el resto de la web; nunca las "sin obras derivadas" (ND).
function licenseCode(url) {
  const u = String(url || '').toLowerCase();
  if (u.includes('publicdomain/zero') || /\bcc0\b/.test(u)) return 'cc0';
  if (u.includes('publicdomain/mark')) return 'pd';
  const m = u.match(/licenses\/(by(?:-nc)?(?:-sa)?(?:-nd)?)\//) || u.match(/\bcc[-_ ](by(?:[-_ ]nc)?(?:[-_ ]sa)?(?:[-_ ]nd)?)\b/);
  return m ? `cc-${m[1].replace(/[ _]/g, '-')}` : null;
}

const NOT_ANIMAL = /regist|ledger|label|etiqueta|archive|notebook|field ?book|card|page \d|document|catalog|handwrit|manuscript|map\b|drawing|herbarium sheet/i;

export async function gbifPhotos(key, max = 8) {
  const d = await getJSON(`${GBIF}/occurrence/search?taxonKey=${key}&mediaType=StillImage&limit=40`, { ttl: 30 * DAY });
  const ok = ['cc0', 'pd', 'cc-by', 'cc-by-sa', ...(CONFIG.allowNC ? ['cc-by-nc', 'cc-by-nc-sa'] : [])];
  const out = [];
  const seen = new Set();
  for (const r of d?.results || []) {
    for (const m of r.media || []) {
      if (out.length >= max) return out;
      if (m.type !== 'StillImage' || !m.identifier || seen.has(m.identifier)) continue;
      if (m.format && !/^image\//i.test(m.format)) continue;
      // Los museos suben también escaneos de libros de registro, etiquetas y fichas: no son fotos del animal.
      if (NOT_ANIMAL.test(`${m.title || ''} ${m.description || ''}`)) continue;
      const code = licenseCode(m.license || r.license);
      if (!ok.includes(code)) continue;
      seen.add(m.identifier);
      const big = m.identifier;
      const src = big.includes('inaturalist') ? big.replace('/original.', '/medium.') : big;
      out.push({
        src,
        large: big,
        credit: m.creator || m.rightsHolder || r.recordedBy || r.publisher || 'Autor desconocido',
        license: licenseLabel(code),
        licenseUrl: licenseUrl(code),
        link: m.references || `https://www.gbif.org/occurrence/${r.key}`,
        origin: `GBIF · ${r.datasetName || m.publisher || r.publisher || r.institutionCode || 'registro'}`,
      });
    }
  }
  return out;
}

// ---------- Wikipedia ----------
async function wikiSummary(lang, title) {
  const d = await getJSON(`https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, '_'))}`);
  if (!d || d.type === 'disambiguation' || !d.extract) return null;
  return {
    lang,
    title: d.title,
    extract: d.extract,
    url: d.content_urls?.desktop?.page || `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(d.title)}`,
    image: d.originalimage?.source || d.thumbnail?.source || null,
  };
}

// Prueba primero en español (nombre científico, luego común) y después en inglés.
export async function getBestSummary(sciName, commonName) {
  const tries = [['es', sciName], ['es', commonName], ['en', sciName]].filter(([, t]) => t);
  for (const [lang, title] of tries) {
    const s = await wikiSummary(lang, title).catch(() => null);
    if (s) return s;
  }
  return null;
}

// ---------- Wikimedia Commons (foto de reserva con licencia comprobada) ----------
export async function getCommonsPhoto(imageUrl) {
  if (!imageUrl || !imageUrl.includes('/wikipedia/commons/')) return null;
  const parts = new URL(imageUrl).pathname.split('/');
  const file = decodeURIComponent(parts.includes('thumb') ? parts[parts.length - 2] : parts[parts.length - 1]);
  return commonsFilePhoto(file);
}

// Foto de un archivo de Commons (por su nombre), solo si su licencia es abierta.
export async function commonsFilePhoto(file) {
  if (!file) return null;
  const params = new URLSearchParams({
    action: 'query', format: 'json', origin: '*', prop: 'imageinfo',
    iiprop: 'url|extmetadata', iiurlwidth: '1200', titles: `File:${file}`,
  });
  const d = await getJSON(`https://commons.wikimedia.org/w/api.php?${params}`);
  const page = d && Object.values(d.query?.pages || {})[0];
  const info = page?.imageinfo?.[0];
  if (!info) return null;
  const meta = info.extmetadata || {};
  const lic = (meta.LicenseShortName?.value || '').trim();
  const open = /^(cc0|cc[ -]by|public domain|pd)/i.test(lic) && !/\b(nc|nd)\b/i.test(lic);
  if (!open) return null;
  const artist = htmlToText(meta.Artist?.value || 'Autor desconocido');
  return {
    src: info.thumburl || info.url,
    large: info.url,
    credit: `${artist} · ${lic}`,
    license: lic,
    licenseUrl: meta.LicenseUrl?.value || info.descriptionurl,
    link: info.descriptionurl,
    origin: 'Wikimedia Commons',
  };
}

// Foto principal de la especie en Wikidata (propiedad P18, archivo de Commons).
export async function wikidataPhoto(sciName) {
  const d = await wikidataBatch([sciName]);
  const page = d[sciName]?.imgPage;
  if (!page) return null;
  const file = decodeURIComponent(page.split('/File:')[1] || '').replace(/_/g, ' ');
  return commonsFilePhoto(file);
}

function htmlToText(html) {
  return new DOMParser().parseFromString(html, 'text/html').body.textContent.trim();
}

// ---------- Wikidata (datos físicos) ----------
const UNITS = {
  Q11570: 'kg', Q41803: 'g', Q191118: 't', Q100995: 'lb',
  Q11573: 'm', Q174728: 'cm', Q174789: 'mm', Q218593: 'in', Q3710: 'ft',
  Q577: 'años', Q5151: 'meses', Q23387: 'semanas', Q573: 'días',
};
export const PHYS_PROPS = {
  P2067: 'Masa',
  P2043: 'Longitud',
  P2048: 'Altura',
  P2250: 'Esperanza de vida',
};

export async function getPhysical(sciName) {
  const safe = sciName.replace(/["\\]/g, '');
  const query = `SELECT ?item ?p ?amount ?unit WHERE {
    ?item wdt:P225 "${safe}" .
    VALUES ?p { wd:P2067 wd:P2043 wd:P2048 wd:P2250 }
    ?p wikibase:claim ?claim ; wikibase:statementValue ?sv .
    ?item ?claim ?st . ?st ?sv ?node .
    ?node wikibase:quantityAmount ?amount ; wikibase:quantityUnit ?unit .
  } LIMIT 60`;
  const d = await getJSON(`https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(query)}`, { ttl: 30 * DAY });
  const rows = d?.results?.bindings || [];
  const values = {};
  let qid = null;
  for (const r of rows) {
    qid ||= r.item.value.split('/').pop();
    const p = r.p.value.split('/').pop();
    const unitId = r.unit.value.split('/').pop();
    (values[p] ||= []).push({ amount: parseFloat(r.amount.value), unit: UNITS[unitId] ?? '' });
  }
  if (!qid) {   // la especie existe en Wikidata aunque no tenga datos físicos
    const q2 = `SELECT ?item WHERE { ?item wdt:P225 "${safe}" } LIMIT 1`;
    const d2 = await getJSON(`https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(q2)}`, { ttl: 30 * DAY }).catch(() => null);
    qid = d2?.results?.bindings?.[0]?.item?.value.split('/').pop() || null;
  }
  return { qid, values };
}

// ---------- Enlaces a las fichas originales ----------
export const inatUrl = tx => `https://www.inaturalist.org/taxa/${tx.id}`;
export const gbifUrl = key => `https://www.gbif.org/species/${key}`;

// ---------- Fichas propias del Arca (archivos en data/fichas) ----------
export const fichaSlug = name => name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

let fichasIndex;
// Cuando la web se abre desde el propio ordenador (XAMPP), las fichas se leen de la base
// de datos MariaDB a través de la API en PHP. Publicada en Netlify, se leen de los archivos JSON.
// Si la API no responde, se usan también los archivos.
const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
export const API_BASE = CONFIG.apiBase ?? (LOCAL ? 'api/' : null);
let fuenteFichas = 'archivos';
export const fichasDesde = () => fuenteFichas;

export function getFichasIndex() {
  fichasIndex ||= (async () => {
    if (API_BASE) {
      try {
        const r = await fetch(`${API_BASE}fichas.php`, { cache: 'no-cache' });
        if (r.ok) { const l = await r.json(); if (Array.isArray(l) && l.length) { fuenteFichas = 'base de datos'; return l; } }
      } catch { /* sin API: se usan los archivos */ }
    }
    return fetch('data/fichas/index.json', { cache: 'no-cache' }).then(r => (r.ok ? r.json() : [])).catch(() => []);
  })();
  return fichasIndex;
}

export async function getFicha(name) {
  const list = await getFichasIndex();
  const n = name.toLowerCase();
  const item = list.find(x => x.cientifico.toLowerCase() === n || (x.sinonimos || []).some(y => y.toLowerCase() === n));
  if (!item) return null;
  if (fuenteFichas === 'base de datos') {
    const r = await fetch(`${API_BASE}fichas.php?nombre=${encodeURIComponent(item.cientifico)}`, { cache: 'no-cache' }).catch(() => null);
    if (r?.ok) return r.json();
  }
  const r = await fetch(`data/fichas/${item.archivo}.json`, { cache: 'no-cache' });
  return r.ok ? r.json() : null;
}

// Busca una especie por su nombre científico (para los enlaces de la página de progreso).
export async function findSpecies(name) {
  const exact = await resolveTaxon(name).catch(() => null);
  if (exact && exact.rank === 'species') return exact;
  const d = await autocomplete(name).catch(() => null);
  return d?.results?.find(t => t.rank === 'species') || exact || null;
}

// ---------- Catálogo total (Catalogue of Life vía ChecklistBank) ----------
// La API ordena alfabéticamente pero solo deja paginar hasta el resultado 100.000.
// Para recorrer el millón y medio de especies se avanza género a género: los géneros
// se piden de 500 en 500 (desde el principio o, pasado el 100.000, desde el final con
// reverse=true) y después se piden las especies de cada género.
const CLB = 'https://api.checklistbank.org/dataset/3LR/nameusage/search';
const CLB_MAX = 100000;
export const GENUS_PAGE = 100;
const CLB_SPACING = 700; // la API limita el ritmo: si se le piden muchas cosas seguidas, deja de responder un rato
let genusTotal = null;

export async function clbGenusPage(p) {
  const start = p * GENUS_PAGE;
  const base = `${CLB}?TAXON_ID=N&rank=genus&status=accepted&sortBy=NAME`;
  if (genusTotal == null && start + GENUS_PAGE > CLB_MAX) {
    // Para pedir desde el final hace falta saber cuántos géneros hay en total.
    const t = await getJSON(`${base}&limit=1&offset=0`, { ttl: 7 * DAY, spacing: CLB_SPACING });
    genusTotal = t?.total ?? null;
  }
  if (genusTotal == null || start + GENUS_PAGE <= CLB_MAX) {
    const d = await getJSON(`${base}&limit=${GENUS_PAGE}&offset=${start}`, { ttl: 30 * DAY, spacing: CLB_SPACING });
    genusTotal = d?.total ?? genusTotal;
    if (start + GENUS_PAGE <= CLB_MAX || genusTotal == null) return (d?.result || []).map(r => ({ id: r.usage.id, name: r.usage.name.scientificName }));
  }
  const end = Math.min(start + GENUS_PAGE, genusTotal);
  if (start >= end) return [];
  const d = await getJSON(`${base}&limit=${end - start}&offset=${genusTotal - end}&reverse=true`, { ttl: 30 * DAY, spacing: CLB_SPACING });
  return (d?.result || []).map(r => ({ id: r.usage.id, name: r.usage.name.scientificName })).reverse();
}
export const clbGenusTotal = () => genusTotal;

// Especies de varios géneros a la vez, ya ordenadas alfabéticamente (máximo 1000 por petición).
export async function clbSpeciesOf(genusIds, offset = 0) {
  const ids = genusIds.map(i => `TAXON_ID=${encodeURIComponent(i)}`).join('&');
  const d = await getJSON(`${CLB}?${ids}&rank=species&status=accepted&sortBy=NAME&limit=1000&offset=${offset}`, { ttl: 30 * DAY, spacing: CLB_SPACING });
  return {
    total: d?.total ?? 0,
    items: (d?.result || []).map(r => ({
      name: r.usage.name.scientificName,
      author: r.usage.name.authorship || '',
      family: (r.classification || []).find(c => c.rank === 'family')?.name || '',
      klass: (r.classification || []).find(c => c.rank === 'class')?.name || '',
    })),
  };
}

export async function clbAnimalSpeciesTotal() {
  const d = await getJSON(`${CLB}?TAXON_ID=N&rank=species&status=accepted&limit=1`, { ttl: 7 * DAY, spacing: CLB_SPACING });
  return d?.total ?? null;
}

// Foto (Wikimedia Commons) y nombre común en español de muchas especies a la vez.
export async function wikidataBatch(names) {
  if (!names.length) return {};
  const vals = names.map(n => `"${n.replace(/["\\]/g, '')}"`).join(' ');
  const q = `SELECT ?n ?img ?cn ?lab WHERE { VALUES ?n { ${vals} } ?i wdt:P225 ?n .
    OPTIONAL { ?i wdt:P18 ?img } OPTIONAL { ?i wdt:P1843 ?cn FILTER(lang(?cn) = "es") }
    OPTIONAL { ?i rdfs:label ?lab FILTER(lang(?lab) = "es") } }`;
  const d = await getJSON(`https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(q)}`, { ttl: 30 * DAY });
  const out = {};
  for (const b of d?.results?.bindings || []) {
    const n = b.n.value;
    const o = out[n] || (out[n] = {});
    if (!o.img && b.img) {
      const file = decodeURIComponent(b.img.value.split('/Special:FilePath/')[1] || '');
      if (file) {
        o.img = `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=320`;
        o.imgPage = `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replace(/ /g, '_'))}`;
      }
    }
    if (!o.es && b.cn) o.es = b.cn.value;
    if (!o.es && b.lab && b.lab.value.toLowerCase() !== n.toLowerCase()) o.es = b.lab.value;
  }
  return out;
}
