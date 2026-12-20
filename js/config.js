// Configuración general del Arca de Noé.
// Cambia aquí los parámetros sin tocar el resto del código.

export const CONFIG = {
  locale: 'es',          // idioma de los nombres comunes en iNaturalist
  pageSize: 48,          // tarjetas por página en el catálogo
  inatSpacingMs: 1000,   // pausa mínima entre peticiones a iNaturalist (piden ~1 por segundo)
  cacheDays: 7,          // días que se guarda cada respuesta en la caché del navegador
  demo: false,          // true solo en la maqueta con datos de ejemplo
  allowNC: true,         // proyecto solo de divulgación: se admiten también fotos CC BY-NC y CC BY-NC-SA. Si algún día se monetiza, poner false
};

// Foto de la portada. Pon 'jirafas' para volver a la anterior.
export const HERO = 'amanecer';
export const HEROES = {
  amanecer: { credit: '' },
  jirafas: { credit: 'Foto: <a href="https://unsplash.com/@hendrikprinsza?utm_source=arca_de_noe&utm_medium=referral" target="_blank" rel="noopener">Hendrik Prinsloo</a> / <a href="https://unsplash.com/?utm_source=arca_de_noe&utm_medium=referral" target="_blank" rel="noopener">Unsplash</a>' },
};

// Grupos de la portada. "id" es una pista para ir más rápido; si no coincide,
// el taxón se busca por su nombre científico en iNaturalist.
// "approx" es una cifra orientativa para la portada; dentro de cada grupo se muestra el recuento real.
export const SECTIONS = [
  { slug: 'vertebrados', name: 'Vertebrados', blurb: 'Animales con columna vertebral: unas 70.000 especies.' },
  { slug: 'invertebrados', name: 'Invertebrados', blurb: 'Animales sin columna vertebral: más del 95 % de las especies conocidas.' },
];

export const GROUPS = [
  {
    section: 'vertebrados', slug: 'mamiferos', name: 'Mamíferos', approx: 6500,
    blurb: 'Pelo, leche materna y sangre caliente: del murciélago abejorro a la ballena azul.',
    taxa: [{ name: 'Mammalia', id: 40151 }],
  },
  {
    section: 'vertebrados', slug: 'aves', name: 'Aves', approx: 11000,
    blurb: 'Plumas, pico y huevos con cáscara: los dinosaurios que siguen volando.',
    taxa: [{ name: 'Aves', id: 3 }],
  },
  {
    section: 'vertebrados', slug: 'reptiles', name: 'Reptiles', approx: 12000,
    blurb: 'Escamas y huevos que no necesitan agua: lagartos, serpientes, tortugas y cocodrilos.',
    taxa: [{ name: 'Reptilia', id: 26036 }],
  },
  {
    section: 'vertebrados', slug: 'anfibios', name: 'Anfibios', approx: 8800,
    blurb: 'Entre dos mundos, el agua y la tierra: ranas, salamandras y cecilias.',
    taxa: [{ name: 'Amphibia', id: 20978 }],
  },
  {
    section: 'vertebrados', slug: 'peces', name: 'Peces', approx: 36000,
    blurb: 'El grupo más numeroso: peces óseos, tiburones, rayas, quimeras, lampreas y mixinos.',
    taxa: [
      { name: 'Actinopterygii', id: 47178 },
      { name: 'Elasmobranchii' },
      { name: 'Holocephali' },
      { name: 'Dipnoi' },
      { name: 'Coelacanthi' },
      { name: 'Petromyzonti' },
      { name: 'Myxini' },
    ],
  },
  // ---------- Invertebrados ----------
  {
    section: 'invertebrados', slug: 'insectos', name: 'Insectos', approx: 1000000,
    blurb: 'Seis patas y el cuerpo en tres partes: el grupo de animales más numeroso del planeta.',
    taxa: [{ name: 'Insecta', id: 47158 }],
  },
  {
    section: 'invertebrados', slug: 'aracnidos', name: 'Arácnidos', approx: 110000,
    blurb: 'Ocho patas: arañas, escorpiones, ácaros, garrapatas y opiliones.',
    taxa: [{ name: 'Arachnida', id: 47119 }],
  },
  {
    section: 'invertebrados', slug: 'crustaceos', name: 'Crustáceos', approx: 70000,
    blurb: 'Caparazón y antenas dobles: cangrejos, gambas, langostas, percebes y cochinillas.',
    taxa: [{ name: 'Crustacea', id: 85493 }],
  },
  {
    section: 'invertebrados', slug: 'miriapodos', name: 'Miriápodos', approx: 16000,
    blurb: 'Cuerpos largos con muchísimas patas: ciempiés y milpiés.',
    taxa: [{ name: 'Myriapoda', id: 144128 }],
  },
  {
    section: 'invertebrados', slug: 'moluscos', name: 'Moluscos', approx: 85000,
    blurb: 'Cuerpo blando, casi siempre con concha: caracoles, almejas, pulpos y calamares.',
    taxa: [{ name: 'Mollusca', id: 47115 }],
  },
  {
    section: 'invertebrados', slug: 'cnidarios', name: 'Cnidarios', approx: 11000,
    blurb: 'Células urticantes para cazar: medusas, anémonas y corales.',
    taxa: [{ name: 'Cnidaria', id: 47534 }],
  },
  {
    section: 'invertebrados', slug: 'equinodermos', name: 'Equinodermos', approx: 7000,
    blurb: 'Simetría en cinco partes y pies tubulares: estrellas, erizos y pepinos de mar.',
    taxa: [{ name: 'Echinodermata', id: 47549 }],
  },
  {
    section: 'invertebrados', slug: 'anelidos', name: 'Anélidos', approx: 22000,
    blurb: 'Gusanos de cuerpo dividido en anillos: lombrices, sanguijuelas y gusanos marinos.',
    taxa: [{ name: 'Annelida', id: 47491 }],
  },
  {
    section: 'invertebrados', slug: 'esponjas', name: 'Esponjas', approx: 9000,
    blurb: 'Los animales más sencillos: sin órganos, filtran el agua para alimentarse.',
    taxa: [{ name: 'Porifera', id: 48824 }],
  },
];

