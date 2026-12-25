// Bygger public/ av src/ och static/.  Kör: node build.mjs
import { readFileSync, writeFileSync, readdirSync, mkdirSync, cpSync } from 'node:fs';
import { createHash } from 'node:crypto';
const SAJT = 'https://www.hannoauto.se';
const layout = readFileSync('src/layout.html', 'utf8');
mkdirSync('public', { recursive: true });
cpSync('static', 'public', { recursive: true });
const v = createHash('sha1').update(readFileSync('static/assets/site.css')).update(readFileSync('static/assets/site.js')).digest('hex').slice(0, 8);
for (const fil of readdirSync('src/pages')) {
  const [, huvud, main] = readFileSync('src/pages/' + fil, 'utf8').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const m = Object.fromEntries(huvud.split('\n').map(r => [r.slice(0, r.indexOf(':')), r.slice(r.indexOf(':') + 1).trim()]));
  const falt = {
    title: m.title, description: m.description, v, main: main.trim(), ogimage: SAJT + '/assets/og.jpg',
    canonical: m.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${SAJT}${m.path}">`, head: ''
  };
  if (m.php) Object.assign(falt, { title: '<?= h($titel) ?>', description: '<?= h($beskrivning) ?>', ogimage: '<?= h($bild) ?>', canonical: '<?= $kanonisk ?>', head: '<?= $jsonld ?>' });
  let ut = layout.replace(/\{\{(\w+)\}\}/g, (_, k) => falt[k] ?? '');
  if (m.php) ut = readFileSync('src/bil-huvud.php', 'utf8').trimEnd() + '\n' + ut;
  writeFileSync('public/' + fil.replace('.html', m.php ? '.php' : '.html'), ut);
}
console.log('public/ byggd, version', v);
