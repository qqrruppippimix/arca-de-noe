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

// Foto de la portada. Opciones: 'collage' (fotos reales), 'amanecer' (ilustración retocada) o 'jirafas'.
export const HERO = 'collage';
const U = (u, n) => `<a href="https://unsplash.com/@${u}?utm_source=arca_de_noe&utm_medium=referral" target="_blank" rel="noopener">${n}</a>`;
export const HEROES = {
  collage: {
    // Fotos de Unsplash (licencia Unsplash). img = id de la foto en images.unsplash.com; pos = encuadre; recorte = opcional, otro tamaño de recorte.
    photos: [
      { img: '1585468274952-66591eb14165', pos: '50% 35%', alt: 'León',          u: 'ingo231177',        n: 'Ingo Stiller' },
      { img: '1738701243287-df5b46011c2f', pos: '51% 50%', alt: 'Jirafa',        u: 'mmvisualstories',   n: 'Mustafa Masetic', recorte: 'fit=crop&w=900&h=600' },
      { img: '1452570053594-1b985d6ea890', pos: '50% 30%', alt: 'Guacamayo',     u: 'imandrewpons',      n: 'Andrew Pons' },
      { img: '1568430328012-21ed450453ea', pos: '50% 50%', alt: 'Ballena jorobada', u: 'toddcravens',    n: 'Todd Cravens' },
      { img: '1550853123-b81beb0b1449',    pos: '82% 50%', alt: 'Rana de ojos rojos', u: 'zmachacek',    n: 'Zdeněk Macháček' },
      { img: '1437622368342-7a3d73a34c8f', pos: '50% 50%', alt: 'Tortuga marina', u: 'wexor',            n: 'Wexor Tmg' },
      { img: '1544552866-d3ed42536cfd',    pos: '50% 50%', alt: 'Pez payaso',    u: 'sebaspenalambarri', n: 'Sebastian Pena Lambarri' },
      { img: '1484704193309-27eaa53936a7', pos: '30% 50%', alt: 'Mariposa monarca', u: 'kris_ricepees', n: 'Gary Bendig' },
    ],
  },
  amanecer: { credit: '' },
  jirafas: { credit: 'Foto: <a href="https://unsplash.com/@hendrikprinsza?utm_source=arca_de_noe&utm_medium=referral" target="_blank" rel="noopener">Hendrik Prinsloo</a> / <a href="https://unsplash.com/?utm_source=arca_de_noe&utm_medium=referral" target="_blank" rel="noopener">Unsplash</a>' },
};
HEROES.collage.credit = 'Fotos: ' + HEROES.collage.photos.map(p => U(p.u, p.n)).join(', ') + ' / <a href="https://unsplash.com/?utm_source=arca_de_noe&utm_medium=referral" target="_blank" rel="noopener">Unsplash</a>';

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

