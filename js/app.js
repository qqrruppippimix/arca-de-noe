// Interfaz del Arca de Noé: rutas, vistas del catálogo, ficha de especie y buscador.
import { CONFIG, GROUPS, SECTIONS, TREE, FICHAS_TOTALES, LETTER_INDEX, HERO, HEROES } from './config.js?v=20261222j';

// Iconos de los títulos de sección de la portada (dibujo de línea, toman el color del texto)
const SEC_ICONS = {
  vertebrados: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M4 24c3-7 10-9 15-5.5v11C14 33 7 31 4 24z"/><circle cx="10" cy="22.5" r="1.4" fill="currentColor" stroke="none"/>
    <path d="M19 24h19"/>
    <path d="M23 24c1-4 2.5-6.5 4-8M23 24c1 4 2.5 6.5 4 8M28 24c1-3.5 2-5.5 3.5-7M28 24c1 3.5 2 5.5 3.5 7M33 24c.8-2.5 1.6-4 2.8-5M33 24c.8 2.5 1.6 4 2.8 5"/>
    <path d="M38 24l7-7-2 7 2 7z"/></svg>`,
  invertebrados: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M9 23C9 11 39 11 39 23"/><path d="M9 23q3.75 3 7.5 0q3.75 3 7.5 0q3.75 3 7.5 0q3.75 3 7.5 0"/>
    <path d="M16 16.5c2.5-2.2 5-3 8-3"/>
    <path d="M15 27c-2 3.5 2 6.5 0 10s1 5 0 6"/><path d="M21 27c-1.5 4 1.5 7 0 11"/><path d="M27 27c1.5 4-1.5 7 0 11"/><path d="M33 27c2 3.5-2 6.5 0 10s-1 5 0 6"/></svg>`,
};
import { mountPlanet } from './planeta.js?v=20261222l';
import { mountColibri } from './colibri.js?v=20261225b';
import { mountBichos } from './bichos.js?v=20261224a';
import { mountMariposa } from './mariposa.js?v=20261224a';
import { mountEventos, eventoGrupo, cortarEvento } from './eventos.js?v=20261225a';
import { juegosView, salirJuegos } from './juegos.js?v=20261225e';
import { mountOrbit } from './orbita.js?v=20261222m';
import * as api from './api.js?v=20261222j';
import { cacheClear } from './cache.js?v=20261222j';
import {
  esc, cap, num, isSpecies, rankEs, MAIN_RANKS, IUCN_SCALE, iucnFromCode, iucnFromTaxon,
  photoOk, bestPhoto, inatPhoto, debounce,
} from './util.js?v=20261222j';

const $ = sel => document.querySelector(sel);
const main = $('#main');
const NOPHOTO = CONFIG.demo ? 'En la web publicada, aquí va la foto' : 'Sin foto con licencia abierta';
let entrando = false;                // un grupo de una sola clase salta a su carpeta sin cortar el evento especial
let token = 0;                       // cada cambio de ruta invalida las cargas anteriores
const alive = t => t === token;

if (CONFIG.demo) {
  document.body.insertAdjacentHTML('afterbegin', '<div class="demo">Maqueta con 15 especies de ejemplo. La web publicada consulta en vivo todas las especies, con sus fotos y su mapa.</div>');
}

// ======================= RUTAS =======================
// #/                      portada
// #/grupo/peces           grupo de la portada
// #/taxon/40151           clase, orden, familia o género (subgrupos)
// #/taxon/40151?todas=1   todas las especies bajo ese taxón
// #/especie/41641         ficha de especie
// #/buscar/lobo           resultados de búsqueda
// #/creditos              créditos y fuentes
// #/juegos                página de juegos (js/juegos.js)
// #/progreso              total de fichas que se pueden ver, por grupo
// #/fichas-arca           control interno de las fichas con texto propio (sin enlaces desde la web)
// #/nombre/Lynx pardinus  abre la ficha de una especie por su nombre científico
// #/catalogo              catálogo total de animales, de la A a la Z (#/catalogo/M empieza en la M)
let FICHAS = new Map();
const fichasReady = api.getFichasIndex().then(l => { FICHAS = new Map(l.map(x => [x.cientifico.toLowerCase(), x])); l.forEach(x => (x.sinonimos || []).forEach(y => FICHAS.set(y.toLowerCase(), x))); });

async function route() {
  const t = ++token;
  if (!entrando) cortarEvento();
  entrando = false;
  salirJuegos();
  await fichasReady;
  const hash = decodeURIComponent(location.hash.slice(1)) || '/';
  const [path, qs] = hash.split('?');
  const parts = path.split('/').filter(Boolean);
  const params = new URLSearchParams(qs || '');
  closeSuggest();
  scrollTo(0, 0);
  try {
    switch (parts[0]) {
      case undefined: return await homeView(t);
      case 'grupo': return await groupView(parts[1], t);
      case 'taxon': return await taxonView(parseInt(parts[1], 10), params, t);
      case 'especie': return await speciesView(parseInt(parts[1], 10), t);
      case 'buscar': return await searchView(parts.slice(1).join('/'), t);
      case 'creditos': return creditsView();
      case 'juegos': return juegosView(main);
      case 'progreso': return await progressView(t);
      case 'fichas-arca': return arcaView();
      case 'catalogo': return await catalogView(parts[1], t);
      case 'nombre': return await byNameView(parts.slice(1).join('/'), t);
      default: return await homeView(t);
    }
  } catch (err) {
    console.error(err);
    if (alive(t)) errorView(err);
  }
}

// ======================= PORTADA =======================
async function homeView(t) {
  document.title = 'Arca de Noé · Todos los animales del planeta';
  main.innerHTML = `
  <section class="hero hero--${HERO}">
    ${HEROES[HERO]?.photos ? `<div class="hero-collage" aria-hidden="true">${HEROES[HERO].photos.map(p => `<span><img src="https://images.unsplash.com/photo-${p.img}?auto=format&${p.recorte || 'fit=crop&w=700&h=520'}&q=70" alt="" style="object-position:${p.pos}" decoding="async"></span>`).join('')}</div>` : ''}
    <div class="wrap hero-in">
      <h1>Todos los animales del planeta.<canvas class="planeta" width="260" height="260" aria-hidden="true"></canvas></h1>
      <p class="motto">Un único planeta, un solo hogar.</p>
      <p class="lead">Un catálogo vivo con fotos, mapas y estado de conservación de cada especie, construido sobre datos científicos abiertos. De los vertebrados a los invertebrados: más de un millón de especies descritas y organizadas. Disfruta de la belleza de la vida.</p>
      <div class="hero-cta">
        <button class="btn btn--coral" type="button" data-scroll-to="vertebrados">Explorar el catálogo</button>
        <button class="btn btn--ghost" type="button" data-open-drawer>Sobre el proyecto</button>
      </div>
    </div>
    ${HEROES[HERO]?.credit ? `<p class="hero-credit">${HEROES[HERO].credit}</p>` : ''}
  </section>
  ${SECTIONS.map((sec, i) => `
  <section class="wrap groups-block ${i ? 'inv' : ''}" id="sec-${sec.slug}" tabindex="-1">
    <div class="sec-head">
      <span class="sec-icon" aria-hidden="true">${SEC_ICONS[sec.slug] || ''}</span>
      <div><h2 class="sec-title">${esc(sec.name)}</h2><p class="sec-blurb">${esc(sec.blurb)}</p></div>
    </div>
    <div class="groups ${i ? 'small' : ''}">
    ${GROUPS.filter(g => g.section === sec.slug).map(g => `
      <a class="group" href="#/grupo/${g.slug}" id="g-${g.slug}">
        <figure class="ph"><span class="sk"></span></figure>
        <div class="gtxt">
          <h2>${esc(g.name)}</h2>
          <p>${esc(g.blurb)}</p>
          <span class="count">≈ ${num(g.approx)} especies</span>
        </div>
      </a>`).join('')}
    </div>
  </section>`).join('')}
  <section class="wrap roadmap">
    <h2>La ruta del Arca</h2>
    <ol class="steps">
      <li class="on"><b>Vertebrados</b><span>Mamíferos, aves, reptiles, anfibios y peces</span></li>
      <li class="on"><b>Artrópodos</b><span>Insectos, arácnidos, crustáceos y miriápodos</span></li>
      <li class="on"><b>Moluscos</b><span>Caracoles, almejas, pulpos y calamares</span></li>
      <li class="on"><b>Resto de invertebrados</b><span>Cnidarios, equinodermos, anélidos, esponjas…</span></li>
    </ol>
    <p class="progress-link"><a href="#/progreso"><b>${num(totalFichas)}</b> fichas para explorar · ver el progreso</a></p>
  </section>`;

  mountOrbit($('.planeta'), 'dos'); // 'una' o 'dos' órbitas de animales
  mountPlanet($('.planeta'));

  // Foto de cada grupo: primero por id (una sola petición); si el id no coincide, por nombre.
  const first = GROUPS.map(g => g.taxa[0]);
  const taxa = await api.getTaxa(first.filter(x => x.id).map(x => x.id)).catch(() => []);
  if (!alive(t)) return;
  GROUPS.forEach(async (g, i) => {
    let tx = taxa.find(x => x.id === first[i].id && x.name === first[i].name);
    if (!tx) tx = await api.resolveTaxon(first[i].name).catch(() => null);
    if (!alive(t)) return;
    setPhoto($(`#g-${g.slug} .ph`), bestPhoto(tx), g.name);
  });
}

