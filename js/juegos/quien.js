// Animales de «¿Quién soy?». Las fotos van desenfocadas y ampliadas, así que aquí no se usan licencias «sin obra derivada» (ND).
// Reutiliza las de js/juegos/animales.js que lo permiten y añade las de FOTOS, con el mismo formato:
// id de iNaturalist | nombre | nombre científico | foto | autor | licencia | dato
import { ANIMALES } from './animales.js?v=20261225d';

const FOTOS = `
41964|León|Panthera leo|283643308/medium.jpeg|cirolana|CC BY-NC|Vive en grupos llamados manadas, algo raro entre los felinos.
43694|Elefante africano|Loxodonta africana|25191638/medium.jpg|eslone|CC BY-NC|Su trompa no tiene huesos y con ella puede coger objetos muy pequeños.
43617|Lémur de cola anillada|Lemur catta|108866501/medium.jpeg|Linda Reinhold|CC BY-NC|En libertad solo vive en Madagascar.
1204|Pavo real|Pavo cristatus|70910408/medium.jpg|Becky Matsubara|CC BY|Sus largas plumas se caen y crecen de nuevo cada año.
35342|Iguana verde|Iguana iguana|19063248/medium.jpeg|Richard Stovall|CC BY|Puede soltar la cola para escapar y luego le vuelve a crecer.
26777|Ajolote|Ambystoma mexicanum|225927301/medium.jpeg|fbarry591|CC BY-NC|Puede regenerar patas enteras.
49315|Pulpo común|Octopus vulgaris|215505229/medium.jpg|jjulio2000|CC BY-NC|Tiene tres corazones y la sangre azul.
42048|Lobo|Canis lupus|43410580/medium.jpg|Brian Starzomski|CC BY-NC|Es el antepasado del perro.
41641|Oso pardo|Ursus arctos|1491897/medium.jpg|Donna Pomeroy|CC BY-NC|En invierno puede pasar meses en su osera sin comer ni beber.
42149|Hipopótamo|Hippopotamus amphibius|294638919/medium.jpeg|Michael Barth|CC BY-NC|Sus parientes vivos más cercanos son las ballenas y los delfines.
43348|Rinoceronte blanco|Ceratotherium simum|57287523/medium.jpg|janaohrner|CC BY-NC|Sus cuernos son de queratina, como tus uñas.
68790|Gorila oriental|Gorilla beringei|109860139/medium.jpg|Ebobo|CC BY-NC|Cada noche se prepara un nido nuevo para dormir.
43793|Castor europeo|Castor fiber|120665558/medium.jpg|Nicolás Tamargo|CC0|Sus dientes delanteros no dejan nunca de crecer.
1453439|Canguro rojo|Osphranter rufus|421439439/medium.jpg|Ben Zeeman|CC BY-NC|Al nacer, su cría es del tamaño de una alubia.
43236|Ornitorrinco|Ornithorhynchus anatinus|430934363/medium.jpeg|Alec Karcz|CC BY-NC|Es mamífero, pero pone huevos.
41943|Suricata|Suricata suricatta|626719914/medium.jpg|魔笛|CC BY-NC|Mientras el grupo busca comida, uno se queda vigilando de pie.
47075|Armadillo de nueve bandas|Dasypus novemcinctus|535235217/medium.jpg|Martin Klippel|CC BY-NC|Casi siempre tiene cuatrillizos idénticos.
42134|Jabalí|Sus scrofa|30500419/medium.jpg|budak|CC BY-NC|Sus crías nacen con rayas y se llaman jabatos o rayones.
41955|Guepardo|Acinonyx jubatus|57582224/medium.jpg|Irene Domhoff|CC BY-NC|Es el animal terrestre más rápido en distancias cortas, y no ruge: ronronea.
41521|Orca|Orcinus orca|223550594/medium.jpg|Sherry Kirkvold|CC BY-NC|Aunque la llaman ballena asesina, es el delfín más grande del mundo.
41566|Ballena jorobada|Megaptera novaeangliae|257050260/medium.jpg|José Antonio Linage Espinosa|CC BY-NC|Los machos cantan canciones largas que cambian con los años.
204113|Ciervo común|Cervus elaphus|25186445/medium.jpg|Jon J. Laysell|CC BY-NC|El macho pierde la cornamenta cada año y le crece otra.
81542|Dromedario|Camelus dromedarius|70717528/medium.jpg|Philipp Salzgeber|CC BY-NC|En la joroba no guarda agua, sino grasa.
41886|Hiena manchada|Crocuta crocuta|607418898/medium.jpg|Liaka ac|CC BY-SA|En sus clanes mandan las hembras.
43582|Orangután de Borneo|Pongo pygmaeus|62662319/medium.jpeg|Pirataber|CC BY|Su nombre viene del malayo y significa «persona del bosque».
41850|Nutria europea|Lutra lutra|256479797/medium.jpeg|nachoperez|CC BY-NC|Su pelo es tan denso que el agua casi no le llega a la piel.
41766|Morsa|Odobenus rosmarus|218134551/medium.jpg|jfavery|CC BY-NC|Usa los colmillos para ayudarse a salir del agua sobre el hielo.
42199|Reno|Rangifer tarandus|86057375/medium.jpg|Bering Land Bridge National Preserve|CC BY|Es el único cérvido en el que las hembras también suelen llevar cuernos.
855297|Tejón europeo|Meles meles|53653140/medium.jpg|Paul Bowyer|CC BY-NC|Sus madrigueras pasan de una generación a otra.
20526|Avestruz|Struthio camelus|28996791/medium.jpg|Alex|CC BY-NC|Es el ave más grande del mundo y la única con dos dedos en cada pata.
4733|Cigüeña blanca|Ciconia ciconia|62738914/medium.jpg|cotallononocot|CC BY-NC|Apenas tiene voz: se comunica castañeteando el pico.
18793|Tucán toco|Ramphastos toco|63281117/medium.jpg|Paul Steeves|CC BY-NC|Su enorme pico pesa muy poco y le ayuda a perder calor.
20445|Lechuza común|Tyto alba|163607771/medium.jpg|Wade Tregaskis|CC BY-NC|Su cara en forma de corazón dirige el sonido hacia los oídos.
4647|Halcón peregrino|Falco peregrinus|17316283/medium.jpeg|Shirley Zundell|CC BY|En picado supera los 300 kilómetros por hora: es el animal más rápido.
13094|Petirrojo europeo|Erithacus rubecula|591732718/medium.jpg|Arjan Haverkamp|CC BY|También canta en invierno, y las hembras lo hacen igual que los machos.
2191|Abejaruco europeo|Merops apiaster|70043412/medium.jpeg|brugorraiztelefonicanet|CC BY-NC|Antes de tragarse una abeja, la frota contra una rama para quitarle el aguijón.
144594|Búho nival|Bubo scandiacus|250238753/medium.jpg|christrent|CC BY-NC|Caza también de día, porque en el verano ártico no se hace de noche.
5379|Quebrantahuesos|Gypaetus barbatus|277408147/medium.jpg|petermcintyre|CC BY-NC|Deja caer los huesos desde lo alto para romperlos contra las rocas.
4747|Cóndor andino|Vultur gryphus|673373595/medium.jpg|Leandro Rezende|CC BY-NC|Puede planear durante horas sin batir apenas las alas.
39449|Dragón de Komodo|Varanus komodoensis|1892238/medium.jpg|M. Ewell Young|CC BY-NC|Es el lagarto más grande del mundo y su mordedura es venenosa.
341972|Cocodrilo del Nilo|Crocodylus niloticus|107731664/medium.jpg|miwi|CC BY-NC|La madre lleva a las crías hasta el agua dentro de la boca.
539452|Tortuga gigante de las Galápagos|Chelonoidis niger|37748207/medium.jpg|John G. Phillips|CC BY|Puede vivir más de cien años.
31519|Diablo espinoso|Moloch horridus|28793191/medium.jpg|David Spencer Muirhead|CC BY-NC|Recoge el agua con la piel: corre entre las escamas hasta la boca.
30472|Cobra real|Ophiophagus hannah|266975128/medium.jpg|Puttaraju Kenchappa|CC BY-NC|Es la serpiente venenosa más larga del mundo y construye un nido para sus huevos.
73972|Lagarto ocelado|Timon lepidus|3930444/medium.jpg|J. Gállego|CC BY-NC-SA|Es uno de los lagartos más grandes de Europa y tiene manchas azules en los costados.
134693|Sapo común|Bufo spinosus|434564884/medium.jpeg|Gerard|CC BY-NC|Cada primavera vuelve a la charca donde nació.
27832|Gallipato|Pleurodeles waltl|38262398/medium.jpeg|franciscodocampo|CC BY|Si lo atacan, saca las puntas de las costillas a través de la piel.
50873|Tiburón blanco|Carcharodon carcharias|145303/medium.jpg|Ken Bondy|CC BY-NC-SA|Cambia de dientes toda la vida: gasta miles.
52188|Tiburón ballena|Rhincodon typus|151593991/medium.jpg|Bert Klangpremchitt|CC BY-NC|Es el pez más grande del mundo, y es inofensivo.
49601|Pez luna|Mola mola|205013907/medium.jpg|Craig Callender|CC BY-NC|Se tumba de lado en la superficie para calentarse al sol.
55387|Lucio europeo|Esox lucius|52509343/medium.jpg|Dirk Godlinski|CC BY-SA|Espera inmóvil entre las plantas y ataca de golpe.
623966|Mantarraya gigante|Mobula birostris|33852153/medium.jpg|Programa Marino del Golfo de California|CC BY-NC|Tiene uno de los cerebros más grandes entre los peces.
47219|Abeja de la miel|Apis mellifera|389898647/medium.jpeg|Lê Thanh Hoa|CC BY-NC|Baila para contar a sus compañeras dónde están las flores.
61749|Ciervo volante|Lucanus cervus|395002101/medium.jpg|Manuel Raab|CC BY-NC|Los machos luchan con sus mandíbulas, que parecen cuernos.
53905|Mantis religiosa|Mantis religiosa|264035768/medium.jpg|Charles J. Sharp|CC BY-SA|Puede girar la cabeza para mirar a los lados, algo raro en los insectos.
480298|Caracol común|Cornu aspersum|16302570/medium.jpg|Ferran Turmo Gort|CC BY-NC-SA|Tiene miles de dientes diminutos en la lengua.
151429|Sepia común|Sepia officinalis|429800/medium.jpg|Eric Burgers|CC BY-NC-SA|Cambia de color en un instante, aunque ella no distingue los colores.
51727|Cangrejo de los cocoteros|Birgus latro|185244029/medium.jpg|David Stanley|CC BY|Es el artrópodo terrestre más grande del mundo y trepa a los árboles.
`;

