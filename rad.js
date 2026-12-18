// Rondjesrad: wie geeft er een rondje? Een rad met de namen van wie nu bij dezelfde kroeg op locatie is.
// Draait alleen op je eigen telefoon (geen opslag, geen Firebase-regels nodig): laat het scherm aan je vrienden zien.
// Namen aan/uit tikken (iemand is al weg) en losse namen toevoegen (vrienden zonder app).
// Test: #rad (opent het rad met voorbeeldnamen).
(function () {
  const $ = id => document.getElementById(id);
  const NS = 'http://www.w3.org/2000/svg';
  const DEMO = /^#rad\b/.test(location.hash);
  const COLORS = [['#f5b700', '#14110f'], ['#1d4fb8', '#fff'], ['#e4572e', '#fff'], ['#f6efe4', '#14110f'], ['#2a7a4a', '#fff'], ['#6b3fa0', '#fff']];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const css = document.createElement('style');
  css.textContent = `
  .radBtn{display:block;margin:-2px auto 0;border:2px solid var(--gold);background:#0b1020cc;color:var(--gold);border-radius:999px;padding:8px 16px;font:18px/1 Bangers,sans-serif;letter-spacing:.6px;min-height:40px;cursor:pointer}
  .radBtn:focus-visible{outline:3px solid var(--ink);outline-offset:2px}
  #rad{z-index:30;background:radial-gradient(circle at 50% 40%,#1e2540,#0b1020 70%);align-items:center;gap:12px;overflow-y:auto;text-align:center}
  #rad h2{font:clamp(30px,8.6vw,46px)/1 Bangers,sans-serif;letter-spacing:.5px;color:var(--gold);margin-top:44px}
  #rad .sub{font:600 13px Archivo,sans-serif;color:var(--dim);margin-top:-6px}
  .radWrap{position:relative;width:min(84vw,46vh,380px);aspect-ratio:1;flex:none}
  .radWrap svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
  .radPin{filter:drop-shadow(0 3px 3px #000a)}
  .radSpin{border:0;border-radius:999px;background:var(--gold);color:#14110f;font:26px/1 Bangers,sans-serif;letter-spacing:.8px;padding:14px 34px;min-height:54px;cursor:pointer;box-shadow:0 6px 0 #9a7300}
  .radSpin:active{transform:translateY(3px);box-shadow:0 3px 0 #9a7300}
  .radSpin:disabled{opacity:.5}
  .radSpin:focus-visible{outline:3px solid var(--ink);outline-offset:3px}
  .radNames{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-width:420px}
  .radNames button{border:2px solid #ffffff2a;background:#ffffff12;color:var(--ink);border-radius:999px;padding:6px 11px;font:600 13px Archivo,sans-serif;min-height:34px;cursor:pointer}
  .radNames button[aria-pressed=false]{opacity:.45;text-decoration:line-through}
  .radNames .add{border-style:dashed;color:var(--gold)}
  .radClose{position:absolute;top:calc(env(safe-area-inset-top) + 12px);left:14px;border:0;background:var(--card);color:var(--ink);border-radius:999px;width:44px;height:44px;font-size:20px;cursor:pointer}
  .radRes{position:fixed;inset:0;z-index:31;display:flex;align-items:center;justify-content:center;background:#000a;padding:20px}
  .radCard{position:relative;background:#f3e6c4;color:#2a1a0c;border-radius:6px;padding:22px 22px 18px;width:min(330px,100%);box-shadow:0 20px 60px #000c;transform:rotate(-2deg);animation:radIn .5s cubic-bezier(.2,1.6,.4,1)}
  .radCard .radKop{font:700 11px Archivo,sans-serif;letter-spacing:2px;text-transform:uppercase;opacity:.7}
  .radCard .wie{font:clamp(44px,14vw,64px)/1 Bangers,sans-serif;letter-spacing:1px;margin:8px 0 2px;color:#8f1d14;word-break:break-word}
  .radCard .wat{font:22px/1.1 Bangers,sans-serif;letter-spacing:.6px}
  .radCard img,.radCard .noimg{width:120px;height:120px;border-radius:4px;object-fit:cover;border:4px solid #2a1a0c;filter:sepia(.35) contrast(1.05);margin:10px auto 4px;display:block;background:#d8c8a0;font:60px/112px Bangers,sans-serif}
  .radCard .stamp{position:absolute;right:-8px;top:34px;transform:rotate(14deg);border:4px solid #b3261e;color:#b3261e;font:24px/1 Bangers,sans-serif;letter-spacing:1px;padding:4px 10px;border-radius:6px;opacity:0;animation:radStamp .35s .6s ease-in forwards;background:#f3e6c4cc}
  .radCard .row{display:flex;gap:8px;margin-top:14px}
  .radCard .row button{flex:1;border:0;border-radius:999px;padding:11px;font:600 14px Archivo,sans-serif;min-height:44px;cursor:pointer}
  .radCard .radAgain{background:#2a1a0c;color:#f3e6c4}.radCard .radOk{background:var(--gold);color:#14110f}
  @keyframes radIn{from{transform:scale(.3) rotate(-20deg);opacity:0}}
  @keyframes radStamp{from{transform:rotate(14deg) scale(2.4);opacity:0}to{opacity:1}}
  `;
  document.head.appendChild(css);

  const sec = document.createElement('section');
  sec.id = 'rad'; sec.className = 'view'; sec.hidden = true;
  sec.innerHTML = `<button class="radClose" id="radClose" aria-label="Terug">&#8592;</button>
    <h2>Wie geeft er een rondje?</h2>
    <p class="sub" id="radSub"></p>
    <div class="radWrap"><svg viewBox="-110 -110 220 220" aria-hidden="true"><g id="radWheel"></g></svg>
      <svg viewBox="-110 -110 220 220" aria-hidden="true" class="radPin">
        <circle r="16" fill="#14110f" stroke="#f5b700" stroke-width="3"/>
        <g transform="translate(0 -6) scale(.6)"><path d="M-9 -14 L9 -14 L7 12 L-7 12 Z" fill="#f7b733" stroke="#fff" stroke-width="1.5"/><path d="M-10 -14 Q-5 -20 0 -16 Q5 -21 10 -14 Z" fill="#fffdf6"/></g>
        <path d="M0 -92 L-11 -114 L11 -114 Z" fill="#e4572e" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/>
      </svg></div>
    <button class="radSpin" id="radSpin">Draaien!</button>
    <div class="radNames" id="radNames"></div>`;
  document.body.appendChild(sec);
  const wheel = $('radWheel');

  let names = [], on = {}, fotos = {}, rot = 0, spinning = false, place = null;

  const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clean = n => n.replace(/ \(jij\)$/, '');
  const active = () => names.filter(n => on[n]);

  function drawWheel() {
    const list = active(), n = list.length;
    wheel.innerHTML = '';
    if (!n) { wheel.innerHTML = '<circle r="100" fill="#ffffff10" stroke="#ffffff30"/>'; return; }
    const step = 360 / n;
    let s = `<circle r="104" fill="#14110f"/><circle r="104" fill="none" stroke="#f5b700" stroke-width="3"/>`;
    list.forEach((nm, i) => {
      const [bg, fg] = COLORS[n === 2 ? i * 2 : i % COLORS.length] || COLORS[0];
      const a0 = (i * step - 90) * Math.PI / 180, a1 = ((i + 1) * step - 90) * Math.PI / 180;
      const p = n === 1 ? `<circle r="100" fill="${bg}"/>` :
        `<path d="M0 0 L${(100 * Math.cos(a0)).toFixed(2)} ${(100 * Math.sin(a0)).toFixed(2)} A100 100 0 ${step > 180 ? 1 : 0} 1 ${(100 * Math.cos(a1)).toFixed(2)} ${(100 * Math.sin(a1)).toFixed(2)} Z" fill="${bg}" stroke="#14110f" stroke-width="1.5"/>`;
      const mid = i * step + step / 2, fs = Math.max(8, Math.min(15, 120 / Math.max(4, nm.length) * (n > 8 ? .8 : 1)));
      const label = nm.length > 14 ? nm.slice(0, 13) + '…' : nm;
      s += p + `<g transform="rotate(${mid - 90})"><text x="${n === 1 ? -40 : 90}" y="${fs / 3}" text-anchor="${n === 1 ? 'middle' : 'end'}" font-family="Bangers,sans-serif" font-size="${fs}" letter-spacing=".5" fill="${fg}">${esc(label)}</text></g>`;
    });
    // lampjes langs de rand
    for (let i = 0; i < 24; i++) { const a = i * 15 * Math.PI / 180; s += `<circle class="lmp" cx="${(102 * Math.cos(a)).toFixed(1)}" cy="${(102 * Math.sin(a)).toFixed(1)}" r="2.3" fill="${i % 2 ? '#fff6c2' : '#f5b700'}"/>`; }
    wheel.innerHTML = s;
    wheel.setAttribute('transform', `rotate(${rot.toFixed(2)})`);
  }

  function drawNames() {
    const box = $('radNames'); box.innerHTML = '';
    names.forEach(n => {
      const b = document.createElement('button'); b.textContent = n; b.setAttribute('aria-pressed', on[n] ? 'true' : 'false');
      b.title = on[n] ? 'Tik om over te slaan' : 'Tik om mee te doen';
      b.addEventListener('click', () => { if (spinning) return; on[n] = !on[n]; drawNames(); drawWheel(); });
      box.append(b);
    });
    const add = document.createElement('button'); add.className = 'add'; add.textContent = '+ naam';
    add.addEventListener('click', () => {
      if (spinning) return;
      const n = (prompt('Naam van iemand zonder app:') || '').trim().slice(0, 20);
      if (n && !names.includes(n)) { names.push(n); on[n] = true; drawNames(); drawWheel(); }
    });
    box.append(add);
    const k = active().length;
    $('radSpin').disabled = k < 2;
    $('radSub').textContent = k < 2 ? 'Minstens twee namen nodig.' : `${k} verdachten${place != null ? ' bij ' + ['Laurentius', 'De Pui'][place] : ''}. Het rad beslist.`;
  }

  // tik-geluidje en trilling bij elk vakje dat langs de pijl gaat
  let ac = null;
  function tick() {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
      o.type = 'square'; o.frequency.value = 1800; g.gain.setValueAtTime(.06, t); g.gain.exponentialRampToValueAtTime(.0001, t + .03);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .04);
    } catch (e) {}
    if (navigator.vibrate) navigator.vibrate(4);
  }

  function rnd() { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] / 4294967296; }

  function spin() {
    const list = active(), n = list.length;
    if (n < 2 || spinning) return;
    spinning = true; $('radSpin').disabled = true;
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) {}
    const win = Math.floor(rnd() * n), step = 360 / n;
    // pijl staat bovenaan: het midden van het winnende vak moet naar boven
    const inSlice = (rnd() - .5) * step * .7;
    const target = -(win * step + step / 2 + inSlice);
    const start = rot, delta = (((target - start) % 360) + 360) % 360;
    const end = start + 360 * (reduce ? 1 : 6) + delta, dur = reduce ? 600 : 5200, t0 = performance.now();
    let lastSlice = Math.floor(((-start % 360) + 360) % 360 / step);
    const ease = x => 1 - Math.pow(1 - x, 4);
    const lamps = wheel.querySelectorAll('.lmp');
    function frame(now) {
      const x = Math.min(1, (now - t0) / dur);
      rot = start + (end - start) * ease(x);
      wheel.setAttribute('transform', `rotate(${rot.toFixed(2)})`);
      const sl = Math.floor(((-rot % 360) + 360) % 360 / step);
      if (sl !== lastSlice) { lastSlice = sl; tick(); }
      lamps.forEach((l, i) => l.setAttribute('fill', (i + Math.floor(now / 90)) % 2 ? '#fff6c2' : '#f5b700'));
      if (x < 1) requestAnimationFrame(frame); else done(list[win]);
    }
    requestAnimationFrame(frame);
  }

  function done(nm) {
    spinning = false; drawNames();
    if (navigator.vibrate) navigator.vibrate([60, 40, 120]);
    try {
      const t = ac.currentTime;
      [523, 659, 784, 1047].forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f;
        g.gain.setValueAtTime(.0001, t + i * .11); g.gain.exponentialRampToValueAtTime(.15, t + i * .11 + .02); g.gain.exponentialRampToValueAtTime(.0001, t + i * .11 + .35);
        o.connect(g).connect(ac.destination); o.start(t + i * .11); o.stop(t + i * .11 + .4); });
    } catch (e) {}
    const res = document.createElement('div'); res.className = 'radRes';
    const f = fotos[nm];
    res.innerHTML = `<div class="radCard" role="dialog" aria-label="Uitslag">
      <div class="radKop">Proces-verbaal · ${new Date().toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' })}</div>
      ${f ? `<img alt="" src="${f}">` : `<div class="noimg">${esc(nm[0].toUpperCase())}</div>`}
      <div class="wie">${esc(nm)}</div>
      <div class="wat">geeft het volgende rondje!</div>
      <div class="stamp">RONDJE!</div>
      <div class="row"><button class="radAgain">Nog een keer</button><button class="radOk">Proost</button></div></div>`;
    sec.append(res);
    res.querySelector('.radAgain').addEventListener('click', () => { res.remove(); spin(); });
    res.querySelector('.radOk').addEventListener('click', () => res.remove());
  }

  function open(list, pl) {
    names = []; on = {}; fotos = {}; place = pl;
    list.forEach(x => { const n = clean(typeof x === 'string' ? x : x.name); if (!n || names.includes(n)) return; names.push(n); on[n] = true; if (x.foto) fotos[n] = x.foto; });
    $('home').hidden = true; sec.hidden = false; sec.scrollTop = 0;
    drawNames(); drawWheel();
  }
  function close() { if (spinning) return; sec.querySelectorAll('.radRes').forEach(e => e.remove()); sec.hidden = true; $('home').hidden = false; }
  $('radSpin').addEventListener('click', spin);
  $('radClose').addEventListener('click', close);

  // knop onder de kroeg waar jij op locatie bent, zodra er minstens twee man is
  const btns = [0, 1].map(i => {
    const b = document.createElement('button'); b.className = 'radBtn'; b.hidden = true; b.textContent = '🎡 Wie geeft er een rondje?';
    const anchor = $('posters' + i) || document.querySelectorAll('#choices .choice')[i];
    if (anchor) anchor.after(b);
    b.addEventListener('click', () => { const c = window.who && who.peek ? who.peek() : null; open(c ? c[i].er : [], i); });
    return b;
  });
  function refresh() {
    if (!window.who || !who.peek) return;
    const c = who.peek(), me = who.state && who.state() === 'er' ? who.place() : null;
    btns.forEach((b, i) => { b.hidden = !(me === i && c[i] && c[i].er.length >= 2); });
  }
  setInterval(refresh, 5000); setTimeout(refresh, 1500);

  window.kkRad = { open };
  if (DEMO) setTimeout(() => open(['Morits (jij)', 'Jelle', 'Sander', 'Bram', 'Thijs', 'Koen'], 1), 300);
})();
