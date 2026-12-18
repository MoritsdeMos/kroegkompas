// Politieradio op het kompasscherm: af en toe zacht radiogekraak met een korte melding,
// gemaakt van echte gegevens (afstand, wie er al is, wie ook onderweg is).
// Uit te zetten bij "🔊 Geluid" (kk_radio = '0'). Testen: #radio
(() => {
  const ls = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const on = () => ls('kk_radio') !== '0';
  const $ = id => document.getElementById(id);
  const SHORT = ['Laurentius', 'De Pui'];
  const TEST = location.hash === '#radio';

  const css = document.createElement('style');
  css.textContent = `
  #radio{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom) + 18px);transform:translate(-50%,140%);width:min(340px,calc(100% - 32px));z-index:4;
    display:flex;gap:12px;align-items:center;background:linear-gradient(#1b2136,#10142a);border:1px solid #3a4466;border-radius:16px;padding:10px 14px;
    box-shadow:0 12px 30px #000b;transition:transform .35s cubic-bezier(.2,1.3,.4,1),opacity .35s;opacity:0;pointer-events:none}
  #radio.on{transform:translate(-50%,0);opacity:1}
  #radio .set{flex:none;width:30px;height:46px;border-radius:7px;background:linear-gradient(90deg,#1a1a1a,#3a3a3a 50%,#1a1a1a);position:relative;border:1px solid #000}
  #radio .set::before{content:'';position:absolute;left:6px;top:-13px;width:5px;height:15px;border-radius:2px;background:#222;border:1px solid #000}
  #radio .set i{position:absolute;left:5px;right:5px;top:6px;height:12px;border-radius:2px;background:repeating-linear-gradient(0deg,#555 0 2px,#222 2px 4px)}
  #radio .set b{position:absolute;right:5px;bottom:6px;width:6px;height:6px;border-radius:50%;background:#3a1010}
  #radio.talk .set b{background:#ff3b30;box-shadow:0 0 8px #ff3b30;animation:rled .25s steps(2) infinite}
  @keyframes rled{50%{opacity:.35}}
  #radio .tx{font:600 14px/1.35 Archivo,sans-serif;color:var(--ink);min-height:2.7em}
  #radio .from{display:block;font:11px/1.2 Archivo,sans-serif;color:#8fa0c8;letter-spacing:.6px;text-transform:uppercase;margin-bottom:2px}
  @media (prefers-reduced-motion:reduce){#radio{transition:none}#radio.talk .set b{animation:none}}`;
  document.head.appendChild(css);
  const box = document.createElement('div');
  box.id = 'radio'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite');
  box.innerHTML = '<div class="set"><i></i><b></b></div><div><span class="from">Meldkamer · kanaal 3</span><span class="tx"></span></div>';
  document.body.appendChild(box);
  const tx = box.querySelector('.tx');

  // ---------- geluid: ruis door een smalle band, met knetters en een piepje ----------
  const ctx = () => { try { return window.kkActx ? kkActx() : null; } catch (e) { return null; } };
  function crackle(dur, vol = .09) {
    const ac = ctx(); if (!ac) return;
    const t0 = ac.currentTime + .02, n = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < .004 ? 3 : 1);
    const src = ac.createBufferSource(); src.buffer = buf;
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1700; bp.Q.value = .9;
    const g = ac.createGain();
    g.gain.setValueAtTime(0, t0);
    for (let t = 0; t < dur; t += .04) g.gain.linearRampToValueAtTime(vol * (.45 + Math.random() * .55), t0 + t);
    g.gain.linearRampToValueAtTime(0, t0 + dur);
    src.connect(bp).connect(g).connect(ac.destination); src.start(t0); src.stop(t0 + dur + .05);
  }
  function beep(at = 0, f = 1150) {
    const ac = ctx(); if (!ac) return;
    const t0 = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.frequency.value = f; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.05, t0 + .01); g.gain.setValueAtTime(.05, t0 + .08); g.gain.linearRampToValueAtTime(0, t0 + .1);
    o.connect(g).connect(ac.destination); o.start(t0); o.stop(t0 + .12);
  }
  let voice = null;
  function pickVoice() {
    if (!window.speechSynthesis) return;
    const v = speechSynthesis.getVoices();
    voice = v.find(x => /^nl[-_]NL/i.test(x.lang)) || v.find(x => /^nl/i.test(x.lang)) || null;
  }
  if (window.speechSynthesis) { pickVoice(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', pickVoice); }
  // iPhone: spraak mag pas na een tik, dus bij het kiezen van een kroeg één stil zinnetje
  document.addEventListener('click', e => {
    if (!e.target.closest('#choices .choice') || !window.speechSynthesis) return;
    try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (err) {}
  }, true);

  // ---------- meldingen uit echte gegevens ----------
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const list = names => names.length > 2 ? names.slice(0, 2).join(', ') + ' en nog ' + (names.length - 2) : names.join(' en ');
  let lastMsg = '';
  function message(nav) {
    const kroeg = SHORT[nav.i] || nav.name;
    const me = (window.who && who.name && who.name()) || '';
    let title = 'eenheid';
    try { if (me && window.rank && rank.info) title = rank.info(me).rank.toLowerCase(); } catch (e) {}
    const roep = me ? `${title} ${me}` : 'eenheid 3';
    const d = nav.d != null ? Math.max(10, Math.round(nav.d / 10) * 10) : null;
    let er = [], weg = [];
    try {
      const c = who.peek()[nav.i];
      er = c.er.map(p => p.name).filter(n => !/\(jij\)$/.test(n));
      weg = c.onderweg.filter(n => !/\(jij\)$/.test(n));
    } catch (e) {}
    const opts = [`Eenheid ${me || '3'} onderweg naar ${kroeg}, over.`];
    if (d != null) opts.push(`Meldkamer voor ${roep}: nog ${d} meter tot ${kroeg}, over.`);
    if (d != null && d <= 80) opts.push(`${kroeg} bijna in zicht, nog ${d} meter. Over.`);
    if (er.length) opts.push(`${list(er)} al ter plaatse bij ${kroeg}. Opschieten, over.`, `Collega's ter plaatse bij ${kroeg}: ${list(er)}. Over.`);
    else opts.push(`Nog geen eenheden ter plaatse bij ${kroeg}. Jij bent de eerste, over.`);
    if (weg.length) opts.push(`${list(weg)} ook onderweg naar ${kroeg}, over.`);
    // razzia bij deze kroeg? dan gaat het daar meestal over
    const rl = window.kkRazzia ? kkRazzia.level(nav.i) : 0;
    if (rl && Math.random() < .75) {
      const w = rl === 2 ? 'Tettergenocide' : 'Razzia', n = kkRazzia.count(nav.i);
      const rz = [`${w} bij ${kroeg}! ${n} eenheden ter plaatse. Alle beschikbare eenheden erheen, over.`, `Meldkamer voor ${roep}: ${w.toLowerCase()} gaande bij ${kroeg}, ${n} man. Melden, over.`];
      return (lastMsg = pick(rz.filter(x => x !== lastMsg)));
    }
    let m = pick(opts); if (m === lastMsg && opts.length > 1) m = pick(opts.filter(x => x !== lastMsg));
    return (lastMsg = m);
  }

  // ---------- afspelen ----------
  let timer = null, hideT = null, busy = false, typeT = null;
  function navInfo() { return window.kkNav ? kkNav() : null; }
  function call() {
    const nav = navInfo();
    if (!nav || !on() || busy || document.hidden) return schedule();
    busy = true;
    const m = message(nav);
    tx.textContent = '';
    box.classList.add('on', 'talk');
    crackle(.45); beep(.42);
    // tekst typt mee
    let i = 0; clearInterval(typeT); typeT = setInterval(() => { tx.textContent = m.slice(0, ++i); if (i >= m.length) clearInterval(typeT); }, 38);
    const end = () => {
      if (!busy) return; busy = false;
      crackle(.3, .07); beep(.05, 900);
      box.classList.remove('talk');
      clearTimeout(hideT); hideT = setTimeout(() => box.classList.remove('on'), 3500);
      schedule();
    };
    let fallback = setTimeout(end, 700 + m.length * 75);
    if (voice && window.speechSynthesis) {
      setTimeout(() => {
        try {
          const u = new SpeechSynthesisUtterance(m.replace(/, over\.$|\. Over\.$/, '. Over.'));
          u.voice = voice; u.lang = voice.lang; u.rate = 1.12; u.pitch = .85; u.volume = .75;
          u.onend = () => { clearTimeout(fallback); setTimeout(end, 150); };
          u.onerror = () => {};
          speechSynthesis.cancel(); speechSynthesis.speak(u);
          clearTimeout(fallback); fallback = setTimeout(end, 1500 + m.length * 110);
        } catch (e) {}
      }, 550);
    }
  }
  function schedule(first) {
    clearTimeout(timer);
    if (!navInfo()) return;
    const wait = TEST && first ? 2000 : first ? 15000 + Math.random() * 15000 : 60000 + Math.random() * 60000;
    timer = setTimeout(call, wait);
  }
  function stop() {
    clearTimeout(timer); timer = null; clearTimeout(hideT); clearInterval(typeT);
    box.classList.remove('on', 'talk'); busy = false;
    try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
  }
  // kompasscherm open/dicht volgen
  const nav = $('nav'), party = $('party');
  const check = () => { if (navInfo()) { if (!timer && !busy) schedule(true); } else stop(); };
  new MutationObserver(check).observe(nav, { attributes: true, attributeFilter: ['hidden'] });
  if (party) new MutationObserver(check).observe(party, { attributes: true, attributeFilter: ['hidden'] });
  window.kkRadio = { call, stop };
  setTimeout(check, 500);
})();