// ======================= GRUPO =======================
async function groupView(slug, t) {
  const g = GROUPS.find(x => x.slug === slug);
  if (!g) return homeView(t);
  eventoGrupo(slug); // 15 segundos de vídeo real si se ha entrado desde la portada
  main.innerHTML = loadingView();
  const taxa = await api.resolveGroup(g);
  if (!alive(t)) return;
  if (!taxa.length) throw new Error('No se pudo cargar este grupo desde iNaturalist.');
  if (taxa.length === 1) { entrando = true; location.replace(`#/taxon/${taxa[0].id}`); return; }

  document.title = `${g.name} · Arca de Noé`;
  main.innerHTML = `
  <section class="wrap thead">
    <nav class="crumbs"><a href="#/">Inicio</a><span>${esc(g.name)}</span></nav>
    <h1>${esc(g.name)}</h1>
    <p class="lead dark">${esc(g.blurb)} Los "peces" no forman un único grupo en la clasificación científica: aquí reunimos sus distintas clases.</p>
  </section>
  <section class="wrap"><div class="grid">${taxa.map(card).join('')}</div></section>`;
}

// ======================= TAXÓN (carpetas) =======================
async function taxonView(id, params, t) {
  main.innerHTML = loadingView();
  const tx = await api.getTaxon(id);
  if (!alive(t)) return;
  if (!tx) return notFoundView();
  if (isSpecies(tx.rank)) { location.replace(`#/especie/${id}`); return; }

  const all = params.get('todas') === '1';
  const title = cap(tx.preferred_common_name) || tx.name;
  document.title = `${title} · Arca de Noé`;
  main.innerHTML = `
  <section class="wrap thead">
    ${crumbs(tx)}
    <div class="thero">
      <figure class="ph"><span class="sk"></span></figure>
      <div>
        <span class="rank">${esc(rankEs(tx.rank))}</span>
        <h1>${esc(title)}</h1>
        ${tx.preferred_common_name ? `<p class="sci">${esc(tx.name)}</p>` : ''}
        <p class="stat"><b id="nsp">…</b> especies en iNaturalist</p>
      </div>
    </div>
  </section>
  <section class="wrap">
    <div class="bar">
      <div class="seg">
        <a href="#/taxon/${id}" class="${all ? '' : 'on'}">Subgrupos</a>
        <a href="#/taxon/${id}?todas=1" class="${all ? 'on' : ''}">Todas las especies</a>
      </div>
      <label class="chk"><input type="checkbox" id="fphoto"> Solo con foto</label>
      <label class="sel">Conservación
        <select id="fiucn">
          <option value="">Todas</option>
          ${IUCN_SCALE.map(s => `<option value="${s.code}">${s.code} · ${s.label}</option>`).join('')}
        </select>
      </label>
    </div>
    <div class="grid" id="grid"></div>
    <p class="note" id="gnote"></p>
    <button class="more" id="more" hidden>Cargar más</button>
  </section>`;

  setPhoto($('.thero .ph'), bestPhoto(tx), tx.name);
  api.countSpecies(id).then(n => { if (alive(t)) $('#nsp').textContent = n == null ? '—' : num(n); }).catch(() => {});
  await paginate(t, page => (all ? api.getSpeciesUnder(id, page) : api.getChildren(id, page)));
}

async function paginate(t, fetchPage) {
  let page = 1;
  let items = [];
  let total = 0;
  const grid = $('#grid'), more = $('#more'), fphoto = $('#fphoto'), fiucn = $('#fiucn'), note = $('#gnote');

  const draw = () => {
    const list = items.filter(x =>
      (!fphoto.checked || bestPhoto(x)) &&
      (!fiucn.value || iucnFromTaxon(x)?.code === fiucn.value));
    grid.innerHTML = list.map(card).join('')
      || `<p class="empty">Ningún resultado con estos filtros entre los ${num(items.length)} cargados.</p>`;
    const filtered = fphoto.checked || fiucn.value;
    note.textContent = `Mostrando ${num(list.length)} de ${num(total)}.`
      + (filtered ? ' Los filtros se aplican a lo ya cargado; pulsa "Cargar más" para buscar en el resto.' : '');
    more.hidden = items.length >= total;
  };

  const load = async () => {
    more.disabled = true;
    more.textContent = 'Cargando…';
    if (!items.length) grid.innerHTML = skeletons(12);
    const d = await fetchPage(page);
    if (!alive(t)) return;
    total = d?.total_results ?? 0;
    const fresh = d?.results ?? [];
    items = items.concat(fresh);
    page += 1;
    more.disabled = false;
    more.textContent = 'Cargar más';
    draw();
    fillPhotos(fresh, t, draw).catch(() => {});
  };

  fphoto.onchange = draw;
  fiucn.onchange = draw;
  more.onclick = () => load().catch(err => toast(err.message));
  await load();
}

// Busca fotos de reserva para las tarjetas cuya foto principal no tiene licencia abierta:
// primero en la galería del taxón (30 taxones por petición) y, si no, en sus avistamientos.
async function fillPhotos(list, t, redraw) {
  const missing = list.filter(x => !bestPhoto(x));
  for (let i = 0; i < missing.length && alive(t); i += 30) {
    const batch = missing.slice(i, i + 30);
    const full = await api.getTaxa(batch.map(x => x.id)).catch(() => []);
    for (const x of batch) {
      const f = full.find(r => r.id === x.id);
      if (f) x.taxon_photos = f.taxon_photos;
    }
    if (alive(t)) redraw();
  }
  for (const x of missing) {
    if (!alive(t)) return;
    if (bestPhoto(x)) continue;
    x.extra_photo = await api.getObservationPhoto(x.id).catch(() => null);
    if (x.extra_photo && alive(t)) redraw();
  }
}

