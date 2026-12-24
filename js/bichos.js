// Pequeñas visitas en la zona de los insectos: una fila de hormigas, una oruga medidora o una mariquita.
// De una en una y muy espaciadas. Todo se dibuja con código, no intercepta clics y se mueve con la página.
import { mariposa } from './mariposa.js?v=20261224a';
const { PI, sin, cos, min, max, random, hypot, atan2 } = Math;
const TAU = PI * 2, entre = (a, b) => a + random() * (b - a), lim = (v, a, b) => min(b, max(a, v)), suave = t => t * t * (3 - 2 * t);
const PRIMERA = [6, 10], DESPUES = [50, 80]; // segundos con la zona a la vista

// Fichas de la zona que se ven ahora mismo; null si no estamos en ella
function zona() {
  const H = innerHeight, sec = document.querySelector('#sec-invertebrados');
  let caja = null;
  if (sec) { const r = sec.getBoundingClientRect(); if (r.top < H * .55 && r.bottom > H * .4) caja = [...sec.querySelectorAll('.group')]; }
  else if (/^#\/grupo\/insectos/.test(location.hash)) caja = [...document.querySelectorAll('#main .card:not(.sk-card)')];
  const vistas = (caja || []).map(el => { // solo la parte blanca, la del texto, debajo de la foto
    const r = el.getBoundingClientRect(), foto = el.querySelector('.ph')?.getBoundingClientRect(), top = foto?.height ? foto.bottom : r.top + r.height * .6;
    return { r: { left: r.left, right: r.right, width: r.width, top, bottom: r.bottom, height: r.bottom - top } };
  }).filter(({ r }) => r.width > 100 && r.height > 50 && r.top > 60 && r.bottom > 160 && r.bottom < H - 6);
  return vistas.length ? vistas : null;
}
function crearLienzo(x, y, w, h) { // x, y: posición en la página
  const c = document.createElement('canvas'), d = min(2, devicePixelRatio || 1); c.className = 'bicho'; c.setAttribute('aria-hidden', 'true');
  c.width = w * d; c.height = h * d; c.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; document.body.append(c);
  const g = c.getContext('2d'); g.lineCap = g.lineJoin = 'round';
  return { c, g, limpia() { g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); } };
}
const elipse = (g, x, y, rx, ry, color) => { g.fillStyle = color; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); };
const oscuro = () => { const [r, v, a] = getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g).map(Number); return r + v + a < 330; };

// Patas en trípode: tres apoyan mientras las otras tres avanzan
function patas(g, fase, largo, ancho, xs, color, grosor) {
  g.strokeStyle = color; g.lineWidth = grosor;
  for (const l of [-1, 1]) xs.forEach((x, i) => {
    const s = sin(fase + ((i + (l > 0)) % 2) * PI), abre = [.75, 0, -.8][i], px = x + abre * largo + s * largo * .38;
    g.beginPath(); g.moveTo(x, 0); g.lineTo((x + px) / 2 + .3, l * ancho * .62); g.lineTo(px, l * ancho); g.stroke();
  });
}

function hormigas(vistas) { // cruzan en fila por el borde blanco de abajo de las tarjetas
  const filas = [...new Set(vistas.map(v => Math.round(v.r.bottom)))], y0 = filas[random() * filas.length | 0] - 12;
  const W = document.documentElement.clientWidth, alto = 34, dir = random() < .5 ? -1 : 1, n = 7 + (random() * 4 | 0), noche = oscuro();
  const { c, g, limpia } = crearLienzo(0, scrollY + y0 - alto / 2, W, alto), color = noche ? '#c9774a' : '#2b1610', panza = noche ? '#a9572f' : '#1c0e0a', luz = noche ? 'rgba(255,225,200,.45)' : 'rgba(255,215,190,.4)';
  let atras = 0; const fila = Array.from({ length: n }, (_, i) => ({ d: i ? atras += entre(21, 33) : 0, a: entre(0, TAU), lleva: i && random() < .3, t: entre(.92, 1.08) }));
  fila[1 + (random() * (n - 1) | 0)].lleva = true; atras += 46; fila.push({ d: atras, a: 1, t: .95, tarde: true }); // la rezagada
  let av = -10, T = 0;
  return { c, paso(dt) {
    T += dt; av += dt * 82; limpia(); let quedan = false;
    for (const h of fila) {
      const s = av - h.d + sin(T * 1.7 + h.a) * 4 + (h.tarde ? min(30, max(0, av - h.d) * .06) : 0); if (s < W + 12) quedan = true; if (s < -12 || s > W + 12) continue;
      const via = q => sin(q * .021) * 2.4 + sin(q * .06 + h.a) * .9, y = alto / 2 + via(s), ang = atan2(via(s + 3) - via(s), 3) + sin(T * 9 + h.a) * .05;
      g.save(); g.translate(dir > 0 ? s : W - s, y); g.scale(dir * h.t, h.t); g.rotate(ang);
      patas(g, s * .62 + h.a, 3.6, 4.9, [2, .6, -.8], color, .75);
      elipse(g, -5, 0, 3.5, 2.4, panza); elipse(g, -1.4, 0, .8, .7, color); elipse(g, .9, 0, 2.2, 1.35, color); elipse(g, 4.4, 0, 1.9, 1.75, color); elipse(g, -5.4, -.8, 1.7, .55, luz);
      g.strokeStyle = color; g.lineWidth = .5; for (const l of [-1, 1]) { const m = sin(T * 11 + h.a + l) * .6; g.beginPath(); g.moveTo(5.8, l * .7); g.lineTo(7.4, l * 2.4); g.lineTo(9.4 + m * .5, l * 2.1 + m); g.stroke(); }
      if (h.lleva) { g.translate(8.2, 0); g.rotate(.35 + sin(T * 5 + h.a) * .12); g.fillStyle = '#5d9a35'; g.beginPath(); g.moveTo(-2, 0); g.quadraticCurveTo(1, -5.6, 6.5, -3.4); g.quadraticCurveTo(6.6, 2, -2, 0); g.fill(); g.strokeStyle = '#a9d47d'; g.lineWidth = .5; g.beginPath(); g.moveTo(-1.6, 0); g.lineTo(5.6, -2.6); g.stroke(); }
      g.restore();
    }
    return quedan;
  } };
}

