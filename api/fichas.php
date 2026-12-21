<?php
// GET api/fichas.php                       → índice de todas las fichas (lo que usa la web para listarlas)
// GET api/fichas.php?nombre=Lynx%20pardinus → una ficha completa, buscada por nombre científico o sinónimo
declare(strict_types=1);
require __DIR__ . '/db.php';

try {
  $pdo = db();
  $nombre = trim($_GET['nombre'] ?? '');

  if ($nombre === '') {
    $filas = $pdo->query(
      "SELECT f.id, f.slug AS archivo, f.nombre, f.nombre_cientifico AS cientifico, f.grupo, f.orden,
              l.nombre AS lote, IF(f.estado = 'revisada', 'revisado', 'borrador') AS estado,
              (SELECT GROUP_CONCAT(s.nombre SEPARATOR '|') FROM sinonimos s WHERE s.ficha_id = f.id) AS sinonimos
       FROM fichas f LEFT JOIN lotes l ON l.id = f.lote_id
       ORDER BY f.id"
    )->fetchAll();
    foreach ($filas as &$f) {
      $f['sinonimos'] = $f['sinonimos'] ? explode('|', $f['sinonimos']) : [];
      unset($f['id']);
      $f = array_filter($f, fn($v) => $v !== null);
    }
    responder($filas);
  }

  $st = $pdo->prepare(
    "SELECT f.*, l.nombre AS lote FROM fichas f LEFT JOIN lotes l ON l.id = f.lote_id
     WHERE f.nombre_cientifico = :n
        OR f.id = (SELECT s.ficha_id FROM sinonimos s WHERE s.nombre = :n2 LIMIT 1)
     LIMIT 1"
  );
  $st->execute([':n' => $nombre, ':n2' => $nombre]);
  $f = $st->fetch();
  if (!$f) responder(null, 404);

  $cur = $pdo->prepare('SELECT texto FROM curiosidades WHERE ficha_id = ? ORDER BY posicion');
  $cur->execute([$f['id']]);
  $sin = $pdo->prepare('SELECT nombre FROM sinonimos WHERE ficha_id = ?');
  $sin->execute([$f['id']]);

  // Mismo formato que los archivos data/fichas/*.json, para que la web no tenga que distinguir.
  responder(array_filter([
    'nombre' => $f['nombre'],
    'cientifico' => $f['nombre_cientifico'],
    'sinonimos' => array_column($sin->fetchAll(), 'nombre') ?: null,
    'grupo' => $f['grupo'],
    'orden' => $f['orden'],
    'lote' => $f['lote'],
    'descripcion' => $f['descripcion'],
    'habitat' => $f['habitat'],
    'dieta' => $f['dieta'],
    'medidas' => $f['medidas'],
    'curiosidades' => array_column($cur->fetchAll(), 'texto'),
    'aviso' => $f['aviso'],
    'revisado' => $f['fecha_revision'],
    'estado' => $f['estado'] === 'revisada' ? 'revisado' : 'borrador',
  ], fn($v) => $v !== null));
} catch (Throwable $e) {
  fallo($e);
}
