// Lo que cuenta el colibrí cuando está posado en una tarjeta o en la foto de una ficha.
// Primero usa los textos propios del Arca; si no los hay, iNaturalist y Wikipedia en español.
import * as api from './api.js?v=20261222j';
import { esc, cap, num, isSpecies, rankEs, iucnFromTaxon } from './util.js?v=20261222j';
import { GROUPS } from './config.js?v=20261222j';

// Primeras frases completas de un texto, sin pasar de "tope" letras.
function resumen(texto, tope = 230) {
  const partes = globalThis.Intl?.Segmenter ? [...new Intl.Segmenter('es', { granularity: 'sentence' }).segment(texto)].map(s => s.segment) : texto.split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÑ])/).map(s => s + ' ');
  let r = ''; for (const p of partes) { if (r && (r + p).length > tope) break; r += p; }
  r = r.trim(); return r.length > tope * 1.5 ? r.slice(0, tope).replace(/\s+\S*$/, '') + '…' : r;
}
const lista = a => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} y ${a.at(-1)}`;
const barajar = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);

// Nombre que se ve en la tarjeta (sirve mientras llegan los datos).
export function nombreDe(el) {
  const t = el.querySelector('h2, h3, .cn')?.textContent.trim() || el.querySelector('.sn')?.textContent.trim();
  return t || document.querySelector('#main h1')?.textContent.trim() || '';
}

async function wiki(sci, comun) {
  const s = await api.getBestSummary(sci, comun).catch(() => null);
  return s?.lang === 'es' ? { t: esc(resumen(s.extract)), fuente: ['Wikipedia', s.url] } : null;
}

async function deEspecie(sci, tx) {
  const f = await api.getFicha(sci).catch(() => null), comun = f?.nombre || cap(tx?.preferred_common_name), datos = [];
  if (f) {
    datos.push({ t: esc(resumen(f.descripcion)) }, ...barajar(f.curiosidades || []).map(c => ({ t: esc(c) })));
    if (f.habitat) datos.push({ t: `<b>Dónde vive:</b> ${esc(f.habitat)}` });
    if (f.dieta) datos.push({ t: `<b>Qué come:</b> ${esc(f.dieta)}` });
  } else { const w = await wiki(sci, comun); if (w) datos.push(w); }
  const st = iucnFromTaxon(tx), fam = tx?.ancestors?.find(a => a.rank === 'family'), orden = tx?.ancestors?.find(a => a.rank === 'order');
  if (st && !['NE'].includes(st.code)) datos.push({ t: `<b>Estado de conservación:</b> ${esc(st.label.toLowerCase())} (${st.code}).` });
  const nom = a => esc(cap(a.preferred_common_name) || a.name), linaje = [fam && `<b>Familia:</b> ${nom(fam)}.`, orden && `<b>Orden:</b> ${nom(orden)}.`].filter(Boolean);
  if (linaje.length) datos.push({ t: linaje.join(' ') });
  return { titulo: comun || sci, sci: comun ? sci : '', datos };
}

async function deTaxon(id) {
  const tx = await api.getTaxon(id); if (!tx) return null;
  if (isSpecies(tx.rank)) return deEspecie(tx.name, tx);
  const comun = cap(tx.preferred_common_name), [w, sp] = await Promise.all([wiki(tx.name, comun), api.getSpeciesUnder(id).catch(() => null)]), datos = w ? [w] : [];
  const n = sp?.total_results, padre = tx.ancestors?.filter(a => ['class', 'order', 'family'].includes(a.rank)).at(-1);
  if (n) datos.push({ t: `<b>${esc(rankEs(tx.rank))}</b>${padre ? ` dentro de ${esc(cap(padre.preferred_common_name) || padre.name)}` : ''}. Reúne ${n === 1 ? 'una sola especie' : `<b>${num(n)}</b> especies`} en iNaturalist.` });
  const ej = (sp?.results || []).filter(x => x.preferred_common_name).slice(0, 3).map(x => `<a href="#/especie/${x.id}">${esc(x.preferred_common_name)}</a>`);
  if (ej.length) datos.push({ t: `${ej.length > 1 ? 'Los más observados son' : 'El más observado es'}: ${lista(ej)}.` });
  return { titulo: comun || tx.name, sci: comun ? tx.name : '', datos };
}

async function deGrupo(slug) {
  const g = GROUPS.find(x => x.slug === slug); if (!g) return null;
  const datos = [{ t: `${esc(g.blurb)} Se conocen unas <b>${num(g.approx)}</b> especies.` }];
  const fichas = barajar((await api.getFichasIndex()).filter(f => f.grupo === slug)).slice(0, 3);
  for (const f of await Promise.all(fichas.map(f => api.getFicha(f.cientifico).catch(() => null)))) {
    const c = f && barajar(f.curiosidades || [])[0]; if (c) datos.push({ t: `<b>${esc(f.nombre)}:</b> ${esc(c)}`, enlace: [`#/nombre/${encodeURIComponent(f.cientifico)}`, 'Ver su ficha'] });
  }
  return { titulo: g.name, sci: '', datos };
}

// Devuelve { titulo, sci, datos: [{ t, enlace?, fuente? }], href, enlace } o null.
export async function infoDe(el) {
  const enlace = el.closest('a[href^="#/"]')?.getAttribute('href'), [, tipo, ...resto] = decodeURIComponent((enlace || location.hash).split('?')[0]).split('/'), clave = resto.join('/');
  const r = tipo === 'grupo' ? await deGrupo(clave) : tipo === 'taxon' || tipo === 'especie' ? await deTaxon(parseInt(clave, 10)) : tipo === 'nombre' ? await deEspecie(clave, null) : null;
  const grupo = el.querySelector('small')?.textContent.trim(); // catálogo A–Z: de las especies muy raras, al menos su clase y su familia
  if (r && !r.datos.length && grupo) r.datos.push({ t: `<b>Clase y familia:</b> ${esc(grupo)}. De esta especie hay muy poca información abierta.` });
  return r?.datos.length ? { ...r, href: enlace, enlace: tipo === 'especie' || tipo === 'nombre' ? 'Ver la ficha' : 'Explorar el grupo' } : null;
}