// ======================= FICHA DE ESPECIE =======================
async function speciesView(id, t) {
  main.innerHTML = loadingView();
  const tx = await api.getTaxon(id);
  if (!alive(t)) return;
  if (!tx) return notFoundView();
  if (!isSpecies(tx.rank)) { location.replace(`#/taxon/${id}`); return; }

  const common = cap(tx.preferred_common_name);
  const ficha = await api.getFicha(tx.name).catch(() => null);
  if (!alive(t)) return;
  document.title = `${(ficha?.nombre || common || tx.name)} · Arca de Noé`;
  main.innerHTML = `
  <article class="sp">
    <section class="wrap sphead">
      ${crumbs(tx)}
      ${ficha ? '<span class="arca-tag">Ficha del Arca</span>' : ''}
      <h1>${esc(ficha?.nombre || common || tx.name)}</h1>
      <p class="sci big"><i>${esc(tx.name)}</i> <span id="auth"></span></p>
      ${tx.extinct ? '<p class="ext">Especie extinta</p>' : ''}
    </section>
    <section class="wrap spgrid">
      <div class="gallery" id="gal"><figure class="main ph"><span class="sk"></span></figure></div>
      <aside class="facts">
        <h2>Estado de conservación</h2>
        <div id="iucn"><span class="sk-line"></span></div>
        <h2>Taxonomía</h2>
        <ol class="tax">${taxonomy(tx)}</ol>
        <h2>Datos físicos</h2>
        <dl class="phys" id="phys"><span class="sk-line"></span></dl>
      </aside>
    </section>
    ${ficha ? arcaBlock(ficha) : ''}
    <section class="wrap block">
      <h2>${ficha ? 'Más información en Wikipedia' : 'Descripción'}</h2>
      <div id="desc" class="desc"><span class="sk-line"></span><span class="sk-line"></span><span class="sk-line short"></span></div>
    </section>
    <section class="wrap block">
      <h2>Dónde vive</h2>
      <p id="mapnote" class="note">Cargando registros de GBIF…</p>
      <div id="map" class="map"></div>
    </section>
    <section class="wrap block">
      <h2>Especies emparentadas</h2>
      <div class="grid" id="rel">${skeletons(4)}</div>
    </section>
    <section class="wrap block">
      <h2>Fuentes de esta ficha</h2>
      <ul class="src" id="src"></ul>
    </section>
  </article>`;

  const addSource = (name, url) => {
    if (!alive(t)) return;
    $('#src').insertAdjacentHTML('beforeend', `<li><a href="${esc(url)}" target="_blank" rel="noopener">${esc(name)}</a></li>`);
  };
  if (ficha) addSource(`Ficha del Arca: texto propio (lote "${ficha.lote}", ${ficha.revisado})`, `https://github.com/qqrruppippimix/arca-de-noe/blob/main/data/fichas/${api.fichaSlug(ficha.cientifico)}.json`);
  addSource('iNaturalist: taxonomía, nombres y fotos', api.inatUrl(tx));

  const photos = (tx.taxon_photos || []).map(x => x.photo).filter(photoOk).map(inatPhoto);
  if (!photos.length && photoOk(tx.default_photo)) photos.push(inatPhoto(tx.default_photo));
  if (photos.length) gallery(photos);

  // Cada bloque se carga por su cuenta: si una fuente falla, el resto de la ficha sigue.
  const fail = (sel, msg) => () => { if (alive(t)) $(sel).innerHTML = `<p class="empty">${msg}</p>`; };

  // GBIF: autor del nombre, UICN y mapa
  (async () => {
    const m = await api.gbifMatch(tx.name);
    if (!alive(t)) return;
    if (m?.scientificName && m.canonicalName) {
      $('#auth').textContent = m.scientificName.replace(m.canonicalName, '').trim();
    }
    const key = m && (m.acceptedUsageKey || m.usageKey);
    if (!key) {
      iucnBox(iucnFromTaxon(tx), 'iNaturalist');
      $('#mapnote').textContent = 'GBIF no tiene esta especie identificada, así que no hay mapa.';
      $('#map').remove();
      return;
    }
    addSource('GBIF: registros de presencia y categoría UICN', api.gbifUrl(key, tx.name));
    const [cat, count] = await Promise.all([
      api.gbifIUCN(key).catch(() => null),
      api.gbifCount(key).catch(() => null),
    ]);
    if (!alive(t)) return;
    const fromGbif = iucnFromCode(cat?.code);
    iucnBox(fromGbif || iucnFromTaxon(tx), CONFIG.demo ? 'datos de ejemplo de la maqueta' : (fromGbif ? 'Lista Roja de la UICN, vía GBIF' : 'iNaturalist'));
    drawMap(key, count);
  })().catch(() => { fail('#iucn', 'No se pudo consultar la UICN.')(); fail('#map', 'No se pudo cargar el mapa.')(); });

  // Wikipedia: descripción (y foto de Commons si no hay ninguna de iNaturalist)
  (async () => {
    const s = await api.getBestSummary(tx.name, common);
    if (!alive(t)) return;
    const box = $('#desc');
    if (!s) {
      box.innerHTML = '<p class="empty">Todavía no hay artículo de Wikipedia sobre esta especie.</p>';
    } else {
      box.innerHTML = `
        ${s.lang !== 'es' ? '<p class="flag">No hay artículo en español: este texto viene de la Wikipedia en inglés.</p>' : ''}
        <p>${esc(s.extract)}</p>
        <p><a href="${esc(s.url)}" target="_blank" rel="noopener">Seguir leyendo en Wikipedia</a></p>`;
      addSource(`Wikipedia (${s.lang}): descripción`, s.url);
    }
    if (!photos.length) {
      const o = await api.getObservationPhoto(tx.id).catch(() => null);
      if (!alive(t)) return;
      if (o) { gallery([inatPhoto(o)]); return; }
      const c = s?.image ? await api.getCommonsPhoto(s.image).catch(() => null) : null;
      if (!alive(t)) return;
      if (c) { gallery([c]); addSource('Wikimedia Commons: fotografía', c.link); } else gallery([]);
    }
  })().catch(() => { fail('#desc', 'No se pudo cargar la descripción.')(); if (!photos.length) gallery([]); });

  // Wikidata: datos físicos
  (async () => {
    const ph = await api.getPhysical(tx.name);
    if (!alive(t)) return;
    const rows = Object.entries(api.PHYS_PROPS).map(([p, label]) =>
      `<dt>${label}</dt><dd>${ph.values[p] ? esc(rangeText(ph.values[p])) : '<span class="nd">sin datos</span>'}</dd>`);
    if (ficha?.medidas) rows.unshift(`<dt>Medidas</dt><dd>${esc(ficha.medidas)}</dd>`);
    rows.push(ficha
      ? '<dt>Dieta y hábitat</dt><dd><a href="#arca">en la ficha del Arca</a></dd>'
      : '<dt>Dieta y hábitat</dt><dd><span class="nd">ver la descripción</span></dd>');
    $('#phys').innerHTML = rows.join('');
    if (ph.qid) addSource('Wikidata: datos físicos', `https://www.wikidata.org/wiki/${ph.qid}`);
  })().catch(fail('#phys', 'No se pudieron cargar los datos físicos.'));

  // Especies del mismo género
  (async () => {
    if (!tx.parent_id) { $('#rel').innerHTML = ''; return; }
    const d = await api.getChildren(tx.parent_id, 1, 13);
    if (!alive(t)) return;
    const rel = (d?.results || []).filter(x => x.id !== tx.id && isSpecies(x.rank)).slice(0, 12);
    $('#rel').innerHTML = rel.map(card).join('') || '<p class="empty">Es la única especie de su género en el catálogo.</p>';
  })().catch(fail('#rel', 'No se pudieron cargar las especies emparentadas.'));
}

function rangeText(vals) {
  const unit = vals[0].unit;
  const same = vals.filter(v => v.unit === unit).map(v => v.amount);
  const f = n => n.toLocaleString('es-ES', { maximumFractionDigits: 2 });
  const lo = Math.min(...same), hi = Math.max(...same);
  return `${lo === hi ? f(lo) : `${f(lo)} – ${f(hi)}`} ${unit}`.trim();
}

