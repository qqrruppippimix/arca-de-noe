// Página de juegos (#/juegos). Primer juego: «El reto del Arca», preguntas con temporizador y tres vidas.
// Las preguntas están en js/juegos/ (un archivo por nivel) y solo se descargan al elegir nivel. El colibrí explica las normas y acompaña.
import { colibri } from './colibri.js?v=20261225b';
import { esc, num } from './util.js?v=20261222j';

const V = '20261225b', VIDAS = 3, CLAVE = 'arca-reto', PUNTOS = 100, RAPIDEZ = 50, CADA = 5, PREMIO = 100;
const NIVELES = {
  ninos: { nombre: 'Peques', para: 'Para niños y niñas', seg: 30, txt: 'Preguntas sencillas, con tres respuestas y más tiempo para pensar.' },
  aficionados: { nombre: 'Aficionados', para: 'Para curiosos de la naturaleza', seg: 25, txt: 'Animales, ecosistemas y biología con algo más de miga.' },
  expertos: { nombre: 'Expertos', para: 'Para quien sabe mucho', seg: 20, txt: 'Taxonomía, evolución, ecología y conservación, sin concesiones.' },
};
const TEMAS = { A: 'Animales', E: 'Ecosistemas', B: 'Biología', C: 'Conservación' };
const TITULOS = [[60, 'Leyenda del Arca'], [30, 'Guardián del Arca'], [15, 'Naturalista'], [5, 'Explorador'], [0, 'Polluelo con ganas de volar']];
const DICE = {
  bien: ['¡Eso es!', '¡Muy bien!', '¡Lo sabías!', '¡Así se vuela!', '¡Qué bueno!', '¡Correcto! Me has dejado sin plumas.', '¡Bravo!'],
  mal: ['¡Uy! Casi. Mira la explicación.', 'No pasa nada: ahora ya lo sabes.', 'Esa era difícil. ¡A por la siguiente!', 'Aprender también es equivocarse.'],
  tiempo: ['¡Se nos fue el tiempo!', 'El reloj ha volado más rápido que yo.'],
  prisa: ['¡Rápido, que se acaba!', '¡Quedan cinco segundos!'],
  ultima: ['Nos queda una vida. ¡Respira hondo!', 'Última vida. Yo confío en ti.'],
};
const CORAZON = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M12 20.500C5.5 15.8 2.5 12.4 2.5 8.6 2.5 5.8 4.7 3.7 7.3 3.700c1.9 0 3.6 1 4.7 2.8 1.1-1.8 2.8-2.8 4.7-2.8 2.6 0 4.8 2.1 4.8 4.9 0 3.8-3 7.2-9.5 11.900z"/></svg>';
const alguna = l => l[Math.random() * l.length | 0];
const baraja = l => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const leer = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch { return {}; } };
const guardar = d => { try { localStorage.setItem(CLAVE, JSON.stringify(d)); } catch { /* sin almacenamiento: vale para esta visita */ } };

let quitar = null; // detiene la partida en marcha
export function salirJuegos() { quitar?.(); quitar = null; document.body.classList.remove('jugando'); colibri.salir(); }