// Órdenes de mamíferos vivos, para seguir qué partes del árbol de la vida tienen ya ficha propia.
export const TREE = [
  {
    grupo: 'mamiferos', titulo: 'Órdenes de mamíferos',
    ordenes: [
      ['Monotremata', 'Monotremas'], ['Didelphimorphia', 'Zarigüeyas'], ['Paucituberculata', 'Ratones marsupiales'],
      ['Microbiotheria', 'Monitos del monte'], ['Dasyuromorphia', 'Dasiuromorfos'], ['Notoryctemorphia', 'Topos marsupiales'],
      ['Peramelemorphia', 'Bandicuts y bilbis'], ['Diprotodontia', 'Canguros, koalas y wombats'], ['Afrosoricida', 'Tenrecs y topos dorados'],
      ['Macroscelidea', 'Musarañas elefante'], ['Tubulidentata', 'Cerdo hormiguero'], ['Hyracoidea', 'Damanes'],
      ['Proboscidea', 'Elefantes'], ['Sirenia', 'Manatíes y dugongos'], ['Cingulata', 'Armadillos'],
      ['Pilosa', 'Osos hormigueros y perezosos'], ['Scandentia', 'Tupayas'], ['Dermoptera', 'Colugos'],
      ['Primates', 'Primates'], ['Rodentia', 'Roedores'], ['Lagomorpha', 'Conejos, liebres y picas'],
      ['Eulipotyphla', 'Erizos, topos y musarañas'], ['Chiroptera', 'Murciélagos'], ['Pholidota', 'Pangolines'],
      ['Carnivora', 'Carnívoros'], ['Perissodactyla', 'Caballos, rinocerontes y tapires'], ['Artiodactyla', 'Ungulados de dedos pares y cetáceos'],
    ],
  },
];

// Posición del primer género de cada letra en el Catalogue of Life (169.289 géneros de animales,
// calculado el 20-12-2026). La web la usa como punto de partida y la ajusta si ha cambiado.
export const LETTER_INDEX = {
  A: 0, B: 17274, C: 24207, D: 40821, E: 47726, F: 56205, G: 58508, H: 63514, I: 71272,
  J: 74146, K: 75128, L: 77730, M: 85324, N: 97625, O: 104568, P: 109635, Q: 134971,
  R: 135339, S: 139610, T: 152495, U: 162444, V: 163575, W: 165306, X: 166235, Y: 167478, Z: 167963,
};
