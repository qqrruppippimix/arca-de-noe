// «Parejas del Arca»: se ven las tarjetas unos segundos, se dan la vuelta y hay que recordar dónde estaba cada pareja.
// En cada nivel hay menos tiempo por pareja y, cada dos niveles, una pareja más. Lo abre js/juegos.js, que aporta el panel y la voz del colibrí.
import { ANIMALES } from './juegos/animales.js?v=20261225d';

const VIDAS = 3, CLAVE = 'arca-parejas', MAX_PARES = 12, PAREJA = 100, RACHA = 25, SEGUNDO = 10, MIRADA = 1.8;
export const nivelDe = n => {
  const pares = Math.min(MAX_PARES, 3 + (n >> 1));
  return { pares, seg: Math.round(pares * Math.max(2.8, 10 - .45 * (n - 1))), ver: Math.round(1 + pares * Math.max(.8, 1.5 - .05 * n)) };
};
const foto = a => `https://inaturalist-open-data.s3.amazonaws.com/photos/${a.foto}`;
const BIEN = ['¡Pareja!', '¡Qué memoria!', '¡Ahí estaban!', '¡Encontrados!'], MAL = ['Esas no. ¡Acuérdate de dónde están!', 'Casi. Ya sabes dos sitios más.', '¡Uy! Prueba otra vez.'];