function iucnBox(st, origin) {
  const box = $('#iucn');
  if (!box) return;
  const scale = IUCN_SCALE.map(s =>
    `<li class="${st?.code === s.code ? 'on' : ''}" style="--c:${s.color};--t:${s.text}" title="${s.label}">${s.code}</li>`).join('');
  box.innerHTML = `
    <ol class="scale">${scale}</ol>
    <p class="iucn-now">${st
      ? `<b>${esc(st.label)}</b> <span>(${st.code})</span>`
      : '<b>Sin evaluar</b> <span>no consta una categoría global</span>'}</p>
    ${st ? `<p class="note">Fuente: ${esc(origin)}</p>` : ''}`;
}

function drawMap(key, count) {
  if (CONFIG.demo) {
    $('#mapnote').textContent = '';
    $('#map').innerHTML = '<p class="nophoto">En la web publicada, aquí aparece el mapa mundial con los avistamientos registrados en GBIF.</p>';
    return;
  }
  $('#mapnote').textContent = count != null
    ? `${num(count)} registros de presencia en GBIF. Cuanto más intenso el color, más registros en esa zona.`
    : 'Registros de presencia en GBIF.';
  if (!window.L) { $('#map').innerHTML = '<p class="empty">No se pudo cargar la librería del mapa.</p>'; return; }
  const map = L.map('map', { worldCopyJump: true, scrollWheelZoom: false, minZoom: 1, maxZoom: 8 }).setView([20, 0], 1);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map);
  L.tileLayer(api.gbifTileUrl(key), {
    attribution: 'Registros: <a href="https://www.gbif.org">GBIF.org</a>', opacity: 0.9,
  }).addTo(map);
}

function gallery(list) {
  const box = $('#gal');
  if (!box) return;
  if (!list.length) {
    box.innerHTML = `<figure class="main ph"><span class="nophoto">${CONFIG.demo ? NOPHOTO : 'Esta especie aún no tiene fotos con licencia abierta'}</span></figure>`;
    return;
  }
  const show = i => {
    const p = list[i];
    box.querySelector('.main').innerHTML = `
      <a href="${esc(p.large)}" target="_blank" rel="noopener"><img src="${esc(p.src)}" alt="Fotografía ${i + 1}"></a>
      <figcaption>${esc(p.credit)} · <a href="${esc(p.licenseUrl)}" target="_blank" rel="noopener">${esc(p.license)}</a> · <a href="${esc(p.link)}" target="_blank" rel="noopener">${esc(p.origin)}</a></figcaption>`;
    box.querySelectorAll('.thumbs button').forEach((b, j) => b.classList.toggle('on', j === i));
  };
  box.innerHTML = `<figure class="main ph"></figure>
    ${list.length > 1 ? `<div class="thumbs">${list.map((p, i) =>
      `<button type="button" aria-label="Ver foto ${i + 1}"><img loading="lazy" src="${esc(p.src)}" alt=""></button>`).join('')}</div>` : ''}`;
  box.querySelectorAll('.thumbs button').forEach((b, i) => { b.onclick = () => show(i); });
  show(0);
}

function taxonomy(tx) {
  const chain = [...(tx.ancestors || []), tx].filter(a => MAIN_RANKS.includes(a.rank));
  return chain.map(a => {
    const self = a.id === tx.id;
    const name = isSpecies(a.rank) || a.rank === 'genus' ? `<i>${esc(a.name)}</i>` : esc(a.name);
    const common = a.preferred_common_name ? ` <small>${esc(cap(a.preferred_common_name))}</small>` : '';
    const inner = self ? `<b>${name}</b>` : `<a href="#/taxon/${a.id}">${name}</a>`;
    return `<li><span>${esc(rankEs(a.rank))}</span>${inner}${common}</li>`;
  }).join('');
}

// ======================= BÚSQUEDA =======================
async function searchView(q, t) {
  $('#q').value = q;
  document.title = `Buscar "${q}" · Arca de Noé`;
  main.innerHTML = `
  <section class="wrap thead">
    <nav class="crumbs"><a href="#/">Inicio</a><span>Búsqueda</span></nav>
    <h1>Resultados para "${esc(q)}"</h1>
  </section>
  <section class="wrap">
    <div class="bar">
      <label class="chk"><input type="checkbox" id="fphoto"> Solo con foto</label>
      <label class="sel">Conservación
        <select id="fiucn"><option value="">Todas</option>
          ${IUCN_SCALE.map(s => `<option value="${s.code}">${s.code} · ${s.label}</option>`).join('')}
        </select>
      </label>
    </div>
    <div class="grid" id="grid"></div>
    <p class="note" id="gnote"></p>
    <button class="more" id="more" hidden>Cargar más</button>
  </section>`;
  if (q.trim().length < 2) { $('#grid').innerHTML = '<p class="empty">Escribe al menos dos letras.</p>'; return; }
  await paginate(t, page => api.searchTaxa(q, page));
}

function setupSearch() {
  const form = $('#search'), input = $('#q'), list = $('#suggest');
  let items = [], active = -1;

  const render = () => {
    list.innerHTML = items.map((x, i) => {
      const p = bestPhoto(x)?.square_url || '';
      return `<li role="option" class="${i === active ? 'on' : ''}" data-i="${i}">
        ${p ? `<img src="${esc(p)}" alt="">` : '<span class="dot"></span>'}
        <span><b>${esc(cap(x.preferred_common_name) || x.name)}</b><small>${esc(rankEs(x.rank))} · ${esc(x.name)}</small></span></li>`;
    }).join('');
    list.hidden = !items.length;
  };
  const go = x => { closeSuggest(); location.hash = isSpecies(x.rank) ? `#/especie/${x.id}` : `#/taxon/${x.id}`; };

  const lookup = debounce(async q => {
    if (q.length < 3) { items = []; render(); return; }
    try {
      const d = await api.autocomplete(q);
      if (input.value.trim() !== q) return;
      items = d?.results || [];
      active = -1;
      render();
    } catch { /* el buscador de la página sigue funcionando */ }
  }, 450);

  input.addEventListener('input', () => lookup(input.value.trim()));
  input.addEventListener('keydown', e => {
    if (list.hidden) return;
    if (e.key === 'ArrowDown') { active = Math.min(active + 1, items.length - 1); render(); e.preventDefault(); }
    if (e.key === 'ArrowUp') { active = Math.max(active - 1, -1); render(); e.preventDefault(); }
    if (e.key === 'Escape') closeSuggest();
    if (e.key === 'Enter' && active >= 0) { e.preventDefault(); go(items[active]); }
  });
  list.addEventListener('mousedown', e => {
    const li = e.target.closest('li');
    if (li) { e.preventDefault(); go(items[+li.dataset.i]); }
  });
  input.addEventListener('blur', () => setTimeout(closeSuggest, 150));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const q = input.value.trim();
    if (q) { closeSuggest(); location.hash = `#/buscar/${encodeURIComponent(q)}`; }
  });
  window.closeSuggest = () => { items = []; active = -1; list.hidden = true; list.innerHTML = ''; };
}
function closeSuggest() { window.closeSuggest?.(); }

