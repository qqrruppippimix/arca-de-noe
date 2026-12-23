// Colibrí del Arca: vive posado en una ramita anclada abajo a la derecha y de vez en cuando sale a revolotear.
// Todo se dibuja con código (sin imágenes). No intercepta clics.
const { PI, sin, cos, abs, min, max, random, hypot, exp, round } = Math;
const TAU = PI * 2, G = PI / 180;
const entre = (a, b) => a + random() * (b - a);
const mezcla = (a, b, t) => a + (b - a) * t;
const lim = (x, a, b) => min(b, max(a, x));
const rgb = (c, f = 1, a = 1) => `rgba(${c.map(v => round(lim(v * f, 0, 255))).join(',')},${a})`;
const mix = (a, b, t) => a.map((v, i) => mezcla(v, b[i], lim(t, 0, 1)));

// Azar con semilla: el plumaje sale siempre igual.
let semilla = 7;
const az = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
const azEntre = (a, b) => a + az() * (b - a);

const RES = 4;
function lamina(x0, y0, w, h, pinta) {
  const c = document.createElement('canvas');
  c.width = w * RES; c.height = h * RES;
  const g = c.getContext('2d');
  g.scale(RES, RES); g.translate(-x0, -y0);
  pinta(g);
  return ctx => ctx.drawImage(c, x0, y0, w, h);
}

// ---------- Plumaje ----------
function pluma(g, x, y, ang, l, a, color) {
  g.save(); g.translate(x, y); g.rotate(ang);
  g.fillStyle = rgb(color, .74, .85);
  g.beginPath(); g.ellipse(0, 0, l, a, 0, 0, TAU); g.fill();
  g.fillStyle = rgb(color);
  g.beginPath(); g.ellipse(-l * .16, -a * .08, l * .86, a * .84, 0, 0, TAU); g.fill();
  g.strokeStyle = rgb(color, 1.35, .4); g.lineWidth = .2;
  g.beginPath(); g.moveTo(-l * .7, 0); g.lineTo(l * .55, 0); g.stroke();
  g.restore();
}
function emplumar(g, trazo, caja, paso, tam, color, giro) {
  g.save(); trazo(g); g.clip();
  g.fillStyle = '#1d5b45'; g.fillRect(caja[0], caja[1], caja[2] - caja[0], caja[3] - caja[1]);
  let fila = 0;
  for (let x = caja[0]; x <= caja[2]; x += paso, fila++)
    for (let y = caja[1] - (fila % 2) * paso * .55; y <= caja[3]; y += paso * 1.1) {
      const px = x + azEntre(-.4, .4), py = y + azEntre(-.4, .4);
      const c = color(px, py).map(v => v * azEntre(.86, 1.16));
      pluma(g, px, py, PI + giro(px, py) + azEntre(-.14, .14), tam * 1.25, tam * .74, c);
    }
  g.restore();
}
const VERDE = [22, 138, 92], VERDE_LUZ = [92, 190, 92], AZULADO = [16, 120, 128], CREMA = [232, 228, 212], GRIS = [150, 164, 146];
const RUBI = [226, 32, 92], FUEGO = [255, 120, 60], VIOLETA = [150, 22, 120];

const trazoCuerpo = g => { g.beginPath(); g.moveTo(27, -10); g.bezierCurveTo(12, -16, -8, -15, -28, -6); g.bezierCurveTo(-37, -2, -43, 0, -45, 2.5); g.bezierCurveTo(-39, 7, -31, 9, -22, 12.5); g.bezierCurveTo(-6, 19, 15, 18, 26, 9); g.bezierCurveTo(32, 3, 32, -6, 27, -10); g.closePath(); };
const trazoCabeza = g => { g.beginPath(); g.moveTo(45, -4.6); g.bezierCurveTo(41.5, -13, 36, -18, 28, -17.6); g.bezierCurveTo(18, -17, 10, -12, 7, -7); g.bezierCurveTo(7, 3, 11, 11, 19, 12.6); g.bezierCurveTo(30, 13, 39, 5, 45, -2.4); g.closePath(); };

