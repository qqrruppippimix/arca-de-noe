// «¡Todos al Arca!»: los animales llegan de uno en uno y hay que mandar a cada uno por su puerta (su grupo) antes de que zarpe el barco.
// Lo abre js/juegos.js, que aporta el panel, el marcador y la voz del colibrí. Usa los animales de js/juegos/quien.js.
const VQ = '20261225e', VIDAS = 3, CLAVE = 'arca-todos', SUBE = 50, RACHA = 10, SEGUNDO = 10, CASTIGO = 3;
export const NIVELES_ARCA = {
  ninos: { nombre: 'Peques', para: 'Para niños y niñas', txt: 'Tres o cuatro puertas, con una ayuda escrita en cada una.', seg: 6, min: 3.8 },
  aficionados: { nombre: 'Aficionados', para: 'Para curiosos de la naturaleza', txt: 'Las seis puertas a la vez, y algún animal que engaña.', seg: 4.5, min: 2.4 },
  expertos: { nombre: 'Expertos', para: 'Para quien sabe mucho', txt: 'Órdenes y clases: carnívoros, escamosos, cnidarios…', seg: 6, min: 3.4 },
};
// Puertas: [nombre, color, ayuda para Peques, cómo se dice de un animal]
const GRUPOS = {
  Mamífero: ['Mamíferos', '#9a4a22', 'Toman leche de su madre', 'es un mamífero'],
  Ave: ['Aves', '#1f6fa8', 'Tienen plumas', 'es un ave'],
  Reptil: ['Reptiles', '#55702a', 'Piel seca con escamas', 'es un reptil'],
  Anfibio: ['Anfibios', '#1d7a68', 'Piel húmeda y sin escamas', 'es un anfibio'],
  Pez: ['Peces', '#2b5f9e', 'Tienen aletas y branquias', 'es un pez'],
  Invertebrado: ['Invertebrados', '#7a3f8f', 'No tienen huesos', 'es un invertebrado'],
};
const COLORES = ['#9a4a22', '#1f6fa8', '#55702a', '#7a3f8f', '#1d7a68', '#a33a4f'];
// Viajes de Expertos: título y, en cada puerta, los animales que entran por ella
const EXPERTOS = [
  ['Mamíferos por órdenes', {
    'Carnívoros': 'Lynx pardinus,Panthera tigris,Panthera leo,Acinonyx jubatus,Canis lupus,Vulpes vulpes,Crocuta crocuta,Ursus arctos,Ursus maritimus,Ailuropoda melanoleuca,Ailurus fulgens,Meles meles,Lutra lutra,Suricata suricatta,Odobenus rosmarus,Zalophus wollebaeki',
    'Artiodáctilos': 'Hippopotamus amphibius,Giraffa camelopardalis,Cervus elaphus,Rangifer tarandus,Camelus dromedarius,Sus scrofa,Tursiops truncatus,Orcinus orca,Megaptera novaeangliae',
    'Perisodáctilos': 'Ceratotherium simum,Equus quagga', 'Primates': 'Gorilla beringei,Pongo pygmaeus,Lemur catta', 'Roedores': 'Sciurus vulgaris,Castor fiber',
  }],
  ['Reptiles, anfibios y peces', {
    'Escamosos': 'Furcifer pardalis,Iguana iguana,Varanus komodoensis,Moloch horridus,Timon lepidus,Ophiophagus hannah', 'Tortugas': 'Chelonia mydas,Chelonoidis niger',
    'Anuros': 'Agalychnis callidryas,Dendrobates tinctorius,Bufo spinosus', 'Caudados': 'Salamandra salamandra,Ambystoma mexicanum,Pleurodeles waltl',
    'Peces óseos': 'Amphiprion ocellaris,Paracanthurus hepatus,Pterois volitans,Hippocampus guttulatus,Mola mola,Esox lucius', 'Peces cartilaginosos': 'Carcharodon carcharias,Rhincodon typus,Mobula birostris',
  }],
  ['Invertebrados', {
    'Insectos': 'Danaus plexippus,Coccinella septempunctata,Graphosoma italicum,Apis mellifera,Lucanus cervus,Mantis religiosa', 'Arácnidos': 'Argiope bruennichi', 'Crustáceos': 'Birgus latro',
    'Moluscos': 'Octopus vulgaris,Cornu aspersum,Sepia officinalis', 'Cnidarios': 'Pelagia noctiluca', 'Equinodermos': 'Fromia monilis',
  }],
];
// Los que engañan: por qué van por esa puerta
const PORQUE = {
  'Tursiops truncatus': 'Respira aire y da leche a sus crías', 'Orcinus orca': 'Respira aire y da leche a sus crías', 'Megaptera novaeangliae': 'Respira aire y da leche a sus crías',
  'Ornithorhynchus anatinus': 'Pone huevos, pero da leche a sus crías', 'Odobenus rosmarus': 'Vive en el mar, pero da leche a sus crías', 'Zalophus wollebaeki': 'Vive en el mar, pero da leche a sus crías',
  'Erinaceus europaeus': 'Sus púas son pelos endurecidos', 'Dasypus novemcinctus': 'Lleva armadura, pero también tiene pelo', 'Aptenodytes patagonicus': 'No vuela, pero tiene plumas', 'Struthio camelus': 'No vuela, pero tiene plumas',
  'Salamandra salamandra': 'Parece un lagarto, pero su piel es húmeda y sin escamas', 'Pleurodeles waltl': 'Parece un lagarto, pero su piel es húmeda y sin escamas', 'Ambystoma mexicanum': 'Parece un pez con patas, pero es pariente de las salamandras',
  'Hippocampus guttulatus': 'Tiene branquias y aletas', 'Mobula birostris': 'Tiene branquias y es pariente de los tiburones', 'Rhincodon typus': 'De ballena solo tiene el nombre: respira por branquias', 'Chelonia mydas': 'Vive en el mar, pero respira aire y tiene escamas',
  'Octopus vulgaris': 'No tiene ni un hueso', 'Sepia officinalis': 'No tiene huesos: su pluma es una concha interna',
};
const PORQUE_EXP = {
  'Tursiops truncatus': 'Los cetáceos descienden de artiodáctilos', 'Orcinus orca': 'Los cetáceos descienden de artiodáctilos', 'Megaptera novaeangliae': 'Los cetáceos descienden de artiodáctilos', 'Hippopotamus amphibius': 'Es el pariente vivo más cercano de los cetáceos',
  'Ailuropoda melanoleuca': 'Come bambú, pero es un oso', 'Ailurus fulgens': 'Come bambú, pero pertenece a ese orden', 'Odobenus rosmarus': 'Las focas y sus parientes pertenecen a ese orden', 'Zalophus wollebaeki': 'Las focas y sus parientes pertenecen a ese orden',
  'Ceratotherium simum': 'Tiene tres dedos en cada pata', 'Equus quagga': 'Se apoya en un solo dedo', 'Ophiophagus hannah': 'Serpientes y lagartos comparten ese orden', 'Birgus latro': 'Vive en tierra, pero es pariente de los ermitaños', 'Argiope bruennichi': 'Tiene ocho patas',
};
const TRES = [['Mamífero', 'Ave', 'Pez'], ['Mamífero', 'Ave', 'Reptil'], ['Ave', 'Pez', 'Invertebrado']], CUATRO = [['Mamífero', 'Ave', 'Reptil', 'Pez'], ['Mamífero', 'Ave', 'Pez', 'Invertebrado'], ['Ave', 'Reptil', 'Anfibio', 'Pez'], ['Mamífero', 'Reptil', 'Anfibio', 'Invertebrado']];
const TITULOS = [[9, 'Capitán del Arca'], [6, 'Primer oficial'], [4, 'Contramaestre'], [2, 'Marinero'], [0, 'Grumete con ganas de navegar']];
const BIEN = ['¡A bordo!', '¡Adelante!', '¡Bienvenido!', '¡Por ahí es!'];
const foto = a => `https://inaturalist-open-data.s3.amazonaws.com/photos/${a.foto}`;
const BARCO = `<svg viewBox="0 0 480 190" aria-hidden="true"><path d="M150 74V34h180v40z" fill="#c98a4b"/><path d="M136 38 240 4l104 34z" fill="#8a3324"/><path d="M176 74V50h26v24zM227 74V50h26v24zM278 74V50h26v24z" fill="#5b3418"/><path d="M10 70h460c-6 58-34 104-76 116H86C44 174 16 128 10 70z" fill="#a8672f"/><path d="M10 70h460l-2 14H12z" fill="#7d4a20"/><path d="M40 146h400M66 168h348" stroke="#8a5225" stroke-width="3"/></svg>`;