// Fichas que se pueden ver en cada grupo (especies en iNaturalist, 22-12-2026). Se muestran al momento
// en la portada y en Progreso; la página de Progreso las actualiza después en vivo.
export const FICHAS_TOTALES = {
  mamiferos: 6880, aves: 11387, reptiles: 12687, anfibios: 9034, peces: 37318,
  insectos: 518576, aracnidos: 69940, crustaceos: 21509, miriapodos: 5598, moluscos: 50996,
  cnidarios: 4442, equinodermos: 7094, anelidos: 5055, esponjas: 2380,
};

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
  {
    grupo: 'aves', titulo: 'Órdenes de aves',
    ordenes: [
      ['Struthioniformes', 'Avestruces'], ['Rheiformes', 'Ñandúes'], ['Tinamiformes', 'Tinamúes'], ['Casuariiformes', 'Casuarios y emús'],
      ['Apterygiformes', 'Kiwis'], ['Galliformes', 'Gallináceas'], ['Anseriformes', 'Patos, gansos y cisnes'], ['Phoenicopteriformes', 'Flamencos'],
      ['Podicipediformes', 'Zampullines y somormujos'], ['Columbiformes', 'Palomas y tórtolas'], ['Mesitornithiformes', 'Mesitos'], ['Pterocliformes', 'Gangas'],
      ['Caprimulgiformes', 'Chotacabras'], ['Nyctibiiformes', 'Nictibios'], ['Steatornithiformes', 'Guácharo'], ['Podargiformes', 'Podargos'],
      ['Aegotheliformes', 'Egotelos'], ['Apodiformes', 'Vencejos y colibríes'], ['Otidiformes', 'Avutardas'], ['Musophagiformes', 'Turacos'],
      ['Cuculiformes', 'Cucos'], ['Opisthocomiformes', 'Hoacín'], ['Gruiformes', 'Grullas, rascones y fochas'], ['Charadriiformes', 'Limícolas, gaviotas y álcidos'],
      ['Eurypygiformes', 'Tigana y kagú'], ['Phaethontiformes', 'Rabijuncos'], ['Gaviiformes', 'Colimbos'], ['Sphenisciformes', 'Pingüinos'],
      ['Procellariiformes', 'Albatros, petreles y pardelas'], ['Ciconiiformes', 'Cigüeñas'], ['Suliformes', 'Alcatraces, cormoranes y rabihorcados'], ['Pelecaniformes', 'Pelícanos, garzas e ibis'],
      ['Cathartiformes', 'Buitres del Nuevo Mundo'], ['Accipitriformes', 'Águilas, buitres y gavilanes'], ['Strigiformes', 'Búhos y lechuzas'], ['Coliiformes', 'Pájaros ratón'],
      ['Leptosomiformes', 'Curol'], ['Trogoniformes', 'Trogones y quetzales'], ['Bucerotiformes', 'Cálaos y abubillas'], ['Coraciiformes', 'Martines pescadores, abejarucos y carracas'],
      ['Piciformes', 'Pájaros carpinteros y tucanes'], ['Cariamiformes', 'Chuñas'], ['Falconiformes', 'Halcones y caracaras'], ['Psittaciformes', 'Loros'],
      ['Passeriformes', 'Pájaros (paseriformes)'],
    ],
  },
  {
    grupo: 'reptiles', titulo: 'Órdenes de reptiles',
    ordenes: [
      ['Testudines', 'Tortugas'], ['Crocodylia', 'Cocodrilos y aligátores'], ['Rhynchocephalia', 'Tuátara'], ['Squamata', 'Lagartos y serpientes'],
    ],
  },
  {
    grupo: 'anfibios', titulo: 'Órdenes de anfibios',
    ordenes: [
      ['Anura', 'Ranas y sapos'], ['Caudata', 'Salamandras y tritones'], ['Gymnophiona', 'Cecilias'],
    ],
  },  {
    grupo: 'peces', titulo: 'Órdenes de peces',
    ordenes: [
      ['Myxiniformes', 'Mixinos'], ['Petromyzontiformes', 'Lampreas'], ['Chimaeriformes', 'Quimeras'],
      ['Hexanchiformes', 'Tiburones de seis y siete branquias'], ['Echinorhiniformes', 'Tiburones de clavos'], ['Squaliformes', 'Mielgas, tollos y tiburones de profundidad'],
      ['Squatiniformes', 'Angelotes'], ['Pristiophoriformes', 'Tiburones sierra'], ['Heterodontiformes', 'Tiburones cornudos'],
      ['Orectolobiformes', 'Tiburones alfombra y tiburón ballena'], ['Lamniformes', 'Tiburón blanco, marrajos y peregrinos'], ['Carcharhiniformes', 'Tintoreras, martillos y pintarrojas'],
      ['Torpediniformes', 'Torpedos'], ['Rhinopristiformes', 'Peces sierra y peces guitarra'], ['Rajiformes', 'Rayas'],
      ['Myliobatiformes', 'Pastinacas, águilas marinas y mantas'], ['Coelacanthiformes', 'Celacantos'], ['Ceratodontiformes', 'Peces pulmonados'],
      ['Polypteriformes', 'Bichires'], ['Acipenseriformes', 'Esturiones y peces espátula'], ['Lepisosteiformes', 'Catanes'],
      ['Amiiformes', 'Amia'], ['Elopiformes', 'Tarpones'], ['Albuliformes', 'Macabíes'],
      ['Notacanthiformes', 'Anguilas espinosas'], ['Anguilliformes', 'Anguilas, congrios y morenas'], ['Hiodontiformes', 'Ojos de luna'],
      ['Osteoglossiformes', 'Arawanas, pirarucú y peces elefante'], ['Clupeiformes', 'Sardinas, boquerones y arenques'], ['Gonorynchiformes', 'Sabalotes'],
      ['Cypriniformes', 'Carpas, barbos y afines'], ['Characiformes', 'Pirañas y tetras'], ['Gymnotiformes', 'Peces cuchillo y anguila eléctrica'],
      ['Siluriformes', 'Siluros, bagres y peces gato'], ['Lepidogalaxiiformes', 'Galáxido salamandra'], ['Argentiniformes', 'Pejerreyes de altura'],
      ['Alepocephaliformes', 'Cabezas lisas'], ['Galaxiiformes', 'Galáxidos'], ['Osmeriformes', 'Eperlanos'],
      ['Salmoniformes', 'Salmones y truchas'], ['Stomiiformes', 'Peces dragón y peces hacha'], ['Aulopiformes', 'Peces lagarto'],
      ['Myctophiformes', 'Peces linterna'], ['Ateleopodiformes', 'Ateleópodos'], ['Lampriformes', 'Opahs y peces remo'],
      ['Percopsiformes', 'Percas pirata y peces de las cavernas'], ['Zeiformes', 'Peces de San Pedro'], ['Polymixiiformes', 'Barbudos'],
      ['Gadiformes', 'Bacalaos, merluzas y abadejos'], ['Trachichthyiformes', 'Peces reloj'], ['Beryciformes', 'Alfonsinos'],
      ['Ophidiiformes', 'Brótulas'], ['Batrachoidiformes', 'Peces sapo'], ['Gobiiformes', 'Gobios'],
      ['Scombriformes', 'Atunes, bonitos y caballas'], ['Syngnathiformes', 'Caballitos de mar y peces pipa'], ['Synbranchiformes', 'Anguilas de pantano'],
      ['Anabantiformes', 'Gouramis y peces cabeza de serpiente'], ['Carangiformes', 'Jureles, peces espada y peces planos'], ['Cichliformes', 'Cíclidos'],
      ['Atheriniformes', 'Pejerreyes'], ['Beloniformes', 'Peces voladores y agujas'], ['Cyprinodontiformes', 'Killis, guppis y fartets'],
      ['Mugiliformes', 'Lisas y mújoles'], ['Blenniiformes', 'Blenios y peces payaso'], ['Labriformes', 'Budiones, doncellas y peces loro'],
      ['Acanthuriformes', 'Peces cirujano, peces mariposa y corvinas'], ['Centrarchiformes', 'Peces sol y percas americanas'], ['Perciformes', 'Percas, meros y peces escorpión'],
      ['Acropomatiformes', 'Farolitos y afines'], ['Lophiiformes', 'Rapes y peces pescador'], ['Tetraodontiformes', 'Peces globo y peces luna'],
    ],
  },
  {
    grupo: 'insectos', titulo: 'Órdenes de insectos',
    ordenes: [
      ['Archaeognatha', 'Saltarines de las rocas'], ['Zygentoma', 'Pececillos de plata'], ['Ephemeroptera', 'Efímeras'],
      ['Odonata', 'Libélulas y caballitos del diablo'], ['Plecoptera', 'Plecópteros'], ['Embioptera', 'Embiópteros'],
      ['Zoraptera', 'Zorápteros'], ['Dermaptera', 'Tijeretas'], ['Orthoptera', 'Saltamontes, grillos y langostas'],
      ['Phasmida', 'Insectos palo e insectos hoja'], ['Notoptera', 'Grilloblátidos'], ['Mantodea', 'Mantis'],
      ['Blattodea', 'Cucarachas y termitas'], ['Psocodea', 'Piojos y psócidos'], ['Thysanoptera', 'Trips'],
      ['Hemiptera', 'Chinches, pulgones y cigarras'], ['Hymenoptera', 'Abejas, avispas y hormigas'], ['Raphidioptera', 'Moscas serpiente'],
      ['Megaloptera', 'Megalópteros'], ['Neuroptera', 'Crisopas y hormigas león'], ['Coleoptera', 'Escarabajos'],
      ['Strepsiptera', 'Estrepsípteros'], ['Trichoptera', 'Frigáneas'], ['Lepidoptera', 'Mariposas y polillas'],
      ['Diptera', 'Moscas y mosquitos'], ['Siphonaptera', 'Pulgas'], ['Mecoptera', 'Moscas escorpión'],
    ],
  },
  {
    grupo: 'aracnidos', titulo: 'Órdenes de arácnidos',
    ordenes: [
      ['Araneae', 'Arañas'], ['Scorpiones', 'Escorpiones'], ['Opiliones', 'Opiliones o segadores'],
      ['Pseudoscorpiones', 'Pseudoescorpiones'], ['Solifugae', 'Solífugos'], ['Amblypygi', 'Amblipigios'],
      ['Uropygi', 'Vinagrillos'], ['Schizomida', 'Esquizómidos'], ['Ricinulei', 'Ricinúlidos'],
      ['Palpigradi', 'Palpígrados'], ['Ixodida', 'Garrapatas'], ['Mesostigmata', 'Ácaros mesostigmados'],
      ['Holothyrida', 'Holotíridos'], ['Opilioacarida', 'Opilioácaros'], ['Trombidiformes', 'Ácaros trombidiformes'],
      ['Sarcoptiformes', 'Ácaros sarcoptiformes'],
    ],
  },
  {
    grupo: 'crustaceos', titulo: 'Órdenes de crustáceos',
    ordenes: [
      ['Decapoda', 'Cangrejos, gambas y langostas'], ['Euphausiacea', 'Kril'], ['Stomatopoda', 'Galeras y camarones mantis'],
      ['Isopoda', 'Cochinillas e isópodos'], ['Amphipoda', 'Anfípodos'], ['Mysida', 'Mísidos'],
      ['Lophogastrida', 'Lofogástridos'], ['Cumacea', 'Cumáceos'], ['Tanaidacea', 'Tanaidáceos'],
      ['Anaspidacea', 'Anaspidáceos'], ['Leptostraca', 'Leptostráceos'], ['Balanomorpha', 'Bellotas de mar'],
      ['Pollicipedomorpha', 'Percebes'], ['Scalpellomorpha', 'Anatifas'], ['Calanticomorpha', 'Calanticomorfos'],
      ['Verrucomorpha', 'Verrucomorfos'], ['Iblomorpha', 'Iblomorfos'], ['Calanoida', 'Copépodos calanoides'],
      ['Cyclopoida', 'Copépodos ciclopoides'], ['Harpacticoida', 'Copépodos harpacticoides'], ['Siphonostomatoida', 'Copépodos parásitos'],
      ['Monstrilloida', 'Monstriloides'], ['Arguloida', 'Piojos de los peces'], ['Podocopida', 'Ostrácodos podocópidos'],
      ['Myodocopida', 'Ostrácodos miodocópidos'], ['Anostraca', 'Artemias y camarones duende'], ['Notostraca', 'Triops'],
      ['Spinicaudata', 'Camarones almeja'], ['Laevicaudata', 'Camarones almeja lisos'], ['Cyclestherida', 'Ciclestéridos'],
      ['Anomopoda', 'Pulgas de agua'], ['Ctenopoda', 'Ctenópodos'], ['Onychopoda', 'Onicópodos'],
      ['Haplopoda', 'Haplópodos'], ['Nectiopoda', 'Remípedos'],
    ],
  },
  {
    grupo: 'miriapodos', titulo: 'Órdenes de miriápodos',
    ordenes: [
      ['Scolopendromorpha', 'Escolopendras'], ['Lithobiomorpha', 'Litobios'], ['Scutigeromorpha', 'Escutígeras'],
      ['Geophilomorpha', 'Geofilomorfos'], ['Craterostigmomorpha', 'Ciempiés de Tasmania y Nueva Zelanda'], ['Polyxenida', 'Milpiés de cerdas'],
      ['Glomerida', 'Milpiés bola'], ['Sphaerotheriida', 'Milpiés bola gigantes'], ['Glomeridesmida', 'Glomeridésmidos'],
      ['Polydesmida', 'Polidésmidos'], ['Chordeumatida', 'Cordeumátidos'], ['Callipodida', 'Calipódidos'],
      ['Julida', 'Júlidos'], ['Spirobolida', 'Espirobólidos'], ['Spirostreptida', 'Espirostréptidos'],
      ['Stemmiulida', 'Estemiúlidos'], ['Platydesmida', 'Platidésmidos'], ['Polyzoniida', 'Polizónidos'],
      ['Siphonocryptida', 'Sifonocríptidos'], ['Siphonophorida', 'Sifonofóridos'], ['Tetramerocerata', 'Paurópodos'],
    ],
  },
  {
    grupo: 'moluscos', titulo: 'Órdenes de moluscos',
    ordenes: [
      ['Chaetodermatida', 'Caudofoveados'], ['Lepidopleurida', 'Quitones lepidopleúridos'], ['Callochitonida', 'Quitones calloquitónidos'],
      ['Chitonida', 'Quitones'], ['Neopilinida', 'Monoplacóforos'], ['Dentaliida', 'Colmillos de mar'],
      ['Gadilida', 'Colmillos de mar gadílidos'], ['Nuculida', 'Nueces de mar'], ['Nuculanida', 'Nuculánidos'],
      ['Solemyida', 'Almejas toldo'], ['Mytilida', 'Mejillones'], ['Arcida', 'Arcas'],
      ['Pectinida', 'Vieiras y volandeiras'], ['Limida', 'Limas'], ['Ostreida', 'Ostras y nacras'],
      ['Trigoniida', 'Trigonias'], ['Unionida', 'Náyades de agua dulce'], ['Carditida', 'Cárditas y astartes'],
      ['Lucinida', 'Lucinas'], ['Galeommatida', 'Galeomátidos'], ['Sphaeriida', 'Almejitas de agua dulce'],
      ['Venerida', 'Almejas y chirlas'], ['Cardiida', 'Berberechos y almejas gigantes'], ['Gastrochaenida', 'Almejas perforadoras'],
      ['Myida', 'Almejas de arena y bromas'], ['Adapedonta', 'Navajas y panopeas'], ['Patellida', 'Lapas'],
      ['Nacellida', 'Lapas nacélidas'], ['Cocculinida', 'Lapas de las profundidades'], ['Pleurotomariida', 'Pleurotomarias'],
      ['Lepetellida', 'Orejas de mar y lapas agujereadas'], ['Seguenziida', 'Seguénzidos'], ['Trochida', 'Peonzas y turbantes'],
      ['Neomphalida', 'Caracoles de fuentes hidrotermales'], ['Cycloneritida', 'Neritas'], ['Architaenioglossa', 'Caracoles manzana y vivíparos'],
      ['Littorinimorpha', 'Bígaros, porcelanas y caracolas'], ['Neogastropoda', 'Conos, múrices y buccinos'], ['Cephalaspidea', 'Cefalaspídeos'],
      ['Runcinida', 'Runcínidos'], ['Pteropoda', 'Mariposas de mar'], ['Aplysiida', 'Liebres de mar'],
      ['Umbraculida', 'Umbráculos'], ['Pleurobranchida', 'Pleurobranquios'], ['Nudibranchia', 'Nudibranquios'],
      ['Siphonariida', 'Falsas lapas'], ['Ellobiida', 'Caracoles de marisma'], ['Systellommatophora', 'Babosas sin concha que respiran aire'],
      ['Stylommatophora', 'Caracoles y babosas terrestres'], ['Nautilida', 'Nautilos'], ['Octopoda', 'Pulpos'],
      ['Vampyromorpha', 'Calamar vampiro'], ['Sepiida', 'Sepias'], ['Sepiolida', 'Sepiolas'],
      ['Spirulida', 'Espírula'], ['Idiosepida', 'Calamares pigmeos'], ['Myopsida', 'Calamares costeros'],
      ['Oegopsida', 'Calamares oceánicos'], ['Bathyteuthida', 'Calamares abisales'],
    ],
  },
  {
    grupo: 'cnidarios', titulo: 'Órdenes de cnidarios',
    ordenes: [
      ['Actiniaria', 'Anémonas de mar'], ['Corallimorpharia', 'Coralimorfarios'], ['Scleractinia', 'Corales duros'],
      ['Zoantharia', 'Zoantídeos'], ['Antipatharia', 'Corales negros'], ['Spirularia', 'Ceriantos'],
      ['Penicillaria', 'Ceriantos penicilarios'], ['Malacalcyonacea', 'Gorgonias y corales blandos'], ['Scleralcyonacea', 'Coral rojo y plumas de mar'],
      ['Coronatae', 'Medusas coronadas'], ['Semaeostomeae', 'Medusas semeóstomas'], ['Rhizostomeae', 'Medusas rizóstomas'],
      ['Stauromedusae', 'Medusas pedunculadas'], ['Carybdeida', 'Cubomedusas'], ['Chirodropida', 'Avispas de mar'],
      ['Anthoathecata', 'Hidras e hidroides atecados'], ['Leptothecata', 'Hidroides tecados'], ['Siphonophorae', 'Sifonóforos'],
      ['Limnomedusae', 'Limnomedusas'], ['Trachymedusae', 'Traquimedusas'], ['Narcomedusae', 'Narcomedusas'],
      ['Actinulida', 'Actinúlidos'], ['Polypodiidea', 'Polipodio'], ['Bivalvulida', 'Mixozoos bivalvos'],
      ['Multivalvulida', 'Mixozoos multivalvos'],
    ],
  },
  {
    grupo: 'equinodermos', titulo: 'Órdenes de equinodermos',
    ordenes: [
      ['Comatulida', 'Comátulas'], ['Isocrinida', 'Lirios de mar con tallo'], ['Cyrtocrinida', 'Crinoideos cirtocrínidos'],
      ['Hyocrinida', 'Lirios de mar abisales'], ['Forcipulatida', 'Estrellas forcipuladas'], ['Valvatida', 'Estrellas valvátidas'],
      ['Spinulosida', 'Estrellas espinulosas'], ['Paxillosida', 'Estrellas de arena'], ['Velatida', 'Estrellas veladas'],
      ['Brisingida', 'Estrellas brisíngidas'], ['Peripodida', 'Margaritas de mar'], ['Amphilepidida', 'Ofiuras anfilepídidas'],
      ['Ophiacanthida', 'Ofiuras ofiacántidas'], ['Euryalida', 'Estrellas cesta'], ['Ophiurida', 'Ofiuras ofiúridas'],
      ['Ophioscolecida', 'Ofiuras gelatinosas'], ['Ophioleucida', 'Ofiuras ofioleúcidas'], ['Cidaroida', 'Erizos lápiz'],
      ['Echinothurioida', 'Erizos de caparazón blando'], ['Diadematoida', 'Erizos de espinas largas'], ['Aspidodiadematoida', 'Erizos aspidodiademátidos'],
      ['Micropygoida', 'Erizos micropígidos'], ['Pedinoida', 'Erizos pedínidos'], ['Salenioida', 'Erizos salénidos'],
      ['Arbacioida', 'Erizos arbácidos'], ['Stomopneustoida', 'Erizos excavadores'], ['Camarodonta', 'Erizos comunes'],
      ['Echinoneoida', 'Erizos de boca redonda'], ['Echinolampadacea', 'Dólares de arena y afines'], ['Clypeasteroida', 'Galletas de mar'],
      ['Holasteroida', 'Erizos abisales'], ['Spatangoida', 'Erizos corazón'], ['Holothuriida', 'Holoturias'],
      ['Synallactida', 'Holoturias sinaláctidas'], ['Dendrochirotida', 'Pepinos de mar filtradores'], ['Apodida', 'Pepinos de mar sin pies'],
      ['Molpadida', 'Pepinos de mar con cola'], ['Elasipodida', 'Pepinos de mar abisales'], ['Persiculida', 'Pepinos de mar persicúlidos'],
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
