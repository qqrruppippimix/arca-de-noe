// Planeta Tierra que gira bajo el título de la portada. Sin librerías.
// img/tierra.webp: arriba, la superficie (Blue Marble, NASA, dominio público, aclarada); abajo, la capa de nubes.
const TW = 1024, TH = 512, N = 260;
let texture;
const loadTexture = src => texture ||= new Promise((ok, no) => {
  const im = new Image();
  im.onload = () => {
    const c = document.createElement('canvas');
    c.width = TW; c.height = TH * 2;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(im, 0, 0, TW, TH * 2);
    ok(x.getImageData(0, 0, TW, TH * 2).data);
  };
  im.onerror = no;
  im.src = src;
});
const smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

// Aspecto del planeta. 'arca' lleva los colores a la paleta de la web: mar en los tonos --sea, tierras suaves
// y 'coral' añade además una luz de amanecer con el color de acento. 'natural' deja la foto como es.
const mix = (a, b, t) => a + (b - a) * t;
const SEA = [[7, 34, 40], [21, 87, 99], [84, 176, 182]]; // mar profundo, medio y costa
const LOOKS = {
  natural: { halo: [110, 180, 255], glow: 1, cloud: [250, 252, 255], sun: [1, 1, 1] },
  arca: { halo: [118, 212, 210], glow: 1, cloud: [226, 241, 238], sun: [1, 1, 1], sea: 1, land: [.86, .98, .84], sat: .72 },
  coral: { halo: [255, 128, 92], glow: 1.25, cloud: [250, 238, 228], sun: [1.1, .99, .9], sea: 1, land: [.92, .97, .82], sat: .74 },
};
function grade(tex, look) {
  if (!look.sea) return tex;
  const out = new Uint8ClampedArray(tex);
  for (let i = 0; i < TW * TH * 4; i += 4) {
    const r = tex[i], g = tex[i + 1], b = tex[i + 2], lum = .3 * r + .59 * g + .11 * b;
    const water = smooth(1.15, 1.7, b / (r + 1)), t = Math.min(1, lum / 115);
    const [p, q, k] = t < .5 ? [SEA[0], SEA[1], t * 2] : [SEA[1], SEA[2], t * 2 - 1];
    [r, g, b].forEach((v, n) => { out[i + n] = mix(mix(lum, v, look.sat) * look.land[n], mix(p[n], q[n], k), water * look.sea); });
  }
  return out;
}

