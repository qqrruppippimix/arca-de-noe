// Salto del dorado: foto real recortada en el navegador, con el cuerpo que se dobla, salpicaduras y ondas en la superficie.
// Foto: Hugues Evano / Ifremer, CC BY 4.0 (Wikimedia Commons)
export const FOTO = { pagina: 'Coryphène_commune_(Coryphaena_hippurus)_(Ifremer_00763-87546).jpg', autor: 'Hugues Evano / Ifremer', lic: 'CC BY 4.0' };
const SRC = `https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0c/${encodeURIComponent(FOTO.pagina)}/960px-${encodeURIComponent(FOTO.pagina)}`;
const { sin, cos, exp, min, max, abs, PI, random, atan2, hypot } = Math, azar = (a, b) => a + random() * (b - a);
let recorte = null; // promesa con el pez sin fondo, mirando a la derecha

function recorta() {
  return recorte ||= new Promise((ok, no) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = no; i.src = SRC; }).then(img => {
    const W = img.naturalWidth, H = img.naturalHeight, c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = W; c.height = H;
    g.translate(W, 0); g.scale(-1, 1); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, W, H), p = d.data, fondo = new Uint8Array(W * H), pila = [], blanco = i => min(p[i * 4], p[i * 4 + 1], p[i * 4 + 2]) > 236;
    const mete = i => { if (!fondo[i] && blanco(i)) { fondo[i] = 1; pila.push(i); } };
    for (let x = 0; x < W; x++) { mete(x); mete((H - 1) * W + x); } for (let y = 0; y < H; y++) { mete(y * W); mete(y * W + W - 1); }
    while (pila.length) { const i = pila.pop(), x = i % W; if (x) mete(i - 1); if (x < W - 1) mete(i + 1); if (i >= W) mete(i - W); if (i < W * (H - 1)) mete(i + W); }
    let x0 = W, x1 = 0, y0 = H, y1 = 0;
    for (let i = 0; i < W * H; i++) {
      if (fondo[i]) { p[i * 4 + 3] = 0; continue; }
      const x = i % W, y = i / W | 0, v = fondo[i - 1] + fondo[i + 1] + fondo[i - W] + fondo[i + W]; if (v) p[i * 4 + 3] = [255, 130, 60, 20, 0][v]; // borde suave
      x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y);
    }
    g.putImageData(d, 0, 0);
    const r = document.createElement('canvas'); r.width = x1 - x0; r.height = y1 - y0; r.getContext('2d').drawImage(c, -x0, -y0); return r;
  });
}

