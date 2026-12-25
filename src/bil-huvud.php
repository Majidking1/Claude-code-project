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
