// «¿Quién soy?»: una foto muy ampliada o entre la niebla se va aclarando y hay que decir qué animal es cuanto antes.
// En Peques y Aficionados se elige entre varias respuestas; en Expertos se escribe el nombre. En solitario o por equipos.
// Lo abre js/juegos.js, que aporta el panel, el marcador, el podio y la voz del colibrí. Los animales y sus pistas están en js/juegos/quien.js.
const V = '20261225e', VIDAS = 3, CLAVE = 'arca-quien', BASE = 50, RAPIDEZ = 100, PISTA = 15, FALLO = 10, MINIMO = 20, CADA = 5, PREMIO = 100, NITIDA = .8;
export const NIVELES_QUIEN = {
  ninos: { nombre: 'Peques', para: 'Para niños y niñas', seg: 30, opciones: 3, niebla: .05, lupa: 3, txt: 'Animales conocidos, con tres respuestas para elegir.' },
  aficionados: { nombre: 'Aficionados', para: 'Para curiosos de la naturaleza', seg: 25, opciones: 4, niebla: .075, lupa: 4.5, txt: 'Más animales y cuatro respuestas que se parecen entre sí.' },
  expertos: { nombre: 'Expertos', para: 'Para quien sabe mucho', seg: 40, opciones: 0, niebla: .095, lupa: 6, txt: 'Sin respuestas a la vista: tienes que escribir el nombre.' },
};
const TITULOS = [[40, 'Ojo de águila'], [20, 'Rastreador del Arca'], [10, 'Buen observador'], [4, 'Explorador'], [0, 'Polluelo con ganas de volar']];
const BIEN = ['¡Eso es!', '¡Qué ojo tienes!', '¡Lo has cazado!', '¡Muy bien visto!', '¡Bravo!'], MAL = ['¡Uy! Casi. Mira qué foto tan bonita.', 'Esa era difícil. ¡A por la siguiente!', 'No pasa nada: ahora ya lo conoces.'];
const foto = (a, grande) => `https://inaturalist-open-data.s3.amazonaws.com/photos/${grande ? a.foto.replace('/medium.', '/large.') : a.foto}`;

// ---------- Comparar lo escrito ----------
const SOBRAN = new Set(['el', 'la', 'los', 'las', 'un', 'una', 'de', 'del']);
const limpia = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z ]/g, ' ').split(' ').filter(p => p && !SOBRAN.has(p)).join(' ');
function distancia(a, b) { // erratas entre dos palabras: letras cambiadas, de más, de menos o cruzadas
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1]));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
const nombresDe = a => [a.nombre, a.sci, ...a.otras].map(limpia);
// 'si' | 'casi' (va bien, pero hay que concretar) | 'no'
export function juzga(texto, a, todos) {
  const t = limpia(texto), suyos = nombresDe(a); if (!t) return 'no';
  if (suyos.includes(t)) return 'si';
  if (!todos.some(o => o !== a && nombresDe(o).includes(t)) && suyos.some(n => n.length >= 6 && distancia(t, n) <= (n.length >= 10 ? 2 : 1))) return 'si';
  return limpia(a.nombre).split(' ')[0] === t ? 'casi' : 'no';
}

