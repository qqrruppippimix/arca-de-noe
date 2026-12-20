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

// Grupos de la portada. "id" es una pista para ir más rápido; si no coincide,
// el taxón se busca por su nombre científico en iNaturalist.
// "approx" es una cifra orientativa para la portada; dentro de cada grupo se muestra el recuento real.
export const GROUPS = [
  {
    slug: 'mamiferos', name: 'Mamíferos', approx: 6500,
    blurb: 'Pelo, leche materna y sangre caliente: del murciélago abejorro a la ballena azul.',
    taxa: [{ name: 'Mammalia', id: 40151 }],
  },
  {
    slug: 'aves', name: 'Aves', approx: 11000,
    blurb: 'Plumas, pico y huevos con cáscara: los dinosaurios que siguen volando.',
    taxa: [{ name: 'Aves', id: 3 }],
  },
  {
    slug: 'reptiles', name: 'Reptiles', approx: 12000,
    blurb: 'Escamas y huevos que no necesitan agua: lagartos, serpientes, tortugas y cocodrilos.',
    taxa: [{ name: 'Reptilia', id: 26036 }],
  },
  {
    slug: 'anfibios', name: 'Anfibios', approx: 8800,
    blurb: 'Entre dos mundos, el agua y la tierra: ranas, salamandras y cecilias.',
    taxa: [{ name: 'Amphibia', id: 20978 }],
  },
  {
    slug: 'peces', name: 'Peces', approx: 36000,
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
];
