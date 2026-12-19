// "Wie is er al?" — deelt alleen naam + status per kroeg (geen locatie).
// Gebruikt een gratis Firebase Realtime Database (REST, geen SDK nodig).
(function () {
  const DB = 'https://kroegkompas-default-rtdb.europe-west1.firebasedatabase.app';   // bv. https://kroegkompas-xxxx-default-rtdb.europe-west1.firebasedatabase.app
  if (!DB) return;
  const URL_ = DB.replace(/\/$/, '') + '/kroeg';
  const PLACES = ['R.S.V. Laurentius', 'De Pui'];
  const MAX_AGE = { onderweg: 45 * 60, er: 6 * 3600 };   // seconden
  const HEARTBEAT = 10 * 60 * 1000;
  const TEST = /^#(test|demo|scene|uil|heli|hond|geluid|radio|razzia|tettergenocide|ochtend|gekte|weer|koud|droog)/.test(location.hash);

  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } };
  let me = ls('kk_id');
  if (!me) { me = Math.random().toString(36).slice(2, 12); ls('kk_id', me); }
  let name = ls('kk_name') || '';
  let mine = { place: null, state: 'weg' };
  let people = {};          // id -> {name, place, state, t}
  let beat = null;
  let fotos = {};           // id -> {f, d}  (selfies van wie op locatie is)
  const FOTO = URL_.replace(/\/kroeg$/, '/foto');

  const now = () => Date.now() / 1000;
  const $ = id => document.getElementById(id);

  // ---------- ui ----------
  const css = document.createElement('style');
  css.textContent = `
  .who{display:block;margin-top:8px;font:600 13px/1.3 Archivo,sans-serif;letter-spacing:0;color:#3b2f12;opacity:.85}
  .who b{font-weight:800}
  .meChip{position:absolute;top:calc(env(safe-area-inset-top) + 12px);right:14px;display:flex;gap:6px;z-index:3}
  .meChip button{border:0;border-radius:999px;background:#ffffff1f;color:var(--ink);font:600 13px Archivo,sans-serif;padding:8px 12px;min-height:36px;cursor:pointer}
  .meChip button:focus-visible{outline:3px solid var(--gold)}
  .whoNav{font:600 14px/1.35 Archivo,sans-serif;color:var(--dim);max-width:340px}
  .whoNav b{color:var(--gold)}
  #whoModal{position:fixed;inset:0;z-index:20;background:#0009;display:flex;align-items:center;justify-content:center;padding:20px}
  #whoModal form{background:var(--card);border-radius:20px;padding:22px;width:100%;max-width:340px;display:grid;gap:12px;box-shadow:0 20px 50px #000a}
  #whoModal h3{font:30px/1 Bangers,sans-serif;letter-spacing:.5px;color:var(--gold);margin:0}
  #whoModal p{font-size:14px;color:var(--dim);margin:0}
  #whoModal input{font:600 18px Archivo,sans-serif;padding:12px 14px;border-radius:12px;border:2px solid #ffffff2a;background:#0b1020;color:var(--ink);width:100%}
  #whoModal input:focus{outline:none;border-color:var(--gold)}
  #whoModal .row{display:flex;gap:10px}
  #whoModal button{flex:1;border:0;border-radius:12px;padding:12px;font:600 15px Archivo,sans-serif;cursor:pointer;min-height:44px}
  #whoModal .ok{background:var(--gold);color:#14110f}
  #whoModal .skip{background:#ffffff1a;color:var(--ink)}
  .ava{display:inline-block;width:24px;height:24px;border-radius:50%;object-fit:cover;vertical-align:-7px;margin-right:4px;border:2px solid #14110f;background:#14110f22;font-size:12px;line-height:20px;text-align:center}
  .posters{display:flex;gap:10px;overflow-x:auto;padding:2px 8px 6px;margin-top:-8px;scrollbar-width:none;justify-content:center}
  .posters::-webkit-scrollbar{display:none}
  .poster{flex:none;width:54px;padding:11px 4px 4px;position:relative;text-align:center;color:#3b2410;
    background:radial-gradient(circle at 30% 20%,#f6e7c1,#e6cf98 70%,#cfb173);border-radius:2px;
    box-shadow:0 4px 8px #0009,inset 0 0 10px #8a5a2a55;transform-origin:50% 3px;transform:rotate(var(--r,0deg));animation:swing 5s ease-in-out infinite}
  .poster::before{content:'';position:absolute;left:50%;top:3px;width:7px;height:7px;margin-left:-3.5px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ff8a7a,#b3261e 60%,#5e0f0a);box-shadow:0 1px 2px #000a}
  .poster .pw{font:14px/1 Bangers,sans-serif;letter-spacing:1px}
  .poster img{display:block;width:44px;height:44px;margin:3px auto 3px;object-fit:cover;filter:sepia(.45) contrast(1.05);border:2px solid #3b2410}
  .poster .pn{font:700 9px/1.1 Archivo,sans-serif;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-transform:uppercase}
  .poster .pr{font:7px/1.2 Archivo,sans-serif;opacity:.75;letter-spacing:.3px;text-transform:uppercase;white-space:nowrap}
  @keyframes swing{0%,100%{transform:rotate(var(--r,0deg))}50%{transform:rotate(calc(var(--r,0deg) * -.4))}}
  @media (prefers-reduced-motion:reduce){.poster{animation:none}}
  #home.hasPosters h1{font-size:clamp(32px,9.5vw,50px);padding-top:38px}
  #home.hasPosters{gap:10px}
  .who .ava{display:none}
  .rbw{margin-left:2px}.rbw .rbadge{vertical-align:-3px}
  .pbadge{position:absolute;left:1px;top:0}
  .flame{font:800 12px Archivo,sans-serif;margin-left:2px;white-space:nowrap}
  .whoNav .flame{font-size:14px}
  .pflame{position:absolute;right:2px;top:1px;font:800 9px/1 Archivo,sans-serif;background:#14110f;color:#ffd35c;border-radius:999px;padding:2px 4px;box-shadow:0 2px 4px #0008;white-space:nowrap}
  .whoNav .ava{border-color:var(--gold);width:30px;height:30px;vertical-align:-10px;line-height:26px}`;
  document.head.appendChild(css);

  const chip = document.createElement('div');
  chip.className = 'meChip';
  chip.innerHTML = '<button id="whoLeave" hidden>Ik ben weg</button><button id="whoName"></button>';
  $('home').appendChild(chip);

  document.querySelectorAll('#choices .choice').forEach((b, i) => {
    const s = document.createElement('span'); s.className = 'who'; s.id = 'who' + i; b.appendChild(s);
    const w = document.createElement('div'); w.className = 'posters'; w.id = 'posters' + i; w.hidden = true; b.after(w);
  });

  // wanted-posters: selfie + naam van wie er nu is, hangend onder de knop
  function posters(i, list) {
    const box = $('posters' + i); if (!box) return;
    const withFoto = list.filter(n => typeof n === 'object' && n.foto);
    const key = withFoto.map(n => n.name + n.foto.length + (window.rank && rank.streak ? rank.streak(n.name) + '/' + rank.info(n.name).level : '') + (window.duel ? duel.title(n.name) : '')).join('|');
    if (box.dataset.key === key) return;
    box.dataset.key = key; box.textContent = '';
    box.hidden = !withFoto.length;
    $('home').classList.toggle('hasPosters', !!document.querySelector('.posters:not([hidden])'));
    withFoto.forEach((n, k) => {
      const p = document.createElement('div'); p.className = 'poster';
      p.style.setProperty('--r', ((k % 2 ? 1 : -1) * (2 + (n.name.length % 3))) + 'deg');
      p.style.animationDelay = (-k * .7) + 's';
      const h = document.createElement('div'); h.className = 'pw'; h.textContent = 'WANTED';
      const img = document.createElement('img'); img.src = n.foto; img.alt = '';
      const nm = document.createElement('div'); nm.className = 'pn'; nm.textContent = n.name.replace(/ \(jij\)$/, '');
      if (window.rank && rank.info) { const inf = rank.info(n.name), bw = document.createElement('span'); bw.className = 'pbadge'; bw.innerHTML = rank.badge(inf.level, 18); bw.title = inf.rank; p.append(bw); }
      const st = window.rank && rank.streak ? rank.streak(n.name) : 0;
      if (st) { const f = document.createElement('span'); f.className = 'pflame'; f.textContent = '🔥' + st; p.append(f); }
      const rw = document.createElement('div'); rw.className = 'pr'; rw.textContent = 'Op locatie';
      const tg = window.duel && duel.tag(n.name);
      p.append(h, img); if (tg) p.append(tg); p.append(nm, rw); box.append(p);
    });
  }

  const navLine = document.createElement('p');
  navLine.className = 'whoNav'; navLine.id = 'whoNav';
  $('status').before(navLine);

  function askName() {
    if ($('whoModal')) return;
    const m = document.createElement('div');
    m.id = 'whoModal';
    m.innerHTML = '<form><h3>Wie ben jij?</h3><p>Dan zien je vrienden of je onderweg bent of op locatie. Alleen je naam wordt gedeeld, niet je locatie.</p><input id="whoInput" maxlength="20" autocomplete="nickname" placeholder="Je naam"><div class="row"><button type="button" class="skip">Niet delen</button><button type="submit" class="ok">Opslaan</button></div></form>';
    document.body.appendChild(m);
    const inp = $('whoInput'); inp.value = name;
    m.querySelector('form').addEventListener('submit', e => {
      e.preventDefault();
      name = inp.value.trim().slice(0, 20);
      ls('kk_name', name || null); ls('kk_asked', '1');
      m.remove(); paint();
      if (name && mine.state !== 'weg') send();
      if (window.rank) rank.rename();
    });
    m.querySelector('.skip').addEventListener('click', () => {
      if (name && mine.state !== 'weg') { const n = name; name = ''; mine = { place: null, state: 'weg' }; sendAs(n); }
      name = ''; ls('kk_name', null); ls('kk_asked', '1'); m.remove(); paint();
    });
    setTimeout(() => inp.focus(), 50);
  }
  $('whoName').addEventListener('click', askName);
  $('whoLeave').addEventListener('click', () => set(null, 'weg'));

  function fill(el, groups) {
    // groups: [[label, [names]], ...] — namen via textContent (veilig)
    el.textContent = '';
    let first = true;
    for (const [label, names] of groups) {
      if (!names.length) continue;
      if (!first) el.append(' · ');
      first = false;
      el.append(label + ' ');
      names.forEach((n, k) => {
        if (k) el.append(', ');
        if (typeof n === 'object') {
          const f = n.foto ? document.createElement('img') : document.createElement('span');
          f.className = 'ava'; if (n.foto) { f.src = n.foto; f.alt = ''; } else f.textContent = '📷';
          el.append(f);
          n = n.name;
        }
        const tg = window.duel && duel.tag(n); if (tg) el.append(tg);
        const b = document.createElement('b'); b.textContent = n; el.append(b);
        if (window.rank && rank.info) { const inf = rank.info(n), bw = document.createElement('span'); bw.className = 'rbw'; bw.title = inf.rank; bw.innerHTML = rank.badge(inf.level, 16); el.append(bw); }
        const st = window.rank && rank.streak ? rank.streak(n) : 0;
        if (st) { const f = document.createElement('span'); f.className = 'flame'; f.title = st + ' weken op rij'; f.textContent = '🔥' + st; el.append(f); }
      });
    }
    if (first) el.textContent = 'Nog niemand gezien';
  }

  function current() {
    const t = now(), out = PLACES.map(() => ({ er: [], onderweg: [] }));
    // één naam = één persoon: per naam alleen de nieuwste status (bv. Safari én beginscherm-app)
    const best = {}, mineKey = name.trim().toLowerCase();
    for (const id in people) {
      const p = people[id], k = p.name.trim().toLowerCase();
      if (!k) continue;
      const cur = best[k];
      if (k === mineKey && cur === me) continue;
      if (!cur || id === me && k === mineKey || people[cur].t < p.t) best[k] = id;
    }
    for (const id of Object.values(best)) {
      const p = people[id];
      if (p.state === 'weg' || p.place == null || !out[p.place] || !MAX_AGE[p.state]) continue;
      if (t - p.t > MAX_AGE[p.state]) continue;
      const nm = id === me ? p.name + ' (jij)' : p.name;
      out[p.place][p.state].push(p.state === 'er' ? { name: nm, foto: p.f && fotos[id] && fotos[id].f === p.f ? fotos[id].d : null } : nm);
    }
    return out;
  }

  function paint() {
    const c = current();
    PLACES.forEach((_, i) => { const el = $('who' + i); if (el) fill(el, [['Op locatie:', c[i].er], ['Onderweg:', c[i].onderweg]]); posters(i, c[i].er); });
    $('whoName').textContent = name ? '👤 ' + name : '👤 Naam invullen';
    $('whoLeave').hidden = !(name && mine.state === 'er');
    const nameEl = $('navName'), i = PLACES.indexOf(nameEl && nameEl.textContent);
    if (i >= 0) fill(navLine, [['Op locatie:', c[i].er], ['Ook onderweg:', c[i].onderweg.filter(n => !n.endsWith('(jij)'))]]);
  }

  // ---------- netwerk ----------
  function sendAs(n) {
    if (TEST || !n) return;
    const msg = { name: n, state: mine.state, t: Math.round(now()) };
    if (mine.place != null) msg.place = mine.place;
    if (mine.state === 'er' && mine.f) msg.f = mine.f;
    people[me] = msg;
    fetch(URL_ + '/' + me + '.json', { method: 'PUT', body: JSON.stringify(msg) }).catch(() => {});
  }
  function send() { sendAs(name); paint(); }

  function dropFoto() {
    if (!mine.f && !fotos[me]) return;
    delete fotos[me];
    if (!TEST) fetch(FOTO + '/' + me + '.json', { method: 'DELETE' }).catch(() => {});
  }
  function set(place, state) {
    dropFoto();                       // elke aankomst = nieuwe selfie
    mine = { place, state, f: null };
    ls('kk_mine', JSON.stringify({ ...mine, t: now(), since: now() }));
    clearInterval(beat); beat = null;
    if (state === 'onderweg') beat = setInterval(send, HEARTBEAT);
    send();
  }

  function clean(raw) {
    const next = {};
    if (raw && typeof raw === 'object') for (const id in raw) {
      const m = raw[id];
      if (!m || typeof m.name !== 'string') continue;
      next[id] = { name: m.name.slice(0, 20), place: Number.isInteger(m.place) ? m.place : null, state: String(m.state), t: +m.t || 0, f: +m.f || null };
    }
    if (people[me] && (!next[me] || next[me].t < people[me].t)) next[me] = people[me];
    return next;
  }

  // selfies ophalen van wie op locatie is; verlopen selfies opruimen
  const loading = {}, cleaned = {};
  function sync() {
    const t = now();
    for (const id in people) {
      const p = people[id];
      const live = p.state === 'er' && t - p.t <= MAX_AGE.er;
      if (p.f && live) {
        if ((fotos[id] && fotos[id].f === p.f) || loading[id]) continue;
        loading[id] = 1;
        fetch(FOTO + '/' + id + '.json').then(r => r.json()).then(x => {
          if (x && typeof x.d === 'string' && x.d.startsWith('data:image/jpeg;base64,')) { fotos[id] = { f: p.f, d: x.d }; paint(); }
        }).catch(() => {}).finally(() => { delete loading[id]; });
      } else if (p.f && !live && !TEST && !cleaned[id]) {
        cleaned[id] = 1;
        fetch(FOTO + '/' + id + '.json', { method: 'DELETE' }).catch(() => {});
        fetch(URL_ + '/' + id + '/f.json', { method: 'DELETE' }).catch(() => {});
      }
    }
  }

  let polling = false;
  async function poll() {
    if (polling || document.hidden) return;
    polling = true;
    try {
      const r = await fetch(URL_ + '.json');
      people = clean(await r.json()); sync();
      paint();
    } catch (e) { /* offline: laat oude lijst staan */ }
    polling = false;
  }

  // live meekijken via de streaming-REST van Firebase; valt terug op poll() elke 20 s
  let es = null;
  function live() {
    if (es || !window.EventSource) return;
    es = new EventSource(URL_ + '.json');
    const onUpd = e => {
      try {
        const d = JSON.parse(e.data), raw = {};
        for (const id in people) raw[id] = people[id];
        if (d.path === '/') Object.keys(raw).forEach(k => delete raw[k]), Object.assign(raw, d.data || {});
        else { const parts = d.path.split('/').filter(Boolean);
          if (parts.length === 1) { if (d.data == null) delete raw[parts[0]]; else raw[parts[0]] = d.data; }
          else { raw[parts[0]] = { ...(raw[parts[0]] || {}), [parts[1]]: d.data }; } }
        people = clean(raw); sync(); paint();
      } catch (err) {}
    };
    es.addEventListener('put', onUpd);
    es.addEventListener('patch', e => { try { const d = JSON.parse(e.data); const raw = { ...people }; const id = d.path.split('/').filter(Boolean)[0];
      if (id) raw[id] = { ...(raw[id] || {}), ...d.data }; else Object.assign(raw, d.data); people = clean(raw); sync(); paint(); } catch (err) {} });
    es.onerror = () => { es.close(); es = null; setTimeout(live, 15000); };
  }

  // eigen status van vorige keer terughalen
  try {
    const s = JSON.parse(ls('kk_mine') || 'null');
    if (s && s.state && MAX_AGE[s.state] && now() - (s.since || s.t) < MAX_AGE[s.state]) mine = { place: s.place, state: s.state, f: s.f || null };
  } catch (e) {}

  function hereAt(i) {
    if (mine.state !== 'er' || mine.place !== i) return false;
    try { const st = JSON.parse(ls('kk_mine') || 'null'); return !!st && now() - (st.since || st.t) < MAX_AGE.er; } catch (e) { return false; }
  }

  window.who = {
    // al op locatie bij deze kroeg? dan blijf je dat, met je selfie (geen nieuwe 'Onderweg')
    going: i => { if (hereAt(i)) send(); else set(i, 'onderweg'); },
    arrived: i => { if (hereAt(i)) send(); else set(i, 'er'); },
    hasFoto: () => mine.state === 'er' && !!mine.f,
    cancel: () => { if (mine.state === 'onderweg') set(null, 'weg'); },
    paint, db: DB, id: me, test: TEST,
    state: () => mine.state,
    place: () => mine.place,
    foto(d) {
      if (mine.state !== 'er') return;
      const f = Math.round(now());
      mine.f = f; fotos[me] = { f, d };
      let since = now(); try { since = JSON.parse(ls('kk_mine')).since || since; } catch (e) {}
      ls('kk_mine', JSON.stringify({ ...mine, t: now(), since }));
      if (!TEST) fetch(FOTO + '/' + me + '.json', { method: 'PUT', body: JSON.stringify({ d, t: f }) }).catch(() => {});
      send();
    },
    name: () => name,
    peek: () => current()
  };

  paint();
  poll();
  live();
  setInterval(() => { if (!es) poll(); else paint(); }, 20000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) poll(); });
  if (!name && !ls('kk_asked') && !TEST) setTimeout(askName, 600);
})();
