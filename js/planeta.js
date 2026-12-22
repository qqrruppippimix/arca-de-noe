// Planeta Tierra que gira bajo el título de la portada. Sin librerías.
// img/tierra.webp: arriba, la superficie (Blue Marble, NASA, dominio público, aclarada); abajo, la capa de nubes.
const TW = 1024, TH = 512, N = 292;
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

// Puntos de vida: luces que laten sobre zonas con mucha fauna [latitud, longitud]
const LIFE = [[-2, 35], [-19, 23], [0, 15], [-19, 47], [40, -5], [62, 15], [55, 90], [28, 78], [30, 103], [1, 114], [-8, 140], [-17, 146],
  [-33, 137], [-42, 172], [36, 138], [58, 160], [64, -150], [44, -110], [25, -81], [10, -84], [-4, -62], [-1, -90], [-17, -57], [-45, -70],
  [20, -156], [-65, -60], [70, -40], [-20, -150]];
const CORAL = '255, 107, 74', RAD = Math.PI / 180;

export async function mountPlanet(canvas, { src = 'img/tierra.webp', secondsPerTurn = 40, look = 'arca' } = {}) {
  if (!canvas) return;
  canvas.width = canvas.height = N;
  const raw = await loadTexture(src).catch(() => null);
  const scene = canvas.closest('.planeta-escena');
  if (!raw) { (scene || canvas).remove(); return; } // sin imagen, el título queda como estaba
  const K = LOOKS[look], tex = grade(raw, K), [HR, HG, HB] = K.halo;
  const ctx = canvas.getContext('2d'), img = ctx.createImageData(N, N), d = img.data;
  const C = N / 2, R = N / 2 * .8; // el margen es para el halo y la aurora
  const ct = Math.cos(23.4 * RAD), st = Math.sin(23.4 * RAD); // eje inclinado: el norte cae hacia la derecha
  const L = [-.52, .42, .745], hv = [L[0], L[1], L[2] + 1], hl = Math.hypot(...hv);
  let pitch = 0; // inclinación que da el visitante al arrastrar en vertical

  // Lo que no cambia al girar: qué parte del globo ve cada píxel y cómo le da la luz
  const pts = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const X = (x + .5 - C) / R, Y = (C - y - .5) / R, r = Math.hypot(X, Y), o = (y * N + x) * 4;
    const sun = (X * L[0] + Y * L[1]) / (r || 1);
    if (r > 1 + 1 / R) { // halo, más fuerte por el lado iluminado
      const h = Math.pow(Math.max(0, 1 - (r - 1) / .11), 2.6) * (.16 + .5 * smooth(-.5, .7, sun)) * K.glow;
      if (h > .004) { d[o] = HR; d[o + 1] = HG; d[o + 2] = HB; d[o + 3] = h * 255; }
      continue;
    }
    const k = r > .9995 ? .9995 / r : 1, px = X * k, py = Y * k, pz = Math.sqrt(1 - px * px - py * py);
    const dot = px * L[0] + py * L[1] + pz * L[2];
    pts.push({ o, ax: px * ct - py * st, ay: px * st + py * ct, pz, r0: 0, fv: 0, u: 0,
      day: .05 + smooth(-.16, .5, dot) * (.55 + .6 * Math.max(0, dot)), rim: Math.pow(1 - pz, 2.6) * (.12 + .72 * smooth(-.3, .5, dot)),
      gl: Math.pow(Math.max(0, (px * hv[0] + py * hv[1] + pz * hv[2]) / hl), 38) * .55,
      a: Math.max(0, Math.min(1, (1 - r) * R + .5)) });
  }
  const aim = () => { // latitud y longitud de cada píxel; solo se recalcula si cambia la inclinación
    const c = Math.cos(pitch), s = Math.sin(pitch);
    for (const p of pts) {
      const y = p.ay * c + p.pz * s, z = p.pz * c - p.ay * s;
      const v = Math.max(0, Math.min(TH - 1.001, (.5 - Math.asin(Math.max(-1, Math.min(1, y))) / Math.PI) * TH - .5)), row = Math.floor(v);
      p.r0 = row * TW; p.fv = v - row; p.u = (Math.atan2(p.ax, z) / (2 * Math.PI) + .5) * TW;
    }
  };
  aim();
  // De latitud, longitud y altura (1 = suelo) a posición en el lienzo; z > 0 es la cara que se ve
  const project = (lat, lon, h, turn) => {
    const a = lon * RAD + turn * 2 * Math.PI, cl = Math.cos(lat * RAD), x = cl * Math.sin(a), y = Math.sin(lat * RAD), z = cl * Math.cos(a);
    const c = Math.cos(pitch), s = Math.sin(pitch), ay = y * c - z * s;
    return [C + (x * ct + ay * st) * h * R, C - (-x * st + ay * ct) * h * R, z * c + y * s];
  };

  const CLOUDS = TW * TH;
  const drawGlobe = turn => {
    const s1 = turn * TW, s2 = turn * 1.12 * TW; // las nubes van un poco más deprisa
    const [c1, c2, c3] = K.cloud, [sr, sg, sb] = K.sun;
    for (const p of pts) {
      let u = ((p.u - s1) % TW + TW) % TW, i = Math.floor(u), f = u - i, j = (i + 1) % TW;
      const A = (p.r0 + i) * 4, B = (p.r0 + j) * 4, D = A + TW * 4, E = B + TW * 4, g = p.fv;
      const w0 = (1 - f) * (1 - g), w1 = f * (1 - g), w2 = (1 - f) * g, w3 = f * g;
      const cr = tex[A] * w0 + tex[B] * w1 + tex[D] * w2 + tex[E] * w3;
      const cg = tex[A + 1] * w0 + tex[B + 1] * w1 + tex[D + 1] * w2 + tex[E + 1] * w3;
      const cb = tex[A + 2] * w0 + tex[B + 2] * w1 + tex[D + 2] * w2 + tex[E + 2] * w3;
      u = ((p.u - s2) % TW + TW) % TW; i = Math.floor(u); f = u - i;
      const q = CLOUDS + p.r0, c = (tex[(q + i) * 4] * (1 - f) + tex[(q + (i + 1) % TW) * 4] * f) / 255;
      const gl = cb > cr * 1.35 ? p.gl * (1 - c) * 255 : 0, m = 1 - p.rim, l = p.day, h = 1 - p.a, o = p.o;
      d[o] = (((cr + (c1 - cr) * c) * l * sr + gl) * m + HR * p.rim) * p.a + HR * h; // el borde se funde con el halo
      d[o + 1] = (((cg + (c2 - cg) * c) * l * sg + gl * .95) * m + HG * p.rim) * p.a + HG * h;
      d[o + 2] = (((cb + (c3 - cb) * c) * l * sb + gl * .85) * m + HB * p.rim) * p.a + HB * h;
      d[o + 3] = 255 * p.a + 90 * h;
    }
    ctx.putImageData(img, 0, 0);
  };

  // Aurora: velos de luz que ondulan en un anillo alrededor de cada polo. Se pintan en pequeño y se
  // amplían para que queden difuminados; hay una capa para lo que cae delante del planeta y otra para lo de detrás
  const VS = 3, veils = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = c.height = Math.ceil(N / VS); return c.getContext('2d'); });
  const drawAurora = (turn, t) => {
    for (const v of veils) { v.setTransform(1, 0, 0, 1, 0, 0); v.clearRect(0, 0, N, N); v.scale(1 / VS, 1 / VS); v.lineWidth = 8; v.globalCompositeOperation = 'lighter'; }
    for (const pole of [1, -1]) for (let lon = -180; lon < 180; lon += 4) {
      const a = lon * RAD, lat = pole * (67 + 4 * Math.sin(3 * a + t * .45) + 1.5 * Math.sin(5 * a - t * .6));
      const wave = .3 + .7 * smooth(-.7, .9, Math.sin(2 * a + t * .3 + pole) + .35 * Math.sin(5 * a - t * .7));
      const force = wave * (.06 + .94 * Math.pow(Math.abs(Math.cos(a + turn * 2 * Math.PI)), 1.2)); // en los lados el anillo se ve de canto: se atenúa para que no se acumule
      const [x0, y0, z] = project(lat, lon, .985, turn), [x1, y1] = project(lat + pole * 2, lon, 1.13 + .06 * wave, turn);
      const v = veils[z > 0 ? 0 : 1], g = v.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, 'rgba(110, 255, 170, 0)');
      g.addColorStop(.22, `rgba(110, 255, 170, ${(.42 * force).toFixed(3)})`);
      g.addColorStop(.55, `rgba(70, 230, 205, ${(.26 * force).toFixed(3)})`);
      g.addColorStop(1, 'rgba(60, 180, 230, 0)');
      v.strokeStyle = g;
      v.beginPath(); v.moveTo(x0, y0); v.lineTo(x1, y1); v.stroke();
    }
    ctx.imageSmoothingQuality = 'high';
    ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(veils[0].canvas, 0, 0, veils[0].canvas.width * VS, veils[0].canvas.height * VS);
    ctx.globalCompositeOperation = 'destination-over'; // lo de detrás queda tapado por el planeta
    ctx.drawImage(veils[1].canvas, 0, 0, veils[1].canvas.width * VS, veils[1].canvas.height * VS);
    ctx.globalCompositeOperation = 'source-over';
  };

  const drawLife = (turn, t) => {
    LIFE.forEach(([lat, lon], n) => {
      const [x, y, z] = project(lat, lon, 1.004, turn), show = smooth(.08, .4, z);
      if (!show) return;
      const beat = (t / 2.8 + n * .382) % 1, ring = 4 + beat * 13, glow = .55 + .45 * Math.cos(beat * 2 * Math.PI);
      const g = ctx.createRadialGradient(x, y, 0, x, y, 12);
      g.addColorStop(0, `rgba(${CORAL}, ${(.75 * glow * show).toFixed(3)})`);
      g.addColorStop(1, `rgba(${CORAL}, 0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.fill();
      ctx.strokeStyle = `rgba(${CORAL}, ${((1 - beat) * .7 * show).toFixed(3)})`; ctx.lineWidth = 1.7;
      ctx.beginPath(); ctx.arc(x, y, ring, 0, 7); ctx.stroke();
      ctx.fillStyle = `rgba(255, 196, 176, ${((.55 + .45 * glow) * show).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(x, y, 2.9, 0, 7); ctx.fill();
    });
  };
  const draw = (turn, t) => { drawGlobe(turn); drawLife(turn, t); drawAurora(turn, t); };

  const BASE = 1 / secondsPerTurn; // vueltas por segundo
  let turn = -.03, time = 0, last = 0; // empieza mostrando Europa y África
  scene?.classList.add('lista'); // lanza la entrada (css) y, con ella, los animales
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { draw(turn, 0); return; }

  // Entrada: llega girando muy deprisa y frena. Al soltarlo tras arrastrar, también recupera su ritmo poco a poco
  let speed = 1.5, drag = null;
  turn -= (speed - BASE) * .75; // para que al frenar quede otra vez en Europa y África
  canvas.addEventListener('pointerdown', e => {
    drag = { x: e.clientX, y: e.clientY, at: performance.now(), touch: e.pointerType === 'touch' };
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('agarrado');
    speed = 0;
  });
  canvas.addEventListener('pointermove', e => {
    if (!drag) return;
    const r = canvas.offsetWidth * .4, now = performance.now(), dt = Math.max(8, now - drag.at) / 1000;
    const dx = (e.clientX - drag.x) / r / (2 * Math.PI);
    turn += dx;
    speed = speed * .6 + Math.max(-2, Math.min(2, dx / dt)) * .4;
    if (!drag.touch) { pitch = Math.max(-1, Math.min(1, pitch + (e.clientY - drag.y) / r)); aim(); }
    Object.assign(drag, { x: e.clientX, y: e.clientY, at: now });
  });
  const release = () => { if (drag && performance.now() - drag.at > 120) speed = 0; drag = null; canvas.classList.remove('agarrado'); };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  draw(turn, 0);
  requestAnimationFrame(function loop(now) {
    if (!canvas.isConnected) return;
    if (now - last > 32) { // unos 30 fotogramas por segundo bastan
      const box = canvas.getBoundingClientRect(), dt = Math.min(100, now - last) / 1000;
      if (last && box.bottom > 0 && box.top < innerHeight) {
        time += dt;
        if (!drag) {
          turn += speed * dt;
          speed = BASE + (speed - BASE) * Math.exp(-dt / .75);
          if (pitch) { pitch = Math.abs(pitch) < .004 ? 0 : pitch * Math.exp(-dt / 1.1); aim(); }
        }
        draw(turn, time);
      }
      last = now;
    }
    requestAnimationFrame(loop);
  });
}