// ======================= CRÉDITOS =======================
function creditsView() {
  document.title = 'Créditos y fuentes · Arca de Noé';
  main.innerHTML = `
  <section class="wrap thead">
    <nav class="crumbs"><a href="#/">Inicio</a><span>Créditos y fuentes</span></nav>
    <h1>Créditos y fuentes</h1>
    <p class="lead dark">El Arca de Noé no guarda copias de los datos: cada ficha se construye en el momento con información científica abierta. Gracias a las personas e instituciones que la comparten.</p>
  </section>
  <section class="wrap prose">
    <h2>De dónde sale cada dato</h2>
    <ul>
      <li><b><a href="https://www.inaturalist.org" target="_blank" rel="noopener">iNaturalist</a></b>: clasificación, nombres comunes en español y fotografías. Cada foto muestra su autor y su licencia.</li>
      <li><b><a href="https://www.gbif.org" target="_blank" rel="noopener">GBIF</a></b> (Global Biodiversity Information Facility): registros de presencia para el mapa, nombre científico con su autor, categoría de la Lista Roja y, para las especies que iNaturalist aún no tiene, la clasificación y fotos de museos y colecciones científicas.</li>
      <li><b><a href="https://www.iucnredlist.org" target="_blank" rel="noopener">Lista Roja de la UICN</a></b>: categorías de conservación, consultadas a través de GBIF e iNaturalist.</li>
      <li><b><a href="https://es.wikipedia.org" target="_blank" rel="noopener">Wikipedia</a></b>: textos descriptivos, con licencia CC BY-SA.</li>
      <li><b><a href="https://www.wikidata.org" target="_blank" rel="noopener">Wikidata</a></b>: datos físicos (masa, longitud, esperanza de vida), con licencia CC0.</li>
      <li><b><a href="https://commons.wikimedia.org" target="_blank" rel="noopener">Wikimedia Commons</a></b>: fotos de reserva cuando iNaturalist no tiene ninguna con licencia abierta, y fotos del catálogo A–Z (cada foto enlaza a su página con el autor y la licencia).</li>
      <li><b><a href="https://www.catalogueoflife.org" target="_blank" rel="noopener">Catalogue of Life</a></b> (licencia CC BY 4.0): la lista completa de especies de animales del catálogo A–Z.</li>
      <li><b><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a></b>: mapa base.</li>
      <li><b>NASA</b> (Blue Marble, dominio público): imagen de la Tierra del planeta de la portada. Las nubes son una recreación.</li>
      <li><b><a href="https://pictogrammers.com/library/mdi/" target="_blank" rel="noopener">Material Design Icons</a></b> (Pictogrammers, licencia Apache 2.0): siluetas de los animales que giran alrededor del planeta.</li>
    </ul>
    <h2>Licencias de las fotografías</h2>
    <p>Solo se muestran fotos con licencias que permiten reutilizarlas: CC0, CC BY y CC BY-SA${CONFIG.allowNC ? ', además de CC BY-NC y CC BY-NC-SA (uso no comercial)' : ''}. Si una especie no tiene ninguna, la ficha lo indica en lugar de mostrar una imagen sin permiso.</p>
    <h2>Sobre la exactitud</h2>
    <p>La clasificación de los seres vivos cambia a medida que avanza la ciencia y las fuentes no siempre coinciden. Si un dato no existe, la ficha muestra "sin datos": nunca lo inventamos.</p>
    <p><button class="more" id="clear">Vaciar la caché de este navegador</button></p>
  </section>`;
  $('#clear').onclick = async () => { await cacheClear(); toast('Caché vaciada'); };
}

// ======================= FICHA DEL ARCA =======================
function arcaBlock(f) {
  return `<section class="wrap block arca" id="arca">
    <h2>Ficha del Arca</h2>
    ${f.aviso ? `<p class="aviso"><b>Atención:</b> ${esc(f.aviso)}</p>` : ''}
    <p class="arca-desc">${esc(f.descripcion)}</p>
    <div class="arca-grid">
      <div><h3>Dónde vive</h3><p>${esc(f.habitat)}</p></div>
      <div><h3>Qué come</h3><p>${esc(f.dieta)}</p></div>
    </div>
    ${f.curiosidades?.length ? `<h3>Curiosidades</h3><ul class="curios">${f.curiosidades.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}
    <p class="note">Texto propio del Arca de Noé · lote "${esc(f.lote)}" · ${esc(f.estado === 'revisado' ? 'revisado' : 'borrador pendiente de revisión')} (${esc(f.revisado)})</p>
  </section>`;
}

async function byNameView(name, t) {
  main.innerHTML = loadingView();
  const tx = await api.findSpecies(name);
  if (!alive(t)) return;
  if (tx) { location.replace(`#/especie/${tx.id}`); return; }
  return await gbifSpeciesView(name, t);
}

