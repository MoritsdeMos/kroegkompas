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
  .rprev b{color:var(--gold)}
  .rbadge{display:inline-block;vertical-align:middle;flex:none;filter:drop-shadow(0 1px 1.5px #0009)}
  .rrow .rk{color:var(--gold);font-weight:600}
  .rrow.silver{background:linear-gradient(120deg,#e9edf2,#aeb5be 55%,#7f8892);color:#14110f}
  .rrow.bronze{background:linear-gradient(120deg,#f1c08c,#b8743a 55%,#7a4a1f);color:#14110f}
  .rrow.silver .sub,.rrow.bronze .sub{color:#2a2218}.rrow.silver .pt,.rrow.bronze .pt{color:#14110f}
  .rrow.silver .rk,.rrow.bronze .rk{color:#3b2410;font-weight:800}
  .rrow .pos svg{display:block;filter:drop-shadow(0 2px 2px #0006)}
  .mycard{width:100%;max-width:480px;display:flex;gap:14px;align-items:center;background:var(--card);border-radius:18px;padding:14px 16px}
  .mytx{flex:1}.mylbl{font:600 11px Archivo,sans-serif;letter-spacing:2px;text-transform:uppercase;color:var(--dim)}
  .myrk{font:28px/1.05 Bangers,sans-serif;letter-spacing:.5px;color:var(--gold)}
  .mybar{height:8px;border-radius:99px;background:#ffffff1a;margin:8px 0 6px;overflow:hidden}.mybar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#c98c00,#ffd35c)}
  .mynext{font:600 13px Archivo,sans-serif;color:var(--ink)}
  .ladder{width:100%;max-width:480px;display:grid;gap:4px;margin-bottom:20px}
  .lrow{display:flex;align-items:center;gap:10px;font:600 14px Archivo,sans-serif;color:var(--dim);padding:4px 8px}
  .lrow span{flex:1}.lrow b{color:var(--ink)}`;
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
      let rz = 0, tg = 0;   // r = razzia meegemaakt (1 bonuspunt), g = het was een tettergenocide (nog 1 punt erbij: avond 1 + razzia 1 + tettergenocide 1 = 3)
      for (const key of m.keys) { if (key[0] === 'r') rz++; else if (key[0] === 'g') tg++; else { const i = +key[0]; if (per[i] != null) per[i]++; } }
      const total = per[0] + per[1] + rz + tg;
      if (total) out.push({ id: m.ids.includes(who.id) ? who.id : m.ids[0], name: m.name, per, total, rz, tg });
    }
    out.sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
    let pos = 0, last = -1;
    out.forEach((p, k) => { if (p.total !== last) { pos = k + 1; last = p.total; } p.pos = pos; });
    return out;
  }
  const keer = n => n + (n === 1 ? ' keer' : ' keer');
  const split = p => `${SHORT[0]} ${p.per[0]} · ${SHORT[1]} ${p.per[1]}` + (p.rz ? ` · 🚨 ${p.rz} razzia${p.rz === 1 ? '' : "'s"}` + (p.tg ? ` (${p.tg}× tettergenocide)` : '') : '');

  function medal(n) {
    const c = n === 2 ? ['#ffffff', '#c7ccd3', '#7b838d'] : ['#ffd9b0', '#c9803f', '#7a4313'];
    const g = 'md' + n + '_' + (++badgeUid);
    return `<svg width="30" height="34" viewBox="0 0 30 34" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset=".55" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient></defs>` +
      `<path d="M8 0 L13 12 L17 12 L22 0 Z" fill="${n === 2 ? '#2f56c9' : '#b3261e'}"/><path d="M13 0 L15 6 L17 0 Z" fill="#fff" opacity=".5"/>` +
      `<circle cx="15" cy="22" r="11" fill="url(#${g})" stroke="${c[2]}" stroke-width="1.5"/><circle cx="15" cy="22" r="8" fill="none" stroke="${c[0]}" stroke-opacity=".7"/>` +
      `<text x="15" y="27" text-anchor="middle" font-family="Bangers,sans-serif" font-size="14" fill="${c[2]}">${n}</text></svg>`;
  }
  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  let lastDraw = null;
  function draw(list, prev, year) {
    lastDraw = [list, prev, year];
    $('rankTitle').textContent = 'Ranglijst ' + year;
    const body = $('rankBody'); body.textContent = '';
    if (!list) { body.append(el('p', 'rempty', 'Ranglijst laden…')); return; }
    if (who.name()) {
      const inf = info(who.name()), card = el('div', 'mycard');
      card.innerHTML = badge(inf.level, 44);
      const tx = el('div', 'mytx');
      tx.append(el('div', 'mylbl', 'Jouw rang'), el('div', 'myrk', inf.rank));
      const bar = el('div', 'mybar'), fill = el('i');
      fill.style.width = (inf.next ? Math.round(100 * (inf.count - inf.from) / (inf.to - inf.from)) : 100) + '%';
      bar.append(fill);
      tx.append(bar, el('div', 'mynext', inf.next ? 'Nog ' + inf.need + (inf.need === 1 ? ' bezoek' : ' bezoeken') + ' tot ' + inf.next : 'Hoogste rang bereikt!'));
      card.append(tx); body.append(card);
    }
    if (window.duel) body.append(duel.card());
    if (!list.length) {
      body.append(el('p', 'rempty', 'Nog niemand op locatie geweest dit jaar. Wie wordt de eerste?'));
    } else {
      const leaders = list.filter(p => p.pos === 1);
      const c = el('div', 'champ'); c.innerHTML = CROWN;
      c.append(el('div', 'lbl', (leaders.length > 1 ? 'Gedeeld bovenaan' : 'Bovenaan') + (leaders.length === 1 ? ' · ' + info(leaders[0].name).rank : '')));
      if (leaders.length === 1 && window.duel) { const tg = duel.tag(leaders[0].name); if (tg) c.append(tg); }
      c.append(el('div', 'nm', leaders.map(p => p.name + (streak(p.name) ? ' 🔥' + streak(p.name) : '')).join(' & ')));
      c.append(el('div', 'pt', keer(leaders[0].total) + ' op locatie'));
      if (leaders.length === 1) c.append(el('div', 'sub', split(leaders[0])));
      body.append(c);
      const rest = list.filter(p => p.pos !== 1);
      if (rest.length) {
        const ul = el('ol', 'rlist');
        for (const p of rest) {
          const li = el('li', 'rrow' + (p.id === who.id ? ' me' : '') + (p.pos === 2 ? ' silver' : p.pos === 3 ? ' bronze' : ''));
          const pos = el('span', 'pos');
          if (p.pos === 2 || p.pos === 3) pos.innerHTML = medal(p.pos); else pos.textContent = p.pos;
          li.append(pos);
          const w = el('span', 'who2');
          const nmEl = el('span', 'nm');
          const inf = info(p.name);
          nmEl.innerHTML = badge(inf.level, 18);
          const tg = window.duel && duel.tag(p.name); if (tg) nmEl.prepend(tg, ' ');
          nmEl.append(' ', el('span', 'rk', inf.rank), ' ' + p.name + (p.id === who.id ? ' (jij)' : '') + (streak(p.name) ? '  🔥' + streak(p.name) : ''));
          w.append(nmEl);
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
    body.append(el('p', 'rempty', 'Je krijgt 1 punt per kroeg per avond, bij een razzia (4 man of meer tegelijk op locatie) krijg je voor die avond 2 punten in totaal, en bij een tettergenocide (8 man of meer) 3 punten in totaal. Op 1 januari begint de lijst opnieuw, en je rang ook.'));
    const lad = el('div', 'ladder');
    RANKS.forEach((rk, i) => { const row = el('div', 'lrow'); row.innerHTML = badge(i, 22); row.append(el('span', null, rk.n), el('b', null, rk.at)); lad.append(row); });
    body.append(lad);
  }

  async function load(year) {
    const r = await fetch(`${BASE}/${year}.json`);
    return tally(await r.json());
  }

  async function open() {
    const year = thisYear();
    $('home').hidden = true; sec.hidden = false; sec.scrollTop = 0;
    draw(null, null, year);
    if (window.duel) duel.reload(true);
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
  // ---------- agent-rangen (punten van dit jaar, reset op 1 januari) ----------
  const RANKS = [
    { n: 'Aspirant', at: 0 }, { n: 'Brigadier', at: 2 }, { n: 'Agent Fluit', at: 5 }, { n: 'Poes patrouille', at: 10 },
    { n: 'Kutjesinspecteur', at: 16 }, { n: 'Rechercheur Natte Foef', at: 25 }, { n: 'Commissaris pils', at: 40 }, { n: 'Hoofdcommissaris pils', at: 60 }
  ];
  const levelOf = c => { let l = 0; RANKS.forEach((r, i) => { if (c >= r.at) l = i; }); return l; };
  // embleem: schildje met strepen (lagere rangen), sterren (hogere) en een kroon (hoogste)
  let badgeUid = 0;
  function badge(l, px) {
    const top = l >= 6, gold = l >= 4;
    const metal = gold ? ['#fff3b0', '#e0a92a', '#8a5f08'] : ['#ffffff', '#c3c9d1', '#6f7883'];
    const id = 'kb' + l + '_' + (++badgeUid);   // eigen id per embleem: verborgen schermen breken gedeelde verlopen
    let marks = '';
    if (l === 0) marks = '<rect x="8" y="10.5" width="8" height="2" rx="1" fill="url(#' + id + 'm)"/>';
    else if (l <= 3) for (let k = 0; k < l; k++) marks += `<path d="M6.5 ${8.5 + k * 3.6} L12 ${11.5 + k * 3.6} L17.5 ${8.5 + k * 3.6}" fill="none" stroke="url(#${id}m)" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>`;
    else {
      const n = l === 4 ? 1 : l === 5 ? 2 : 3, star = (cx, cy, r) => { let d = ''; for (let k = 0; k < 10; k++) { const a = Math.PI / 5 * k - Math.PI / 2, rr = k % 2 ? r * .45 : r; d += (k ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(2) + ' ' + (cy + rr * Math.sin(a)).toFixed(2); } return `<path d="${d}Z" fill="url(#${id}m)"/>`; };
      const xs = n === 1 ? [12] : n === 2 ? [8.8, 15.2] : [7, 12, 17];
      const cy = l === 7 ? 13.6 : 12;
      xs.forEach((x, k) => marks += star(x, n === 3 && k === 1 ? cy - 1.2 : cy, n === 3 ? 2.6 : 3.2));
      if (l === 7) marks += `<path d="M7.5 8.6 L8.5 5.2 L10.5 7 L12 4.4 L13.5 7 L15.5 5.2 L16.5 8.6 Z" fill="url(#${id}m)"/>`;
    }
    return `<svg class="rbadge" width="${px}" height="${px}" viewBox="0 0 24 24" aria-hidden="true"><defs>` +
      `<linearGradient id="${id}m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${metal[0]}"/><stop offset=".55" stop-color="${metal[1]}"/><stop offset="1" stop-color="${metal[2]}"/></linearGradient>` +
      `<linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top ? '#2a3f86' : '#24376f'}"/><stop offset="1" stop-color="#0e1838"/></linearGradient></defs>` +
      `<path d="M12 1.2 L21 4.2 V11 C21 16.8 16.8 20.8 12 22.8 C7.2 20.8 3 16.8 3 11 V4.2 Z" fill="url(#${id}s)" stroke="url(#${id}m)" stroke-width="${top ? 2 : 1.5}"/>` +
      marks + '</svg>';
  }
  let counts = {}, myKeys = new Set(), loaded = false;
  const keyOf = n => String(n || '').replace(/ \(jij\)$/, '').trim().toLowerCase();
  function info(name) {
    const c = counts[keyOf(name)] || 0, l = levelOf(c), nx = RANKS[l + 1];
    return { count: c, level: l, rank: RANKS[l].n, next: nx ? nx.n : null, need: nx ? nx.at - c : 0, from: RANKS[l].at, to: nx ? nx.at : RANKS[l].at };
  }

  // ---------- streak: weken op rij met minstens één avond op locatie ----------
  const weekOf = ymd => { const [y, m, d] = ymd.split('-').map(Number); return Math.floor((Date.UTC(y, m - 1, d) / 864e5 + 3) / 7); };  // maandag = nieuwe week
  let streaks = {};
  function calcStreaks(...years) {
    const weeks = {}, cnt = {}, gen = {}, mine = new Set(), meKey = keyOf(who.name());
    const cur = years[0];
    if (cur && typeof cur === 'object') for (const id in cur) {
      const r = cur[id]; if (!r || typeof r.name !== 'string' || !r.v) continue;
      const k = keyOf(r.name), set = cnt[k] || (cnt[k] = new Set());
      for (const key in r.v) if (r.v[key] === true) { if (key[0] !== 'g') set.add(key); else gen[k] = (gen[k] || 0) + 1; if (k === meKey) mine.add(key); }
    }
    loaded = true;
    counts = {}; for (const k in cnt) counts[k] = cnt[k].size + (gen[k] || 0);   // tettergenocide: 1 extra bovenop de razzia-bonus (samen 3 met het bezoek)
    myKeys = mine;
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
      calcStreaks(a, b); who.paint(); skin();
      if (!sec.hidden && lastDraw && lastDraw[0]) draw(...lastDraw);
    } catch (e) {}
  }
  function showRankLine(inf) {
    const elx = document.getElementById('rankLine'); if (!elx || !who.name()) return;
    elx.innerHTML = badge(inf.level, 26);
    const t = document.createElement('span');
    t.textContent = inf.rank + (inf.next ? ' · nog ' + inf.need + (inf.need === 1 ? ' bezoek' : ' bezoeken') + ' tot ' + inf.next : ' · hoogste rang!');
    elx.append(t); elx.hidden = false;
  }
  // agent op het beginscherm krijgt het pak van jouw rang (chase.js + skins.js)
  const skin = () => { const n = who.name(); if (n && window.chaseSkin) chaseSkin(info(n).level); };
  const streak = n => streaks[String(n || '').replace(/ \(jij\)$/, '').trim().toLowerCase()] || 0;

  window.rank = {
    point(i) {
      const n = who.name();
      if (!n || !(i === 0 || i === 1)) return;
      const { day } = nightDate(), key = i + '_' + day;
      const before = info(n);
      if (!myKeys.has(key)) { myKeys.add(key); counts[keyOf(n)] = (counts[keyOf(n)] || 0) + 1; }
      const after = info(n);
      showRankLine(after);
      skin();
      if (after.level > before.level && window.kkPromote) setTimeout(() => kkPromote(after.level, after.rank, badge(after.level, 220)), 1200);
      who.paint();
      patch({ name: n, ['v/' + key]: true }).then(() => setTimeout(loadStreaks, 500));
    },
    // razzia-bonus: 1 extra punt per razzia per kroeg per avond; bij tettergenocide ook een g-sleutel (1 punt extra: samen 3 met het bezoek)
    bonus(i, lvl) {
      const n = who.name();
      if (!n || who.test || !loaded || !(i === 0 || i === 1)) return false;
      const { day } = nightDate(), rk = 'r' + i + '_' + day, gk = 'g' + i + '_' + day, body = {};
      const before = info(n);
      if (!myKeys.has(rk)) { myKeys.add(rk); counts[keyOf(n)] = (counts[keyOf(n)] || 0) + 1; body['v/' + rk] = true; }
      if (lvl >= 2 && !myKeys.has(gk)) { myKeys.add(gk); counts[keyOf(n)] = (counts[keyOf(n)] || 0) + 1; body['v/' + gk] = true; }
      if (!Object.keys(body).length) return true;
      const after = info(n);
      skin(); who.paint();
      if (after.level > before.level && window.kkPromote) setTimeout(() => kkPromote(after.level, after.rank, badge(after.level, 220)), 4000);
      patch({ name: n, ...body }).then(() => setTimeout(loadStreaks, 500));
      return true;
    },
    info, badge, ranks: RANKS,
    streak,
    rename() { const n = who.name(); if (n) patch({ name: n }); },
    redraw() { if (!sec.hidden && lastDraw && lastDraw[0]) draw(...lastDraw); },
    open
  };
  if (location.hash === '#ranglijst') open();
  loadStreaks();
  setInterval(() => { if (!document.hidden) loadStreaks(); }, 5 * 60 * 1000);
})();
