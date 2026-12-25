<?php
// Läser lagret från sajtens eget flöde (cars-feed.php) och sparar det i tio minuter.
function h($s) { return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8'); }

function lager() {
  $url = getenv('HANNO_FEED') ?: 'https://www.hannoauto.se/cars-feed.php';
  $fil = sys_get_temp_dir() . '/hanno-lager-' . md5(__DIR__ . $url) . '.json';
  $finns = is_file($fil);
  if (!$finns || time() - filemtime($fil) > 600) {
    $svar = @file_get_contents($url, false, stream_context_create(['http' => ['timeout' => 6]]));
    $d = $svar ? json_decode($svar, true) : null;
    if (!empty($d['ok']) && !empty($d['cars'])) @file_put_contents($fil, $svar, LOCK_EX);
    elseif ($finns) $svar = file_get_contents($fil);
    else return null;
  } else $svar = file_get_contents($fil);
  $bilar = [];
  foreach (json_decode($svar, true)['cars'] ?? [] as $b)
    if (preg_match('~/(\d+)/?$~', $b['url'] ?? '', $m)) {
      $b['id'] = $m[1];
      $b['title'] = preg_replace('/^(Volkswagen Golf) I$/', '$1', $b['title'] ?? '');
      $bilar[$m[1]] = $b;
    }
  return $bilar;
}
// Bilen, false om den är såld, null om flödet ligger nere
function hitta_bil($id) { $l = lager(); return $l === null ? null : ($l[(string)$id] ?? false); }
