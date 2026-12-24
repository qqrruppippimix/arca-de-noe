// Evento especial al entrar en un grupo desde la portada: 15 segundos de vídeo real de esos animales difuminado de fondo, por detrás de las tarjetas.
// Los vídeos se ven en directo desde Wikimedia Commons, con su autor y su licencia. No interceptan clics y se cortan al cambiar de página o con Escape.
import { crearSalto, FOTO } from './salto.js?v=20261224e';

const BASE = 'https://upload.wikimedia.org/wikipedia/commons/';
const VIDEOS = {
  arrecife: { ruta: '2/24/Tropical_Fish_Banner_Fish_on_Coral_Reef.webm', autor: 'underwatercam', lic: 'CC BY 3.0', hd: true },
  elefantes: { ruta: 'd/dc/Elephants_in_Malawi_-_2018_Aug.webm', autor: 'Nesnad', lic: 'CC BY-SA 4.0', hd: true },
  nus: { ruta: '2/28/Blue_Wildebeests_(Connochaetes_taurinus)_coming_to_drink_....webm', autor: 'Bernard Dupont', lic: 'CC BY-SA 2.0', hd: true },
  flamencos: { ruta: '7/7a/Lesser_flamingos_courtship_display_dance.webm', autor: 'Shiv’s fotografia', lic: 'CC BY 4.0', hd: true },
  estorninos: { ruta: 'a/aa/Flock_of_starlings_(Sturnus_vulgaris).webm', autor: 'Karen Roe', lic: 'CC BY 2.0', hd: true },
  serpiente: { ruta: '0/04/Snake_on_a_beach.webm', autor: 'Natasha Redina', lic: 'CC BY 3.0', hd: true },
  camaleon: { ruta: '9/90/Furcifer_pardalis_moving_eyes.ogv', autor: 'MatthiasKabel', lic: 'CC BY-SA 3.0', hd: true },
  tortuga: { ruta: 'd/db/Galapagos_tortoise_(Chelonoidis_nigra).webm', autor: 'pantxorama', lic: 'CC BY-SA 2.0', hd: true },
  ranita: { ruta: '0/05/Hyla_arborea_-_2014-05-21.webm', autor: 'Pristurus', lic: 'CC BY-SA 3.0', hd: true },
  monarca: { ruta: '5/5a/Monarch_Butterfly_G_Barker_2023.ogg', autor: 'Geoff Barker', lic: 'CC BY-SA 4.0' },
  acraea: { ruta: '1/1c/Nectaring_activity_of_Acraea_terpsicore_(Linnaeus,_1758)_-_Tawny_Coster_on_Lantana_camara_flower_DSC_3008.webm', autor: 'Sandipoutsider', lic: 'CC BY-SA 4.0' },
  saltarina: { ruta: '0/07/Jumping_Spider_preying_on_Sharpshooter.webm', autor: 'Katja Schulz', lic: 'CC BY 2.0', hd: true },
  tejedora: { ruta: '3/3a/Marbled_orb-weaver_on_the_move.webm', autor: 'Katja Schulz', lic: 'CC BY 2.0' },
  ermitano: { ruta: '6/6e/Hermit_crab_in_Bakkhali_September_2025_by_Tisha_Mukherjee.webm', autor: 'Tisha Mukherjee', lic: 'CC BY-SA 4.0', hd: true },
  cangrejo: { ruta: 'd/d9/King_crab_eating_a_brittle_star.webm', autor: 'NOAA Ocean Exploration', lic: 'dominio público' },
  bola: { ruta: '6/6a/Pill_millipede_walking.webm', autor: 'L. Shyamal', lic: 'CC0' },
  milpies: { ruta: 'c/c3/Millipede_from_Ecuador.webm', autor: 'Andreas Kay', lic: 'CC BY 3.0' },
  caracol: { ruta: '1/16/Tiny_Snail_Eating_Slime_Mould_(video).webm', autor: 'Katja Schulz', lic: 'CC BY 2.0', hd: true },
  pulpo: { ruta: '9/99/Octopus_vulgaris_-_5919.ogg', autor: 'Amada44', lic: 'CC BY-SA 3.0', hd: true },
  ortiga: { ruta: '0/0c/Pacific_sea_nettle_jellyfish_(Chrysaora_fuscescens).webm', autor: 'Guillaume Paumier', lic: 'CC BY 3.0', hd: true },
  ortigas: { ruta: '0/03/Chrysaora_fuscescens_swimming.webm', autor: 'Eric Polk', lic: 'CC BY-SA 4.0', hd: true },
  estrella: { ruta: '4/45/EchinasterSepositus.ogv', autor: 'EsMynt', lic: 'CC BY-SA 4.0', hd: true },
  voltereta: { ruta: "f/f3/A_starfish's_flip.webm", autor: 'acagastya', lic: 'CC0' },
  lombriz: { ruta: 'b/bd/Earthworm_moving.webm', autor: 'Syrio', lic: 'CC BY-SA 4.0', hd: true },
  fuego: { ruta: '1/1b/Gandoli_-_Vermocane.ogv', autor: 'Francesco Ranieri', lic: 'CC BY-SA 4.0', hd: true },
  tubos: { ruta: '2/21/Phenotypic-Variation-and-Fitness-in-a-Metapopulation-of-Tubeworms-(Ridgeia-piscesae-Jones)-at-pone.0110578.s003.ogv', autor: 'Tunnicliffe, St. Germain y Hilario', lic: 'CC BY 4.0' },
  cuerda: { ruta: 'a/a7/Jolthead_Porgy_(Calamus_bajonado)_-_August_2026.webm', autor: 'TropicLens', lic: 'CC BY-SA 4.0', hd: true },
  cristal: { ruta: '0/09/Okeanos_Explorer_on_Horizon_Guyot.webm', autor: 'NOAA Ocean Exploration', lic: 'dominio público' },
};
// Planos de cada grupo: [vídeo, segundo en que empieza, segundos que dura (suman 15), encuadre vertical, velocidad]
const ESCENAS = {
  mamiferos: { alto: .86, planos: [['elefantes', 32.5, 8, '40%'], ['nus', 4.6, 7, '40%']] },
  aves: { alto: .86, planos: [['estorninos', 12.2, 7.5, '45%'], ['flamencos', 111.6, 7.5, '35%']] },
  reptiles: { alto: .86, planos: [['serpiente', 51, 5, '50%'], ['camaleon', 4, 4.6, '12%'], ['tortuga', 9, 5.4, '45%']] },
  anfibios: { alto: .86, planos: [['ranita', 62, 7.5, '30%'], ['ranita', 99, 7.5, '20%']] },
  peces: { alto: .6, agua: true, salto: true, planos: [['arrecife', 0, 15, '70%', .86]] },
  insectos: { alto: .86, planos: [['monarca', 4, 7.5, '45%'], ['acraea', 1, 7.5, '30%']] },
  aracnidos: { alto: .86, planos: [['saltarina', 16, 7.5, '45%'], ['tejedora', 28, 7.5, '50%']] },
  crustaceos: { alto: .86, planos: [['ermitano', .5, 7.5, '55%'], ['cangrejo', 37, 7.5, '45%']] },
  miriapodos: { alto: .86, planos: [['bola', 12, 7.5, '50%'], ['milpies', 1, 7.5, '45%']] },
  moluscos: { alto: .86, planos: [['caracol', 33, 7, '45%'], ['pulpo', .8, 8, '35%']] },
  cnidarios: { alto: .74, agua: true, planos: [['ortiga', 2, 7, '45%'], ['ortigas', 3, 8, '45%']] },
  equinodermos: { alto: .86, planos: [['estrella', 3.6, 7.4, '55%', .56], ['voltereta', 142, 7.6, '45%', 4]] },
  anelidos: { alto: .86, planos: [['lombriz', 8, 5, '50%'], ['fuego', 88, 5, '55%'], ['tubos', 12, 5, '50%']] },
  esponjas: { alto: .74, agua: true, planos: [['cuerda', 3, 7.5, '45%'], ['cristal', 57.6, 7.5, '40%']] },
};
const FUNDIDO = .9, ESPERA = 12; // segundos de fundido entre planos y de espera máxima a que cargue el vídeo
const suave = (t, a, b) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let pedido = null, actual = null;

