// Ranglijst: wie was dit jaar het vaakst op locatie. 1 punt per kroeg per dag.
// Opslag: /rang/<jaar>/<id> = { name, v: { "<kroeg>_<datum>": true } } in dezelfde Firebase-database.
(function () {
  if (!window.who || !who.db) return;
  const BASE = who.db.replace(/\/$/, '') + '/rang';
  const SHORT = ['Laurentius', 'De Pui'];
  const $ = id => document.getElementById(id);

  // een avond loopt door tot 6 uur 's ochtends: na middernacht telt nog als dezelfde dag
  function nightDate() {
    const d = new Date(Date.now() - 6 * 3600 * 1000);
    const p = n => String(n).padStart(2, '0');
    return { year: d.getFullYear(), day: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}` };
  }
  const thisYear = () => nightDate().year;

  // ---------- ui ----------
  const css = document.createElement('style');
  css.textContent = `
  .rankBtn{position:absolute;top:calc(env(safe-area-inset-top) + 12px);left:14px;z-index:3;border:0;border-radius:999px;background:#ffffff1f;color:var(--ink);font:600 13px Archivo,sans-serif;padding:8px 12px;min-height:36px;cursor:pointer}
  .rankBtn:focus-visible{outline:3px solid var(--gold)}
  #rank{gap:14px;overflow-y:auto;align-items:center}
  #rank .top{max-width:480px}
  #rank h2{font:clamp(34px,10vw,46px)/1 Bangers,sans-serif;letter-spacing:.5px;color:var(--gold);text-align:left}
  .champ{position:relative;width:100%;max-width:480px;border-radius:22px;padding:30px 20px 20px;text-align:center;color:#14110f;
    background:linear-gradient(160deg,#ffe58a,#f5b700 45%,#c98c00);box-shadow:0 12px 30px #0008,inset 0 2px 0 #fff8;margin-top:22px}
  .champ svg{position:absolute;left:50%;top:-30px;width:64px;height:48px;transform:translateX(-50%);filter:drop-shadow(0 3px 3px #0006)}
  .champ .lbl{font:600 12px Archivo,sans-serif;letter-spacing:2px;text-transform:uppercase;opacity:.7}
  .champ .nm{font:clamp(40px,12vw,56px)/1 Bangers,sans-serif;letter-spacing:.5px;margin:6px 0 2px;overflow-wrap:anywhere}
  .champ .pt{font:800 18px Archivo,sans-serif}
  .champ .sub,.rrow .sub{font:600 13px Archivo,sans-serif;opacity:.75}
  .rlist{list-style:none;padding:0;width:100%;max-width:480px;display:grid;gap:8px}
  .rrow{display:flex;align-items:center;gap:12px;background:var(--card);border-radius:14px;padding:12px 14px}
  .rrow.me{outline:2px solid var(--gold)}
  .rrow .pos{font:22px Bangers,sans-serif;color:var(--gold);width:28px;text-align:center;flex:none}
  .rrow .who2{flex:1;display:flex;flex-direction:column;line-height:1.25}
  .rrow .nm{font:700 16px Archivo,sans-serif;overflow-wrap:anywhere}
  .rrow .sub{color:var(--dim);opacity:1}
  .rrow .pt{font:800 18px Archivo,sans-serif;color:var(--ink);flex:none}
  .rempty,.rprev{color:var(--dim);font-size:14px;text-align:center;max-width:340px}
  .rprev b{color:var(--gold)}`;
  document.head.appendChild(css);

  const btn = document.createElement('button');
  btn.className = 'rankBtn'; btn.textContent = '🏆 Ranglijst';
  $('home').appendChild(btn);

  const sec = document.createElement('section');
  sec.id = 'rank'; sec.className = 'view'; sec.hidden = true;
  sec.innerHTML = '<div class="top"><button class="back" id="rankBack" aria-label="Terug">&#8592;</button><h2 id="rankTitle"></h2></div>' +
    '<div id="rankBody" style="display:contents"></div>';
  $('party').before(sec);

  const CROWN = '<svg viewBox="0 0 64 48" aria-hidden="true"><defs><linearGradient id="crG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".5" stop-color="#f5b700"/><stop offset="1" stop-color="#a86f00"/></linearGradient></defs>' +
    '<path d="M6 40 L2 12 L18 24 L32 4 L46 24 L62 12 L58 40 Z" fill="url(#crG)" stroke="#6b4500" stroke-width="2" stroke-linejoin="round"/>' +
    '<rect x="6" y="38" width="52" height="8" rx="2" fill="url(#crG)" stroke="#6b4500" stroke-width="2"/>' +
    '<circle cx="2" cy="12" r="3" fill="#e4572e"/><circle cx="32" cy="4" r="3.5" fill="#4cc9f0"/><circle cx="62" cy="12" r="3" fill="#e4572e"/>' +
    '<circle cx="20" cy="42" r="2" fill="#e4572e"/><circle cx="32" cy="42" r="2" fill="#4cc9f0"/><circle cx="44" cy="42" r="2" fill="#e4572e"/></svg>';

  function tally(raw) {
    // dezelfde naam op meerdere toestellen telt als één persoon; dubbele avonden tellen één keer
    const byName = {};
    if (raw && typeof raw === 'object') for (const id in raw) {
      const r = raw[id];
      if (!r || typeof r.name !== 'string' || !r.name.trim()) continue;
      const k = r.name.trim().toLowerCase();
      const m = byName[k] || (byName[k] = { ids: [], name: r.name.trim().slice(0, 20), keys: new Set() });
      m.ids.push(id);
      if (id === who.id) m.name = r.name.trim().slice(0, 20);
      if (r.v && typeof r.v === 'object') for (const key in r.v) if (r.v[key] === true) m.keys.add(key);
    }
    const out = [];
    for (const k in byName) {
      const m = byName[k], per = [0, 0];
      for (const key of m.keys) { const i = +key[0]; if (per[i] != null) per[i]++; }
      const total = per[0] + per[1];
      if (total) out.push({ id: m.ids.includes(who.id) ? who.id : m.ids[0], name: m.name, per, total });
    }
    out.sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
    let pos = 0, last = -1;
    out.forEach((p, k) => { if (p.total !== last) { pos = k + 1; last = p.total; } p.pos = pos; });
    return out;
  }
  const keer = n => n + (n === 1 ? ' keer' : ' keer');
  const split = p => `${SHORT[0]} ${p.per[0]} · ${SHORT[1]} ${p.per[1]}`;

  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  let lastDraw = null;
  function draw(list, prev, year) {
    lastDraw = [list, prev, year];
    $('rankTitle').textContent = 'Ranglijst ' + year;
    const body = $('rankBody'); body.textContent = '';
    if (!list) { body.append(el('p', 'rempty', 'Ranglijst laden…')); return; }
    if (!list.length) {
      body.append(el('p', 'rempty', 'Nog niemand op locatie geweest dit jaar. Wie wordt de eerste?'));
    } else {
      const leaders = list.filter(p => p.pos === 1);
      const c = el('div', 'champ'); c.innerHTML = CROWN;
      c.append(el('div', 'lbl', leaders.length > 1 ? 'Gedeeld bovenaan' : 'Bovenaan'));
      c.append(el('div', 'nm', leaders.map(p => p.name + (streak(p.name) ? ' 🔥' + streak(p.name) : '')).join(' & ')));
      c.append(el('div', 'pt', keer(leaders[0].total) + ' op locatie'));
      if (leaders.length === 1) c.append(el('div', 'sub', split(leaders[0])));
      body.append(c);
      const rest = list.filter(p => p.pos !== 1);
      if (rest.length) {
        const ul = el('ol', 'rlist');
        for (const p of rest) {
          const li = el('li', 'rrow' + (p.id === who.id ? ' me' : ''));
          li.append(el('span', 'pos', p.pos));
          const w = el('span', 'who2');
          w.append(el('span', 'nm', p.name + (p.id === who.id ? ' (jij)' : '') + (streak(p.name) ? '  🔥' + streak(p.name) : '')));
          w.append(el('span', 'sub', split(p)));
          li.append(w, el('span', 'pt', p.total));
          ul.append(li);
        }
        body.append(ul);
      }
    }
    if (prev && prev.length) {
      const champs = prev.filter(p => p.pos === 1);
      const pr = el('p', 'rprev'); pr.append('Kampioen ' + (year - 1) + ': ');
      const b = el('b', null, champs.map(p => p.name).join(' & ')); pr.append(b, ' (' + keer(champs[0].total) + ')');
      body.append(pr);
    }
    body.append(el('p', 'rempty', 'Je krijgt 1 punt per kroeg per avond. Op 1 januari begint de lijst opnieuw.'));
  }

  async function load(year) {
    const r = await fetch(`${BASE}/${year}.json`);
    return tally(await r.json());
  }

  async function open() {
    const year = thisYear();
    $('home').hidden = true; sec.hidden = false; sec.scrollTop = 0;
    draw(null, null, year);
    try {
      const [list, prev] = await Promise.all([load(year), load(year - 1).catch(() => [])]);
      if (!sec.hidden) draw(list, prev, year);
    } catch (e) { $('rankBody').textContent = ''; $('rankBody').append(el('p', 'rempty', 'Ranglijst kon niet laden. Heb je internet?')); }
  }
  function close() { sec.hidden = true; $('home').hidden = false; }
  btn.addEventListener('click', open);
  $('rankBack').addEventListener('click', close);

  // ---------- punten ----------
  function patch(body) {
    if (who.test) return Promise.resolve();
    const { year } = nightDate();
    return fetch(`${BASE}/${year}/${who.id}.json`, { method: 'PATCH', body: JSON.stringify(body) }).catch(() => {});
  }
  // ---------- streak: weken op rij met minstens één avond op locatie ----------
  const weekOf = ymd => { const [y, m, d] = ymd.split('-').map(Number); return Math.floor((Date.UTC(y, m - 1, d) / 864e5 + 3) / 7); };  // maandag = nieuwe week
  let streaks = {};
  function calcStreaks(...years) {
    const weeks = {};
    for (const raw of years) if (raw && typeof raw === 'object') for (const id in raw) {
      const r = raw[id];
      if (!r || typeof r.name !== 'string' || !r.v || typeof r.v !== 'object') continue;
      const k = r.name.trim().toLowerCase(), set = weeks[k] || (weeks[k] = new Set());
      for (const key in r.v) { const m = /^[01]_(\d{4}-\d{2}-\d{2})$/.exec(key); if (m && r.v[key] === true) set.add(weekOf(m[1])); }
    }
    const nowW = weekOf(nightDate().day), out = {};
    for (const k in weeks) {
      const set = weeks[k];
      let w = set.has(nowW) ? nowW : set.has(nowW - 1) ? nowW - 1 : null, n = 0;   // deze week nog niet geweest? streak loopt nog
      while (w != null && set.has(w)) { n++; w--; }
      if (n >= 2) out[k] = n;
    }
    streaks = out;
  }
  async function loadStreaks() {
    const y = thisYear();
    try {
      const [a, b] = await Promise.all([y, y - 1].map(yr => fetch(`${BASE}/${yr}.json`).then(r => r.json()).catch(() => null)));
      calcStreaks(a, b); who.paint();
      if (!sec.hidden && lastDraw && lastDraw[0]) draw(...lastDraw);
    } catch (e) {}
  }
  const streak = n => streaks[String(n || '').replace(/ \(jij\)$/, '').trim().toLowerCase()] || 0;

  window.rank = {
    point(i) {
      const n = who.name();
      if (!n || !(i === 0 || i === 1)) return;
      const { day } = nightDate();
      patch({ name: n, ['v/' + i + '_' + day]: true }).then(() => setTimeout(loadStreaks, 500));
    },
    streak,
    rename() { const n = who.name(); if (n) patch({ name: n }); },
    open
  };
  if (location.hash === '#ranglijst') open();
  loadStreaks();
  setInterval(() => { if (!document.hidden) loadStreaks(); }, 5 * 60 * 1000);
})();
