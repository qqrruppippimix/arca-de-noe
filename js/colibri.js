// Colibrí del Arca: vive posado en una ramita anclada abajo a la derecha y de vez en cuando sale a revolotear.
// Todo se dibuja con código (sin imágenes). No intercepta clics.
// El pájaro es un volumen: cada pluma ocupa un sitio en 3D y se proyecta en cada cuadro, así gira de verdad y la luz le cambia.
import { infoDe, nombreDe } from './guia.js?v=20261224a';
import { mariposa } from './mariposa.js?v=20261224a';
import { crearRama, RAMA } from './rama.js?v=20261224a';
const { PI, sin, cos, abs, min, max, random, hypot, exp, round, sqrt, atan2 } = Math;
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
const VERDE = [10, 128, 70], VERDE_LUZ = [136, 170, 48], AZULADO = [14, 72, 132], TURQUESA = [8, 124, 126], AMARILLO = [222, 198, 134], LIMON = [240, 232, 208];
const ROJO = [208, 18, 42], NARANJA = [212, 112, 48], MAGENTA = [146, 10, 66];


// ---------- Volumen ----------
// Ejes del cuerpo: x hacia el pico, y hacia abajo, z hacia quien mira. Perfil (arriba, abajo) en cada x y anchura relativa.
const curva = (pts, n = 14) => { // polilínea a partir de tramos Bézier encadenados
  const r = [pts[0]];
  for (let i = 1; i < pts.length; i += 3) { const [a, b, c, d] = [pts[i - 1], pts[i], pts[i + 1], pts[i + 2]];
    for (let j = 1; j <= n; j++) { const t = j / n, u = 1 - t; r.push([0, 1].map(k => u ** 3 * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t ** 3 * d[k])); } }
  return r;
};
const CUERPO = curva([[27, -10], [12, -16], [-8, -15], [-28, -6], [-37, -2], [-43, 0], [-45, 2.5], [-39, 7], [-31, 9], [-22, 12.5], [-6, 19], [15, 18], [26, 9], [32, 3], [32, -6], [27, -10]]);
const CABEZA = curva([[45, -4.6], [41.5, -13], [36, -18], [28, -17.6], [18, -17], [10, -12], [7, -7], [7, 3], [11, 11], [19, 12.6], [30, 13], [39, 5], [45, -2.4], [45.2, -3], [45.2, -4], [45, -4.6]]);
function plumon(perfil, ancho, x0, x1, paso, largo, color) {
  const corte = x => { let a = 99, b = -99; for (let i = 1; i < perfil.length; i++) { const [p, q] = [perfil[i - 1], perfil[i]]; if ((p[0] - x) * (q[0] - x) <= 0 && p[0] !== q[0]) { const y = p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0]); a = min(a, y); b = max(b, y); } } return [(a + b) / 2, max(.2, (b - a) / 2)]; };
  const en = (x, f) => { const [c, h] = corte(x); return [x, c - h * cos(f), h * ancho * sin(f)]; };
  const fuera = []; let fila = 0;
  for (let x = x0; x <= x1; x += paso, fila++) {
    const h = corte(x)[1], n = max(5, round(TAU * h * .95 / paso));
    for (let i = 0; i < n; i++) {
      const f = (i + (fila % 2) / 2) / n * TAU + azEntre(-.03, .03), q = x + azEntre(-.3, .3), e = .35;
      const P = en(lim(q, x0, x1), f), A = en(lim(q - e, x0, x1), f), B = en(lim(q + e, x0, x1), f), D = en(lim(q, x0, x1), f + .05);
      let t = [A[0] - B[0], A[1] - B[1], A[2] - B[2]], v = [D[0] - P[0], D[1] - P[1], D[2] - P[2]];
      let N = cruz(t, v); if (N[1] * -cos(f) + N[2] * sin(f) + N[0] * (x > (x0 + x1) / 2 ? .2 : -.2) < 0) N = N.map(k => -k);
      t = uni(t); N = uni(N); const w = uni(cruz(N, t)), r = azEntre(-.16, .16), T = t.map((k, j) => k * cos(r) + w[j] * sin(r)), S = w.map((k, j) => k * cos(r) - t[j] * sin(r));
      const c = color(P[0], P[1], P[2]), m = azEntre(.88, 1.13);
      fuera.push({ P, N, T: T.map(k => k * largo * 1.5), S: S.map(k => k * largo * .72), c: c.rgb.map(k => k * m), iris: c.iris || 0, d: az() });
    }
  }
  return fuera; // de la cola al pico: las de delante solapan a las de atrás
}
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const uni = a => { const l = hypot(...a) || 1; return a.map(v => v / l); };
const OJO = [33.4, -7.9];

function crearAve(fino) {
  const cuerpo = plumon(CUERPO, .9, -44, 29.5, fino ? 2.35 : 2.9, fino ? 2.5 : 2.9, (x, y) => {
    const lomo = -15 + abs(x + 2) * .16, t = (y - lomo) / 27; // 0 lomo, 1 vientre
    let c = mix(mix(AZULADO, VERDE, (x + 42) / 30), VERDE_LUZ, (1 - abs(t - .3) * 3.6) * lim((x + 34) / 24, 0, 1)), verde = 1 - lim((t - .5) * 3.4, 0, 1);
    c = mix(c, AMARILLO, (t - .46) * 4); c = mix(c, LIMON, (t - .8) * 3);
    if (x > 10 && t > .45) c = mix(c, NARANJA, (x - 10) / 12);
    return { rgb: c, iris: verde > .4 ? 1 : 0 };
  });
  const cabeza = plumon(CABEZA, .84, 7.6, 44.8, fino ? 1.75 : 2, fino ? 1.8 : 2, (x, y, z) => {
    const linea = -3.6 + (45 - x) * .14, ojo = hypot((x - OJO[0]) * .72, y - OJO[1]); // la línea separa corona y garganta
    if (hypot((x - 27) * .8, y + 7.4) < 1.7) return { rgb: [250, 250, 240] };
    if (y > linea) { const t = (y - linea) / 13, s = lim((14 - x) / 5 + max(0, t - .8) * 2, 0, 1); return { rgb: mix(mix(mix(NARANJA, ROJO, t * 3.4), MAGENTA, (t - .62) * 1.6), AMARILLO, s), iris: s < .4 ? 2 : 0 }; }
    const c = mix(mix(TURQUESA, VERDE, (17 - x) / 9), AZULADO, (x - 20) / 12);
    return ojo < 5.6 ? { rgb: mix([10, 26, 26], c, (ojo - 3.6) / 2) } : { rgb: c, iris: 1 };
  });
  const remera = (g, l, a, curva, oscuro) => { // pluma larga de ala o cola, hacia +x
    const d = g.createLinearGradient(0, -a, 0, a); d.addColorStop(0, rgb([150, 150, 156], oscuro)); d.addColorStop(.45, rgb([96, 95, 106], oscuro)); d.addColorStop(1, rgb([48, 47, 60], oscuro));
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
    const v = g.createLinearGradient(0, 0, 26, 0); v.addColorStop(0, 'rgba(12,110,92,.95)'); v.addColorStop(1, 'rgba(16,62,112,0)');
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = v; g.fillRect(-2, -7, 44, 14);
    if (blanca) { const b = g.createLinearGradient(26, 0, 33, 0); b.addColorStop(0, 'rgba(250,250,240,0)'); b.addColorStop(1, 'rgba(250,250,240,.95)'); g.fillStyle = b; g.fillRect(24, -7, 18, 14); }
  }));
  return { cuerpo, cabeza, alaAbierta, alaPlegada, timonera };
}

// Giro: alabeo (eje del cuerpo), cabeceo (nariz arriba o abajo) y guiñada (0 mira a la derecha, 90° de frente, 180° a la izquierda).
function marco(guinada, cabeceo, alabeo) {
  const c = cos(cabeceo), s = sin(cabeceo), C = cos(guinada), S = sin(guinada), r = cos(alabeo), q = sin(alabeo);
  return ([x, y, z]) => { const y1 = y * r - z * q, z1 = y * q + z * r, x2 = x * c - y1 * s, y2 = x * s + y1 * c; return [x2 * C - z1 * S, y2, x2 * S + z1 * C]; };
}
const LUZ = [-.42, -.74, .52], MEDIO = uni([-.42, -.74, 1.52]);
const FUGA = 520, foco = z => 1 + z / FUGA;

