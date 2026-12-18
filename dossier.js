// Bewijsmateriaal: elk jaar een politiedossier met alle selfies van dat jaar.
// Opslag: /dossier/<jaar>/<id> = { name, place, t, th (kleine foto) }  en  /dossierFoto/<jaar>/<id> = { d (grote foto) }
(function () {
  if (!window.who || !who.db) return;
  const DB = who.db.replace(/\/$/, '');
  const BARS = ['Laurentius', 'De Pui'];
  const $ = id => document.getElementById(id);
  const yearOf = t => new Date((t - 6 * 3600) * 1000).getFullYear();   // nacht loopt door tot 6 uur
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  // ---------- opslaan ----------
  async function add(d, th) {
    const name = who.name(), place = who.place && who.place();
    if (!name || who.test || !(place === 0 || place === 1)) return;
    const t = Math.round(Date.now() / 1000), y = yearOf(t);
    try {
      const r = await fetch(`${DB}/dossier/${y}.json`, { method: 'POST', body: JSON.stringify({ name, place, t, th }) });
      const j = await r.json();
      if (j && j.name) await fetch(`${DB}/dossierFoto/${y}/${j.name}.json`, { method: 'PUT', body: JSON.stringify({ d }) });
    } catch (e) {}
  }

  // ---------- scherm ----------
  const css = document.createElement('style');
  css.textContent = `
  .dosBtn{position:absolute;top:calc(env(safe-area-inset-top) + 12px);left:124px;z-index:3;border:0;border-radius:999px;background:#ffffff1f;color:var(--ink);font:600 13px Archivo,sans-serif;padding:8px 12px;min-height:36px;cursor:pointer}
  .dosBtn:focus-visible{outline:3px solid var(--gold)}
  #dossier{gap:12px;overflow-y:auto;align-items:center}
  #dossier .top{max-width:520px}
  #dossier h2{font:clamp(30px,9vw,42px)/1 Bangers,sans-serif;letter-spacing:.5px;color:var(--gold);text-align:left}
  .dtabs{display:flex;gap:4px;width:100%;max-width:520px;padding-left:14px;margin-bottom:-12px;position:relative;z-index:1}
  .dtab{border:0;border-radius:10px 10px 0 0;padding:8px 14px 12px;font:700 14px "Courier New",Courier,monospace;letter-spacing:1px;background:#b89a5e;color:#3b2410;cursor:pointer}
  .dtab.on{background:#e3cf9e}
  .folder{position:relative;width:100%;max-width:520px;border-radius:6px 14px 14px 14px;padding:22px 14px 26px;color:#2b1c0c;
    background:linear-gradient(180deg,#e3cf9e,#d8c08a 60%,#cdb279);box-shadow:0 18px 40px #000a,inset 0 0 40px #8a5a2a44}
  .folder::before{content:'';position:absolute;inset:8px;border:1.5px dashed #8a6a3a55;border-radius:8px;pointer-events:none}
  .stamp{position:absolute;right:14px;top:14px;transform:rotate(9deg);border:3px solid #b3261e;color:#b3261e;border-radius:6px;padding:3px 8px;font:800 15px "Courier New",Courier,monospace;letter-spacing:2px;opacity:.75;mix-blend-mode:multiply}
  .dhead{font:700 13px/1.5 "Courier New",Courier,monospace;letter-spacing:.5px;margin:0 0 10px;padding-right:130px}
  .dhead b{font-size:20px;letter-spacing:2px;display:block}
  .dchips{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 12px}
  .dchip{border:1.5px solid #6b4a1f;background:transparent;color:#3b2410;border-radius:999px;padding:5px 10px;font:700 12px "Courier New",Courier,monospace;cursor:pointer}
  .dchip.on{background:#3b2410;color:#e3cf9e}
  .dnight{font:700 12px "Courier New",Courier,monospace;letter-spacing:1.5px;text-transform:uppercase;border-bottom:1.5px solid #8a6a3a88;padding:10px 0 4px;margin-bottom:10px}
  .dgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(82px,1fr));gap:14px 10px;margin-bottom:6px}
  .dcard{position:relative;background:#fbf8f0;padding:6px 6px 8px;box-shadow:0 3px 6px #0005;transform:rotate(var(--r));border:0;cursor:pointer;text-align:center;color:#2b1c0c}
  .dcard::before{content:'';position:absolute;left:50%;top:-8px;width:14px;height:20px;margin-left:-7px;border:2.5px solid #9aa1ab;border-bottom:0;border-radius:7px 7px 0 0}
  .dcard img{display:block;width:100%;aspect-ratio:1;object-fit:cover;filter:contrast(1.05) saturate(.9)}
  .dcard .n{font:700 11px "Courier New",Courier,monospace;text-transform:uppercase;margin-top:5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .dcard .m{font:10px "Courier New",Courier,monospace;opacity:.75}
  .dempty{font:700 14px "Courier New",Courier,monospace;text-align:center;padding:30px 10px}
  #dosView{position:fixed;inset:0;z-index:40;background:#05070fe8;display:flex;align-items:center;justify-content:center;padding:20px;cursor:pointer}
  .mug{position:relative;width:min(340px,100%);background:repeating-linear-gradient(0deg,#cfd3d8 0 1px,transparent 1px 20px),linear-gradient(#e9ecef,#c9ced4);
    padding:24px 26px 18px;border-radius:6px;box-shadow:0 20px 50px #000;text-align:center}
  .mug .scale{position:absolute;left:6px;top:18px;bottom:76px;width:18px;font:9px "Courier New",monospace;color:#333;display:flex;flex-direction:column;justify-content:space-between}
  .mug img{width:100%;aspect-ratio:1;object-fit:cover;border:3px solid #222;background:#999}
  .plate{margin-top:12px;background:#111;color:#f4f4f4;font:700 13px/1.45 "Courier New",Courier,monospace;letter-spacing:1px;padding:8px 10px;border-radius:3px;text-transform:uppercase}
  .plate b{font-size:17px;letter-spacing:2px;display:block}
  .mug .close{margin-top:10px;font:600 12px Archivo,sans-serif;color:#333}`;
  document.head.appendChild(css);

  const btn = el('button', 'dosBtn', '🗂️ Dossier');
  $('home').appendChild(btn);
  const sec = el('section'); sec.id = 'dossier'; sec.className = 'view'; sec.hidden = true;
  sec.innerHTML = '<div class="top"><button class="back" id="dosBack" aria-label="Terug">&#8592;</button><h2>Bewijsmateriaal</h2></div><div id="dosBody" style="display:contents"></div>';
  $('party').before(sec);

  let year = null, years = [], items = [], who_ = 'Iedereen';
  const fmtNight = t => new Date((t - 6 * 3600) * 1000).toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' });
  const fmtTime = t => new Date(t * 1000).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' });
  const fmtDate = t => new Date(t * 1000).toLocaleDateString('nl-NL', { day: '2-digit', month: '2-digit', year: 'numeric' });

  function draw() {
    const body = $('dosBody'); body.textContent = '';
    if (years.length > 1) {
      const tabs = el('div', 'dtabs');
      years.forEach(y => { const b = el('button', 'dtab' + (y === year ? ' on' : ''), String(y)); b.addEventListener('click', () => load(y)); tabs.append(b); });
      body.append(tabs);
    }
    const f = el('div', 'folder');
    f.append(el('div', 'stamp', 'VERTROUWELIJK'));
    const all = items || [];
    const names = [...new Set(all.map(i => i.name))].sort((a, b) => a.localeCompare(b));
    const shown = all.filter(i => who_ === 'Iedereen' || i.name === who_);
    const h = el('div', 'dhead'); h.append(el('b', null, 'DOSSIER ' + year));
    h.append('Zaak: Kroegkompas', el('br'), `Bewijsstukken: ${all.length} · Verdachten: ${names.length}`);
    f.append(h);
    if (names.length > 1) {
      const ch = el('div', 'dchips');
      ['Iedereen', ...names].forEach(n => { const b = el('button', 'dchip' + (n === who_ ? ' on' : ''), n); b.addEventListener('click', () => { who_ = n; draw(); }); ch.append(b); });
      f.append(ch);
    }
    if (!all.length) f.append(el('div', 'dempty', items === null ? 'Dossier laden…' : 'Nog geen bewijsmateriaal dit jaar. Maak een selfie als je op locatie bent.'));
    let night = null, grid = null;
    for (const it of shown) {
      const n = fmtNight(it.t);
      if (n !== night) { night = n; f.append(el('div', 'dnight', n)); grid = el('div', 'dgrid'); f.append(grid); }
      const c = el('button', 'dcard'); c.style.setProperty('--r', ((parseInt(it.id.slice(-3), 36) % 7) - 3) + 'deg');
      const img = el('img'); img.src = it.th; img.alt = 'Selfie van ' + it.name; img.loading = 'lazy';
      c.append(img, el('div', 'n', it.name), el('div', 'm', fmtTime(it.t) + ' · ' + (BARS[it.place] || '')));
      c.addEventListener('click', () => view(it));
      grid.append(c);
    }
    body.append(f);
  }

  async function view(it) {
    const o = el('div'); o.id = 'dosView';
    const m = el('div', 'mug');
    const sc = el('div', 'scale'); ['200', '190', '180', '170', '160'].forEach(v => sc.append(el('span', null, v)));
    const img = el('img'); img.src = it.th; img.alt = 'Selfie van ' + it.name;
    const pl = el('div', 'plate'); pl.append(el('b', null, it.name), 'Kroegkompas politie', el('br'), fmtDate(it.t) + ' · ' + fmtTime(it.t), el('br'), BARS[it.place] || '');
    m.append(sc, img, pl, el('div', 'close', 'Tik om te sluiten'));
    o.append(m); document.body.append(o);
    o.addEventListener('click', () => o.remove());
    try {   // grote foto pas laden als je hem opent
      const r = await fetch(`${DB}/dossierFoto/${year}/${it.id}.json`); const j = await r.json();
      if (j && typeof j.d === 'string' && j.d.startsWith('data:image/jpeg;base64,')) img.src = j.d;
    } catch (e) {}
  }

  async function load(y) {
    year = y; items = null; who_ = 'Iedereen'; draw();
    try {
      const r = await fetch(`${DB}/dossier/${y}.json`); const raw = await r.json();
      items = [];
      if (raw && typeof raw === 'object') for (const id in raw) {
        const x = raw[id];
        if (!x || typeof x.name !== 'string' || typeof x.th !== 'string' || !x.th.startsWith('data:image/jpeg;base64,')) continue;
        items.push({ id, name: x.name.slice(0, 20), place: x.place, t: +x.t || 0, th: x.th });
      }
      items.sort((a, b) => b.t - a.t);
    } catch (e) { items = []; }
    if (!sec.hidden) draw();
  }

  async function open() {
    $('home').hidden = true; sec.hidden = false; sec.scrollTop = 0;
    const now = yearOf(Date.now() / 1000);
    years = [now];
    try {
      const r = await fetch(`${DB}/dossier.json?shallow=true`); const j = await r.json();
      if (j && typeof j === 'object') years = [...new Set([now, ...Object.keys(j).map(Number).filter(y => y && y <= now)])].sort((a, b) => b - a);
    } catch (e) {}
    load(now);
  }
  btn.addEventListener('click', open);
  $('dosBack').addEventListener('click', () => { sec.hidden = true; $('home').hidden = false; });

  window.dossier = { add, open };
  if (location.hash === '#dossier') open();
})();