export function crearTodos({ caja, dice, pantalla, explicar, alParar, alTecla, colibri, vidas, esc, num, baraja, alguna }) {
  let g = null, lista = null;
  const leer = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch { return {}; } };
  const cargar = () => lista ||= import(`./juegos/quien.js?v=${VQ}`).then(x => x.default, e => { lista = null; throw e; });
  const $ = s => caja.querySelector(s);

  function niveles(saludo) {
    g = null; const rec = leer();
    pantalla('niveles', `
      <h2>¡Todos al Arca!</h2>
      <p class="jg-intro">El barco está a punto de zarpar. Manda a cada animal por su puerta antes de que se acabe el tiempo.</p>
      <div class="jg-niveles">${Object.entries(NIVELES_ARCA).map(([id, n]) => `
        <button type="button" class="jg-nivel jg-nivel--${id}" data-nivel="${id}"><b>${n.nombre}</b><span class="jg-para">${n.para}</span><span>${n.txt}</span><span class="jg-datos">${rec[id] ? `Récord: ${num(rec[id].puntos)}, viaje ${rec[id].viaje}` : 'Cada viaje, más animales'}</span></button>`).join('')}</div>
      <p class="jg-botones"><button type="button" class="jg-suave" data-hub>Otros juegos</button></p>`);
    dice(saludo, 7); cargar().catch(() => {});
  }
  function normas(id) {
    explicar(`Nivel ${NIVELES_ARCA[id].nombre}: así se juega`, [
      ['Las puertas', id === 'expertos' ? 'Cada puerta es un orden o una clase, y cambian en cada viaje.' : 'Cada puerta del Arca es para un grupo de animales.'],
      ['Embarcar', 'Pulsa la puerta correcta o arrastra al animal hasta ella. También valen los números del teclado.'],
      ['Si fallas', `Pierdes ${CASTIGO} segundos y el animal vuelve al final de la cola. ¡Recuerda lo que te digo!`],
      ['Las vidas', `Tienes ${VIDAS}. Pierdes una si el barco zarpa sin alguien, y repites el viaje.`],
      ['Mi ayuda', 'Una vez por viaje puedes pedirme ayuda y cierro la mitad de las puertas equivocadas.'],
    ], '¡Todos a cubierta! Te cuento cómo se juega.', '¿Listo? Pulsa «Empezar» cuando quieras.', '<button type="button" class="jg-suave" data-niveles>Cambiar de nivel</button>', () => { g = { nivel: id, viaje: 1, vidas: VIDAS, puntos: 0, abordo: 0, vistos: [], fallos: new Map() }; viajar(); });
  }

  // Qué puertas hay en este viaje y qué animales pueden venir
  function plan(todos) {
    const n = NIVELES_ARCA[g.nivel], v = g.viaje, cuantos = Math.min(20, 6 + 2 * v), ritmo = Math.max(n.min, n.seg - .3 * (v - 1));
    let titulo = '', puertas;
    if (g.nivel === 'expertos') {
      const [t, p] = EXPERTOS[(v - 1) % EXPERTOS.length]; titulo = t;
      puertas = Object.entries(p).map(([nombre, l], i) => ({ nombre, color: COLORES[i], ayuda: '', es: `va con los ${nombre.toLowerCase()}`.replace('los tortugas', 'las tortugas'), l: l.split(',').map(s => todos.find(a => a.sci === s)).filter(Boolean) }));
    } else {
      const c = g.nivel === 'aficionados' ? Object.keys(GRUPOS) : v <= 3 ? TRES[v - 1] : CUATRO[(v - 4) % CUATRO.length];
      puertas = c.map(k => ({ nombre: GRUPOS[k][0], color: GRUPOS[k][1], ayuda: g.nivel === 'ninos' ? GRUPOS[k][2] : '', es: GRUPOS[k][3], l: todos.filter(a => a.grupo === k && (g.nivel !== 'ninos' || a.facil)) }));
    }
    // Reparto: uno de cada puerta por vuelta, y antes los que no han salido en esta partida
    const mazos = puertas.map((p, i) => { const l = baraja(p.l); return [...l.filter(a => !g.vistos.includes(a.id)), ...l.filter(a => g.vistos.includes(a.id))].map(a => ({ a, p: i })); });
    const cola = []; while (cola.length < cuantos && mazos.some(m => m.length)) for (const m of baraja(mazos)) if (m.length && cola.length < cuantos) cola.push(m.shift());
    return { titulo, puertas, cola: baraja(cola), seg: Math.round(cola.length * ritmo + 3) };
  }
  const traer = c => new Promise(si => { const i = new Image(), t = setTimeout(() => si(null), 9000); i.onload = () => { clearTimeout(t); si(c); }; i.onerror = () => { clearTimeout(t); si(null); }; i.src = foto(c.a); });

  async function viajar() {
    const yo = g; pantalla('espera', `<p class="jg-tema">Viaje ${g.viaje}</p><h2>Los animales están llegando al puerto…</h2>`);
    let k; try { k = plan(await cargar()); } catch { k = null; }
    if (k) { const antes = k.cola.length; k.cola = (await Promise.all(k.cola.map(traer))).filter(Boolean); if (k.cola.length < antes / 2) k = null; else k.seg = Math.round(k.seg * k.cola.length / antes); }
    if (g !== yo || !caja.isConnected || caja.parentNode.dataset.pantalla !== 'espera') return;
    if (!k) { pantalla('espera', '<h2>No han llegado las fotos</h2><p>Comprueba tu conexión y prueba otra vez.</p><p class="jg-botones"><button type="button" class="btn btn--coral" data-ta="viajar">Reintentar</button><button type="button" class="jg-suave" data-hub>Otros juegos</button></p>'); dice('Las fotos no han llegado. ¿Probamos de nuevo?', 5); return; }
    muelle(k);
  }

  function muelle({ titulo, puertas, cola, seg }) {
    const total = cola.length, idos = g.vistos; g.vistos = [...idos.filter(id => !cola.some(c => c.a.id === id)), ...cola.map(c => c.a.id)].slice(-60);
    let queda = seg, fase = 'juego', racha = 0, fallos = 0, dentro = 0, ayuda = true, aviso = false, antes = performance.now(), espera = 0, actual = cola.shift();
    pantalla('arca', `
      <div class="pj-arriba"><div class="jg-marcador">${vidas(g.vidas, VIDAS)}<span class="jg-puntos"><b>${num(g.puntos)}</b> puntos</span><span class="jg-racha">Viaje ${g.viaje}</span></div></div>
      <div class="jg-tiempo"><span class="jg-barra"><i></i></span><b role="timer" aria-label="Segundos para zarpar">${seg}</b></div>
      <div class="ta">
        <div class="ta-mar" role="img" aria-label="El Arca, con los animales que ya han subido"><i class="ta-ola ta-ola--atras"></i><div class="ta-barco">${BARCO}<span class="ta-huecos">${'<i></i>'.repeat(total)}</span></div><i class="ta-ola"></i></div>
        <div class="ta-turno"><div class="ta-carta"><img alt="" draggable="false"><b></b></div><p class="ta-info"><span class="ta-cola"></span><span class="ta-dice" role="status">${titulo ? `${titulo}: ¿por qué puerta va?` : '¿Por qué puerta va?'}</span><button type="button" class="jg-suave" data-ta="ayuda">Pedir ayuda al colibrí</button></p></div>
      </div>
      <div class="ta-puertas" style="--n:${puertas.length}">${puertas.map((p, i) => `<button type="button" class="ta-puerta" data-ta="puerta" data-p="${i}" style="--c:${p.color}"><kbd>${i + 1}</kbd><b>${p.nombre}</b>${p.ayuda ? `<small>${p.ayuda}</small>` : ''}</button>`).join('')}</div>`);
    const carta = $('.ta-carta'), barra = $('.jg-barra i'), cifra = $('.jg-tiempo b'), bs = [...caja.querySelectorAll('.ta-puerta')], huecos = [...caja.querySelectorAll('.ta-huecos i')], barco = $('.ta-barco');
    const pinta = () => {
      carta.style.cssText = ''; carta.querySelector('img').src = foto(actual.a); carta.querySelector('b').textContent = actual.a.nombre; carta.classList.remove('llega'); void carta.offsetWidth; carta.classList.add('llega');
      $('.ta-cola').textContent = cola.length ? `${cola.length === 1 ? 'Queda 1' : `Quedan ${cola.length}`} en la cola` : '¡El último!'; bs.forEach(b => { b.disabled = false; });
    };
    pinta(); dice(g.viaje === 1 ? '¡Que suban! ¡Que suban!' : titulo ? `Viaje ${g.viaje}: ${titulo.toLowerCase()}.` : `Viaje ${g.viaje}: ${total} animales esperan.`, 4);

    function meter(i) {
      if (fase !== 'juego' || !puertas[i] || bs[i].disabled) return; const { a, p } = actual, b = bs[i];
      if (i === p) {
        racha++; const suma = SUBE + RACHA * Math.min(racha - 1, 10); g.puntos += suma; g.abordo++;
        const h = huecos[dentro++]; h.style.backgroundImage = `url("${foto(a)}")`; h.classList.add('lleno'); $('.jg-puntos b').textContent = num(g.puntos);
        b.classList.remove('si'); void b.offsetWidth; b.classList.add('si'); $('.ta-dice').textContent = `${alguna(BIEN)} +${suma}`; $('.ta-dice').className = 'ta-dice bien';
        if (racha % 5 === 0) { dice(`¡${racha} seguidos!`, 3); colibri.gesto('aletea'); }
      } else {
        racha = 0; fallos++; queda = Math.max(.1, queda - CASTIGO); g.fallos.set(a.id, { a, es: puertas[p].es }); cola.push(actual);
        b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); const por = (g.nivel === 'expertos' ? PORQUE_EXP : PORQUE)[a.sci], t = `${a.nombre} ${puertas[p].es}.${por ? ` ${por}.` : ''}`;
        $('.ta-dice').textContent = t; $('.ta-dice').className = 'ta-dice mal'; dice(t, 5); colibri.gesto('triste');
      }
      actual = cola.shift(); if (actual) pinta(); else zarpar(true);
    }
    function pideAyuda() {
      if (!ayuda || fase !== 'juego') return false; ayuda = false; $('[data-ta=ayuda]')?.remove();
      baraja(bs.filter((_, i) => i !== actual.p)).slice(0, Math.ceil((bs.length - 1) / 2)).forEach(b => { b.disabled = true; }); dice('Por esas no es. ¡Ahora tú!', 3); colibri.gesto('aletea'); return true;
    }
    const reloj = setInterval(() => {
      const ahora = performance.now(), dt = (ahora - antes) / 1000; antes = ahora; if (document.hidden || fase !== 'juego') return; // si se cambia de pestaña, el reloj espera
      queda = Math.max(0, queda - Math.min(dt, 1)); barra.style.transform = `scaleX(${Math.min(1, queda / seg)})`; cifra.textContent = Math.ceil(queda);
      if (queda <= 8 && !aviso) { aviso = true; $('.jg-tiempo').classList.add('prisa'); dice('¡Están soltando amarras!', 3); colibri.gesto('cola'); }
      if (!queda) zarpar(false);
    }, 100);
    alTecla(e => { if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return; const i = +e.key - 1; if (bs[i]) { e.preventDefault(); meter(i); } });

    // Arrastrar la tarjeta hasta una puerta
    let agarre = null; const bajo = e => { const b = document.elementFromPoint(e.clientX, e.clientY)?.closest('.ta-puerta'); return b && bs.includes(b) ? b : null; };
    const suelta = e => { if (!agarre) return; const b = e.type === 'pointerup' && bajo(e); agarre = null; carta.classList.remove('coge'); carta.style.transform = ''; bs.forEach(x => x.classList.remove('sobre')); if (b) meter(+b.dataset.p); };
    carta.addEventListener('pointerdown', e => { if (fase !== 'juego' || e.button) return; e.preventDefault(); agarre = { x: e.clientX, y: e.clientY }; carta.setPointerCapture(e.pointerId); carta.classList.add('coge'); });
    carta.addEventListener('pointermove', e => { if (!agarre) return; carta.style.transform = `translate(${e.clientX - agarre.x}px, ${e.clientY - agarre.y}px) scale(.62)`; const b = bajo(e); bs.forEach(x => x.classList.toggle('sobre', x === b)); });
    carta.addEventListener('pointerup', suelta); carta.addEventListener('pointercancel', suelta);
    alParar(() => { clearInterval(reloj); clearTimeout(espera); });

    function zarpar(todosDentro) {
      fase = 'fin'; bs.forEach(b => { b.disabled = true; }); $('[data-ta=ayuda]')?.remove(); carta.classList.add('fuera'); barco.classList.add('zarpa'); $('.ta-cola').textContent = '';
      const faltan = total - dentro; $('.ta-dice').className = 'ta-dice'; $('.ta-dice').textContent = todosDentro ? '¡Todos a bordo! El Arca zarpa.' : `El Arca ha zarpado sin ${faltan === 1 ? 'un animal' : `${faltan} animales`}.`;
      if (todosDentro) { dice('¡Todos a bordo! ¡Rumbo al horizonte!', 4); colibri.gesto('fiesta'); } else { g.vidas--; $('.jg-vidas').outerHTML = vidas(g.vidas, VIDAS); dice(g.vidas ? 'Se nos ha ido el barco. ¡Lo intentamos otra vez!' : 'Se acabaron las vidas, ¡pero cuántos has salvado!', 5); colibri.gesto('triste'); }
      espera = setTimeout(() => todosDentro ? superado() : g.vidas ? perdido(faltan) : final(), 2200);
    }
    const marca = () => `<div class="jg-marcador">${vidas(g.vidas, VIDAS)}<span class="jg-puntos"><b>${num(g.puntos)}</b> puntos</span></div>`;
    function superado() {
      const extra = Math.ceil(queda) * SEGUNDO, n = g.viaje++; g.puntos += extra;
      pantalla('entre', `${marca()}<h2 class="pj-titulo">¡Viaje ${n} completado!</h2><p>${total} animales a salvo. Te han sobrado ${Math.ceil(queda)} segundos: <b>+${num(extra)} puntos</b>.${fallos ? '' : ' ¡Y sin un solo fallo!'}</p>${repaso()}
        <p class="jg-botones"><button type="button" class="btn btn--coral" data-ta="viajar">Ir al viaje ${g.viaje}</button><button type="button" class="jg-suave" data-ta="final">Terminar aquí</button></p>`);
      $('.btn').focus({ preventScroll: true }); if (!fallos) dice('¡Ni un solo fallo! Qué gran capitán.', 5);
    }
    function perdido(faltan) {
      pantalla('entre', `${marca()}<h2 class="pj-titulo">El Arca ha zarpado</h2><p>${faltan === 1 ? 'Se ha quedado un animal en el puerto.' : `Se han quedado ${faltan} animales en el puerto.`} El barco volverá a por ellos.</p>${repaso()}
        <p class="jg-botones"><button type="button" class="btn btn--coral" data-ta="viajar">Repetir el viaje ${g.viaje}</button><button type="button" class="jg-suave" data-ta="final">Terminar aquí</button></p>`);
      $('.btn').focus({ preventScroll: true });
    }
    Object.assign(g, { meter, pideAyuda });
  }
  // Los últimos con los que se ha fallado, para recordarlos
  function repaso(max = 4) {
    const l = [...g.fallos.values()].slice(-max); if (!l.length) return '';
    return `<h3>Para recordar</h3><ul class="ta-repaso">${l.map(({ a, es }) => `<li><img src="${foto(a)}" alt=""><span><b>${esc(a.nombre)}</b> ${es}. <a href="#/especie/${a.id}" target="_blank" rel="noopener">Ver su ficha</a></span></li>`).join('')}</ul>`;
  }
  function final() {
    const d = leer(), previo = d[g.nivel]?.puntos || 0, nuevo = g.puntos > previo, id = g.nivel; if (nuevo) { d[id] = { puntos: g.puntos, viaje: g.viaje }; try { localStorage.setItem(CLAVE, JSON.stringify(d)); } catch { /* sin almacenamiento */ } }
    pantalla('final', `
      <p class="jg-tema">¡Todos al Arca! · Nivel ${NIVELES_ARCA[id].nombre}</p><h2>Fin de la travesía</h2>
      <p class="jg-total"><b>${num(g.puntos)}</b> puntos</p><p class="jg-titulo">${TITULOS.find(([k]) => g.viaje - 1 >= k)[1]}</p>
      <dl class="jg-cifras"><div><dt>Viajes completados</dt><dd>${g.viaje - 1}</dd></div><div><dt>Animales a bordo</dt><dd>${g.abordo}</dd></div><div><dt>${nuevo ? 'Nuevo récord' : 'Tu récord'}</dt><dd>${num(Math.max(previo, g.puntos))}</dd></div></dl>
      <p class="jg-botones"><button type="button" class="btn btn--coral" data-empezar>Jugar otra vez</button><button type="button" class="jg-suave" data-niveles>Cambiar de nivel</button><button type="button" class="jg-suave" data-hub>Otros juegos</button></p>${repaso(12)}
      <p class="pj-autores">Fotos de iNaturalist. El autor y la licencia de cada una están abajo.</p><details class="pj-autores"><summary>Autores de las fotos</summary><p class="ta-autores"></p></details>`);
    cargar().then(t => { const p = $('.ta-autores'); if (p) p.textContent = `${t.map(a => `${a.nombre}: ${a.autor} (${a.lic})`).join(' · ')}.`; });
    $('.btn').focus({ preventScroll: true });
    if (nuevo && g.puntos) { dice('¡Nuevo récord! Estoy que no quepo en mis plumas.', 7); colibri.gesto('fiesta'); } else dice('¡Buena travesía! ¿Zarpamos otra vez?', 6);
  }

  return {
    niveles, normas, fuera() { g = null; },
    pulsa(b) { const d = b.dataset; ({ puerta: () => g?.meter(+d.p), ayuda: () => g?.pideAyuda(), viajar: () => g && viajar(), final: () => g && final() })[d.ta]?.(); },
    ayuda() { return !!g?.pideAyuda?.(); },
  };
}
export const recordTodos = () => { try { return Math.max(0, ...Object.values(JSON.parse(localStorage.getItem(CLAVE)) || {}).map(r => r.puntos)); } catch { return 0; } };