// ---------- Dibujo del pájaro (origen en el centro del cuerpo) ----------
function dibujar(g, L, p) {
  const base = g.getTransform(), giro = marco(p.guinada, p.giro, p.alabeo), vCab = giro([20, -1, 0]);
  const cab = marco(p.guinada + p.cuello, p.cabeza, p.alabeo * .25 + p.ladeo);
  const deCuerpo = v => giro(v), deCabeza = ([x, y, z]) => cab([x - 20, y + 1, z]).map((v, i) => v + vCab[i]);
  const plano = (o, u, v) => { const f = foco(o[2]); g.setTransform(base); g.transform(u[0] * f, u[1] * f, v[0] * f, v[1] * f, o[0] * f, o[1] * f); }; // textura plana en el espacio
  const plumas = (lista, sitio, gira, hx, hy) => {
    for (const q of lista) {
      const N = gira(q.N); if (N[2] < -.12) continue;
      const O = sitio([q.P[0] * hx, q.P[1] * hy, q.P[2] * hy]), T = gira(q.T), S = gira(q.S);
      const luz = max(0, N[0] * LUZ[0] + N[1] * LUZ[1] + N[2] * LUZ[2]), brillo = max(0, N[0] * MEDIO[0] + N[1] * MEDIO[1] + N[2] * MEDIO[2]);
      let f = (q.iris ? .5 : .74) + .64 * luz + .08 * N[2], c = q.c; // el plumón claro recoge más luz
      if (q.iris === 2) { const b = max(0, N[2] * .8 + N[0] * -.3 + N[1] * -.12 + .12 * p.brillo), k = lim((b - .3) * 2.1, 0, 1); c = mix([52, 6, 24], c, k); f = .72 + .46 * k + (b > .82 ? (b - .82) * 2 : 0); } // garganta: granate de lado, rojo encendido de frente a la luz
      else if (q.iris) c = mix(c, brillo > .8 ? [196, 214, 104] : [6, 52, 92], brillo > .8 ? (brillo - .8) * 1.8 : (.62 - brillo) * .7);
      if (q.iris && q.d > .78 && brillo > .7) f += (brillo - .7) * 1.7; // plumas sueltas que destellan como metal
      const e = foco(O[2]);
      g.setTransform(base); g.transform(T[0], T[1], S[0], S[1], O[0] * e, O[1] * e);
      g.fillStyle = rgb(c, f * (q.iris ? .76 : .9)); g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill();
      g.fillStyle = rgb(c, f); g.beginPath(); g.arc(-.17, 0, .82, 0, TAU); g.fill();
    }
  };
  const detras = [], delante = [];

  // alas batiendo: el plano del batido se inclina con el vuelo y el ala se voltea al final de cada pasada
  if (p.vuelo > .02) {
    const inc = (52 - 20 * p.empuje) * G - p.giro * .55, U = [cos(inc), sin(inc), 0], M = [sin(inc), -cos(inc), 0]; // U: atrás-arriba → delante-abajo
    const golpe = (fase, lado, alfa) => {
      const a = (4 + 66 * sin(fase)) * G, v = cos(fase), sa = sin(a), ca = cos(a) * lado, q = .30;
      const largo = [U[0] * sa + M[0] * q, U[1] * sa + M[1] * q, ca], av = -v * .8, ab = -sqrt(max(.12, 1 - av * av)) * .75;
      const cuerda = [U[0] * cos(a) * av + M[0] * ab, U[1] * cos(a) * av + M[1] * ab, -sa * lado * av];
      const u = giro(largo), w = giro(cuerda), o = giro([12, -7, lado * 9]);
      (o[2] + u[2] * 34 > 2 ? delante : detras).push(() => { plano(o, u, w); g.globalAlpha = alfa * p.vuelo; L.alaAbierta(g); g.globalAlpha = 1; });
    };
    for (const lado of [-1, 1]) { for (let i = 0; i < 15; i++) golpe(p.fase - i * .2, lado, .09); for (let i = 0; i < 3; i++) golpe(p.fase - i * .07, lado, .27); }
  }
  // alas plegadas sobre los costados
  if (p.vuelo < .98) for (const lado of [-1, 1]) {
    const e = p.estira * (lado > 0 ? 1 : 0), ce = cos(e * .75), se = sin(e * .75);
    const u0 = uni([1, 0, lado * .15]), w0 = uni([0, .9, lado * .38]), u = giro([0, 1, 2].map(i => u0[i] * ce + w0[i] * se)), w = giro([0, 1, 2].map(i => (w0[i] * ce - u0[i] * se) * (1 + p.hueco * .1 + e * .5)));
    const o = giro([13, -4, lado * (10.5 + p.hueco * 1.5 + e * 2)]), cara = giro([-.12, -.3, lado]);
    (cara[2] > .02 ? delante : detras).push(() => { plano(o, u, w); g.globalAlpha = 1 - p.vuelo; L.alaPlegada(g); g.globalAlpha = 1; });
  }
  // cola en abanico, con los lados algo caídos
  const cola = () => {
    const c0 = cos(p.cola), s0 = sin(p.cola), gc = v => giro([-37 + v[0] * c0 - v[1] * s0, 2 + v[0] * s0 + v[1] * c0, v[2]]), vc = v => giro([v[0] * c0 - v[1] * s0, v[0] * s0 + v[1] * c0, v[2]]);
    for (const i of [-3, 3, -2, 2, -1, 1, 0]) { const a = i * p.abanico * 1.5, u = uni([-cos(a), abs(sin(a)) * .7 + .02, sin(a)]), w = uni([-sin(a) * .9, .62, (i < 0 ? -1 : 1) * .78]); plano(gc([0, abs(i) * .4, i * .5]), vc(u), vc(w)); L.timonera[abs(i) > 1 ? 1 : 0](g); }
  };
  const trazo = (ancho, color, ...pts) => { g.setTransform(base); g.lineWidth = ancho; g.strokeStyle = color; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((q, i) => { const f = foco(q[2]); g[i ? 'lineTo' : 'moveTo'](q[0] * f, q[1] * f); }); g.stroke(); };
  const patas = () => {
    for (const lado of [-1, 1]) {
      const l = mezcla(5.4, 2, p.vuelo), a = deCuerpo([-6, 12, lado * 3.4]), b = deCuerpo([-7, 13 + l, lado * 3.4]); trazo(1.5, '#3b3230', a, b);
      if (p.vuelo < .5) for (const q of [-2.4, 0, 2.4]) trazo(1.3, '#3b3230', b, [b[0] + q, b[1] + .6, b[2]], [b[0] + q, b[1] + 3.6, b[2]]);
    }
  };
  const frente = cab([1, 0, 0]);
  const pico = () => {
    const tira = (y0, ab, color) => { // dos bordes que se estrechan hacia la punta
      const pts = [0, .25, .5, .75, 1].map(t => deCabeza([42 + 32 * t, -3.4 + y0 * (1 - t) + ab * 32 * t + 1.1 * sin(t * PI) * -.5 + t * .6, 0]));
      g.setTransform(base); g.fillStyle = color; const izq = [], der = [];
      pts.forEach((q, i) => { const s = pts[min(4, i + 1)], r = pts[max(0, i - 1)], dx = s[0] - r[0], dy = s[1] - r[1], l = hypot(dx, dy) || 1, a = mezcla(1.5, .35, i / 4), f = foco(q[2]); izq.push([q[0] * f - dy / l * a, q[1] * f + dx / l * a]); der.unshift([q[0] * f + dy / l * a, q[1] * f - dx / l * a]); });
      g.beginPath(); [...izq, ...der].forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0], q[1])); g.closePath(); g.fill();
      for (const [i, r] of [[0, 1.6], [4, .5]]) { const f = foco(pts[i][2]); g.beginPath(); g.arc(pts[i][0] * f, pts[i][1] * f, r, 0, TAU); g.fill(); }
    };
    if (p.lengua > .02) trazo(.7, 'rgba(250,190,190,.95)', deCabeza([68, -2.7, 0]), deCabeza([73 + 11 * p.lengua, -2.4, 0]));
    tira(.7, p.pico * .16, '#15181b'); tira(-.4, -p.pico * .1, '#30363b');
  };
  const ojos = () => {
    for (const lado of [-1, 1]) {
      const N = uni([.34, -.3, lado * .9]), n = cab(N); if (n[2] < .04) continue;
      const u = uni(cruz([0, 1, 0], N)), v = uni(cruz(N, u)), o = deCabeza([OJO[0], OJO[1], lado * 10.2]), q = plano;
      q(o, cab(u), cab(v)); g.fillStyle = '#0b0d0e'; g.beginPath(); g.arc(0, 0, 3, 0, TAU); g.fill();
      g.fillStyle = 'rgba(120,80,50,.55)'; g.beginPath(); g.arc(0, .6, 1.9, 0, PI); g.fill();
      if (p.parpado > .02) { g.save(); g.beginPath(); g.arc(0, 0, 3.2, 0, TAU); g.clip(); g.fillStyle = '#4d6b5c'; g.fillRect(-3.4, -3.4, 6.8, 6.8 * p.parpado); g.restore(); }
      if (p.parpado < .5) { g.setTransform(base); const f = foco(o[2]), x = o[0] * f - .7 * n[2], y = o[1] * f - 1.1; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, .95 * sqrt(n[2]), 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.arc(x + 1.5 * n[2], y + 2.3, .45, 0, TAU); g.fill(); }
    }
  };
  const cabeza = () => { if (frente[2] <= .12) pico(); plumas(L.cabeza, v => deCabeza(v), cab, 1, 1 + p.hueco * .05); ojos(); if (frente[2] > .12) pico(); };

  const atras = vCab[2] < -9; // la cabeza queda detrás del cuerpo cuando mira hacia el fondo
  if (atras) cabeza();
  detras.forEach(f => f());
  if (!atras) cola();
  patas(); plumas(L.cuerpo, deCuerpo, giro, 1 + p.hueco * .03, 1 + p.respira * .022 + p.hueco * .13);
  if (atras) cola();
  const deFrente = vCab[2] > 11; // de frente, las alas nacen detrás de la cabeza
  if (deFrente) { delante.forEach(f => f()); cabeza(); } else { if (!atras) cabeza(); delante.forEach(f => f()); }
  g.setTransform(base);
}

