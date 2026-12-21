<?php
// Conexión a MariaDB y utilidades comunes de la API.
declare(strict_types=1);

function config(): array {
  $local = __DIR__ . '/config.local.php';
  return require (is_file($local) ? $local : __DIR__ . '/config.ejemplo.php');
}

function db(): PDO {
  static $pdo = null;
  if ($pdo) return $pdo;
  $c = config();
  $pdo = new PDO(
    "mysql:host={$c['host']};port={$c['puerto']};dbname={$c['base']};charset=utf8mb4",
    $c['usuario'], $c['clave'],
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]
  );
  return $pdo;
}

function responder($datos, int $codigo = 200): void {
  http_response_code($codigo);
  header('Content-Type: application/json; charset=utf-8');
  header('Access-Control-Allow-Origin: *');
  header('Cache-Control: no-cache');
  echo json_encode($datos, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
  exit;
}

function fallo(Throwable $e): void {
  responder(['error' => 'No se pudo consultar la base de datos', 'detalle' => $e->getMessage()], 500);
}