function oruga(vistas) { // oruga medidora: asoma por el borde de abajo de una tarjeta, avanza a arcos, otea y se esconde
  const { r } = vistas[random() * vistas.length | 0], alto = 62, LARGO = 46, dir = random() < .5 ? -1 : 1, suelo = alto - 4.4, { c, g, limpia } = crearLienzo(r.left, scrollY + r.bottom - alto - 1, r.width, alto);
  const CORTO = 13, ESTIRA = 43, W = r.width, puntos = (p0, p1, p2, p3) => Array.from({ length: 25 }, (_, i) => { const t = i / 24, u = 1 - t; return [0, 1].map(k => u ** 3 * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t ** 3 * p3[k]); });
  const mide = q => q.reduce((s, v, i) => i ? s + hypot(v[0] - q[i - 1][0], v[1] - q[i - 1][1]) : 0, 0);
  const cuerpo = (cola, cabeza, alza) => { let a = 0, b = 60, q; for (let i = 0; i < 11; i++) { const h = (a + b) / 2, m = (cabeza[0] - cola) * .08; q = puntos([cola, 0], [cola + m, -h], [cabeza[0] - m * (1 - alza) - alza * 6, cabeza[1] - h * (1 - alza * .8)], cabeza); mide(q) > LARGO ? b = h : a = h; } return q; }; // el arco sube hasta que el cuerpo mide siempre lo mismo
  let cola = 14, T = 0, ciclo = 0, mira = 0, miro = false, sale = 0, fin = false;
  return { c, paso(dt) {
    T += dt; limpia(); let cabeza, alza = 0, trae = 0;
    if (!fin) sale = min(1, sale + dt / 1.1); else if ((sale -= dt / 1) <= 0) return false;
    if (mira > 0) { // de pie, mirando a un lado y a otro
      mira -= dt; const e = suave(lim(min((3.2 - mira) / .7, mira / .7), 0, 1)); alza = e;
      cabeza = [cola + ESTIRA + (18 + sin(T * 2.3) * 9 - ESTIRA) * e, -(33 + sin(T * 3.7) * 2.5) * e];
    } else {
      if (sale >= 1 && !fin) ciclo += dt / 1.35;
      if (ciclo >= 1) { ciclo -= 1; cola += ESTIRA - CORTO; if (!miro && cola > W * .38) { miro = true; mira = 3.2; ciclo = 0; } if (cola + ESTIRA * 2 - CORTO > W - 8) fin = true; }
      const u = ciclo; // primero recoge la cola, luego estira la cabeza
      if (mira > 0) cabeza = [cola + ESTIRA, 0];
      else if (u < .5) { const e = suave(u / .5); trae = (ESTIRA - CORTO) * e; cabeza = [cola + ESTIRA, 0]; }
      else { const e = suave((u - .5) / .5); trae = ESTIRA - CORTO; cabeza = [cola + ESTIRA + (ESTIRA - CORTO) * e, -sin(e * PI) * 5]; }
    }
    const q = cuerpo(cola + trae, cabeza, alza), esconde = (1 - suave(max(0, sale))) * 58;
    g.save(); if (dir < 0) { g.translate(W, 0); g.scale(-1, 1); } g.translate(0, suelo + esconde);
    const linea = (a, b, dy, w, color) => { g.strokeStyle = color; g.lineWidth = w; g.beginPath(); for (let i = a; i <= b; i++) { const p = q[max(0, i - 1)], s = q[min(24, i + 1)], l = hypot(s[0] - p[0], s[1] - p[1]) || 1, x = q[i][0] + (s[1] - p[1]) / l * dy, y = q[i][1] - (s[0] - p[0]) / l * dy; g[i === a ? 'moveTo' : 'lineTo'](x, y); } g.stroke(); };
    g.strokeStyle = '#4f7d22'; g.lineWidth = 1.5; for (const i of [0, 2, 21, 22, 23]) { const p = q[max(0, i - 1)], s = q[min(24, i + 1)], l = hypot(s[0] - p[0], s[1] - p[1]) || 1; g.beginPath(); g.moveTo(...q[i]); g.lineTo(q[i][0] - (s[1] - p[1]) / l * 3.7, q[i][1] + (s[0] - p[0]) / l * 3.7); g.stroke(); }
    linea(0, 24, 0, 6.6, '#4d7f20'); linea(0, 24, .5, 5.2, '#86bd3c'); linea(0, 24, 1.5, 1.5, '#c4e47c'); linea(1, 23, -1.5, .7, '#f1efb4');
    g.strokeStyle = 'rgba(58,98,22,.5)'; g.lineWidth = .7; for (let i = 2; i < 24; i += 2) { const p = q[i - 1], s = q[min(24, i + 1)], l = hypot(s[0] - p[0], s[1] - p[1]) || 1, nx = (s[1] - p[1]) / l * 2.7, ny = (s[0] - p[0]) / l * 2.7; g.beginPath(); g.moveTo(q[i][0] + nx, q[i][1] - ny); g.lineTo(q[i][0] - nx, q[i][1] + ny); g.stroke(); }
    const [hx, hy] = q[24], [ax, ay] = q[22]; g.translate(hx, hy); g.rotate(min(.5, atan2(hy - ay, hx - ax))); elipse(g, 1.6, 0, 3.7, 3.5, '#8a5a2b'); elipse(g, 1.2, -1, 2.2, 1.4, '#b98147'); elipse(g, 3, -.9, .95, .95, '#1c120a'); elipse(g, 3.3, -1.2, .32, .32, '#fff');
    g.restore(); return true;
  } };
}

