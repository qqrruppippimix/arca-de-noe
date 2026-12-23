// Rama florida del colibrí: superficies 3D pintadas punto a punto (corteza, nervios, pétalos), sin imágenes.
// Cada hoja y cada flor es una pieza suelta con su punto de giro, para que la brisa la mueva.
const { PI, sin, cos, abs, min, max, hypot, floor, sqrt, exp } = Math;
const TAU = PI * 2, S = 4; // píxeles por unidad
const lim = (x, a = 0, b = 1) => min(b, max(a, x)), mz = (a, b, t) => a + (b - a) * t, mx = (a, b, t) => { t = lim(t); return [mz(a[0], b[0], t), mz(a[1], b[1], t), mz(a[2], b[2], t)]; };
const suave = (a, b, x) => { x = lim((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const uni = v => { const l = hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const azar = (x, y) => { const s = sin(x * 127.1 + y * 311.7) * 43758.5453; return s - floor(s); };
const ruido = (x, y) => { const i = floor(x), j = floor(y), u = suave(0, 1, x - i), v = suave(0, 1, y - j); return mz(mz(azar(i, j), azar(i + 1, j), u), mz(azar(i, j + 1), azar(i + 1, j + 1), u), v); };
const fbm = (x, y) => ruido(x, y) * .55 + ruido(x * 2.1 + 7, y * 2.1) * .3 + ruido(x * 4.3, y * 4.3 + 3) * .15;
const LUZ = uni([-.45, -.78, .58]), MEDIO = uni([-.45, -.78, 1.58]);

// Pinta superficies f(u,v) -> [x,y,z] en un lienzo. tono(u,v) -> { c: color, h: relieve, brillo, luz: translucidez }
function pintar(piezas, caja) {
  const [x0, y0, w, h] = caja, W = w * S, H = h * S, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data, Z = new Float32Array(W * H).fill(-1e9);
  for (const { f, nu, nv, tono, relieve = 0 } of piezas) {
    const P = [], N = [], fila = nv + 1;
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const p = f(i / nu, j / nv); P.push([(p[0] - x0) * S, (p[1] - y0) * S, p[2] * S]); }
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const a = P[max(0, i - 1) * fila + j], b = P[min(nu, i + 1) * fila + j], p = P[i * fila + max(0, j - 1)], q = P[i * fila + min(nv, j + 1)];
      N.push([cruz([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [q[0] - p[0], q[1] - p[1], q[2] - p[2]]), uni([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), uni([q[0] - p[0], q[1] - p[1], q[2] - p[2]])].map((v, k) => k ? v : uni(v))); }
    const tri = (a, b, e, ua, va, ub, vb, ue, ve) => {
      const A = P[a], B = P[b], E = P[e], D = (B[0] - A[0]) * (E[1] - A[1]) - (E[0] - A[0]) * (B[1] - A[1]); if (abs(D) < 1e-6) return;
      const xa = max(0, floor(min(A[0], B[0], E[0]))), xb = min(W - 1, Math.ceil(max(A[0], B[0], E[0]))), ya = max(0, floor(min(A[1], B[1], E[1]))), yb = min(H - 1, Math.ceil(max(A[1], B[1], E[1])));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const r = ((x + .5 - A[0]) * (E[1] - A[1]) - (E[0] - A[0]) * (y + .5 - A[1])) / D, s = ((B[0] - A[0]) * (y + .5 - A[1]) - (x + .5 - A[0]) * (B[1] - A[1])) / D, t = 1 - r - s;
        if (r < -1e-3 || s < -1e-3 || t < -1e-3) continue;
        const z = A[2] * t + B[2] * r + E[2] * s, k = y * W + x; if (z <= Z[k]) continue; Z[k] = z;
        const u = ua * t + ub * r + ue * s, v = va * t + vb * r + ve * s, m = i => [0, 1, 2].map(j => N[a][i][j] * t + N[b][i][j] * r + N[e][i][j] * s);
        const o = tono(u, v); let n = uni(m(0)), dentro = n[2] < 0; if (dentro) n = n.map(q => -q);
        if (relieve) { const e1 = .004, tu = N[a][1], tv = N[a][2], du = (tono(u + e1, v).h - o.h) / e1, dv = (tono(u, v + e1).h - o.h) / e1; n = uni([0, 1, 2].map(i => n[i] - relieve * (du * tu[i] * (o.ru || .02) + dv * tv[i] * (o.rv || .02)))); }
        const dif = n[0] * LUZ[0] + n[1] * LUZ[1] + n[2] * LUZ[2], esp = max(0, n[0] * MEDIO[0] + n[1] * MEDIO[1] + n[2] * MEDIO[2]) ** (o.dureza || 28) * (o.brillo || 0);
        const cielo = .5 - .5 * n[1], L = .3 + .16 * cielo + .72 * max(0, dif * .85 + .15) + (o.luz || 0) * max(0, -dif) * .9, borde = (1 - n[2]) ** 3 * .16;
        let q = o.c; if (dentro && o.rev) q = o.rev;
        d[k * 4] = q[0] * L * 1.03 + 255 * esp + 40 * borde; d[k * 4 + 1] = q[1] * L + 255 * esp + 60 * borde; d[k * 4 + 2] = q[2] * (L * .93 + .05 * cielo) + 245 * esp + 60 * borde; d[k * 4 + 3] = 255;
      }
    };
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * fila + j, u = i / nu, U = (i + 1) / nu, v = j / nv, V = (j + 1) / nv; tri(a, a + fila, a + 1, u, v, U, v, u, V); tri(a + fila, a + fila + 1, a + 1, U, v, U, V, u, V); }
  }
  g.putImageData(im, 0, 0);
  return c;
}

// ---------- Formas ----------
const linea = pts => t => { // curva suave por los puntos [x, y, z, radio]
  const n = pts.length - 1, i = min(n - 1, floor(lim(t) * n)), u = lim(t) * n - i, a = pts[max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[min(n, i + 2)];
  return b.map((_, k) => .5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3));
};
const tubo = (pts, tono, { nu = 60, nv = 16, relieve = 0, bulto = () => 0 } = {}) => { const l = linea(pts); return { nu, nv, tono, relieve, f(u, v) {
  const p = l(u), a = l(max(0, u - .01)), b = l(min(1, u + .01)), t = uni([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), n = uni(cruz(t, [0, 0, 1])), w = cruz(n, t), r = max(.05, p[3] + bulto(u, v)), k = v * TAU;
  return [0, 1, 2].map(i => p[i] + (n[i] * cos(k) + w[i] * sin(k)) * r); } }; };

const corteza = largo => (u, v) => {
  const x = u * largo, k = v * TAU, a = cos(k) * 2.4, b = sin(k) * 2.4;
  const fibra = fbm(x * .16 + 9, a * 1.9 + b * 1.3 + fbm(x * .3, a) * 1.6), grano = fbm(x * .9 + a, b * 3 + 5), grieta = suave(.44, .3, fibra);
  const poro = suave(.8, .9, ruido(x * .55 + 31, a * 1.2 + 8)) * suave(.3, .6, ruido(x * 2, b * 3)), liquen = suave(.6, .74, fbm(x * .11 + 40, a * .8 + b * .6 + 11));
  let c = mx([104, 82, 62], [168, 142, 112], fibra * 1.25 - .15); c = mx(c, [52, 38, 30], grieta * .8 + (.5 - grano) * .5); c = mx(c, [206, 186, 154], poro * .7); c = mx(c, mx([142, 158, 120], [186, 196, 160], grano), liquen * .62);
  return { c, h: fibra * .9 + grano * .5 - grieta * .5 + poro * .3 + liquen * .25 * grano, brillo: .05, dureza: 9, ru: 1.1 / largo, rv: .16 };
};
const verdoso = (u, v) => ({ c: mx([128, 142, 70], [104, 92, 60], .5 + .5 * sin(u * 9 + v * 6) * ruido(u * 9, v * 5)), h: 0, brillo: .12, dureza: 18 });

// hoja: nace en (x, y) hacia el ángulo a; dobla = caída de la punta, giro = cuánto se ladea hacia la luz
function hoja({ x, y, a, l, ancho = .27, dobla = .2, giro = .3, tinte = 0, semilla = 1, tallo = 7 }) {
  const ca = cos(a), sa = sin(a), px = x + ca * tallo, py = y + sa * tallo, cg = cos(giro), sg = sin(giro);
  const medio = u => l * ancho * 1.62 * (max(0, u) ** .62) * (max(0, 1 - u) ** .86) * (1 + .1 * sin(u * 5));
  const f = (u, v) => {
    const s = v * 2 - 1, w = medio(u) + (u > .06 && u < .94 ? abs(sin(u * 46)) * .12 * abs(s) : 0), q = s * w;
    const alto = abs(s) ** 1.4 * w * .42 + sin(u * 11 + semilla * 2 + (s > 0 ? 1.4 : 0)) * abs(s) ** 2 * w * .2, Y = q * cg - alto * sg, zz = q * sg + alto * cg, X = u * l - dobla * u * u * l * .12;
    return [px + ca * X - sa * Y, py + sa * X + ca * Y + dobla * u * u * l * .55, zz + sin(u * PI) * l * .12 - u * u * l * .1];
  };
  const tono = (u, v) => {
    const s = v * 2 - 1, m = abs(s), q = u * 9.5 - m * 2.3 * (1 - u * .35), i = q - floor(q), nervio = suave(.09, .0, min(i, 1 - i)) * suave(1.02, .75, m) * suave(0, .08, u), eje = suave(.075, .015, m * (1.1 - u * .4)), fina = fbm(u * 60 + semilla * 9, s * 26), mancha = fbm(u * 5 + semilla * 13, s * 3 + semilla);
    let c = mx([34, 84, 32], [82, 138, 48], mancha * 1.3 - .2 + (s < 0 ? .08 : 0)); c = mx(c, [150, 176, 62], tinte * (.35 + mancha * .6)); c = mx(c, [22, 60, 28], (.5 - fina) * .8);
    c = mx(c, [158, 186, 98], nervio * .5); c = mx(c, [190, 206, 128], eje * .85); c = mx(c, [128, 92, 44], suave(.93, 1, m) * .5 + suave(.95, 1, u) * .8 + suave(.77, .84, ruido(u * 9 + semilla * 31, s * 4)) * .55 * tinte);
    return { c, rev: mx(c, [138, 168, 110], .5), h: sin(i * PI) * .8 * (1 - eje) - nervio * .3 + eje * .5 + fina * .12, brillo: .3, dureza: 22, luz: .5, ru: .018, rv: .03 };
  };
  return { eje: [x, y], piezas: [{ f, nu: 64, nv: 22, tono, relieve: 1.15 }, tubo([[x, y, 0, .95], [mz(x, px, .5), mz(y, py, .5) - .6, .6, .7], [px + ca * 1.5, py + sa * 1.5, .3, .6]], verdoso, { nu: 10, nv: 8 })] };
}

// flor de trompeta: base en (x, y), eje en el ángulo a y algo vuelta hacia quien mira (cara)
function flor({ x, y, a, l, cara = .5, abre = 1, tallo, semilla = 1 }) {
  const e = [cos(a) * cos(cara), sin(a) * cos(cara), sin(cara)], n = uni(cruz(e, [0, 0, 1])), w = cruz(n, e);
  const en = (s, r, k) => [0, 1, 2].map(i => [x, y, 0][i] + e[i] * s + (n[i] * cos(k) + w[i] * sin(k)) * r);
  const f = (u, v) => {
    const k = v * TAU, lob = abs(cos(2.5 * k + semilla)) ** .55, t = lim((u - .62) / .38), r0 = l * (.055 + .125 * suave(.05, .62, u) - .012 * sin(u * 6));
    const sale = t * l * (.13 + .25 * lob) * abre, onda = sin(k * 10 + semilla) * t * t * l * .012;
    return en(l * (min(u, .62) * 1.36 + t * .1 * (1 + lob * .5) - t ** 2.2 * .2 * lob * abre) + onda, r0 + sale ** 1 * sin(t * 1.35) * 1.05 + onda, k);
  };
  const tono = (u, v) => {
    const k = v * TAU, t = lim((u - .62) / .38), lob = abs(cos(2.5 * k + semilla)), raya = fbm(k * 9 + semilla, u * 2.5), nerv = suave(.5, .95, abs(cos(k * 12.5))) * (1 - lob * .3), g = fbm(u * 30, k * 14);
    let c = mx([250, 168, 66], [238, 84, 34], suave(.02, .6, u) + (raya - .5) * .5); c = mx(c, [236, 48, 30], t * .75 + (raya - .5) * .4); c = mx(c, [255, 132, 84], suave(.9, 1, u) * .55); c = mx(c, [176, 22, 26], nerv * (.18 + t * .22)); c = c.map(q => q * (.93 + g * .14));
    let rev = mx([255, 204, 92], [240, 70, 34], suave(.6, .82, u)); rev = mx(rev, [170, 16, 28], nerv * suave(.95, .6, u) * .6); rev = mx(rev, [226, 40, 30], t * .5 + (raya - .5) * .4); const hondo = suave(.35, .74, u); rev = rev.map(q => q * (.32 + .68 * hondo));
    return { c, rev, h: raya * .8 + nerv * .25 + g * .1, brillo: .1, dureza: 12, luz: .75, ru: .03, rv: .02 };
  };
  const piezas = [{ f, nu: 54, nv: 100, tono, relieve: 1.1 }];
  // cáliz verde con dientes
  piezas.push({ nu: 14, nv: 40, relieve: 0, tono: (u, v) => ({ c: mx([92, 118, 44], [150, 84, 46], u * .6 + ruido(v * 30, u * 4) * .3), h: 0, brillo: .16, dureza: 20 }), f: (u, v) => { const k = v * TAU, dd = .5 + .5 * cos(5 * k); return en(l * (-.06 + u * (.2 + .13 * dd)), l * (.03 + .095 * sin(min(1, u * 1.25) * 1.5)) * 1.02, k); } });
  if (abre > .4) for (let i = 0; i < 5; i++) { // estambres y pistilo
    const k = i / 5 * TAU + semilla, r = l * (i ? .055 : .01), L = l * (i ? 1.0 + .05 * sin(i * 3) : 1.16), p = en(l * .45, r * .4, k), q = en(l * .8, r, k), z = en(L, r * 1.7, k);
    piezas.push(tubo([[...p, .3], [...q, .32], [...z, .24]], () => ({ c: i ? [255, 226, 160] : [214, 226, 130], h: 0, brillo: .1 }), { nu: 10, nv: 6 }));
    piezas.push({ nu: 8, nv: 10, tono: () => ({ c: i ? [232, 176, 40] : [160, 190, 70], h: 0, brillo: .1 }), f: (u, v) => { const t = u * PI, o = v * TAU; return [z[0] + sin(t) * cos(o) * (i ? .75 : .9) + cos(t) * -e[1] * 1.1, z[1] + sin(t) * sin(o) * (i ? .75 : .9) + cos(t) * e[0] * 1.1, z[2] + .4 + sin(t) * sin(o) * .4]; } });
  }
  if (tallo) piezas.push(tubo([...tallo, [x + e[0] * -.5, y + e[1] * -.5, 0]].map((p, i, t) => [p[0], p[1], p[2] || 0, mz(.85, 1.15, i / (t.length - 1))]), verdoso, { nu: 24, nv: 10 }));
  return { eje: tallo ? tallo[0] : [x, y], piezas, boca: [x + e[0] * l * .84, y + e[1] * l * .84] };
}

export const RAMA = { w: 260, h: 200, px: 140, py: 106.6, flores: [] }; // p = donde se posa; flores = boca y ángulo con que entra el pico
const F1 = { x: 80, y: 118, a: 2.12, l: 37, cara: .42, semilla: .6, tallo: [[104, 108.5], [93, 109]] }, F2 = { x: 70, y: 84, a: 3.42, l: 36, cara: .5, semilla: 2.1, tallo: [[92, 105], [82, 95]] };

const respiro = () => new Promise(r => setTimeout(r)); // entre pieza y pieza, para no frenar la página

export async function crearRama() {
  const vaina = (u, l0 = 6) => exp(-(((u % .23) - .115) ** 2) * 900) * .5;
  const madera = [
    tubo([[272, 158, 0, 7], [240, 138, 0, 6.2], [205, 121, 1, 5.3], [172, 113, 1, 4.5], [140, 111, 0, 4], [112, 109.5, 0, 3], [92, 105, 0, 2.2], [74, 93, 0, 1.2]], corteza(215), { nu: 240, nv: 34, relieve: 1.6, bulto: (u, v) => vaina(u) + (fbm(u * 26, v * 5) - .5) * 1.1 }),
    tubo([[202, 121, 1, 3.2], [193, 108, 4, 2.4], [188, 92, 5, 1.9], [178, 78, 5, 1.2]], corteza(48), { nu: 70, nv: 20, relieve: 1.4, bulto: u => vaina(u * .8) * .5 }),
    tubo([[166, 113, 0, 2.4], [160, 120, 4, 2], [157, 125, 6, 1.8]], corteza(16), { nu: 24, nv: 16, relieve: 1.4 }),
    tubo([[157, 124.6, 6, 1.7], [156.6, 125.6, 6.2, .1]], () => ({ c: [206, 178, 134], h: 0 }), { nu: 6, nv: 14 }),
  ];
  const detras = [hoja({ x: 224, y: 130, a: -1.15, l: 52, giro: -.5, dobla: .1, semilla: 3 }), hoja({ x: 180, y: 80, a: -2.25, l: 38, giro: .5, dobla: .05, semilla: 5, tinte: .3 }), hoja({ x: 94, y: 106, a: -1.35, l: 27, giro: -.5, semilla: 8, tinte: .65, tallo: 4 })];
  const delante = [hoja({ x: 186, y: 90, a: -.62, l: 41, giro: -.35, dobla: .35, semilla: 1, tinte: .15 }), hoja({ x: 216, y: 127, a: 2.0, l: 56, giro: .5, dobla: .12, semilla: 2 }), hoja({ x: 178, y: 79, a: -1.3, l: 25, giro: .3, semilla: 6, tinte: .85, tallo: 3 }), hoja({ x: 171, y: 115, a: 1.45, l: 37, giro: -.55, dobla: .1, semilla: 7, tinte: .25 }), hoja({ x: 246, y: 142, a: 2.35, l: 40, giro: .3, dobla: .2, semilla: 9, tinte: .1 })];
  const f1 = flor(F1), f2 = flor(F2), capullo = flor({ x: 62, y: 104, a: 2.75, l: 19, cara: .1, abre: .06, semilla: 1, tallo: [[82, 98.5], [71, 101]] });
  RAMA.flores = [{ x: f1.boca[0], y: f1.boca[1], pico: -.24 }, { x: f2.boca[0], y: f2.boca[1], pico: .2 }];

  const nodo = document.createElement('div'); nodo.className = 'colibri-rama'; const moviles = [];
  const poner = (piezas, eje, fuerza) => {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const p of piezas) for (let i = 0; i <= 24; i++) for (let j = 0; j <= 24; j++) { const q = p.f(i / 24, j / 24); a = min(a, q[0]); b = min(b, q[1]); c = max(c, q[0]); d = max(d, q[1]); }
    a = floor(max(0, a - 2)); b = floor(max(0, b - 2)); c = min(RAMA.w, Math.ceil(c + 2)); d = min(RAMA.h, Math.ceil(d + 2));
    const dib = pintar(piezas, [a, b, c - a, d - b]), M = 16, k = 2, l = document.createElement('canvas'); l.width = (c - a + M * 2) * k; l.height = (d - b + M * 2) * k; // a mitad de tamaño: bordes suaves
    const g = l.getContext('2d'); g.imageSmoothingQuality = 'high'; g.shadowColor = 'rgba(6,20,18,.4)'; g.shadowBlur = 12; g.shadowOffsetX = 7; g.shadowOffsetY = 11; g.drawImage(dib, M * k, M * k, (c - a) * k, (d - b) * k);
    l.style.cssText = `left:${(a - M) / RAMA.w * 100}%;top:${(b - M) / RAMA.h * 100}%;width:${(c - a + M * 2) / RAMA.w * 100}%`;
    if (eje) { l.style.transformOrigin = `${(eje[0] - a + M) / (c - a + M * 2) * 100}% ${(eje[1] - b + M) / (d - b + M * 2) * 100}%`; moviles.push({ l, fuerza, fase: eje[0] * .37 + eje[1] * .21 + moviles.length }); }
    nodo.append(l);
  };
  for (const h of detras) { poner(h.piezas, h.eje, 1); await respiro(); }
  for (const [h, q] of [[capullo, .7], [f2, .5], [f1, .5]]) { poner(h.piezas, h.eje, q); await respiro(); }
  poner(madera, null, 0); await respiro();
  for (const h of delante) { poner(h.piezas, h.eje, 1); await respiro(); }
  return { nodo, mecer(T, sacude) { for (const m of moviles) m.l.style.transform = `rotate(${((sin(T * 1.3 + m.fase) * .028 + sin(T * 2.9 + m.fase * 2.3) * .016 + sin(T * .37 + m.fase) * .02) * m.fuerza - sacude * .5 * m.fuerza + sin(T * 17 + m.fase) * sacude * .35).toFixed(4)}rad)`; } };
}
