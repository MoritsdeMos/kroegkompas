// Echt weer op het beginscherm: het weer van dit moment boven de Oostzeedijk (Open-Meteo, gratis, geen sleutel).
// Regen = schuine strepen (schuiner bij harde wind) en spetters op straat, sneeuw = vlokken en een sneeuwlaagje op de knoppen,
// mist = drijvende mistbanken, onweer = regen met af en toe een bliksemflits. Droog = niets.
// Elke 15 minuten opnieuw opgehaald. Test: #weer=regen / sneeuw / mist / onweer / storm
(function () {
  const home = document.getElementById('home');
  if (!home) return;
  const m = location.hash.match(/^#weer=(\w+)/), FORCE = m && m[1];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const URL_ = 'https://api.open-meteo.com/v1/forecast?latitude=51.9225&longitude=4.5014&current=weather_code,precipitation,wind_speed_10m,wind_direction_10m&wind_speed_unit=kmh&timezone=Europe%2FAmsterdam';

  const css = document.createElement('style');
  css.textContent = `
  #weerCv{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2}
  #weerFlash{position:absolute;inset:0;pointer-events:none;z-index:2;background:#dfe8ff;opacity:0}
  #weerFlash.on{animation:weerFlash .9s ease-out}
  @keyframes weerFlash{0%{opacity:0}5%{opacity:.75}12%{opacity:.1}20%{opacity:.55}100%{opacity:0}}
  #home.snow .choice::before{content:'';position:absolute;left:6px;right:6px;top:-9px;height:16px;border-radius:12px 14px 6px 6px;
    background:radial-gradient(14px 10px at 12% 70%,#fff 60%,transparent 62%),radial-gradient(20px 12px at 38% 60%,#fff 60%,transparent 62%),radial-gradient(18px 11px at 66% 66%,#fff 60%,transparent 62%),radial-gradient(14px 10px at 90% 72%,#fff 60%,transparent 62%),linear-gradient(#fff,#e6eef7);
    box-shadow:0 2px 3px #0004;pointer-events:none;transform-origin:50% 100%;animation:weerSnowIn 2s ease-out both}
  @keyframes weerSnowIn{from{transform:scaleY(0);opacity:0}}
  `;
  document.head.append(css);

  const cv = document.createElement('canvas'); cv.id = 'weerCv'; cv.setAttribute('aria-hidden', 'true');
  const flash = document.createElement('div'); flash.id = 'weerFlash';
  home.append(cv, flash);
  const ctx = cv.getContext('2d');

  let kind = null, wind = 0, intensity = 0, parts = [], splashes = [], fogs = [], running = false, last = 0, W = 0, H = 0, dpr = 1, nextBolt = 0;

  function classify(code, precip, windKmh) {
    if (code >= 95) return 'onweer';
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'sneeuw';
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || precip > 0.1) return 'regen';
    if (code === 45 || code === 48) return 'mist';
    if (windKmh >= 50) return 'storm';
    return null;
  }

  function size() {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = home.clientWidth; H = home.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function groundY() { const s = home.querySelector('.street'); return s ? H - s.clientHeight * .08 : H; }

  function seed() {
    parts = []; fogs = []; splashes = [];
    const n = kind === 'sneeuw' ? 90 + intensity * 60 : kind === 'regen' || kind === 'onweer' ? 70 + intensity * 120 : kind === 'storm' ? 26 : 0;
    for (let i = 0; i < n; i++) parts.push(newPart(true));
    if (kind === 'mist') for (let i = 0; i < 7; i++) fogs.push({ x: Math.random() * W, y: H * (.45 + Math.random() * .5), r: 120 + Math.random() * 160, v: 6 + Math.random() * 10, a: .16 + Math.random() * .14 });
  }
  function newPart(anyY) {
    const y = anyY ? Math.random() * H : -20;
    if (kind === 'sneeuw') return { x: Math.random() * (W + 80) - 40, y, r: 1 + Math.random() * 2.6, v: 30 + Math.random() * 40, ph: Math.random() * 6 };
    if (kind === 'storm') return { x: Math.random() * W, y: Math.random() * H, len: 40 + Math.random() * 80, v: 500 + Math.random() * 300, a: .05 + Math.random() * .08 };
    return { x: Math.random() * (W + 200) - 100, y, len: 12 + Math.random() * 14, v: 650 + Math.random() * 250, a: .25 + Math.random() * .3 };
  }

  function frame(dt) {
    ctx.clearRect(0, 0, W, H);
    const gy = groundY(), slant = Math.max(-0.6, Math.min(0.6, wind / 90));
    if (kind === 'regen' || kind === 'onweer') {
      ctx.lineCap = 'round';
      for (const p of parts) {
        p.y += p.v * dt; p.x += p.v * slant * dt;
        if (p.y > gy) { if (Math.random() < .5) splashes.push({ x: p.x, y: gy - Math.random() * 6, t: 0 }); Object.assign(p, newPart(false)); continue; }
        ctx.strokeStyle = `rgba(190,210,255,${p.a})`; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.len * slant, p.y - p.len); ctx.stroke();
      }
      splashes = splashes.filter(s => (s.t += dt) < .28);
      for (const s of splashes) { const k = s.t / .28; ctx.strokeStyle = `rgba(200,220,255,${.5 * (1 - k)})`; ctx.beginPath(); ctx.ellipse(s.x, s.y, 2 + k * 7, 1 + k * 2, 0, Math.PI, 0); ctx.stroke(); }
      if (kind === 'onweer' && performance.now() > nextBolt) { nextBolt = performance.now() + 7000 + Math.random() * 12000; bolt(); }
    } else if (kind === 'sneeuw') {
      ctx.fillStyle = '#fff';
      for (const p of parts) {
        p.ph += dt; p.y += p.v * dt; p.x += (Math.sin(p.ph * 1.3) * 18 + wind * .8) * dt;
        if (p.y > gy + 4 || p.x > W + 40 || p.x < -40) { Object.assign(p, newPart(false)); continue; }
        ctx.globalAlpha = .55 + p.r / 8; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else if (kind === 'mist') {
      for (const f of fogs) {
        f.x += f.v * dt; if (f.x - f.r > W) f.x = -f.r;
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
        g.addColorStop(0, `rgba(200,205,220,${f.a})`); g.addColorStop(1, 'rgba(200,205,220,0)');
        ctx.fillStyle = g; ctx.fillRect(f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
      }
    } else if (kind === 'storm') {
      ctx.lineCap = 'round';
      for (const p of parts) {
        p.x += p.v * dt; if (p.x - p.len > W) { p.x = -p.len - Math.random() * 200; p.y = Math.random() * H; }
        ctx.strokeStyle = `rgba(220,230,255,${p.a})`; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.quadraticCurveTo(p.x - p.len / 2, p.y - 4, p.x - p.len, p.y + 2); ctx.stroke();
      }
    }
  }

  function bolt() {
    flash.classList.remove('on'); void flash.offsetWidth; flash.classList.add('on');
    // zigzag-bliksem in de lucht
    const x0 = W * (.15 + Math.random() * .7); let x = x0, y = 0;
    const pts = [[x, y]]; while (y < H * .45) { y += 18 + Math.random() * 26; x += (Math.random() - .5) * 46; pts.push([x, y]); }
    let t = 0; const draw = () => { if ((t += 1) > 9) return; ctx.save(); ctx.strokeStyle = `rgba(255,255,240,${1 - t / 9})`; ctx.shadowColor = '#bcd0ff'; ctx.shadowBlur = 18; ctx.lineWidth = 2.4;
      ctx.beginPath(); pts.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.stroke(); ctx.restore(); requestAnimationFrame(draw); };
    requestAnimationFrame(draw);
    if (navigator.vibrate) try { navigator.vibrate(60); } catch (e) {}
  }

  function loop(now) {
    if (!running) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!home.hidden && !document.hidden) frame(dt);
    requestAnimationFrame(loop);
  }

  function set(k, w, inten) {
    kind = k; wind = w || 0; intensity = inten || 0;
    home.classList.toggle('snow', kind === 'sneeuw');
    size(); seed();
    if (kind && !reduce && !running) { running = true; last = performance.now(); requestAnimationFrame(loop); }
    if (!kind) { running = false; ctx.clearRect(0, 0, W, H); }
    window.kkWeer = kind;
  }

  async function fetchWeather() {
    try {
      const c = JSON.parse(localStorage.getItem('kk_weer') || 'null');
      if (c && Date.now() - c.t < 15 * 60e3) return c.d;
    } catch (e) {}
    const r = await fetch(URL_); const j = await r.json(); const d = j.current;
    try { localStorage.setItem('kk_weer', JSON.stringify({ t: Date.now(), d })); } catch (e) {}
    return d;
  }
  async function update() {
    if (FORCE) {
      const demo = { regen: ['regen', 18, .6], sneeuw: ['sneeuw', 10, .7], mist: ['mist', 0, 0], onweer: ['onweer', 35, 1], storm: ['storm', 70, 0] }[FORCE];
      if (demo) { set(...demo); if (FORCE === 'onweer') nextBolt = performance.now() + 1500; }
      return;
    }
    try {
      const d = await fetchWeather();
      // westenwind (270°) waait naar rechts op het scherm, oostenwind naar links
      const w = d.wind_speed_10m * Math.sin((d.wind_direction_10m - 180) * Math.PI / 180);
      const k = classify(d.weather_code, d.precipitation, d.wind_speed_10m);
      set(k, w, Math.min(1, (d.precipitation || 0) / 3));
    } catch (e) {}
  }
  addEventListener('resize', () => { if (kind) { size(); seed(); } });
  update();
  setInterval(() => { if (!document.hidden) update(); }, 15 * 60e3);
})();