// Solo cuenta si se entra pinchando en la tarjeta de la portada (no al recargar ni al volver atrás)
export function mountEventos() {
  document.addEventListener('click', e => {
    const a = e.target.closest?.('a.group');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || quieto()) return;
    const slug = a.getAttribute('href').split('/').pop();
    if (ESCENAS[slug]) pedido = { slug, ev: preparar(slug) }; // el vídeo se va cargando mientras se abre la página
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') cortarEvento(); });
}

// Lo llama la vista de grupo al abrirse
export function eventoGrupo(slug) {
  const p = pedido;
  pedido = null;
  if (p?.slug === slug) { actual = p.ev; actual.empieza(); }
}
export function cortarEvento() { actual?.corta(); actual = null; }

const enlace = (f, d) => `<a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(f)}" target="_blank" rel="noopener">${d.autor}</a> · ${d.lic}`;
function fuentes(v, video, t) {
  const f = video.ruta.split('/').pop(), c = p => BASE + 'transcoded/' + video.ruta.split('/').map(encodeURIComponent).join('/') + '/' + encodeURIComponent(f) + p;
  const grande = video.hd && innerWidth * Math.min(2, devicePixelRatio || 1) > 900 && !navigator.connection?.saveData;
  for (const [src, type] of [[c(grande ? '.1080p.vp9.webm' : '.480p.vp9.webm'), 'video/webm; codecs="vp9"'], [c('.360p.mpeg4.mov'), 'video/mp4']]) {
    const s = document.createElement('source'); s.src = `${src}#t=${t}`; s.type = type; v.append(s);
  }
}

export function preparar(slug) {
  const esc = ESCENAS[slug], caja = document.createElement('div'), pantalla = document.createElement('div'), cred = document.createElement('p');
  caja.className = `evento${esc.agua ? ' evento--agua' : ''}`; caja.style.setProperty('--alto', esc.alto); cred.className = 'evento-credito'; pantalla.className = 'evento-planos'; caja.append(pantalla);
  let ini = 0;
  const planos = esc.planos.map(([id, seg, dura, y, vel]) => {
    const v = document.createElement('video');
    v.muted = v.playsInline = true; v.preload = 'auto'; v.disablePictureInPicture = true; v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1;
    v.style.objectPosition = `50% ${y}`; if (vel) v.defaultPlaybackRate = v.playbackRate = vel;
    fuentes(v, VIDEOS[id], seg); v.load();
    pantalla.append(v);
    const p = { v, id, ini, dura }; ini += dura; return p;
  });
  const total = ini;
  let raf = 0, tope = 0, fin = false, t = 0, antes = 0, espera = 0, puesto = null, svg = null, salto = null;
  if (esc.agua) { // línea de la superficie
    caja.insertAdjacentHTML('beforeend', '<svg aria-hidden="true"><path class="lamina"/><path class="reflejo"/></svg>');
    svg = caja.querySelectorAll('path');
    if (esc.salto) salto = crearSalto();
  }
  const quita = () => { fin = true; cancelAnimationFrame(raf); clearTimeout(tope); planos.forEach(p => { p.v.pause(); p.v.replaceChildren(); p.v.removeAttribute('src'); p.v.load(); }); caja.remove(); cred.remove(); salto?.lienzo.remove(); if (!document.querySelector('.evento')) document.body.classList.remove('con-evento'); };

  function olas(sube, dt) { // el agua entra desde abajo con oleaje
    const W = caja.clientWidth, H = caja.clientHeight, k = W < 700 ? .6 : 1, pts = [], base = H - (H - 34 * k) * sube;
    const alt = x => base + (Math.sin(x * .0062 / k - t * 1.5) * 11 + Math.sin(x * .0151 / k - t * 2.3 + 1) * 5 + Math.sin(x * .033 / k + t * 3.1) * 2) * k * (1 + 1.6 * (1 - sube)) + (salto?.onda(x, t) ?? 0);
    for (let x = 0; x <= W + 12; x += 12) pts.push([x, alt(x)]);
    const linea = pts.map(([x, y]) => `${x} ${y.toFixed(1)}`).join(' L');
    caja.style.setProperty('--agua', `path("M${linea} L${W + 12} ${H} L0 ${H} Z")`);
    svg[0].setAttribute('d', `M${linea}`); svg[1].setAttribute('d', `M${pts.map(([x, y]) => `${x} ${(y + 9 * k + Math.sin(x * .02 + t * 2) * 3).toFixed(1)}`).join(' L')}`);
    const arriba = innerHeight - H; salto?.pinta(t, dt, x => arriba + alt(x), sube > .9);
  }
  function paso(ahora) {
    if (fin) return;
    const v0 = planos.find(p => t < p.ini + p.dura) || planos.at(-1);
    // si la red se atasca, el reloj espera al vídeo en lugar de saltarse el plano
    const pasa = antes ? Math.min(.1, (ahora - antes) / 1000) : 0, listo = v0.v.readyState >= 3 || v0.v.ended || espera > 3;
    const dt = listo ? pasa : 0;
    if (!listo) { espera += pasa; if (espera > 3) t = Math.max(t, total - 1.8); } // y si tarda demasiado, termina con lo que ya se ve
    t += dt;
    antes = ahora;
    if (t >= total) { if (actual === ev) actual = null; return quita(); }
    planos.forEach((p, i) => {
      const op = !i ? 1 : p.v.readyState < 2 ? 0 : suave(t, p.ini - FUNDIDO / 2, p.ini + FUNDIDO / 2);
      p.v.style.opacity = op;
      if (op > 0 && t < p.ini + p.dura + FUNDIDO) { if (p.v.paused && !p.v.ended) p.v.play().catch(() => {}); } else if (!p.v.paused) p.v.pause();
      if (t >= p.ini && puesto !== p.id && t < p.ini + p.dura) { puesto = p.id; const d = VIDEOS[p.id]; cred.innerHTML = `Vídeo: ${enlace(d.ruta.split('/').pop(), d)}${salto ? ` · Foto: ${enlace(FOTO.pagina, FOTO)}` : ''}`; }
    });
    const s = suave(t, 0, 1.8) * (1 - suave(t, total - 1.7, total));
    if (esc.agua) olas(s, dt); else { caja.style.opacity = s; caja.style.translate = `0 ${(1 - s) * 18}%`; }
    cred.style.opacity = s;
    raf = requestAnimationFrame(paso);
  }
  const ev = {
    empieza() {
      document.body.append(caja, cred); document.body.classList.add('con-evento');
      if (salto) { document.body.append(salto.lienzo); salto.mide(); }
      const v = planos[0].v, ya = () => { clearTimeout(tope); if (!fin && !raf) raf = requestAnimationFrame(paso); };
      if (v.readyState >= 3) ya(); else v.addEventListener('canplay', ya, { once: true });
      tope = setTimeout(() => { if (!raf) quita(); }, ESPERA * 1000); // sin conexión suficiente, no pasa nada
    },
    corta() { if (fin) return; fin = true; cancelAnimationFrame(raf); caja.style.transition = 'opacity .3s'; caja.style.opacity = 0; cred.remove(); salto?.lienzo.remove(); setTimeout(quita, 320); },
  };
  return ev;
}
