// Página de juegos (#/juegos). Aquí están la portada y «El reto del Arca», preguntas con temporizador y tres vidas, en solitario o por equipos.
// Los otros juegos: «Parejas del Arca» está en js/parejas.js «¿Quién soy?», en js/quien.js y «¡Todos al Arca!», en js/todos.js.
// Las preguntas están en js/juegos/ (un archivo por nivel) y solo se descargan al elegir nivel. El colibrí explica las normas y acompaña.
import { colibri } from './colibri.js?v=20261225b';
import { crearParejas } from './parejas.js?v=20261225d';
import { crearQuien, recordQuien } from './quien.js?v=20261225e';
import { crearTodos, recordTodos } from './todos.js?v=20261225f';
import { esc, num } from './util.js?v=20261222j';

const V = '20261225b', VIDAS = 3, CLAVE = 'arca-reto', PUNTOS = 100, RAPIDEZ = 50, CADA = 5, PREMIO = 100;
const NIVELES = {
  ninos: { nombre: 'Peques', para: 'Para niños y niñas', seg: 30, txt: 'Preguntas sencillas, con tres respuestas y más tiempo para pensar.' },
  aficionados: { nombre: 'Aficionados', para: 'Para curiosos de la naturaleza', seg: 25, txt: 'Animales, ecosistemas y biología con algo más de miga.' },
  expertos: { nombre: 'Expertos', para: 'Para quien sabe mucho', seg: 20, txt: 'Taxonomía, evolución, ecología y conservación, sin concesiones.' },
};
const MAX_EQUIPOS = 4, RONDAS = [5, 10, 15], COLORES = ['#c8452a', '#1f6fa8', '#2c7a3f', '#7a3f8f'], SUGERIDOS = ['Linces', 'Delfines', 'Camaleones', 'Lechuzas'];
const lista = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} y ${l.at(-1)}`;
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
    <nav class="crumbs"></nav>
    <header class="jg-cabeza"><h1>Juegos</h1><p class="lead dark">Aprende jugando sobre los animales, los ecosistemas y la vida en la Tierra.</p></header>
    <div class="jg-escena"><p class="jg-dice" role="status"></p></div>
    <div class="jg-caja"></div>
  </section>`;
  const raiz = main.querySelector('.jg'), caja = raiz.querySelector('.jg-caja'), globo = raiz.querySelector('.jg-dice');
  let reloj = 0, charla = 0, partida = null, teclas = null, alParar = null, parejas = null, quien = null, todos = null, actual = 'reto'; // actual: juego que atiende a los niveles y a los equipos
  const parar = () => { alParar?.(); alParar = null; clearInterval(reloj); clearTimeout(charla); reloj = charla = 0; speechSynthesis?.cancel?.(); };
  const alTeclado = e => teclas?.(e);
  document.addEventListener('keydown', alTeclado);
  quitar = () => { parar(); partida = null; document.removeEventListener('keydown', alTeclado); document.removeEventListener('click', alMenu); };
  // «Aprende jugando» del menú: dentro de un juego la dirección ya es esta, así que hay que volver a la portada a mano
  const alMenu = e => { if (e.target.closest?.('a[href="#/juegos"]:not([data-hub])')) hub('¿A qué te apetece jugar ahora?'); };
  document.addEventListener('click', alMenu);

  function dice(t, seg = 5) { globo.textContent = t; globo.classList.remove('salta'); void globo.offsetWidth; globo.classList.add('salta'); colibri.habla(seg); }
  // titulo: juego en el que se está (vacío en la portada). Con la cabecera fuera de la vista hay más sitio para jugar en pantallas pequeñas
  let titulo = '';
  function pantalla(nombre, html) {
    parar(); teclas = null; raiz.dataset.pantalla = nombre; caja.innerHTML = html;
    raiz.querySelector('.crumbs').innerHTML = `<a href="#/">Inicio</a>${titulo ? `<a href="#/juegos" data-hub>Juegos</a><span>${titulo}</span>` : '<span>Juegos</span>'}`;
    const amplia = !['hub', 'niveles'].includes(nombre) && (innerWidth <= 700 || (['tablero', 'normas', 'foto', 'arca'].includes(nombre) && innerHeight < 860));
    document.body.classList.toggle('jugando', amplia); scrollTo({ top: amplia ? raiz.querySelector('.jg-escena').getBoundingClientRect().top + scrollY : 0, behavior: 'instant' });
  }

  // ---------- Portada: elegir juego ----------
  function hub(saludo) {
    partida = null; quien?.fuera(); todos?.fuera(); actual = 'reto'; titulo = ''; const q = recordQuien(), t = recordTodos(), p = (() => { try { return JSON.parse(localStorage.getItem('arca-parejas')) || {}; } catch { return {}; } })(), mejor = Math.max(0, ...Object.values(leer().record || {}));
    pantalla('hub', `
      <h2>¿A qué jugamos?</h2>
      <div class="jg-juegos">
        <button type="button" class="jg-juego jg-juego--reto" data-juego="reto"><span class="jg-dibujo" aria-hidden="true"><i>?</i><i>!</i></span><b>El reto del Arca</b><span>600 preguntas contra el reloj, en tres niveles. En solitario o por equipos.</span><span class="jg-datos">${mejor ? `Récord: ${num(mejor)}` : 'Pon a prueba lo que sabes'}</span></button>
        <button type="button" class="jg-juego jg-juego--parejas" data-juego="parejas"><span class="jg-dibujo" aria-hidden="true"><i></i><i></i><i></i></span><b>Parejas del Arca</b><span>Memoriza dónde está cada animal y encuentra las parejas antes de que se acabe el tiempo.</span><span class="jg-datos">${p.puntos ? `Récord: ${num(p.puntos)}, nivel ${p.nivel}` : 'Pon a prueba tu memoria'}</span></button>
        <button type="button" class="jg-juego jg-juego--quien" data-juego="quien"><span class="jg-dibujo" aria-hidden="true"><i></i></span><b>¿Quién soy?</b><span>Una foto misteriosa se va aclarando. Adivina qué animal es cuanto antes, en solitario o por equipos.</span><span class="jg-datos">${q ? `Récord: ${num(q)}` : 'Pon a prueba tu vista'}</span></button>
        <button type="button" class="jg-juego jg-juego--arca" data-juego="arca"><span class="jg-dibujo" aria-hidden="true"><i></i></span><b>¡Todos al Arca!</b><span>El barco zarpa. Manda a cada animal por la puerta de su grupo antes de que se acabe el tiempo.</span><span class="jg-datos">${t ? `Récord: ${num(t)}` : 'Pon a prueba tus reflejos'}</span></button>
      </div>`);
    dice(saludo, 7);
  }
  function abrir(juego) {
    if (juego === 'reto') { titulo = 'El reto del Arca'; niveles('¡A pensar se ha dicho! Elige un nivel y te cuento las normas.'); return; }
    if (juego === 'quien') {
      titulo = '¿Quién soy?'; actual = 'quien';
      quien ||= crearQuien({ caja, dice, pantalla, explicar, alParar: f => { alParar = f; }, alTecla: f => { teclas = f; }, colibri, marcador, podio, esc, num, baraja, alguna });
      quien.niveles('¿Reconoces a un animal con solo verle un trocito? Elige un nivel.'); return;
    }
    if (juego === 'arca') {
      titulo = '¡Todos al Arca!'; actual = 'arca';
      todos ||= crearTodos({ caja, dice, pantalla, explicar, alParar: f => { alParar = f; }, alTecla: f => { teclas = f; }, colibri, vidas: (v, n) => vidas({ vidas: v }, n), esc, num, baraja, alguna });
      todos.niveles('¡Todos a bordo! ¿Sabes por qué puerta entra cada uno?'); return;
    }
    titulo = 'Parejas del Arca'; parejas ||= crearParejas({ caja, dice, pantalla, explicar, alParar: f => { alParar = f; }, colibri, vidas: (v, n) => vidas({ vidas: v }, n), esc, num, baraja, alguna }); parejas.inicio();
  }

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
        </button>`).join('')}</div>
      <div class="jg-porequipos"><div><h3>¿Sois varios?</h3><p>De 2 a ${MAX_EQUIPOS} equipos, una pregunta cada uno. Cada equipo puede jugar en su nivel.</p></div><button type="button" class="btn btn--coral" data-equipos>Jugar por equipos</button></div>
      <p class="jg-botones"><button type="button" class="jg-suave" data-hub>Otros juegos</button></p>`);
    dice(saludo, 7);
  }

  // ---------- Formar equipos ----------
  let equipos = null, rondas = 10;
  function formar(saludo) {
    partida = null; const g = leer().equipos; equipos ||= g?.lista?.length > 1 ? g.lista.slice(0, MAX_EQUIPOS) : [{ nombre: '', nivel: 'aficionados' }, { nombre: '', nivel: 'aficionados' }]; if (g?.rondas && RONDAS.includes(g.rondas)) rondas = g.rondas;
    pantalla('equipos', `
      <h2>Partida por equipos</h2>
      <form class="jg-form" autocomplete="off">
        <div class="jg-lista">${equipos.map((e, i) => `
          <div class="jg-equipo" style="--eq:${COLORES[i]}">
            <label><span>Nombre del equipo ${i + 1}</span><input type="text" name="nombre" maxlength="22" value="${esc(e.nombre)}" placeholder="${SUGERIDOS[i]}"></label>
            <label><span>Nivel</span><select name="nivel">${Object.entries(NIVELES).map(([id, n]) => `<option value="${id}" ${id === e.nivel ? 'selected' : ''}>${n.nombre}</option>`).join('')}</select></label>
            ${equipos.length > 2 ? `<button type="button" class="jg-suave" data-fuera="${i}" aria-label="Quitar el equipo ${i + 1}">Quitar</button>` : ''}
          </div>`).join('')}</div>
        ${equipos.length < MAX_EQUIPOS ? '<button type="button" class="jg-suave" data-otro-equipo>Añadir otro equipo</button>' : ''}
        <fieldset class="jg-rondas"><legend>${actual === 'quien' ? 'Fotos' : 'Preguntas'} por equipo</legend>${RONDAS.map(r => `<label><input type="radio" name="rondas" value="${r}" ${r === rondas ? 'checked' : ''}><span>${r}</span></label>`).join('')}</fieldset>
        <p class="jg-botones"><button type="submit" class="btn btn--coral">Continuar</button><button type="button" class="jg-suave" data-niveles>Jugar en solitario</button></p>
      </form>`);
    if (saludo) dice(saludo, 7);
  }
  function recoger() { // guarda lo escrito antes de volver a pintar o de empezar
    const f = caja.querySelector('.jg-form'); if (!f) return;
    equipos = [...f.querySelectorAll('.jg-equipo')].map(d => ({ nombre: d.querySelector('input').value.trim(), nivel: d.querySelector('select').value }));
    rondas = +f.querySelector('[name=rondas]:checked').value;
  }
  caja.addEventListener('submit', e => {
    if (!e.target.matches('.jg-form')) return;
    e.preventDefault(); recoger();
    const nombres = equipos.map((q, i) => (q.nombre || SUGERIDOS[i]).toLocaleLowerCase('es')), repe = nombres.findIndex((n, i) => nombres.indexOf(n) !== i);
    if (repe >= 0) { dice('Hay dos equipos con el mismo nombre. ¡Así me lío!', 5); caja.querySelectorAll('.jg-equipo input')[repe].focus(); return; }
    guardar({ ...leer(), equipos: { lista: equipos, rondas } });
    if (actual === 'quien') quien.normasEquipos(conNombre(), rondas); else normasEquipos();
  });

  // ---------- Normas: las cuenta el colibrí una a una ----------
  function normas(id) {
    const n = NIVELES[id];
    explicar(`Nivel ${n.nombre}: así se juega`, [
      ['El tiempo', `Tienes ${n.seg} segundos para responder cada pregunta.`],
      ['Las vidas', `Empiezas con ${VIDAS} vidas. Pierdes una si fallas o si se acaba el tiempo.`],
      ['Los puntos', `Cada acierto suma ${PUNTOS} puntos, y hasta ${RAPIDEZ} más si respondes rápido. Cada ${CADA} aciertos seguidos, ${PREMIO} de premio.`],
      ['Mi ayuda', `Una vez por partida puedes pedirme una pista y quito ${id === 'ninos' ? 'una respuesta falsa' : 'dos respuestas falsas'}.`],
    ], '¡Bien elegido! Te cuento cómo se juega.', '¿Listo? Pulsa «Empezar» cuando quieras.', '<button type="button" class="jg-suave" data-niveles>Cambiar de nivel</button>', () => empezar([{ nombre: '', nivel: id }]));
    cargar(id).catch(() => {}); // se va descargando mientras se leen las normas
  }
  const conNombre = () => equipos.map((e, i) => ({ nombre: e.nombre || SUGERIDOS[i], nivel: e.nivel, color: COLORES[i] }));
  function normasEquipos() {
    const l = conNombre(), segs = [...new Set(l.map(e => NIVELES[e.nivel].seg))];
    explicar('Por equipos: así se juega', [
      ['Los turnos', `Una pregunta para cada equipo, por orden. ${rondas} preguntas por equipo.`],
      ['El tiempo', segs.length > 1 ? `Depende del nivel: ${l.map(e => `${e.nombre}, ${NIVELES[e.nivel].seg} segundos`).join('; ')}.` : `Cada equipo tiene ${segs[0]} segundos por pregunta.`],
      ['Las vidas', `Cada equipo tiene ${VIDAS} vidas. Si las pierde, deja de responder pero conserva sus puntos.`],
      ['Los puntos', `Cada acierto suma ${PUNTOS}, y hasta ${RAPIDEZ} más por rapidez. Gana el equipo con más puntos.`],
      ['Mi ayuda', 'Cada equipo puede pedirme una pista por partida.'],
    ], `¡${lista(l.map(e => e.nombre))}! Qué buenos equipos.`, `¿Listos? Empieza el equipo ${l[0].nombre}.`, '<button type="button" class="jg-suave" data-equipos>Cambiar los equipos</button>', () => empezar(conNombre(), rondas));
    l.forEach(e => cargar(e.nivel).catch(() => {}));
  }
  function explicar(titulo, puntos, hola, listos, otro, empieza) {
    pantalla('normas', `
      <h2>${titulo}</h2>
      <ol class="jg-normas">${puntos.map(([t, d]) => `<li><b>${t}</b><span>${esc(d)}</span></li>`).join('')}</ol>
      <p class="jg-botones"><button type="button" class="btn btn--coral" data-empezar>Empezar</button>${otro}</p>`);
    alEmpezar = empieza; caja.querySelector('[data-empezar]').focus({ preventScroll: true });
    const li = [...caja.querySelectorAll('.jg-normas li')]; let i = -1;
    dice(hola, 4);
    const sigue = () => {
      li[i]?.classList.remove('on'); i++;
      if (i >= li.length) { dice(listos, 5); colibri.gesto('aletea'); return; }
      li[i].classList.add('on'); dice(puntos[i][1], 6); if (i === li.length - 1) colibri.gesto('ahueca');
      charla = setTimeout(sigue, 2600 + puntos[i][1].length * 42);
    };
    charla = setTimeout(sigue, 2600);
  }

  // ---------- Partida ----------
  const cargadas = {}; let alEmpezar = null;
  async function cargar(id) {
    return cargadas[id] ||= import(`./juegos/${id}.js?v=${V}`).then(m => m.default.trim().split('\n').map((l, i) => { const p = l.split('|'); return { i, tema: p[0], q: p[1], ok: p[2], no: p.slice(3, -1), exp: p.at(-1) }; }), e => { delete cargadas[id]; throw e; });
  }
  // quienes: [{ nombre, nivel, color }]; uno solo y sin nombre es la partida en solitario. rondas: preguntas por equipo
  async function empezar(quienes, limite = Infinity) {
    parar(); const yo = partida = {}, mazos = {};
    try {
      for (const id of new Set(quienes.map(q => q.nivel))) { // primero las que aún no han salido en otras partidas; cuando se agotan, vuelven a empezar
        const todas = await cargar(id), vistas = new Set((leer().vistas || {})[id] || []);
        mazos[id] = { n: 0, cola: [...baraja(todas.filter(p => !vistas.has(p.i))), ...baraja(todas.filter(p => vistas.has(p.i)))] };
      }
    } catch { if (partida === yo) dice('No he podido traer las preguntas. Comprueba tu conexión y prueba otra vez.', 6); return; }
    if (partida !== yo) return;
    Object.assign(yo, { grupo: quienes.length > 1, limite, turno: 0, otra: () => empezar(quienes, limite), jugs: quienes.map(q => ({ ...q, mazo: mazos[q.nivel], hechas: 0, vidas: VIDAS, puntos: 0, aciertos: 0, racha: 0, mejor: 0, fallos: [], pista: true })) });
    dice(yo.grupo ? `¡Allá vamos! Empieza el equipo ${quienes[0].nombre}.` : '¡Allá vamos! Mucha suerte.', 4); colibri.gesto('fiesta');
    pregunta();
  }
  const activo = j => j.vidas > 0 && j.hechas < partida.limite && j.mazo.n < j.mazo.cola.length;
  const siguiente = () => { const n = partida.jugs.length; for (let k = 1; k <= n; k++) { const i = (partida.turno + k) % n; if (activo(partida.jugs[i])) return i; } return -1; };
  const vidas = (j, n = VIDAS) => `<span class="jg-vidas" role="img" aria-label="${j.vidas} ${j.vidas === 1 ? 'vida' : 'vidas'}">${Array.from({ length: n }, (_, i) => `<i class="${i < j.vidas ? 'viva' : ''}">${CORAZON}</i>`).join('')}</span>`;
  const marcador = (m = partida) => m.grupo
    ? `<ul class="jg-marcador jg-marcador--eq">${m.jugs.map((j, i) => `<li class="${i === m.turno ? 'on' : ''} ${j.vidas ? '' : 'sin'}" style="--eq:${j.color}" ${i === m.turno ? 'aria-current="true"' : ''}><b class="jg-nom">${esc(j.nombre)}</b>${vidas(j)}<span class="jg-puntos"><b>${num(j.puntos)}</b> puntos</span></li>`).join('')}</ul>`
    : (j => `<div class="jg-marcador">${vidas(j)}<span class="jg-puntos"><b>${num(j.puntos)}</b> puntos</span>${j.racha > 1 ? `<span class="jg-racha">Racha de ${j.racha}</span>` : ''}</div>`)(m.jugs[0]);

  function pregunta() {
    const m = partida, g = m.jugs[m.turno], p = g.mazo.cola[g.mazo.n++], n = NIVELES[g.nivel], peques = g.nivel === 'ninos';
    const ops = baraja([p.ok, ...p.no]), voz = peques && 'speechSynthesis' in window; let queda = n.seg, cerrada = false, aviso = false, antes = performance.now();
    pantalla('pregunta', `${marcador()}
      <div class="jg-tiempo"><span class="jg-barra"><i></i></span><b role="timer" aria-label="Segundos restantes">${n.seg}</b></div>
      ${m.grupo ? `<p class="jg-turno" style="--eq:${g.color}">Turno de <b>${esc(g.nombre)}</b></p>` : ''}
      <p class="jg-tema">Pregunta ${g.hechas + 1}${m.limite < Infinity ? ` de ${m.limite}` : ''} · ${m.grupo ? `Nivel ${n.nombre} · ` : ''}${TEMAS[p.tema]}</p>
      <h2 class="jg-pregunta" tabindex="-1">${esc(p.q)}</h2>
      <div class="jg-ops">${ops.map((o, i) => `<button type="button" class="jg-op" data-i="${i}"><kbd>${i + 1}</kbd><span>${esc(o)}</span></button>`).join('')}</div>
      <div class="jg-tras"></div>
      <p class="jg-botones jg-ayudas">${g.pista ? '<button type="button" class="jg-suave" data-pista>Pedir una pista al colibrí</button>' : ''}${voz ? '<button type="button" class="jg-suave" data-voz>Leer en voz alta</button>' : ''}</p>`);
    const barra = caja.querySelector('.jg-barra i'), cifra = caja.querySelector('.jg-tiempo b'), bs = [...caja.querySelectorAll('.jg-op')];
    caja.querySelector('.jg-pregunta').focus({ preventScroll: true });
    if (m.grupo && g.hechas) dice(`¡Os toca, ${g.nombre}!`, 3);
    reloj = setInterval(() => {
      const ahora = performance.now(), dt = (ahora - antes) / 1000; antes = ahora;
      if (document.hidden) return; // si se cambia de pestaña, el reloj espera
      queda = Math.max(0, queda - Math.min(dt, 1)); barra.style.transform = `scaleX(${queda / n.seg})`; cifra.textContent = Math.ceil(queda);
      if (queda <= 5 && !aviso) { aviso = true; caja.querySelector('.jg-tiempo').classList.add('prisa'); dice(alguna(DICE.prisa), 3); colibri.gesto('cola'); }
      if (!queda) cerrar(-1);
    }, 100);
    m.pidePista = () => {
      if (cerrada || !g.pista) return; g.pista = false; caja.querySelector('[data-pista]')?.remove();
      baraja(bs.filter(b => ops[b.dataset.i] !== p.ok)).slice(0, peques ? 1 : 2).forEach(b => { b.disabled = true; b.classList.add('fuera'); });
      const toca = m.grupo ? `¡Ánimo, ${g.nombre}!` : '¡Ahora te toca a ti!'; dice(`${peques ? 'Esta no es.' : 'Estas dos no son.'} ${toca}`, 4); colibri.gesto('aletea');
    };
    m.lee = () => { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance([p.q, ...ops.map((o, i) => `${i + 1}: ${o}.`)].join(' ')); u.lang = 'es-ES'; u.rate = .95; speechSynthesis.speak(u); };
    function cerrar(i) {
      if (cerrada) return; cerrada = true; parar(); g.hechas++;
      const bien = i >= 0 && ops[i] === p.ok; let suma = 0;
      bs.forEach((b, j) => { b.disabled = true; if (ops[j] === p.ok) b.classList.add('bien'); else if (j === i) b.classList.add('mal'); });
      const d = leer(); d.vistas ||= {}; const v = new Set(d.vistas[g.nivel] || []); if (v.size >= g.mazo.cola.length) v.clear(); v.add(p.i); d.vistas[g.nivel] = [...v]; guardar(d);
      if (bien) {
        g.aciertos++; g.racha++; g.mejor = Math.max(g.mejor, g.racha); const premio = g.racha % CADA === 0; suma = PUNTOS + Math.round(RAPIDEZ * queda / n.seg) + (premio ? PREMIO : 0); g.puntos += suma;
        if (premio) { dice(`¡${g.racha} seguidas${m.grupo ? ` de ${g.nombre}` : ''}! Esto merece un baile.`, 5); colibri.gesto('fiesta'); } else { dice(m.grupo ? `¡Muy bien, ${g.nombre}!` : alguna(DICE.bien), 4); colibri.gesto('aletea'); }
      } else {
        g.vidas--; g.racha = 0; g.fallos.push(p); colibri.gesto('triste');
        dice(m.grupo ? (!g.vidas ? `El equipo ${g.nombre} se queda sin vidas, ¡pero sus puntos cuentan!` : g.vidas === 1 ? `¡Ojo, ${g.nombre}! Os queda una vida.` : alguna(i < 0 ? DICE.tiempo : DICE.mal))
          : !g.vidas ? 'Se acabaron las vidas, ¡pero has volado muy alto!' : g.vidas === 1 ? alguna(DICE.ultima) : alguna(i < 0 ? DICE.tiempo : DICE.mal), 5);
      }
      caja.querySelector('.jg-marcador').outerHTML = marcador(); caja.querySelector('.jg-ayudas').remove();
      const sig = siguiente(), otro = sig >= 0 && m.jugs[sig];
      caja.querySelector('.jg-tras').innerHTML = `<p class="jg-exp" role="status"><b>${bien ? `¡Correcto! +${suma} puntos.` : `${i < 0 ? 'Se acabó el tiempo.' : 'No es esa.'} La respuesta es: ${esc(p.ok)}.`}</b> ${esc(p.exp)}</p>
        <p class="jg-botones"><button type="button" class="btn btn--coral" data-sigue>${!otro ? (m.grupo ? 'Ver el resultado' : 'Ver mi puntuación') : m.grupo ? `Turno de ${esc(otro.nombre)}` : 'Siguiente pregunta'}</button></p>`;
      const b = caja.querySelector('[data-sigue]'); b.focus({ preventScroll: true }); if (b.getBoundingClientRect().bottom > innerHeight) b.scrollIntoView({ block: 'end', behavior: 'instant' });
      m.sigue = () => { if (!otro) return m.grupo ? podio() : final(g.vidas > 0); m.turno = sig; pregunta(); };
    }
    m.responde = cerrar;
    teclas = e => { if (e.ctrlKey || e.metaKey || e.altKey || e.target.matches?.('input, textarea, select')) return; const i = +e.key - 1; if (bs[i] && !bs[i].disabled && !cerrada) { e.preventDefault(); cerrar(i); } };
  }

  // ---------- Final ----------
  const repaso = fallos => fallos.length ? `<h3>Para repasar</h3><ul class="jg-repaso">${fallos.map(p => `<li><b>${esc(p.q)}</b><span>${esc(p.ok)}. ${esc(p.exp)}</span></li>`).join('')}</ul>` : '';
  function final(completo) {
    const g = partida.jugs[0], d = leer(); d.record ||= {}; const previo = d.record[g.nivel] || 0, record = g.puntos > previo; if (record) { d.record[g.nivel] = g.puntos; guardar(d); }
    alEmpezar = partida.otra;
    pantalla('final', `
      <p class="jg-tema">Nivel ${NIVELES[g.nivel].nombre}</p>
      <h2>${completo ? '¡Has respondido todas las preguntas!' : 'Fin de la partida'}</h2>
      <p class="jg-total"><b>${num(g.puntos)}</b> puntos</p>
      <p class="jg-titulo">${TITULOS.find(([m]) => g.aciertos >= m)[1]}</p>
      <dl class="jg-cifras"><div><dt>Aciertos</dt><dd>${g.aciertos}</dd></div><div><dt>Mejor racha</dt><dd>${g.mejor}</dd></div><div><dt>${record ? 'Nuevo récord' : 'Tu récord'}</dt><dd>${num(Math.max(previo, g.puntos))}</dd></div></dl>
      <p class="jg-botones"><button type="button" class="btn btn--coral" data-empezar>Jugar otra vez</button><button type="button" class="jg-suave" data-niveles>Cambiar de nivel</button></p>
      ${repaso(g.fallos)}`);
    caja.querySelector('[data-empezar]').focus({ preventScroll: true });
    if (record && g.aciertos) { dice('¡Nuevo récord! Estoy que no quepo en mis plumas.', 7); colibri.gesto('fiesta'); }
    else dice(g.aciertos >= 5 ? '¡Qué buena partida! ¿Echamos otra?' : 'Cada partida enseña algo nuevo. ¿Probamos otra vez?', 6);
  }
  function podio(m = partida) {
    const orden = [...m.jugs].sort((a, b) => b.puntos - a.puntos), ganan = orden.filter(j => j.puntos === orden[0].puntos), empate = ganan.length > 1; alEmpezar = m.otra;
    pantalla('final', `
      <p class="jg-tema">Fin de la partida</p>
      <h2>${empate ? `¡Empate entre ${esc(lista(ganan.map(j => j.nombre)))}!` : `¡Victoria para ${esc(orden[0].nombre)}!`}</h2>
      <ol class="jg-podio">${orden.map(j => `<li style="--eq:${j.color}"><b class="jg-puesto">${1 + orden.findIndex(o => o.puntos === j.puntos)}</b><span class="jg-nom"><b>${esc(j.nombre)}</b><small>Nivel ${NIVELES[j.nivel].nombre} · ${j.aciertos} de ${j.hechas} aciertos · Mejor racha: ${j.mejor}</small></span><span class="jg-puntos"><b>${num(j.puntos)}</b> puntos</span></li>`).join('')}</ol>
      <p class="jg-botones"><button type="button" class="btn btn--coral" data-empezar>Jugar la revancha</button><button type="button" class="jg-suave" data-equipos>Cambiar los equipos</button><button type="button" class="jg-suave" data-niveles>Jugar en solitario</button></p>
      ${repaso(m.jugs.flatMap(j => j.fallos))}`);
    caja.querySelector('[data-empezar]').focus({ preventScroll: true });
    dice(empate ? '¡Empate! Esto pide una revancha.' : `¡Enhorabuena, ${orden[0].nombre}! Qué gran partida, equipos.`, 7); colibri.gesto('fiesta');
  }

  const otro = () => ({ quien, arca: todos })[actual]; // juego con sus propios niveles, si no es el de preguntas
  caja.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.pj) parejas.pulsa(b);
    else if (d.qn) quien.pulsa(b);
    else if (d.ta) todos.pulsa(b);
    else if ('hub' in d) hub('¿A qué te apetece jugar ahora?');
    else if (d.juego) abrir(d.juego);
    else if (d.nivel) (otro()?.normas || normas)(d.nivel);
    else if ('empezar' in d) alEmpezar?.();
    else if ('niveles' in d) (otro()?.niveles || niveles)('¿Qué nivel te apetece ahora?');
    else if ('equipos' in d) formar('¡Me encantan los equipos! Poned vuestros nombres.');
    else if ('otroEquipo' in d) { recoger(); equipos.push({ nombre: '', nivel: equipos.at(-1).nivel }); formar(); caja.querySelectorAll('.jg-equipo input')[equipos.length - 1].focus(); }
    else if (d.fuera !== undefined) { recoger(); equipos.splice(+d.fuera, 1); formar(); caja.querySelector('.jg-equipo input').focus(); }
    else if (d.i !== undefined) partida?.responde(+d.i);
    else if ('sigue' in d) partida?.sigue();
    else if ('pista' in d) partida?.pidePista();
    else if ('voz' in d) partida?.lee();
  });

  raiz.querySelector('.crumbs').addEventListener('click', e => { if (e.target.closest('[data-hub]')) { e.preventDefault(); hub('¿A qué te apetece jugar ahora?'); } });

  hub('¡Qué alegría que vengas a jugar! ¿Por dónde empezamos?');
  colibri.entrar(caja, () => { // al pulsar al colibrí
    if (raiz.dataset.pantalla === 'pregunta' && caja.querySelector('[data-pista]')) partida.pidePista();
    else if (raiz.dataset.pantalla === 'tablero') { if (!parejas.ayuda()) dice('Esta vez confío en tu memoria.', 3); }
    else if (raiz.dataset.pantalla === 'foto') { if (!quien.ayuda()) dice('¡Tú puedes! Mira los colores y las formas.', 3); }
    else if (raiz.dataset.pantalla === 'arca') { if (!todos.ayuda()) dice('¡Corre, que zarpa!', 3); }
    else { colibri.gesto('pia'); dice(raiz.dataset.pantalla === 'pregunta' ? 'Esta vez confío en ti.' : '¡Pío! Cuando quieras, jugamos.', 4); }
  });
}