// saltos: [segundo, x de salida, x de entrada (0-1), altura (0-1 de la pantalla), segundos en el aire, tamaño]
const SALTOS = [[5.2, .54, .82, .34, 1.35, 1], [9.4, .88, .62, .24, 1.15, .74]];
export function crearSalto() {
  let pez = null; recorta().then(r => { pez = r; }).catch(() => {});
  const lienzo = document.createElement('canvas'), g = lienzo.getContext('2d'), gotas = [], golpes = [], estado = SALTOS.map(() => 0); let W, H, k;
  lienzo.className = 'evento-salto'; lienzo.setAttribute('aria-hidden', 'true');
  const mide = () => { W = document.documentElement.clientWidth; H = innerHeight; k = min(1.25, max(.55, W / 1150)); const d = min(2, devicePixelRatio || 1); lienzo.width = W * d; lienzo.height = H * d; lienzo.style.height = H + 'px'; g.setTransform(d, 0, 0, d, 0, 0); };
  const salpica = (x, y, n, f, dir) => { for (let i = 0; i < n; i++) { const a = -PI / 2 + dir * .22 + azar(-1, 1) * random(), v = f * random() ** .8 * (1 - abs(a + PI / 2) * .3); gotas.push({ x: x + azar(-30, 30) * k, y: y + azar(0, 40) * k, vx: cos(a) * v, vy: sin(a) * v, r: (.35 + 2.6 * random() ** 5) * k }); } };

  function dibuja(x, y, ang, L, fase, izq, dobla) {
    const n = 44, w = pez.width, h = pez.height, e = L / w, ds = w / n; g.save(); g.translate(x, y); g.rotate(ang); g.scale(izq ? -e : e, e);
    let px = w * .46, py = 0; // del morro a la cola, por rebanadas
    for (let i = 0; i < n; i++) {
      const u = i / n, giro = (.05 + .85 * u * u) * sin(fase - u * 4.2), a = dobla * (u - .3), paso = ds * max(.35, cos(giro));
      px -= paso * cos(a); py -= paso * sin(a); g.save(); g.translate(px, py); g.rotate(a); g.drawImage(pez, w - (i + 1) * ds, 0, ds, h, 0, -h * .5, paso + 1.6, h); g.restore();
    }
    g.restore();
  }
  return {
    lienzo, mide,
    onda: (x, t) => golpes.reduce((s, o) => { const d = abs(x - o.x) / k, dt = t - o.t; return s + o.f * k * exp(-dt * 1.7) * exp(-max(0, d - dt * 190) / 60) * cos(d * .045 - dt * 8.5) * min(1, dt * 9); }, 0),
    pinta(t, dt, agua, activo) { // agua(x) = altura de la superficie
      g.clearRect(0, 0, W, H); g.save(); g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); for (let x = W; x > -14; x -= 14) g.lineTo(x, agua(x) + 3); g.closePath(); g.clip();
      if (pez && activo) SALTOS.forEach(([t0, a, b, alto, dura, tam], i) => {
        const p = (t - t0) / dura; if (p < -.25 || p > 1.3) return;
        const x0 = a * W, x1 = b * W, base = agua(x0) * .5 + agua(x1) * .5, P = min(alto * H, base - 150 * k), L = 330 * k * tam, x = x0 + (x1 - x0) * p, y = base + 26 * k - 4 * (P + 26 * k) * p * (1 - p), s = x1 < x0;
        const vy = -4 * P * (1 - 2 * p), vx = abs(x1 - x0), ang = atan2(vy, vx) * .92;
        if (estado[i] === 0 && p > .03) { estado[i] = 1; golpes.push({ x: x0, t, f: -15 * tam }); salpica(x0, agua(x0), 750 * tam, 640 * k, s ? -1 : 1); }
        if (estado[i] === 1 && p > .93) { estado[i] = 2; golpes.push({ x: x1, t, f: 24 * tam }); salpica(x1, agua(x1), 1100 * tam, 760 * k, s ? -.4 : .4); }
        if (p > .05 && p < .8 && random() < .8) for (let j = 0; j < 3; j++) { const q = azar(-.45, .3) * L; gotas.push({ x: x + (s ? -1 : 1) * cos(ang) * q, y: y + sin(ang) * q + 14 * k, vx: (x1 - x0) / dura * .7, vy: azar(-20, 60), r: azar(.5, 1.9) * k }); } // agua que le escurre
        dibuja(x, y, s ? -ang : ang, L, t * 15, s, -.75 * sin(min(1, max(0, p)) * PI) + .25);
      });
      g.lineCap = 'round';
      for (let i = gotas.length; i--;) { const o = gotas[i]; o.vy += 1050 * k * dt; o.x += o.vx * dt; o.y += o.vy * dt; if (o.vy > 0 && o.y > H * .3 && o.y > agua(o.x) + 6) { gotas.splice(i, 1); continue; }
        const v = hypot(o.vx, o.vy), q = min(.022, 9 * k / (v + 1)), x2 = o.x - o.vx * q, y2 = o.y - o.vy * q; // cada gota deja una estela corta, como en una foto
        g.strokeStyle = 'rgba(96,142,166,.38)'; g.lineWidth = o.r * 2; g.beginPath(); g.moveTo(o.x, o.y); g.lineTo(x2, y2); g.stroke(); if (o.r > .7 * k) { g.strokeStyle = 'rgba(250,254,255,.9)'; g.lineWidth = o.r; g.beginPath(); g.moveTo(o.x - o.r * .3, o.y - o.r * .3); g.lineTo(x2, y2); g.stroke(); } }
      g.restore();
      for (const o of golpes) { const u = (t - o.t) / 1.5; if (u > 1) continue; for (let j = 0; j < 26; j++) { const r = ((j * 37 % 26) / 13 - 1) * (30 + u * 150) * k, x = o.x + r, z = (3 + j * 13 % 7) * k * (1 + u); g.fillStyle = `rgba(246,252,255,${.42 * (1 - u)})`; g.beginPath(); g.ellipse(x, agua(x) + 3 * k, z * 1.9, z * .7, 0, 0, 7); g.fill(); } } // espuma
    },
  };
}
