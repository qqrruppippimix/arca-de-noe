-- =====================================================================
-- Arca de Noé · Esquema de la base de datos (MariaDB / MySQL)
-- Crea la base `arca` y todas sus tablas. Se puede ejecutar varias veces:
-- solo crea lo que falta.
-- =====================================================================
CREATE DATABASE IF NOT EXISTS arca CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE arca;

-- Árbol de la vida: cada fila es un taxón (reino, filo, clase, orden, familia, género, especie...).
-- Se rellena con el importador a partir del Catalogue of Life, iNaturalist y GBIF.
CREATE TABLE IF NOT EXISTS taxones (
  id               INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre_cientifico VARCHAR(255) NOT NULL,
  autor            VARCHAR(255) NULL,
  rango            VARCHAR(30)  NOT NULL,          -- kingdom, phylum, class, order, family, genus, species...
  padre_id         INT UNSIGNED NULL,
  nombre_es        VARCHAR(255) NULL,              -- nombre común en español
  col_id           VARCHAR(20)  NULL,              -- identificador en el Catalogue of Life
  inat_id          INT UNSIGNED NULL,              -- identificador en iNaturalist
  gbif_key         INT UNSIGNED NULL,              -- identificador en GBIF
  uicn             CHAR(2)      NULL,              -- LC, NT, VU, EN, CR, EW, EX, DD, NE
  extinta          TINYINT(1)   NOT NULL DEFAULT 0,
  creado           TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_col (col_id),
  UNIQUE KEY uq_inat (inat_id),
  KEY ix_nombre (nombre_cientifico),
  KEY ix_rango_nombre (rango, nombre_cientifico),
  KEY ix_padre (padre_id),
  CONSTRAINT fk_taxon_padre FOREIGN KEY (padre_id) REFERENCES taxones (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Otros nombres científicos con los que se conoce un taxón (cambios de nombre, sinónimos).
CREATE TABLE IF NOT EXISTS sinonimos (
  id        INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre    VARCHAR(255) NOT NULL,
  taxon_id  INT UNSIGNED NULL,
  ficha_id  INT UNSIGNED NULL,
  PRIMARY KEY (id),
  KEY ix_nombre (nombre)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Grupos de la portada (mamíferos, aves, insectos...).
CREATE TABLE IF NOT EXISTS grupos (
  slug        VARCHAR(30)  NOT NULL,
  nombre      VARCHAR(60)  NOT NULL,
  seccion     ENUM('vertebrados','invertebrados') NOT NULL,
  especies_aprox INT UNSIGNED NULL,
  descripcion VARCHAR(255) NULL,
  posicion    SMALLINT     NOT NULL DEFAULT 0,
  PRIMARY KEY (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Lotes de trabajo en los que se van añadiendo fichas.
CREATE TABLE IF NOT EXISTS lotes (
  id      INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre  VARCHAR(120) NOT NULL,
  fecha   DATE NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_nombre (nombre)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Usuarios del equipo que escriben y revisan fichas.
CREATE TABLE IF NOT EXISTS usuarios (
  id        INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre    VARCHAR(120) NOT NULL,
  email     VARCHAR(190) NOT NULL,
  clave_hash VARCHAR(255) NULL,                   -- password_hash() de PHP; nunca la contraseña en claro
  rol       ENUM('admin','editor','lector') NOT NULL DEFAULT 'editor',
  creado    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Fichas propias del Arca: el contenido escrito para la web.
CREATE TABLE IF NOT EXISTS fichas (
  id               INT UNSIGNED NOT NULL AUTO_INCREMENT,
  slug             VARCHAR(190) NOT NULL,          -- p. ej. lynx-pardinus
  nombre_cientifico VARCHAR(255) NOT NULL,
  taxon_id         INT UNSIGNED NULL,              -- se enlaza cuando el importador carga el taxón
  nombre           VARCHAR(190) NOT NULL,          -- nombre común en español
  grupo            VARCHAR(30)  NULL,
  orden            VARCHAR(60)  NULL,
  lote_id          INT UNSIGNED NULL,
  descripcion      TEXT         NOT NULL,
  habitat          TEXT         NULL,
  dieta            TEXT         NULL,
  medidas          VARCHAR(255) NULL,
  aviso            TEXT         NULL,              -- advertencia de seguridad (picaduras, venenos...)
  estado           ENUM('borrador','revisada') NOT NULL DEFAULT 'borrador',
  revisado_por     INT UNSIGNED NULL,
  fecha_revision   DATE NULL,
  creado           TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_slug (slug),
  UNIQUE KEY uq_nombre_cientifico (nombre_cientifico),
  KEY ix_grupo (grupo),
  KEY ix_lote (lote_id),
  CONSTRAINT fk_ficha_taxon FOREIGN KEY (taxon_id) REFERENCES taxones (id) ON DELETE SET NULL,
  CONSTRAINT fk_ficha_grupo FOREIGN KEY (grupo) REFERENCES grupos (slug) ON DELETE SET NULL,
  CONSTRAINT fk_ficha_lote  FOREIGN KEY (lote_id) REFERENCES lotes (id) ON DELETE SET NULL,
  CONSTRAINT fk_ficha_revisor FOREIGN KEY (revisado_por) REFERENCES usuarios (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Curiosidades de cada ficha, en orden.
CREATE TABLE IF NOT EXISTS curiosidades (
  id        INT UNSIGNED NOT NULL AUTO_INCREMENT,
  ficha_id  INT UNSIGNED NOT NULL,
  posicion  SMALLINT NOT NULL DEFAULT 0,
  texto     TEXT NOT NULL,
  PRIMARY KEY (id),
  KEY ix_ficha (ficha_id, posicion),
  CONSTRAINT fk_curiosidad_ficha FOREIGN KEY (ficha_id) REFERENCES fichas (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Fotos de cada taxón, siempre con autor y licencia.
CREATE TABLE IF NOT EXISTS fotos (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  taxon_id   INT UNSIGNED NOT NULL,
  url        VARCHAR(500) NOT NULL,
  url_grande VARCHAR(500) NULL,
  autor      VARCHAR(255) NULL,
  licencia   VARCHAR(60)  NULL,                   -- cc0, cc-by, cc-by-sa, cc-by-nc...
  fuente     VARCHAR(60)  NULL,                   -- iNaturalist, Wikimedia Commons...
  enlace     VARCHAR(500) NULL,                   -- página original de la foto
  principal  TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY ix_taxon (taxon_id, principal),
  CONSTRAINT fk_foto_taxon FOREIGN KEY (taxon_id) REFERENCES taxones (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