export function juegosView(main) {
  salirJuegos();
  document.title = 'Juegos · Arca de Noé';
  main.innerHTML = `
  <section class="wrap jg">
    <nav class="crumbs"><a href="#/">Inicio</a><span>Juegos</span></nav>
    <header class="jg-cabeza"><h1>Juegos</h1><p class="lead dark">Aprende jugando sobre los animales, los ecosistemas y la vida en la Tierra.</p></header>
    <div class="jg-escena"><p class="jg-dice" role="status"></p></div>
    <div class="jg-caja"></div>
  </section>`;
  const raiz = main.querySelector('.jg'), caja = raiz.querySelector('.jg-caja'), globo = raiz.querySelector('.jg-dice');
  let reloj = 0, charla = 0, partida = null, teclas = null;
  const parar = () => { clearInterval(reloj); clearTimeout(charla); reloj = charla = 0; speechSynthesis?.cancel?.(); };
  const alTeclado = e => teclas?.(e);
  document.addEventListener('keydown', alTeclado);
  quitar = () => { parar(); partida = null; document.removeEventListener('keydown', alTeclado); };

  function dice(t, seg = 5) { globo.textContent = t; globo.classList.remove('salta'); void globo.offsetWidth; globo.classList.add('salta'); colibri.habla(seg); }
  function pantalla(nombre, html) { parar(); teclas = null; raiz.dataset.pantalla = nombre; caja.innerHTML = html; document.body.classList.toggle('jugando', nombre !== 'niveles'); scrollTo(0, nombre !== 'niveles' && innerWidth <= 700 ? raiz.querySelector('.jg-escena').getBoundingClientRect().top + scrollY : 0); } // en el móvil, la partida ocupa toda la pantalla

  // ---------- Elegir nivel ----------
  function niveles(saludo) {
    const rec = leer().record || {}; partida = null;
    pantalla('niveles', `
      <h2>El reto del Arca</h2>
      <p class="jg-intro">Preguntas y respuestas contra el reloj, con ${VIDAS} vidas. Elige tu nivel:</p>
      <div class="jg-niveles">${Object.entries(NIVELES).map(([id, n]) => `
        <button type="button" class="jg-nivel jg-nivel--${id}" data-nivel="${id}">
          <b>${n.nombre}</b><span class="jg-para">${n.para}</span><span>${n.txt}</span>
          <span class="jg-datos">200 preguntas · ${n.seg} segundos${rec[id] ? ` · Récord: ${num(rec[id])}` : ''}</span>
        </button>`).join('')}</div>`);
    dice(saludo, 7);
  }

  // ---------- Normas: las cuenta el colibrí una a una ----------
  function normas(id) {
    const n = NIVELES[id], lista = [
      ['El tiempo', `Tienes ${n.seg} segundos para responder cada pregunta.`],
      ['Las vidas', `Empiezas con ${VIDAS} vidas. Pierdes una si fallas o si se acaba el tiempo.`],
      ['Los puntos', `Cada acierto suma ${PUNTOS} puntos, y hasta ${RAPIDEZ} más si respondes rápido. Cada ${CADA} aciertos seguidos, ${PREMIO} de premio.`],
      ['Mi ayuda', `Una vez por partida puedes pedirme una pista y quito ${id === 'ninos' ? 'una respuesta falsa' : 'dos respuestas falsas'}.`],
    ];
    pantalla('normas', `
      <h2>Nivel ${n.nombre}: así se juega</h2>
      <ol class="jg-normas">${lista.map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join('')}</ol>
      <p class="jg-botones"><button type="button" class="btn btn--coral" data-empezar="${id}">Empezar</button><button type="button" class="jg-suave" data-niveles>Cambiar de nivel</button></p>`);
    caja.querySelector('[data-empezar]').focus({ preventScroll: true });
    cargar(id).catch(() => {}); // se va descargando mientras se leen las normas
    const li = [...caja.querySelectorAll('.jg-normas li')]; let i = -1;
    dice('¡Bien elegido! Te cuento cómo se juega.', 4);
    const sigue = () => {
      li[i]?.classList.remove('on'); i++;
      if (i >= li.length) { dice('¿Listo? Pulsa «Empezar» cuando quieras.', 5); colibri.gesto('aletea'); return; }
      li[i].classList.add('on'); dice(lista[i][1], 6); if (i === 3) colibri.gesto('ahueca');
      charla = setTimeout(sigue, 2600 + lista[i][1].length * 42);
    };
    charla = setTimeout(sigue, 2600);
  }

  // ---------- Partida ----------
  const cargadas = {};
  async function cargar(id) {
    return cargadas[id] ||= import(`./juegos/${id}.js?v=${V}`).then(m => m.default.trim().split('\n').map((l, i) => { const p = l.split('|'); return { i, tema: p[0], q: p[1], ok: p[2], no: p.slice(3, -1), exp: p.at(-1) }; }), e => { delete cargadas[id]; throw e; });
  }
  async function empezar(id) {
    parar();
    let todas; const yo = partida = { id };
    try { todas = await cargar(id); } catch { if (partida === yo) dice('No he podido traer las preguntas. Comprueba tu conexión y prueba otra vez.', 6); return; }
    if (partida !== yo) return;
    // primero las que aún no han salido en otras partidas; cuando se agotan, vuelven a empezar
    const vistas = new Set((leer().vistas || {})[id] || []), nuevas = todas.filter(p => !vistas.has(p.i));
    Object.assign(yo, { cola: [...baraja(nuevas), ...baraja(todas.filter(p => vistas.has(p.i)))], n: 0, vidas: VIDAS, puntos: 0, aciertos: 0, racha: 0, mejor: 0, fallos: [], pista: true });
    dice('¡Allá vamos! Mucha suerte.', 4); colibri.gesto('fiesta');
    pregunta();
  }
  const marcador = () => `<div class="jg-marcador">
      <span class="jg-vidas" role="img" aria-label="${partida.vidas} ${partida.vidas === 1 ? 'vida' : 'vidas'}">${Array.from({ length: VIDAS }, (_, i) => `<i class="${i < partida.vidas ? 'viva' : ''}">${CORAZON}</i>`).join('')}</span>
      <span class="jg-puntos"><b>${num(partida.puntos)}</b> puntos</span>
      ${partida.racha > 1 ? `<span class="jg-racha">Racha de ${partida.racha}</span>` : ''}
    </div>`;

  function pregunta() {
    const g = partida, p = g.cola[g.n]; if (!p) return final(true);
    const n = NIVELES[g.id], ops = baraja([p.ok, ...p.no]), voz = g.id === 'ninos' && 'speechSynthesis' in window; let queda = n.seg, cerrada = false, aviso = false, antes = performance.now();
    pantalla('pregunta', `${marcador()}
      <div class="jg-tiempo"><span class="jg-barra"><i></i></span><b role="timer" aria-label="Segundos restantes">${n.seg}</b></div>
      <p class="jg-tema">Pregunta ${g.n + 1} · ${TEMAS[p.tema]}</p>
      <h2 class="jg-pregunta" tabindex="-1">${esc(p.q)}</h2>
      <div class="jg-ops">${ops.map((o, i) => `<button type="button" class="jg-op" data-i="${i}"><kbd>${i + 1}</kbd><span>${esc(o)}</span></button>`).join('')}</div>
      <div class="jg-tras"></div>
      <p class="jg-botones jg-ayudas">${g.pista ? '<button type="button" class="jg-suave" data-pista>Pedir una pista al colibrí</button>' : ''}${voz ? '<button type="button" class="jg-suave" data-voz>Leer en voz alta</button>' : ''}</p>`);
    const barra = caja.querySelector('.jg-barra i'), cifra = caja.querySelector('.jg-tiempo b'), bs = [...caja.querySelectorAll('.jg-op')];
    caja.querySelector('.jg-pregunta').focus({ preventScroll: true });
    reloj = setInterval(() => {
      const ahora = performance.now(), dt = (ahora - antes) / 1000; antes = ahora;
      if (document.hidden) return; // si se cambia de pestaña, el reloj espera
      queda = Math.max(0, queda - Math.min(dt, 1)); barra.style.transform = `scaleX(${queda / n.seg})`; cifra.textContent = Math.ceil(queda);
      if (queda <= 5 && !aviso) { aviso = true; caja.querySelector('.jg-tiempo').classList.add('prisa'); dice(alguna(DICE.prisa), 3); colibri.gesto('cola'); }
      if (!queda) cerrar(-1);
    }, 100);
    g.pidePista = () => {
      if (cerrada || !g.pista) return; g.pista = false; caja.querySelector('[data-pista]')?.remove();
      baraja(bs.filter(b => ops[b.dataset.i] !== p.ok)).slice(0, g.id === 'ninos' ? 1 : 2).forEach(b => { b.disabled = true; b.classList.add('fuera'); });
      dice(g.id === 'ninos' ? 'Esta no es. ¡Ahora te toca a ti!' : 'Estas dos no son. ¡Ahora te toca a ti!', 4); colibri.gesto('aletea');
    };
    g.lee = () => { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance([p.q, ...ops.map((o, i) => `${i + 1}: ${o}.`)].join(' ')); u.lang = 'es-ES'; u.rate = .95; speechSynthesis.speak(u); };
    function cerrar(i) {
      if (cerrada) return; cerrada = true; parar(); g.n++;
      const bien = i >= 0 && ops[i] === p.ok; let suma = 0;
      bs.forEach((b, j) => { b.disabled = true; if (ops[j] === p.ok) b.classList.add('bien'); else if (j === i) b.classList.add('mal'); });
      const d = leer(); d.vistas ||= {}; const v = new Set(d.vistas[g.id] || []); if (v.size >= g.cola.length) v.clear(); v.add(p.i); d.vistas[g.id] = [...v]; guardar(d);
      if (bien) {
        g.aciertos++; g.racha++; g.mejor = Math.max(g.mejor, g.racha); const premio = g.racha % CADA === 0; suma = PUNTOS + Math.round(RAPIDEZ * queda / n.seg) + (premio ? PREMIO : 0); g.puntos += suma;
        if (premio) { dice(`¡${g.racha} seguidas! Esto merece un baile.`, 5); colibri.gesto('fiesta'); } else { dice(alguna(DICE.bien), 4); colibri.gesto('aletea'); }
      } else {
        g.vidas--; g.racha = 0; g.fallos.push(p); colibri.gesto('triste');
        dice(!g.vidas ? 'Se acabaron las vidas, ¡pero has volado muy alto!' : g.vidas === 1 ? alguna(DICE.ultima) : alguna(i < 0 ? DICE.tiempo : DICE.mal), 5);
      }
      caja.querySelector('.jg-marcador').outerHTML = marcador(); caja.querySelector('.jg-ayudas').remove();
      const fin = !g.vidas || !g.cola[g.n];
      caja.querySelector('.jg-tras').innerHTML = `<p class="jg-exp" role="status"><b>${bien ? `¡Correcto! +${suma} puntos.` : `${i < 0 ? 'Se acabó el tiempo.' : 'No es esa.'} La respuesta es: ${esc(p.ok)}.`}</b> ${esc(p.exp)}</p>
        <p class="jg-botones"><button type="button" class="btn btn--coral" data-sigue>${fin ? 'Ver mi puntuación' : 'Siguiente pregunta'}</button></p>`;
      const b = caja.querySelector('[data-sigue]'); b.focus({ preventScroll: true }); if (b.getBoundingClientRect().bottom > innerHeight) b.scrollIntoView({ block: 'end', behavior: 'smooth' });
      g.sigue = () => fin ? final(!!g.vidas) : pregunta();
    }
    g.responde = cerrar;
    teclas = e => { if (e.ctrlKey || e.metaKey || e.altKey || e.target.matches?.('input, textarea, select')) return; const i = +e.key - 1; if (bs[i] && !bs[i].disabled && !cerrada) { e.preventDefault(); cerrar(i); } };
  }

  // ---------- Final ----------
  function final(completo) {
    const g = partida, d = leer(); d.record ||= {}; const previo = d.record[g.id] || 0, record = g.puntos > previo; if (record) { d.record[g.id] = g.puntos; guardar(d); }
    pantalla('final', `
      <p class="jg-tema">Nivel ${NIVELES[g.id].nombre}</p>
      <h2>${completo ? '¡Has respondido todas las preguntas!' : 'Fin de la partida'}</h2>
      <p class="jg-total"><b>${num(g.puntos)}</b> puntos</p>
      <p class="jg-titulo">${TITULOS.find(([m]) => g.aciertos >= m)[1]}</p>
      <dl class="jg-cifras"><div><dt>Aciertos</dt><dd>${g.aciertos}</dd></div><div><dt>Mejor racha</dt><dd>${g.mejor}</dd></div><div><dt>${record ? 'Nuevo récord' : 'Tu récord'}</dt><dd>${num(Math.max(previo, g.puntos))}</dd></div></dl>
      <p class="jg-botones"><button type="button" class="btn btn--coral" data-empezar="${g.id}">Jugar otra vez</button><button type="button" class="jg-suave" data-niveles>Cambiar de nivel</button></p>
      ${g.fallos.length ? `<h3>Para repasar</h3><ul class="jg-repaso">${g.fallos.map(p => `<li><b>${esc(p.q)}</b><span>${esc(p.ok)}. ${esc(p.exp)}</span></li>`).join('')}</ul>` : ''}`);
    caja.querySelector('[data-empezar]').focus({ preventScroll: true });
    if (record && g.aciertos) { dice('¡Nuevo récord! Estoy que no quepo en mis plumas.', 7); colibri.gesto('fiesta'); }
    else dice(g.aciertos >= 5 ? '¡Qué buena partida! ¿Echamos otra?' : 'Cada partida enseña algo nuevo. ¿Probamos otra vez?', 6);
  }

  caja.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.nivel) normas(d.nivel);
    else if (d.empezar) empezar(d.empezar);
    else if ('niveles' in d) niveles('¿Qué nivel te apetece ahora?');
    else if (d.i !== undefined) partida?.responde(+d.i);
    else if ('sigue' in d) partida?.sigue();
    else if ('pista' in d) partida?.pidePista();
    else if ('voz' in d) partida?.lee();
  });

  niveles('¡Qué alegría que vengas a jugar! Elige un nivel y te cuento las normas.');
  colibri.entrar(caja, () => { // al pulsar al colibrí
    if (raiz.dataset.pantalla === 'pregunta' && partida?.pista && caja.querySelector('[data-pista]')) partida.pidePista();
    else { colibri.gesto('pia'); dice(raiz.dataset.pantalla === 'pregunta' ? 'Esta vez confío en ti.' : '¡Pío! Cuando quieras, jugamos.', 4); }
  });
}