// Ficha de reserva para especies que iNaturalist todavía no tiene: los datos salen
// de GBIF (taxonomía, UICN, mapa y fotos de colecciones), Wikidata/Commons y Wikipedia.
async function gbifSpeciesView(name, t) {
  const m = await api.gbifMatch(name).catch(() => null);
  if (!alive(t)) return;
  const usable = m && m.matchType !== 'HIGHERRANK' && ['SPECIES', 'SUBSPECIES'].includes(m.rank);
  const colLink = `<p><a class="more" href="https://www.catalogueoflife.org/data/search?q=${encodeURIComponent(name)}" target="_blank" rel="noopener">Verla en el Catalogue of Life</a></p>`;
  if (!usable) {
    main.innerHTML = `<section class="wrap thead"><nav class="crumbs"><a href="#/">Inicio</a><a href="#/catalogo">Catálogo</a><span>${esc(name)}</span></nav>
      <h1><i>${esc(name)}</i></h1>
      <p class="lead dark">Esta especie está en el Catálogo de la Vida, pero todavía no tiene ficha ni en iNaturalist ni en GBIF, así que aún no podemos mostrar fotos ni mapa.</p>
      ${colLink}</section>`;
    return;
  }
  const sci = m.canonicalName || name;
  const author = m.scientificName && m.canonicalName ? m.scientificName.replace(m.canonicalName, '').trim() : '';
  const key = m.acceptedUsageKey || m.usageKey;
  const ficha = await api.getFicha(sci).catch(() => null);
  if (!alive(t)) return;
  document.title = `${ficha?.nombre || sci} · Arca de Noé`;
  const ranks = [['kingdom', 'Reino'], ['phylum', 'Filo'], ['class', 'Clase'], ['order', 'Orden'], ['family', 'Familia'], ['genus', 'Género']];
  const tax = ranks.filter(([r]) => m[r]).map(([r, es]) =>
    `<li><span>${es}</span>${r === 'genus' ? `<i>${esc(m[r])}</i>` : esc(m[r])}</li>`).join('')
    + `<li><span>Especie</span><b><i>${esc(sci)}</i></b></li>`;
  const icon = m.phylum === 'Chordata' ? SEC_ICONS.vertebrados : SEC_ICONS.invertebrados;

  main.innerHTML = `
  <article class="sp">
    <section class="wrap sphead">
      <nav class="crumbs"><a href="#/">Inicio</a><a href="#/catalogo">Catálogo</a><span>${esc(sci)}</span></nav>
      ${ficha ? '<span class="arca-tag">Ficha del Arca</span>' : ''}
      <h1>${esc(ficha?.nombre || sci)}</h1>
      <p class="sci big"><i>${esc(sci)}</i> <span>${esc(author)}</span></p>
      <p class="note">iNaturalist todavía no tiene esta especie, así que su ficha se ha montado con GBIF, Wikidata y Wikipedia.</p>
    </section>
    <section class="wrap spgrid">
      <div class="gallery" id="gal"><figure class="main ph"><span class="sk"></span></figure></div>
      <aside class="facts">
        <h2>Estado de conservación</h2>
        <div id="iucn"><span class="sk-line"></span></div>
        <h2>Taxonomía</h2>
        <ol class="tax">${tax}</ol>
        <h2>Datos físicos</h2>
        <dl class="phys" id="phys"><span class="sk-line"></span></dl>
      </aside>
    </section>
    ${ficha ? arcaBlock(ficha) : ''}
    <section class="wrap block">
      <h2>${ficha ? 'Más información en Wikipedia' : 'Descripción'}</h2>
      <div id="desc" class="desc"><span class="sk-line"></span><span class="sk-line"></span><span class="sk-line short"></span></div>
    </section>
    <section class="wrap block">
      <h2>Dónde vive</h2>
      <p id="mapnote" class="note">Cargando registros de GBIF…</p>
      <div id="map" class="map"></div>
    </section>
    <section class="wrap block">
      <h2>Fuentes de esta ficha</h2>
      <ul class="src" id="src"></ul>
    </section>
  </article>`;

  const addSource = (label, url) => {
    if (!alive(t)) return;
    $('#src').insertAdjacentHTML('beforeend', `<li><a href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}</a></li>`);
  };
  const fail = (sel, msg) => () => { if (alive(t) && $(sel)) $(sel).innerHTML = `<p class="empty">${msg}</p>`; };
  addSource('GBIF: taxonomía, registros de presencia, fotos de colecciones y categoría UICN', api.gbifUrl(key));
  addSource('Catalogue of Life: nombre aceptado', `https://www.catalogueoflife.org/data/search?q=${encodeURIComponent(sci)}`);

  // UICN y mapa
  (async () => {
    const [cat, count] = await Promise.all([api.gbifIUCN(key).catch(() => null), api.gbifCount(key).catch(() => null)]);
    if (!alive(t)) return;
    iucnBox(iucnFromCode(cat?.code), 'Lista Roja de la UICN, vía GBIF');
    if (!count) {
      $('#mapnote').textContent = 'GBIF todavía no tiene registros de dónde se ha visto esta especie, así que no hay mapa.';
      $('#map').remove();
      return;
    }
    drawMap(key, count);
  })().catch(() => { fail('#iucn', 'No se pudo consultar la UICN.')(); fail('#map', 'No se pudo cargar el mapa.')(); });

  // Descripción y fotos: Wikidata/Commons primero, luego las de GBIF y, si no hay, la de Wikipedia.
  const summary = api.getBestSummary(sci, ficha?.nombre).catch(() => null);
  (async () => {
    const s = await summary;
    if (!alive(t)) return;
    const box = $('#desc');
    if (!s) {
      box.innerHTML = '<p class="empty">Todavía no hay artículo de Wikipedia sobre esta especie.</p>';
      return;
    }
    box.innerHTML = `
      ${s.lang !== 'es' ? '<p class="flag">No hay artículo en español: este texto viene de la Wikipedia en inglés.</p>' : ''}
      <p>${esc(s.extract)}</p>
      <p><a href="${esc(s.url)}" target="_blank" rel="noopener">Seguir leyendo en Wikipedia</a></p>`;
    addSource(`Wikipedia (${s.lang}): descripción`, s.url);
  })().catch(fail('#desc', 'No se pudo cargar la descripción.'));

  (async () => {
    const [wd, gb] = await Promise.all([
      api.wikidataPhoto(sci).catch(() => null),
      api.gbifPhotos(key).catch(() => []),
    ]);
    if (!alive(t)) return;
    let list = [...(wd ? [wd] : []), ...gb];
    if (!list.length) {
      const s = await summary;
      const c = s?.image ? await api.getCommonsPhoto(s.image).catch(() => null) : null;
      if (!alive(t)) return;
      if (c) list = [c];
    }
    if (list.some(p => p.origin === 'Wikimedia Commons')) addSource('Wikimedia Commons: fotografía', list.find(p => p.origin === 'Wikimedia Commons').link);
    if (list.length) { gallery(list); return; }
    $('#gal').innerHTML = `<figure class="main ph silhouette"><span class="nophoto">${icon}<span>Todavía no hay ninguna foto con licencia abierta de esta especie en iNaturalist, GBIF ni Wikimedia Commons.</span></span></figure>`;
  })().catch(() => { if (alive(t)) gallery([]); });

  // Datos físicos (Wikidata)
  (async () => {
    const ph = await api.getPhysical(sci);
    if (!alive(t)) return;
    const rows = Object.entries(api.PHYS_PROPS).map(([p, label]) =>
      `<dt>${label}</dt><dd>${ph.values[p] ? esc(rangeText(ph.values[p])) : '<span class="nd">sin datos</span>'}</dd>`);
    if (ficha?.medidas) rows.unshift(`<dt>Medidas</dt><dd>${esc(ficha.medidas)}</dd>`);
    $('#phys').innerHTML = rows.join('');
    if (ph.qid) addSource('Wikidata: datos físicos y foto', `https://www.wikidata.org/wiki/${ph.qid}`);
  })().catch(fail('#phys', 'No se pudieron cargar los datos físicos.'));
}

// Fichas = todas las que se pueden ver en la web. Fichas Arca = las que además llevan texto propio (#/fichas-arca).
const totalFichas = Object.values(FICHAS_TOTALES).reduce((a, b) => a + b, 0);

async function progressView(t) {
  document.title = 'Progreso del Arca · Arca de Noé';
  const n = { ...FICHAS_TOTALES };
  main.innerHTML = `
  <section class="wrap thead">
    <nav class="crumbs"><a href="#/">Inicio</a><span>Progreso del Arca</span></nav>
    <h1><span id="ptotal"></span> fichas en el Arca</h1>
    <p class="lead dark">Cada especie tiene su ficha, con los datos disponibles en fuentes científicas abiertas: fotos, mapa de distribución, estado de conservación y descripción. Pulsa en un grupo para explorarlo.</p>
  </section>
  <section class="wrap">
    ${SECTIONS.map(sec => `
    <h2 class="lote">${esc(sec.name)}: <span id="psec-${sec.slug}"></span> fichas</h2>
    <div class="bars bars--total">${GROUPS.filter(g => g.section === sec.slug).map(g => `
      <a class="bar-row" href="#/grupo/${g.slug}" id="pg-${g.slug}"><span class="bar-label">${esc(g.name)}</span>
        <span class="bar-track"><span class="bar-fill"></span></span><b></b></a>`).join('')}
    </div>`).join('')}
    <p class="note">Recuento de especies en iNaturalist. El <a href="#/catalogo">catálogo A–Z</a> usa otra fuente, el Catalogue of Life, y por eso su total es distinto.</p>
  </section>`;
  const draw = () => {
    const sum = gs => gs.reduce((a, g) => a + (n[g.slug] || 0), 0);
    $('#ptotal').textContent = num(sum(GROUPS));
    SECTIONS.forEach(sec => {
      const gs = GROUPS.filter(g => g.section === sec.slug);
      const max = Math.max(1, ...gs.map(g => n[g.slug] || 0));
      $(`#psec-${sec.slug}`).textContent = num(sum(gs));
      gs.forEach(g => {
        $(`#pg-${g.slug} .bar-fill`).style.width = Math.max(1.5, (n[g.slug] || 0) / max * 100).toFixed(1) + '%';
        $(`#pg-${g.slug} b`).textContent = num(n[g.slug] || 0);
      });
    });
  };
  draw();
  // Actualización en vivo; si falla algún grupo, se queda la última cifra guardada.
  for (const g of GROUPS) {
    try {
      const taxa = await api.resolveGroup(g);
      const counts = [];
      for (const x of taxa) counts.push(await api.countSpecies(x.id));
      if (!alive(t)) return;
      const total = counts.reduce((a, b) => a + (b || 0), 0);
      if (taxa.length && counts.every(c => c != null) && total >= (FICHAS_TOTALES[g.slug] || 0) * .9) { n[g.slug] = total; draw(); }
    } catch { if (!alive(t)) return; }
  }
}

