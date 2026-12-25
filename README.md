# Arca de Noé · v0.1 (vertebrados)

Esta web de divulgación quiere recoger todos los animales del planeta. Todavía no guarda ningún dato propio: cada página se monta en el momento con fuentes científicas abiertas.

| Dato | Fuente |
|---|---|
| Clasificación, nombres comunes en español y fotos | iNaturalist API v1 |
| Categoría UICN, nombre con autor y mapa de registros | GBIF API |
| Descripción | Wikipedia (primero en español, luego en inglés) |
| Masa, longitud, altura y esperanza de vida | Wikidata (SPARQL) |
| Foto de reserva con licencia comprobada | Wikimedia Commons |
| Mapa base | OpenStreetMap con Leaflet 1.9.4 |

## Estructura

```
index.html        Estructura general, cabecera con buscador y pie
css/styles.css    Todo el diseño (modo claro y oscuro, adaptado a móvil)
js/config.js      Parámetros y grupos de la portada  ← lo que más vas a tocar
js/api.js         Capa de servicio: todas las llamadas externas, cola y reintentos
js/cache.js       Caché en IndexedDB (7 días por defecto)
js/util.js        Escapado de texto, rangos en español, escala UICN y licencias
js/eventos.js     Evento especial al entrar en un grupo: 15 segundos de vídeo real (Wikimedia Commons)
js/juegos.js      Página de juegos: «El reto del Arca», preguntas con temporizador y tres vidas
js/parejas.js     «Parejas del Arca», juego de memoria con fotos (animales en js/juegos/animales.js)
js/quien.js       «¿Quién soy?», adivinar el animal de una foto que se aclara (animales y pistas en js/juegos/quien.js)
js/todos.js       «¡Todos al Arca!», clasificar animales por grupo antes de que zarpe el barco (usa js/juegos/quien.js)
js/juegos/        Las preguntas, un archivo por nivel (ninos, aficionados, expertos) y una pregunta por línea
js/app.js         Rutas y vistas: portada, carpetas, ficha, búsqueda y créditos
```

No hace falta compilar nada: es HTML, CSS y JavaScript sin dependencias que instalar.

## Probarlo en tu ordenador

El navegador no carga los módulos JavaScript si abres el archivo con doble clic. Hay que servirlo:

```
cd arca-de-noe
python3 -m http.server 8000
```

Después abre http://localhost:8000

## Publicarlo

- **Netlify**: entra en app.netlify.com/drop y arrastra la carpeta. En un minuto tendrás una URL.
- **GitHub Pages**: sube la carpeta a un repositorio y actívalo en Settings → Pages (rama `main`, carpeta raíz).
- **Tu hosting**: sube los archivos por FTP a cualquier carpeta pública.

## Direcciones de la web

- `#/` portada
- `#/grupo/peces` grupo (los peces reúnen varias clases)
- `#/taxon/40151` carpeta: clase, orden, familia o género
- `#/taxon/40151?todas=1` todas las especies de ese grupo
- `#/especie/41641` ficha de especie
- `#/buscar/lobo` búsqueda
- `#/progreso` total de fichas que se pueden ver, por grupo
- `#/fichas-arca` control interno de las fichas Arca (con texto propio); no está enlazada desde la web
- `#/creditos` créditos y fuentes

## Decisiones que conviene revisar

1. **Licencias de las fotos (`allowNC` en `js/config.js`)**. Está en `true` porque el proyecto es solo de divulgación: se muestran fotos CC0, CC BY, CC BY-SA, CC BY-NC y CC BY-NC-SA, cada una con su autor y su licencia. **Si algún día la web tiene anuncios, afiliados o cualquier uso comercial, hay que ponerlo en `false`**, porque las licencias NC no permiten el uso comercial.
2. **Ritmo de peticiones**. iNaturalist pide alrededor de 1 petición por segundo. La primera visita a cada página va algo lenta; las siguientes salen de la caché del navegador.

## Limitaciones conocidas de esta versión

- Los filtros "Solo con foto" y "Conservación" se aplican a las especies ya cargadas, porque la API de taxones de iNaturalist no filtra por esos campos. La solución completa es el índice precalculado de la fase 5.
- La categoría UICN de las tarjetas solo aparece cuando iNaturalist la incluye en el listado. En la ficha siempre se consulta GBIF.
- Dieta y hábitat no existen como datos estructurados en estas fuentes, así que se remiten a la descripción.
- Falta el filtro por continente o región. Requiere el índice precalculado o consultas a GBIF por país.

## Siguientes fases

1. Probar con datos reales y ajustar los casos raros (sinónimos, taxones inactivos, peces).
2. Índice precalculado por grupo (script de Node o Python que genere JSON) para tener carga instantánea, filtros completos y filtro por región.
3. SEO: páginas estáticas por especie para que Google las indexe.
4. Ampliar a invertebrados: basta con añadir grupos en `js/config.js`.
