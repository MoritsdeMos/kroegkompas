// Kroegduel: daag iemand uit. Na accepteren 30 dagen: wie de meeste punten haalt
// (1 per kroeg per avond, zelfde punten als de ranglijst) is daarna 30 dagen "Baasje van <verliezer>".
// Opslag: /duel/<id> = { a: uitdager, b: uitgedaagde, t: aangemaakt, s: open|actief|nee|weg, st: start }
// Wie wint wordt niet opgeslagen maar door iedereen zelf uitgerekend uit /rang.
(function () {
  if (!window.who || !who.db) return;
  const BASE = who.db.replace(/\/$/, '');
  const DAY = 864e5, LEN = 30 * DAY, TITLE = 30 * DAY, OPEN_MAX = 7 * DAY;
  const $ = id => document.getElementById(id);
  const key = n => String(n || '').replace(/ \(jij\)$/, '').trim().toLowerCase();
  const p2 = n => String(n).padStart(2, '0');
  const nightOf = ms => { const d = new Date(ms - 6 * 3600 * 1000); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
  const DEMO = location.hash === '#duel-demo';
  const myName = () => (who.name() || '').trim() || (DEMO ? 'Jij' : '');
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const now = () => Date.now() + skew;
  let skew = 0;   // verschil tussen telefoonklok en servertijd

  const css = document.createElement('style');
  css.textContent = `
  .duelCard{width:100%;max-width:480px;border-radius:18px;padding:14px 16px;background:linear-gradient(150deg,#3a1420,#1e2540 60%);border:1px solid #e4572e55;box-shadow:0 8px 22px #0006}
  .duelCard h3{font:26px/1 Bangers,sans-serif;letter-spacing:.5px;color:#ffb199;margin:0 0 8px}
  .duelCard p{font:14px/1.4 Archivo,sans-serif;color:var(--dim);margin:6px 0}
  .duelCard .dbtns{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
  .dbtn{border:0;border-radius:999px;padding:10px 16px;min-height:40px;font:700 14px Archivo,sans-serif;cursor:pointer;background:#ffffff1f;color:var(--ink)}
  .dbtn.go{background:linear-gradient(180deg,#ff7a52,#e4572e);color:#fff;box-shadow:0 3px 0 #8f2a12}
  .dbtn.gold{background:linear-gradient(180deg,#ffd35c,#f5b700);color:#14110f;box-shadow:0 3px 0 #8a6200}
  .dbtn:focus-visible{outline:3px solid var(--gold)}
  .dvs{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px;margin:8px 0 4px;text-align:center}
  .dvs .dn{font:700 15px Archivo,sans-serif;color:var(--ink);overflow-wrap:anywhere}
  .dvs .ds{font:44px/1 Bangers,sans-serif;color:var(--gold)}
  .dvs .dx{font:22px Bangers,sans-serif;color:#ffb199}
  .dvs .lead .ds{text-shadow:0 0 14px #f5b70099}
  .dbar{height:8px;border-radius:99px;background:#ffffff1a;overflow:hidden;margin:6px 0 2px}.dbar i{display:block;height:100%;background:linear-gradient(90deg,#e4572e,#ffd35c)}
  .dsmall{font:600 12px Archivo,sans-serif;color:var(--dim);text-align:center}
  .dall{list-style:none;padding:0;margin:10px 0 0;display:grid;gap:4px;border-top:1px solid #ffffff1a;padding-top:8px}
  .dall li{font:600 13px Archivo,sans-serif;color:var(--dim);display:flex;justify-content:space-between;gap:8px}
  .dall b{color:var(--ink)}
  .dtitle{display:inline-block;font:800 10px/1 Archivo,sans-serif;letter-spacing:.2px;text-transform:uppercase;color:#14110f;background:linear-gradient(180deg,#ffe58a,#f5b700);border-radius:6px;padding:3px 5px;margin-right:4px;vertical-align:1px;white-space:nowrap;box-shadow:0 1px 2px #0008}
  .poster .dtitle{display:block;font-size:6.5px;padding:2px 2px;margin:0 0 2px;overflow:hidden;text-overflow:ellipsis}
  .champ .dtitle{font-size:12px;margin:4px 0 0;background:#14110f;color:#ffd35c}
  #duelModal{position:fixed;inset:0;z-index:60;display:grid;place-items:center;padding:20px;background:#000b;animation:dIn .25s ease-out}
  #duelModal .box{width:100%;max-width:380px;max-height:86vh;overflow-y:auto;border-radius:22px;padding:22px 20px;text-align:center;
    background:linear-gradient(160deg,#4a1626,#1e2540 55%,#141a30);border:2px solid #e4572e;box-shadow:0 20px 50px #000c}
  #duelModal .sw{font-size:46px;line-height:1;animation:dSw 1.2s ease-in-out infinite alternate}
  #duelModal h3{font:clamp(32px,10vw,42px)/1 Bangers,sans-serif;letter-spacing:.5px;color:#ffb199;margin:8px 0 6px}
  #duelModal p{font:15px/1.45 Archivo,sans-serif;color:var(--ink);margin:6px 0}
  #duelModal p.dim{color:var(--dim);font-size:13px}
  #duelModal .dbtns{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:14px}
  #duelModal .pick{display:grid;gap:8px;margin-top:12px}
  #duelModal .pick button{display:flex;justify-content:space-between;align-items:center;width:100%;border:0;border-radius:14px;padding:12px 14px;font:700 16px Archivo,sans-serif;background:var(--card);color:var(--ink);cursor:pointer}
  #duelModal .pick button[disabled]{opacity:.45;cursor:default}
  #duelModal .pick small{font:600 12px Archivo,sans-serif;color:var(--dim)}
  #duelModal input{width:100%;border:0;border-radius:12px;padding:12px;font:16px Archivo,sans-serif;margin-top:6px}
  @keyframes dIn{from{opacity:0}}
  @keyframes dSw{from{transform:rotate(-8deg) scale(1)}to{transform:rotate(8deg) scale(1.12)}}
  @media (prefers-reduced-motion:reduce){#duelModal,#duelModal .sw{animation:none}}`;
  document.head.appendChild(css);

  // ---------- data ----------
  let duels = {}, rang = {}, loaded = false, loading = null;
  const HIDE = new Set(['-P9A6iD4vcKORNc7SYuO']);   // testduel bij het controleren van de regels
  const rangAt = {};   // wanneer een jaar voor het laatst is opgehaald

  async function getYear(y, fresh) {
    if (!fresh && rang[y] !== undefined && Date.now() - rangAt[y] < 60000) return rang[y];
    try { rang[y] = await (await fetch(`${BASE}/rang/${y}.json`)).json(); rangAt[y] = Date.now(); } catch (e) { if (rang[y] === undefined) rang[y] = null; }
    return rang[y];
  }
  async function load(fresh) {
    if (DEMO) { if (!loaded) buildDemo(); refresh(); return; }
    if (loading) return loading;
    loading = (async () => {
      try {
        const r = await fetch(`${BASE}/duel.json`);
        const sd = r.headers.get('date'); if (sd) { const s = Date.parse(sd); if (s) skew = Math.abs(s - Date.now()) > 120000 ? s - Date.now() : 0; }
        const raw = await r.json();
        duels = {};
        if (raw && typeof raw === 'object') for (const id in raw) {
          const d = raw[id];
          if (!d || typeof d.a !== 'string' || typeof d.b !== 'string' || HIDE.has(id)) continue;
          duels[id] = { id, a: d.a.trim().slice(0, 20), b: d.b.trim().slice(0, 20), t: +d.t || 0, s: String(d.s), st: +d.st || 0 };
        }
        const y = new Date(now() - 6 * 3600e3).getFullYear(), years = new Set([y, y - 1]);
        for (const d of Object.values(duels)) if (d.s === 'actief' && d.st + LEN + TITLE > now()) {
          years.add(+nightOf(d.st).slice(0, 4)); years.add(+nightOf(d.st + LEN).slice(0, 4));
        }
        await Promise.all([...years].map(yr => getYear(yr, fresh)));
        loaded = true;
      } catch (e) {}
      loading = null;
      refresh();
    })();
    return loading;
  }

  // ---------- demo met nepdata (#duel-demo): niets wordt opgeslagen ----------
  let demoAfter = null;
  function buildDemo() {
    const n = Date.now(), me = myName(), y = new Date(n - 6 * 3600e3).getFullYear();
    const fake = {};
    const visits = (name, from, days) => { const r = fake['x' + Object.keys(fake).length] = { name, v: {} }; days.forEach((d, i) => r.v[(i % 2) + '_' + nightOf(from + d * DAY)] = true); };
    // afgelopen duel: jij wint van Kees (7-4), Sanne won eerder van Jan
    const k0 = n - 33 * DAY, s0 = n - 50 * DAY, p0 = n - 12 * DAY;
    visits(me, k0, [1, 2, 4, 6, 9, 13, 20]); visits('Kees', k0, [3, 5, 8, 15]);
    visits('Sanne', s0, [2, 6, 10, 15, 22]); visits('Jan', s0, [4, 12, 18]);
    visits('Piet', p0, [1, 4, 7, 9]); visits('Kees', p0, [2, 3, 6, 8, 10, 11]);
    rang = { [y]: fake, [y - 1]: {} };
    if (+nightOf(s0).slice(0, 4) !== y) rang[+nightOf(s0).slice(0, 4)] = fake;
    duels = {
      dk: { id: 'dk', a: me, b: 'Kees', t: k0 - DAY, s: 'actief', st: k0 },
      ds: { id: 'ds', a: 'Sanne', b: 'Jan', t: s0 - DAY, s: 'actief', st: s0 },
      dp: { id: 'dp', a: 'Piet', b: 'Kees', t: p0 - DAY, s: 'actief', st: p0 },
      dj: { id: 'dj', a: 'Jan', b: me, t: n - 3600e3, s: 'open' },
    };
    loaded = true;
  }
  function demoStep(d, s) {
    const n = Date.now(), me = myName();
    d.s = 'nee'; seen.add('dk');
    if (s === 'actief') {   // doe alsof het duel 9 dagen geleden begon: jij 5, Jan 3
      const st = n - 9 * DAY;
      const r = rang[new Date(n - 6 * 3600e3).getFullYear()];
      r.xd1 = { name: me, v: {} }; r.xd2 = { name: 'Jan', v: {} };
      [1, 2, 4, 6, 8].forEach((x, i) => r.xd1.v[(i % 2) + '_' + nightOf(st + x * DAY)] = true);
      [3, 5, 7].forEach((x, i) => r.xd2.v[(i % 2) + '_' + nightOf(st + x * DAY)] = true);
      duels.dj2 = { id: 'dj2', a: 'Jan', b: me, t: st - DAY, s: 'actief', st };
    }
    closeModal(); refresh();
    say(s === 'actief' ? 'Het duel is begonnen! ⚔️' : 'Geweigerd', s === 'actief' ? 'In deze demo staat het duel al 9 dagen: jij 5, Jan 3.' : 'In het echt krijgt Jan dan te zien dat je hebt geweigerd.');
    demoAfter = () => { demoAfter = () => { demoAfter = null; window.rank && rank.open(); }; result(duels.dk); };
  }

  // punten van een naam tussen twee avonden (van <= datum < tot)
  function points(name, from, to) {
    const k = key(name), seen = new Set();
    for (const y of [+from.slice(0, 4), +to.slice(0, 4)]) {
      const raw = rang[y]; if (!raw || typeof raw !== 'object') continue;
      for (const id in raw) {
        const r = raw[id]; if (!r || key(r.name) !== k || !r.v || typeof r.v !== 'object') continue;
        for (const kk in r.v) { const m = /^[01]_(\d{4}-\d{2}-\d{2})$/.exec(kk); if (m && r.v[kk] === true && m[1] >= from && m[1] < to) seen.add(kk); }
      }
    }
    return seen.size;
  }
  function status(d) {
    const n = now();
    if (d.s === 'open') return n - d.t < OPEN_MAX ? 'open' : 'verlopen';
    if (d.s !== 'actief' || !d.st) return 'over';
    const end = d.st + LEN;
    const sa = points(d.a, nightOf(d.st), nightOf(end)), sb = points(d.b, nightOf(d.st), nightOf(end));
    Object.assign(d, { end, sa, sb, win: sa > sb ? d.a : sb > sa ? d.b : null, lose: sa > sb ? d.b : sb > sa ? d.a : null });
    return n < end ? 'loopt' : 'klaar';
  }
  function all() { return Object.values(duels).map(d => (d.st8 = status(d), d)); }
  const mineOf = (list, n) => list.filter(d => key(d.a) === key(n) || key(d.b) === key(n));
  const busy = (list, n) => list.some(d => (d.st8 === 'open' || d.st8 === 'loopt') && (key(d.a) === key(n) || key(d.b) === key(n)));
  const other = (d, n) => key(d.a) === key(n) ? d.b : d.a;
  const daysLeft = ms => Math.max(1, Math.ceil(ms / DAY));
  const dagen = n => n + (n === 1 ? ' dag' : ' dagen');

  function title(n) {
    if (!loaded || !n) return '';
    const t = now();
    let best = null;
    for (const d of Object.values(duels)) {
      if (d.st8 !== 'klaar' || !d.win || key(d.win) !== key(n) || t >= d.end + TITLE) continue;
      if (!best || d.end > best.end) best = d;
    }
    return best ? 'Baasje van ' + best.lose : '';
  }

  // ---------- schrijven ----------
  async function write(path, method, body) {
    if (who.test || DEMO) return true;
    try { const r = await fetch(`${BASE}/duel${path}.json`, { method, body: JSON.stringify(body) }); return r.ok; } catch (e) { return false; }
  }
  const TS = { '.sv': 'timestamp' };
  async function challenge(target) {
    const me = myName();
    await load(true);
    const list = all();
    if (busy(list, me)) return say('Je zit al in een duel', 'Je kunt maar één duel tegelijk hebben.');
    if (busy(list, target)) return say('Bezet', target + ' zit al in een duel. Probeer het later nog eens.');
    const ok = await write('', 'POST', { a: me, b: target, t: TS, s: 'open' });
    closeModal();
    if (!ok) return say('Mislukt', 'De uitdaging kon niet verstuurd worden. Heb je internet?');
    await load(true);
    say('Uitdaging verstuurd! ⚔️', target + ' moet hem nog accepteren. Dat kan tot 7 dagen. Daarna begint het duel van 30 dagen.');
  }
  async function setState(d, s) {
    if (DEMO) return demoStep(d, s);
    const me = myName();
    if (s === 'actief') {
      await load(true);
      const list = all();
      if (list.some(x => x.id !== d.id && x.st8 === 'loopt' && (key(x.a) === key(me) || key(x.b) === key(me))))
        return say('Je zit al in een duel', 'Maak eerst je huidige duel af.');
      if (list.some(x => x.id !== d.id && x.st8 === 'loopt' && (key(x.a) === key(d.a) || key(x.b) === key(d.a)))) {
        await write('/' + d.id, 'PATCH', { s: 'nee' }); await load(true);
        return say('Te laat', d.a + ' zit inmiddels al in een ander duel.');
      }
    }
    const ok = await write('/' + d.id, 'PATCH', s === 'actief' ? { s, st: TS } : { s });
    closeModal();
    if (!ok) return say('Mislukt', 'Dat lukte niet. Heb je internet?');
    if (s === 'actief') {
      // één duel tegelijk: mijn andere uitnodigingen en open uitdagingen (van beide spelers) vervallen
      for (const x of all()) if (x.id !== d.id && x.st8 === 'open') {
        if (key(x.b) === key(me) || key(x.b) === key(d.a)) await write('/' + x.id, 'PATCH', { s: 'nee' });
        else if (key(x.a) === key(me) || key(x.a) === key(d.a)) await write('/' + x.id, 'PATCH', { s: 'weg' });
      }
    }
    await load(true);
    if (s === 'actief') say('Het duel is begonnen! ⚔️', 'Jij tegen ' + d.a + ', 30 dagen lang. Elke kroeg per avond is 1 punt. De winnaar is daarna een maand "Baasje van" de verliezer.');
  }

  // ---------- schermen ----------
  function closeModal() {
    const m = $('duelModal'); if (m) m.remove();
    if (DEMO && demoAfter && m) { const f = demoAfter; setTimeout(f, 350); }
  }
  function modal(build) {
    closeModal();
    const m = el('div'); m.id = 'duelModal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    const box = el('div', 'box'); m.append(box); build(box);
    m.addEventListener('click', e => { if (e.target === m) closeModal(); });
    document.body.append(m);
    const f = box.querySelector('button'); if (f) f.focus({ preventScroll: true });
  }
  function btn(text, cls, fn) { const b = el('button', 'dbtn ' + (cls || ''), text); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function say(h, p) {
    modal(box => { box.append(el('div', 'sw', '⚔️'), el('h3', null, h), el('p', null, p)); const r = el('div', 'dbtns'); r.append(btn('Oké', 'gold', closeModal)); box.append(r); });
  }

  function candidates() {
    const me = key(myName()), names = {};
    const y = new Date(now() - 6 * 3600e3).getFullYear();
    for (const yr of [y, y - 1]) {
      const raw = rang[yr]; if (!raw || typeof raw !== 'object') continue;
      for (const id in raw) { const r = raw[id]; if (r && typeof r.name === 'string' && r.name.trim() && key(r.name) !== me) { const k = key(r.name); if (!names[k] || id === who.id) names[k] = r.name.trim().slice(0, 20); } }
    }
    return Object.values(names).sort((a, b) => a.localeCompare(b));
  }
  async function pick() {
    if (!myName()) return say('Eerst je naam', 'Vul rechtsboven op het beginscherm je naam in, dan kun je iemand uitdagen.');
    await load();
    const list = all();
    modal(box => {
      box.append(el('div', 'sw', '⚔️'), el('h3', null, 'Wie daag je uit?'));
      box.append(el('p', 'dim', '30 dagen vanaf het moment dat de ander accepteert. Meeste punten wint en is daarna een maand "Baasje van" de verliezer.'));
      const wrap = el('div', 'pick');
      const names = candidates();
      if (!names.length) wrap.append(el('p', 'dim', 'Nog niemand anders in de ranglijst.'));
      for (const n of names) {
        const b = el('button'); b.type = 'button';
        const bz = busy(list, n);
        b.append(el('span', null, n), el('small', null, bz ? 'zit al in een duel' : 'uitdagen ›'));
        if (bz) b.disabled = true; else b.addEventListener('click', () => confirmPick(n));
        wrap.append(b);
      }
      box.append(wrap);
      const r = el('div', 'dbtns'); r.append(btn('Annuleren', '', closeModal)); box.append(r);
    });
  }
  function confirmPick(n) {
    modal(box => {
      box.append(el('div', 'sw', '⚔️'), el('h3', null, myName() + ' vs ' + n), el('p', null, 'Weet je het zeker? ' + n + ' krijgt de uitdaging te zien in de app en moet hem accepteren.'));
      const r = el('div', 'dbtns'); r.append(btn('Terug', '', pick), btn('Uitdagen!', 'go', () => challenge(n))); box.append(r);
    });
  }
  function invite(d) {
    modal(box => {
      box.append(el('div', 'sw', '⚔️'), el('h3', null, 'Kroegduel!'));
      const p = el('p'); const b = el('b', null, d.a); p.append(b, ' daagt je uit voor een kroegduel van 30 dagen.'); box.append(p);
      box.append(el('p', 'dim', 'Elke kroeg per avond is 1 punt. Wie na 30 dagen de meeste punten heeft, staat een maand lang als "Baasje van ' + myName() + '" of "Baasje van ' + d.a + '" in de app. Gelijkspel = geen titel.'));
      const r = el('div', 'dbtns');
      r.append(btn('Weigeren', '', () => setState(d, 'nee')), btn('Accepteren ⚔️', 'go', () => setState(d, 'actief')));
      box.append(r);
    });
  }
  function result(d) {
    const me = myName(), won = d.win && key(d.win) === key(me), lost = d.win && !won;
    modal(box => {
      box.append(el('div', 'sw', won ? '👑' : lost ? '🍺' : '🤝'));
      box.append(el('h3', null, won ? 'Je hebt gewonnen!' : lost ? 'Verloren…' : 'Gelijkspel'));
      const mine = key(d.a) === key(me) ? d.sa : d.sb, his = key(d.a) === key(me) ? d.sb : d.sa;
      box.append(el('p', null, 'Kroegduel tegen ' + other(d, me) + ': ' + mine + ' – ' + his + '.'));
      box.append(el('p', 'dim', won ? 'Je staat nu een maand lang als "Baasje van ' + d.lose + '" in de app.' : lost ? d.win + ' is nu een maand lang "Baasje van ' + me + '". Tijd voor revanche?' : 'Niemand krijgt een titel.'));
      const r = el('div', 'dbtns'); r.append(btn('Oké', 'gold', closeModal)); box.append(r);
    });
  }

  // kaart in de ranglijst
  const card = el('div', 'duelCard');
  function renderCard() {
    card.textContent = '';
    card.append(el('h3', null, '⚔️ Kroegduel'));
    if (!loaded) { card.append(el('p', null, 'Laden…')); return; }
    const me = myName(), list = all();
    if (!me) { card.append(el('p', null, 'Vul je naam in op het beginscherm om iemand uit te dagen.')); }
    else {
      const mine = mineOf(list, me);
      const run = mine.find(d => d.st8 === 'loopt');
      const inc = mine.find(d => d.st8 === 'open' && key(d.b) === key(me));
      const out = mine.find(d => d.st8 === 'open' && key(d.a) === key(me));
      if (run) {
        const imA = key(run.a) === key(me), s1 = imA ? run.sa : run.sb, s2 = imA ? run.sb : run.sa;
        const vs = el('div', 'dvs');
        const c1 = el('div', s1 > s2 ? 'lead' : ''), c2 = el('div', s2 > s1 ? 'lead' : '');
        c1.append(el('div', 'ds', s1), el('div', 'dn', 'Jij'));
        c2.append(el('div', 'ds', s2), el('div', 'dn', other(run, me)));
        vs.append(c1, el('div', 'dx', 'VS'), c2); card.append(vs);
        const bar = el('div', 'dbar'), i = el('i'); i.style.width = Math.min(100, Math.round(100 * (now() - run.st) / LEN)) + '%'; bar.append(i); card.append(bar);
        card.append(el('div', 'dsmall', 'Nog ' + dagen(daysLeft(run.end - now())) + ' · ' + (s1 > s2 ? 'jij staat voor!' : s2 > s1 ? other(run, me) + ' staat voor' : 'gelijk')));
      } else if (inc) {
        card.append(el('p', null, inc.a + ' daagt je uit!'));
        const r = el('div', 'dbtns'); r.append(btn('Weigeren', '', () => setState(inc, 'nee')), btn('Accepteren ⚔️', 'go', () => setState(inc, 'actief'))); card.append(r);
      } else if (out) {
        card.append(el('p', null, 'Je hebt ' + out.b + ' uitgedaagd. Wachten tot ' + out.b + ' accepteert…'));
        const r = el('div', 'dbtns'); r.append(btn('Intrekken', '', () => setState(out, 'weg'))); card.append(r);
      } else {
        card.append(el('p', null, 'Daag iemand uit: 30 dagen, meeste punten wint en is daarna een maand "Baasje van" de verliezer.'));
        const r = el('div', 'dbtns'); r.append(btn('Daag iemand uit', 'go', pick)); card.append(r);
      }
      const t = title(me); if (t) { const p = el('p'); p.append('Jij bent nu ', el('span', 'dtitle', t), '.'); card.append(p); }
    }
    // alle lopende duels en de recente uitslagen
    const show = list.filter(d => d.st8 === 'loopt' || (d.st8 === 'klaar' && now() < d.end + TITLE)).sort((a, b) => (a.st8 === 'loopt' ? 0 : 1) - (b.st8 === 'loopt' ? 0 : 1) || b.st - a.st);
    if (show.length) {
      const ul = el('ul', 'dall');
      for (const d of show) {
        const li = el('li'), l = el('span');
        l.append(el('b', null, d.a), ' ' + d.sa + ' – ' + d.sb + ' ', el('b', null, d.b));
        li.append(l, el('span', null, d.st8 === 'loopt' ? 'nog ' + dagen(daysLeft(d.end - now())) : d.win ? '👑 ' + d.win : 'gelijkspel'));
        ul.append(li);
      }
      card.append(ul);
    }
  }

  // uitnodiging of uitslag laten zien op het beginscherm
  const seen = new Set(JSON.parse(localStorage.getItem('kk_duelSeen') || '[]'));
  const markSeen = id => { seen.add(id); try { localStorage.setItem('kk_duelSeen', JSON.stringify([...seen].slice(-50))); } catch (e) {} };
  let dismissed = new Set();
  function nudge() {
    const me = myName(); if (!me || !loaded || $('duelModal') || $('whoModal') || $('home').hidden) return;
    const list = mineOf(all(), me);
    const inc = list.find(d => d.st8 === 'open' && key(d.b) === key(me) && !dismissed.has(d.id));
    if (inc) { dismissed.add(inc.id); return invite(inc); }
    const done = list.find(d => d.st8 === 'klaar' && !seen.has(d.id) && now() < d.end + TITLE);
    if (done) { markSeen(done.id); return result(done); }
  }

  function refresh() {
    renderCard();
    who.paint();
    if (window.rank && rank.redraw) rank.redraw();
    nudge();
  }

  window.duel = {
    card() { renderCard(); return card; },
    title,
    tag(n) { const t = title(n); if (!t) return null; return el('span', 'dtitle', t); },
    open: pick,
    reload: load,
  };

  // testen: #duel opent de ranglijst met de duelkaart
  load();
  addEventListener('visibilitychange', () => { if (!document.hidden) load(); });
  setInterval(() => { if (!document.hidden) load(); }, 2 * 60 * 1000);
  if (location.hash === '#duel' && window.rank) setTimeout(() => rank.open(), 300);
})();