// Pistas. id | grupo | parecidos (para buscar respuestas falsas creíbles) | 1 = sale también en Peques, 2 = solo desde Aficionados
// | dónde vive | tamaño | qué come | otras respuestas válidas en Expertos, separadas por comas | altura del encuadre en %, si no es el centro
const PISTAS = `
41975|Mamífero|felino|1|En bosques y matorrales de España y Portugal|Pesa entre 9 y 15 kilos|Sobre todo, conejos|lince
41967|Mamífero|felino|1|En selvas y bosques de Asia|Los machos más grandes superan los 200 kilos|Ciervos, jabalíes y otros animales grandes|
41964|Mamífero|felino|1|En sabanas de África, y unos pocos en la India|Un macho ronda los 190 kilos|Cebras, ñus y otros herbívoros|leona,leon africano
41955|Mamífero|felino|1|En sabanas de África, y muy pocos en Irán|Pesa entre 35 y 60 kilos y tiene las patas muy largas|Gacelas y otros antílopes pequeños|chita
42048|Mamífero|carnivoro|1|En bosques, montañas y tundras de Europa, Asia y Norteamérica|Entre 20 y 80 kilos, según la región|Ciervos, jabalíes y otros herbívoros|lobo gris,lobo comun
42069|Mamífero|carnivoro|1|En casi todo el hemisferio norte, hasta en las ciudades|Pesa entre 4 y 10 kilos|Ratones, conejos, insectos, frutas y lo que encuentre|zorro,zorro comun,raposa
41886|Mamífero|carnivoro|2|En sabanas de África|Pesa entre 45 y 80 kilos|Carne, y es capaz de triturar los huesos|hiena
41641|Mamífero|oso|1|En bosques y montañas de Europa, Asia y Norteamérica|De pie puede pasar de los 2 metros|De todo: frutos, raíces, insectos, peces y carroña|oso grizzly,grizzly
41644|Mamífero|oso|1|En los hielos del Ártico|Un macho puede pasar de los 450 kilos|Focas, casi siempre|oso blanco
41659|Mamífero|oso|1|En montañas del centro de China|Pesa unos 100 kilos|Bambú casi todo el día|panda,oso panda
41653|Mamífero|oso|1|En bosques de montaña del Himalaya y el sur de China|Poco más grande que un gato|Bambú, frutos y algún huevo|panda menor
855297|Mamífero|carnivoro|2|En bosques y campos de Europa|Pesa alrededor de 10 kilos y es bajo y robusto|Lombrices, raíces, frutos e insectos|tejon
41850|Mamífero|carnivoro|1|En ríos y costas limpias de Europa y Asia|Alrededor de un metro, contando la cola|Peces y cangrejos|nutria,nutria comun
41943|Mamífero|carnivoro|1|En zonas secas del sur de África|Pesa menos de un kilo|Insectos, y hasta escorpiones|
43694|Mamífero|gigante|1|En sabanas y bosques de África|Un macho puede pesar 6 toneladas|Hierba, hojas, ramas y corteza|elefante,elefante africano de sabana
42149|Mamífero|gigante|1|En ríos y lagos de África|Pesa alrededor de 1.500 kilos|Hierba, que sale a buscar por la noche|
43348|Mamífero|gigante|1|En sabanas del sur y el este de África|Puede pasar de las 2 toneladas|Hierba|rinoceronte
42157|Mamífero|ungulado|1|En sabanas de África|Es el animal más alto: hasta unos 5,5 metros|Hojas de las copas de los árboles|
43335|Mamífero|ungulado|1|En sabanas y praderas de África|Pesa alrededor de 300 kilos|Hierba|cebra,cebra de llanura,cebra de burchell
204113|Mamífero|ungulado|1|En bosques de Europa y el oeste de Asia|Un macho puede pasar de los 200 kilos|Hierba, hojas, brotes y bellotas|ciervo,venado,ciervo rojo,ciervo europeo
42199|Mamífero|ungulado|1|En las tundras y bosques fríos del norte|Pesa entre 80 y 180 kilos|Líquenes, hierba y hojas|caribu
81542|Mamífero|ungulado|1|En desiertos del norte de África, Arabia y Australia|Alcanza unos 2 metros a la altura del lomo|Plantas secas y espinosas|camello arabigo
42134|Mamífero|ungulado|1|En bosques de Europa, Asia y el norte de África|Suele pesar entre 50 y 100 kilos|Bellotas, raíces, setas y animales pequeños|jabali comun
68790|Mamífero|primate|1|En bosques de montaña del centro de África|Un macho pesa unos 180 kilos|Hojas, tallos y brotes|gorila,gorila de montaña
43582|Mamífero|primate|1|En las selvas de la isla de Borneo|Un macho pesa unos 80 kilos y tiene brazos larguísimos|Sobre todo, fruta|orangutan
43617|Mamífero|primate|1|Solo en Madagascar|Pesa poco más de 2 kilos|Hojas, flores y frutos|lemur
47067|Mamífero|pequeno|1|En selvas de Centroamérica y Sudamérica, colgado de los árboles|Pesa unos 4 kilos|Hojas|perezoso de tres dedos,perezoso tridactilo
42983|Mamífero|marsupial|1|En bosques del este de Australia|Pesa entre 5 y 14 kilos|Hojas de eucalipto|coala
1453439|Mamífero|marsupial|1|En las llanuras secas de Australia|Un macho puede pesar 85 kilos|Hierba|canguro
43236|Mamífero|marsupial|1|En ríos del este de Australia y en Tasmania|Mide unos 50 centímetros|Gusanos, larvas y cangrejitos del fondo|
46001|Mamífero|pequeno|1|En bosques de Europa y Asia|Pesa unos 300 gramos|Piñones, bellotas, avellanas y setas|ardilla,ardilla comun
43793|Mamífero|pequeno|1|En ríos de Europa y Asia|Pesa unos 20 kilos|Corteza, hojas y tallos|castor
43042|Mamífero|pequeno|1|En jardines, campos y bosques de Europa|Pesa menos de un kilo casi siempre|Insectos, caracoles y lombrices|erizo,erizo comun
47075|Mamífero|pequeno|2|Desde Estados Unidos hasta Argentina|Pesa alrededor de 5 kilos|Hormigas, escarabajos y otros insectos|armadillo
41482|Mamífero|marino|1|En mares templados y cálidos de todo el mundo|Entre 2 y 4 metros|Peces y calamares|delfin,delfin nariz de botella
41521|Mamífero|marino|1|En todos los océanos, sobre todo en los fríos|Entre 6 y 8 metros|Peces, focas y hasta ballenas|ballena asesina
41566|Mamífero|marino|1|En todos los océanos, y viaja miles de kilómetros|Unos 14 metros y 30 toneladas|Kril y peces pequeños|yubarta,ballena
41766|Mamífero|marino|1|En las costas y hielos del Ártico|Un macho puede pasar de la tonelada|Almejas y otros animales del fondo|
41738|Mamífero|marino|1|En las islas Galápagos|Un macho puede pesar 250 kilos|Sardinas y otros peces|leon marino,lobo marino de las galapagos,lobo marino|18
4504|Ave|avemar|1|En acantilados y aguas frías del Atlántico Norte|Mide unos 30 centímetros|Peces pequeños|frailecillo atlantico
3821|Ave|avemar|1|En islas cercanas a la Antártida|Mide casi un metro de alto|Peces y calamares|pingüino
73222|Ave|zancuda|1|En lagunas saladas del sur de Europa, África y Asia|Mide más de un metro de alto|Crustáceos diminutos y algas|flamenco,flamenco rosa
4733|Ave|zancuda|1|En Europa, y muchas pasan el invierno en África|Mide alrededor de un metro de alto|Ranas, insectos, ratones y peces|cigüeña,cigüeña comun
4338|Ave|zancuda|2|En pantanos del centro y el este de África|Más de un metro de alto|Peces grandes|
20526|Ave|zancuda|1|En sabanas y zonas secas de África|Hasta 2,7 metros de alto|Plantas, semillas e insectos|
19022|Ave|avecolor|1|En selvas de Centroamérica y Sudamérica|Mide unos 85 centímetros, casi la mitad de cola|Frutos, semillas y nueces|guacamayo,guacamayo macao,guacamaya roja,guacamaya
18793|Ave|avecolor|1|En bosques abiertos de Sudamérica|Mide unos 60 centímetros|Fruta, insectos y huevos|tucan
1204|Ave|avecolor|1|En bosques de la India y Sri Lanka|Con la cola extendida, el macho pasa de los 2 metros|Semillas, insectos, frutos y pequeñas serpientes|pavo real comun,pavorreal
2599|Ave|avecolor|1|En ríos y orillas de Europa, Asia y el norte de África|Pesa unos 40 gramos|Peces pequeños|martin pescador comun
2191|Ave|avecolor|2|En campos del sur de Europa, y pasa el invierno en África|Mide unos 28 centímetros|Abejas, avispas y otros insectos voladores|abejaruco,abejaruco comun
20969|Ave|avecolor|1|En campos y arboledas de Europa, Asia y África|Mide unos 28 centímetros|Larvas e insectos que saca del suelo|
13094|Ave|avecolor|1|En bosques y jardines de Europa|Pesa menos de 20 gramos|Insectos, lombrices y bayas|petirrojo
20059|Ave|rapaz|1|En roquedos y bosques de Europa y Asia|Hasta 1,8 metros con las alas abiertas|Conejos, ratas y otras aves|buho,gran duque
144594|Ave|rapaz|1|En la tundra ártica|Alrededor de metro y medio con las alas abiertas|Lemmings|buho blanco,lechuza blanca
20445|Ave|rapaz|1|En campos y pueblos de casi todo el mundo|Pesa unos 300 gramos|Ratones y topillos|lechuza
5305|Ave|rapaz|1|En costas, ríos y lagos de Norteamérica|Hasta 2,3 metros con las alas abiertas|Sobre todo, peces|pigargo americano,aguila cabeciblanca,aguila de cabeza blanca
4647|Ave|rapaz|1|En todos los continentes menos en la Antártida|Alrededor de un metro con las alas abiertas|Otras aves, que caza en vuelo|halcon
5379|Ave|rapaz|2|En montañas de Europa, Asia y África|Hasta 2,8 metros con las alas abiertas|Sobre todo, huesos|
4747|Ave|rapaz|2|En la cordillera de los Andes|Más de 3 metros con las alas abiertas|Carroña|condor
33004|Reptil|lagarto|1|Solo en Madagascar|Hasta unos 50 centímetros|Insectos, que atrapa con la lengua|camaleon
35342|Reptil|lagarto|1|En árboles de América tropical, cerca del agua|Hasta 2 metros, contando la cola|Hojas, flores y frutos|iguana
39449|Reptil|lagarto|1|En unas pocas islas de Indonesia|Puede llegar a 3 metros|Ciervos, jabalíes y carroña|varano de komodo
31519|Reptil|lagarto|2|En desiertos de Australia|Unos 20 centímetros|Hormigas: miles al día|moloc,moloch
73972|Reptil|lagarto|2|En España, Portugal y el sur de Francia|Puede pasar de los 60 centímetros con la cola|Insectos, caracoles y frutos|
341972|Reptil|reptilgrande|1|En ríos, lagos y pantanos de África|Suele medir entre 3 y 5 metros|Peces y animales que van a beber|cocodrilo
30472|Reptil|reptilgrande|2|En bosques de la India y el sudeste asiático|Hasta más de 5 metros|Otras serpientes|cobra
39659|Reptil|reptilgrande|1|En mares cálidos de todo el mundo|Pesa alrededor de 150 kilos|Algas y plantas marinas|tortuga marina,tortuga marina verde
539452|Reptil|reptilgrande|1|En unas islas del Pacífico, frente a Ecuador|Puede pasar de los 200 kilos|Hierba, hojas y cactus|tortuga gigante,tortuga de las galapagos,galapago
23702|Anfibio|anfibio|1|En selvas de Centroamérica|Entre 5 y 7 centímetros|Grillos, moscas y polillas|rana arboricola de ojos rojos,rana verde de ojos rojos
21141|Anfibio|anfibio|1|En selvas del norte de Sudamérica|Unos 4 o 5 centímetros|Hormigas y otros bichos pequeños|rana flecha,rana dardo azul,rana venenosa azul,rana dardo
27726|Anfibio|anfibio|1|En bosques húmedos de Europa|Unos 20 centímetros|Lombrices, babosas e insectos|salamandra
26777|Anfibio|anfibio|1|Solo en los canales de Xochimilco, en México|Unos 25 centímetros|Gusanos, larvas y peces pequeños|axolote,axolotl
134693|Anfibio|anfibio|1|En campos y bosques del oeste de Europa y el norte de África|Las hembras más grandes miden unos 15 centímetros|Insectos, babosas y lombrices|sapo,sapo espinoso
27832|Anfibio|anfibio|2|En charcas de España, Portugal y Marruecos|Hasta 30 centímetros|Larvas, renacuajos y lombrices|
132688|Pez|pezcolor|1|En arrecifes del Índico y el Pacífico, entre anémonas|Unos 10 centímetros|Plancton y algas|
130879|Pez|pezcolor|1|En arrecifes del Índico y el Pacífico|Hasta unos 30 centímetros|Plancton y algas|pez cirujano,cirujano azul
47280|Pez|pezcolor|2|En arrecifes del Pacífico, y es invasor en el Caribe|Hasta unos 38 centímetros|Peces pequeños y gambas|pez leon rojo,pez escorpion
102821|Pez|pezcolor|1|En praderas marinas del Mediterráneo y el Atlántico|Unos 15 centímetros|Crustáceos diminutos|caballito de mar comun,hipocampo
50873|Pez|pezgrande|1|En las costas de casi todos los océanos|Entre 4 y 6 metros|Peces, focas y leones marinos|gran tiburon blanco,jaqueton
52188|Pez|pezgrande|1|En mares cálidos de todo el mundo|Puede pasar de los 12 metros|Plancton y peces diminutos|
49601|Pez|pezgrande|2|En mares templados y cálidos de todo el mundo|Puede pesar más de una tonelada|Medusas y otros animales blandos|mola mola
623966|Pez|pezgrande|1|En mares cálidos de todo el mundo|Hasta 7 metros de punta a punta|Plancton|mantarraya,manta raya,manta gigante,manta
55387|Pez|pezgrande|2|En ríos y lagos de Europa, Asia y Norteamérica|Puede pasar del metro|Otros peces|lucio
47219|Invertebrado|insecto|1|En casi todo el mundo, cerca de las flores|Poco más de un centímetro|Néctar y polen|abeja,abeja comun,abeja europea,abeja melifera
48662|Invertebrado|insecto|1|En América, sobre todo, y es una gran viajera|Unos 10 centímetros con las alas abiertas|Néctar de adulta y una planta tóxica de oruga|monarca
51702|Invertebrado|insecto|1|En campos y jardines de Europa y Asia|Entre 5 y 8 milímetros|Pulgones|mariquita
53905|Invertebrado|insecto|1|En matorrales y prados de Europa, Asia y África|Entre 5 y 8 centímetros|Otros insectos, que caza al acecho|mantis,santateresa,santa teresa
61749|Invertebrado|insecto|2|En robledales de Europa|El macho puede llegar a 8 centímetros|La savia de los árboles, de adulto; madera muerta, de larva|escarabajo ciervo
84804|Invertebrado|insecto|2|Sobre flores silvestres del sur y el centro de Europa|Alrededor de un centímetro|El jugo de las semillas|chinche,chinche italiana,chinche listada
50867|Invertebrado|insecto|1|En prados y matorrales de Europa, Asia y el norte de África|La hembra mide unos 2 centímetros, sin las patas|Saltamontes y otros insectos|araña avispa,araña cestera,araña
480298|Invertebrado|moluscos|1|En huertas y jardines, sobre todo cuando llueve|Unos 3 centímetros|Hojas y brotes tiernos|caracol,caracol de jardin
49315|Invertebrado|moluscos|1|En fondos rocosos del Mediterráneo y el Atlántico|Hasta un metro, con los brazos|Cangrejos, almejas y peces|pulpo
151429|Invertebrado|moluscos|2|En fondos arenosos del Mediterráneo y el Atlántico|Hasta unos 45 centímetros|Cangrejos, gambas y peces|sepia,jibia,choco
256089|Invertebrado|marinos|1|En el Mediterráneo y el Atlántico, a la deriva|Unos 10 centímetros de ancho, con largos tentáculos|Plancton y larvas de peces|medusa,medusa clavel
119436|Invertebrado|marinos|1|En arrecifes del Índico y el Pacífico|Unos 10 centímetros|Restos y capas de algas y bacterias|estrella de mar,estrella collar
51727|Invertebrado|marinos|2|En islas tropicales del Índico y el Pacífico|Hasta un metro de pata a pata y 4 kilos|Frutos, cocos y carroña|cangrejo cocotero,cangrejo de los cocos,cangrejo
`;

const filas = t => t.trim().split('\n').map(l => l.split('|'));
const fotos = new Map([
  ...ANIMALES.filter(a => !a.lic.includes('ND')).map(a => [a.id, a]),
  ...filas(FOTOS).map(([id, nombre, sci, foto, autor, lic, dato]) => [id, { id, nombre, sci, foto, autor, lic, dato }]),
]);
export default filas(PISTAS).map(([id, grupo, tipo, dif, donde, mide, come, otras, alto]) => ({ ...fotos.get(id), grupo, tipo, facil: dif === '1', donde, mide, come, otras: otras ? otras.split(',') : [], alto: alto || 45 }));