export function crearParejas({ caja, dice, pantalla, explicar, alParar, colibri, vidas, esc, num, baraja, alguna }) {
  let g = null; // partida: { nivel, vidas, puntos, parejas, vistazo, vistos, mesa }
  const record = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch { return {}; } };
  const autores = l => `<details class="pj-autores"><summary>Autores de las fotos</summary><p>${l.map(a => `${esc(a.nombre)}: ${esc(a.autor)} (${a.lic})`).join(' · ')}. Fotos de iNaturalist.</p></details>`;
  const resumen = n => { const k = nivelDe(n); return `${k.pares * 2} tarjetas y ${k.seg} segundos`; };

  function inicio() {
    g = null; const r = record();
    explicar('Parejas del Arca', [
      ['Memoriza', 'Verás las tarjetas unos segundos. Fíjate bien en dónde está cada animal.'],
      ['Encuentra', 'Luego se dan la vuelta. Pulsa una y después otra para descubrir cada pareja antes de que se acabe el tiempo.'],
      ['Los niveles', 'Cada vez es más difícil: menos tiempo por pareja y más tarjetas.'],
      ['Las vidas', `Tienes ${VIDAS}. Pierdes una si se acaba el tiempo, y repites el nivel.`],
      ['Mi ayuda', 'Una vez por partida puedes pedirme un vistazo y destapo todas un momento.'],
    ], '¡A ver esa memoria! Te cuento cómo se juega.', '¿Listo? Pulsa «Empezar» cuando quieras.', `<button type="button" class="jg-suave" data-hub>Otros juegos</button>${r.puntos ? `<span class="jg-marca">Récord: ${num(r.puntos)} puntos, nivel ${r.nivel}</span>` : ''}`, empezar);
  }
  function empezar() { g = { nivel: 1, vidas: VIDAS, puntos: 0, parejas: 0, vistazo: true, vistos: [] }; repartir(); }

  // Carga las fotos antes de enseñar nada; si alguna falla, pone otro animal en su lugar
  async function elegir(cuantos) {
    const nuevos = ANIMALES.filter(a => !g.vistos.includes(a)), cola = [...baraja(nuevos), ...baraja(ANIMALES.filter(a => g.vistos.includes(a)))], ok = [];
    const carga = a => new Promise(si => { const i = new Image(), t = setTimeout(() => si(null), 9000); i.onload = () => { clearTimeout(t); si(a); }; i.onerror = () => { clearTimeout(t); si(null); }; i.src = foto(a); });
    while (ok.length < cuantos && cola.length) ok.push(...(await Promise.all(cola.splice(0, cuantos - ok.length).map(carga))).filter(Boolean));
    return ok;
  }
  async function repartir() {
    const yo = g, k = nivelDe(g.nivel);
    pantalla('espera', `<p class="jg-tema">Nivel ${g.nivel}</p><h2>Barajando las tarjetas…</h2>`); dice(g.nivel === 1 ? '¡Allá vamos! Prepara bien los ojos.' : `Nivel ${g.nivel}: ${resumen(g.nivel)}.`, 4);
    const l = await elegir(k.pares); if (g !== yo || !caja.isConnected || caja.parentNode.dataset.pantalla !== 'espera') return;
    if (l.length < k.pares) { pantalla('espera', '<h2>No he podido traer las fotos</h2><p>Comprueba tu conexión y prueba otra vez.</p><p class="jg-botones"><button type="button" class="btn btn--coral" data-pj="repetir">Reintentar</button><button type="button" class="jg-suave" data-hub>Otros juegos</button></p>'); dice('Las fotos no han llegado. ¿Probamos de nuevo?', 5); return; }
    g.vistos = [...g.vistos.filter(a => !l.includes(a)), ...l]; if (g.vistos.length > ANIMALES.length - MAX_PARES) g.vistos = g.vistos.slice(-MAX_PARES);
    mesa(baraja([...l, ...l]).map(a => ({ a, hecha: false })), l, k);
  }

  function mesa(cartas, animales, k) {
    let fase = 'ver', queda = k.ver, total = k.ver, abiertas = [], racha = 0, fallos = 0, aviso = false, antes = performance.now(), vuelta = 0, mirando = 0;
    pantalla('tablero', `
      <div class="pj-arriba"><div class="jg-marcador">${vidas(g.vidas, VIDAS)}<span class="jg-puntos"><b>${num(g.puntos)}</b> puntos</span><span class="jg-racha">Nivel ${g.nivel}</span></div></div>
      <div class="jg-tiempo pj-viendo"><span class="jg-barra"><i></i></span><b role="timer" aria-label="Segundos restantes">${k.ver}</b></div>
      <div class="pj-linea"><p class="pj-fase" tabindex="-1">Memoriza las parejas</p><button type="button" class="jg-suave" data-pj="ya">Ya las tengo</button></div>
      <div class="pj-mesa">${cartas.map((c, i) => `<button type="button" class="pj-carta vista" data-pj="carta" data-c="${i}" disabled><span class="pj-cuerpo"><span class="pj-cara"><img src="${foto(c.a)}" alt="" draggable="false"><b>${esc(c.a.nombre)}</b></span><span class="pj-dorso"><img src="img/logo-simbolo.webp" alt="" draggable="false"></span></span></button>`).join('')}</div>
      <div class="jg-tras"></div>`);
    const $ = s => caja.querySelector(s), tablero = $('.pj-mesa'), bs = [...tablero.children], barra = $('.jg-barra i'), cifra = $('.jg-tiempo b'), linea = $('.pj-linea');
    dice(`Tienes ${k.ver} segundos para memorizarlas.`, 4); $('.pj-fase').focus({ preventScroll: true });

    // Tamaño: el mayor con el que caben todas sin desplazarse
    const medir = () => {
      const W = tablero.clientWidth, H = Math.max(230, innerHeight - tablero.getBoundingClientRect().top - (W < 500 ? 26 : 44)), sep = W < 500 ? 6 : 10, n = cartas.length; let mejor = { t: 0, c: 1 };
      for (let c = 2; c <= n; c++) { const f = Math.ceil(n / c), t = Math.min((W - sep * (c - 1)) / c, (H - sep * (f - 1)) / f, 190); if (n % c === 0 ? t > mejor.t - 4 : t > mejor.t + 8) mejor = { t, c }; }
      tablero.style.cssText = `--lado:${Math.floor(mejor.t)}px;--sep:${sep}px;grid-template-columns:repeat(${mejor.c},var(--lado))`; tablero.classList.toggle('chicas', mejor.t < 104);
    };
    medir(); addEventListener('resize', medir);

    const rotula = i => { const c = cartas[i]; bs[i].setAttribute('aria-label', bs[i].classList.contains('vista') ? `${c.a.nombre}${c.hecha ? ', pareja encontrada' : ''}` : `Tarjeta ${i + 1}, tapada`); };
    const gira = (i, arriba) => { bs[i].classList.toggle('vista', arriba); rotula(i); };
    cartas.forEach((_, i) => rotula(i));
    function tapar() {
      fase = 'juego'; queda = total = k.seg; antes = performance.now();
      bs.forEach((b, i) => { b.disabled = false; b.style.setProperty('--d', `${i * 22}ms`); gira(i, false); }); setTimeout(() => bs.forEach(b => b.style.removeProperty('--d')), 700);
      $('.jg-tiempo').classList.remove('pj-viendo'); linea.innerHTML = `<p class="pj-fase">Encuentra las ${k.pares} parejas</p>${g.vistazo ? '<button type="button" class="jg-suave" data-pj="vistazo">Pedir un vistazo al colibrí</button>' : ''}`;
      dice('¡Ahora tú! ¿Dónde estaban?', 4); colibri.gesto('aletea');
    }
    const cierraMal = () => { clearTimeout(vuelta); vuelta = 0; abiertas.forEach(i => { bs[i].classList.remove('mal'); gira(i, false); }); abiertas = []; };
    function tocar(i) {
      if (fase !== 'juego' || mirando || cartas[i].hecha) return;
      if (abiertas.length === 2) cierraMal(); // con dos falladas a la vista, seguir jugando las tapa
      if (abiertas.includes(i)) return;
      gira(i, true); abiertas.push(i); if (abiertas.length < 2) return;
      const [a, b] = abiertas;
      if (cartas[a].a === cartas[b].a) {
        abiertas = []; racha++; g.parejas++; g.puntos += PAREJA + RACHA * (racha - 1);
        for (const j of [a, b]) { cartas[j].hecha = true; bs[j].classList.add('hecha'); rotula(j); }
        $('.jg-puntos b').textContent = num(g.puntos);
        dice(`${alguna(BIEN)} ${cartas[a].a.nombre}.`, 3); colibri.gesto('aletea');
        if (cartas.every(c => c.hecha)) { fase = 'fin'; vuelta = setTimeout(superado, 900); }
      } else {
        racha = 0; fallos++; bs[a].classList.add('mal'); bs[b].classList.add('mal'); if (fallos % 3 === 1) dice(alguna(MAL), 3);
        vuelta = setTimeout(cierraMal, 950);
      }
    }
    function vistazo() {
      if (!g.vistazo || fase !== 'juego' || mirando) return; g.vistazo = false; caja.querySelector('[data-pj=vistazo]')?.remove(); cierraMal();
      cartas.forEach((c, i) => c.hecha || gira(i, true)); dice('¡Mira rápido!', 2); colibri.gesto('aletea');
      mirando = setTimeout(() => { mirando = 0; cartas.forEach((c, i) => c.hecha || gira(i, false)); antes = performance.now(); }, MIRADA * 1000);
    }
    const reloj = setInterval(() => {
      const ahora = performance.now(), dt = (ahora - antes) / 1000; antes = ahora;
      if (document.hidden || fase === 'fin' || mirando) return;
      queda = Math.max(0, queda - Math.min(dt, 1)); barra.style.transform = `scaleX(${queda / total})`; cifra.textContent = Math.ceil(queda);
      if (fase === 'juego' && queda <= 5 && !aviso) { aviso = true; $('.jg-tiempo').classList.add('prisa'); dice('¡Quedan cinco segundos!', 3); colibri.gesto('cola'); }
      if (!queda) fase === 'ver' ? tapar() : agotado();
    }, 100);
    alParar(() => { clearInterval(reloj); clearTimeout(vuelta); clearTimeout(mirando); removeEventListener('resize', medir); });

    function agotado() {
      fase = 'fin'; clearTimeout(vuelta); g.vidas--; colibri.gesto('triste');
      cartas.forEach((c, i) => { bs[i].classList.remove('mal'); bs[i].disabled = true; if (!c.hecha) { gira(i, true); bs[i].classList.add('perdida'); } });
      $('.jg-vidas').outerHTML = vidas(g.vidas, VIDAS);
      dice(g.vidas ? (g.vidas === 1 ? 'Se acabó el tiempo. Te queda una vida, ¡ánimo!' : 'Se acabó el tiempo. ¡A la próxima sale!') : 'Se acabaron las vidas, ¡pero qué memoria!', 5);
      linea.innerHTML = `<p class="pj-fase">Se acabó el tiempo</p><button type="button" class="btn btn--coral" data-pj="${g.vidas ? 'repetir' : 'final'}">${g.vidas ? 'Repetir el nivel' : 'Ver mi puntuación'}</button>`;
      linea.querySelector('.btn').focus({ preventScroll: true });
    }
    function superado() {
      const extra = Math.ceil(queda) * SEGUNDO, n = g.nivel, a = alguna(animales); g.puntos += extra; g.nivel++;
      pantalla('entre', `
        <div class="jg-marcador">${vidas(g.vidas, VIDAS)}<span class="jg-puntos"><b>${num(g.puntos)}</b> puntos</span></div>
        <h2 class="pj-titulo">¡Nivel ${n} superado!</h2>
        <p>Te han sobrado ${Math.ceil(queda)} segundos: <b>+${num(extra)} puntos</b>.${fallos ? '' : ' ¡Y sin un solo fallo!'}</p>
        <div class="pj-dato"><img src="${foto(a)}" alt="${esc(a.nombre)}"><div><b>${esc(a.nombre)}</b> <i>${esc(a.sci)}</i><p>${esc(a.dato)}</p><a href="#/especie/${a.id}" target="_blank" rel="noopener">Ver su ficha</a></div></div>
        <p class="jg-botones"><button type="button" class="btn btn--coral" data-pj="repetir">Ir al nivel ${g.nivel}</button><span class="jg-marca">${resumen(g.nivel)}</span></p>
        ${autores(animales)}`);
      caja.querySelector('.btn').focus({ preventScroll: true });
      dice(fallos ? `¡Nivel ${n} superado! Vamos a por otro.` : '¡Sin fallar ni una! Esto merece un baile.', 5); colibri.gesto('fiesta');
    }
    Object.assign(g, { mesa: { tocar, vistazo, ya: () => fase === 'ver' && tapar() } });
  }

  function final() {
    const r = record(), nuevo = g.puntos > (r.puntos || 0), l = g.vistos; if (nuevo) try { localStorage.setItem(CLAVE, JSON.stringify({ puntos: g.puntos, nivel: g.nivel })); } catch { /* sin almacenamiento */ }
    pantalla('final', `
      <p class="jg-tema">Parejas del Arca</p><h2>Fin de la partida</h2>
      <p class="jg-total"><b>${num(g.puntos)}</b> puntos</p>
      <dl class="jg-cifras"><div><dt>Nivel alcanzado</dt><dd>${g.nivel}</dd></div><div><dt>Parejas encontradas</dt><dd>${g.parejas}</dd></div><div><dt>${nuevo ? 'Nuevo récord' : 'Tu récord'}</dt><dd>${num(Math.max(g.puntos, r.puntos || 0))}</dd></div></dl>
      <p class="jg-botones"><button type="button" class="btn btn--coral" data-pj="otra">Jugar otra vez</button><button type="button" class="jg-suave" data-hub>Otros juegos</button></p>
      ${autores(l)}`);
    caja.querySelector('.btn').focus({ preventScroll: true });
    if (nuevo && g.puntos) { dice('¡Nuevo récord! Estoy que no quepo en mis plumas.', 7); colibri.gesto('fiesta'); } else dice('¡Buena partida! ¿Echamos otra?', 6);
  }

  return {
    inicio,
    pulsa(b) { const d = b.dataset; ({ carta: () => g?.mesa.tocar(+d.c), vistazo: () => g?.mesa.vistazo(), ya: () => g?.mesa.ya(), repetir: repartir, final, otra: empezar })[d.pj]?.(); },
    ayuda() { if (!caja.querySelector('[data-pj=vistazo]')) return false; g.mesa.vistazo(); return true; }, // al pulsar al colibrí
  };
}