// ---------- Vida ----------
const CLAVE = 'arca-colibri';
const recordado = () => { try { return localStorage.getItem(CLAVE); } catch { return null; } };
// Lo que cuenta el colibrí y la ficha a la que lleva
const TROQ = '#/taxon/5562', DATOS = [
  ['En pleno vuelo, mi corazón puede pasar de 1.200 latidos por minuto.', TROQ, 'Conoce a mi familia'],
  ['Los colibríes somos las únicas aves capaces de volar marcha atrás de forma sostenida.', TROQ, 'Conoce a mi familia'],
  ['El ave más pequeña del mundo es de mi familia: el zunzuncito, de Cuba, pesa unos 2 gramos.', '#/especie/6425', 'Ver la ficha del zunzuncito'],
  ['El colibrí picoespada es la única ave con el pico más largo que el cuerpo, sin contar la cola.', '#/especie/6458', 'Ver la ficha del picoespada'],
  ['El colibrí garganta rubí cruza el golfo de México de un tirón: unos 800 kilómetros sin parar.', '#/especie/6432', 'Ver su ficha'],
  ['Para ahorrar energía por la noche entro en letargo: mi corazón baja hasta unos 50 latidos por minuto.', TROQ, 'Conoce a mi familia'],
  ['Somos más de 360 especies de colibríes, y todas vivimos en América.', TROQ, 'Conócelas'],
  ['También los hay grandes: el colibrí gigante ronda los 20 gramos, diez veces más que el zunzuncito.', '#/especie/6255', 'Ver la ficha del gigante'],
];
// Lo que dice por su cuenta, muy de vez en cuando
const FRASES = [
  'Cada flor que se abre es un pequeño milagro que no pide aplausos.',
  'La vida lleva miles de millones de años abriéndose camino. Y aquí estamos, tú y yo.',
  'En una gota de rocío cabe el amanecer entero.',
  'Nada en la naturaleza tiene prisa, y aun así todo florece.',
  'Un bosque entero estuvo una vez dormido dentro de unas semillas.',
  'Qué maravilla: somos parientes de todo lo que vuela, nada, corre y florece.',
  'El canto de un pájaro al alba es la forma que tiene el día de dar las gracias.',
  'Mira despacio: hasta la hoja más pequeña guarda un mundo.',
  'El hierro de tu sangre nació dentro de una estrella. ¿No es pura magia?',
  'Peso poco más que una moneda y, aun así, el cielo me hace sitio.',
  'Cuidar un árbol es hacerle un regalo a alguien que aún no ha nacido.',
  'La lluvia, la tierra, una semilla… y de pronto, la vida.',
  'El mar respira, el bosque respira, tú respiras. Es el mismo aire dando vueltas.',
  'Hay belleza en todas partes. A veces solo hace falta quedarse quieto un momento.',
];
// Pregunta y respuestas: [lo que se pulsa, lo que contesta]
const PREGUNTAS = [
  ['¿Cuándo fue la última vez que te paraste a escuchar a un pájaro?', ['Hoy mismo', '¡Qué bien! Seguro que él también notó que lo escuchabas.'], ['Ni me acuerdo', 'Prueba mañana al amanecer: es cuando mejor cantamos.']],
  ['Si pudieras ser un animal por un día, ¿qué elegirías?', ['Volar', 'Buena elección. Desde arriba, el mundo no tiene fronteras.'], ['Nadar', 'El mar cubre casi tres cuartas partes del planeta: tendrías dónde elegir.']],
  ['¿Eres más de mar o de bosque?', ['De mar', 'Pues respira hondo: buena parte del oxígeno de la Tierra lo produce el plancton del mar.'], ['De bosque', 'Allí, bajo tus pies, los hongos y las raíces forman redes inmensas.']],
  ['¿Has mirado hoy al cielo?', ['Sí', 'Entonces ya has visto el techo de la casa que compartimos todos.'], ['Todavía no', 'Asómate un momento. Yo te guardo el sitio.']],
  ['¿Sabes quién tiene tres corazones?', ['El pulpo', '¡Eso es! Tres corazones y la sangre azul.'], ['La ballena', 'Es el pulpo: tres corazones y la sangre azul. La ballena tiene uno, pero enorme.']],
  ['En los caballitos de mar, ¿quién lleva a las crías en el vientre?', ['El padre', '¡Exacto! La madre pone los huevos en la bolsa del padre, y es él quien da a luz.'], ['La madre', 'Es el padre: guarda los huevos en su bolsa hasta que nacen las crías.']],
  ['¿Con qué saborean las mariposas la hoja en la que se posan?', ['Con las patas', '¡Muy bien! Así saben si es buena planta para poner sus huevos.'], ['Con las alas', 'Con las patas. Así saben si es buena planta para poner sus huevos.']],
  ['¿Quién duerme con medio cerebro despierto?', ['El delfín', '¡Sí! Así puede seguir subiendo a respirar mientras descansa.'], ['El oso', 'Es el delfín: así puede seguir subiendo a respirar mientras descansa.']],
];
const SOLO = 5; // segundos que dura lo que dice por su cuenta si nadie interactúa
const bolsa = lista => { let quedan = []; return () => { if (!quedan.length) quedan = lista.map(v => [random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]); return quedan.pop(); }; }; // sin repetir hasta agotarlas
const recordar = v => { try { localStorage.setItem(CLAVE, v); } catch { /* sin almacenamiento: vale para esta visita */ } };