export function crearQuien({ caja, dice, pantalla, explicar, alParar, alTecla, colibri, marcador, podio, esc, num, baraja, alguna }) {
  let m = null, lista = null; // partida en marcha y animales
  const leer = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch { return {}; } };
  const guardar = d => { try { localStorage.setItem(CLAVE, JSON.stringify(d)); } catch { /* sin almacenamiento: vale para esta visita */ } };
  const cargar = () => lista ||= import(`./juegos/quien.js?v=${V}`).then(x => x.default, e => { lista = null; throw e; });
  const $ = s => caja.querySelector(s);

  // ---------- Niveles y normas ----------
  function niveles(saludo) {
    m = null; const rec = leer().record || {};
    pantalla('niveles', `
      <h2>¿Quién soy?</h2>
      <p class="jg-intro">Una foto misteriosa se va aclarando poco a poco. Cuanto antes digas qué animal es, más puntos ganas.</p>
      <div class="jg-niveles">${Object.entries(NIVELES_QUIEN).map(([id, n]) => `
        <button type="button" class="jg-nivel jg-nivel--${id}" data-nivel="${id}">
          <b>${n.nombre}</b><span class="jg-para">${n.para}</span><span>${n.txt}</span>
          <span class="jg-datos">${n.seg} segundos por foto${rec[id] ? ` · Récord: ${num(rec[id])}` : ''}</span>
        </button>`).join('')}</div>
      <div class="jg-porequipos"><div><h3>¿Sois varios?</h3><p>De 2 a 4 equipos, una foto cada uno. Cada equipo puede jugar en su nivel.</p></div><button type="button" class="btn btn--coral" data-equipos>Jugar por equipos</button></div>
      <p class="jg-botones"><button type="button" class="jg-suave" data-hub>Otros juegos</button></p>`);
    dice(saludo, 7); cargar().catch(() => {});
  }
  const comoSuma = `Cuanto antes aciertes, más ganas: hasta ${BASE + RAPIDEZ} por foto. Cada pista resta ${PISTA}.`;
  function normas(id) {
    const n = NIVELES_QUIEN[id], escribe = !n.opciones;
    explicar(`Nivel ${n.nombre}: así se juega`, [
      ['La foto', `Empieza muy cerca o entre la niebla, y se aclara poco a poco. Tienes ${n.seg} segundos.`],
      ['La respuesta', escribe ? `Escribe el nombre del animal. Puedes probar varias veces, pero cada error resta ${FALLO} puntos.` : 'Elige una de las respuestas en cuanto lo tengas claro. Solo hay un intento.'],
      ['Las pistas', 'Pídeme las que quieras: te cuento dónde vive, cuánto mide o qué come.'],
      ['Los puntos', `${comoSuma} Con ${CADA} aciertos seguidos, ${PREMIO} de premio.`],
      ['Las vidas', `Tienes ${VIDAS}. Pierdes una si ${escribe ? 'se acaba el tiempo o te rindes' : 'fallas o se acaba el tiempo'}.`],
    ], '¡A ver ese ojo! Te cuento cómo se juega.', '¿Listo? Pulsa «Empezar» cuando quieras.', '<button type="button" class="jg-suave" data-niveles>Cambiar de nivel</button>', () => empezar([{ nombre: '', nivel: id }]));
  }
  function normasEquipos(l, rondas) {
    explicar('Por equipos: así se juega', [
      ['Los turnos', `Una foto para cada equipo, por orden. ${rondas} fotos por equipo.`],
      ['La foto', 'Empieza muy cerca o entre la niebla, y se aclara poco a poco.'],
      ['Las pistas', 'Cada equipo puede pedirme las que quiera en su turno.'],
      ['Los puntos', `${comoSuma} Gana el equipo con más puntos.`],
      ['Las vidas', `Cada equipo tiene ${VIDAS}. Si las pierde, deja de jugar pero conserva sus puntos.`],
    ], '¡Qué buenos equipos! Os cuento cómo se juega.', `¿Listos? Empieza el equipo ${l[0].nombre}.`, '<button type="button" class="jg-suave" data-equipos>Cambiar los equipos</button>', () => empezar(l, rondas));
  }

  // ---------- Partida ----------
  async function empezar(quienes, limite = Infinity) {
    const yo = m = {}; let todos;
    try { todos = await cargar(); } catch { if (m === yo) dice('No he podido traer los animales. Comprueba tu conexión y prueba otra vez.', 6); return; }
    if (m !== yo || !caja.isConnected) return;
    // Primero los que aún no han salido en otras partidas. El mazo es común, para que no se repita ninguno entre equipos
    const vistos = new Set(leer().vistos || []), cola = [...baraja(todos.filter(a => !vistos.has(a.id))), ...baraja(todos.filter(a => vistos.has(a.id)))];
    Object.assign(yo, { todos, cola, grupo: quienes.length > 1, limite, turno: 0, listos: new Map(), otra: () => empezar(quienes, limite), jugs: quienes.map(q => ({ ...q, hechas: 0, vidas: VIDAS, puntos: 0, aciertos: 0, racha: 0, mejor: 0, fallos: [] })) });
    dice(yo.grupo ? `¡Allá vamos! Empieza el equipo ${quienes[0].nombre}.` : '¡Allá vamos! Abre bien los ojos.', 4); colibri.gesto('fiesta');
    ronda();
  }
  const sirve = j => a => j.nivel !== 'ninos' || a.facil;
  const activo = j => j.vidas > 0 && j.hechas < m.limite && m.cola.some(sirve(j));
  const siguiente = () => { const n = m.jugs.length; for (let k = 1; k <= n; k++) { const i = (m.turno + k) % n; if (activo(m.jugs[i])) return i; } return -1; };
  const prueba = u => new Promise(si => { const i = new Image(), t = setTimeout(() => si(''), 9000); i.onload = () => { clearTimeout(t); si(u); }; i.onerror = () => { clearTimeout(t); si(''); }; i.src = u; });
  const traer = async a => await prueba(foto(a, true)) || prueba(foto(a)); // si no llega la grande, vale la mediana; '' si no hay ninguna
  // Va trayendo la foto que tocará después, para no esperar entre rondas
  const pide = a => { if (!m.listos.has(a.id)) m.listos.set(a.id, traer(a)); return m.listos.get(a.id); };
  const adelanta = i => { const a = i >= 0 && m.cola.find(sirve(m.jugs[i])); if (a) pide(a); };

  async function ronda() {
    const yo = m, g = m.jugs[m.turno]; let a = null, url = '';
    pantalla('espera', '<h2>Buscando un animal…</h2>');
    for (let i = 0; i < 3 && !a; i++) {
      const n = yo.cola.find(sirve(g)); if (!n) break;
      url = await pide(n); if (m !== yo || !caja.isConnected || caja.parentNode.dataset.pantalla !== 'espera') return;
      if (url) { a = n; yo.cola.splice(yo.cola.indexOf(n), 1); } else { yo.listos.delete(n.id); yo.cola.push(...yo.cola.splice(yo.cola.indexOf(n), 1)); }
    }
    if (!a) { pantalla('espera', '<h2>No he podido traer la foto</h2><p>Comprueba tu conexión y prueba otra vez.</p><p class="jg-botones"><button type="button" class="btn btn--coral" data-qn="ronda">Reintentar</button><button type="button" class="jg-suave" data-hub>Otros juegos</button></p>'); dice('La foto no ha llegado. ¿Probamos de nuevo?', 5); return; }
    adivina(a, g, url);
  }

  // Respuestas falsas: en Peques, animales distintos entre sí; en Aficionados, los más parecidos
  function falsas(a, cuantas, peques) {
    const otros = baraja(m.todos.filter(o => o !== a && (!peques || o.facil)));
    if (!peques) return [...otros.filter(o => o.tipo === a.tipo), ...otros.filter(o => o.tipo !== a.tipo && o.grupo === a.grupo), ...otros.filter(o => o.grupo !== a.grupo)].slice(0, cuantas);
    const l = []; for (const o of otros) if (l.length < cuantas && ![a, ...l].some(x => x.tipo === o.tipo)) l.push(o); return l;
  }

  function adivina(a, g, url) {
    const n = NIVELES_QUIEN[g.nivel], peques = g.nivel === 'ninos', lupa = Math.random() < .5;
    const ops = n.opciones ? baraja([a, ...falsas(a, n.opciones - 1, peques)]) : [];
    const pistas = [ // de la que menos dice a la que más; con respuestas parecidas, el grupo no ayuda
      ...(g.nivel === 'aficionados' ? [] : [['Grupo', a.grupo]]), ...(peques ? [['Come', a.come], ['Vive', a.donde]] : [['Tamaño', a.mide], ['Come', a.come], ['Vive', a.donde]]),
      ...(n.opciones ? [] : [['Empieza por', `${a.nombre[0]}, y tiene ${a.nombre.split(' ').length === 1 ? 'una palabra' : `${a.nombre.split(' ').length} palabras`}`]]),
    ];
    let queda = n.seg, usadas = 0, errores = 0, cerrada = false, aviso = false, antes = performance.now();
    pantalla('foto', `
      <div class="pj-arriba">${marcador(m)}</div>
      <div class="jg-tiempo"><span class="jg-barra"><i></i></span><b role="timer" aria-label="Segundos restantes">${n.seg}</b></div>
      <div class="qn">
        <figure class="qn-foto"><div class="qn-marco"><img src="${url}" alt="Foto del animal misterioso" draggable="false" style="object-position:50% ${a.alto}%;transform-origin:50% ${a.alto}%"></div><figcaption></figcaption></figure>
        <div class="qn-lado">
          <p class="jg-tema">${m.grupo ? `Turno de <b>${esc(g.nombre)}</b> · ` : ''}Foto ${g.hechas + 1}${m.limite < Infinity ? ` de ${m.limite}` : ''}</p>
          <h2 class="jg-pregunta" tabindex="-1">¿Quién soy?</h2>
          ${n.opciones ? `<div class="jg-ops qn-ops">${ops.map((o, i) => `<button type="button" class="jg-op" data-qn="op" data-o="${i}"><kbd>${i + 1}</kbd><span>${esc(o.nombre)}</span></button>`).join('')}</div>`
            : '<form class="qn-form" autocomplete="off"><input type="text" aria-label="Nombre del animal" placeholder="Escribe el animal" maxlength="50" autocapitalize="off" autocorrect="off" spellcheck="false"><button type="submit" class="btn btn--coral">Responder</button></form><p class="qn-nota" role="status"></p>'}
          <dl class="qn-pistas"></dl>
          <p class="jg-botones qn-ayudas"><button type="button" class="jg-suave" data-qn="pista">Pedir una pista (−${PISTA})</button>${n.opciones ? '' : '<button type="button" class="jg-suave" data-qn="rendirse">Me rindo</button>'}</p>
          <div class="jg-tras"></div>
        </div>
      </div>`);
    const img = $('.qn-marco img'), barra = $('.jg-barra i'), cifra = $('.jg-tiempo b'), bs = [...caja.querySelectorAll('.jg-op')], campo = $('.qn-form input');
    (campo || $('.jg-pregunta')).focus({ preventScroll: true });
    if (m.grupo && g.hechas) dice(`¡Os toca, ${g.nombre}!`, 3);
    const aclara = () => { // t: de 0 (nada claro) a 1 (nítida), un poco antes de que acabe el tiempo
      const t = Math.min(1, (1 - queda / n.seg) / NITIDA), falta = 1 - t;
      if (lupa) img.style.transform = `scale(${1 + n.lupa * falta * falta})`;
      else { const r = img.parentNode.clientWidth * n.niebla * Math.pow(falta, 1.5); img.style.filter = `blur(${r.toFixed(1)}px)`; img.style.transform = `scale(${1 + .16 * falta})`; }
    };
    aclara();
    const reloj = setInterval(() => {
      const ahora = performance.now(), dt = (ahora - antes) / 1000; antes = ahora;
      if (document.hidden) return; // si se cambia de pestaña, el reloj espera
      queda = Math.max(0, queda - Math.min(dt, 1)); barra.style.transform = `scaleX(${queda / n.seg})`; cifra.textContent = Math.ceil(queda); aclara();
      if (queda <= 5 && !aviso) { aviso = true; $('.jg-tiempo').classList.add('prisa'); dice('¡Quedan cinco segundos!', 3); colibri.gesto('cola'); }
      if (!queda) cerrar(false, 'Se acabó el tiempo.');
    }, 100);
    alParar(() => clearInterval(reloj));

    m.pista = () => {
      if (cerrada || usadas >= pistas.length) return false;
      const [t, d] = pistas[usadas++]; $('.qn-pistas').insertAdjacentHTML('beforeend', `<div><dt>${t}</dt><dd>${esc(d)}</dd></div>`);
      dice(`${t === 'Grupo' ? 'Te doy una pista. Grupo' : t}: ${t === 'Empieza por' ? d : d[0].toLowerCase() + d.slice(1)}.`, 5); colibri.gesto('aletea');
      if (usadas === pistas.length) $('[data-qn=pista]')?.remove();
      campo?.focus({ preventScroll: true }); return true;
    };
    m.elige = i => { if (cerrada || !ops[i]) return; bs[i].classList.add(ops[i] === a ? 'bien' : 'mal'); cerrar(ops[i] === a, 'No es ese.'); };
    m.rendirse = () => cerrar(false, 'Esta vez no ha salido.');
    m.escribe = () => {
      if (cerrada || !campo.value.trim()) return; const r = juzga(campo.value, a, m.todos), nota = $('.qn-nota');
      if (r === 'si') return cerrar(true);
      if (r === 'casi') { nota.textContent = '¡Vas muy bien! Concreta un poco más: ¿cuál de ellos?'; dice('¡Caliente, caliente! Afina un poco más.', 3); }
      else { errores++; nota.textContent = `«${campo.value.trim()}» no es. Sigue mirando.`; dice('Ese no es. ¡Sigue mirando!', 3); campo.select(); }
    };
    alTecla(e => { if (campo || cerrada || e.ctrlKey || e.metaKey || e.altKey) return; const i = +e.key - 1; if (bs[i]) { e.preventDefault(); m.elige(i); } });

    function cerrar(bien, porque) {
      if (cerrada) return; cerrada = true; clearInterval(reloj); g.hechas++; let suma = 0;
      img.classList.add('clara'); img.style.filter = ''; img.style.transform = ''; img.alt = a.nombre;
      $('.qn-foto figcaption').textContent = `Foto: ${a.autor} (${a.lic}), iNaturalist`;
      bs.forEach((b, i) => { b.disabled = true; if (ops[i] === a) b.classList.add('bien'); });
      const d = leer(), v = (d.vistos || []).filter(id => id !== a.id); v.push(a.id); d.vistos = v.slice(-Math.floor(m.todos.length * .7)); guardar(d);
      if (bien) {
        g.aciertos++; g.racha++; g.mejor = Math.max(g.mejor, g.racha); const premio = g.racha % CADA === 0;
        suma = Math.max(MINIMO, BASE + Math.round(RAPIDEZ * queda / n.seg) - PISTA * usadas - FALLO * errores) + (premio ? PREMIO : 0); g.puntos += suma;
        if (premio) { dice(`¡${g.racha} seguidos${m.grupo ? ` de ${g.nombre}` : ''}! Esto merece un baile.`, 5); colibri.gesto('fiesta'); } else { dice(m.grupo ? `¡Muy bien, ${g.nombre}!` : alguna(BIEN), 4); colibri.gesto('aletea'); }
      } else {
        g.vidas--; g.racha = 0; g.fallos.push({ q: a.nombre, ok: a.sci, exp: a.dato }); colibri.gesto('triste');
        dice(!g.vidas ? (m.grupo ? `El equipo ${g.nombre} se queda sin vidas, ¡pero sus puntos cuentan!` : 'Se acabaron las vidas, ¡pero qué buen ojo!') : g.vidas === 1 ? (m.grupo ? `¡Ojo, ${g.nombre}! Os queda una vida.` : 'Nos queda una vida. ¡Mira con calma!') : alguna(MAL), 5);
      }
      $('.jg-marcador').outerHTML = marcador(m); $('.qn-ayudas').remove(); $('.qn-form')?.remove(); $('.qn-nota')?.remove(); $('.qn-pistas').remove();
      const sig = siguiente(), otro = sig >= 0 && m.jugs[sig]; adelanta(sig); $('.jg-pregunta').textContent = a.nombre;
      if (bs.length) $('.qn-ops').remove();
      $('.jg-tras').innerHTML = `<p class="qn-fallo ${bien ? 'si' : ''}" role="status">${bien ? `¡Correcto! +${suma} puntos` : `${porque} Soy: ${esc(a.nombre)}`}</p>
        <p class="qn-sci"><i>${esc(a.sci)}</i> · ${a.grupo}</p><p>${esc(a.dato)}</p>
        <p class="jg-botones"><button type="button" class="btn btn--coral" data-qn="sigue">${!otro ? (m.grupo ? 'Ver el resultado' : 'Ver mi puntuación') : m.grupo ? `Turno de ${esc(otro.nombre)}` : 'Siguiente foto'}</button><a href="#/especie/${a.id}" target="_blank" rel="noopener">Ver su ficha</a></p>`;
      const b = $('[data-qn=sigue]'); b.focus({ preventScroll: true }); if (b.getBoundingClientRect().bottom > innerHeight) b.scrollIntoView({ block: 'end', behavior: 'instant' });
      m.sigue = () => { if (!otro) return m.grupo ? podio(m) : final(g); m.turno = sig; ronda(); };
    }
  }

  function final(g) {
    const d = leer(); d.record ||= {}; const previo = d.record[g.nivel] || 0, nuevo = g.puntos > previo; if (nuevo) { d.record[g.nivel] = g.puntos; guardar(d); }
    pantalla('final', `
      <p class="jg-tema">¿Quién soy? · Nivel ${NIVELES_QUIEN[g.nivel].nombre}</p>
      <h2>${g.vidas ? '¡Has visto todos los animales!' : 'Fin de la partida'}</h2>
      <p class="jg-total"><b>${num(g.puntos)}</b> puntos</p>
      <p class="jg-titulo">${TITULOS.find(([k]) => g.aciertos >= k)[1]}</p>
      <dl class="jg-cifras"><div><dt>Aciertos</dt><dd>${g.aciertos}</dd></div><div><dt>Mejor racha</dt><dd>${g.mejor}</dd></div><div><dt>${nuevo ? 'Nuevo récord' : 'Tu récord'}</dt><dd>${num(Math.max(previo, g.puntos))}</dd></div></dl>
      <p class="jg-botones"><button type="button" class="btn btn--coral" data-qn="otra">Jugar otra vez</button><button type="button" class="jg-suave" data-niveles>Cambiar de nivel</button><button type="button" class="jg-suave" data-hub>Otros juegos</button></p>
      ${g.fallos.length ? `<h3>Los que se escaparon</h3><ul class="jg-repaso">${g.fallos.map(p => `<li><b>${esc(p.q)}</b><span><i>${esc(p.ok)}</i>. ${esc(p.exp)}</span></li>`).join('')}</ul>` : ''}`);
    $('.btn').focus({ preventScroll: true });
    if (nuevo && g.aciertos) { dice('¡Nuevo récord! Estoy que no quepo en mis plumas.', 7); colibri.gesto('fiesta'); } else dice(g.aciertos >= 5 ? '¡Qué buena partida! ¿Echamos otra?' : 'Cada foto enseña algo nuevo. ¿Probamos otra vez?', 6);
  }

  caja.addEventListener('submit', e => { if (e.target.matches('.qn-form')) { e.preventDefault(); m?.escribe(); } });
  return {
    niveles, normas, normasEquipos,
    fuera() { m = null; }, // se ha salido a la portada
    pulsa(b) { const d = b.dataset; ({ op: () => m?.elige(+d.o), pista: () => m?.pista(), rendirse: () => m?.rendirse(), sigue: () => m?.sigue(), ronda: () => m && ronda(), otra: () => m?.otra() })[d.qn]?.(); },
    ayuda() { return !!$('[data-qn=pista]') && m.pista(); }, // al pulsar al colibrí
  };
}
export const recordQuien = () => { try { return Math.max(0, ...Object.values(JSON.parse(localStorage.getItem(CLAVE))?.record || {})); } catch { return 0; } };
