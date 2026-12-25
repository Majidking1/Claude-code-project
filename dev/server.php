<?php
// Lokal testserver:  node build.mjs && php -S localhost:8080 -t public dev/server.php
$p = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH); $rot = __DIR__ . '/../public';
if ($p === '/cars-feed.php') { header('Content-Type: application/json'); readfile(__DIR__ . '/lager.json'); return; }
if ($p === '/bil') { require "$rot/bil.php"; return; }
if ($p === '/sitemap.xml') { require "$rot/sitemap.php"; return; }
if ($p !== '/' && is_file($rot . $p)) return false;
$f = $rot . ($p === '/' ? '/index' : $p) . '.html';
if (!is_file($f)) { http_response_code(404); $f = "$rot/404.html"; }
readfile($f);