// ======================= FICHAS ARCA (control interno, sin enlaces desde la web) =======================
function arcaView() {
  document.title = 'Fichas Arca · Arca de Noé';
  const list = [...new Set(FICHAS.values())];
  const byGroup = GROUPS.map(g => ({ g, items: list.filter(x => x.grupo === g.slug) }));
  const lotes = [...new Set(list.map(x => x.lote))];
  main.innerHTML = `
  <section class="wrap thead">
    <nav class="crumbs"><a href="#/">Inicio</a><span>Fichas Arca</span></nav>
    <h1>${num(list.length)} fichas Arca</h1>
    <p class="lead dark">Control de las fichas con texto escrito para el Arca: descripción, hábitat, dieta y curiosidades. Las vamos añadiendo por lotes.</p>
  </section>
  <section class="wrap">
    <div class="bars">${byGroup.map(({ g, items }) => `
      <div class="bar-row"><span class="bar-label">${esc(g.name)}</span>
        <span class="bar-track"><span class="bar-fill" style="width:${Math.max(items.length ? 2 : 0, Math.min(100, (items.length / Math.max(1, list.length)) * 100)).toFixed(1)}%"></span></span>
        <b>${num(items.length)}</b></div>`).join('')}
    </div>
    ${TREE.map(tr => {
      const done = tr.ordenes.filter(([o]) => list.some(x => x.orden === o)).length;
      return `<h2 class="lote">${esc(tr.titulo)}: ${done} de ${tr.ordenes.length} con ficha Arca</h2>
      <ul class="tree">${tr.ordenes.map(([o, es]) => {
        const f = list.find(x => x.orden === o);
        return `<li class="${f ? 'ok' : ''}"><b>${esc(es)}</b> <i>${esc(o)}</i>${f ? ` · <a href="#/nombre/${encodeURIComponent(f.cientifico)}">${esc(f.nombre)}</a>` : ' · pendiente'}</li>`;
      }).join('')}</ul>`;
    }).join('')}
    ${lotes.map(l => `
      <h2 class="lote">${esc(l)}</h2>
      ${byGroup.map(({ g, items }) => {
        const xs = items.filter(x => x.lote === l);
        return xs.length ? `<h3>${esc(g.name)}</h3><ul class="plist">${xs.map(x =>
          `<li><a href="#/nombre/${encodeURIComponent(x.cientifico)}">${esc(x.nombre)}</a> <i>${esc(x.cientifico)}</i></li>`).join('')}</ul>` : '';
      }).join('')}`).join('')}
  </section>`;
}

// ======================= CATÁLOGO TOTAL A–Z =======================
// Recorre todas las especies de animales del Catalogue of Life en orden alfabético.
// El estado se guarda en memoria para volver al mismo punto al regresar de una ficha.
const CAT = { start: null, gi: 0, so: 0, items: [], done: false, y: 0, loading: false, foto: 'con' };
// Filtro de fotos: 'con' (por defecto) muestra solo especies con foto; 'sin', solo las que no tienen.
// Una especie se muestra cuando ya se ha consultado su foto en Wikidata (x.checked).
const catVisible = x => x.checked && (CAT.foto === 'con' ? !!x.wd?.img : !x.wd?.img);
addEventListener('scroll', () => {
  if (!location.hash.startsWith('#/catalogo')) return;
  CAT.y = scrollY;
  CAT.kick?.(); // al bajar, si el final está cerca, pide más especies
}, { passive: true });
// ¿Está el final de la lista a menos de ~2 pantallas de la vista?
const catNear = () => { const el = $('#catEnd'); return !!el && el.getBoundingClientRect().top < innerHeight * 3; };
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

async function genusAt(i) {
  const page = await api.clbGenusPage(Math.floor(i / api.GENUS_PAGE));
  return page[i % api.GENUS_PAGE] || null;
}

// Primer género que empieza por la letra. LETTER_INDEX (config.js) da una posición calculada
// de antemano; aquí solo se ajusta mirando la página de géneros de alrededor, porque el
// Catalogue of Life se actualiza y las posiciones pueden moverse un poco.
async function genusIndexFor(letter) {
  let i = LETTER_INDEX[letter] ?? 0;
  for (let step = 0; step < 20; step++) {
    const p = Math.floor(i / api.GENUS_PAGE);
    const page = await api.clbGenusPage(p);
    if (!page.length) return i;
    if (page[0].name.toUpperCase() >= letter && p > 0) { i = (p - 1) * api.GENUS_PAGE; continue; }
    const k = page.findIndex(g => g.name.toUpperCase() >= letter);
    if (k >= 0) return p * api.GENUS_PAGE + k;
    i = (p + 1) * api.GENUS_PAGE;
  }
  return i;
}

async function catalogView(letter, t) {
  letter = (letter || '').toUpperCase();
  if (letter && !LETTERS.includes(letter)) letter = '';
  document.title = 'Catálogo de todos los animales · Arca de Noé';
  const wanted = letter || '·';
  const restoring = CAT.start === wanted && CAT.items.length;
  if (!restoring) Object.assign(CAT, { start: wanted, gi: 0, so: 0, items: [], done: false, y: 0 });

  main.innerHTML = `
  <section class="wrap thead">
    <nav class="crumbs"><a href="#/">Inicio</a><span>Catálogo A–Z</span></nav>
    <h1>Todos los animales, de la A a la Z</h1>
    <p class="lead dark"><b id="catTotal">Más de 1,5 millones</b> de especies de animales descritas, una detrás de otra por su nombre científico. Desliza sin parar o salta a una letra. Toca cualquier especie para abrir su ficha.</p>
  </section>
  <nav class="letters" aria-label="Saltar a una letra"><div class="wrap scroll">
    ${LETTERS.map(l => `<a href="#/catalogo/${l}" class="${l === letter ? 'on' : ''}">${l}</a>`).join('')}
  </div></nav>
  <section class="wrap">
    <div class="bar"><div class="seg" role="group" aria-label="Filtrar por fotos">
      <a href="#" data-foto="con" class="${CAT.foto === 'con' ? 'on' : ''}" aria-pressed="${CAT.foto === 'con'}">Con fotos</a>
      <a href="#" data-foto="sin" class="${CAT.foto === 'sin' ? 'on' : ''}" aria-pressed="${CAT.foto === 'sin'}">Sin fotos</a>
    </div></div>
    ${letter ? `<p class="note">Empezando en la letra ${letter}. <a href="#/catalogo">Volver al principio</a></p>` : ''}
    <div class="catgrid" id="catgrid"></div>
    <p class="note" id="catEnd">Cargando especies…</p>
  </section>`;

  api.clbAnimalSpeciesTotal().then(n => { if (n && alive(t)) $('#catTotal').textContent = num(n); }).catch(() => {});
  const grid = $('#catgrid');
  main.querySelectorAll('[data-foto]').forEach(b => b.onclick = e => {
    e.preventDefault();
    if (CAT.foto === b.dataset.foto) return;
    CAT.foto = b.dataset.foto;
    main.querySelectorAll('[data-foto]').forEach(o => { o.classList.toggle('on', o === b); o.setAttribute('aria-pressed', o === b); });
    grid.innerHTML = CAT.items.filter(catVisible).map(catCard).join('');
    catStatus();
    catLoad(t).catch(() => {});
  });
  if (restoring) {
    grid.innerHTML = CAT.items.filter(catVisible).map(catCard).join('');
    catStatus();
    requestAnimationFrame(() => scrollTo(0, CAT.y));
  } else if (letter) {
    $('#catEnd').textContent = `Buscando dónde empieza la ${letter}…`;
    CAT.gi = await genusIndexFor(letter);
    if (!alive(t)) return;
  }

  const more = () => catLoad(t).catch(err => { if (alive(t)) $('#catEnd').textContent = 'No se pudo cargar más (' + err.message + '). Sigue bajando para reintentar.'; });
  CAT.kick = () => { if (alive(t) && !CAT.loading && !CAT.done && catNear()) more(); };
  const io = new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting)) more(); }, { rootMargin: '1500px 0px' });
  io.observe($('#catEnd'));
  await catLoad(t).catch(err => { if (alive(t)) $('#catEnd').innerHTML = `No se pudo cargar el catálogo (${esc(err.message)}). <a href="#/catalogo">Reintentar</a>`; });
}

let BATCH = 30; // géneros por petición; se adapta para no pasar de 1000 especies

