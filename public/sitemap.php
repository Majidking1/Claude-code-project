<?php
require __DIR__ . '/lager.inc.php';
header('Content-Type: application/xml; charset=utf-8');
echo '<?xml version="1.0" encoding="UTF-8"?>', "\n", '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', "\n";
$rader = ['/', '/bilar', '/salj-bil', '/finansiering', '/garanti-tillval', '/om-oss', '/kontakt'];
foreach (array_keys(lager() ?? []) as $id) $rader[] = "/bil?id=$id";
foreach ($rader as $r) echo '<url><loc>https://www.hannoauto.se', h($r), "</loc></url>\n";
echo '</urlset>';