function mariquita(vistas) { // llega volando, pasea por una tarjeta, abre los élitros y se va
  const { r } = vistas[random() * vistas.length | 0], L = 90, { c, g, limpia } = crearLienzo(0, 0, L, L), sy = scrollY, W = document.documentElement.clientWidth;
  const meta = { x: r.left + r.width * entre(.25, .75), y: sy + r.top + r.height * entre(.3, .7) }, ini = { x: lim(meta.x + entre(-260, 260), 50, W - 50), y: sy + max(40, r.top - 230) }, borde = { x0: r.left + 14, x1: r.right - 14, y0: sy + r.top + 14, y1: sy + r.bottom - 14 };
  let x = ini.x, y = ini.y, a = PI / 2, giro = 0, etapa = 0, t = 0, T = 0, ala = 1, pasos = 0, pausa = 0, camino = 0, alt = 1; const largo = entre(6, 8), rumbo = -PI / 2 + entre(-.7, .7);
  return { c, paso(dt) {
    T += dt; t += dt;
    if (etapa === 0) { const u = min(1, t / 1.7), e = suave(u), nx = ini.x + (meta.x - ini.x) * e + sin(u * PI * 3) * 26 * (1 - u), ny = ini.y + (meta.y - ini.y) * e; a = atan2(ny - y, nx - x || .01); x = nx; y = ny; alt = 1 - e; ala = 1; if (u >= 1) { etapa = 1; t = 0; } }
    else if (etapa === 1) { // paseo con paradas y curvas
      ala = max(0, ala - dt * 3); if (pausa > 0) pausa -= dt; else { if (random() < dt * .35) pausa = entre(.3, .9); if (random() < dt * 1.4) giro = entre(-1.5, 1.5);
        if (x < borde.x0 || x > borde.x1 || y < borde.y0 || y > borde.y1) { const h = atan2((borde.y0 + borde.y1) / 2 - y, (borde.x0 + borde.x1) / 2 - x) - a; giro = atan2(sin(h), cos(h)) * 4; }
        a += giro * dt; const v = 27 * dt; x += cos(a) * v; y += sin(a) * v; camino += v; }
      if (t > largo) { etapa = 2; t = 0; }
    } else if (etapa === 2) { ala = min(1, t / .55); if (t > .8) { etapa = 3; t = 0; } } // abre los élitros antes de despegar
    else { const v = 60 + t * 260; const h = rumbo - a; a += atan2(sin(h), cos(h)) * min(1, dt * 4); x += cos(a) * v * dt + sin(T * 9) * 1.2; y += sin(a) * v * dt; alt = min(1, alt + dt * 1.4); if (y < scrollY - 40 || x < 46 || x > W - 46 || t > 4) return false; }
    limpia(); c.style.transform = `translate3d(${(x - L / 2).toFixed(1)}px,${(y - L / 2).toFixed(1)}px,0)`;
    const vuela = etapa === 0 || etapa === 3, k = 1.12 + alt * .5;
    g.globalAlpha = .28 - .16 * alt; g.save(); g.translate(L / 2 + 2 + alt * 12, L / 2 + 3 + alt * 18); g.scale(k, k); g.rotate(a); elipse(g, 0, 0, 7, 5.6, '#000'); g.restore(); g.globalAlpha = 1;
    g.save(); g.translate(L / 2, L / 2); g.scale(k, k); g.rotate(a);
    if (!vuela) patas(g, camino * .8, 3.6, 7.2, [3, .4, -2.4], '#17110f', 1);
    if (ala > .05) for (const l of [-1, 1]) for (let i = 0; i < (vuela ? 4 : 1); i++) { g.save(); g.translate(1.5, l * 1.5); g.rotate(l * (PI - ala * (1.5 + (vuela ? sin(T * 150 + i * 1.6) * .5 : 0)))); g.globalAlpha = vuela ? .2 : .5; elipse(g, 7, 0, 8, 2.8, '#dfe6ea'); g.restore(); }
    elipse(g, -1, 0, 5.6, 4.2, '#1d1513'); elipse(g, 6.3, 0, 2, 2.5, '#17110f'); elipse(g, 4.7, 0, 2.3, 4, '#17110f');
    for (const l of [-1, 1]) { elipse(g, 5.2, l * 2.7, 1, .9, '#f7f2e6'); g.strokeStyle = '#17110f'; g.lineWidth = .6; g.beginPath(); g.moveTo(7.8, l * .9); g.lineTo(9.8, l * (2.2 + sin(T * 8 + l) * .3)); g.stroke(); }
    for (const l of [-1, 1]) { // élitros: medio caparazón a cada lado, con sus puntos
      g.save(); g.translate(3.6, l * .1); g.rotate(-l * ala * 1.05); const d = g.createRadialGradient(-3, l * 1.6, .5, -4, l * 2, 8); d.addColorStop(0, '#ff6a4a'); d.addColorStop(.45, '#dc2a1c'); d.addColorStop(1, '#8f1210'); g.fillStyle = d;
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-.3, l * 4.5, -3, l * 5.8, -5.4, l * 5.6); g.bezierCurveTo(-8.6, l * 5, -10.6, l * 2.4, -10.8, 0); g.closePath(); g.fill();
      for (const [px, py, pr] of [[-2.8, 3.3, 1.05], [-5.6, 1.9, 1.2], [-7.4, 3.5, .95]]) elipse(g, px, l * py, pr, pr, '#1a1110'); if (l < 0) { g.globalAlpha = .55; elipse(g, -3.6, -4.2, 1.6, .5, '#fff'); g.globalAlpha = 1; } g.restore();
    }
    if (ala < .2) elipse(g, 2.6, 0, 1, 1.1, '#1a1110');
    g.restore(); return true;
  } };
}

