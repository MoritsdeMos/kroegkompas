// Koude klaarzetten: ben je onderweg en kom je binnen 150 m van de kroeg, dan krijgen je vrienden
// die daar al "Op locatie" zijn een seintje: "Jan is er bijna, zet een koude voor hem klaar!".
// Er wordt geen locatie gedeeld, alleen dát seintje. Na je selfie vraagt de app of er een koude klaarstond.
// Nee? Dan "Droog binnengekomen!": schandebord voor wie er al was, en een bordje onder de kroeg voor de rest van de avond.
// Opslag: /koud/<id> = { name, place, t, w (wie er al waren), a ('ja' | 'nee') }
// Testen: #koud (seintje bij een vriend), #koud-vraag (vraag na aankomst), #droog (schandebord)
(() => {
  if (!window.who || !who.db) return;
  const URL_ = who.db.replace(/\/$/, '') + '/koud';
  const BARS = ['R.S.V. Laurentius', 'De Pui'], SHORT = ['Laurentius', 'De Pui'];
  const NEAR = 150;                 // meter: dan is het ongeveer 2 minuten lopen
  const FRESH = 10 * 60;            // seintje telt 10 minuten
  const $ = id => document.getElementById(id);
  const now = () => Math.round(Date.now() / 1000);
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  const H = location.hash, DEMO = /^#(koud|koud-vraag|droog)$/.test(H) ? H.slice(1) : null;
  const low = s => String(s || '').trim().toLowerCase();
  // begin van deze kroegavond (de avond loopt door tot 6:00)
  const nightStart = () => { const d = new Date(Date.now() - 6 * 3600 * 1000); d.setHours(6, 0, 0, 0); return d.getTime() / 1000; };

  // ---------- stijl ----------
  const css = document.createElement('style');
  css.textContent = `
  #kdBox{position:fixed;inset:0;z-index:41;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;overflow:hidden;color:#f6efe4}
  #kdBox .kdIn{position:relative;display:grid;gap:10px;justify-items:center;width:min(360px,100%)}
  #kdBox h2{margin:0;font:clamp(34px,10vw,46px)/1.02 Bangers,sans-serif;letter-spacing:.5px;color:#f5b700;text-shadow:0 3px 0 #000a}
  #kdBox p{margin:0;font:600 15px/1.4 Archivo,sans-serif;color:#f0e2c0}
  #kdBox button{border:0;border-radius:999px;font:700 17px Archivo,sans-serif;padding:14px 24px;min-height:52px;cursor:pointer;width:100%}
  #kdBox button:focus-visible{outline:3px solid #fff;outline-offset:3px}
  #kdBox .kdOk{background:#f5b700;color:#14110f}
  #kdBox .kdAlt{background:#2a3150;color:#f6efe4}
  #kdBox.alarm{background:radial-gradient(circle at 50% 35%,#3a2a08,#120d06 70%)}
  #kdBox.alarm::before{content:'';position:absolute;inset:-50%;background:repeating-conic-gradient(#f5b70022 0 10deg,transparent 10deg 20deg);animation:kdSpin 14s linear infinite}
  @keyframes kdSpin{to{transform:rotate(360deg)}}
  #kdBox .kdTap{width:180px;height:210px}
  #kdBox.vraag{background:linear-gradient(#141a30,#0d0f18)}
  #kdBox.proost{background:radial-gradient(circle at 50% 40%,#2c3a1a,#0d0f18 70%)}
  #kdBox .kdClink{width:210px;height:190px}
  #kdBox.schand{background:#120808}
  #kdBox.schand::before{content:'';position:absolute;inset:0;background:#e0323c;opacity:0;animation:kdFl 1s steps(2) 3}
  @keyframes kdFl{50%{opacity:.35}}
  #kdBox .kdBoard{position:relative;width:100%;background:#2b1d12;border:6px solid #5a3a1e;border-radius:6px;padding:14px 10px 52px;box-shadow:inset 0 0 0 2px #00000055,0 8px 20px #000a;transform:rotate(-1.5deg);animation:kdDrop .6s cubic-bezier(.3,1.5,.6,1) both}
  @keyframes kdDrop{from{transform:translateY(-120vh) rotate(-8deg)}}
  #kdBox .kdBoard h2{font-size:clamp(30px,9vw,38px);color:#ffd9a0}
  #kdBox .kdBoard p{color:#e9c9a0;font-size:13px;margin:4px 0 10px}
  #kdBox .kdMugs{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
  #kdBox .kdMug{width:78px;background:#efe4cc;color:#2a1d10;border-radius:3px;padding:5px 5px 6px;box-shadow:0 3px 6px #0008}
  #kdBox .kdMug img,#kdBox .kdMug svg{display:block;width:100%;aspect-ratio:1;object-fit:cover;background:#cdbb98;filter:sepia(.45) contrast(1.05)}
  #kdBox .kdMug b{display:block;font:700 11px/1.2 Archivo,sans-serif;margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  #kdBox .kdStamp{position:absolute;left:50%;bottom:8px;transform:translateX(-50%) rotate(-10deg);border:4px solid #e0323c;color:#e0323c;font:28px/1 Bangers,sans-serif;padding:3px 12px;border-radius:6px;letter-spacing:1px;background:#12080899;animation:kdStamp .35s .8s cubic-bezier(.3,1.6,.5,1) both}
  @keyframes kdStamp{from{transform:translateX(-50%) rotate(-10deg) scale(3);opacity:0}}
  #kdBox .kdBell{animation:kdRing 1s ease-in-out infinite;transform-origin:50% 10%;font-size:34px;line-height:1}
  @keyframes kdRing{0%,50%,100%{transform:rotate(0)}10%{transform:rotate(18deg)}20%{transform:rotate(-16deg)}30%{transform:rotate(12deg)}40%{transform:rotate(-8deg)}}
  .kdToast{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom) + 18px);transform:translateX(-50%);width:min(360px,calc(100% - 28px));z-index:30;background:#1e2540f2;border:1px solid #f5b70088;border-radius:14px;padding:10px 14px;font:600 14px/1.35 Archivo,sans-serif;color:#f6efe4;text-align:center;box-shadow:0 10px 30px #000a;animation:kdUp .5s ease-out both}
  @keyframes kdUp{from{transform:translate(-50%,30px);opacity:0}}
  .kdDry{display:block;width:fit-content;max-width:100%;margin:-4px auto 6px;background:#3a1416;color:#ffb3b3;border:1px solid #7a2a2e;border-radius:999px;font:600 12px/1.3 Archivo,sans-serif;padding:4px 10px;animation:kdPulse 1.4s ease-in-out infinite;text-align:center}
  @keyframes kdPulse{50%{box-shadow:0 0 0 5px #e0323c33}}
  @media (prefers-reduced-motion:reduce){#kdBox *,#kdBox,#kdBox::before,.kdDry,.kdToast{animation:none!important}}`;
  document.head.appendChild(css);

  const TAP = `<svg class="kdTap" viewBox="0 0 190 220" aria-hidden="true">
    <defs><linearGradient id="kdChr" x1="0" x2="1"><stop offset="0" stop-color="#6d7682"/><stop offset=".45" stop-color="#f4f6f8"/><stop offset="1" stop-color="#7d8590"/></linearGradient>
      <linearGradient id="kdBeer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd24a"/><stop offset="1" stop-color="#d98a0c"/></linearGradient>
      <clipPath id="kdGl"><path d="M68 112 L122 112 L116 204 L74 204 Z"/></clipPath></defs>
    <rect x="40" y="30" width="110" height="22" rx="8" fill="url(#kdChr)"/>
    <rect x="88" y="52" width="14" height="22" fill="url(#kdChr)"/>
    <path d="M84 74 L106 74 L102 88 L88 88 Z" fill="url(#kdChr)"/>
    <g><rect x="86" y="-4" width="18" height="34" rx="6" fill="#1d3a7a" stroke="#c9a227" stroke-width="2"/>
      <animateTransform attributeName="transform" type="rotate" values="0 95 30;-22 95 30;-22 95 30" keyTimes="0;.1;1" dur="4s" repeatCount="indefinite"/></g>
    <rect x="93" y="88" width="4" height="116" fill="#f0b028" opacity=".9"><animate attributeName="height" values="0;116;116;0" keyTimes="0;.1;.85;1" dur="4s" repeatCount="indefinite"/></rect>
    <g clip-path="url(#kdGl)">
      <rect x="60" y="204" width="70" height="100" fill="url(#kdBeer)"><animate attributeName="y" values="204;204;122;122" keyTimes="0;.1;.85;1" dur="4s" repeatCount="indefinite"/></rect>
      <rect x="60" y="196" width="70" height="14" rx="6" fill="#fffaf0"><animate attributeName="y" values="204;196;108;108" keyTimes="0;.1;.85;1" dur="4s" repeatCount="indefinite"/></rect>
      <g fill="#fff6c8"><circle cx="85" cy="200" r="1.6"><animate attributeName="cy" values="200;130" dur="1.2s" repeatCount="indefinite"/></circle><circle cx="102" cy="200" r="1.3"><animate attributeName="cy" values="200;130" dur="1.6s" begin=".4s" repeatCount="indefinite"/></circle></g>
    </g>
    <path d="M68 112 L122 112 L116 204 L74 204 Z" fill="#ffffff14" stroke="#ffffffaa" stroke-width="2"/>
    <path d="M74 118 L78 196" stroke="#fff" stroke-opacity=".35" stroke-width="3"/></svg>`;
  const CLINK = `<svg class="kdClink" viewBox="0 0 220 200" aria-hidden="true">
    <g><path d="M40 60 L90 60 L86 170 L44 170 Z" fill="#e8a81a" stroke="#fff" stroke-opacity=".7" stroke-width="2"/><ellipse cx="65" cy="60" rx="26" ry="9" fill="#fffaf0"/>
      <animateTransform attributeName="transform" type="rotate" values="0 65 170;14 65 170;0 65 170" dur="1.2s" repeatCount="indefinite"/></g>
    <g><path d="M130 60 L180 60 L176 170 L134 170 Z" fill="#e8a81a" stroke="#fff" stroke-opacity=".7" stroke-width="2"/><ellipse cx="155" cy="60" rx="26" ry="9" fill="#fffaf0"/>
      <animateTransform attributeName="transform" type="rotate" values="0 155 170;-14 155 170;0 155 170" dur="1.2s" repeatCount="indefinite"/></g>
    <circle cx="110" cy="50" r="4" fill="#fff6c8"><animate attributeName="r" values="0;8;0" dur="1.2s" begin=".5s" repeatCount="indefinite"/></circle></svg>`;
  const FACE = `<svg viewBox="0 0 60 60" aria-hidden="true"><g stroke="#8a7650" stroke-width=".6"><path d="M0 15H60M0 30H60M0 45H60"/></g>
    <path d="M12 60 Q14 44 30 43 Q46 44 48 60 Z" fill="#3a5290"/><ellipse cx="30" cy="28" rx="12" ry="14" fill="#e3b08c"/>
    <path d="M18 24 Q18 12 30 12 Q42 12 42 24 Q36 18 30 19 Q24 18 18 24 Z" fill="#6b4a2e"/>
    <circle cx="25" cy="28" r="1.5" fill="#222"/><circle cx="35" cy="28" r="1.5" fill="#222"/><path d="M25 36 Q30 33 35 36" stroke="#7a3d2a" stroke-width="1.5" fill="none"/></svg>`;

  // ---------- geluid: een barbel ----------
  function bell() {
    try {
      const a = window.kkActx ? kkActx() : null; if (!a) return;
      [0, .28, .56].forEach(off => {
        const t = a.currentTime + off, o = a.createOscillator(), g = a.createGain();
        o.type = 'triangle'; o.frequency.setValueAtTime(1320, t);
        g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.35, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + .5);
        o.connect(g).connect(a.destination); o.start(t); o.stop(t + .55);
      });
    } catch (e) {}
  }

  // ---------- overlay ----------
  function box(cls, build) {
    const old = $('kdBox'); if (old) old.remove();
    const b = document.createElement('div'); b.id = 'kdBox'; b.className = cls;
    b.setAttribute('role', 'dialog'); b.setAttribute('aria-modal', 'true');
    const inner = document.createElement('div'); inner.className = 'kdIn'; b.append(inner);
    build(inner, () => b.remove());
    document.body.append(b);
    const f = b.querySelector('button'); if (f) setTimeout(() => f.focus(), 50);
    return b;
  }
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const html = s => { const d = document.createElement('div'); d.innerHTML = s; return d.firstElementChild; };

  // seintje bij de vrienden die er al zijn
  function alarm(name) {
    bell(); if (navigator.vibrate) navigator.vibrate([150, 80, 150, 80, 150]);
    box('alarm', (inner, close) => {
      const ok = el('button', 'kdOk', 'Oké!'); ok.addEventListener('click', close);
      inner.append(html(TAP), el('h2', null, name + ' is er bijna, zet een koude voor hem klaar!'), el('p', null, "Nog zo'n 2 minuten lopen."), ok);
    });
  }

  // schandebord: wie er al was en niks klaarzette
  function shame(name, guilty, place) {
    if (navigator.vibrate) navigator.vibrate([300, 100, 300]);
    let photos = [];
    try { photos = who.peek()[place].er; } catch (e) {}
    box('schand', (inner, close) => {
      const board = el('div', 'kdBoard');
      const mugs = el('div', 'kdMugs');
      guilty.forEach(g => {
        const m = el('div', 'kdMug'), ph = photos.find(p => low(String(p.name).replace(/ \(jij\)$/, '')) === low(g));
        if (ph && ph.foto) { const im = document.createElement('img'); im.src = ph.foto; im.alt = ''; m.append(im); } else m.append(html(FACE));
        m.append(el('b', null, g)); mugs.append(m);
      });
      board.append(el('h2', null, 'Droog binnengekomen!'), el('p', null, name + ' stond met lege handen aan de bar. Schuldig:'), mugs, el('div', 'kdStamp', 'SCHANDE'));
      const ok = el('button', 'kdAlt', 'Sorry ' + name + '…'); ok.addEventListener('click', close);
      inner.append(board, ok);
    });
  }

  function cheers() {
    box('proost', (inner, c2) => {
      const ok = el('button', 'kdOk', 'Proost!'); ok.addEventListener('click', c2);
      inner.append(html(CLINK), el('h2', null, 'Goed geregeld!'), el('p', null, 'Nette agenten daar. Proost!'), ok);
      setTimeout(c2, 6000);
    });
  }

  // ---------- data ----------
  let all = {};
  function clean(raw) {
    const out = {};
    if (raw && typeof raw === 'object') for (const id in raw) {
      const k = raw[id];
      if (!k || typeof k.name !== 'string' || !(k.place === 0 || k.place === 1) || !(+k.t)) continue;
      out[id] = { name: k.name.slice(0, 20), place: k.place, t: +k.t, w: typeof k.w === 'string' ? k.w.slice(0, 200) : '', a: k.a === 'ja' || k.a === 'nee' ? k.a : null };
    }
    return out;
  }
  const guiltyOf = k => k.w.split(',').map(s => s.trim()).filter(Boolean);
  const seen = key => { const s = (ls('kk_koud_seen') || '').split('|'); if (s.includes(key)) return true; ls('kk_koud_seen', s.concat(key).slice(-40).join('|')); return false; };

  function check() {
    const t = now(), me = low(who.name());
    for (const id in all) {
      const k = all[id];
      if (id === who.id || (me && low(k.name) === me)) continue;
      const here = who.state() === 'er' && who.place() === k.place;
      // 1. vers seintje en jij bent daar al
      if (!k.a && here && t - k.t < FRESH && !seen('a' + id + k.t)) alarm(k.name);
      // 2. droog binnengekomen en jij stond op het lijstje
      if (k.a === 'nee' && k.t > nightStart() && me && guiltyOf(k).some(g => low(g) === me) && !seen('s' + id + k.t)) shame(k.name, guiltyOf(k), k.place);
    }
    paintDry();
  }

  // bordje onder de kroegknop voor de rest van de avond
  function paintDry() {
    document.querySelectorAll('#choices .choice').forEach((b, i) => {
      let p = $('kdDry' + i);
      const list = DEMO === 'droog' && i === 1 ? [{ name: 'Jan', w: 'Piet, Kees' }]
        : Object.values(all).filter(k => k.place === i && k.a === 'nee' && k.t > nightStart());
      if (!list.length) { if (p) p.remove(); return; }
      if (!p) { p = el('span', 'kdDry'); p.id = 'kdDry' + i; const post = $('posters' + i); (post || b).after(p); }
      p.textContent = list.map(k => '🚱 Droog binnengekomen: ' + k.name + (k.w ? ' (schuld: ' + k.w + ')' : '')).join(' · ');
    });
  }

  let busy = false;
  async function poll() {
    if (busy || document.hidden || DEMO) return;
    busy = true;
    try { all = clean(await fetch(URL_ + '.json').then(r => r.json())); check(); } catch (e) {}
    busy = false;
  }

  // ---------- onderweg: op 150 m het seintje sturen ----------
  const mineKey = () => { try { const s = JSON.parse(ls('kk_mine') || 'null'); return s ? s.place + '_' + Math.round(s.since || s.t) : null; } catch (e) { return null; } };
  function watchNav() {
    if (DEMO || who.test) return;
    const n = window.kkNav && kkNav();
    if (!n || n.d == null || n.d > NEAR || who.state() !== 'onderweg' || !who.name()) return;
    const key = mineKey();
    if (!key || ls('kk_koud_sent') === key) return;
    let there = [];
    try { there = who.peek()[n.i].er.map(p => String(p.name)).filter(x => !/ \(jij\)$/.test(x)); } catch (e) {}
    ls('kk_koud_sent', key);
    if (!there.length) return;              // niemand om te seinen
    const msg = { name: who.name(), place: n.i, t: now(), w: there.join(', ').slice(0, 200) };
    ls('kk_koud_mine', JSON.stringify(msg));
    fetch(URL_ + '/' + who.id + '.json', { method: 'PUT', body: JSON.stringify(msg) }).catch(() => {});
    const toast = el('div', 'kdToast', '🍺 Je bent er bijna. ' + names(there) + ' krijg' + (there.length > 1 ? 'en' : 't') + ' een seintje om een koude voor je klaar te zetten.');
    document.body.append(toast); setTimeout(() => toast.remove(), 7000);
  }
  const names = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' en ' + l[l.length - 1] : l[0];

  // ---------- aangekomen: na de selfie de vraag ----------
  function ask(demo) {
    let m = null;
    try { m = demo ? { name: 'Jan', place: 1, t: now(), w: 'Piet, Kees' } : JSON.parse(ls('kk_koud_mine') || 'null'); } catch (e) {}
    if (!m || m.a || now() - m.t > 45 * 60 || (!demo && who.place() !== m.place)) return;
    const there = m.w.split(',').map(s => s.trim()).filter(Boolean);
    const answer = a => {
      m.a = a; ls('kk_koud_mine', JSON.stringify(m));
      if (!demo) fetch(URL_ + '/' + who.id + '.json', { method: 'PATCH', body: JSON.stringify({ a }) }).catch(() => {});
    };
    box('vraag', (inner, close) => {
      const ja = el('button', 'kdOk', 'Ja, proost!'), nee = el('button', 'kdAlt', 'Nee, droog binnengekomen');
      ja.addEventListener('click', () => { answer('ja'); close(); cheers(); });
      nee.addEventListener('click', () => { answer('nee'); close(); shame(m.name, there, m.place); if (!demo) { all[who.id] = { ...m }; paintDry(); } });
      inner.append(el('div', 'kdBell', '🛎️'), el('h2', null, 'Stond er een koude voor je klaar?'), el('p', null, names(there) + ' kreeg' + (there.length > 1 ? 'en' : '') + ' een seintje toen je bijna bij ' + SHORT[m.place] + ' was.'), ja, nee);
    });
  }
  // wacht tot de selfie gemaakt is (of niet nodig was), dan de vraag
  let waitT = null;
  function arrived() {
    clearInterval(waitT); let n = 0;
    waitT = setInterval(() => {
      const s = $('snap'), party = $('party');
      if (!party || party.hidden) { clearInterval(waitT); return; }
      if (++n > 3 && (!s || s.hidden || s.classList.contains('done'))) { clearInterval(waitT); setTimeout(() => { if (!party.hidden) ask(); }, s && s.classList.contains('done') ? 1500 : 0); }
    }, 1000);
  }

  window.koud = { arrived, ask, check };

  if (DEMO === 'koud') setTimeout(() => alarm('Jan'), 800);
  else if (DEMO === 'koud-vraag') setTimeout(() => ask(true), 800);
  else if (DEMO === 'droog') setTimeout(() => { paintDry(); shame('Jan', ['Piet', 'Kees'], 1); }, 800);

  poll();
  setInterval(poll, 12000);
  setInterval(watchNav, 2000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) poll(); });
})();
