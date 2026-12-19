// Ochtendrapport: de dag na een kroegavond een proces-verbaal van "gisteravond" op het beginscherm.
// Leest alleen wat er al is: de selfies in /dossier/<jaar> (naam, kroeg, tijd, kleine foto, razzia).
// Push-id's beginnen met een tijdstempel, dus met orderBy="$key" halen we alleen die ene nacht op (geen extra regels nodig).
// Zichtbaar van 06:00 tot 20:00. Test: #ochtend (voorbeeldgegevens).
// Getuigenverklaringen: iedereen mag één anoniem zinnetje over die nacht toevoegen.
// Opslag: /getuige/<datum>/<push-id> = { s, t }  (zonder naam of id; één per toestel, onthouden in localStorage)
(function () {
  const DEMO = /^#ochtend\b/.test(location.hash);
  if (!DEMO && (!window.who || !who.db)) return;
  const DB = window.who && who.db ? who.db.replace(/\/$/, '') : '';
  const BARS = ['Laurentius', 'De Pui'];
  const DAYS = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  const MONTHS = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const hm = t => new Date(t * 1000).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' });

  // tijdstempel (ms) -> eerste 8 tekens van een Firebase push-id
  const PUSH = '-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz';
  function pushPrefix(ms) { let s = ''; for (let i = 0; i < 8; i++) { s = PUSH[ms % 64] + s; ms = Math.floor(ms / 64); } return s; }

  // de nacht die vanochtend om 6 uur afliep: gisteren 06:00 tot vandaag 06:00
  function lastNight() {
    const n = new Date(); if (n.getHours() < 6 || n.getHours() >= 20) return null;
    const end = new Date(n.getFullYear(), n.getMonth(), n.getDate(), 6), start = new Date(end - 864e5);
    return { start, end, label: `${DAYS[start.getDay()]} ${start.getDate()} ${MONTHS[start.getMonth()]}`, key: start.toISOString().slice(0, 10) };
  }

  // voorbeeldverklaringen (verzonnen, alleen voor #ochtend)
  const demoGt = [
    { s: 'Om kwart over één ging er een bitterbal op de grond. Hij is alsnog opgegeten.', t: 1 },
    { s: 'Iemand zei drie keer "laatste rondje". Het waren er vijf.', t: 2 },
    { s: 'De uil op het Laurentius-bord keek de hele avond naar mij.', t: 3 },
  ];

  const css = document.createElement('style');
  css.textContent = `
  .ochBtn{position:absolute;top:calc(env(safe-area-inset-top) + 58px);left:50%;transform:translateX(-50%) rotate(-1.5deg);z-index:3;border:0;border-radius:4px;
    background:#f3e6c4;color:#2a1a0c;font:700 13px Archivo,sans-serif;padding:8px 14px;min-height:38px;cursor:pointer;white-space:nowrap;box-shadow:0 6px 14px #000a;animation:ochWiggle 4s ease-in-out infinite}
  .ochBtn b{color:#8f1d14}
  .ochBtn:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
  @keyframes ochWiggle{0%,86%,100%{transform:translateX(-50%) rotate(-1.5deg)}90%{transform:translateX(-50%) rotate(2deg) scale(1.05)}95%{transform:translateX(-50%) rotate(-3deg) scale(1.05)}}
  @media (prefers-reduced-motion:reduce){.ochBtn{animation:none}}
  #home.hasOch h1{padding-top:56px}
  #ochtend{z-index:25;background:#0b1020;overflow-y:auto;align-items:center;padding-top:calc(env(safe-area-inset-top) + 64px)}
  .ochBack{position:absolute;top:calc(env(safe-area-inset-top) + 12px);left:14px;border:0;background:var(--card);color:var(--ink);border-radius:999px;width:44px;height:44px;font-size:20px;cursor:pointer}
  .ochPaper{position:relative;width:min(440px,100%);background:linear-gradient(#f7f1e1,#eadfc4);color:#2a1a0c;border-radius:4px;padding:22px 20px 26px;box-shadow:0 18px 50px #000c;font:14px/1.4 Archivo,sans-serif}
  .ochPaper::before{content:'';position:absolute;inset:8px;border:1.5px solid #2a1a0c33;pointer-events:none}
  .ochHead{display:flex;justify-content:space-between;font:700 10px Archivo,sans-serif;letter-spacing:2px;text-transform:uppercase;opacity:.65}
  .ochPaper h2{font:clamp(36px,11vw,50px)/.95 Bangers,sans-serif;letter-spacing:1px;margin:10px 0 2px;color:#2a1a0c}
  .ochPaper .when{font:600 14px Archivo,sans-serif;color:#8f1d14}
  .ochStats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:16px 0 6px;text-align:center}
  .ochStats div{border:2px solid #2a1a0c;border-radius:4px;padding:6px 2px}
  .ochStats b{display:block;font:32px/1 Bangers,sans-serif;letter-spacing:.5px}
  .ochStats span{font:700 9px Archivo,sans-serif;letter-spacing:1px;text-transform:uppercase;opacity:.7}
  .ochSec{font:700 10px Archivo,sans-serif;letter-spacing:2px;text-transform:uppercase;margin:16px 0 6px;border-bottom:1.5px solid #2a1a0c;padding-bottom:3px}
  .ochFeit{margin:5px 0;padding-left:22px;position:relative}
  .ochFeit::before{content:attr(data-i);position:absolute;left:0;top:0;font-size:15px}
  .ochFeit b{color:#8f1d14}
  .ochPols{display:flex;gap:10px;overflow-x:auto;padding:6px 2px 10px;scrollbar-width:none}
  .ochPols::-webkit-scrollbar{display:none}
  .ochPol{flex:none;width:86px;background:#fff;padding:5px 5px 8px;box-shadow:0 3px 8px #0005;transform:rotate(var(--r));text-align:center;font:700 10px/1.2 Archivo,sans-serif}
  .ochPol img{display:block;width:76px;height:76px;object-fit:cover;filter:sepia(.25);margin-bottom:4px;background:#ddd}
  .ochPol small{display:block;font-weight:600;opacity:.6;font-size:9px}
  .ochPol.rz{outline:3px solid #b3261e}
  .ochStamp{position:absolute;right:-10px;top:-16px;transform:rotate(10deg);background:#f7f1e1;border:3px solid #b3261e;color:#b3261e;font:20px/1 Bangers,sans-serif;letter-spacing:1px;padding:4px 8px;border-radius:5px;opacity:.85}
  .ochFoot{margin-top:16px;font:600 11px Archivo,sans-serif;opacity:.6;text-align:center}
  .ochGt{position:relative;margin:10px 0;padding:10px 12px 10px 14px;background:#fffdf4;border-left:4px solid #8f1d14;box-shadow:0 2px 5px #0003;transform:rotate(var(--r));font:15px/1.4 'Courier New',Courier,monospace}
  .ochGt small{display:block;font:700 10px Archivo,sans-serif;letter-spacing:1.5px;text-transform:uppercase;color:#8f1d14;margin-bottom:3px}
  .ochGt.new{animation:ochIn .5s cubic-bezier(.3,1.5,.6,1) both}
  @keyframes ochIn{from{transform:translateY(-14px) scale(.9);opacity:0}}
  .ochNone{font-style:italic;opacity:.65;margin:6px 0}
  .ochForm{margin-top:12px;display:grid;gap:8px}
  .ochForm label{font:700 12px Archivo,sans-serif}
  .ochForm textarea{font:16px/1.4 'Courier New',Courier,monospace;padding:10px;border:2px solid #2a1a0c;border-radius:4px;background:#fffdf4;color:#2a1a0c;resize:none;min-height:70px;width:100%}
  .ochForm textarea:focus{outline:3px solid #f5b700;outline-offset:1px}
  .ochForm .row{display:flex;justify-content:space-between;align-items:center;gap:10px;font:600 11px Archivo,sans-serif;opacity:.85}
  .ochForm button{border:0;border-radius:4px;background:#8f1d14;color:#fff;font:700 14px Archivo,sans-serif;padding:11px 16px;min-height:44px;cursor:pointer}
  .ochForm button:disabled{opacity:.5}
  .ochDone{margin-top:10px;font:600 13px Archivo,sans-serif;color:#2a5a2a}
  @media (prefers-reduced-motion:reduce){.ochGt.new{animation:none}}`;
  document.head.appendChild(css);

  const btn = el('button', 'ochBtn'); btn.hidden = true;
  $('home').appendChild(btn);
  const sec = el('section', 'view'); sec.id = 'ochtend'; sec.hidden = true;
  document.body.appendChild(sec);

  let data = null;

  async function load() {
    const n = DEMO ? demoNight() : lastNight();
    if (!n) return null;
    if (DEMO) return { n, items: demoItems(n), gt: demoGt.slice() };
    const y = new Date(n.start.getTime()).getFullYear();   // nacht hoort bij het jaar waarin hij begon (dossier telt vanaf 6 uur)
    const q = `orderBy=%22$key%22&startAt=%22${pushPrefix(n.start.getTime())}%22&endAt=%22${pushPrefix(n.end.getTime())}%22`;
    try {
      const raw = await fetch(`${DB}/dossier/${y}.json?${q}`).then(r => r.json());
      const items = [];
      if (raw && typeof raw === 'object') for (const id in raw) {
        const x = raw[id];
        if (!x || typeof x.name !== 'string' || !(x.place === 0 || x.place === 1)) continue;
        const t = +x.t || 0; if (t * 1000 < n.start.getTime() || t * 1000 >= n.end.getTime()) continue;
        items.push({ name: x.name.slice(0, 20), place: x.place, t, th: typeof x.th === 'string' && x.th.startsWith('data:image/jpeg;base64,') ? x.th : null, r: x.r === 1 || x.r === 2 ? x.r : 0, n: +x.n || 0 });
      }
      let gt = [];
      try {
        const g = await fetch(`${DB}/getuige/${n.key}.json`).then(r => r.json());
        if (g && typeof g === 'object') gt = Object.values(g).filter(x => x && typeof x.s === 'string' && x.s.trim()).map(x => ({ s: x.s.slice(0, 140), t: +x.t || 0 })).sort((a, b) => a.t - b.t);
      } catch (e) {}
      return { n, items: items.sort((a, b) => a.t - b.t), gt };
    } catch (e) { return null; }
  }

  function facts(items) {
    const people = {};   // naam (klein) -> { name, bars:Set, first, last }
    items.forEach(i => {
      if (i.r) return;
      const k = i.name.trim().toLowerCase(), p = people[k] || (people[k] = { name: i.name.trim(), bars: new Set(), first: i.t, last: i.t, n: 0 });
      p.bars.add(i.place); p.last = Math.max(p.last, i.t); p.n++;
    });
    const list = Object.values(people);
    const perBar = [0, 1].map(b => list.filter(p => p.bars.has(b)).length);
    const selfies = items.filter(i => !i.r);
    const first = selfies[0], last = selfies[selfies.length - 1];
    const both = list.filter(p => p.bars.size === 2);
    const late = selfies.filter(i => new Date(i.t * 1000).getHours() < 6);
    const raz = items.filter(i => i.r);
    const out = [];
    if (first) out.push(['🥇', `Eerste op locatie: <b>${esc(first.name)}</b> om ${hm(first.t)} bij ${BARS[first.place]}.`]);
    if (last && last !== first) out.push(['🌙', `Laatste die binnenkwam: <b>${esc(last.name)}</b> om ${hm(last.t)} bij ${BARS[last.place]}.`]);
    raz.forEach(r => out.push([r.r === 2 ? '🚨' : '🚓', `${r.r === 2 ? 'TETTERGENOCIDE' : 'Razzia'} bij ${BARS[r.place]} om ${hm(r.t)}, met <b>${r.n || 4} man</b>.`]));
    if (both.length) out.push(['🔀', `Allebei de kroegen gedaan: <b>${both.map(p => esc(p.name)).join(', ')}</b>.`]);
    if (late.length) out.push(['🦉', `Na middernacht nog binnengekomen: <b>${late.length}×</b>.`]);
    if (window.who && who.name && who.name()) {
      const me = who.name().trim().toLowerCase();
      out.push(people[me] ? ['👮', 'Jij was erbij. Staat genoteerd.'] : ['❓', 'Jij was er niet bij. Staat ook genoteerd.']);
    }
    return { list, perBar, out, raz };
  }

  const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function render() {
    const { n, items } = data, f = facts(items);
    sec.innerHTML = '';
    const back = el('button', 'ochBack'); back.innerHTML = '&#8592;'; back.setAttribute('aria-label', 'Terug');
    back.addEventListener('click', () => { sec.hidden = true; $('home').hidden = false; });
    const p = el('div', 'ochPaper');
    p.innerHTML = `<div class="ochHead"><span>Politie Kroegkompas</span><span>Nr. ${n.key.replace(/-/g, '')}</span></div>
      <h2>Ochtendrapport</h2><div class="when">Nacht van ${n.label}</div>
      ${f.raz.length ? `<div class="ochStamp">${f.raz.some(r => r.r === 2) ? 'TETTERGENOCIDE' : 'RAZZIA'}</div>` : ''}
      <div class="ochStats"><div><b>${f.list.length}</b><span>aangehouden</span></div><div><b>${f.perBar[0]}</b><span>Laurentius</span></div><div><b>${f.perBar[1]}</b><span>De Pui</span></div></div>
      <div class="ochSec">Bewijsmateriaal</div><div class="ochPols"></div>
      <div class="ochSec">Bevindingen</div>
      ${f.out.map(([i, t]) => `<p class="ochFeit" data-i="${i}">${t}</p>`).join('')}
      <div class="ochSec">Getuigenverklaringen</div><div class="ochGts"></div><div class="ochGtForm"></div>
      <div class="ochFoot">Alle selfies staan in het 🗂️ Dossier.</div>`;
    const pols = p.querySelector('.ochPols');
    items.forEach((i, k) => {
      const d = el('div', 'ochPol' + (i.r ? ' rz' : '')); d.style.setProperty('--r', `${((k * 37) % 7) - 3}deg`);
      const img = el('img'); img.alt = ''; if (i.th) img.src = i.th; d.append(img, el('span', null, i.r ? (i.r === 2 ? 'Tettergenocide' : 'Razzia') : i.name), el('small', null, `${BARS[i.place]} · ${hm(i.t)}`));
      pols.append(d);
    });
    renderGt(p.querySelector('.ochGts'), p.querySelector('.ochGtForm'));
    sec.append(back, p);
  }

  // ---------- getuigenverklaringen ----------
  const gtKey = () => 'kk_gt_' + data.n.key;
  function gtCard(g, k, fresh) {
    const c = el('div', 'ochGt' + (fresh ? ' new' : ''));
    c.style.setProperty('--r', (((k * 53) % 5) - 2) * .6 + 'deg');
    c.append(el('small', null, `Getuige ${k + 1} verklaart:`), el('span', null, '"' + g.s + '"'));
    return c;
  }
  function renderGt(list, form) {
    list.textContent = '';
    if (!data.gt.length) list.append(el('p', 'ochNone', 'Nog geen getuigen. Wie zag er iets?'));
    data.gt.forEach((g, k) => list.append(gtCard(g, k)));
    form.textContent = '';
    let done = null; try { done = localStorage.getItem(gtKey()); } catch (e) {}
    if (done) { form.append(el('p', 'ochDone', '✔️ Jouw verklaring is opgenomen. Niemand weet dat hij van jou is.')); return; }
    const f = el('form', 'ochForm');
    const lab = el('label', null, '✍️ Leg anoniem een verklaring af over deze nacht'); lab.htmlFor = 'ochGtIn';
    const ta = el('textarea'); ta.id = 'ochGtIn'; ta.maxLength = 120; ta.rows = 3; ta.placeholder = 'Wat heb jij gezien?';
    const row = el('div', 'row'), cnt = el('span', null, '0/120 · zonder naam · één per persoon'), sub = el('button', null, 'Verklaring afleggen');
    sub.type = 'submit'; sub.disabled = true; row.append(cnt, sub);
    ta.addEventListener('input', () => { cnt.textContent = `${ta.value.length}/120 · zonder naam · één per persoon`; sub.disabled = !ta.value.trim(); });
    f.addEventListener('submit', e => {
      e.preventDefault();
      const s = ta.value.trim().slice(0, 120); if (!s) return;
      const g = { s, t: Math.round(Date.now() / 1000) };
      if (!DEMO) fetch(`${DB}/getuige/${data.n.key}.json`, { method: 'POST', body: JSON.stringify(g) }).catch(() => {});
      try { localStorage.setItem(gtKey(), '1'); } catch (e2) {}
      data.gt.push(g);
      list.querySelector('.ochNone')?.remove();
      list.append(gtCard(g, data.gt.length - 1, true));
      form.textContent = ''; form.append(el('p', 'ochDone', '✔️ Jouw verklaring is opgenomen. Niemand weet dat hij van jou is.'));
      setBtn();
    });
    f.append(lab, ta, row); form.append(f);
  }

  function open() {
    if (!data) return;
    render(); $('home').hidden = true; sec.hidden = false; sec.scrollTop = 0;
    try { localStorage.setItem('kk_och', data.n.key); } catch (e) {}
    btn.classList.add('seen'); btn.style.animation = 'none';
  }
  btn.addEventListener('click', open);

  let peopleN = 0;
  function setBtn() {
    const g = data && data.gt ? data.gt.length : 0;
    btn.innerHTML = `📰 Ochtendrapport: <b>${peopleN} man</b>` + (g ? ` · <b>${g}</b> getuige${g > 1 ? 'n' : ''}` : ' gisteravond');
  }
  async function check() {
    data = await load();
    const people = data ? new Set(data.items.filter(i => !i.r).map(i => i.name.trim().toLowerCase())).size : 0;
    btn.hidden = !people;
    $('home').classList.toggle('hasOch', !!people);
    if (!people) return;
    peopleN = people; setBtn();
    let seen = null; try { seen = localStorage.getItem('kk_och'); } catch (e) {}
    if (seen === data.n.key) btn.style.animation = 'none';
  }
  check();
  setInterval(check, 30 * 60 * 1000);
  window.kkOchtend = { open, check };

  // ---------- voorbeeld ----------
  function demoNight() {
    const end = new Date(); end.setHours(6, 0, 0, 0); const start = new Date(end - 864e5);
    return { start, end, label: `${DAYS[start.getDay()]} ${start.getDate()} ${MONTHS[start.getMonth()]}`, key: start.toISOString().slice(0, 10) };
  }
  function demoItems(n) {
    const s = n.start.getTime() / 1000, h = x => Math.round(s + x * 3600);
    const face = (c1, c2) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="${c1}"/><circle cx="40" cy="34" r="16" fill="#f0c39f"/><path d="M14 80 Q40 50 66 80Z" fill="${c2}"/><circle cx="34" cy="32" r="2"/><circle cx="46" cy="32" r="2"/><path d="M34 41 Q40 46 46 41" stroke="#000" fill="none" stroke-width="2"/></svg>`);
    return [
      { name: 'Jelle', place: 0, t: h(15.1), th: face('#5a6b8a', '#1d4fb8'), r: 0 },
      { name: 'Morits', place: 0, t: h(15.5), th: face('#8a5a3a', '#e4572e'), r: 0 },
      { name: 'Sander', place: 0, t: h(16.2), th: face('#3a6a4a', '#2a7a4a'), r: 0 },
      { name: 'Bram', place: 1, t: h(16.8), th: face('#6a4a7a', '#6b3fa0'), r: 0 },
      { name: 'Sander', place: 1, t: h(17.4), th: face('#3a6a4a', '#2a7a4a'), r: 0 },
      { name: 'Koen', place: 1, t: h(17.6), th: face('#7a6a3a', '#f5b700'), r: 0 },
      { name: 'Jelle', place: 1, t: h(17.7), th: face('#5a6b8a', '#1d4fb8'), r: 0 },
      { name: 'Koen', place: 1, t: h(17.75), th: face('#222', '#b3261e'), r: 1, n: 4 },
      { name: 'Thijs', place: 1, t: h(19.6), th: face('#4a5a6a', '#f6efe4'), r: 0 },
    ];
  }
  if (DEMO) { try { if (!/getuige/.test(location.hash)) localStorage.removeItem('kk_gt_' + demoNight().key); } catch (e) {} setTimeout(() => check().then(open), 400); }
})();
