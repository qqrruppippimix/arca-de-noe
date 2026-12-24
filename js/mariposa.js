// Visita de una mariposa: muy de vez en cuando entra volando, se posa unos segundos y se va.
// Todo se dibuja con código. No intercepta clics y solo gasta mientras se la ve.
const { PI, sin, cos, min, max, random, hypot, exp } = Math;
const TAU = PI * 2, entre = (a, b) => a + random() * (b - a), lim = (v, a, b) => min(b, max(a, v)), mezcla = (a, b, t) => a + (b - a) * t;
const PRIMERA = [100, 150], DESPUES = [200, 320]; // segundos con la página a la vista
export const mariposa = { x: 0, y: 0, activa: false }; // el colibrí la sigue con la mirada

// Tres especies: base del ala, tono del borde, orla, venas y puntos
const ESPECIES = {
  monarca: { dentro: '#f7a23a', fuera: '#d9591a', orla: '#17110f', ancho: 3.4, vena: 'rgba(23,17,15,.9)', grosor: .6, puntos: '#fff6e6', cuerpo: '#1a1412' },
  icaro: { dentro: '#8fb6ff', fuera: '#3f63d6', orla: '#1c2350', ancho: 1.5, vena: 'rgba(28,35,80,.4)', grosor: .3, fleco: '#f6f7ff', cuerpo: '#5f6f9c' },
  limonera: { dentro: '#fbf3a0', fuera: '#e6d43c', orla: 'rgba(160,140,30,.55)', ancho: .7, vena: 'rgba(140,125,30,.45)', grosor: .3, mancha: '#ee8430', cuerpo: '#5d5a3c' },
};
const DELANTERA = new Path2D('M0-2C5-10 14-18 23-19C26-19 26-15 24.500-11C23-6 21-1 18 2C12 3.500 5 2 0 1Z');
const TRASERA = new Path2D('M0 0C6-1 13 0 17 3C20 7 18 13 14 16.500C10 19 6 17 4 13C2 9 0 5 0 2Z');
const VENAS = [
  [[0, -1, 12, -12, 22, -18], [0, -1, 13, -8, 24.5, -12], [0, -1, 12, -5, 22.6, -6], [0, 0, 11, -1, 20, -1.5]],
  [[0, 1, 9, 2, 18, 5], [0, 1, 8, 5, 18, 10], [0, 1, 6, 8, 14, 16], [0, 1, 3, 8, 7, 16]],
];
const PUNTOS = [[[22.6, -17], [23.6, -14], [23, -10.6], [21.8, -7], [20.4, -3.6], [18.4, -.4], [18, -15.5], [19.4, -12.6]], [[17, 5], [17.6, 8.4], [16.4, 12], [13.4, 15], [9.6, 16.2]]];
const RES = 5;
function crearAla(e, trasera) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), forma = trasera ? TRASERA : DELANTERA; c.width = 30 * RES; c.height = 42 * RES;
  g.scale(RES, RES); g.translate(1, 21); g.save(); g.clip(forma);
  const d = g.createRadialGradient(0, 0, 1, 0, 0, 27); d.addColorStop(0, e.dentro); d.addColorStop(1, e.fuera); g.fillStyle = d; g.fillRect(-2, -22, 32, 44);
  g.strokeStyle = e.vena; g.lineWidth = e.grosor; g.lineCap = 'round';
  for (const [a, b, x1, y1, x2, y2] of VENAS[+trasera]) { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(x1, y1, x2, y2); g.stroke(); }
  for (let i = 0; i < 260; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.07)'; g.fillRect(random() * 28, random() * 42 - 21, .7, .3); } // escamas
  g.strokeStyle = e.orla; g.lineWidth = e.ancho * 2; g.stroke(forma);
  if (e.puntos) { g.fillStyle = e.puntos; for (const [x, y] of PUNTOS[+trasera]) { g.beginPath(); g.arc(x, y, .62, 0, TAU); g.fill(); } }
  if (e.mancha) { g.fillStyle = e.mancha; g.beginPath(); trasera ? g.arc(9, 8, 1.3, 0, TAU) : g.arc(12, -7, 1.1, 0, TAU); g.fill(); }
  if (e.fleco) { g.strokeStyle = e.fleco; g.lineWidth = .9; g.stroke(forma); }
  g.restore(); return c;
}

