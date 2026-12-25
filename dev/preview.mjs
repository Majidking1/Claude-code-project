// Packar hela sajten i en enda HTML-fil att klicka runt i utan server.
// Kör efter build.mjs:  node dev/preview.mjs <mapp med bilfoton: annonsid.jpg> <utfil>
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
const [, , foton, ut] = process.argv;
const typ = { svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', woff2: 'font/woff2' };
const uri = f => `data:${typ[f.split('.').pop()]};base64,${readFileSync(f).toString('base64')}`;
const A = 'public/assets/';
const byt = h => h.replace(/\/assets\/([\w.-]+\.(?:svg|png|jpg|webp))/g, (_, f) => uri(A + f));
const css = readFileSync(A + 'site.css', 'utf8').replace(/url\(([\w./-]+)\)/g, (_, f) => `url("${uri(A + f)}")`).replace(/@view-transition\{[^}]*\}/, '');
const sidor = {};
for (const f of readdirSync('public').filter(f => /^(?!404).*\.html$|^bil\.php$|^404\.html$/.test(f))) {
  const h = readFileSync('public/' + f, 'utf8');
  const namn = f.replace(/\.\w+$/, '');
  sidor[namn === 'index' ? '/' : '/' + namn] = { titel: h.match(/<title>(.*?)<\/title>/)[1].replace(/<\?.*?\?>/g, 'Hanno Auto'), main: byt(h.match(/<main[^>]*>([\s\S]*)<\/main>/)[1]).replace(/<\?.*?\?>/g, '') };
}
const lager = JSON.parse(readFileSync('dev/lager.json', 'utf8'));
for (const c of lager.cars) { const f = `${foton}/${c.url.split('/').pop()}.jpg`; c.image = existsSync(f) ? uri(f) : ''; }
const js = s => JSON.stringify(s).replace(/</g, '\\u003c');
const skal = byt(readFileSync('public/index.html', 'utf8')).replace(/<main[^>]*>[\s\S]*<\/main>/, () => '<main id="innehall"></main>')
  .replace(/<link rel="(?:preload|preconnect|stylesheet|canonical|apple-touch-icon)"[^>]*>\n?/g, '').replace(/<meta property="og:image"[^>]*>\n?/, '')
  .replace(/<script src="[^>]*><\/script>/, () => `<meta name="robots" content="noindex"><style>${css}
body{position:relative;padding-top:36px}.top{top:36px}.forslag{position:absolute;inset:0 0 auto;height:36px;padding:0 var(--kant);background:#0f1112;color:#fff;font-size:.9375rem;line-height:36px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}</style>`)
  .replace(/<title>.*?<\/title>/, '<title>Hanno Auto, förslag på ny sajt</title>\n<meta name="claude:search" content="Klickbart förslag på ny webbplats för bilhandlaren Hanno Auto i Södertälje. Man bläddrar bland begagnade bilar längs en prisskala, filtrerar lagret, öppnar en sida per bil och räknar på månadskostnad. Ljusgrå studio med stora smala rubriker och blå detaljer. Bilfirma, bilhandlare, begagnade bilar, prototyp.">')
  .replace('<header class="top">', '<p class="forslag">Förslag på ny sajt. Formulär skickas inte härifrån.</p>\n<header class="top">')
  .replace('</body>', () => `<script>
const SIDOR=${js(sidor)},LAGER=${js(lager)};
let har=new URL('http://x/');
window.hannoPlats=()=>har;
window.fetch=async()=>({ok:true,json:async()=>LAGER});
function visa(u,ny=true){
  har=new URL(u,'http://x/');const s=SIDOR[har.pathname]||SIDOR['/404'];
  if(ny)try{history.pushState({u},'')}catch{}
  const byt=()=>{document.querySelector('#meny').hidePopover?.();document.querySelector('main').innerHTML=s.main;document.title=s.titel;scrollTo({top:0,behavior:'instant'});return window.hannoStart?.()};
  if(ny&&document.startViewTransition&&!matchMedia('(prefers-reduced-motion:reduce)').matches)document.startViewTransition(byt);else byt();
  const m=har.hash&&document.querySelector(har.hash);if(m)setTimeout(()=>m.scrollIntoView(),500);
}
document.querySelector('main').innerHTML=SIDOR['/'].main;
addEventListener('popstate',e=>visa(e.state?.u||'/',false));
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="/"]');if(a&&!e.defaultPrevented){e.preventDefault();visa(a.getAttribute('href'))}});
document.addEventListener('submit',e=>{if(e.defaultPrevented)return;e.preventDefault();const f=e.target;
  if(f.method==='post'){let p=f.querySelector('[role=status]');if(!p){p=document.createElement('p');p.setAttribute('role','status');f.append(p)}p.textContent='Det här är en förhandsvisning, så inget skickades. På den riktiga sajten går uppgifterna till info@hannoauto.se.'}
  else visa(f.getAttribute('action')+'?'+new URLSearchParams([...new FormData(f)].filter(x=>x[1])))});
</script>
<script>${readFileSync(A + 'site.js', 'utf8').replace(/<\/script/g, '<\\/script')}</script>
</body>`);
writeFileSync(ut, skal);
console.log(ut, (skal.length / 1e6).toFixed(1) + ' MB');