// Busca dónde poner el cartel: prueba varios sitios y se queda con el que menos tapa. mirada y posada son rectángulos de tarjetas.
export function colocar(w, h, x, y, k, W, H, mirada, posada, previo) {
  const S = 10, sitios = [[x - w * .72, y - 62 * k - h], [x + 52 * k, y - h * .6], [x - 52 * k - w, y - h * .6]];
  for (const r of [mirada, posada]) if (r) sitios.push([r.right + S, max(y - h / 2, r.top)], [r.left - S - w, max(y - h / 2, r.top)], [x + 48 * k, r.top - S - h], [x - 48 * k - w, r.top - S - h], [r.left + r.width / 2 - w / 2, r.bottom + S]);
  const pisa = (gx, gy, r) => r ? max(0, min(gx + w, r.right) - max(gx, r.left)) * max(0, min(gy + h, r.bottom) - max(gy, r.top)) : 0, ave = { left: x - 34 * k, right: x + 34 * k, top: y - 46 * k, bottom: y + 46 * k };
  let mejor = null;
  sitios.forEach(([a, b], i) => {
    const gx = lim(a, 12, max(12, W - w - 12)), gy = lim(b, 84, max(84, H - h - 12)), coste = pisa(gx, gy, mirada) * 10 + pisa(gx, gy, posada) * 4 + pisa(gx, gy, ave) * 6 + hypot(gx + w / 2 - x, gy + h / 2 - y) * 4 - (i === previo ? 600 : 0);
    if (!mejor || coste < mejor.coste) mejor = { x: gx, y: gy, i, coste };
  });
  return mejor;
}

// Compañero de juego: lo usa js/juegos.js. Si el colibrí está oculto, no hace nada.
export const colibri = { entrar(el, toca) { this.espera = { el, toca }; }, salir() { this.espera = null; }, gesto() {}, habla() {} };

