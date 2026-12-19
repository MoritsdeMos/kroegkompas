// Razzia: zijn er 4 of meer mensen tegelijk op locatie bij dezelfde kroeg, dan krijgt iedereen
// met de app een alarmscherm met sirene. Vanaf 8 man heet het overal een TETTERGENOCIDE.
// Wie erbij is krijgt een bonuspunt, bij tettergenocide 2 (samen met het bezoek 3; rank.bonus), en kan één groepsselfie als arrestatiefoto
// in het dossier zetten. Wie er nog niet is, kan zich meteen melden (kompas openen).
// Opslag: /razzia/<jaar>/<kroeg>_<datum> = { name, t }  (wie de razzia-foto maakte, schrijf-één-keer)
// Testen: #razzia (jij bent erbij), #razzia-weg (jij bent er niet), #tettergenocide
(() => {
  if (!window.who || !who.db) return;
  const DB = who.db.replace(/\/$/, '');
  const BARS = ['R.S.V. Laurentius', 'De Pui'], SHORT = ['Laurentius', 'De Pui'];
  const RAZZIA = 4, TETTER = 8;
  const $ = id => document.getElementById(id);
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  const H = location.hash, DEMO = /^#(razzia|razzia-weg|tettergenocide)$/.test(H) ? H.slice(1) : null;

  function nightDate() {
    const d = new Date(Date.now() - 6 * 3600 * 1000), p = n => String(n).padStart(2, '0');
    return { year: d.getFullYear(), day: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}` };
  }
  const lvlOf = n => n >= TETTER ? 2 : n >= RAZZIA ? 1 : 0;
  const WORD = ['', 'RAZZIA', 'TETTERGENOCIDE'];

  // ---------- wie is waar (uit "Wie is er al?") ----------
  let state = [{ n: 0, lvl: 0 }, { n: 0, lvl: 0 }];
  function read() {
    if (DEMO) { const n = DEMO === 'tettergenocide' ? 9 : 5; return [{ n: 0, lvl: 0 }, { n, lvl: lvlOf(n) }]; }
    try { return who.peek().map(c => ({ n: c.er.length, lvl: lvlOf(c.er.length) })); } catch (e) { return state; }
  }
  const imThere = i => DEMO ? DEMO !== 'razzia-weg' : who.state() === 'er' && who.place() === i;

  // ---------- stijl ----------
  const css = document.createElement('style');
  css.textContent = `
  .rzTag{display:inline-block;margin-left:8px;vertical-align:4px;font:15px/1 Bangers,sans-serif;letter-spacing:1px;color:#fff;padding:4px 8px 3px;border-radius:6px;
    background:#d0222c;animation:rzTag .5s steps(2) infinite;box-shadow:0 2px 6px #0007}
  @keyframes rzTag{50%{background:#1d4fb8}}
  #rzAlarm{position:fixed;inset:0;z-index:40;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:24px;text-align:center;overflow:hidden;
    background:#0b1020;color:#fff}
  #rzAlarm .flash{position:absolute;inset:0;background:linear-gradient(90deg,#d0222c 50%,#1d4fb8 50%);opacity:.75;animation:rzFlash .5s steps(2) infinite}
  #rzAlarm .flash::after{content:'';position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,#0b1020dd 0 38%,#0b102055 70%,transparent)}
  @keyframes rzFlash{50%{background:linear-gradient(90deg,#1d4fb8 50%,#d0222c 50%)}}
  #rzAlarm .bar{position:absolute;top:calc(env(safe-area-inset-top) + 10px);left:50%;transform:translateX(-50%);display:flex;gap:6px}
  #rzAlarm .bar i{width:46px;height:18px;border-radius:9px;background:#d0222c;box-shadow:0 0 22px 6px #d0222c;animation:rzBlink .35s infinite alternate}
  #rzAlarm .bar i:nth-child(even){background:#3a7bff;box-shadow:0 0 22px 6px #3a7bff;animation-delay:.175s}
  @keyframes rzBlink{to{opacity:.2;box-shadow:none}}
  #rzAlarm .in{position:relative;display:grid;gap:14px;justify-items:center;width:min(360px,100%)}
  #rzAlarm h2{margin:0;font:clamp(64px,22vw,120px)/.9 Bangers,sans-serif;letter-spacing:2px;color:#fff;text-shadow:0 4px 0 #000,0 0 30px #fff8;animation:rzPop .6s cubic-bezier(.2,1.7,.4,1) both}
  #rzAlarm.tg h2{font-size:clamp(40px,13.5vw,72px);color:#ffd35c;animation:rzPop .6s cubic-bezier(.2,1.7,.4,1) both,rzPulse .6s .6s ease-in-out infinite alternate}
  #rzAlarm .where{font:clamp(30px,9vw,44px)/1 Bangers,sans-serif;letter-spacing:1px;text-shadow:0 3px 0 #000}
  #rzAlarm .cnt{font:700 16px Archivo,sans-serif;background:#000a;border-radius:999px;padding:8px 16px}
  #rzAlarm .note{font:600 15px/1.35 Archivo,sans-serif;background:#0b1020e0;border:2px solid #ffd35c;border-radius:14px;padding:10px 14px}
  #rzAlarm button{border:0;border-radius:999px;font:700 17px Archivo,sans-serif;padding:14px 24px;min-height:52px;cursor:pointer;width:100%}
  #rzAlarm button:focus-visible{outline:3px solid #fff;outline-offset:3px}
  #rzAlarm .go{background:#ffd35c;color:#14110f}
  #rzAlarm .shut{background:#ffffff26;color:#fff;font-size:15px;min-height:44px}
  @keyframes rzPop{from{transform:scale(.1) rotate(-12deg);opacity:0}}
  @keyframes rzPulse{to{transform:scale(1.07) rotate(-2deg)}}
  #rzAlarm.tg{animation:rzShake .4s linear 0s 6}
  @keyframes rzShake{25%{transform:translate(6px,-4px)}50%{transform:translate(-5px,5px)}75%{transform:translate(4px,3px)}}
  #rzAlarm .beer{position:absolute;top:-60px;font-size:38px;animation:rzFall linear forwards;pointer-events:none}
  @keyframes rzFall{to{transform:translateY(calc(100vh + 120px)) rotate(540deg)}}
  @media (prefers-reduced-motion:reduce){#rzAlarm .flash,#rzAlarm .bar i,#rzAlarm h2,#rzAlarm.tg,.rzTag{animation:none!important}#rzAlarm .beer{display:none}}`;
  document.head.appendChild(css);

  // ---------- bordje op de kroegknop ----------
  function tags() {
    document.querySelectorAll('#choices .choice').forEach((b, i) => {
      let t = b.querySelector('.rzTag');
      const l = state[i] && state[i].lvl;
      if (!l) { if (t) t.remove(); return; }
      if (!t) { t = document.createElement('span'); t.className = 'rzTag'; const w = b.querySelector('.who'); b.insertBefore(t, w || null); }
      t.textContent = l === 2 ? '☠️ TETTERGENOCIDE' : '🚨 RAZZIA';
    });
  }

  // ---------- alarmscherm ----------
  let open = null;
  function sirenNow(lvl) {
    try { if (window.kkSiren) { kkSiren(); if (lvl === 2) setTimeout(kkSiren, 3600); } } catch (e) {}
    if (navigator.vibrate) navigator.vibrate(lvl === 2 ? [300, 100, 300, 100, 300, 100, 600] : [200, 100, 200, 100, 400]);
  }
  function alarm(i, lvl, n) {
    if (open) open.remove();
    const there = imThere(i);
    const o = document.createElement('div'); o.id = 'rzAlarm'; if (lvl === 2) o.className = 'tg';
    o.setAttribute('role', 'alertdialog'); o.setAttribute('aria-label', `${WORD[lvl]} bij ${SHORT[i]}`);
    o.innerHTML = `<div class="flash"></div><div class="bar"><i></i><i></i><i></i><i></i></div>
      <div class="in"><h2></h2><div class="where"></div><div class="cnt"></div><div class="extra" style="display:contents"></div></div>`;
    o.querySelector('h2').textContent = WORD[lvl] + '!';
    o.querySelector('.where').textContent = 'bij ' + SHORT[i] + '!';
    o.querySelector('.cnt').textContent = `🚔 ${n} man op locatie`;
    const ex = o.querySelector('.extra');
    const btn = (cls, txt, fn) => { const b = document.createElement('button'); b.className = cls; b.textContent = txt; b.addEventListener('click', fn); ex.append(b); return b; };
    if (there) {
      const note = document.createElement('div'); note.className = 'note';
      note.textContent = lvl === 2 ? `Je bent erbij! 3 punten voor vanavond op de ranglijst.` : `Je bent erbij! 2 punten voor vanavond op de ranglijst.`;
      ex.append(note);
      const ph = document.createElement('div'); ph.style.display = 'contents'; ex.append(ph);
      photoPart(ph, i, lvl, n);
    } else {
      btn('go', '🧭 Meld je!', () => { close(); const c = document.querySelector(`#choices .choice[data-i="${i}"]`); if (c && !$('home').hidden) c.click(); else if (c) { home(); c.click(); } });
    }
    btn('shut', 'Sluiten', close);
    if (lvl === 2 && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      for (let k = 0; k < 26; k++) { const s = document.createElement('span'); s.className = 'beer'; s.textContent = k % 5 ? '🍺' : '🚨';
        s.style.left = Math.random() * 100 + '%'; s.style.animationDuration = 2.2 + Math.random() * 2.5 + 's'; s.style.animationDelay = Math.random() * 3 + 's'; o.append(s); }
    // geluid mag soms pas na een tik: dan bij de eerste tik op het scherm
    let played = false;
    const ac = window.kkActx && (() => { try { return kkActx(); } catch (e) { return null; } })();
    if (ac && ac.state === 'running') { sirenNow(lvl); played = true; }
    o.addEventListener('pointerdown', () => { if (!played) { played = true; sirenNow(lvl); } }, { once: true });
    document.body.append(o); open = o;
    const f = o.querySelector('button'); if (f) f.focus({ preventScroll: true });
  }
  function home() { const b = $('back'); if (b && !$('nav').hidden) b.click(); const a = $('again'); if (a && !$('party').hidden) a.click(); }
  function close() { if (open) open.remove(); open = null; }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && open) close(); });

  // ---------- razzia-foto: één groepsselfie per razzia, als arrestatiefoto in het dossier ----------
  async function photoPart(ex, i, lvl, n) {
    const { year, day } = nightDate(), url = `${DB}/razzia/${year}/${i}_${day}.json`;
    const p = document.createElement('div'); p.className = 'note'; p.style.borderColor = '#fff';
    let done = null;
    if (!DEMO) try { done = await fetch(url).then(r => r.json()); } catch (e) {}
    if (done && done.name) { p.textContent = `📸 De razzia-foto is al gemaakt door ${done.name}. Hij staat in het dossier.`; ex.append(p); return; }
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.setAttribute('capture', 'user'); inp.hidden = true;
    const b = document.createElement('button'); b.className = 'go'; b.textContent = '📸 Razzia-foto maken';
    const tip = document.createElement('div'); tip.style.cssText = 'font:600 13px Archivo,sans-serif;opacity:.9';
    tip.textContent = 'Eén groepsfoto met de hele ploeg. Die komt als arrestatiefoto in het dossier.';
    b.addEventListener('click', () => inp.click());
    inp.addEventListener('change', async () => {
      const f = inp.files && inp.files[0]; inp.value = ''; if (!f) return;
      b.disabled = true; b.textContent = 'Even verwerken…';
      try {
        const [d, th] = await shrink(f);
        if (!DEMO && window.dossier) {
          await dossier.add(d, th, { r: lvl, n: Math.min(99, n) });
          fetch(url, { method: 'PUT', body: JSON.stringify({ name: who.name(), t: Math.round(Date.now() / 1000) }) }).catch(() => {});
        }
        b.remove(); tip.remove(); inp.remove();
        const img = document.createElement('img'); img.src = d; img.alt = 'Razzia-foto';
        img.style.cssText = 'width:120px;height:120px;object-fit:cover;border:4px solid #fff;box-shadow:0 0 0 4px #d0222c;transform:rotate(-4deg)';
        p.textContent = '✅ Vastgelegd in het dossier!'; ex.append(img, p);
      } catch (e) { b.disabled = false; b.textContent = '📸 Nog eens proberen'; }
    });
    ex.append(b, tip, inp);
  }
  async function shrink(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image(); img.src = url; await img.decode();
      const S = 200, c = document.createElement('canvas'); c.width = c.height = S;
      const w = img.naturalWidth, h = img.naturalHeight, m = Math.min(w, h);
      c.getContext('2d').drawImage(img, (w - m) / 2, (h - m) / 2, m, m, 0, 0, S, S);
      let d = c.toDataURL('image/jpeg', .72); if (d.length > 55000) d = c.toDataURL('image/jpeg', .45);
      const t = document.createElement('canvas'); t.width = t.height = 96; t.getContext('2d').drawImage(c, 0, 0, 96, 96);
      return [d, t.toDataURL('image/jpeg', .6)];
    } finally { URL.revokeObjectURL(url); }
  }

  // ---------- volgen ----------
  // niet midden in het aankomstfeest met de selfie: even wachten tot die klaar is
  const busy = () => { const p = $('party'), s = $('snap'); return (p && !p.hidden && s && !s.hidden && !s.classList.contains('done')) || !!document.getElementById('whoModal'); };
  function check() {
    state = read(); tags();
    if (document.hidden || busy()) return;
    let seen = {}; try { seen = JSON.parse(ls('kk_rz_seen') || '{}') || {}; } catch (e) {}
    const { day } = nightDate();
    state.forEach((s, i) => {
      if (!s.lvl) return;
      if (imThere(i) && window.rank && rank.bonus) rank.bonus(i, s.lvl);
      const k = i + '_' + day;
      if (!DEMO && (seen[k] || 0) >= s.lvl) return;
      if (DEMO && open) return;
      seen[k] = s.lvl; if (!DEMO) ls('kk_rz_seen', JSON.stringify(seen));
      alarm(i, s.lvl, s.n);
    });
  }
  window.kkRazzia = { level: i => (state[i] || {}).lvl || 0, count: i => (state[i] || {}).n || 0, word: l => WORD[l] };
  setTimeout(check, DEMO ? 600 : 2500);
  setInterval(check, 5000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(check, 1500); });
})();