function volumen(g, trazo, luz, sombra) { // luz arriba, sombra abajo
  g.save(); trazo(g); g.clip();
  const l = g.createRadialGradient(...luz); l.addColorStop(0, 'rgba(255,255,225,.38)'); l.addColorStop(1, 'rgba(255,255,225,0)');
  g.fillStyle = l; g.fillRect(-60, -40, 130, 80);
  const s = g.createLinearGradient(...sombra); s.addColorStop(0, 'rgba(6,30,40,0)'); s.addColorStop(1, 'rgba(6,30,40,.42)');
  g.fillStyle = s; g.fillRect(-60, -40, 130, 80);
  g.restore();
}

function crearLaminas() {
  const cuerpo = lamina(-48, -20, 84, 42, g => {
    emplumar(g, trazoCuerpo, [-47, -18, 35, 20], 1.9, 2.5, (x, y) => {
      const lomo = -15 + abs(x + 2) * .16, t = (y - lomo) / 27; // 0 lomo, 1 vientre
      let c = mix(mix(AZULADO, VERDE, (x + 45) / 30), VERDE_LUZ, 1 - abs(t - .22) * 4);
      c = mix(c, GRIS, (t - .5) * 3.4);
      c = mix(c, CREMA, (t - .68) * 4.2);
      if (x > 14) c = mix(c, CREMA, (x - 14) / 9 * (t > .45 ? 1 : 0));
      return c;
    }, (x, y) => (y - 1) * .018);
    volumen(g, trazoCuerpo, [2, -11, 1, 2, -8, 24], [0, 2, -3, 21]);
  });
  const cabeza = lamina(4, -21, 44, 36, g => {
    emplumar(g, trazoCabeza, [6, -19, 46, 14], 1.4, 1.7, (x, y) => {
      const linea = -3.6 + (45 - x) * .14; // separa corona y garganta
      if (y > linea) {
        const t = (y - linea) / 13;
        let c = mix(FUEGO, RUBI, t * 2.6); c = mix(c, VIOLETA, (t - .5) * 1.5);
        return mix(c, CREMA, (14 - x) / 5 + max(0, t - .8) * 2);
      }
      return mix(mix(VERDE, VERDE_LUZ, 1 - abs(y + 13) / 7), AZULADO, (x - 34) / 14);
    }, (x, y) => (y + 4) * .035);
    volumen(g, trazoCabeza, [27, -14, .5, 27, -12, 13], [30, 2, 25, 15]);
    // antifaz oscuro y mota blanca tras el ojo
    const m = g.createRadialGradient(33.5, -7.6, 1, 33.5, -7.6, 6.4); m.addColorStop(0, 'rgba(8,24,24,.95)'); m.addColorStop(1, 'rgba(8,24,24,0)');
    g.save(); trazoCabeza(g); g.clip(); g.fillStyle = m; g.beginPath(); g.ellipse(34.5, -7.4, 8, 4.6, .1, 0, TAU); g.fill(); g.restore();
    g.fillStyle = 'rgba(255,255,248,.92)'; g.beginPath(); g.ellipse(27.4, -7.6, 1.7, 1, -.3, 0, TAU); g.fill();
  });
  const remera = (g, l, a, curva, oscuro) => { // pluma larga de ala o cola, hacia +x
    const d = g.createLinearGradient(0, -a, 0, a); d.addColorStop(0, rgb([138, 146, 152], oscuro)); d.addColorStop(.45, rgb([92, 96, 108], oscuro)); d.addColorStop(1, rgb([48, 52, 64], oscuro));
    g.fillStyle = d; g.beginPath(); g.moveTo(0, -a * .4);
    g.bezierCurveTo(l * .4, -a * 1.1, l * .85, -a + curva * .6, l, curva); g.bezierCurveTo(l * .8, a + curva * .8, l * .3, a, 0, a * .5); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(215,222,225,.35)'; g.lineWidth = .28; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .6, -a * .2, l * .97, curva); g.stroke();
  };
  const alaAbierta = lamina(-6, -14, 86, 62, g => {
    for (let i = 0; i < 7; i++) { g.save(); g.translate(3 + i * 1.6, 1); g.rotate((104 - i * 7) * G); g.globalAlpha = .86; remera(g, 19 + i * 1.6, 3.4, 1, 1.15); g.restore(); }
    for (let i = 0; i < 10; i++) { const t = i / 9; g.save(); g.translate(14 + t * 3, -t * 1.2); g.rotate((62 * (1 - t) ** 1.12 - 3) * G); g.globalAlpha = .88; remera(g, mezcla(27, 63, t ** .8), 3.5 - t * .7, 2.6, 1.05 - t * .15); g.restore(); }
    for (let i = 26; i >= 0; i--) { const t = (i % 9) / 8, f = i / 9 | 0; pluma(g, 1 + t * 17, -1.6 + f * 3 + t * f * .6, .35 + f * .25, 3.6, 2, mix(VERDE, VERDE_LUZ, az() * .8)); }
  });
  const alaPlegada = lamina(-72, -12, 84, 28, g => {
    for (let i = 0; i < 9; i++) { g.save(); g.translate(1 - i * .9, 4.2 - i * .72); g.rotate(PI + (-13 + i * 1.5) * G); g.scale(1, -1); remera(g, 30 + i * 4.3, 2.9, 1.6, 1.18 - i * .05); g.restore(); }
    for (let x = -24; x < 8; x += 2.5) for (let y = -4.5; y < 7; y += 2.4) { const lim2 = 6.6 - (x + 24) * .02; if (y < lim2 && x > -22 + abs(y - 1) * 1.6) pluma(g, x, y - 1 , PI - .12, 3.3, 1.8, mix(mix(VERDE, VERDE_LUZ, az() * .7), AZULADO, -x / 34)); }
  });
  const timonera = [0, 1].map(blanca => lamina(-2, -7, 44, 14, g => {
    remera(g, 37, 4.2, .4, blanca ? .8 : 1.05);
    const v = g.createLinearGradient(0, 0, 26, 0); v.addColorStop(0, 'rgba(30,140,100,.9)'); v.addColorStop(1, 'rgba(30,120,110,0)');
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = v; g.fillRect(-2, -7, 44, 14);
    if (blanca) { const b = g.createLinearGradient(26, 0, 33, 0); b.addColorStop(0, 'rgba(250,250,240,0)'); b.addColorStop(1, 'rgba(250,250,240,.95)'); g.fillStyle = b; g.fillRect(24, -7, 18, 14); }
  }));
  return { cuerpo, cabeza, alaAbierta, alaPlegada, timonera };
}

