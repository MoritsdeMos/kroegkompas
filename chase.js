// Achtervolging op het beginscherm, in realistische stijl, op een nachtstraat.
// Normaal: een agent rent achter drie biertjes aan. Soms moonwalkt de agent.
// Soms dragen de biertjes een rijsthoed en een witte sjaal (bar-traditie).
// Heel soms jagen de biertjes met knuppels de agent weg, en de keer daarna
// komen er vijf agenten met dikke wapens terug achter de biertjes aan.
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.getElementById('stage');
  if (!svg) return;
  const el = (tag, attrs = {}, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  const sin = Math.sin, cos = Math.cos, R = Math.PI / 180;
  const H = 200, GROUND = 188;
  let W = 400;

  // Wat de agent roept. Alleen zinnen van Morits; nieuwe zinnen hier toevoegen.
  const LINES = [
    'Stoute biertjes!',
    'Kom naar papa!',
    '3 Terabyte bier downloaden',
    'Kut.. zwembandjes vergeten',
    'Boze sessie aan de bar',
    'Tettergenocide',
    'Billie leuter',
  ];

  // Hoe vaak de bijzondere scènes voorkomen (kans per keer dat ze voorbij rennen)
  const KANS_MOONWALK = 0.30;
  const KANS_SJAAL = 0.15;        // biertjes met rijsthoed en witte sjaal
  const KANS_OMGEDRAAID = 0.15;   // daarna volgt altijd de wraak van de 5 agenten

  const defs = el('defs', {}, svg);
  defs.innerHTML = `
    <linearGradient id="rSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1020"/><stop offset="1" stop-color="#1f1b22"/></linearGradient>
    <linearGradient id="rRoad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2622"/><stop offset="1" stop-color="#171412"/></linearGradient>
    <radialGradient id="rLamp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd68a" stop-opacity=".22"/><stop offset="1" stop-color="#ffd68a" stop-opacity="0"/></radialGradient>
    <linearGradient id="rUni" x1="0" x2="1"><stop offset="0" stop-color="#22325a"/><stop offset=".55" stop-color="#3a5290"/><stop offset="1" stop-color="#2a3d6c"/></linearGradient>
    <linearGradient id="rPants" x1="0" x2="1"><stop offset="0" stop-color="#1d2640"/><stop offset="1" stop-color="#34436e"/></linearGradient>
    <linearGradient id="rSkin" x1="0" x2="1"><stop offset="0" stop-color="#c98e6a"/><stop offset=".6" stop-color="#f0c39f"/><stop offset="1" stop-color="#d9a07c"/></linearGradient>
    <linearGradient id="rBeer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7b733"/><stop offset=".6" stop-color="#e08a0b"/><stop offset="1" stop-color="#a85a04"/></linearGradient>
    <linearGradient id="rGlassHi" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".2" stop-color="#fff" stop-opacity=".45"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".85" stop-color="#fff" stop-opacity="0"/><stop offset=".92" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <linearGradient id="rFoam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf6"/><stop offset="1" stop-color="#e9dcc2"/></linearGradient>
    <linearGradient id="rStraw" x1="0" x2="1"><stop offset="0" stop-color="#b8924c"/><stop offset=".5" stop-color="#e3c27d"/><stop offset="1" stop-color="#b08844"/></linearGradient>
    <linearGradient id="rGun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a616b"/><stop offset="1" stop-color="#2a2e34"/></linearGradient>
    <filter id="rSoft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
    <pattern id="rStripe" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#e8f22e"/><rect x="5" width="5" height="5" fill="#1d4fb8"/><rect y="5" width="5" height="5" fill="#1d4fb8"/><rect x="5" y="5" width="5" height="5" fill="#e8f22e"/></pattern>
    <clipPath id="rGlassClip"><path d="M-15 -66 C-17 -40 -13 -20 -11 0 L11 0 C13 -20 17 -40 15 -66 Z"/></clipPath>`;

  // ---------- achtergrond: nachtstraat ----------
  const bg = el('g', {}, svg);
  const sky = el('rect', { x: 0, y: 0, height: H, fill: 'none' }, bg);
  const city = el('path', { fill: '#171826' }, bg);
  const windows = el('g', { fill: '#ffcf6b', opacity: .5 }, bg);
  const lamps = el('g', {}, bg);
  const road = el('rect', { x: 0, y: GROUND - 6, height: H - GROUND + 6, fill: 'url(#rRoad)' }, bg);
  const curb = el('rect', { x: 0, y: GROUND - 8, height: 3, fill: '#4a423b' }, bg);
  function drawBg() {
    sky.setAttribute('width', W); road.setAttribute('width', W); curb.setAttribute('width', W);
    let d = `M0 ${GROUND - 8}`, x = 0; windows.innerHTML = '';
    let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    while (x < W) {
      const w = 30 + rnd() * 50, h = 40 + rnd() * 90;
      d += ` L${x.toFixed(0)} ${(GROUND - 8 - h).toFixed(0)} L${(x + w).toFixed(0)} ${(GROUND - 8 - h).toFixed(0)}`;
      for (let wy = GROUND - h; wy < GROUND - 24; wy += 14) for (let wx = x + 6; wx < x + w - 8; wx += 11)
        if (rnd() < .28) el('rect', { x: wx.toFixed(0), y: wy.toFixed(0), width: 5, height: 7 }, windows);
      x += w;
    }
    city.setAttribute('d', d + ` L${W} ${GROUND - 8} Z`);
    lamps.innerHTML = '';
    for (let lx = 60; lx < W; lx += 220) {
      el('circle', { cx: lx + 14, cy: 62, r: 70, fill: 'url(#rLamp)' }, lamps);
      el('path', { d: `M${lx} ${GROUND - 8} L${lx} 60 Q${lx} 52 ${lx + 10} 54 L${lx + 18} 58`, stroke: '#2e2b2a', 'stroke-width': 4, fill: 'none' }, lamps);
      el('ellipse', { cx: lx + 16, cy: 60, rx: 7, ry: 3, fill: '#ffe3a3' }, lamps);
    }
  }

  const world = el('g', {}, svg);            // wordt gespiegeld als iedereen naar links rent
  const layerShadow = el('g', { filter: 'url(#rSoft)' }, world);
  const layerFx = el('g', {}, world);
  const layerChars = el('g', {}, world);
  const layerTop = el('g', {}, svg);

  const pt = (x, y, a, L) => [x + L * sin(a * R), y + L * cos(a * R)];
  const line = (attrs, p) => el('line', { 'stroke-linecap': 'round', ...attrs }, p);
  const setLine = (l, a, b) => { l.setAttribute('x1', a[0].toFixed(1)); l.setAttribute('y1', a[1].toFixed(1)); l.setAttribute('x2', b[0].toFixed(1)); l.setAttribute('y2', b[1].toFixed(1)); };
  const show = (e, on) => e.style.display = on ? '' : 'none';

  // gangpatroon: dij, knie en voet volgen een echte renbeweging
  function gait(p) {
    const swing = Math.max(0, cos(p));
    return { thigh: 42 * sin(p) - 4, knee: 18 + 95 * Math.pow(swing, 1.4) + 10 * Math.max(0, -sin(p)), ankle: -15 + 30 * swing };
  }
  function poseLeg(L, hx, hy, g, L1, L2) {
    const k = pt(hx, hy, g.thigh, L1), f = pt(k[0], k[1], g.thigh - g.knee, L2);
    setLine(L.a, [hx, hy], k); setLine(L.b, k, f);
    L.foot.setAttribute('transform', `translate(${f[0].toFixed(1)} ${Math.min(f[1], GROUND - 1).toFixed(1)}) rotate(${(-(g.thigh - g.knee) * .6 + (g.ankle || 0)).toFixed(1)})`);
    return f;
  }
  function poseArm(A, sx, sy, up, fore, L1, L2) {
    const e = pt(sx, sy, up, L1), h = pt(e[0], e[1], up + fore, L2);
    setLine(A.a, [sx, sy], e); setLine(A.b, e, h);
    if (A.hand) { A.hand.setAttribute('cx', h[0].toFixed(1)); A.hand.setAttribute('cy', h[1].toFixed(1)); }
    return h;
  }

  // ---------- agent ----------
  function makeCop() {
    const root = el('g', {}, layerChars);
    const shadow = el('ellipse', { rx: 30, ry: 5, fill: '#000', opacity: .5 }, layerShadow);
    const back = el('g', { opacity: .85 }, root);
    const leg = (p, sh) => ({ a: line({ stroke: sh ? '#161d30' : 'url(#rPants)', 'stroke-width': 13 }, p),
      b: line({ stroke: sh ? '#161d30' : '#283559', 'stroke-width': 10.5 }, p),
      foot: el('path', { d: 'M-4 -5 L10 -5 Q15 -3 15 2 L-5 2 Z', fill: '#0a0a0a', stroke: '#2a2a2a', 'stroke-width': 1 }, p) });
    const arm = (p, sh) => ({ a: line({ stroke: sh ? '#1c2948' : '#3a5290', 'stroke-width': 9.5 }, p),
      b: line({ stroke: sh ? '#1c2948' : '#3a5290', 'stroke-width': 8 }, p),
      hand: el('circle', { r: 4.2, fill: 'url(#rSkin)' }, p) });
    const LB = leg(back, true), AB = arm(back, true);
    const body = el('g', {}, root);
    body.innerHTML = `
      <path d="M-13 -2 C-15 -25 -16 -48 -11 -66 L13 -66 C17 -48 15 -25 12 -2 Z" fill="url(#rUni)"/>
      <rect x="-14.5" y="-44" width="29" height="7" fill="url(#rStripe)" opacity=".95"/>
      <rect x="-13" y="-8" width="26" height="6" fill="#0c0c0c"/>
      <rect x="-12" y="-10" width="7" height="11" rx="2" fill="#1a1a1a"/>
      <rect x="6" y="-9" width="6" height="8" rx="1.5" fill="#222"/>
      <rect x="2" y="-62" width="8" height="10" rx="1.5" fill="#1b1b1b"/>
      <circle cx="-6" cy="-55" r="2.2" fill="#c9a227"/>
      <path d="M-11 -66 L13 -66 L11 -63 L-9 -63 Z" fill="#0f1526"/>
      <rect x="-3.5" y="-74" width="8" height="9" fill="#d9a07c"/>
      <g transform="translate(1 -84)">
        <ellipse rx="10" ry="11.5" fill="url(#rSkin)"/>
        <path d="M8 -2 L12 2 L8 4" fill="#e3ae89" stroke="#b07a58" stroke-width=".8"/>
        <path class="mouth" d="M2 6 Q6 7.5 9 6" stroke="#7a3d2a" stroke-width="1.4" fill="#5a1e12"/>
        <path d="M1 4 Q6 2.5 10 4" stroke="#4a2c1a" stroke-width="2" fill="none"/>
        <ellipse class="eyeW" cx="5" cy="-2" rx="0" ry="0" fill="#fff"/>
        <ellipse class="pupil" cx="5" cy="-2" rx="1.4" ry="1.2" fill="#1b1b1b"/>
        <path class="brow" d="M2 -5.5 L8 -4.5" stroke="#3b2a1e" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M-9 4 Q-11 0 -9 -4" stroke="#b07a58" stroke-width="1" fill="#d9a07c"/>
        <path d="M-11 -5 Q-10 -16 2 -16 Q12 -16 12 -7 L-11 -5 Z" fill="#141b2e"/>
        <path d="M3 -7.5 L17 -6 Q16 -3.5 3 -4.5 Z" fill="#0a0a0a"/>
        <rect x="-11" y="-8" width="23" height="2.5" fill="url(#rStripe)"/>
        <circle cx="0" cy="-12" r="2.3" fill="#c9a227"/>
      </g>`;
    const LF = leg(root, false);
    const cuffs = el('g', {}, root);
    cuffs.innerHTML = `<circle cx="0" cy="6" r="4.5" fill="none" stroke="#c9ced6" stroke-width="2.2"/>
      <circle cx="6" cy="13" r="4.5" fill="none" stroke="#9aa1ab" stroke-width="2.2"/><path d="M2 9 L4 10" stroke="#c9ced6" stroke-width="2"/>`;
    const gun = el('g', {}, root);
    gun.innerHTML = `
      <path d="M-20 -3 L-8 -5 L-8 4 L-19 5 Z" fill="#4a3b2e" stroke="#14110f" stroke-width="1"/>
      <rect x="-9" y="-6" width="26" height="11" rx="2" fill="url(#rGun)" stroke="#14110f" stroke-width="1"/>
      <rect x="16" y="-4" width="24" height="5" rx="1.5" fill="#2a2e34" stroke="#14110f" stroke-width="1"/>
      <rect x="38" y="-5" width="5" height="7" rx="1" fill="#1a1d21"/>
      <rect x="1" y="4" width="6" height="11" rx="1.5" fill="#1f2328" transform="rotate(8 4 4)"/>
      <rect x="-3" y="-11" width="14" height="5" rx="1.5" fill="#1f2328"/>
      <circle cx="9" cy="-8.5" r="1.4" fill="#e4572e"/>`;
    const bazooka = el('g', {}, root);
    bazooka.innerHTML = `
      <rect x="-34" y="-7" width="82" height="13" rx="5" fill="#556b2f" stroke="#1d2410" stroke-width="1.2"/>
      <rect x="-34" y="-7" width="82" height="4" rx="2" fill="#7a8f4a" opacity=".7"/>
      <path d="M48 -9 L58 -11 L58 8 L48 6 Z" fill="#3e4f22" stroke="#1d2410" stroke-width="1.2"/>
      <path d="M-34 -9 L-42 -12 L-42 9 L-34 6 Z" fill="#3e4f22" stroke="#1d2410" stroke-width="1.2"/>
      <rect x="-6" y="5" width="6" height="12" rx="1.5" fill="#2a2e34"/>
      <rect x="18" y="5" width="5" height="9" rx="1.5" fill="#2a2e34"/>
      <rect x="2" y="-13" width="12" height="6" rx="1.5" fill="#2a2e34"/>
      <circle cx="11" cy="-10" r="1.4" fill="#e4572e"/>`;
    const AF = arm(root, false);
    const q = s => body.querySelector(s);
    return { kind: 'cop', root, shadow, LB, LF, AB, AF, body, cuffs, gun, bazooka, heavy: false,
      mouth: q('.mouth'), brow: q('.brow'), pupil: q('.pupil'), eyeW: q('.eyeW'),
      L1: 30, L2: 30, hip: 62, hz: 2.3, phase: Math.random() * 6, x: 0, mood: null };
  }
  function copMood(c, mood) {
    if (c.mood === mood) return; c.mood = mood;
    const bang = mood === 'bang';
    c.mouth.setAttribute('d', bang ? 'M3 6 Q6 12 9 6 Q6 4.5 3 6 Z' : 'M2 6 Q6 7.5 9 6');
    c.brow.setAttribute('d', bang ? 'M2 -7.5 L8 -8' : mood === 'stoer' ? 'M2 -6.5 L8 -3.8' : 'M2 -5.5 L8 -4.5');
    c.eyeW.setAttribute('rx', bang ? 2.6 : 0); c.eyeW.setAttribute('ry', bang ? 2.8 : 0);
    c.pupil.setAttribute('rx', bang ? 1 : 1.4); c.pupil.setAttribute('cx', bang ? 4 : 5);
  }

  // ---------- biertje ----------
  function makeBeer() {
    const root = el('g', {}, layerChars);
    const shadow = el('ellipse', { rx: 16, ry: 4, fill: '#000', opacity: .5 }, layerShadow);
    const limb = (p, c) => ({ a: line({ stroke: c, 'stroke-width': 3.2 }, p), b: line({ stroke: c, 'stroke-width': 2.8 }, p),
      foot: el('path', { d: 'M-2 -3 L7 -3 Q10 -2 10 1 L-3 1 Z', fill: '#a83a1c' }, p) });
    const back = el('g', { opacity: .8 }, root);
    const LB = limb(back, '#cfc3ad');
    const armB = { a: line({ stroke: '#cfc3ad', 'stroke-width': 3 }, back), b: line({ stroke: '#cfc3ad', 'stroke-width': 2.6 }, back) };
    const body = el('g', {}, root);
    body.innerHTML = `
      <path class="tail" d="M-12 -54 Q-19 -53 -25 -48" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" style="display:none"/>
      <path d="M-15 -66 C-17 -40 -13 -20 -11 0 L11 0 C13 -20 17 -40 15 -66 Z" fill="#fff" opacity=".08"/>
      <g clip-path="url(#rGlassClip)">
        <rect x="-20" y="-58" width="40" height="60" fill="url(#rBeer)"/>
        <g class="bub" fill="#fff4cf" opacity=".7"></g>
        <rect x="-20" y="-66" width="40" height="10" fill="url(#rFoam)"/>
        <path d="M-20 -56 Q-10 -54 0 -56.5 Q10 -54 20 -56 L20 -55 L-20 -55 Z" fill="#e9dcc2"/>
      </g>
      <path d="M-15 -66 C-17 -40 -13 -20 -11 0 L11 0 C13 -20 17 -40 15 -66" fill="url(#rGlassHi)"/>
      <path d="M-15 -66 C-17 -40 -13 -20 -11 0 L11 0 C13 -20 17 -40 15 -66" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.2"/>
      <rect x="-11" y="-2" width="22" height="3" rx="1" fill="#fff" opacity=".35"/>
      <path d="M-16 -66 Q-12 -76 -3 -73 Q3 -80 10 -74 Q17 -74 16 -66 Z" fill="url(#rFoam)" stroke="#d9c9a8" stroke-width=".8"/>
      <g fill="#fff" opacity=".55"><circle cx="-9" cy="-30" r="1"/><circle cx="-6" cy="-18" r=".8"/><circle cx="8" cy="-40" r="1.1"/><circle cx="10" cy="-24" r=".8"/><circle cx="-11" cy="-46" r=".9"/></g>
      <ellipse class="ew" cx="-4" cy="-40" rx="3.6" ry="4.2" fill="#fff"/><ellipse class="ew" cx="5" cy="-40" rx="3.6" ry="4.2" fill="#fff"/>
      <circle class="eye" cx="-5.6" cy="-39.5" r="1.7" fill="#24160a"/><circle class="eye" cx="3.4" cy="-39.5" r="1.7" fill="#24160a"/>
      <path class="browL" d="M-8 -46 L-1 -45" stroke="#5a3510" stroke-width="1.4" stroke-linecap="round"/>
      <path class="browR" d="M2 -45 L9 -46" stroke="#5a3510" stroke-width="1.4" stroke-linecap="round"/>
      <ellipse class="mouth" cx="0" cy="-29" rx="2.6" ry="3.4" fill="#4a1f05"/>
      <path class="grin" d="M-5 -31 L5 -31 L4.4 -27 L-4.4 -27 Z" fill="#fff" stroke="#4a1f05" stroke-width="1.2" style="display:none"/>
      <g class="outfit" style="display:none">
        <path d="M-15.6 -57 L15.6 -57 L15.3 -51 L-15.3 -51 Z" fill="#fbfbf8" stroke="#cfcfc8" stroke-width=".8"/>
        <path d="M-25 -72 L0 -92 L25 -72 Q0 -67 -25 -72 Z" fill="url(#rStraw)" stroke="#7a5a26" stroke-width="1"/>
        <path d="M-14 -77 L0 -90 L14 -77 M-6 -74 L0 -90 L6 -74" stroke="#8f6c32" stroke-width=".7" fill="none"/>
      </g>`;
    const bubG = body.querySelector('.bub');
    const bubbles = Array.from({ length: 10 }, () => ({ e: el('circle', { r: .6 + Math.random() * 1.1 }, bubG), x: -10 + Math.random() * 20, y: -Math.random() * 56, v: 10 + Math.random() * 20 }));
    const LF = limb(root, '#efe4cf');
    const club = el('g', {}, root);
    club.innerHTML = `<path d="M-2 4 L-3 -4 L-5 -30 Q0 -34 5 -30 L3 -4 L2 4 Z" fill="#7a4a22" stroke="#3e230c" stroke-width="1"/><path d="M-1 -6 L-2 -28" stroke="#a5713f" stroke-width="1.2"/>`;
    const armF = { a: line({ stroke: '#efe4cf', 'stroke-width': 3 }, root), b: line({ stroke: '#efe4cf', 'stroke-width': 2.6 }, root) };
    const q = s => body.querySelectorAll(s);
    return { kind: 'beer', root, shadow, LB, LF, armB, armF, body, bubbles, club,
      outfit: q('.outfit')[0], tail: q('.tail')[0], mouth: q('.mouth')[0], grin: q('.grin')[0],
      eyes: [...q('.eye')], ew: [...q('.ew')], browL: q('.browL')[0], browR: q('.browR')[0],
      L1: 13, L2: 13, hip: 25, hz: 3.3, phase: Math.random() * 6, x: 0, mood: null };
  }
  function beerMood(b, mood) {
    if (b.mood === mood) return; b.mood = mood;
    const boos = mood === 'boos', hb = mood === 'heelbang';
    show(b.club, boos); show(b.mouth, !boos); show(b.grin, boos);
    b.browL.setAttribute('d', boos ? 'M-8 -47 L-1 -43.5' : hb ? 'M-8 -48 L-1 -48.5' : 'M-8 -46 L-1 -45');
    b.browR.setAttribute('d', boos ? 'M2 -43.5 L9 -47' : hb ? 'M2 -48.5 L9 -48' : 'M2 -45 L9 -46');
    b.eyes[0].setAttribute('cx', boos ? -2.6 : -5.6); b.eyes[1].setAttribute('cx', boos ? 6.4 : 3.4);
    b.eyes.forEach(e => e.setAttribute('r', hb ? 1.3 : 1.7));
    b.ew.forEach(e => { e.setAttribute('rx', hb ? 4.4 : 3.6); e.setAttribute('ry', hb ? 5 : 4.2); });
  }

  // ---------- effecten ----------
  const fx = [];
  function puff(x, y) {
    const e = el('circle', { cx: x, cy: y, r: 2, fill: '#8a8076', opacity: .4 }, layerFx);
    fx.push({ e, x, y, vx: -20 - Math.random() * 10, vy: -6 - Math.random() * 6, r: 2, gr: 12, life: .7, t: 0, kind: 'puff' });
  }
  function drop(x, y, color, size) {
    const e = el('circle', { cx: x, cy: y, r: size, fill: color }, layerFx);
    fx.push({ e, x, y, vx: -30 - Math.random() * 40, vy: -40 - Math.random() * 50, r: size, gr: 0, life: 1.2, t: 0, kind: 'drop' });
  }

  const cops = Array.from({ length: 5 }, makeCop);
  const beers = [makeBeer(), makeBeer(), makeBeer()];
  beers[1].hz = 3.6; beers[2].hz = 3.1;
  cops.forEach((c, i) => c.hz = 2.3 + i * .11);
  cops[2].heavy = true;   // één agent met een bazooka in de wraak-scène

  // tekstballon
  const bubble = el('g', { opacity: 0 }, layerTop);
  const bubbleBox = el('rect', { rx: 9, fill: '#fff8ea', stroke: '#14110f', 'stroke-width': 2.5, height: 30, y: -30 }, bubble);
  el('path', { d: 'M10 -2 L4 12 L22 -2 Z', fill: '#fff8ea', stroke: '#14110f', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, bubble);
  el('rect', { x: 8, y: -5, width: 16, height: 5, fill: '#fff8ea' }, bubble);
  const bubbleText = el('text', { x: 10, y: -9, 'font-family': 'Bangers, Archivo Black, sans-serif', 'font-size': 19, fill: '#14110f' }, bubble);
  function fitBubble() { try { bubbleBox.setAttribute('width', bubbleText.getComputedTextLength() + 20); } catch {} }
  let lineIdx = -1;
  function nextLine() {
    let n = Math.floor(Math.random() * LINES.length);
    if (LINES.length > 1 && n === lineIdx) n = (n + 1) % LINES.length;
    lineIdx = n; bubbleText.textContent = LINES[n]; fitBubble();
  }

  // ---------- houding per frame ----------
  function poseCop(c, dt, style) {
    const prev = c.phase;
    c.phase += dt * c.hz * 2 * Math.PI * (style === 'moon' ? .6 : 1);
    const p = c.phase, hx = c.x;
    let bob, lean, gb, gf;
    if (style === 'moon') {
      // moonwalk: één voet plat naar achter glijden, de andere hiel omhoog; dan wisselen
      const half = ((p / Math.PI) % 2 + 2) % 2, s = half % 1, first = half < 1;
      const slide = { thigh: -16 + 32 * (1 - s), knee: 0, ankle: 0 }, toe = { thigh: 12, knee: 40, ankle: 30 };
      gb = first ? slide : toe; gf = first ? toe : slide; bob = 1.5 * sin(2 * p); lean = -3;
    } else {
      gb = gait(p + Math.PI); gf = gait(p);
      bob = 5 * Math.abs(cos(p)) - 2.5; lean = 12 + 2 * sin(2 * p) + (style === 'flee' ? 5 : 0);
    }
    const hipY = GROUND - c.hip - bob;
    poseLeg(c.LB, hx - 2, hipY, gb, c.L1, c.L2); poseLeg(c.LF, hx + 2, hipY, gf, c.L1, c.L2);
    c.body.setAttribute('transform', `translate(${hx.toFixed(1)} ${(hipY + 2).toFixed(1)}) rotate(${lean.toFixed(1)})`);
    const sh = (ox, oy) => { const l = lean * R; return [hx + ox * cos(l) - oy * sin(l), hipY + 2 + ox * sin(l) + oy * cos(l)]; };
    const s = sh(0, -60);
    let hf;
    if (style === 'flee') {          // armen in paniek omhoog
      poseArm(c.AB, s[0] - 2, s[1], -160 + 20 * sin(p * 1.6), -25, 21, 19);
      hf = poseArm(c.AF, s[0] + 2, s[1], 160 + 20 * sin(p * 1.6 + 2), 25, 21, 19);
      if (Math.random() < dt * 2.5) { const [x, y] = sh(10, -92); drop(x, y, '#7cc6ff', 1.8); }
    } else if (style === 'moon') {   // één hand bij de pet, andere arm ontspannen
      poseArm(c.AB, s[0] - 2, s[1], -8 + 6 * sin(p), 18, 21, 19);
      hf = poseArm(c.AF, s[0] + 2, s[1], 150, 75, 21, 19);
    } else if (style === 'armed' && c.heavy) {  // bazooka op de schouder
      poseArm(c.AB, s[0] - 2, s[1], 60, 55, 21, 17);
      hf = poseArm(c.AF, s[0] + 2, s[1], 35, 100, 21, 17);
    } else if (style === 'armed') {  // geweer met twee handen vooruit
      poseArm(c.AB, s[0] - 2, s[1], 55, 40, 21, 19);
      hf = poseArm(c.AF, s[0] + 2, s[1], 75 + 3 * sin(p), 15, 21, 19);
    } else {                         // normaal: één arm pompt, andere reikt met handboeien
      poseArm(c.AB, s[0] - 2, s[1], 50 * sin(p), 85 - 25 * sin(p), 21, 19);
      hf = poseArm(c.AF, s[0] + 2, s[1], 95 + 8 * sin(p * .5), -10 + 8 * sin(p), 21, 19);
    }
    const heavy = style === 'armed' && c.heavy;
    show(c.cuffs, style === 'run'); show(c.gun, style === 'armed' && !heavy); show(c.bazooka, heavy);
    if (heavy) c.bazooka.setAttribute('transform', `translate(${(s[0] + 4).toFixed(1)} ${(s[1] - 4).toFixed(1)}) rotate(${(-6 + 2 * sin(p)).toFixed(1)})`);
    if (style === 'run') c.cuffs.setAttribute('transform', `translate(${hf[0].toFixed(1)} ${hf[1].toFixed(1)}) rotate(${(25 * sin(p * 1.3)).toFixed(1)})`);
    if (style === 'armed') c.gun.setAttribute('transform', `translate(${(hf[0] - 4).toFixed(1)} ${(hf[1] + 1).toFixed(1)}) rotate(${(-6 + 3 * sin(p)).toFixed(1)})`);
    // moonwalk: agent kijkt de andere kant op, maar glijdt vooruit
    c.root.setAttribute('transform', style === 'moon' ? `matrix(-1 0 0 1 ${(2 * hx).toFixed(1)} 0)` : '');
    c.shadow.setAttribute('cx', (hx + 4).toFixed(1)); c.shadow.setAttribute('cy', GROUND + 2); c.shadow.setAttribute('rx', (30 - bob).toFixed(1));
    if (style !== 'moon' && Math.floor(p / Math.PI) !== Math.floor(prev / Math.PI)) puff(hx + 8, GROUND - 2);
  }
  function poseBeer(c, dt, style) {
    const prev = c.phase; c.phase += dt * c.hz * 2 * Math.PI; const p = c.phase, hx = c.x;
    const bob = 3 * Math.abs(cos(p)) - 1.5, hipY = GROUND - c.hip - bob, lean = 7 + 2 * sin(2 * p);
    poseLeg(c.LB, hx - 4, hipY, gait(p + Math.PI), c.L1, c.L2); poseLeg(c.LF, hx + 4, hipY, gait(p), c.L1, c.L2);
    c.body.setAttribute('transform', `translate(${hx.toFixed(1)} ${(hipY + 1).toFixed(1)}) rotate(${lean.toFixed(1)})`);
    const sh = (ox, oy) => { const l = lean * R; return [hx + ox * cos(l) - oy * sin(l), hipY + 1 + ox * sin(l) + oy * cos(l)]; };
    const sl = sh(-14, -34), sr = sh(14, -34);
    if (style === 'boos') {           // knuppel boven het hoofd zwaaien
      poseArm(c.armB, sl[0], sl[1], 55 * sin(p), 80, 10, 9);
      const h = poseArm(c.armF, sr[0], sr[1], 160 + 25 * sin(p * 1.4), 15, 10, 9);
      c.club.setAttribute('transform', `translate(${h[0].toFixed(1)} ${h[1].toFixed(1)}) rotate(${(25 + 35 * sin(p * 1.4)).toFixed(1)})`);
    } else {                          // paniek: armpjes omhoog
      const k = style === 'heelbang' ? 2.1 : 1.5;
      poseArm(c.armB, sl[0], sl[1], -150 + 25 * sin(p * k), -40 + 30 * sin(p * k + 1), 10, 9);
      poseArm(c.armF, sr[0], sr[1], 150 + 25 * sin(p * k + 2), 40 + 30 * sin(p * k + 3), 10, 9);
    }
    if (c.outfitOn) c.tail.setAttribute('d', `M-12 -54 Q-19 ${(-53 + 3 * sin(p * 2)).toFixed(1)} -25 ${(-48 + 4 * sin(p * 2 + 1)).toFixed(1)}`);
    c.mouth.setAttribute('ry', ((style === 'heelbang' ? 4.6 : 3.4) + .8 * sin(p * 2)).toFixed(1));
    for (const bb of c.bubbles) { bb.y -= bb.v * dt; if (bb.y < -56) { bb.y = 0; bb.x = -10 + Math.random() * 20; } bb.e.setAttribute('cx', bb.x.toFixed(1)); bb.e.setAttribute('cy', bb.y.toFixed(1)); }
    if (Math.random() < dt * 1.5) { const [x, y] = sh(-8 + Math.random() * 16, -74); drop(x, y, '#fffaf0', 1.4 + Math.random() * 1.4); }
    const sweat = style === 'heelbang' ? 4 : style === 'boos' ? 0 : .8;
    if (Math.random() < dt * sweat) { const [x, y] = sh(Math.random() < .5 ? 15 : -15, -60); drop(x, y, '#7cc6ff', 1.4); }
    c.shadow.setAttribute('cx', (hx + 3).toFixed(1)); c.shadow.setAttribute('cy', GROUND + 2);
    if (Math.floor(p / Math.PI) !== Math.floor(prev / Math.PI) && Math.random() < .6) puff(hx + 4, GROUND - 2);
  }

  // ---------- scènes ----------
  const SCENES = {
    normaal:    { speed: 100, cops: 1, copStyle: 'run',   copMood: '',      beerStyle: 'bang',     mirror: false, talk: true },
    moonwalk:   { speed: 72,  cops: 1, copStyle: 'moon',  copMood: '',      beerStyle: 'bang',     mirror: false, talk: true },
    sjaal:      { speed: 100, cops: 1, copStyle: 'run',   copMood: '',      beerStyle: 'bang',     mirror: false, talk: true, outfit: true },
    omgedraaid: { speed: 120, cops: 1, copStyle: 'flee',  copMood: 'bang',  beerStyle: 'boos',     mirror: true,  talk: false },
    wraak:      { speed: 110, cops: 5, copStyle: 'armed', copMood: 'stoer', beerStyle: 'heelbang', mirror: false, talk: true },
  };
  let scene = 'normaal', base = 40, T = 0, talkT = 0;
  function layout(t) {
    const s = SCENES[scene];
    if (scene === 'omgedraaid') {     // biertjes achteraan met knuppels, agent rent voorop weg
      beers[0].x = base + 10 * sin(t * 2.1);
      beers[1].x = base + 50 + 8 * sin(t * 1.7 + 1);
      beers[2].x = base + 100 + 10 * sin(t * 1.3 + 2);
      cops[0].x = base + 230 + 25 * sin(t * .9);
    } else {
      const gap = (scene === 'wraak' ? 150 : 125) + 30 * sin(t * .9);
      for (let i = 0; i < 5; i++) cops[i].x = base - i * 52 + 8 * sin(t * 1.5 + i);
      beers[0].x = base + gap + 10 * sin(t * 2.1);
      beers[1].x = base + gap + 55 + 8 * sin(t * 1.7 + 1);
      beers[2].x = base + gap + 108 + 10 * sin(t * 1.3 + 2);
    }
    cops.forEach((c, i) => { const on = i < s.cops; show(c.root, on); show(c.shadow, on); });
  }
  function extent() {
    const xs = [...beers.map(b => b.x), ...cops.slice(0, SCENES[scene].cops).map(c => c.x)];
    return [Math.min(...xs) - 60, Math.max(...xs) + 60];
  }
  function applyScene() {
    const s = SCENES[scene];
    world.setAttribute('transform', s.mirror ? `matrix(-1 0 0 1 ${W} 0)` : '');
    cops.forEach(c => copMood(c, s.copMood));
    beers.forEach(b => { beerMood(b, s.beerStyle); b.outfitOn = !!s.outfit; show(b.outfit, b.outfitOn); show(b.tail, b.outfitOn); });
    talkT = 0;
  }
  function nextScene() {
    if (scene === 'omgedraaid') scene = 'wraak';
    else {
      const r = Math.random();
      scene = r < KANS_OMGEDRAAID ? 'omgedraaid'
        : r < KANS_OMGEDRAAID + KANS_SJAAL ? 'sjaal'
        : r < KANS_OMGEDRAAID + KANS_SJAAL + KANS_MOONWALK ? 'moonwalk' : 'normaal';
    }
    applyScene();
    base = 0; layout(T); base = -extent()[1];   // start net links buiten beeld
  }

  function resize() {
    const r = svg.getBoundingClientRect();
    W = Math.max(300, Math.round(H * (r.width / Math.max(1, r.height))));
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    drawBg();
    world.setAttribute('transform', SCENES[scene].mirror ? `matrix(-1 0 0 1 ${W} 0)` : '');
  }

  function frame(dt) {
    T += dt;
    const s = SCENES[scene];
    base += s.speed * dt;
    layout(T);
    cops.slice(0, s.cops).forEach(c => poseCop(c, dt, s.copStyle));
    beers.forEach(b => poseBeer(b, dt, s.beerStyle));
    // tekstballon boven de voorste agent
    talkT += dt;
    const ct = talkT % 8, on = s.talk && ct > 1 && ct < 3.4;
    if (ct >= 1 && ct - dt < 1) nextLine();
    bubble.setAttribute('opacity', on ? 1 : 0);
    const bw = +bubbleBox.getAttribute('width') || 150;
    const bx = Math.max(4, Math.min(cops[0].x + (s.copStyle === 'moon' ? -24 : 8), W - bw - 4));
    if (on) bubble.setAttribute('transform', `translate(${bx.toFixed(1)} ${(GROUND - 160).toFixed(1)}) scale(${Math.min(1, (ct - 1) * 6).toFixed(2)})`);
    for (let i = fx.length - 1; i >= 0; i--) {
      const f = fx[i]; f.t += dt;
      if (f.t > f.life) { f.e.remove(); fx.splice(i, 1); continue; }
      f.x += f.vx * dt; f.y += f.vy * dt;
      if (f.kind === 'drop') { f.vy += 260 * dt; if (f.y > GROUND) { f.e.remove(); fx.splice(i, 1); continue; } }
      else f.r += f.gr * dt;
      f.e.setAttribute('cx', f.x.toFixed(1)); f.e.setAttribute('cy', f.y.toFixed(1)); f.e.setAttribute('r', f.r.toFixed(1));
      f.e.setAttribute('opacity', ((f.kind === 'puff' ? .4 : .9) * (1 - f.t / f.life)).toFixed(2));
    }
    if (extent()[0] > W + 20) nextScene();
  }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let last = 0, running = false;
  function loop(now) {
    frame(Math.min(.05, (now - last) / 1000)); last = now;
    if (!reduce.matches && !document.hidden) requestAnimationFrame(loop); else running = false;
  }
  function start() { if (running || reduce.matches) return; running = true; last = performance.now(); requestAnimationFrame(loop); }

  // Begin met een normale achtervolging, al in beeld.
  // Testen: zet #scene=moonwalk, #scene=sjaal, #scene=omgedraaid of #scene=wraak achter de link.
  const forced = (location.hash.match(/scene=(\w+)/) || [])[1];
  if (forced && SCENES[forced]) scene = forced;
  resize();
  addEventListener('resize', resize);
  applyScene();
  base = scene === 'wraak' ? 260 : 40;
  layout(0);
  nextLine();
  if (document.fonts) document.fonts.ready.then(fitBubble);
  if (reduce.matches) frame(0); else start();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  window.chaseStart = start;
})();