export function mountMariposa() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const alas = {}, nombres = Object.keys(ESPECIES); let turno = random() * 3 | 0, falta = entre(...PRIMERA), raton = { x: -999, y: -999 };
  addEventListener('pointermove', e => { raton = { x: e.clientX, y: e.clientY }; }, { passive: true });
  const oculto = () => { try { return localStorage.getItem('arca-colibri') === 'no'; } catch { return false; } }; // quien oculta el colibrí quiere la página tranquila

  function sitio(W, H) { // borde superior de algo visible donde posarse
    const c = [...document.querySelectorAll('#main h1, #main h2, #main .group, #main .card:not(.sk-card), #main .ccard, #main .gallery .main')].filter(el => { const r = el.getBoundingClientRect(); return r.width > 90 && r.top > 100 && r.top < H * .8 && r.left < W - 80 && r.right > 80; });
    if (!c.length) return null;
    const el = c[random() * c.length | 0], fx = entre(.32, .68); return () => { const r = el.getBoundingClientRect(); return el.isConnected ? { x: lim(r.left + r.width * fx, 30, W - 30), y: r.top - 4 } : null; };
  }
  function visita(nombre = nombres[turno++ % 3]) {
    if (mariposa.activa) return;
    const W = document.documentElement.clientWidth, H = innerHeight, k = W < 700 ? .82 : 1, LADO = 84, dpr = min(2, devicePixelRatio || 1), e = ESPECIES[nombre];
    const [del, tra] = alas[nombre] ||= [crearAla(e, false), crearAla(e, true)];
    const lienzo = document.createElement('canvas'); lienzo.className = 'mariposa'; lienzo.setAttribute('aria-hidden', 'true'); lienzo.width = lienzo.height = LADO * dpr; document.body.append(lienzo);
    const g = lienzo.getContext('2d'), lado = random() < .5 ? -1 : 1, percha = sitio(W, H), aire = { x: entre(W * .3, W * .7), y: entre(H * .3, H * .55) };
    let x = lado < 0 ? -40 : W + 40, y = entre(H * .25, H * .6), vx = -lado * 120, vy = 0, T = 0, fase = 0, ala = 0, rumbo = 0, etapa = 0, reloj = 0, antes = performance.now(), posada = 0;
    const paso = { x: entre(W * .3, W * .7), y: entre(H * .2, H * .5) }, salida = { x: random() < .5 ? -90 : W + 90, y: entre(-60, H * .35) };
    const reposo = entre(3, 4.5); mariposa.activa = true;
    const cuadro = ahora => {
      const dt = min(.05, max(0, ahora - antes) / 1000); antes = ahora; T += dt; reloj += dt;
      let meta = etapa === 0 ? paso : etapa === 3 ? salida : percha ? percha() : aire;
      if (!meta || (etapa === 2 && (meta.y < 60 || meta.y > H - 20))) { etapa = 3; reloj = 0; meta = salida; } // se ha movido la página
      const dx = meta.x - x, dy = meta.y - y, d = hypot(dx, dy);
      if (etapa === 2) { // posada: abre y cierra las alas despacio
        if (percha) { x = meta.x; y = meta.y; } else { x += sin(T * 2) * .3; y += cos(T * 2.7) * .3; }
        posada = min(1, posada + dt * 5); if (reloj > reposo || hypot(raton.x - x, raton.y - y) < 60) { etapa = 3; reloj = 0; vy = -190; }
      } else { // vuelo a saltitos, sin línea recta
        posada = max(0, posada - dt * 8);
        const cerca = etapa === 1 ? lim(d / 110, .1, 1) : 1, vel = (etapa === 3 ? 230 : 185) * cerca, zig = cerca * (etapa === 3 ? .8 : 1);
        const ax = dx / (d || 1) * vel + (sin(T * 3.1) * 70 + sin(T * 7.3) * 55) * zig, ay = dy / (d || 1) * vel + (sin(T * 4.3) * 95 + sin(T * 9.7) * 60) * zig, f = 1 - exp(-6 * dt);
        vx = mezcla(vx, ax, f); vy = mezcla(vy, ay, f); x += vx * dt; y += vy * dt;
        if (etapa === 0 && (d < 70 || reloj > 4)) { etapa = 1; reloj = 0; }
        else if (etapa === 1 && (d < 5 || reloj > 5)) { etapa = 2; reloj = 0; vx = vy = 0; }
        else if (etapa === 3 && (x < -45 || x > W + 45 || y < -45 || reloj > 9)) { mariposa.activa = false; lienzo.remove(); return; }
      }
      const planea = etapa !== 2 && sin(T * 1.9) > .82; // a ratos planea con las alas abiertas
      fase += dt * TAU * (planea ? 2 : 8.5);
      const batir = planea ? .25 + .12 * sin(fase) : .45 + .85 * sin(fase), lento = .72 + .62 * sin(reloj * 2.6 - .8);
      ala += (mezcla(batir, lento, posada) - ala) * (1 - exp(-45 * dt)); // 0 abiertas, 1,4 casi juntas arriba
      rumbo += ((etapa === 2 ? .22 * lado : lim(vx / 210, -1, 1) * .85) - rumbo) * (1 - exp(-7 * dt));
      mariposa.x = x; mariposa.y = y;
      const sube = etapa === 2 ? 0 : -5 * sin(fase - .6);
      lienzo.style.transform = `translate3d(${(x - LADO / 2).toFixed(1)}px,${(y - LADO / 2 + sube).toFixed(1)}px,0)`;
      const E = dpr * k; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, lienzo.width, lienzo.height);
      const base = () => { g.setTransform(E, 0, 0, E, lienzo.width / 2, lienzo.height / 2); g.rotate(rumbo); };
      const c = cos(ala), s = sin(ala);
      for (const [img, m] of [[tra, .92], [del, 1]]) for (const l of [-1, 1]) {
        base(); g.transform(l * c * m, -s * .62 * m, l * s * .12, .86, l * .7, 0); g.drawImage(img, -1, -21, 30, 42);
      }
      base(); g.fillStyle = e.cuerpo; for (const [cy, rx, ry] of [[6, 1.1, 6.2], [-1.5, 1.7, 3.6], [-6, 1.35, 1.4]]) { g.beginPath(); g.ellipse(0, cy, rx, ry, 0, 0, TAU); g.fill(); }
      g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.ellipse(-.5, -1.5, .5, 2.6, 0, 0, TAU); g.fill();
      g.strokeStyle = e.cuerpo; g.lineWidth = .5; g.lineCap = 'round';
      for (const l of [-1, 1]) { g.beginPath(); g.moveTo(l * .5, -7); g.quadraticCurveTo(l * 2, -11, l * 4.6, -14); g.stroke(); g.beginPath(); g.arc(l * 4.6, -14, .7, 0, TAU); g.fillStyle = e.cuerpo; g.fill(); }
      requestAnimationFrame(cuadro);
    };
    requestAnimationFrame(cuadro);
  }
  setInterval(() => { // cuenta solo el tiempo con la página a la vista
    if (document.hidden || mariposa.activa || (falta -= 1) > 0) return;
    if (oculto() || document.querySelector('.colibri-globo:not([hidden]), .bicho') || document.activeElement?.matches('input, textarea, select')) { falta = 15; return; } // de una en una
    falta = entre(...DESPUES); visita();
  }, 1000);
  mariposa.visita = visita;
}
