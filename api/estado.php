<?php
// GET api/estado.php → comprueba que la base de datos responde y cuenta lo que hay dentro.
declare(strict_types=1);
require __DIR__ . '/db.php';

try {
  $pdo = db();
  $n = fn(string $t) => (int) $pdo->query("SELECT COUNT(*) FROM $t")->fetchColumn();
  responder([
    'ok' => true,
    'version_mariadb' => $pdo->query('SELECT VERSION()')->fetchColumn(),
    'fichas' => $n('fichas'),
    'curiosidades' => $n('curiosidades'),
    'grupos' => $n('grupos'),
    'lotes' => $n('lotes'),
    'taxones' => $n('taxones'),
    'fotos' => $n('fotos'),
  ]);
} catch (Throwable $e) {
  fallo($e);
}
