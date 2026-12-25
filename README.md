# hannoauto.se

Ny sajt för Hanno Auto i Södertälje. Vanlig HTML, CSS och JavaScript, plus två små PHP-filer. Inga ramverk och inga beroenden.

## Lägga upp sajten

1. Ta en säkerhetskopia av allt som ligger på webbhotellet, även `.htaccess` (dold fil).
2. Kör `node build.mjs`. Resultatet hamnar i `public/`.
3. Ladda upp innehållet i `public/` till webbroten.
4. **Låt `cars-feed.php` och `send-value.php` ligga kvar.** De finns bara på webbhotellet. Sajten hämtar lagret från den första och skickar värderingsformuläret till den andra.
5. Prova: `/bilar`, en bilsida, `/sitemap.xml` och ett testformulär på `/salj-bil`.

Adresserna är desamma som tidigare. Nytt är `/bil?id=...` (en sida per bil), `/integritetspolicy`, `/sitemap.xml` och en egen 404-sida.

## Mappar

| Mapp | Innehåll |
|---|---|
| `src/pages/` | Texterna, en fil per sida |
| `src/layout.html` | Sidhuvud, meny och sidfot |
| `static/` | CSS, JavaScript, typsnitt, bilder, `.htaccess`, sitemap |
| `dev/` | Testserver, sparat lager för test och förhandsvisning |

## Testa lokalt

    node build.mjs
    HANNO_FEED=$PWD/dev/lager.json php -S localhost:8080 -t public dev/server.php

## Så fungerar bilarna

Bilarna läses från `cars-feed.php`. Läggs en bil in eller tas bort i lagret ändras sajten av sig själv. Bilarna står kant i kant, och `site.js` mäter var golvlisten sitter i varje foto så att väggen blir obruten. Det bygger på att nya bilar fotas mot samma bakgrund som i dag.

Utseendet beskrivs i `DESIGN.md`.
