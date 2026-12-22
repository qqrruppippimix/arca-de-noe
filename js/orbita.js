// Animales que orbitan alrededor del planeta de la portada, por delante y por detrás.
// Siluetas: Material Design Icons (Pictogrammers), licencia Apache 2.0. Miran a la derecha; giro = grados para orientarlas.
const ANIMALS = [
  { giro: 0, d: 'M23 11.5L19.95 10.37C19.69 9.22 19.04 8.56 19.04 8.56C17.4 6.92 14.75 6.92 13.11 8.56L11.63 10.04L5 3C4 7 5 11 7.45 14.22L2 19.5C2 19.5 10.89 21.5 16.07 17.45C18.83 15.29 19.45 14.03 19.84 12.7L23 11.5M17.71 11.72C17.32 12.11 16.68 12.11 16.29 11.72C15.9 11.33 15.9 10.7 16.29 10.31C16.68 9.92 17.32 9.92 17.71 10.31C18.1 10.7 18.1 11.33 17.71 11.72Z' }, // bird
  { giro: 0, d: 'M19.5,15.5A0.5,0.5 0 0,1 19,16A0.5,0.5 0 0,1 18.5,15.5V8.5C18.5,6.57 16.43,5 14.5,5H6A4,4 0 0,0 2,9V19H6V15H11V19H15V14.5A0.5,0.5 0 0,1 15.5,14A0.5,0.5 0 0,1 16,14.5V16A3,3 0 0,0 19,19A3,3 0 0,0 22,16V14H19.5V15.5Z' }, // elephant
  { giro: 90, d: 'M8.47,5.95C8.95,5.67 9.47,5.44 10,5.28V4C10,2.9 10.87,2 11.97,1.97C13.13,2 14,2.9 14,4V5.28C14.53,5.45 15.05,5.67 15.53,5.95L13.93,8.07H10.07L8.47,5.95M19,12C19,12.5 18.95,12.95 18.86,13.4L16.33,12.62L15.14,8.96L16.74,6.85C17.17,7.25 17.55,7.7 17.88,8.2C18.67,8.13 19.43,8.25 20.11,8.59C21.14,9.12 21.84,10.13 22,11.28L19,11.64C19,11.76 19,11.88 19,12M5,12C5,11.88 5,11.76 5,11.65L2,11.28C2.16,10.13 2.86,9.12 3.89,8.59C4.57,8.25 5.34,8.13 6.08,8.26C6.41,7.75 6.79,7.28 7.24,6.87L8.86,8.95L7.67,12.62L5.14,13.4C5.05,12.95 5,12.5 5,12M10.24,9.57H13.76L14.85,12.93L12,15L9.15,12.93L10.24,9.57M8.13,14.05L11.25,16.31V18.96C10.68,18.9 10.13,18.77 9.62,18.58L8.39,21.34C7.33,20.87 6.57,19.9 6.37,18.76C6.23,18 6.35,17.24 6.69,16.56C6.24,16.04 5.87,15.46 5.59,14.82L8.13,14.05M15.87,14.05L18.41,14.82C18.13,15.46 17.76,16.04 17.31,16.56C17.65,17.24 17.77,18 17.64,18.76C17.43,19.9 16.67,20.87 15.61,21.34L14.39,18.58C13.86,18.77 13.33,18.94 12.75,19V16.31L15.87,14.05Z' }, // turtle
  { giro: 0, d: 'M13 21H11V6L9.03 3.97L10 3L12 5L14 3L15 4L13 6V21M7 6C4.24 6 2 8.24 2 11C2 12.64 2.79 14.09 4 15H4V17C4 19.21 5.79 21 8 21C8.72 21 9.39 20.81 9.97 20.5L10 20.46V7C9.16 6.37 8.13 6 7 6M6.5 12.5L5 11L6.5 9.5L8 11L6.5 12.5M22 11C22 8.24 19.76 6 17 6C15.88 6 14.85 6.37 14 7L14 7V20.46C14.59 20.81 15.27 21 16 21C18.21 21 20 19.21 20 17V15H20C21.21 14.09 22 12.64 22 11M17.5 12.5L16 11L17.5 9.5L19 11L17.5 12.5Z' }, // butterfly
  { giro: 0, d: 'M20 7C20 7 20 3 15 3C13.47 3 12.15 3.19 11 3.5C10.5 3.06 7.26 .309 4 3.57L6.56 6.13C2.5 10.53 4 18 4 18S1 18 1 22C1 22 5 21 5 21C5 21 9 22 9 22C9 18 6 18 6 18S6.85 12.24 13 11.18V14C15 14 15.68 12.19 15.89 11H18C22 11 23 10 23 9S21 7 20 7M18 8C17.45 8 17 7.55 17 7S17.45 6 18 6 19 6.45 19 7 18.55 8 18 8Z' }, // dolphin
  { giro: 0, d: 'M19.8 6.59L19 7.97V10.04L17.69 11.61L17.31 13.25L16 14L15.5 13.12L16.44 12.59L16.7 11.45L16.7 11.45L16.77 11.15L16.77 11.15V11.15L17.47 10.31C17.65 10.1 17.62 9.78 17.41 9.61C17.2 9.43 16.88 9.46 16.7 9.67L15.85 10.69L15.56 11.93C15.38 11.96 15.2 12 15 12C14.31 12 13.68 11.76 13.23 11.4C13.15 12.7 12.73 13.81 12.13 14.43L10.5 16.19L9.96 19.79L8.07 21L7.53 20.17L9.04 19.19L9.5 15.92L9.5 15.91L10 14.54C9.47 14.08 9.08 13.28 8.88 12.3L8.71 12.61C8.35 13.25 8 13.9 7.56 14.56C7.11 15.2 6.66 15.9 5.78 16.44C5.34 16.72 4.7 16.84 4.17 16.73C3.61 16.61 3.14 16.26 2.86 15.89C2.31 15.13 2.15 14.35 2 13.62L2.97 13.36C3.2 14 3.5 14.65 3.88 15C4.26 15.33 4.57 15.26 4.84 15C5.16 14.73 5.47 14.15 5.73 13.55C6 12.94 6.22 12.28 6.45 11.6C6.93 10.24 7.39 8.82 8.2 7.36C8.62 6.64 9.13 5.89 9.92 5.22C10.7 4.55 11.73 4 13 4S15.7 5.22 16.58 6.34C17 6.89 17.87 6.82 18.22 6.21L19.14 4.63C19 4.58 18.89 4.5 18.79 4.4C18.4 4 18.4 3.38 18.79 3L19.93 4.13C19.96 4.13 20 4.11 20 4.11C20.41 4.11 20.75 4.35 20.91 4.69L22 7L21 7.5L19.8 6.59Z' }, // kangaroo
];
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };

// Cada órbita: rx y ry en radios del planeta, inclinación en grados y segundos por vuelta
const ORBITS = {
  una: [{ rx: 1.75, ry: .5, tilt: -14, secs: 30, who: [0, 1, 2, 3, 4, 5] }],
  dos: [{ rx: 1.7, ry: .46, tilt: -24, secs: 30, who: [0, 2, 4] }, { rx: 1.7, ry: .46, tilt: 24, secs: 30, who: [1, 3, 5], shift: 1 / 6 }],
};

export function mountOrbit(canvas, mode = 'una') {
  if (!canvas) return;
  const scene = document.createElement('span');
  scene.className = 'planeta-escena';
  scene.setAttribute('aria-hidden', 'true');
  canvas.replaceWith(scene);
  scene.append(canvas);
  const orbits = ORBITS[mode], items = [];
  // Líneas de las órbitas: media por detrás del planeta y media por delante
  for (const side of ['back', 'front']) {
    const svg = el('svg', { viewBox: '-200 -200 400 400', class: `orbita orbita--${side}` });
    for (const o of orbits) svg.append(el('path', { d: `M${-o.rx * 100} 0A${o.rx * 100} ${o.ry * 100} 0 0 ${side === 'back' ? 1 : 0} ${o.rx * 100} 0`, transform: `rotate(${o.tilt})` }));
    scene.append(svg);
  }
  for (const o of orbits) o.who.forEach((n, i) => {
    const a = ANIMALS[n], svg = el('svg', { viewBox: '0 0 24 24', class: 'orbita-animal' });
    svg.append(el('path', { d: a.d, transform: `rotate(${a.giro} 12 12)` }));
    scene.append(svg);
    items.push({ svg, o, phase: i / o.who.length + (o.shift || 0) });
  });
  const place = t => {
    const R = canvas.offsetWidth * .45;
    for (const { svg, o, phase } of items) {
      const a = -(t / 1000 / o.secs + phase) * 2 * Math.PI, s = Math.sin(a), k = o.tilt * Math.PI / 180;
      const x = Math.cos(a) * o.rx * R, y = s * o.ry * R, near = (s + 1) / 2; // near: 1 delante, 0 detrás
      const turn = Math.max(-1, Math.min(1, s * 3.5)); // se da la vuelta en los extremos de la órbita
      svg.style.transform = `translate(-50%, -50%) translate(${(x * Math.cos(k) - y * Math.sin(k)).toFixed(2)}px, ${(x * Math.sin(k) + y * Math.cos(k)).toFixed(2)}px) rotate(${o.tilt}deg) scale(${(turn * (.72 + .42 * near)).toFixed(3)}, ${(.72 + .42 * near).toFixed(3)})`;
      svg.style.zIndex = s > 0 ? 3 : 0;
      svg.style.opacity = (.5 + .5 * near).toFixed(2);
    }
  };
  place(0);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let time = 0, last = 0;
  requestAnimationFrame(function loop(now) {
    if (!scene.isConnected) return;
    const box = scene.getBoundingClientRect();
    if (last && box.bottom > 0 && box.top < innerHeight) { time += Math.min(100, now - last); place(time); }
    last = now;
    requestAnimationFrame(loop);
  });
}