const BICHOS = { hormigas, oruga, mariquita };
export const bichos = { visita(nombre) {
  const v = zona(); if (!v || document.querySelector('.bicho')) return false;
  const b = BICHOS[nombre](v), donde = location.hash; let antes = performance.now();
  const cuadro = ahora => { const dt = min(.05, max(0, ahora - antes) / 1000); antes = ahora; if (location.hash === donde && b.paso(dt)) requestAnimationFrame(cuadro); else b.c.remove(); };
  requestAnimationFrame(cuadro); return true;
} };
export function mountBichos() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let falta = entre(...PRIMERA), cola = [];
  setInterval(() => {
    if (document.hidden || document.querySelector('.bicho') || !zona() || (falta -= 1) > 0) return;
    let oculto = false; try { oculto = localStorage.getItem('arca-colibri') === 'no'; } catch { /* sin almacenamiento */ }
    if (oculto || mariposa.activa || document.querySelector('.colibri-globo:not([hidden])') || document.activeElement?.matches('input, textarea, select')) { falta = 6; return; }
    if (!cola.length) cola = Object.keys(BICHOS).map(b => [random(), b]).sort((p, q) => p[0] - q[0]).map(b => b[1]);
    if (bichos.visita(cola.pop())) falta = entre(...DESPUES);
  }, 1000);
}
