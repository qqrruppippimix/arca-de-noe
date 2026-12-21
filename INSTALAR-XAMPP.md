# Arca de Noé en tu ordenador con XAMPP (MariaDB + PHP)

## 1. Instalar XAMPP
1. Descárgalo de https://www.apachefriends.org (versión para Windows) e instálalo con las opciones por defecto, en `C:\xampp`.
2. Abre el **XAMPP Control Panel** y pulsa **Start** en **Apache** y en **MySQL**. Los dos deben ponerse en verde.

## 2. Traer la web desde GitHub
La forma más cómoda de mantenerla al día es **GitHub Desktop** (https://desktop.github.com):
1. Inicia sesión con tu cuenta de GitHub.
2. *File → Clone repository* → elige `qqrruppippimix/arca-de-noe`.
3. En *Local path* pon `C:\xampp\htdocs\arca` y pulsa *Clone*.

Cada vez que haya cambios nuevos, en GitHub Desktop pulsa **Fetch origin** y después **Pull origin**.

(Si prefieres no instalar nada más: en la página del repositorio pulsa *Code → Download ZIP*, descomprímelo y copia su contenido en `C:\xampp\htdocs\arca`.)

## 3. Crear la base de datos
Abre en el navegador:

**http://localhost/arca/api/instalar.php**

Crea la base de datos `arca` con todas sus tablas y carga las fichas. Se puede repetir siempre que quieras: actualiza las fichas sin borrar nada.

## 4. Usar la web
- La web: **http://localhost/arca/**
  En local lee las fichas de la base de datos. En la página *Progreso* verás "Fichas leídas de: base de datos".
- Estado de la base: **http://localhost/arca/api/estado.php**
- La base en phpMyAdmin: **http://localhost/phpmyadmin** → base `arca`

## Contraseñas
XAMPP trae MariaDB con el usuario `root` sin contraseña, y la web viene configurada así. Si pones una contraseña,
copia `api/config.ejemplo.php` como `api/config.local.php` y escríbela ahí. Ese archivo nunca se sube a GitHub.

## Tablas
| Tabla | Qué guarda |
|---|---|
| `fichas` | Fichas propias: nombre, descripción, hábitat, dieta, medidas, aviso, estado de revisión |
| `curiosidades` | Las curiosidades de cada ficha, en orden |
| `sinonimos` | Otros nombres científicos de una especie |
| `grupos` | Grupos de la portada (mamíferos, aves, insectos…) |
| `lotes` | Lotes de trabajo |
| `taxones` | Árbol de la vida completo (se rellenará con el importador) |
| `fotos` | Fotos con autor y licencia (se rellenará con el importador) |
| `usuarios` | Personas del equipo que escriben y revisan fichas |

## Volver a generar los datos desde las fichas
`sql/02_datos.sql` se genera a partir de `data/fichas/*.json` con:

    python herramientas/fichas_a_sql.py
