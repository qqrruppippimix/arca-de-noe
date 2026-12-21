// Utilidades: escapado de texto, nombres de rangos, categorías UICN y licencias.
import { CONFIG } from './config.js?v=20261221o';

// Todo dato que llega de una API se escapa antes de entrar en el HTML.
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

export const cap = s => (s ? s[0].toUpperCase() + s.slice(1) : '');
export const num = n => new Intl.NumberFormat('es-ES').format(n);

const SPECIES_RANKS = ['species', 'subspecies', 'variety', 'form', 'hybrid'];
export const isSpecies = rank => SPECIES_RANKS.includes(rank);

const RANKS = {
  kingdom: 'Reino', phylum: 'Filo', subphylum: 'Subfilo', superclass: 'Superclase',
  class: 'Clase', subclass: 'Subclase', infraclass: 'Infraclase', superorder: 'Superorden',
  order: 'Orden', suborder: 'Suborden', infraorder: 'Infraorden', parvorder: 'Parvorden',
  zoosection: 'Sección', zoosubsection: 'Subsección', superfamily: 'Superfamilia',
  epifamily: 'Epifamilia', family: 'Familia', subfamily: 'Subfamilia', supertribe: 'Supertribu',
  tribe: 'Tribu', subtribe: 'Subtribu', genus: 'Género', genushybrid: 'Híbrido de género',
  subgenus: 'Subgénero', section: 'Sección', subsection: 'Subsección', complex: 'Complejo',
  species: 'Especie', hybrid: 'Híbrido', subspecies: 'Subespecie', variety: 'Variedad', form: 'Forma',
};
export const rankEs = r => RANKS[r] || cap(r || '');

// Rangos que se muestran en la taxonomía de la ficha.
export const MAIN_RANKS = ['kingdom', 'phylum', 'class', 'order', 'family', 'genus', 'species', 'subspecies'];

// ---- UICN ----
export const IUCN_SCALE = [
  { code: 'LC', label: 'Preocupación menor', color: '#60c659', text: '#0b2a07' },
  { code: 'NT', label: 'Casi amenazada', color: '#cce226', text: '#2a3000' },
  { code: 'VU', label: 'Vulnerable', color: '#f9e814', text: '#2e2a00' },
  { code: 'EN', label: 'En peligro', color: '#fc7f3f', text: '#2e1100' },
  { code: 'CR', label: 'En peligro crítico', color: '#d81e05', text: '#ffffff' },
  { code: 'EW', label: 'Extinta en estado silvestre', color: '#542344', text: '#ffffff' },
  { code: 'EX', label: 'Extinta', color: '#000000', text: '#ffffff' },
];
const IUCN_EXTRA = {
  DD: { code: 'DD', label: 'Datos insuficientes', color: '#d1d1c6', text: '#222' },
  NE: { code: 'NE', label: 'No evaluada', color: '#ffffff', text: '#222' },
};
const IUCN_NUM = { 0: 'NE', 5: 'DD', 10: 'LC', 20: 'NT', 30: 'VU', 40: 'EN', 50: 'CR', 60: 'EW', 70: 'EX' };

export function iucnFromCode(code) {
  if (!code) return null;
  const c = String(code).toUpperCase();
  return IUCN_SCALE.find(x => x.code === c) || IUCN_EXTRA[c] || null;
}

// Estado global (no regional) que trae iNaturalist en un taxón.
export function iucnFromTaxon(tx) {
  if (!tx) return null;
  const list = [tx.conservation_status, ...(tx.conservation_statuses || [])].filter(Boolean);
  const global = list.find(s => !s.place && !s.place_id && /iucn/i.test(s.authority || ''))
    || list.find(s => !s.place && !s.place_id);
  if (!global) return null;
  return iucnFromCode(global.status) || iucnFromCode(IUCN_NUM[global.iucn]);
}

// ---- Licencias de fotos ----
const OPEN = ['cc0', 'pd', 'cc-by', 'cc-by-sa', 'unsplash'];
const NC = ['cc-by-nc', 'cc-by-nc-sa'];

export function photoOk(p) {
  if (!p) return false;
  const code = (p.license_code || '').toLowerCase();
  return OPEN.includes(code) || (CONFIG.allowNC && NC.includes(code));
}

export const licenseLabel = code => ({
  'cc0': 'CC0', 'pd': 'Dominio público', 'cc-by': 'CC BY', 'cc-by-sa': 'CC BY-SA',
  'cc-by-nc': 'CC BY-NC', 'cc-by-nc-sa': 'CC BY-NC-SA', 'unsplash': 'Licencia Unsplash',
}[code] || code || '');

export const licenseUrl = code => (code === 'unsplash' ? 'https://unsplash.com/license'
  : code === 'pd' ? 'https://creativecommons.org/publicdomain/mark/1.0/deed.es'
  : code === 'cc0'
  ? 'https://creativecommons.org/publicdomain/zero/1.0/deed.es'
  : `https://creativecommons.org/licenses/${String(code).replace('cc-', '')}/4.0/deed.es`);

// Mejor foto válida de un taxón de iNaturalist: la principal si su licencia vale;
// si no, la primera de su galería (taxon_photos) o la de reserva que se haya buscado aparte.
export function bestPhoto(tx) {
  if (!tx) return null;
  if (photoOk(tx.default_photo)) return tx.default_photo;
  const g = (tx.taxon_photos || []).map(x => x.photo).find(photoOk);
  return g || (photoOk(tx.extra_photo) ? tx.extra_photo : null);
}

// Convierte una foto de iNaturalist en el formato común de la galería.
export function inatPhoto(p) {
  const base = p.url || p.square_url || '';
  const src = p.medium_url || base.replace('/square.', '/medium.');
  const code = (p.license_code || '').toLowerCase();
  return {
    src,
    large: p.large_url || p.original_url || base.replace('/square.', '/large.') || src,
    credit: p.attribution || '',
    license: licenseLabel(code),
    licenseUrl: licenseUrl(code),
    link: p.page_url || (p.id ? `https://www.inaturalist.org/photos/${p.id}` : 'https://www.inaturalist.org'),
    origin: p.origin || 'iNaturalist',
  };
}

// Pausa a la espera
export const sleep = ms => new Promise(r => setTimeout(r, ms));

// Retrasa una función mientras se sigue llamando (buscador)
export function debounce(fn, ms) {
  let t;
  return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
}