export function mountColibri(diseno = 'tropical') {
  if (document.querySelector('.colibri')) return;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const caja = document.createElement('div'); caja.className = 'colibri'; caja.setAttribute('aria-hidden', 'true');
  const boton = document.createElement('button'); boton.type = 'button'; boton.className = 'colibri-boton';
  const toque = document.createElement('button'); toque.type = 'button'; toque.className = 'colibri-toque'; toque.setAttribute('aria-label', 'Colibrí: cuéntame una curiosidad');
  const globo = document.createElement('div'); globo.className = 'colibri-globo'; globo.setAttribute('role', 'status'); globo.hidden = true;
  document.body.append(caja, toque, globo, boton);

  const LADO = 270, POSADO = -54 * G, SOMBRA = 4, DER = .3, IZQ = PI - .3, FRENTE = PI / 2;
  let L, rama, lienzo, sombra, g, gs, W, H, k, dpr, visible = false, bucle = 0, antes = 0, T = 0;
  const p = { guinada: IZQ, giro: POSADO, alabeo: 0, fase: 0, vuelo: 0, empuje: 0, cola: 0, abanico: .05, respira: 0, hueco: 0, cabeza: -.1, cuello: 0, ladeo: 0, pico: 0, lengua: 0, parpado: 0, estira: 0, brillo: 0, cerca: 1, altura: 0 };
  let x = 0, y = 0, vx = 0, vy = 0, vGiro = 0, vaiven = 0, vVaiven = 0; // posición, velocidad de giro y balanceo de la rama
  let estado = 'posado', sale = entre(5, 8), guinada = 2.3;
  let mira = { a: 0, c: 0, l: 0, t: 0 }, gesto = null, proxGesto = 1.6, proxParpadeo = 1.5, parpadeo = 0;
  let tramos = [], tramo = null, prox = { x: -999, y: -999 }, apoyo = null; // apoyo: tarjeta en la que está posado (null = su rama)
  let movido = -9, sustos = 0, manso = quieto, avisado = quieto, huyo = -9, regreso = 0, cierra = 0, charla = null, invitado = false, dato = random() * DATOS.length | 0, listo = null;
  const frase = bolsa(FRASES), pregunta = bolsa(PREGUNTAS); // apariciones puntuales, en segundos con la página a la vista
  let proxFrase = 240, proxPica = entre(30, 60), hablo = 0, espontaneo = false, preguntada = null;
  const TARJETAS = '#main .group, #main .card:not(.sk-card), #main .ccard, #main .gallery .main', ofrecidas = new WeakSet();
  let juego = null; // mientras se juega: { el: panel donde se posa, toca: qué hacer al pulsarlo, habla: hasta cuándo mira de frente }
  let encima = null, desde = 0, atento = false, proxOferta = 4; // tarjeta que tiene el ratón encima y desde cuándo

  const medir = () => {
    W = document.documentElement.clientWidth; H = innerHeight; k = W < 700 ? .68 : 1; dpr = min(2, devicePixelRatio || 1);
    lienzo.width = lienzo.height = LADO * dpr; lienzo.style.width = lienzo.style.height = LADO + 'px';
    sombra.width = sombra.height = LADO / SOMBRA; sombra.style.width = sombra.style.height = LADO + 'px';
    rama.nodo.style.width = RAMA.w * k + 'px'; rama.nodo.style.height = RAMA.h * k + 'px';
  };
  const enRama = (X, Y) => { // punto de la rama en pantalla, con balanceo (gira desde el borde derecho)
    const cx = RAMA.w, cy = 150, s = sin(vaiven), c = cos(vaiven), dx = X - cx, dy = Y - cy;
    return { x: W - (RAMA.w - (cx + dx * c - dy * s)) * k, y: H - (RAMA.h - (cy + dx * s + dy * c)) * k };
  };
  const enTarjeta = () => { const r = apoyo.el.getBoundingClientRect(); return { x: r.left + r.width * apoyo.fx, y: r.top + 1 }; };
  const sirve = el => { const r = el.getBoundingClientRect(); return el.isConnected && r.width > 110 && r.top > 170 * k && r.top < H - 90 && r.left < W - 60 && r.right > 60; };
  const percha = () => { const q = apoyo ? enTarjeta() : enRama(RAMA.px, RAMA.py), a = marco(p.guinada, POSADO, 0)([-7, 20.6, 0]); return { x: q.x - a[0] * k, y: q.y - a[1] * k }; }; // las patas no se mueven de la rama aunque gire
  const LIBANDO = -34 * G;
  const enFlor = i => () => { // centro del cuerpo para que el pico entre en la flor, volando a su izquierda
    const f = RAMA.flores[i], q = enRama(f.x, f.y), a = f.pico, cx = 20 * cos(LIBANDO) + sin(LIBANDO), cy = 20 * sin(LIBANDO) - cos(LIBANDO);
    return { x: q.x - (cx + 49 * cos(a)) * k, y: q.y - (cy + 49 * sin(a)) * k };
  };
  const ir = (meta, espera, extra = {}) => ({ meta, espera, ...extra });
  const volver = () => tramos.push(ir(() => { const q = percha(); return { x: q.x - 8, y: q.y - 50 * k }; }, .2, { mira: 2.3 }), ir(percha, 0, { posa: true, mira: 2.3 }));
  const alzar = () => { callar(); estado = 'vuela'; gesto = null; atento = false; tramos = []; tramo = null; if (!apoyo) vVaiven += .5; };
  function visitar(el, junto) { // vuela hasta una tarjeta, la mira y se posa en el borde; con "junto", al lado contrario del ratón
    const r = el.getBoundingClientRect(), fx = lim(junto ? (prox.x > r.left + r.width / 2 ? .25 : .75) : entre(.25, .75), 50 / r.width, 1 - 50 / r.width);
    alzar(); apoyo = { el, fx };
    tramos.push(ir({ x: x - entre(20, 60) * k, y: y - entre(60, 110) * k }, .2), ir(() => { const q = enTarjeta(); return { x: q.x - 70 * k, y: q.y + 26 * k }; }, entre(.6, 1), { mira: DER })); volver();
  }
  // ---------- Juego ----------
  function bailar() { // unas vueltas rápidas en el aire y otra vez a su sitio
    alzar(); const r = juego.el.getBoundingClientRect(), cx = min(r.right - 34 * k, W - 50 * k), cy = max(r.top - 64 * k, 60), a0 = T;
    tramos.push(ir(() => { const a = (T - a0) * 7.5; return { x: cx + cos(a) * 46 * k, y: cy + sin(a) * 44 * k }; }, 1.7), ir({ x: cx, y: cy - 20 * k }, .5, { mira: FRENTE, cerca: 1.25 })); volver();
  }
  function entrarJuego(el, toca) {
    juego = { el, toca, habla: 0 }; if (!visible || !L || quieto) return;
    callar(); encima = null; caja.classList.add('en-juego'); if (estado === 'fuera') { x = W + 170; y = H * .3; vx = vy = 0; p.vuelo = p.altura = 1; }
    apoyo = { el, get fx() { return 1 - 58 * k / max(120, el.getBoundingClientRect().width); } }; bailar();
  }
  function salirJuego() { if (!juego) return; juego = null; caja.classList.remove('en-juego'); if (!visible || !L || quieto || !apoyo) return; alzar(); apoyo = null; volver(); }
  const DURA = { ahueca: 1, pia: .8, cola: .7, aletea: .55, triste: 1.6 };
  Object.assign(colibri, { entrar: entrarJuego, salir: salirJuego, habla(s) { if (juego) juego.habla = T + s; }, gesto(tipo) { if (!juego || !visible || quieto || estado !== 'posado') return; if (tipo === 'fiesta') bailar(); else gesto = { tipo, t: 0, d: DURA[tipo] || .8 }; } });
  function ofrecer() { // pregunta si quieren que cuente algo de la tarjeta que están mirando
    const n = nombreDe(apoyo.el); ofrecidas.add(apoyo.el); atento = false; invitado = true; proxOferta = T + 10; sale = max(sale, 6);
    gesto = { tipo: 'pia', t: 0, d: .8 }; guinada = FRENTE + (guinada < FRENTE ? -.35 : .35);
    decir(`<p>¿Quieres que te cuente algo de ${n ? `<b>${limpio(n)}</b>` : 'este animal'}?</p><p class="colibri-acciones"><button type="button" data-si>Sí, cuéntame</button><button type="button" data-no>Ahora no</button></p>${CERRAR}`, SOLO);
  }
  function huir() { // sale disparado en dirección contraria al ratón
    const a = atan2(y - prox.y, x - prox.x) + entre(-.5, .5), d = entre(210, 330) * k; let hx = x + cos(a) * d, hy = y + sin(a) * d;
    if (hx < 70 || hx > W - 70) hx = prox.x + (prox.x > W / 2 ? -1 : 1) * d; if (hy < 110 || hy > H - 70) hy = prox.y + (prox.y > H / 2 ? -1 : 1) * d * .8;
    callar(); alzar(); apoyo = null; huyo = T; sustos++;
    tramos.push(ir({ x: lim(hx, 70, W - 70), y: lim(hy, 110, H - 70) }, .75, { rapido: true })); volver();
  }
  function marcharse() { // se va de la web un rato y vuelve solo
    alzar(); apoyo = null; const lado = random() < .5 ? -1 : 1;
    tramos.push(ir({ x: x - 50 * k, y: y - 110 * k }, .4), ir({ x: entre(W * .4, W * .7), y: entre(H * .25, H * .45) }, .6, { mira: FRENTE }), ir({ x: lado < 0 ? -190 : W + 190, y: entre(60, H * .4) }, 0, { fuera: true }));
  }
  function picar() { // se acerca y da unos golpecitos con el pico en la pantalla, como si fuera un cristal
    alzar(); apoyo = null; proxPica = T + entre(120, 240); proxFrase = max(proxFrase, T + 30);
    let px, py, n = 0; do { px = entre(W * .3, W * .7); py = entre(H * .36, H * .6); } while (hypot(px - prox.x, py - prox.y) < 190 * k && ++n < 12);
    const lado = random() < .5 ? -1 : 1, golpes = []; let s = .45;
    for (let r = 0, R = random() < .4 ? 3 : 2; r < R; r++) { for (let i = 0, N = 2 + (random() * 3 | 0); i < N; i++) { golpes.push(s); s += entre(.15, .2); } s += entre(.5, .9); }
    tramos.push(ir({ x: x - 50 * k, y: y - 100 * k }, .25), ir({ x: px, y: py }, s, { mira: FRENTE + lado * .5, cerca: 1.4, pica: golpes }), ir({ x: px + 40 * lado * k, y: py - 50 * k }, .3, { mira: FRENTE }));
    volver();
  }
  function toc() { // onda en el punto donde toca la punta del pico
    const c = marco(p.guinada, p.giro, p.alabeo)([20, -1, 0]), q = marco(p.guinada + p.cuello, p.cabeza, p.alabeo * .25 + p.ladeo)([54, -2, 0]).map((v, i) => v + c[i]), f = foco(q[2]) * k * p.cerca;
    for (const [tam, espera] of [[44, 0], [80, 70]]) {
      const o = document.createElement('span'); o.className = 'colibri-toc'; o.style.cssText = `left:${x + q[0] * f}px;top:${y + q[1] * f}px;width:${tam * k}px;height:${tam * k}px`; caja.append(o);
      o.animate([{ transform: 'translate(-50%,-50%) scale(.1)', opacity: .95 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 0 }], { duration: 480, delay: espera, easing: 'ease-out', fill: 'both' }).onfinish = () => o.remove();
    }
  }
  function volverDeFuera() {
    estado = 'vuela'; tramo = null; x = random() < .5 ? -170 : W + 170; y = entre(80, H * .4); vx = vy = 0; p.vuelo = p.altura = 1; tramos = [ir({ x: entre(W * .35, W * .75), y: entre(H * .2, H * .5) }, .6, { mira: FRENTE })]; volver();
  }
  function despegar(plan) {
    if (estado !== 'posado') return;
    if (plan === undefined) plan = apoyo ? 'casa' : T > 45 && random() < .17 ? 'fuera' : random() < .5 ? 'tarjeta' : 'paseo';
    if (plan === 'fuera') return marcharse();
    if (plan === 'pica') return picar();
    if (plan === 'tarjeta') { const t = [...document.querySelectorAll(TARJETAS)].filter(sirve); if (t.length) return visitar(t[random() * t.length | 0]); }
    alzar(); const deTarjeta = apoyo; apoyo = null;
    const izq = W < 700 ? .14 : .42, alto = () => entre(H * .2, H * .62), lejos = () => entre(W * izq, W - 100 * k);
    let px = x - entre(30, 90) * k;
    tramos.push(ir({ x: px, y: y - entre(80, 130) * k }, entre(.25, .5)));
    if (deTarjeta && random() < .5) return volver();
    if (random() < .45) tramos.push(ir({ x: px + entre(-14, 14), y: max(H * .14, y - entre(200, 330) * k) }, entre(.3, .7), { mira: random() < .5 ? FRENTE : undefined })); // subida en vertical
    for (let i = 0, n = 1 + (random() * 3 | 0); i < n; i++) tramos.push(ir({ x: px = lejos(), y: alto() }, entre(.3, 1.1), { mira: random() < .35 ? FRENTE : undefined }));
    if (random() < .4) tramos.push(ir({ x: lejos(), y: entre(H * .35, H * .6) }, entre(.9, 1.5), { mira: FRENTE, cerca: 1.28 })); // se acerca a mirarte
    if (random() < .8) {
      const i = random() * 2 | 0;
      tramos.push(ir(enFlor(i), entre(1.1, 1.9), { liba: i }), atras(i));
      if (random() < .5) tramos.push(ir(enFlor(1 - i), entre(.9, 1.6), { liba: 1 - i }), atras(1 - i));
    }
    volver();
  }
  const atras = i => ir(() => { const q = enFlor(i)(); return { x: q.x - 62 * k, y: q.y - 12 }; }, .22, { mira: .02, recula: true }); // sale de la flor marcha atrás
  // ---------- Conversación ----------
  let mirada = null, hueco = null; // tarjeta que no hay que tapar y sitio elegido para el cartel
  function decir(html, dura) { if (globo.hidden) { hueco = null; mirada = encima || apoyo?.el; } globo.innerHTML = html; globo.hidden = false; cierra = T + dura; situar(); }
  function callar() { globo.hidden = true; charla = null; espontaneo = false; }
  const CERRAR = '<button type="button" class="colibri-cerrar" aria-label="Cerrar">×</button>', limpio = t => t.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  function hablar(que = hablo++ % 3 === 1 ? 'pregunta' : 'frase') { // una de cada tres veces, pregunta
    proxFrase = T + 240; proxPica = max(proxPica, T + 40); charla = null;
    gesto = { tipo: 'pia', t: 0, d: .8 }; guinada = FRENTE + (guinada < FRENTE ? -.35 : .35);
    if (que === 'pregunta') { const [t, ...r] = preguntada = pregunta(); decir(`<p>${t}</p><p class="colibri-acciones">${r.map((v, i) => `<button type="button" data-resp="${i}">${v[0]}</button>`).join('')}</p>${CERRAR}`, SOLO); }
    else decir(`<p>${frase()}</p>${CERRAR}`, SOLO);
    espontaneo = true;
  }
  const ocupado = () => !!document.activeElement?.matches('input, textarea, select'); // no interrumpe a quien está escribiendo
  function contar() {
    espontaneo = false;
    if (!quieto) { gesto = { tipo: 'pia', t: 0, d: .8 }; guinada = FRENTE + (guinada < FRENTE ? -.35 : .35); }
    if (apoyo) return contarDe(apoyo.el);
    charla = null; const [t, href, enlace] = DATOS[dato = (dato + 1) % DATOS.length];
    decir(`<p>${t}</p><p class="colibri-acciones"><a href="${href}">${enlace}</a><button type="button" data-otro>Otro dato</button></p>${CERRAR}`, 16);
  }
  async function contarDe(el) { // información del animal o grupo en el que está posado
    if (charla?.el === el) { if (charla.info) { charla.i++; mostrar(); } return; }
    const yo = charla = { el, i: 0, info: null }, nombre = nombreDe(el);
    decir(`<p>${nombre ? `Te cuento algo de <b>${limpio(nombre)}</b>…` : 'Déjame que mire…'}</p>${CERRAR}`, 30);
    const info = await infoDe(el).catch(() => null); if (charla !== yo) return; // ha volado o se ha cerrado
    if (!info) { decir(`<p>De ${nombre ? `<b>${limpio(nombre)}</b>` : 'este animal'} todavía no sé nada más. Prueba con otra tarjeta.</p>${CERRAR}`, 7); return; }
    yo.info = info; mostrar();
  }
  function mostrar() {
    const { info, i } = charla, d = info.datos[i % info.datos.length], [href, enlace] = d.enlace || [info.href, info.enlace];
    decir(`<p class="colibri-titulo"><b>${limpio(info.titulo)}</b>${info.sci ? ` <i>${limpio(info.sci)}</i>` : ''}</p><p>${d.t}</p>${d.fuente ? `<p class="colibri-fuente">Fuente: <a href="${limpio(d.fuente[1])}" target="_blank" rel="noopener">${d.fuente[0]}</a> (CC BY-SA)</p>` : ''}<p class="colibri-acciones">${href ? `<a href="${limpio(href)}">${enlace}</a>` : ''}${info.datos.length > 1 ? '<button type="button" data-otro>Otro dato</button>' : ''}</p>${CERRAR}`, 24);
  }
  function situar() { // junto al pájaro, pero sin tapar la tarjeta que se está mirando
    if (encima && T - desde > .7 && !globo.matches(':hover, :focus-within')) mirada = encima; // al ir con el ratón hacia el cartel no se mueve
    const caja = el => el?.isConnected ? el.getBoundingClientRect() : null;
    hueco = colocar(globo.offsetWidth, globo.offsetHeight, x, y, k, W, H, caja(mirada), caja(apoyo?.el), hueco?.i);
    globo.style.transform = `translate3d(${hueco.x.toFixed(1)}px,${hueco.y.toFixed(1)}px,0)`;
  }
  globo.addEventListener('click', e => {
    const r = e.target.closest('[data-resp]'); if (r) { gesto = { tipo: 'pia', t: 0, d: .8 }; decir(`<p>${preguntada[1 + +r.dataset.resp][1]}</p>${CERRAR}`, 11); return; }
    if (e.target.closest('[data-si]')) { contar(); return; }
    if (e.target.closest('[data-no]') || (globo.querySelector('[data-no]') && e.target.closest('.colibri-cerrar'))) { proxOferta = T + 90; sale = min(sale, 1.5); callar(); return; } // no insiste
    if (espontaneo && e.target.closest('.colibri-cerrar')) proxFrase = T + 900; // si le cierran el globo, calla un buen rato
    if (e.target.closest('[data-otro]')) contar(); else if (e.target.closest('a, .colibri-cerrar')) { callar(); if (!e.target.closest('a')) toque.focus({ preventScroll: true }); } });
  toque.addEventListener('click', e => { if (juego) { juego.toca?.(); return; } if (e.detail && !manso && !apoyo) { prox = { x: e.clientX, y: e.clientY }; huir(); } else globo.hidden || (!charla && !globo.querySelector('a')) ? contar() : callar(); });
  addEventListener('hashchange', () => { callar(); if (!quieto) setTimeout(() => { // a veces acompaña al abrir una ficha
    if (visible && estado === 'posado' && /^#\/(especie|nombre|taxon)/.test(location.hash) && random() < .65) { const f = document.querySelector('#main .gallery .main') || document.querySelector('#main .card:not(.sk-card)'); if (f && sirve(f)) visitar(f); } }, 2200); });
  const punto = m => typeof m === 'function' ? m() : m;

  function vivir(dt) {
    // rama: muelle con brisa
    vVaiven += (-60 * (vaiven - .012 * sin(T * .9)) - 3.4 * vVaiven) * dt; vaiven += vVaiven * dt;
    // parpadeo
    if ((proxParpadeo -= dt) < 0) { parpadeo = .16; proxParpadeo = random() < .2 ? .25 : entre(1.4, 4.5); }
    parpadeo = max(0, parpadeo - dt); p.parpado = sin(parpadeo / .16 * PI);
    p.respira = sin(T * 7.5); p.brillo = sin(T * .8);
    const sigue = (campo, meta, vel) => { p[campo] += (meta - p[campo]) * (1 - exp(-vel * dt)); };
    const gira = w => { vGiro += (w * w * (guinada - p.guinada) - 1.5 * w * vGiro) * dt; p.guinada += vGiro * dt; }; // gira con un pequeño rebote
    const dRaton = hypot(prox.x - x, prox.y - y), hablando = !globo.hidden || juego?.habla > T;
    if (!globo.hidden && T > cierra && !globo.matches(':hover, :focus-within')) callar();
    if (estado === 'fuera') { if ((regreso -= dt) < 0) volverDeFuera(); return; }
    if (juego) { sale = 9; proxOferta = T + 9; }
    if (!juego && !manso && !atento && !(apoyo && estado === 'posado') && dRaton < 66 * k && T - movido < .35 && T - huyo > .55 && !caja.classList.contains('se-va')) huir(); // al principio no se deja tocar

    if (estado === 'posado') {
      // cabeza: movimientos rápidos y secos, como los pájaros de verdad
      if ((mira.t -= dt) < 0) { mira = { a: entre(-.4, .3), c: entre(-1.05, 1.05), l: random() < .3 ? entre(-.4, .4) : 0, t: entre(.25, 1.7) }; if (apoyo && random() < .55) mira = { a: entre(.35, .8), c: entre(-.5, .5), l: 0, t: entre(.5, 1.4) }; if (random() < .12 && !hablando) guinada = [.75, 1.25, 1.9, 2.3, 2.6][random() * 5 | 0]; }
      let a = mira.a, c = mira.c, l = mira.l, vel = 22;
      const ve = mariposa.activa && hypot(mariposa.x - x, mariposa.y - y) < 900 ? mariposa : prox; // si hay una mariposa, no le quita ojo
      if ((ve === mariposa || encima || dRaton < 330) && !gesto) { // curiosidad: sigue al ratón con la mirada
        const dx = ve.x - x, dy = ve.y - (y - 22 * k), z = 120;
        c = lim(atan2(z, dx) - p.guinada, -1.5, 1.5); a = lim(atan2(dy, hypot(dx, z)), -.9, .8); l = 0;
        if (!hablando && abs(atan2(z, dx) - guinada) > 1.3) guinada = lim(atan2(z, dx), .75, 2.5);
      }
      if (hablando && !gesto) { a = -.05 + sin(T * 2.1) * .08; c = FRENTE - p.guinada + sin(T * 1.3) * .2; l = sin(T * 1.1) * .22; }
      if (!gesto && (proxGesto -= dt) < 0) {
        const tipo = (hablando ? ['pia', 'cola', 'ahueca'] : ['ahueca', 'acicala', 'estira', 'pia', 'cola', 'aletea'])[random() * (hablando ? 3 : 6) | 0];
        gesto = { tipo, t: 0, d: { ahueca: 1, acicala: 2.1, estira: 1.5, pia: .8, cola: .7, aletea: .55 }[tipo] };
      }
      let hueco = 0, estira = 0, pico = 0, cola = 0, abanico = .045, vuelo = 0, giro = POSADO, lengua = 0;
      if (gesto) {
        const u = (gesto.t += dt) / gesto.d, onda = sin(lim(u, 0, 1) * PI);
        if (gesto.tipo === 'ahueca') { hueco = onda; giro += sin(T * 70) * .05 * onda; c += sin(T * 62) * .3 * onda; abanico = .045 + .08 * onda; }
        if (gesto.tipo === 'acicala') { a = 1.05 + sin(T * 24) * .1; c = p.guinada > FRENTE ? -.75 : .75; l = .3; hueco = .45 * onda; pico = .3 + .3 * sin(T * 24); vel = 11; }
        if (gesto.tipo === 'estira') { estira = onda; abanico = .045 + .13 * onda; cola = .15 * onda; giro += .16 * onda; }
        if (gesto.tipo === 'pia') { pico = max(0, sin(u * TAU * 3)) * 1.3; a -= .16; hueco = .3 * onda; }
        if (gesto.tipo === 'triste') { a = .75; l = .35 * sin(u * PI); hueco = .55 * onda; vel = 9; }
        if (gesto.tipo === 'cola') { cola = sin(u * TAU * 2) * .22; abanico = .045 + .1 * onda; }
        if (gesto.tipo === 'aletea') { vuelo = onda * .9; giro += .1 * onda; }
        if (u >= 1) { gesto = null; proxGesto = entre(1, 3.4); }
      } else if (sin(T * .7) > .97) lengua = max(0, sin(T * 20));
      sigue('cabeza', a, vel); sigue('cuello', c, vel); sigue('ladeo', l, 16); sigue('hueco', hueco, 14); sigue('estira', estira, 12); sigue('pico', pico, 30); sigue('lengua', lengua, 25);
      sigue('cola', cola, 18); sigue('abanico', abanico, 12); sigue('vuelo', vuelo, 24); sigue('giro', giro, 14); sigue('alabeo', 0, 14); sigue('empuje', 0, 10); sigue('cerca', 1, 8); sigue('altura', 0, 8); gira(15);
      ({ x, y } = percha());
      if (apoyo && !juego && !sirve(apoyo.el)) sale = min(sale, 0); // la tarjeta se ha ido de la pantalla
      if (apoyo && !juego && dRaton < 150 * k && T - movido < 1.5) { // en una tarjeta se deja tocar: espera y, la primera vez, lo dice
        sale = max(sale, 3); if (!invitado && !hablando && dRaton < 110 * k) { invitado = true; decir('<p>Púlsame y te cuento algo de esta tarjeta.</p>', SOLO); }
      }
      if (!hablando) sale -= dt; else if (apoyo && !juego && !sirve(apoyo.el)) callar();
      if (sustos >= 3 && !manso) { manso = true; if (!avisado) { avisado = true; decir('<p>Vale, me fío de ti. Púlsame y te cuento algo.</p>', SOLO); } }
      if (hablando) proxOferta = max(proxOferta, T + 8);
      else if (encima && T - desde > .9 && T > proxOferta && !ofrecidas.has(encima) && !ocupado() && sirve(encima)) { // atento a la tarjeta que miras
        if (apoyo?.el === encima) ofrecer(); else { const el = encima; visitar(el, true); atento = true; return; }
      }
      if (!apoyo && !hablando && !gesto && sale > 0 && !ocupado()) {
        if (T > proxFrase) hablar(); else if (T > proxPica) { despegar('pica'); return; }
      }
      if (sale < 0) despegar(manso && random() < .1 ? 'tarjeta' : undefined);
    } else {
      if (!tramo) {
        tramo = tramos.shift();
        const m = punto(tramo.meta), d = hypot(m.x - x, m.y - y);
        Object.assign(tramo, { t: 0, x0: x, y0: y, dur: tramo.posa ? .6 : tramo.rapido ? .3 : tramo.recula ? .34 : lim(.2 + d / 950, .28, .95), cx: tramo.recula ? 0 : entre(-.14, .14) * d, cy: -entre(.02, .2) * d * (tramo.posa || tramo.recula ? 0 : 1) });
      }
      tramo.t += dt;
      const liba = tramo.liba !== undefined && tramo.t >= tramo.dur;
      const u = lim(tramo.t / tramo.dur, 0, 1), w = tramo.posa ? u : u ** .82, e = w * w * w * (w * (6 * w - 15) + 10), arco = sin(e * PI), m = punto(tramo.meta), enSitio = 1 - (tramo.posa ? e : 0); // arranca de golpe
      const bx = (sin(T * 5.1) * 3 + sin(T * 8.7) * 1.6) * enSitio * (liba ? .2 : 1), by = (sin(T * 6.3) * 4 + sin(T * 11) * 1.4) * enSitio * (liba ? .25 : 1);
      const nx = mezcla(tramo.x0, m.x, e) + tramo.cx * arco + bx, ny = mezcla(tramo.y0, m.y, e) + tramo.cy * arco + by, ax = vx;
      const f = 1 - exp(-20 * dt); vx = mezcla(vx, (nx - x) / max(dt, .004), f); vy = mezcla(vy, (ny - y) / max(dt, .004), f); x = nx; y = ny;
      if (tramo.liba !== undefined) { if (u > .4) guinada = .02; }
      else if (tramo.mira !== undefined && (u > .55 || tramo.recula)) guinada = tramo.mira;
      else if (abs(vx) > 150 && !tramo.recula) guinada = vx > 0 ? DER : IZQ;
      const rumbo = cos(p.guinada), avance = lim(vx * rumbo / 620, -1, 1), acel = lim((vx - ax) / max(dt, .004) / 9000, -1, 1);
      let giro = (-42 + 40 * max(0, avance) + 14 * min(0, avance)) * G + lim(vy / 1700, -.3, .3) - acel * -rumbo * -.35; // al frenar levanta el pecho
      if (liba) giro = LIBANDO; if (tramo.posa) giro = mezcla(giro, POSADO, e);
      if ((mira.t -= dt) < 0) mira = { a: entre(-.18, .2), c: entre(-.4, .4), l: 0, t: entre(.25, .8) };
      const enFrente = (tramo.mira === FRENTE || tramo.pica) && u >= 1, pf = liba ? RAMA.flores[tramo.liba].pico : 0;
      sigue('giro', giro, 13); sigue('cabeza', tramo.liba !== undefined && u > .5 ? RAMA.flores[tramo.liba].pico + sin(T * 9) * .03 * (pf ? 1 : 0) : enFrente ? .08 : mira.a, 16);
      sigue('cuello', tramo.liba !== undefined || tramo.recula ? 0 : enFrente ? sin(T * 2.3) * .35 : mira.c, 16); sigue('ladeo', enFrente ? sin(T * 1.7) * .3 : 0, 10); gira(tramo.posa ? 16 : 21);
      sigue('alabeo', lim(vGiro * .045, -.55, .55) + (u >= 1 && !liba ? sin(T * 3.1) * .08 : 0), 12); sigue('empuje', max(0, avance), 10);
      sigue('vuelo', tramo.posa && u > .82 ? 0 : 1, 26); sigue('lengua', liba ? .6 + .4 * sin(T * 26) : 0, 20); sigue('cerca', tramo.cerca || 1, 6); sigue('altura', tramo.posa ? 1 - e : tramo.liba !== undefined ? .45 : 1, 6);
      sigue('hueco', 0, 12); sigue('estira', 0, 20); sigue('pico', 0, 20);
      const freno = tramo.posa ? sin(u * PI) : max(0, -acel * rumbo, -avance);
      sigue('abanico', .06 + .15 * freno + (u >= 1 ? .04 + .03 * sin(T * 3) : 0), 16); sigue('cola', .1 * sin(T * 4) + lim(-vy / 1600, -.3, .3) + (u >= 1 ? .22 : 0), 10);
      if (tramo.pica && u >= 1) { // golpecitos secos: adelanta la cabeza y rebota
        const s = tramo.t - tramo.dur, cerca = tramo.pica.reduce((m, t) => min(m, abs(s - t)), 9), golpe = max(0, 1 - cerca / .075);
        if (cerca < .32) { p.cuello = mezcla(p.cuello, 0, .5); p.ladeo = mezcla(p.ladeo, 0, .5); }
        p.cabeza = mezcla(p.cabeza, .04 + .2 * golpe, .7); p.cerca = 1.4 + .15 * golpe; p.giro += .12 * golpe * dt * 20;
        while (tramo.dado === undefined || tramo.pica[tramo.dado] <= s) { if (tramo.dado === undefined) { tramo.dado = 0; continue; } tramo.dado++; toc(); }
      }
      if (liba) vVaiven += sin(T * 9) * .25 * dt;
      if (tramo.t > tramo.dur + tramo.espera) {
        if (tramo.posa) { estado = 'posado'; if (!apoyo) vVaiven -= .55; sale = apoyo ? entre(9, 15) : entre(9, 20); toque.setAttribute('aria-label', juego ? 'Colibrí: pídele ayuda' : apoyo ? `Colibrí: cuéntame algo de ${nombreDe(apoyo.el)}` : 'Colibrí: cuéntame una curiosidad'); proxGesto = .5; vx = vy = 0; mira.t = 0; if (atento) { atento = false; if (apoyo?.el === encima) ofrecer(); } }
        if (tramo.fin) { parar(); return; }
        if (tramo.fuera) { estado = 'fuera'; regreso = entre(15, 35); x = -500; tramo = null; return; }
        tramo = null;
      }
    }
    p.fase += dt * TAU * 19;
  }

  function pintar() {
    lienzo.style.transform = `translate3d(${(x - LADO / 2).toFixed(1)}px,${(y - LADO / 2).toFixed(1)}px,0)`;
    rama.nodo.style.transform = `rotate(${vaiven.toFixed(4)}rad)`; rama.mecer(T, lim(vVaiven * .22, -.3, .3));
    toque.style.transform = `translate3d(${(x - 38 * k).toFixed(1)}px,${(y - 48 * k).toFixed(1)}px,0) scale(${k})`; toque.style.pointerEvents = estado === 'posado' ? 'auto' : 'none'; if (!globo.hidden) situar();
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, lienzo.width, lienzo.height);
    const e = dpr * k * p.cerca; g.setTransform(e, 0, 0, e, lienzo.width / 2, lienzo.height / 2); g.imageSmoothingQuality = 'high';
    dibujar(g, L, p);
    // sombra sobre la página: más lejana y tenue cuanto más se separa
    sombra.style.transform = `translate3d(${(x - LADO / 2 + 8 + 26 * p.altura * p.cerca).toFixed(1)}px,${(y - LADO / 2 + 10 + 40 * p.altura * p.cerca).toFixed(1)}px,0)`;
    sombra.style.opacity = (.34 - .1 * p.altura).toFixed(3);
    gs.globalCompositeOperation = 'copy'; gs.drawImage(lienzo, 0, 0, sombra.width, sombra.height); gs.globalCompositeOperation = 'source-in'; gs.fillStyle = '#04161a'; gs.fillRect(0, 0, sombra.width, sombra.height);
  }

  const cuadro = ahora => { bucle = requestAnimationFrame(cuadro); const dt = min(.05, max(0, ahora - antes) / 1000); antes = ahora; T += dt; vivir(dt); if (visible) pintar(); };
  const parar = () => { cancelAnimationFrame(bucle); bucle = 0; visible = false; caja.hidden = toque.hidden = true; callar(); };
  async function preparar() { // se dibuja la primera vez que hace falta
    L = crearAve(document.documentElement.clientWidth >= 700); rama = await crearRama(diseno); lienzo = document.createElement('canvas'); sombra = document.createElement('canvas');
    lienzo.className = 'colibri-ave'; sombra.className = 'colibri-sombra'; caja.append(rama.nodo, sombra, lienzo); g = lienzo.getContext('2d'); gs = sombra.getContext('2d');
    medir(); addEventListener('resize', () => { medir(); if (visible && (quieto || estado === 'posado')) { ({ x, y } = percha()); pintar(); } });
    const raton = e => { if (hypot(e.clientX - prox.x, e.clientY - prox.y) > 1.5) movido = T; prox = { x: e.clientX, y: e.clientY };
      const el = e.pointerType === 'mouse' ? e.target.closest?.(TARJETAS) || null : null; if (el !== encima && !e.target.closest?.('.colibri-globo, .colibri-toque')) { encima = el; desde = T; } };
    addEventListener('pointermove', raton, { passive: true });
  }
  async function arrancar(entrando) {
    visible = true; caja.hidden = true; await (listo ||= preparar()); if (!visible) return;
    caja.hidden = toque.hidden = false; void caja.offsetWidth; caja.classList.remove('se-va');
    p.guinada = guinada = 2.3; vGiro = 0; vx = vy = 0; gesto = null; tramo = null; tramos = []; apoyo = null; estado = 'posado'; ({ x, y } = percha());
    if (quieto) { p.cabeza = -.05; p.cuello = -.3; pintar(); return; }
    if (entrando) { estado = 'vuela'; x = W * .6; y = -120; p.vuelo = p.altura = 1; volver(); }
    if (!bucle) { antes = performance.now(); bucle = requestAnimationFrame(cuadro); }
    if (juego) entrarJuego(juego.el, juego.toca); // ha llegado con el juego ya abierto
  }
  function irse() {
    callar(); toque.hidden = true; if (quieto || !bucle || estado === 'fuera') { parar(); return; }
    apoyo = null;
    caja.classList.add('se-va'); estado = 'vuela'; gesto = null; tramo = null; vVaiven += .5;
    tramos = [ir({ x: x - 40, y: y - 90 }, .1), ir({ x: x - W * .25, y: -170 }, 0, { fin: true })];
  }
  const rotular = () => { const t = visible ? 'Ocultar el colibrí' : 'Mostrar el colibrí'; boton.setAttribute('aria-label', t); boton.title = t; boton.classList.toggle('oculto', !visible); };
  boton.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path class="aspa" d="M6 6l12 12M18 6L6 18"/><path class="ave" d="M2 8l8 1.6C10.600 7.500 12.800 6.700 14.500 7.800L20 3.500C20.800 8 18.800 11.500 16 13c-1.500 3.500-4 5.500-7.500 8 .3-3.500.8-6 1.700-8.600"/></svg>';
  boton.addEventListener('click', () => { const oculta = visible && !caja.classList.contains('se-va'); recordar(oculta ? 'no' : 'si'); if (oculta) { irse(); visible = false; rotular(); visible = !!bucle; } else { arrancar(true); rotular(); } });
  if (colibri.espera) { juego = { ...colibri.espera, habla: 0 }; colibri.espera = null; }
  if (recordado() !== 'no') arrancar(false);
  else caja.hidden = toque.hidden = true;
  rotular();
  caja.__colibri = { visitar, async cambiarRama(d) { const n = await crearRama(d); rama.nodo.replaceWith(n.nodo); rama = n; medir(); }, despegar, contar, hablar, huir, p, get sustos() { return sustos; }, get manso() { return manso; }, get apoyo() { return apoyo?.el.className; }, get pos() { return { x, y }; }, get estado() { return estado + (tramo?.liba !== undefined ? ' liba' : tramo?.posa ? ' posa' : tramo?.recula ? ' recula' : tramo?.rapido ? ' huye' : tramo?.mira === FRENTE ? ' frente' : ''); } };
}
