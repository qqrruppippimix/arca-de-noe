// Menú lateral con información del proyecto: se abre desde el botón ☰ de la cabecera
// o desde cualquier elemento con el atributo data-open-drawer (p. ej. el botón de la portada).
const drawer = document.getElementById('drawer');
const veil = document.getElementById('drawer-veil');
const btn = document.getElementById('menu-btn');
const close = document.getElementById('drawer-close');
let lastFocus = null;

function open() {
  lastFocus = document.activeElement;
  veil.hidden = false;
  drawer.inert = false;
  drawer.setAttribute('aria-hidden', 'false');
  btn.setAttribute('aria-expanded', 'true');
  document.body.classList.add('drawer-open');
  requestAnimationFrame(() => { veil.classList.add('on'); drawer.classList.add('on'); });
  setTimeout(() => close.focus(), 50);
}

function shut() {
  if (!drawer.classList.contains('on')) return;
  veil.classList.remove('on');
  drawer.classList.remove('on');
  drawer.inert = true;
  drawer.setAttribute('aria-hidden', 'true');
  btn.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('drawer-open');
  setTimeout(() => { veil.hidden = true; }, 320);
  lastFocus?.focus?.();
}

btn.addEventListener('click', () => drawer.classList.contains('on') ? shut() : open());
close.addEventListener('click', shut);
veil.addEventListener('click', shut);
document.addEventListener('keydown', e => { if (e.key === 'Escape') shut(); });
document.addEventListener('click', e => { if (e.target.closest('[data-open-drawer]')) open(); });
drawer.addEventListener('click', e => { if (e.target.closest('.drawer-nav a')) shut(); });

// Cabecera transparente en la portada
const top = document.querySelector('.top');
const setH = () => document.documentElement.style.setProperty('--top-h', top.offsetHeight + 'px');
new ResizeObserver(setH).observe(top);
const isHome = () => !location.hash || location.hash === '#' || location.hash === '#/';
const onScroll = () => top.classList.toggle('scrolled', scrollY > 30);
const onRoute = () => { top.classList.toggle('clear', isHome()); onScroll(); setH(); };
addEventListener('scroll', onScroll, { passive: true });
addEventListener('hashchange', onRoute);
onRoute();