export async function mountPlanet(canvas, { src = 'img/tierra.webp', secondsPerTurn = 40, look = 'arca' } = {}) {
  if (!canvas) return;
  canvas.width = canvas.height = N;
  const raw = await loadTexture(src).catch(() => null);
  if (!raw) { canvas.remove(); return; } // sin imagen, el título queda como estaba
  const K = LOOKS[look], tex = grade(raw, K), [HR, HG, HB] = K.halo;
  const ctx = canvas.getContext('2d'), img = ctx.createImageData(N, N), d = img.data;
  const C = N / 2, R = N / 2 * .9; // el margen es para el halo de la atmósfera
  const tilt = 23.4 * Math.PI / 180, ct = Math.cos(tilt), st = Math.sin(tilt);
  const L = [-.52, .42, .745], hv = [L[0], L[1], L[2] + 1], hl = Math.hypot(...hv);
  // Lo que no cambia al girar: qué punto del globo ve cada píxel y cómo le da la luz
  const pts = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const X = (x + .5 - C) / R, Y = (C - y - .5) / R, r = Math.hypot(X, Y), o = (y * N + x) * 4;
    const sun = (X * L[0] + Y * L[1]) / (r || 1);
    if (r > 1 + 1 / R) { // halo azul, más fuerte por el lado iluminado
      const h = Math.pow(Math.max(0, 1 - (r - 1) / .11), 2.6) * (.16 + .5 * smooth(-.5, .7, sun)) * K.glow;
      if (h > .004) { d[o] = HR; d[o + 1] = HG; d[o + 2] = HB; d[o + 3] = h * 255; }
      continue;
    }
    const k = r > .9995 ? .9995 / r : 1, px = X * k, py = Y * k, pz = Math.sqrt(1 - px * px - py * py);
    const ax = px * ct - py * st, ay = px * st + py * ct; // eje inclinado: el norte cae hacia la derecha
    const dot = px * L[0] + py * L[1] + pz * L[2];
    const day = smooth(-.16, .5, dot) * (.55 + .6 * Math.max(0, dot));
    const v = Math.max(0, Math.min(TH - 1.001, (.5 - Math.asin(ay) / Math.PI) * TH - .5)), row = Math.floor(v);
    pts.push({ o, r0: row * TW, fv: v - row, u: (Math.atan2(ax, pz) / (2 * Math.PI) + .5) * TW,
      day: .05 + day, rim: Math.pow(1 - pz, 2.6) * (.12 + .72 * smooth(-.3, .5, dot)),
      gl: Math.pow(Math.max(0, (px * hv[0] + py * hv[1] + pz * hv[2]) / hl), 38) * .55,
      a: Math.max(0, Math.min(1, (1 - r) * R + .5)) });
  }
  const CLOUDS = TW * TH;
  const draw = turn => {
    const s1 = turn * TW, s2 = turn * 1.12 * TW; // las nubes van un poco más deprisa
    for (const p of pts) {
      let u = ((p.u - s1) % TW + TW) % TW, i = Math.floor(u), f = u - i, j = (i + 1) % TW;
      const A = (p.r0 + i) * 4, B = (p.r0 + j) * 4, D = A + TW * 4, E = B + TW * 4, g = p.fv;
      const w0 = (1 - f) * (1 - g), w1 = f * (1 - g), w2 = (1 - f) * g, w3 = f * g;
      const cr = tex[A] * w0 + tex[B] * w1 + tex[D] * w2 + tex[E] * w3;
      const cg = tex[A + 1] * w0 + tex[B + 1] * w1 + tex[D + 1] * w2 + tex[E + 1] * w3;
      const cb = tex[A + 2] * w0 + tex[B + 2] * w1 + tex[D + 2] * w2 + tex[E + 2] * w3;
      u = ((p.u - s2) % TW + TW) % TW; i = Math.floor(u); f = u - i;
      const q = CLOUDS + p.r0, c = (tex[(q + i) * 4] * (1 - f) + tex[(q + (i + 1) % TW) * 4] * f) / 255;
      const sea = cb > cr * 1.35 ? 1 - c : 0, [c1, c2, c3] = K.cloud, [s_r, s_g, s_b] = K.sun, gl = p.gl * sea * 255, m = 1 - p.rim, l = p.day;
      const R1 = (cr + (c1 - cr) * c) * l * s_r + gl, G1 = (cg + (c2 - cg) * c) * l * s_g + gl * .95, B1 = (cb + (c3 - cb) * c) * l * s_b + gl * .85;
      const h = 1 - p.a, o = p.o; // el borde se funde con el halo
      d[o] = (R1 * m + HR * p.rim) * p.a + HR * h;
      d[o + 1] = (G1 * m + HG * p.rim) * p.a + HG * h;
      d[o + 2] = (B1 * m + HB * p.rim) * p.a + HB * h;
      d[o + 3] = 255 * p.a + 90 * h;
    }
    ctx.putImageData(img, 0, 0);
  };
  let turn = -.03, last = 0; // empieza mostrando Europa y África
  draw(turn);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  requestAnimationFrame(function loop(now) {
    if (!canvas.isConnected) return;
    if (now - last > 32) { // unos 30 fotogramas por segundo bastan
      const box = canvas.getBoundingClientRect();
      if (last && box.bottom > 0 && box.top < innerHeight) { turn += Math.min(100, now - last) / 1000 / secondsPerTurn; draw(turn); }
      last = now;
    }
    requestAnimationFrame(loop);
  });
}
