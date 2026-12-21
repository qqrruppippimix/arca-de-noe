<?php
// Instalador: crea la base de datos `arca` y carga las fichas.
// Ábrelo en el navegador: http://localhost/arca/api/instalar.php
// Solo funciona desde el propio ordenador (localhost) y se puede ejecutar varias veces sin perder nada.
declare(strict_types=1);

$ip = $_SERVER['REMOTE_ADDR'] ?? '';
if (PHP_SAPI !== 'cli' && !in_array($ip, ['127.0.0.1', '::1'], true)) {
  http_response_code(403);
  exit('El instalador solo se puede usar desde el propio ordenador.');
}

$c = (function () {
  $local = __DIR__ . '/config.local.php';
  return require (is_file($local) ? $local : __DIR__ . '/config.ejemplo.php');
})();

header('Content-Type: text/html; charset=utf-8');
echo '<!DOCTYPE html><meta charset="utf-8"><title>Instalar Arca de Noé</title>',
     '<body style="font:16px/1.5 system-ui,sans-serif;max-width:760px;margin:40px auto;padding:0 16px">',
     '<h1>Instalando la base de datos del Arca de Noé</h1>';

$paso = function (string $texto, bool $ok = true, string $extra = '') {
  echo '<p>', $ok ? '✅ ' : '❌ ', htmlspecialchars($texto), $extra ? '<br><small>' . htmlspecialchars($extra) . '</small>' : '', '</p>';
  @ob_flush(); flush();
};

mysqli_report(MYSQLI_REPORT_OFF);
$db = @new mysqli($c['host'], $c['usuario'], $c['clave'], '', (int) $c['puerto']);
if ($db->connect_errno) {
  $paso('No se pudo conectar con MariaDB. ¿Está arrancado "MySQL" en el panel de XAMPP?', false, $db->connect_error);
  exit;
}
$db->set_charset('utf8mb4');
$paso('Conectado a MariaDB ' . $db->server_info);

foreach (glob(__DIR__ . '/../sql/*.sql') as $archivo) {
  $sql = file_get_contents($archivo);
  if (!$db->multi_query($sql)) {
    $paso('Error en ' . basename($archivo), false, $db->error);
    exit;
  }
  do {
    if ($r = $db->store_result()) $r->free();
    if ($db->errno) { $paso('Error en ' . basename($archivo), false, $db->error); exit; }
  } while ($db->more_results() && $db->next_result());
  if ($db->errno) { $paso('Error en ' . basename($archivo), false, $db->error); exit; }
  $paso('Ejecutado ' . basename($archivo));
}

$db->select_db($c['base']);
$cuenta = fn(string $t) => (int) $db->query("SELECT COUNT(*) FROM $t")->fetch_row()[0];
$paso(sprintf('La base de datos tiene %d fichas, %d curiosidades, %d grupos y %d lotes.',
  $cuenta('fichas'), $cuenta('curiosidades'), $cuenta('grupos'), $cuenta('lotes')));
echo '<p><a href="../">Abrir la web</a> · <a href="estado.php">Ver el estado de la API</a> · <a href="/phpmyadmin/index.php?route=/database/structure&db=arca">Ver la base en phpMyAdmin</a></p>';
