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
  // extra = { r: 1 razzia / 2 tettergenocide, n: aantal man } voor een razzia-foto
  async function add(d, th, extra) {
    const name = who.name(), place = who.place && who.place();
    if (!name || who.test || !(place === 0 || place === 1)) return;
    const t = Math.round(Date.now() / 1000), y = yearOf(t);
    try {
      let r = await fetch(`${DB}/dossier/${y}.json`, { method: 'POST', body: JSON.stringify({ name, place, t, th, ...(extra || {}) }) });
      if (!r.ok && extra) r = await fetch(`${DB}/dossier/${y}.json`, { method: 'POST', body: JSON.stringify({ name, place, t, th }) });   // oude regels: dan als gewone foto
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
  .dcard.rz{grid-column:span 2;background:#fff;box-shadow:0 0 0 3px #d0222c,0 0 0 6px #1d4fb8,0 4px 10px #0007}
  .dcard.rz .tag{position:absolute;left:-4px;right:-4px;top:12px;transform:rotate(-6deg);background:#d0222c;color:#fff;font:15px/1.4 Bangers,sans-serif;letter-spacing:1px;box-shadow:0 2px 4px #0006;z-index:1}
  .dcard.rz.tg .tag{background:linear-gradient(90deg,#d0222c,#1d4fb8)}
  .repBtn{display:block;width:100%;margin:0 0 14px;border:2px solid #3b2410;background:#fbf8f0;color:#2b1c0c;border-radius:8px;padding:12px;
    font:800 16px "Courier New",Courier,monospace;letter-spacing:1px;cursor:pointer;box-shadow:0 3px 0 #3b2410}
  .repBtn:active{transform:translateY(2px);box-shadow:0 1px 0 #3b2410}
  #repView{position:fixed;inset:0;z-index:45;background:#05070ff0;overflow-y:auto;display:flex;flex-direction:column;align-items:center;gap:12px;padding:calc(env(safe-area-inset-top) + 16px) 16px calc(env(safe-area-inset-bottom) + 20px)}
  #repView canvas{width:min(100%,460px);height:auto;box-shadow:0 20px 50px #000;border-radius:3px}
  #repView .row{display:flex;gap:10px}
  #repView button{border:0;border-radius:999px;padding:12px 18px;font:700 15px Archivo,sans-serif;cursor:pointer;min-height:46px}
  #repView .save{background:var(--gold);color:#14110f}#repView .cls{background:#ffffff1f;color:var(--ink)}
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
    if (who.name() && reportReady(year)) {
      const rb = el('button', 'repBtn', '📄 Jouw jaarrapport ' + year);
      rb.addEventListener('click', () => report(year));
      f.append(rb);
    }
    const all = items || [];
    const names = [...new Set(all.map(i => i.name))].sort((a, b) => a.localeCompare(b));
    const shown = all.filter(i => who_ === 'Iedereen' || i.name === who_);
    const h = el('div', 'dhead'); h.append(el('b', null, 'DOSSIER ' + year));
    h.append(`Bewijsstukken: ${all.length} · Verdachten: ${names.length}`);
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
      const c = el('button', 'dcard' + (it.r ? ' rz' + (it.r === 2 ? ' tg' : '') : '')); c.style.setProperty('--r', ((parseInt(it.id.slice(-3), 36) % 7) - 3) + 'deg');
      const img = el('img'); img.src = it.th; img.alt = (it.r ? 'Razzia-foto van ' : 'Selfie van ') + it.name; img.loading = 'lazy';
      if (it.r) c.append(el('div', 'tag', (it.r === 2 ? 'TETTERGENOCIDE' : 'RAZZIA') + (it.n ? ' · ' + it.n + ' man' : '')));
      c.append(img, el('div', 'n', it.r ? 'Arrestatiefoto · ' + it.name : it.name), el('div', 'm', fmtTime(it.t) + ' · ' + (BARS[it.place] || '')));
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
    const pl = el('div', 'plate'); pl.append(el('b', null, it.r ? (it.r === 2 ? 'TETTERGENOCIDE' : 'RAZZIA') + (it.n ? ' · ' + it.n + ' man' : '') : it.name), it.r ? 'Arrestatiefoto door ' + it.name : 'Kroegkompas politie', el('br'), fmtDate(it.t) + ' · ' + fmtTime(it.t), el('br'), BARS[it.place] || '');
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
        items.push({ id, name: x.name.slice(0, 20), place: x.place, t: +x.t || 0, th: x.th, r: x.r === 1 || x.r === 2 ? x.r : 0, n: +x.n || 0 });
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

  // ---------- jaarrapport ----------
  const nowNight = () => new Date(Date.now() - 6 * 3600 * 1000);
  function reportReady(y) {
    if (location.hash === '#jaarrapport') return true;
    const n = nowNight();
    return y < n.getFullYear() || (y === n.getFullYear() && n.getMonth() === 11 && n.getDate() === 31);
  }
  const MONTHS = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  const DAYS = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  const weekOf = ymd => { const [y, m, d] = ymd.split('-').map(Number); return Math.floor((Date.UTC(y, m - 1, d) / 864e5 + 3) / 7); };
  const nl = ymd => { const [y, m, d] = ymd.split('-').map(Number); return d + ' ' + MONTHS[m - 1]; };

  async function stats(y) {
    const me = who.name().trim(), key = me.toLowerCase();
    const raw = await fetch(`${DB}/rang/${y}.json`).then(r => r.json()).catch(() => null) || {};
    const per = {};   // naam -> Set(sleutels)
    for (const id in raw) {
      const r = raw[id]; if (!r || typeof r.name !== 'string' || !r.v) continue;
      const k = r.name.trim().toLowerCase(), set = per[k] || (per[k] = new Set());
      for (const kk in r.v) if (r.v[kk] === true && /^[rg]?[01]_\d{4}-\d{2}-\d{2}$/.test(kk)) set.add(kk);
    }
    // razzia's: r = meegemaakt (telt als bonuspunt), g = het was een tettergenocide
    const all = [...(per[key] || [])], rz = all.filter(k => k[0] === 'r').length, tg = all.filter(k => k[0] === 'g').length;
    const gen = {}; for (const k in per) gen[k] = [...per[k]].filter(kk => kk[0] === 'g').length;
    for (const k in per) per[k] = new Set([...per[k]].filter(kk => kk[0] !== 'g'));
    const mine = [...(per[key] || [])].filter(k => k[0] !== 'r').map(k => ({ bar: +k[0], day: k.slice(2) }));
    const bars = [0, 0]; mine.forEach(v => bars[v.bar]++);
    const days = [...new Set(mine.map(v => v.day))].sort();
    const total = mine.length;
    // langste streak in weken
    const weeks = [...new Set(days.map(weekOf))].sort((a, b) => a - b);
    let best = 0, run = 0, prev = null;
    for (const w of weeks) { run = prev != null && w === prev + 1 ? run + 1 : 1; best = Math.max(best, run); prev = w; }
    const count = arr => { const c = {}; arr.forEach(x => c[x] = (c[x] || 0) + 1); return Object.entries(c).sort((a, b) => b[1] - a[1])[0]; };
    const month = days.length ? count(days.map(d => +d.slice(5, 7) - 1)) : null;
    const wday = days.length ? count(days.map(d => { const [a, b, c] = d.split('-').map(Number); return new Date(a, b - 1, c).getDay(); })) : null;
    const totals = Object.entries(per).map(([k, s]) => [k, s.size + 2 * (gen[k] || 0)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]);
    let pos = 0; totals.forEach((x, i) => { if (x[0] === key) pos = totals.findIndex(t => t[1] === x[1]) + 1; });
    const ranks = window.rank ? rank.ranks : [{ n: 'Aspirant', at: 0 }];
    let level = 0; ranks.forEach((rk, i) => { if (total + rz + 2 * tg >= rk.at) level = i; });
    const mySelfies = (y === year && items ? items : await fetch(`${DB}/dossier/${y}.json`).then(r => r.json()).then(o => Object.entries(o || {}).map(([id, x]) => ({ id, ...x }))).catch(() => []))
      .filter(i => typeof i.name === 'string' && i.name.trim().toLowerCase() === key).sort((a, b) => b.t - a.t);
    let photo = mySelfies[0] ? mySelfies[0].th : null;
    if (mySelfies[0]) try { const j = await fetch(`${DB}/dossierFoto/${y}/${mySelfies[0].id}.json`).then(r => r.json()); if (j && j.d) photo = j.d; } catch (e) {}
    return { me, y, total, rz, tg, bars, days, best, month, wday, pos, of: totals.length, level, rank: ranks[level].n, selfies: mySelfies.length, photo };
  }

  function verdict(s) {
    if (!s.total) return 'Verdachte heeft zich dit jaar niet laten zien. Uiterst verdacht.';
    if (s.pos === 1) return 'Verdachte is de grootste bedreiging voor de biervoorraad van ' + s.y + '. Levenslang tap.';
    if (s.best >= 4) return 'Verdachte vertoont structureel kroeggedrag. Recidive is vrijwel zeker.';
    if (s.bars[0] && s.bars[1] && Math.abs(s.bars[0] - s.bars[1]) <= 1) return 'Verdachte opereert in beide kroegen. Extreem moeilijk te volgen.';
    return 'Verdachte blijft onder observatie. Volgend jaar beter je best doen.';
  }

  const loadImg = src => new Promise(res => { if (!src) return res(null); const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });

  async function drawReport(s) {
    const W = 1080, H = 1800, c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    // papier
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f7f1e1'); g.addColorStop(1, '#eadfc4');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 2500; i++) { x.fillStyle = `rgba(120,90,40,${Math.random() * .05})`; x.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
    x.strokeStyle = '#2b1c0c'; x.lineWidth = 4; x.strokeRect(40, 40, W - 80, H - 80); x.lineWidth = 1.5; x.strokeRect(52, 52, W - 104, H - 104);
    const mono = (sz, w = 'bold') => `${w} ${sz}px "Courier New", Courier, monospace`;
    x.fillStyle = '#2b1c0c'; x.textAlign = 'center';
    x.font = mono(30); x.fillText('KROEGKOMPAS POLITIE', W / 2, 120);
    x.font = mono(62); x.fillText('JAARRAPPORT ' + s.y, W / 2, 195);
    x.font = mono(26, 'normal'); x.fillText('PROCES-VERBAAL NR. ' + s.y + '-' + String(s.me.length * 137 + s.total * 7).padStart(4, '0'), W / 2, 240);
    x.beginPath(); x.moveTo(90, 270); x.lineTo(W - 90, 270); x.stroke();
    // mugshot
    const px = 90, py = 310, ps = 380;
    x.fillStyle = '#d6dadf'; x.fillRect(px, py, ps, ps);
    x.strokeStyle = '#9aa1ab'; x.lineWidth = 1;
    for (let k = 0; k <= 8; k++) { x.beginPath(); x.moveTo(px, py + k * ps / 8); x.lineTo(px + ps, py + k * ps / 8); x.stroke(); }
    const ph = await loadImg(s.photo);
    if (ph) { x.save(); x.filter = 'grayscale(.35) contrast(1.08)'; x.drawImage(ph, px + 20, py + 20, ps - 40, ps - 40); x.restore(); }
    else { x.fillStyle = '#9aa1ab'; x.font = mono(26); x.textAlign = 'center'; x.fillText('GEEN FOTO', px + ps / 2, py + ps / 2); }
    x.strokeStyle = '#2b1c0c'; x.lineWidth = 5; x.strokeRect(px, py, ps, ps);
    x.fillStyle = '#111'; x.fillRect(px, py + ps + 10, ps, 70);
    x.fillStyle = '#f4f4f4'; x.font = mono(34); x.textAlign = 'center'; x.fillText(s.me.toUpperCase().slice(0, 16), px + ps / 2, py + ps + 57);
    // rang
    x.textAlign = 'left'; x.fillStyle = '#2b1c0c';
    const rx = 520;
    x.font = mono(24, 'normal'); x.fillText('VERDACHTE', rx, 340);
    x.font = mono(44); x.fillText(s.me.toUpperCase().slice(0, 14), rx, 392);
    x.font = mono(24, 'normal'); x.fillText('RANG', rx, 460);
    if (window.rank) { const b = await loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(rank.badge(s.level, 120).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '))); if (b) x.drawImage(b, rx, 480, 120, 120); }
    x.font = mono(32); wrap(x, s.rank, rx + 140, 530, W - rx - 230, 38);
    x.font = mono(24, 'normal'); x.fillText('POSITIE RANGLIJST', rx, 660);
    x.font = mono(44); x.fillText(s.pos ? '#' + s.pos + ' van ' + s.of : '-', rx, 712);
    // feiten
    let y = 840;
    x.beginPath(); x.moveTo(90, y - 50); x.lineTo(W - 90, y - 50); x.stroke();
    x.font = mono(30); x.fillText('VASTGESTELDE FEITEN', 90, y); y += 60;
    const fav = s.bars[0] === s.bars[1] ? 'Beide even vaak' : s.bars[0] > s.bars[1] ? 'R.S.V. Laurentius' : 'De Pui';
    const rows = [
      ['Keren op locatie', String(s.total)],
      ['Laurentius / De Pui', s.bars[0] + ' / ' + s.bars[1]],
      ['Favoriete kroeg', s.total ? fav : '-'],
      ['Langste streak', s.best ? s.best + (s.best === 1 ? ' week' : ' weken op rij') : '-'],
      ['Eerste delict', s.days[0] ? nl(s.days[0]) : '-'],
      ['Laatste delict', s.days.length ? nl(s.days[s.days.length - 1]) : '-'],
      ['Drukste maand', s.month ? MONTHS[s.month[0]] : '-'],
      ['Favoriete avond', s.wday ? DAYS[s.wday[0]] : '-'],
      ['Selfies in dossier', String(s.selfies)],
      ["Razzia's meegemaakt", s.rz ? s.rz + (s.tg ? ' (' + s.tg + ' tettergenocide' + (s.tg === 1 ? ')' : 's)') : '') : '-'],
    ];
    for (const [k, v] of rows) {
      x.font = mono(28, 'normal'); x.textAlign = 'left'; x.fillText(k, 110, y);
      x.font = mono(30); x.textAlign = 'right'; x.fillText(v, W - 110, y);
      x.setLineDash([4, 8]); x.beginPath(); x.moveTo(110, y + 14); x.lineTo(W - 110, y + 14); x.strokeStyle = '#8a6a3a'; x.lineWidth = 1.5; x.stroke(); x.setLineDash([]);
      y += 52;
    }
    // conclusie
    y += 30; x.textAlign = 'left'; x.fillStyle = '#2b1c0c';
    x.font = mono(30); x.fillText('CONCLUSIE', 90, y); y += 46;
    x.font = mono(28, 'normal'); y = wrap(x, verdict(s), 90, y, W - 180, 38);
    // handtekening + stempel
    x.font = mono(24, 'normal'); x.textAlign = 'right'; x.fillText('Getekend, de Hoofdcommissaris pils', W - 90, H - 110);
    x.save(); x.strokeStyle = '#2b1c0c'; x.lineWidth = 3; x.beginPath(); x.moveTo(W - 430, H - 150);
    x.bezierCurveTo(W - 380, H - 200, W - 340, H - 120, W - 290, H - 170); x.bezierCurveTo(W - 250, H - 210, W - 220, H - 130, W - 120, H - 175); x.stroke(); x.restore();
    x.save(); x.translate(260, H - 190); x.rotate(-.18); x.globalAlpha = .78; x.strokeStyle = '#b3261e'; x.fillStyle = '#b3261e'; x.lineWidth = 7;
    x.strokeRect(-170, -55, 340, 110); x.lineWidth = 2; x.strokeRect(-158, -43, 316, 86);
    x.font = mono(46); x.textAlign = 'center'; x.fillText('GEARCHIVEERD', 0, 16); x.restore();
    return c;
  }
  function wrap(x, text, tx, ty, maxW, lh) {
    const words = text.split(' '); let line = '';
    for (const w of words) { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > maxW && line) { x.fillText(line, tx, ty); ty += lh; line = w; } else line = t; }
    if (line) { x.fillText(line, tx, ty); ty += lh; }
    return ty;
  }

  async function report(y) {
    const o = el('div'); o.id = 'repView';
    o.append(el('div', 'dempty', 'Rapport opmaken…')); document.body.append(o);
    if (document.fonts) await document.fonts.ready;
    const s = await stats(y), c = await drawReport(s);
    o.textContent = '';
    const row = el('div', 'row'), save = el('button', 'save', 'Opslaan of delen'), cls = el('button', 'cls', 'Sluiten');
    row.append(save, cls); o.append(c, row);
    cls.addEventListener('click', () => o.remove());
    save.addEventListener('click', () => c.toBlob(async blob => {
      const file = new File([blob], `jaarrapport-${y}-${s.me}.png`, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: 'Jaarrapport ' + y }); return; } catch (e) { if (e.name === 'AbortError') return; } }
      const a = el('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.append(a); a.click(); a.remove();
    }, 'image/png'));
  }

  window.dossier = { add, open, report };
  if (location.hash === '#dossier' || location.hash === '#jaarrapport') open();
})();