// ---------- Dibujo del pájaro (mirando a +x; origen en el centro del cuerpo) ----------
function dibujar(g, L, p) {
  g.save(); g.scale(p.dir, 1); g.rotate(p.giro);
  const ala = (fase, lejos, alfa) => {
    // el ala barre de atrás-arriba a delante-abajo; se corrige con el giro para que el barrido no dependa del cuerpo
    const a = (-78 + 60 * sin(fase) + (lejos ? 16 : 0)) * G - p.giro * .75, gira = cos(fase);
    g.save(); g.translate(lejos ? 15 : 11, lejos ? -8 : -6); g.rotate(a);
    g.scale((lejos ? .9 : 1) * (.86 + .14 * abs(sin(fase + .6))), (gira > 0 ? -1 : 1) * (.45 + .5 * abs(gira)));
    g.globalAlpha = alfa; L.alaAbierta(g); g.restore();
  };
  const alas = lejos => {
    const n = 15; for (let i = 0; i < n; i++) ala(p.fase - i * .2, lejos, (lejos ? .06 : .085) * p.vuelo);
    for (let i = 0; i < 3; i++) ala(p.fase - i * .07, lejos, (lejos ? .16 : .26) * p.vuelo);
  };
  if (p.vuelo > .02) alas(true);
  // cola
  g.save(); g.translate(-37, 2); g.rotate(p.cola);
  for (const i of [-3, 3, -2, 2, -1, 1, 0]) { g.save(); g.rotate(PI + i * p.abanico); L.timonera[abs(i) > 1 ? 1 : 0](g); g.restore(); }
  g.restore();
  // patas
  g.strokeStyle = '#3b3230'; g.lineCap = 'round';
  for (const d of [0, 5]) {
    const lx = -7 + d, l = mezcla(5.4, 2, p.vuelo);
    g.lineWidth = 1.5; g.beginPath(); g.moveTo(lx, 13); g.lineTo(lx - 1, 13 + l); g.stroke();
    if (p.vuelo < .5) { g.save(); g.translate(lx - 1, 13 + l); g.rotate(-p.giro); g.lineWidth = 1.3; for (const q of [-2.6, 0, 2.6]) { g.beginPath(); g.moveTo(q * .4, 0); g.quadraticCurveTo(q + 1, 0, q, 3.4); g.stroke(); } g.restore(); }
  }
  // cuerpo: respira y se ahueca
  g.save(); g.scale(1 + p.hueco * .03, 1 + p.respira * .022 + p.hueco * .13); L.cuerpo(g); g.restore();
  // cabeza
  g.save(); g.translate(20, -1); g.rotate(p.cabeza); g.scale(1 - p.lado * .14, 1 + p.hueco * .06); g.translate(-20, 1);
  const pico = (y0, ab) => { g.save(); g.translate(43, -3.4); g.rotate(ab); g.beginPath(); g.moveTo(-2, y0 - 1.5); g.quadraticCurveTo(14, y0 - .9 , 31, .9); g.quadraticCurveTo(14, y0 + 1, -2, y0 + 1.3); g.closePath(); g.fill(); g.restore(); };
  if (p.lengua > .02) { g.strokeStyle = 'rgba(250,190,190,.95)'; g.lineWidth = .7; g.beginPath(); g.moveTo(70, -2.6); g.lineTo(72 + 11 * p.lengua, -2.3); g.stroke(); }
  g.fillStyle = '#15181b'; pico(.7, p.pico * .16); g.fillStyle = '#2b3034'; pico(-.4, -p.pico * .1);
  L.cabeza(g);
  // brillo irisado de la garganta: cambia con el ángulo
  g.save(); trazoCabeza(g); g.clip(); g.globalCompositeOperation = 'overlay';
  const bx = 28 + 14 * sin(p.cabeza * 3 + p.giro * 2 + p.brillo), b = g.createRadialGradient(bx, 4, 0, bx, 4, 11);
  b.addColorStop(0, 'rgba(255,240,190,.85)'); b.addColorStop(1, 'rgba(255,200,160,0)'); g.fillStyle = b; g.beginPath(); g.ellipse(27, 5, 19, 8, -.25, 0, TAU); g.fill(); g.restore();
  // ojo
  g.fillStyle = '#0b0d0e'; g.beginPath(); g.arc(33.4, -7.9, 2.9, 0, TAU); g.fill();
  g.fillStyle = 'rgba(120,80,50,.55)'; g.beginPath(); g.arc(33.4, -7.2, 1.9, 0, PI); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(34.4, -9, .95, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(32.4, -6.7, .45, 0, TAU); g.fill();
  if (p.parpado > .02) { g.save(); g.beginPath(); g.arc(33.4, -7.9, 3.15, 0, TAU); g.clip(); g.fillStyle = '#3f7a5e'; g.fillRect(30, -11.2, 7, 6.6 * p.parpado); g.restore(); }
  g.restore();
  // ala cercana
  if (p.vuelo < .98) { g.save(); g.globalAlpha = 1 - p.vuelo; g.translate(13, -4); g.rotate(p.estira * .75); g.scale(1, 1 + p.hueco * .1 + p.estira * .5); L.alaPlegada(g); g.restore(); }
  if (p.vuelo > .02) alas(false);
  g.restore();
}

// ---------- Ramita con flores ----------
const RAMA = { w: 230, h: 190, px: 118, py: 96, fx: 46, fy: 128 }; // p = donde se posa; f = boca de la flor
function crearRama() {
  const hoja = (g, x, y, a, l, c) => {
    g.save(); g.translate(x, y); g.rotate(a);
    const d = g.createLinearGradient(0, -l * .25, 0, l * .25); d.addColorStop(0, rgb(c, 1.3)); d.addColorStop(.5, rgb(c)); d.addColorStop(.52, rgb(c, .8)); d.addColorStop(1, rgb(c, .6));
    g.fillStyle = d; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * .3, -l * .34, l * .75, -l * .24, l, 0); g.bezierCurveTo(l * .7, l * .26, l * .28, l * .28, 0, 0); g.fill();
    g.strokeStyle = 'rgba(220,245,200,.5)'; g.lineWidth = .7; g.beginPath(); g.moveTo(0, 0); g.lineTo(l * .94, 0);
    for (let i = 1; i < 6; i++) { const q = l * i / 7; g.moveTo(q, 0); g.lineTo(q + l * .12, -l * .13 * sin(i / 7 * PI + .3)); g.moveTo(q, 0); g.lineTo(q + l * .12, l * .13 * sin(i / 7 * PI + .3)); }
    g.stroke(); g.restore();
  };
  const flor = (g, x, y, a, l) => { // flor tubular; boca hacia +x
    g.save(); g.translate(x, y); g.rotate(a);
    g.fillStyle = '#4c7a3a'; g.beginPath(); g.ellipse(2, 0, 5, 3.4, 0, 0, TAU); g.fill();
    g.strokeStyle = '#ffd98a'; g.lineWidth = .9; for (const q of [-3, 0, 3]) { g.beginPath(); g.moveTo(l * .8, q * .3); g.quadraticCurveTo(l * 1.05, q * .6, l * 1.18, q); g.stroke(); g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(l * 1.18, q, 1.2, 0, TAU); g.fill(); }
    const d = g.createLinearGradient(0, -7, 0, 7); d.addColorStop(0, '#ff9a72'); d.addColorStop(.5, '#f2603f'); d.addColorStop(1, '#b93328');
    g.fillStyle = d; g.beginPath(); g.moveTo(3, -2.6); g.bezierCurveTo(l * .5, -4.5, l * .75, -5, l * .92, -10); g.quadraticCurveTo(l * 1.02, -7, l * .96, -4); g.quadraticCurveTo(l * 1.1, 0, l * .96, 4); g.quadraticCurveTo(l * 1.02, 7, l * .92, 10); g.bezierCurveTo(l * .75, 5, l * .5, 4.5, 3, 2.6); g.closePath(); g.fill();
    g.fillStyle = 'rgba(90,10,20,.5)'; g.beginPath(); g.ellipse(l * .93, 0, 1.8, 4, 0, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(255,225,200,.45)'; g.lineWidth = .7; g.beginPath(); g.moveTo(6, -1); g.quadraticCurveTo(l * .5, -2.2, l * .82, -4); g.stroke();
    g.restore();
  };
  const c = document.createElement('canvas'); c.width = RAMA.w * 2; c.height = RAMA.h * 2; c.className = 'colibri-rama';
  const g = c.getContext('2d'); g.scale(2, 2); g.lineCap = 'round';
  const V = [70, 138, 74], V2 = [44, 108, 84];
  hoja(g, 196, 110, 2.2, 50, V2); hoja(g, 172, 100, -2.0, 40, V2);
  // rama
  const tramo = (pts, a0, a1) => { const n = 60; for (let i = 0; i < n; i++) { const t = i / n, u = 1 - t, X = u ** 3 * pts[0] + 3 * u * u * t * pts[2] + 3 * u * t * t * pts[4] + t ** 3 * pts[6], Y = u ** 3 * pts[1] + 3 * u * u * t * pts[3] + 3 * u * t * t * pts[5] + t ** 3 * pts[7], r = mezcla(a0, a1, t);
    const d = g.createLinearGradient(0, Y - r, 0, Y + r); d.addColorStop(0, '#a98663'); d.addColorStop(.45, '#7b5b41'); d.addColorStop(1, '#412d22'); g.fillStyle = d; g.beginPath(); g.arc(X, Y, r, 0, TAU); g.fill(); } };
  tramo([236, 132, 190, 104, 150, 102, 112, 100], 5.4, 3.3); tramo([116, 100, 90, 98, 72, 92, 58, 80], 3.3, 1.5); tramo([84, 96, 74, 98, 68, 100, 64, 106], 1.5, 1);
  g.strokeStyle = 'rgba(40,25,18,.5)'; g.lineWidth = .6; for (const x of [212, 196, 176, 158, 140, 96]) { g.beginPath(); g.moveTo(x, 100 + (x - 118) * .13); g.lineTo(x - 5, 103 + (x - 118) * .16); g.stroke(); }
  hoja(g, 60, 81, -2.7, 30, V); hoja(g, 82, 93, -1.9, 26, V); hoja(g, 208, 116, -1.3, 44, V); hoja(g, 150, 104, 1.5, 34, V);
  flor(g, 64, 106, 2.25, 27); flor(g, 58, 80, 3.6, 24);
  return c;
}

// ---------- Vida ----------
export function mountColibri() {
  if (document.querySelector('.colibri')) return;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const L = crearLaminas(), rama = crearRama(), lienzo = document.createElement('canvas');
  const caja = document.createElement('div'); caja.className = 'colibri'; caja.setAttribute('aria-hidden', 'true');
  lienzo.className = 'colibri-ave'; caja.append(rama, lienzo); document.body.append(caja);
  const g = lienzo.getContext('2d'), LADO = 230;
  let W, H, k, dpr;
  const medir = () => {
    W = document.documentElement.clientWidth; H = innerHeight; k = W < 700 ? .68 : 1; dpr = min(2, devicePixelRatio || 1);
    lienzo.width = lienzo.height = LADO * dpr; lienzo.style.width = lienzo.style.height = LADO + 'px';
    rama.style.width = RAMA.w * k + 'px';
  };
  medir(); addEventListener('resize', medir);

  const POSADO = -54 * G;
  const p = { dir: -1, giro: POSADO, fase: 0, vuelo: 0, cola: 0, abanico: .05, respira: 0, hueco: 0, cabeza: .8, lado: 0, pico: 0, lengua: 0, parpado: 0, estira: 0, brillo: 0 };
  let x, y, vx = 0, vy = 0, vaiven = 0, vVaiven = 0;          // posición y balanceo de la rama
  let estado = 'posado', reloj = 0, sale = entre(5, 8), dirMeta = -1;
  let mira = { a: .85, lado: 0, t: 0 }, gesto = null, proxGesto = 1.6, proxParpadeo = 1.5, parpadeo = 0;
  let tramos = [], tramo = null, prox = { x: -999, y: -999 }, susto = 0;
  addEventListener('pointermove', e => { prox = { x: e.clientX, y: e.clientY }; }, { passive: true });

  const enRama = (X, Y) => { // punto de la rama en pantalla, con balanceo (gira desde el borde derecho)
    const cx = RAMA.w, cy = 130, s = sin(vaiven), c = cos(vaiven), dx = X - cx, dy = Y - cy;
    return { x: W - (RAMA.w - (cx + dx * c - dy * s)) * k, y: H - (RAMA.h - (cy + dx * s + dy * c)) * k };
  };
  // del punto donde agarran las patas al centro del cuerpo
  const PATA = { x: -5.5, y: 20.6 };
  const percha = dir => { const q = enRama(RAMA.px, RAMA.py), c = cos(POSADO), s = sin(POSADO); return { x: q.x - dir * (PATA.x * c - PATA.y * s) * k, y: q.y - (PATA.x * s + PATA.y * c) * k }; };
  const LIBANDO = -30 * G;
  const enFlor = () => { // centro del cuerpo para que el pico entre en la flor, volando a su izquierda y mirando a la derecha
    const q = enRama(RAMA.fx, RAMA.fy), a = LIBANDO + .42, cx = 20 * cos(LIBANDO) + sin(LIBANDO), cy = 20 * sin(LIBANDO) - cos(LIBANDO);
    return { x: q.x - (cx + 47 * cos(a)) * k, y: q.y - (cy + 47 * sin(a)) * k };
  };
  ({ x, y } = percha(-1));

  const ir = (meta, espera, extra = {}) => ({ meta, espera, ...extra });
  function despegar() {
    if (estado !== 'posado') return;
    estado = 'vuela'; gesto = null; tramos = []; vVaiven += .5;
    const n = 2 + (random() * 3 | 0), izq = W < 700 ? .12 : .42;
    tramos.push(ir({ x: x - entre(30, 80) * k, y: y - entre(70, 120) }, entre(.3, .6)));
    for (let i = 0; i < n; i++) tramos.push(ir({ x: entre(W * izq, W - 90 * k), y: entre(H * .2, H * .68) }, entre(.35, 1.3)));
    if (random() < .75) tramos.push(ir(enFlor, entre(1.8, 3), { liba: true }));
    tramos.push(ir(() => { const q = percha(-1); return { x: q.x - 6, y: q.y - 46 * k }; }, .25, { mira: -1 }));
    tramos.push(ir(() => percha(-1), 0, { posa: true, mira: -1 }));
    tramo = null;
  }
  const punto = m => typeof m === 'function' ? m() : m;

  function vivir(dt, T) {
    reloj += dt;
    // rama: muelle con brisa
    vVaiven += (-60 * (vaiven - .012 * sin(T * .9)) - 3.4 * vVaiven) * dt; vaiven += vVaiven * dt;
    // parpadeo
    if ((proxParpadeo -= dt) < 0) { parpadeo = .16; proxParpadeo = random() < .2 ? .25 : entre(1.4, 4.5); }
    parpadeo = max(0, parpadeo - dt); p.parpado = sin(parpadeo / .16 * PI);
    p.respira = sin(T * 7.5); p.brillo = .5 * sin(T * .8);
    const sigue = (campo, meta, vel) => { p[campo] += (meta - p[campo]) * (1 - exp(-vel * dt)); };
    const dRaton = hypot(prox.x - x, prox.y - y);

    if (estado === 'posado') {
      const q = percha(p.dir > 0 ? 1 : -1); x = q.x; y = q.y;
      // cabeza: movimientos rápidos y secos, como los pájaros de verdad
      if ((mira.t -= dt) < 0) { mira = { a: .9 + entre(-.5, .42), lado: random() < .3 ? 1 : random() * .4, t: entre(.25, 1.7) }; if (random() < .13) dirMeta = -dirMeta; }
      let a = mira.a, lado = mira.lado, velCabeza = 22;
      if (dRaton < 330 && !gesto) { // curiosidad: sigue al ratón con la mirada
        dirMeta = prox.x < x ? -1 : 1; lado = 0;
        a = lim(Math.atan2(prox.y - (y - 22 * k), abs(prox.x - x)) - POSADO, .25, 1.55);
      }
      if (!gesto && (proxGesto -= dt) < 0) {
        const tipo = ['ahueca', 'acicala', 'estira', 'pia', 'cola', 'aletea'][random() * 6 | 0];
        gesto = { tipo, t: 0, d: { ahueca: 1, acicala: 2.1, estira: 1.5, pia: .8, cola: .7, aletea: .55 }[tipo] };
      }
      let hueco = 0, estira = 0, pico = 0, cola = 0, abanico = .045, vuelo = 0, giro = POSADO, lengua = 0;
      if (gesto) {
        const u = (gesto.t += dt) / gesto.d, onda = sin(lim(u, 0, 1) * PI);
        if (gesto.tipo === 'ahueca') { hueco = onda; giro += sin(T * 70) * .05 * onda; a += sin(T * 62) * .16 * onda; abanico = .045 + .08 * onda; }
        if (gesto.tipo === 'acicala') { a = 2.15 + sin(T * 24) * .1; lado = .5; hueco = .45 * onda; pico = .3 + .3 * sin(T * 24); velCabeza = 11; }
        if (gesto.tipo === 'estira') { estira = onda; abanico = .045 + .13 * onda; cola = .15 * onda; giro += .16 * onda; }
        if (gesto.tipo === 'pia') { pico = max(0, sin(u * TAU * 3)) * 1.3; a -= .16; hueco = .3 * onda; }
        if (gesto.tipo === 'cola') { cola = sin(u * TAU * 2) * .22; abanico = .045 + .1 * onda; }
        if (gesto.tipo === 'aletea') { vuelo = onda * .9; giro += .1 * onda; }
        if (u >= 1) { gesto = null; proxGesto = entre(1, 3.4); }
      } else if (sin(T * .7) > .97) lengua = max(0, sin(T * 20));
      sigue('cabeza', a, velCabeza); sigue('lado', lado, 16); sigue('hueco', hueco, 14); sigue('estira', estira, 12); sigue('pico', pico, 30); sigue('lengua', lengua, 25);
      sigue('cola', cola, 18); sigue('abanico', abanico, 12); sigue('vuelo', vuelo, 24); sigue('giro', giro, 14); sigue('dir', dirMeta, 20);
      sale -= dt; susto = dRaton < 42 * k ? susto + dt : 0;
      if (sale < 0 || susto > .12) despegar();
    } else {
      if (!tramo) {
        tramo = tramos.shift();
        const m = punto(tramo.meta), d = hypot(m.x - x, m.y - y);
        Object.assign(tramo, { t: 0, x0: x, y0: y, dur: tramo.posa ? .6 : lim(.38 + d / 620, .45, 1.35), cx: entre(-.22, .22) * d, cy: -entre(.05, .28) * d * (tramo.posa ? 0 : 1) });
      }
      tramo.t += dt;
      const u = lim(tramo.t / tramo.dur, 0, 1), e = u * u * u * (u * (6 * u - 15) + 10), arco = sin(e * PI), m = punto(tramo.meta);
      const enSitio = 1 - (tramo.posa ? e : 0), liba = tramo.liba && u >= 1;
      const bx = (sin(T * 5.1) * 3 + sin(T * 8.7) * 1.6) * enSitio * (liba ? .25 : 1), by = (sin(T * 6.3) * 4 + sin(T * 11) * 1.4) * enSitio * (liba ? .3 : 1);
      const nx = mezcla(tramo.x0, m.x, e) + tramo.cx * arco + bx, ny = mezcla(tramo.y0, m.y, e) + tramo.cy * arco + by;
      vx = mezcla(vx, (nx - x) / max(dt, .004), .25); vy = mezcla(vy, (ny - y) / max(dt, .004), .25); x = nx; y = ny;
      if (tramo.mira) dirMeta = tramo.mira; else if (tramo.liba && u > .55) dirMeta = 1; else if (abs(vx) > 110) dirMeta = vx > 0 ? 1 : -1;
      const avance = lim(vx * dirMeta / 520, -1, 1);
      let giro = (-40 + 34 * max(0, avance) + 16 * min(0, avance)) * G + lim(vy / 1500, -.22, .3);
      if (liba) giro = LIBANDO; if (tramo.posa) giro = mezcla(giro, POSADO, e);
      if ((mira.t -= dt) < 0) mira = { a: entre(-.18, .2), lado: random() * .3, t: entre(.25, .8) };
      sigue('giro', giro, 11); sigue('cabeza', liba ? .42 + sin(T * 9) * .03 : -p.giro * .85 + mira.a, 16); sigue('dir', dirMeta, 17);
      sigue('vuelo', tramo.posa && u > .82 ? 0 : 1, 26); sigue('lengua', liba ? .6 + .4 * sin(T * 26) : 0, 20); sigue('lado', liba ? 0 : mira.lado, 14);
      sigue('hueco', 0, 12); sigue('estira', 0, 20); sigue('pico', 0, 20);
      const freno = tramo.posa ? sin(u * PI) : max(0, -avance);
      sigue('abanico', .06 + .13 * freno + (u >= 1 ? .035 + .03 * sin(T * 3) : 0), 14); sigue('cola', .1 * sin(T * 4) + lim(-vy / 1600, -.3, .3) + (u >= 1 ? .22 : 0), 10);
      if (liba) vVaiven += sin(T * 9) * .25 * dt;
      if (tramo.t > tramo.dur + tramo.espera) {
        if (tramo.posa) { estado = 'posado'; vVaiven -= .55; sale = entre(9, 20); proxGesto = .5; vx = vy = 0; mira.t = 0; }
        tramo = null;
      }
    }
    p.fase += dt * TAU * 19;
  }

  function pintar() {
    lienzo.style.transform = `translate3d(${(x - LADO / 2).toFixed(1)}px,${(y - LADO / 2).toFixed(1)}px,0)`;
    rama.style.transform = `rotate(${vaiven.toFixed(4)}rad)`;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, lienzo.width, lienzo.height);
    g.setTransform(dpr * k, 0, 0, dpr * k, lienzo.width / 2, lienzo.height / 2); g.imageSmoothingQuality = 'high';
    const real = p.dir; if (abs(p.dir) < .12) p.dir = p.dir < 0 ? -.12 : .12; dibujar(g, L, p); p.dir = real;
  }
  if (quieto) { p.cabeza = .85; pintar(); addEventListener('resize', () => { ({ x, y } = percha(-1)); pintar(); }); return; }
  let antes = performance.now(), T = 0;
  const cuadro = ahora => { const dt = min(.05, (ahora - antes) / 1000); antes = ahora; T += dt; vivir(dt, T); pintar(); requestAnimationFrame(cuadro); };
  requestAnimationFrame(cuadro);
  caja.__colibri = { despegar, p, get estado() { return estado + (tramo?.liba ? ' liba' : tramo?.posa ? ' posa' : ''); } };
}
