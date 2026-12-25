<?php
// Ger varje bil egen titel, delningsbild och strukturerad data. Själva sidan ritas av site.js.
require __DIR__ . '/lager.inc.php';
$bil = hitta_bil($_GET['id'] ?? '');
$rubrik = 'Bil i lager'; $titel = 'Bilen är inte kvar | Hanno Auto'; $jsonld = '';
$beskrivning = 'Begagnade bilar hos Hanno Auto i Södertälje.';
$bild = 'https://www.hannoauto.se/assets/og.jpg';
$kanonisk = '<meta name="robots" content="noindex">';
if ($bil === false) http_response_code(404);
if ($bil) {
  $rubrik = $bil['title'];
  $pris = $bil['price'] ?? '';
  $titel = trim($bil['title'] . ' ' . ($bil['year'] ?? '')) . ($pris ? ", $pris" : '') . ' | Hanno Auto';
  $mil = is_numeric($bil['mileage'] ?? null) ? number_format((float)$bil['mileage'], 0, ',', ' ') . ' mil' : '';
  $beskrivning = implode(', ', array_filter([$bil['title'], $bil['year'] ?? '', $mil, $bil['gearbox'] ?? '', $bil['fuel'] ?? '', $pris])) . '. Begagnad bil hos Hanno Auto i Södertälje.';
  if (!empty($bil['image'])) $bild = str_replace('/dynamic/default/', '/dynamic/1280w/', $bil['image']);
  $url = 'https://www.hannoauto.se/bil?id=' . $bil['id'];
  $kanonisk = '<link rel="canonical" href="' . h($url) . '">';
  $data = ['@context' => 'https://schema.org', '@type' => 'Car', 'name' => $bil['title'], 'url' => $url, 'image' => $bild,
    'brand' => ['@type' => 'Brand', 'name' => $bil['make'] ?? ''], 'model' => $bil['model'] ?? '', 'vehicleModelDate' => (string)($bil['year'] ?? ''),
    'fuelType' => $bil['fuel'] ?? '', 'vehicleTransmission' => $bil['gearbox'] ?? '', 'itemCondition' => 'https://schema.org/UsedCondition',
    'mileageFromOdometer' => ['@type' => 'QuantitativeValue', 'value' => (int)($bil['mileage'] ?? 0) * 10, 'unitCode' => 'KMT'],
    'offers' => ['@type' => 'Offer', 'price' => (int)preg_replace('/\D/', '', $pris), 'priceCurrency' => 'SEK', 'availability' => 'https://schema.org/InStock', 'url' => $url, 'seller' => ['@id' => 'https://www.hannoauto.se/#foretag']]];
  $jsonld = '<script type="application/ld+json">' . json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG) . '</script>';
}
?>
<!doctype html>
<html lang="sv">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title><?= h($titel) ?></title>
<meta name="description" content="<?= h($beskrivning) ?>">
<?= $kanonisk ?>
<meta name="theme-color" content="#c8c9cb">
<meta property="og:site_name" content="Hanno Auto">
<meta property="og:locale" content="sv_SE">
<meta property="og:type" content="website">
<meta property="og:title" content="<?= h($titel) ?>">
<meta property="og:description" content="<?= h($beskrivning) ?>">
<meta property="og:image" content="<?= h($bild) ?>">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/sofia-xc.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/sofia.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preconnect" href="https://images.blocketcdn.se" crossorigin>
<link rel="stylesheet" href="/assets/site.css?v=cb540f3c">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"AutoDealer","@id":"https://www.hannoauto.se/#foretag","name":"Hanno Auto","legalName":"Hanno Group AB","url":"https://www.hannoauto.se/","logo":"https://www.hannoauto.se/assets/hanno-auto-logo.svg","image":"https://www.hannoauto.se/assets/og.jpg","telephone":"+46767029991","email":"info@hannoauto.se","address":{"@type":"PostalAddress","streetAddress":"Brunnsängsvägen 20","postalCode":"152 42","addressLocality":"Södertälje","addressCountry":"SE"},"openingHoursSpecification":{"@type":"OpeningHoursSpecification","dayOfWeek":["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],"opens":"08:00","closes":"20:00"}}</script>
<?= $jsonld ?>
<script src="/assets/site.js?v=cb540f3c" defer></script>
</head>
<body>
<a class="skip" href="#innehall">Till innehållet</a>
<header class="top">
  <a class="logo" href="/"><img src="/assets/hanno-auto-logo.svg" width="190" height="40" alt="Hanno Auto, till startsidan"></a>
  <nav class="nav" aria-label="Huvudmeny">
    <a href="/bilar">Bilar i lager</a>
    <a href="/salj-bil">Sälj din bil</a>
    <a href="/finansiering">Finansiering</a>
    <a href="/garanti-tillval">Garanti och tillval</a>
    <a href="/om-oss">Om oss</a>
    <a href="/kontakt">Kontakt</a>
  </nav>
  <a class="tel" href="tel:+46767029991">076-702 99 91</a>
  <button class="menuknapp" type="button" popovertarget="meny">Meny</button>
</header>
<div class="meny" id="meny" popover>
  <div class="meny-topp">
    <img src="/assets/hanno-auto-logo.svg" width="190" height="40" alt="">
    <button class="menuknapp" type="button" popovertarget="meny" popovertargetaction="hide">Stäng</button>
  </div>
  <nav aria-label="Meny">
    <a href="/bilar">Bilar i lager</a>
    <a href="/salj-bil">Sälj din bil</a>
    <a href="/finansiering">Finansiering</a>
    <a href="/garanti-tillval">Garanti och tillval</a>
    <a href="/om-oss">Om oss</a>
    <a href="/kontakt">Kontakt</a>
  </nav>
  <p><a href="tel:+46767029991">Ring 076-702 99 91</a><br>Alla dagar 08–20</p>
</div>
<main id="innehall">
<div id="bil" aria-live="polite">
  <section class="bilsida"><div class="bil-topp"><a class="bak" href="/bilar">Alla bilar</a><h1><?= h($rubrik) ?></h1></div><div class="scen"></div><div class="bil-golv"></div></section>
</div>
</main>
<footer class="fot">
  <div class="fot-in">
    <a class="logo" href="/"><img src="/assets/hanno-auto-logo.svg" width="266" height="56" alt="Hanno Auto, till startsidan"></a>
    <p><a href="tel:+46767029991">076-702 99 91</a><br><a href="mailto:info@hannoauto.se">info@hannoauto.se</a></p>
    <p><a href="https://www.google.com/maps/search/?api=1&amp;query=Hanno+Auto+Brunns%C3%A4ngsv%C3%A4gen+20+S%C3%B6dert%C3%A4lje" target="_blank" rel="noopener">Brunnsängsvägen 20<br>152 42 Södertälje</a></p>
    <p>Alla dagar 08–20<br>Boka tid innan du kommer</p>
    <nav aria-label="Sidfot">
      <a href="/bilar">Bilar i lager</a>
      <a href="/salj-bil">Sälj din bil</a>
      <a href="/finansiering">Finansiering</a>
      <a href="/garanti-tillval">Garanti och tillval</a>
      <a href="/om-oss">Om oss</a>
      <a href="/kontakt">Kontakt</a>
      <a href="https://www.blocket.se/mobility/search/car?orgId=7974407" target="_blank" rel="noopener">Hanno Auto på Blocket</a>
      <a href="/integritetspolicy">Integritetspolicy</a>
    </nav>
    <small>Hanno Group AB, org.nr 559501-5230. Godkänd för <span class="hel">F-skatt</span>. Momsregistrerad.</small>
  </div>
</footer>
</body>
</html>