async function catLoad(t) {
  if (CAT.loading || CAT.done || !alive(t)) return;
  CAT.loading = true;
  try {
    const fresh = [];
    while (fresh.length < 60 && !CAT.done) {
      if (CAT.so > 0) {
        // Dentro de un género con más de 1000 especies: seguir paginando ese género.
        const g = await genusAt(CAT.gi);
        const { total, items } = await api.clbSpeciesOf([g.id], CAT.so);
        fresh.push(...items);
        CAT.so += items.length;
        if (!items.length || CAT.so >= total) { CAT.gi += 1; CAT.so = 0; }
        continue;
      }
      const gens = [];
      for (let k = 0; k < BATCH; k++) {
        const g = await genusAt(CAT.gi + k);
        if (!g) break;
        gens.push(g);
      }
      if (!alive(t)) return;
      if (!gens.length) { CAT.done = true; break; }
      const { total, items } = await api.clbSpeciesOf(gens.map(g => g.id));
      if (total > items.length) {
        if (gens.length > 1) { BATCH = Math.max(1, Math.floor(gens.length / 2)); continue; }
        fresh.push(...items); CAT.so = items.length; continue;
      }
      fresh.push(...items);
      CAT.gi += gens.length;
      if (total < 40 && BATCH < 120) BATCH += 10;
    }
    if (!alive(t)) return;
    // Fotos y nombres en español, en grupos de 60. Se espera a tenerlos para poder filtrar
    // por fotos sin que las tarjetas aparezcan y desaparezcan, y manteniendo el orden alfabético.
    const chunks = [];
    for (let i = 0; i < fresh.length; i += 60) chunks.push(fresh.slice(i, i + 60));
    await Promise.all(chunks.map(chunk => api.wikidataBatch(chunk.map(x => x.name))
      .then(info => { for (const x of chunk) if (info[x.name]) x.wd = info[x.name]; })
      .catch(() => {})
      .finally(() => { for (const x of chunk) x.checked = true; })));
    if (!alive(t)) return;
    CAT.items.push(...fresh);
    $('#catgrid').insertAdjacentHTML('beforeend', fresh.filter(catVisible).map(catCard).join(''));
    catStatus();
  } finally { CAT.loading = false; }
  // Mientras el final siga cerca (pantalla sin llenar o el usuario ya abajo), sigue cargando.
  // No basta con el IntersectionObserver: solo avisa cuando el final ENTRA en vista, y con el
  // filtro de fotos cada tanda añade pocas tarjetas, así que el final nunca llega a salir.
  if (alive(t) && !CAT.done && catNear()) setTimeout(() => CAT.kick?.(), 50);
}

function catStatus() {
  const el = $('#catEnd');
  if (!el) return;
  const shown = CAT.items.filter(catVisible).length;
  const label = CAT.foto === 'con' ? 'con fotos' : 'sin fotos';
  el.textContent = `${num(shown)} especies ${label} de ${num(CAT.items.length)} revisadas` + (CAT.done ? ' · fin del catálogo.' : ' · sigue bajando');
}

function catCard(x) {
  const wd = x.wd || {};
  const arca = FICHAS.has(x.name.toLowerCase());
  const es = arca ? FICHAS.get(x.name.toLowerCase()).nombre : wd.es;
  return `<a class="ccard${arca ? ' has-arca' : ''}" id="c-${api.fichaSlug(x.name)}" href="#/nombre/${encodeURIComponent(x.name)}">
    <figure class="ph">${wd.img
      ? `<img loading="lazy" src="${esc(wd.img)}" alt="${esc(es || x.name)}">`
      : `<span class="initial">${esc(x.name[0])}</span>`}</figure>
    <span class="cn">${esc(es ? cap(es) : '')}</span>
    <i class="sn">${esc(x.name)}</i>
    <small>${esc([x.klass, x.family].filter(Boolean).join(' · '))}</small>
  </a>`;
}

// ======================= PIEZAS COMUNES =======================
function card(x) {
  const sp = isSpecies(x.rank);
  const href = sp ? `#/especie/${x.id}` : `#/taxon/${x.id}`;
  const p = bestPhoto(x);
  const st = iucnFromTaxon(x);
  const common = cap(x.preferred_common_name);
  const arca = sp && FICHAS.has(x.name.toLowerCase());
  return `<a class="card${arca ? ' has-arca' : ''}" href="${href}">
    <figure class="ph">${photoOk(p)
      ? `<img loading="lazy" src="${esc(p.medium_url || p.square_url)}" alt="${esc(common || x.name)}"><figcaption>${esc(p.attribution)}</figcaption>`
      : `<span class="nophoto">${NOPHOTO}</span>`}</figure>
    <div class="ctxt">
      ${sp ? '' : `<span class="rank">${esc(rankEs(x.rank))}</span>`}
      <h3>${esc(common || x.name)}</h3>
      ${common ? `<p class="sci ${sp || x.rank === 'genus' ? 'it' : ''}">${esc(x.name)}</p>` : ''}
      ${st ? `<span class="badge" style="--c:${st.color};--t:${st.text}" title="${esc(st.label)}">${st.code}</span>` : ''}
    </div>
  </a>`;
}

function crumbs(tx) {
  const keep = ['class', 'order', 'family', 'genus'];
  const chain = (tx.ancestors || []).filter(a => keep.includes(a.rank));
  return `<nav class="crumbs"><a href="#/">Inicio</a>${chain.map(a =>
    `<a href="#/taxon/${a.id}">${esc(cap(a.preferred_common_name) || a.name)}</a>`).join('')}<span>${esc(cap(tx.preferred_common_name) || tx.name)}</span></nav>`;
}

function setPhoto(fig, p, alt) {
  if (!fig) return;
  fig.innerHTML = photoOk(p)
    ? `<img src="${esc(p.medium_url || p.square_url)}" alt="${esc(alt)}"><figcaption>${esc(p.attribution)}</figcaption>`
    : `<span class="nophoto">${NOPHOTO}</span>`;
}

const skeletons = n => Array.from({ length: n }, () =>
  '<div class="card sk-card"><figure class="ph"><span class="sk"></span></figure><div class="ctxt"><span class="sk-line"></span><span class="sk-line short"></span></div></div>').join('');

const loadingView = () => `<section class="wrap thead"><span class="sk-line short"></span><span class="sk-line big"></span></section><section class="wrap"><div class="grid">${skeletons(8)}</div></section>`;

function notFoundView() {
  main.innerHTML = `<section class="wrap thead"><h1>No encontramos este animal</h1>
    <p class="lead dark">Puede que el enlace esté mal o que el taxón ya no exista en iNaturalist.</p>
    <p><a class="more" href="#/">Volver al inicio</a></p></section>`;
}

function errorView(err) {
  main.innerHTML = `<section class="wrap thead"><h1>Algo no ha ido bien</h1>
    <p class="lead dark">${esc(err.message || 'Error desconocido')}</p>
    <p><button class="more" id="retry">Reintentar</button></p></section>`;
  $('#retry').onclick = route;
}

function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  document.body.append(el);
  setTimeout(() => el.remove(), 3500);
}

// Arranque: al final, cuando ya están definidas todas las funciones y constantes
addEventListener('hashchange', route);
// Botones que bajan a una sección de la misma página (data-scroll-to="slug de la sección")
document.addEventListener('click', e => {
  const b = e.target.closest('[data-scroll-to]');
  const sec = b && document.getElementById('sec-' + b.dataset.scrollTo);
  if (!sec) return;
  sec.focus({ preventScroll: true });
  sec.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
});
setupSearch();
route();
mountColibri(); // colibrí de la esquina: visible en todas las páginas
mountBichos(); // hormigas, oruga y mariquita en la zona de los insectos
mountMariposa(); // de vez en cuando pasa una mariposa
mountEventos(); // evento especial al entrar en cualquier grupo desde la portada
