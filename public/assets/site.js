/* Hanno Auto. Lagret kommer från /cars-feed.php (samma flöde som tidigare sajt). */
(() => {
  const TEL = '+46767029991';
  const BLOCKET = 'https://www.blocket.se/mobility/search/car?orgId=7974407';
  const LUGNT = matchMedia('(prefers-reduced-motion:reduce)');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = v => String(v ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]);
  const tal = n => Math.round(n).toLocaleString('sv-SE').replace(/\s/g, '\u00a0');
  const kr = n => tal(n) + '\u00a0kr';
  const plats = () => window.hannoPlats?.() ?? location; // förhandsvisningen byter ut adressen

  /* ---------- Lagret ---------- */
  function tvatta(c) {
    const pris = Number(String(c.price ?? '').replace(/\D/g, ''));
    const id = String(c.url ?? '').match(/\/(\d+)\/?$/)?.[1];
    if (!id || !c.title) return null;
    return {
      id, pris: pris || null,
      // Blocket kallar alla Golf för "Golf I"
      namn: String(c.title).replace(/^(Volkswagen Golf) I$/, '$1').replace(/^Citroen/, 'Citroën'),
      marke: String(c.make ?? '').replace('Citroen', 'Citroën'),
      ar: Number(c.year) || null, mil: Number.isFinite(Number(c.mileage)) ? Number(c.mileage) : null,
      drivmedel: c.fuel || '', vaxellada: c.gearbox || '', drivning: c.drive || '',
      bild: /^(https:|data:image\/)/.test(c.image ?? '') ? c.image : '', url: `https://www.blocket.se/mobility/item/${id}`
    };
  }
  let lofte;
  function lager() {
    return lofte ??= (async () => {
      try {
        const s = JSON.parse(sessionStorage.getItem('lager') || 'null');
        if (s && Date.now() - s.t < 3e5) return s.d.cars.map(tvatta).filter(Boolean);
      } catch {}
      const r = await fetch('/cars-feed.php');
      if (!r.ok) throw Error(r.status);
      const d = await r.json();
      if (!d.ok || !Array.isArray(d.cars)) throw Error('flöde');
      try { sessionStorage.setItem('lager', JSON.stringify({ t: Date.now(), d })); } catch {}
      return d.cars.map(tvatta).filter(Boolean);
    })();
  }

  /* ---------- Foton ---------- */
  const storlek = (u, w) => u.replace(/\/dynamic\/[^/]+\//, `/dynamic/${w}/`);
  function foto(c, sizes, lat = true, extra = '') {
    if (!c.bild) return '<span class="foto"></span>';
    const set = c.bild.includes('/dynamic/') ? `srcset="${[480, 640, 960, 1280].map(w => `${esc(storlek(c.bild, w + 'w'))} ${w}w`).join(',')}" sizes="${sizes}"` : '';
    return `<span class="foto"><img ${set} src="${esc(c.bild)}" alt="${esc(c.namn)}${c.ar ? ', ' + c.ar : ''}, snett framifrån" width="1280" height="960" crossorigin="anonymous" ${lat ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async" draggable="false" ${extra}></span>`;
  }
  /* Hitta golvlisten (mörkaste raden vid bildens vänsterkant) så att väggen blir obruten mellan bilarna. */
  const duk = document.createElement('canvas'); duk.width = 256; duk.height = 960;
  const ritare = duk.getContext('2d', { willReadFrequently: true });
  function linjera(img) {
    try {
      ritare.drawImage(img, 0, 0, 256, 960);
      const d = ritare.getImageData(1, 560, 1, 80).data;
      let min = 1e9, y = 0;
      for (let i = 0; i < 80; i++) { const v = d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]; if (v < min) { min = v; y = i; } }
      if (min < 240) img.style.setProperty('--l', ((560 + y - 425) / 9.6).toFixed(2));
    } catch {}
  }
  document.addEventListener('load', e => { if (e.target.matches?.('.foto img')) linjera(e.target); }, true);
  // Fel vid laddning: prova grundbilden en gång, visa sedan tom studioplats i stället för trasig bild
  document.addEventListener('error', e => {
    const i = e.target; if (!i.matches?.('.foto img')) return;
    if (i.srcset) { const u = i.getAttribute('src'); i.removeAttribute('srcset'); i.src = u + '?om=1'; } else i.remove();
  }, true);

  const fakta = c => [c.ar, c.mil != null && tal(c.mil) + '\u00a0mil', c.vaxellada, c.drivmedel].filter(Boolean).map((x, i, a) => `<span class="hel">${esc(x)}${i < a.length - 1 ? ',' : ''}</span>`).join(' ');
  const adress = c => '/bil?id=' + c.id;
  const pris = c => c.pris ? kr(c.pris) : 'Pris på begäran';
  const kort = (c, sizes) => `<a class="kort" href="${adress(c)}">${foto(c, sizes)}<div class="kort-text"><h3>${esc(c.namn)}</h3><strong class="kort-pris">${pris(c)}</strong><p>${fakta(c)}</p></div></a>`;
  const tomPlats = `<a class="kort plats" href="/salj-bil"><span class="foto"></span><div class="kort-text"><h3>Plats för din bil</h3><p>Sälj den till oss eller byt in den.</p></div></a>`;
  const TREDJE = '(max-width:640px) 100vw,(max-width:960px) 50vw,34vw', FJARDE = '(max-width:960px) 50vw,25vw';
  const fel = `<div class="tomt"><h2>Lagret går inte att hämta just nu</h2><p>Se bilarna <a href="${BLOCKET}" target="_blank" rel="noopener">på Blocket</a> eller ring <a href="tel:${TEL}">076-702 99 91</a>.</p></div>`;
  const skelett = n => Array(n).fill('<div class="kort"><span class="foto"></span><span class="kort-text">&nbsp;</span></div>').join('');

  document.addEventListener('click', e => {
    const img = e.target.closest?.('.kort,.vagg a')?.querySelector('img');
    if (img && !e.ctrlKey && !e.metaKey) { $$('.foto').forEach(f => f.style.viewTransitionName = ''); img.parentNode.style.viewTransitionName = 'bil'; }
  });

  /* ---------- Startsidans rad med prisskala ---------- */
  function rad(rot, alla) {
    const bilar = alla.filter(c => c.pris).sort((a, b) => a.pris - b.pris);
    if (!bilar.length) return;
    const vagg = $('.vagg', rot), reglage = $('.skala input', rot), n = bilar.length;
    const lo = Math.log(bilar[0].pris), hi = Math.log(bilar[n - 1].pris) || lo + 1, spann = hi - lo || 1;
    const lage = bilar.map(c => (Math.log(c.pris) - lo) / spann);
    let nu = -1;
    vagg.innerHTML = bilar.map(c => `<a href="${adress(c)}" tabindex="-1">${foto(c, '(max-width:640px) 118vw,60vw')}</a>`).join('');
    const lankar = $$('a', vagg);
    $('.skala-streck', rot).innerHTML = lage.map(p => `<i style="left:${p * 100}%"></i>`).join('');
    const talrad = $('.skala-tal', rot);
    function priser() { // bara de priser som får plats bredvid varandra
      const w = talrad.clientWidth; let sista = -1e3;
      talrad.innerHTML = [50e3, 100e3, 200e3, 300e3, 500e3].map(p => [p, (Math.log(p) - lo) / spann])
        .filter(([, x]) => x > 0 && x < 1 && x * w - sista > 90 && (sista = x * w))
        .map(([p, x]) => `<span style="left:${x * 100}%">${kr(p)}</span>`).join('');
    }

    const bredd = () => lankar[0].offsetWidth;
    function visa(i) {
      if (i === nu) return;
      nu = i; const c = bilar[i];
      $('[data-namn]', rot).textContent = c.namn;
      $('[data-fakta]', rot).innerHTML = fakta(c);
      $('[data-pris]', rot).textContent = pris(c);
      $('[data-lank]', rot).href = adress(c);
      $('[data-lank]', rot).setAttribute('aria-label', 'Se ' + c.namn);
      reglage.setAttribute('aria-valuetext', `${c.namn}, ${pris(c)}`);
      $('[data-steg="-1"]', rot).disabled = i === 0;
      $('[data-steg="1"]', rot).disabled = i === n - 1;
      [i - 1, i, i + 1, i + 2].forEach(k => $('img', lankar[k])?.removeAttribute('loading'));
    }
    const till = (i, mjukt = true) => vagg.scrollTo({ left: Math.max(0, Math.min(n - 1, i)) * bredd(), behavior: mjukt && !LUGNT.matches ? 'smooth' : 'instant' });
    let drar = false, bokad = 0, sist = bredd();
    vagg.addEventListener('scroll', () => {
      if (bokad) return;
      bokad = requestAnimationFrame(() => {
        bokad = 0;
        if (bredd() !== sist) return; // fönstret ändras, matt tar hand om det
        const x = Math.max(0, Math.min(n - 1, vagg.scrollLeft / bredd())), i = Math.floor(x), t = x - i;
        visa(Math.round(x));
        if (!drar) reglage.value = 1000 * (lage[i] + ((lage[i + 1] ?? lage[i]) - lage[i]) * t);
      });
    }, { passive: true });
    reglage.addEventListener('input', () => {
      const v = reglage.value / 1000;
      drar = true; vagg.classList.add('dras');
      let i = 0; while (i < n - 2 && lage[i + 1] <= v) i++;
      const steg = lage[i + 1] - lage[i];
      vagg.scrollTo({ left: (i + (steg ? Math.min(1, Math.max(0, (v - lage[i]) / steg)) : 0)) * bredd(), behavior: 'instant' });
    });
    reglage.addEventListener('change', () => { drar = false; const i = Math.round(vagg.scrollLeft / bredd()); till(i); setTimeout(() => vagg.classList.remove('dras'), 450); });
    reglage.addEventListener('keydown', e => {
      const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -4, PageUp: 4 }[e.key];
      if (d) { e.preventDefault(); till(nu + d); } else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); till(e.key === 'Home' ? 0 : n - 1); }
    });
    $$('[data-steg]', rot).forEach(k => k.addEventListener('click', () => till(nu + Number(k.dataset.steg))));
    // Klick på en bil i kanten för fram den, klick på den i mitten öppnar den
    vagg.addEventListener('click', e => { const i = lankar.indexOf(e.target.closest('a')); if (i >= 0 && i !== nu) { e.preventDefault(); e.stopPropagation(); till(i); } }, true);
    priser();
    const start = Math.round(n * .74);
    till(start, false); visa(Math.min(start, n - 1)); reglage.value = 1000 * lage[Math.min(start, n - 1)];
    // Behåll samma bil i mitten när fönstret ändras
    const matt = new ResizeObserver(() => { if (bredd() && bredd() !== sist) { sist = bredd(); priser(); till(nu, false); } });
    matt.observe(lankar[0]);
  }

  function mening(form, alla) {
    const driv = $('[name=drivmedel]', form), namn = { Bensin: 'bensin', Diesel: 'diesel', El: 'el', 'Hybrid bensin': 'bensin och el', 'Hybrid diesel': 'diesel och el', 'Plug-in Bensin': 'laddhybrid, bensin', 'Plug-in Diesel': 'laddhybrid, diesel' };
    unika(alla, 'drivmedel').forEach(([v]) => driv.add(new Option(namn[v] ?? v.toLowerCase(), v)));
    const rakna = () => {
      const n = alla.filter(passar(new URLSearchParams(new FormData(form)))).length;
      $('[data-antal]', form).textContent = n ? `Visa ${n} ${n === 1 ? 'bil' : 'bilar'}` : 'Ingen just nu, visa ändå';
    };
    form.addEventListener('change', rakna); rakna();
  }

  /* ---------- Lagersidan ---------- */
  const unika = (bilar, f) => [...bilar.reduce((m, c) => c[f] ? m.set(c[f], (m.get(c[f]) ?? 0) + 1) : m, new Map())].sort((a, b) => a[0].localeCompare(b[0], 'sv'));
  const passar = p => c => {
    const lista = k => p.getAll(k).filter(Boolean), num = k => p.get(k) ? Number(p.get(k)) : null;
    const ord = (p.get('q') ?? '').toLocaleLowerCase('sv').split(/\s+/).filter(Boolean);
    const plan = s => s.toLocaleLowerCase('sv').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const text = plan([c.namn, c.ar, c.drivmedel, c.vaxellada].join(' '));
    return ['marke', 'drivmedel', 'vaxellada'].every(k => !lista(k).length || lista(k).includes(c[k]))
      && (num('maxpris') === null || (c.pris && c.pris <= num('maxpris')))
      && (num('maxmil') === null || (c.mil !== null && c.mil <= num('maxmil')))
      && (num('fran') === null || c.ar >= num('fran'))
      && ord.every(o => text.includes(plan(o)));
  };
  const SORT = { pris: (a, b) => (a.pris ?? 1e9) - (b.pris ?? 1e9), '-pris': (a, b) => b.pris - a.pris, mil: (a, b) => (a.mil ?? 1e9) - (b.mil ?? 1e9), '-ar': (a, b) => b.ar - a.ar };

  function filter(form, alla) {
    const p0 = new URLSearchParams(plats().search), hall = $('[data-bilar=alla]');
    for (const k of ['marke', 'drivmedel', 'vaxellada'])
      $(`[data-chips=${k}]`, form).innerHTML = unika(alla, k).map(([v, n]) => `<label><input type="checkbox" name="${k}" value="${esc(v)}" ${p0.getAll(k).includes(v) ? 'checked' : ''}><span>${esc(v)} <small>${n}</small></span></label>`).join('');
    const oppna = o => { $('.filter-mer', form).classList.toggle('oppen', o); $('.filterknapp', form).setAttribute('aria-expanded', o); };
    const g = f => alla.map(c => c[f]).filter(v => v !== null);
    const R = {
      maxpris: { min: Math.ceil(Math.min(...g('pris')) / 1e4) * 1e4, max: Math.ceil(Math.max(...g('pris')) / 1e4) * 1e4, fri: 'max', ut: v => kr(v) },
      maxmil: { min: Math.ceil(Math.min(...g('mil')) / 1e3) * 1e3, max: Math.ceil(Math.max(...g('mil')) / 1e3) * 1e3, fri: 'max', ut: v => tal(v) + ' mil' },
      fran: { min: Math.min(...g('ar')), max: Math.max(...g('ar')), fri: 'min', ut: v => v + ' eller nyare' }
    };
    for (const k in R) { const el = form.elements[k]; el.min = R[k].min; el.max = R[k].max; el.value = p0.get(k) || R[k][R[k].fri]; }
    if (['drivmedel', 'vaxellada', 'maxpris', 'maxmil', 'fran'].some(k => p0.get(k))) oppna(true);
    form.elements.q.value = p0.get('q') ?? ''; form.elements.sort.value = p0.get('sort') ?? '';

    const kor = (spara = true) => {
      const p = new URLSearchParams();
      for (const [k, v] of new FormData(form)) if (v && !(R[k] && Number(v) === R[k][R[k].fri])) p.append(k, v);
      for (const k in R) {
        const el = form.elements[k], fri = Number(el.value) === R[k][R[k].fri];
        $(`[data-ut=${k}]`, form).textContent = fri ? 'Alla' : R[k].ut(Number(el.value));
        el.style.setProperty('--p', (el.value - el.min) / (el.max - el.min || 1) * 100 + '%');
      }
      const traff = alla.filter(passar(p)); if (SORT[p.get('sort')]) traff.sort(SORT[p.get('sort')]);
      hall.innerHTML = traff.length ? traff.map(c => kort(c, FJARDE)).join('') + tomPlats
        : `<div class="tomt"><h2>Ingen bil passar just nu</h2><p>Lätta på något filter, eller ring och berätta vad du letar efter så säger vi till om något liknande är på väg in.</p><p><a class="btn" href="tel:${TEL}">Ring 076-702 99 91</a></p></div>`;
      const aktiva = [...p.keys()].filter(k => k !== 'sort').length;
      $('[data-traffar]').textContent = aktiva ? `${traff.length} av ${alla.length} bilar` : `${alla.length} bilar`;
      $('[data-rensa]').hidden = !aktiva;
      $('.filterknapp', form).textContent = aktiva ? `Filter (${aktiva})` : 'Fler filter';
      if (spara && !window.hannoPlats) try { history.replaceState(null, '', p.size ? '?' + p : plats().pathname); } catch {}
    };
    form.addEventListener('input', () => kor());
    form.addEventListener('submit', e => { e.preventDefault(); kor(); });
    $('[data-rensa]').addEventListener('click', () => {
      $$('input[type=checkbox]', form).forEach(x => x.checked = false); form.elements.q.value = '';
      for (const k in R) form.elements[k].value = R[k][R[k].fri]; kor();
    });
    $('.filterknapp', form).addEventListener('click', () => oppna(!$('.filter-mer', form).classList.contains('oppen')));
    kor(false);
  }

  /* ---------- Månadskostnad ---------- */
  let kalkylNr = 0;
  function kalkyl(rot, alla, vald) {
    const n = ++kalkylNr, valjbar = rot.hasAttribute('data-valjbil');
    const medPris = alla.filter(c => c.pris).sort((a, b) => a.pris - b.pris);
    rot.innerHTML = `<form class="kalkyl${valjbar ? ' bred' : ''}">
      <div class="kalkyl">
        ${valjbar ? `<label><span>Bil</span><select name="bil" id="k-bil${n}">${medPris.map(c => `<option value="${c.pris}">${esc(c.namn)}${c.ar ? ' ' + c.ar : ''}, ${kr(c.pris)}</option>`).join('')}<option value="">Annat pris</option></select></label>` : ''}
        <label hidden data-eget><span>Pris</span><input type="number" name="pris" id="k-pris${n}" min="10000" max="2000000" step="1000" inputmode="numeric" value="${vald?.pris ?? 150000}"></label>
        <div class="kalkyl-falt">
          <label class="hel"><span>Kontantinsats <output data-o="insats"></output></span><input type="range" name="insats" id="k-insats${n}" min="20" max="80" step="5" value="20"></label>
          <label><span>Löptid <output data-o="tid"></output></span><input type="range" name="tid" id="k-tid${n}" min="12" max="84" step="12" value="60"></label>
          <label><span>Ränta per år <output data-o="ranta"></output></span><input type="range" name="ranta" id="k-ranta${n}" min="3" max="15" step="0.25" value="7"></label>
        </div>
      </div>
      <div class="kalkyl">
        <div class="kalkyl-ut" aria-live="polite"><output data-o="manad"></output><span>i månaden</span></div>
        <p class="kalkyl-extra" data-o="mer"></p>
        <small>Ett räkneexempel, inte ett erbjudande. Räntan i exemplet har du själv ställt in. Din ränta och eventuella avgifter bestäms av långivaren efter kreditprövning.</small>
        <p class="lan-varning"><strong>Att låna kostar pengar!</strong> Om du inte kan betala tillbaka skulden i tid riskerar du en betalningsanmärkning. Det kan leda till svårigheter att få hyra bostad, teckna abonnemang och få nya lån. För stöd, vänd dig till budget- och skuldrådgivningen i din kommun. Kontaktuppgifter finns på <a href="https://www.konsumentverket.se" target="_blank" rel="noopener">konsumentverket.se</a>.</p>
      </div></form>`;
    const f = $('form', rot), o = k => $(`[data-o=${k}]`, rot);
    if (valjbar) f.elements.bil.selectedIndex = Math.floor(medPris.length * .74);
    const rakna = () => {
      if (valjbar) { $('[data-eget]', rot).hidden = f.elements.bil.value !== ''; if (f.elements.bil.value) f.elements.pris.value = f.elements.bil.value; }
      const P = Math.max(0, Number(f.elements.pris.value) || 0), ins = P * f.elements.insats.value / 100, L = P - ins;
      const tid = Number(f.elements.tid.value), r = Number(f.elements.ranta.value) / 1200;
      const m = r ? L * r / (1 - (1 + r) ** -tid) : L / tid, eff = ((1 + r) ** 12 - 1) * 100;
      o('insats').textContent = kr(ins); o('tid').textContent = `${tid} månader`;
      o('ranta').textContent = (r * 1200).toLocaleString('sv-SE') + '\u00a0%'; o('manad').textContent = kr(m);
      o('mer').textContent = `Lån ${kr(L)} på ${tid} månader. Effektiv ränta ${eff.toLocaleString('sv-SE', { maximumFractionDigits: 2 })}\u00a0% utan avgifter. Du betalar tillbaka ${kr(m * tid)} totalt.`;
      $$('input[type=range]', f).forEach(x => x.style.setProperty('--p', (x.value - x.min) / (x.max - x.min) * 100 + '%'));
    };
    f.addEventListener('input', rakna); f.addEventListener('submit', e => e.preventDefault()); rakna();
  }

  /* ---------- En bil ---------- */
  function bilsida(rot, alla) {
    const id = new URLSearchParams(plats().search).get('id'), c = alla.find(x => x.id === id);
    if (!c) {
      document.title = 'Bilen är inte kvar | Hanno Auto';
      rot.innerHTML = `<section class="sidhuvud"><div class="wall"><h1>Bilen är inte kvar</h1></div><div class="floor"><p class="lead">Den är såld eller borttagen. Här är de senaste som kommit in.</p><p><a class="btn ljus" href="/bilar">Se hela lagret</a></p></div></section><section class="del"><div class="hall tre">${alla.slice(0, 3).map(x => kort(x, TREDJE)).join('')}</div></section>`;
      return;
    }
    document.title = `${c.namn}${c.ar ? ' ' + c.ar : ''}, ${pris(c)} | Hanno Auto`;
    const arende = `Hej! Jag är intresserad av er ${c.namn}${c.ar ? ' ' + c.ar : ''} för ${pris(c)}. Finns den kvar?`.replace(/\u00a0/g, ' ');
    const lika = alla.filter(x => x.id !== id && x.pris && c.pris).sort((a, b) => Math.abs(a.pris - c.pris) - Math.abs(b.pris - c.pris)).slice(0, 3);
    const rader = [['Årsmodell', c.ar], ['Miltal', c.mil !== null && tal(c.mil) + '\u00a0mil'], ['Växellåda', c.vaxellada], ['Drivmedel', c.drivmedel], ['Drivning', c.drivning]].filter(x => x[1]);
    const tecken = c.namn.length, langst = Math.max(...c.namn.split(' ').map(s => s.length));
    rot.innerHTML = `<section class="bilsida">
        <div class="bil-topp" style="--h:${Math.min(11, 215 / tecken).toFixed(2)}vw;--hm:${Math.min(22, 205 / langst).toFixed(2)}vw"><a class="bak" href="/bilar">Alla bilar</a><h1>${c.namn.split(' ').map(o => `<span class="hel">${esc(o)}</span>`).join(' ')}</h1></div>
        <div class="scen">${foto(c, '(max-width:640px) 112vw,75vw', false)}</div>
        <div class="bil-golv"><p class="bil-pris">${pris(c)}</p><dl class="bil-fakta">${rader.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></div>
      </section>
      <div class="bil-in">
        ${c.pris ? '<section><h2>Vad blir det i månaden?</h2><div data-kalkyl></div></section>' : '<section></section>'}
        <aside>
          <section class="kontaktruta"><h2>Se den på plats</h2>
            <p>Ring eller skriv först, så vet du att bilen finns kvar och att vi har tid för dig. Vi har öppet alla dagar 08–20 på Brunnsängsvägen 20 i Södertälje.</p>
            <p class="knapprad"><a class="btn stor" href="tel:${TEL}">Ring 076-702 99 91</a><a href="sms:${TEL}?&body=${encodeURIComponent(arende)}">Skicka sms</a><a href="mailto:info@hannoauto.se?subject=${encodeURIComponent(c.namn + (c.ar ? ' ' + c.ar : ''))}&body=${encodeURIComponent(arende)}">Mejla</a></p></section>
          <section><h2>Alla bilder och utrustning</h2>
            <p>Interiörbilder, utrustningslista och bilens historik finns i vår annons.</p>
            <p><a href="${c.url}" target="_blank" rel="noopener">Öppna annonsen på Blocket</a></p></section>
          <section><h2>Har du en bil i dag?</h2>
            <p>Vi tar gärna din nuvarande bil i inbyte. <a href="/salj-bil">Få den värderad</a>.</p></section>
        </aside>
      </div>
      ${lika.length ? `<section class="del"><div class="rubrik"><h2>I samma prisklass</h2><a href="/bilar">Hela lagret</a></div><div class="hall tre">${lika.map(x => kort(x, TREDJE)).join('')}</div></section>` : ''}
      <div class="mobilrad"><strong>${pris(c)}</strong><a class="btn ljus" href="tel:${TEL}">Ring om bilen</a></div>`;
    const k = $('[data-kalkyl]', rot); if (k) kalkyl(k, alla, c);
    const img = $('.scen img', rot); if (img?.complete && img.naturalWidth) linjera(img);
  }

  /* ---------- Formulär ---------- */
  function plat(f) {
    const p = new URLSearchParams(plats().search).get('regnr');
    if (p && f.id === 'regnr') f.value = p;
    const snygga = () => { const r = f.value.toUpperCase().replace(/[^A-ZÅÄÖ0-9]/g, ''); f.value = /^[A-ZÅÄÖ]{3}\d{2}[A-Z0-9]$/.test(r) ? r.slice(0, 3) + ' ' + r.slice(3) : r; };
    f.addEventListener('blur', snygga); if (f.value) snygga();
    if (p && f.id === 'regnr') $('#miltal')?.focus({ preventScroll: true });
  }

  /* ---------- Start ---------- */
  async function start() {
    const stig = plats().pathname.replace(/\.html$|\.php$/, '');
    $$('.nav a,.meny nav a').forEach(a => a.getAttribute('href') === stig || (stig === '/bil' && a.getAttribute('href') === '/bilar') ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    $$('.plat input').forEach(plat);
    const hallar = $$('main [data-bilar]'), radEl = $('#rad'), meningEl = $('#mening'), filterEl = $('#filter'), bilEl = $('#bil');
    const behov = hallar.length || radEl || bilEl || $('[data-kalkyl]') || $('[data-antal-lager]');
    if (!behov) return;
    hallar.forEach(h => h.innerHTML = skelett({ alla: 8, senaste: 6, tre: 3 }[h.dataset.bilar]));
    let alla;
    try { alla = await lager(); if (!alla.length) throw Error('tomt'); }
    catch {
      lofte = null;
      hallar.forEach(h => h.innerHTML = fel);
      if (radEl) { $('[data-namn]', radEl).textContent = 'Ring oss om bilarna'; $('[data-fakta]', radEl).textContent = 'Lagret går inte att hämta just nu.'; $('[data-pris]', radEl).textContent = ''; $('.skala', radEl).hidden = true; $$('.pil', radEl).forEach(k => k.hidden = true); const l = $('[data-lank]', radEl); l.href = 'tel:' + TEL; l.textContent = 'Ring 076-702 99 91'; }
      if (bilEl) $('.bil-golv', bilEl).innerHTML = fel;
      if ($('[data-traffar]')) $('[data-traffar]').textContent = '';
      $$('[data-kalkyl]').forEach(k => kalkyl(k, [], null));
      return;
    }
    if (radEl) rad(radEl, alla);
    if (meningEl) mening(meningEl, alla);
    if (filterEl) filter(filterEl, alla);
    if (bilEl) bilsida(bilEl, alla);
    hallar.forEach(h => { const n = { senaste: 6, tre: 3 }[h.dataset.bilar]; if (n) h.innerHTML = alla.slice(0, n).map(c => kort(c, TREDJE)).join(''); });
    $$('main [data-kalkyl][data-valjbil]').forEach(k => kalkyl(k, alla, null));
    if ($('[data-antal-lager]')) $('[data-antal-lager]').textContent = alla.length;
    if ($('[data-marken]')) {
      $('[data-marken]').innerHTML = unika(alla, 'marke').map(([m, n]) => `<li><a href="/bilar?marke=${encodeURIComponent(m)}">${esc(m)}<small>${n}</small></a></li>`).join('');
      $('[data-marken-sektion]').hidden = false;
    }
  }
  window.hannoStart = start;
  start();
})();
