// Achtervolging op het beginscherm, in realistische stijl, op een nachtstraat.
// Normaal: een agent rent achter drie biertjes aan. Soms moonwalkt de agent.
// De agent draagt een skin die past bij jouw rang (skins.js).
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
    'Billie leuter', "NF'je bestellen", 'Zidane WK 2006', 'Broodje kut, met kutsaus',
  ];

  // Hoe vaak de bijzondere scènes voorkomen (kans per keer dat ze voorbij rennen)
  const KANS_MOONWALK = 0.20;
  const KANS_SJAAL = 0.15;        // biertjes met rijsthoed en witte sjaal
  const KANS_OMGEDRAAID = 0.15;   // daarna volgt altijd de wraak van de 5 agenten
  const KANS_STRUIKEL = 0.15;     // achterste biertje struikelt, wordt bijna gepakt, krabbelt op
  const KANS_HOND = 0.10;         // politiehond rent mee en bijt het onderbroekje van een biertje kapot
  const KANS_GRAVITY = 0.10;      // moonwalk, gravity lean, valt op zijn neus, bloedneus
  const KANS_FIETS = 0.08;        // op de politiefiets, over het stuur, tanden eruit
  const KANS_HELI = 0.07;         // los daarvan: politiehelikopter met zoeklicht vliegt over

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
    <linearGradient id="rDog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c88a45"/><stop offset=".6" stop-color="#a86a2e"/><stop offset="1" stop-color="#7e4c1d"/></linearGradient>
    <linearGradient id="rHeli" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d4a8a"/><stop offset=".5" stop-color="#1c2f5e"/><stop offset="1" stop-color="#0f1a38"/></linearGradient>
    <linearGradient id="rHeliGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#bfe3ff" stop-opacity=".9"/><stop offset=".6" stop-color="#3d6a99" stop-opacity=".85"/><stop offset="1" stop-color="#1a2f4d"/></linearGradient>
    <linearGradient id="rBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6d0" stop-opacity=".55"/><stop offset=".25" stop-color="#fff6d0" stop-opacity=".16"/><stop offset="1" stop-color="#fff6d0" stop-opacity=".32"/></linearGradient>
    <radialGradient id="rSpot" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffbe8" stop-opacity=".75"/><stop offset=".6" stop-color="#fff3c4" stop-opacity=".3"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient>
    <pattern id="rDots" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#d0222c"/><circle cx="1.5" cy="1.5" r="1.1" fill="#fff"/><circle cx="4.5" cy="4.5" r="1.1" fill="#fff"/></pattern>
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
    const bang = mood === 'bang', au = mood === 'au', sip = mood === 'sip', tl = mood === 'tandloos', dr = mood === 'dronken';
    c.mouth.setAttribute('d', dr ? 'M2 6.6 Q6 8.6 9.6 5' : tl ? 'M1.5 5.2 Q6 11.5 10.2 4.8 Q6 6.6 1.5 5.2 Z' : bang ? 'M3 6 Q6 12 9 6 Q6 4.5 3 6 Z' : au ? 'M2 7.2 L5 6 L9 7.2' : sip ? 'M2.5 8 Q5.5 5.4 9 7.6' : 'M2 6 Q6 7.5 9 6');
    c.brow.setAttribute('d', bang ? 'M2 -7.5 L8 -8' : mood === 'stoer' ? 'M2 -6.5 L8 -3.8' : au ? 'M2 -4.2 L8 -3.6' : sip ? 'M2 -5 L8 -7.6' : dr ? 'M2 -5.4 L8 -5.8' : 'M2 -5.5 L8 -4.5');
    c.eyeW.setAttribute('rx', bang ? 2.6 : 0); c.eyeW.setAttribute('ry', bang ? 2.8 : 0);
    c.pupil.setAttribute('rx', bang ? 1 : au ? 1.9 : 1.4); c.pupil.setAttribute('cx', bang ? 4 : 5);
    c.pupil.setAttribute('ry', au ? .35 : sip ? .9 : 1.2); c.pupil.setAttribute('cy', sip ? -1.2 : dr ? -1.3 : -2);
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
      <g class="shorts" style="display:none">
        <path d="M-13.6 -15 L13.6 -15 L12.6 2.5 L2.2 2.5 L0 -3 L-2.2 2.5 L-12.6 2.5 Z" fill="url(#rDots)" stroke="#7a1015" stroke-width=".8"/>
        <path d="M-13.8 -16.5 L13.8 -16.5 L13.6 -13.5 L-13.6 -13.5 Z" fill="#fbfbf8" stroke="#bdbdb6" stroke-width=".6"/>
      </g>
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
      outfit: q('.outfit')[0], shorts: q('.shorts')[0], tail: q('.tail')[0], mouth: q('.mouth')[0], grin: q('.grin')[0],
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
  function drop(x, y, color, size, vx, vy) {
    const e = el('circle', { cx: x, cy: y, r: size, fill: color }, layerFx);
    fx.push({ e, x, y, vx: vx ?? -30 - Math.random() * 40, vy: vy ?? -40 - Math.random() * 50, r: size, gr: 0, life: 1.2, t: 0, kind: 'drop' });
  }

  const cops = Array.from({ length: 5 }, makeCop);
  const beers = [makeBeer(), makeBeer(), makeBeer()];
  beers[1].hz = 3.6; beers[2].hz = 3.1;
  cops.forEach((c, i) => c.hz = 2.3 + i * .11);
  cops[2].heavy = true;   // één agent met een bazooka in de wraak-scène

  // ---------- politiehond (hondenbrigade-scène) ----------
  function makeDog() {
    const root = el('g', {}, layerChars);
    const shadow = el('ellipse', { rx: 26, ry: 4, fill: '#000', opacity: .5 }, layerShadow);
    const back = el('g', { opacity: .8 }, root);
    const leg = (p, c, w) => ({ a: line({ stroke: c, 'stroke-width': w }, p), b: line({ stroke: c, 'stroke-width': w * .72 }, p),
      foot: el('ellipse', { rx: 3.6, ry: 2, fill: '#2a1c10' }, p) });
    const legs = { hb: leg(back, '#6e4219', 7.5), fb: leg(back, '#7e4c1d', 6.5) };
    const tail = el('path', { d: 'M0 0 C-8 -1 -15 4 -19 13 C-17 8 -10 3 0 3 Z', fill: '#4a2e14' }, root);
    const body = el('g', {}, root);
    body.innerHTML = `
      <path d="M-28 -33 C-29 -40 -20 -41 -10 -39 C0 -38 8 -42 16 -43 C24 -43 28 -36 26 -28 C25 -22 20 -21 14 -22 C4 -23 -6 -26 -14 -28 C-20 -26 -27 -25 -28 -33 Z" fill="url(#rDog)"/>
      <path d="M-26 -36 C-16 -41 4 -40 16 -44 L19 -38 C6 -35 -10 -33 -26 -32 Z" fill="#1e1610" opacity=".92"/>
      <ellipse cx="-20" cy="-30" rx="9" ry="8" fill="#9a5e27" opacity=".7"/>
      <ellipse cx="17" cy="-31" rx="7" ry="8.5" fill="#b77736" opacity=".6"/>
      <path d="M-5 -39.5 C3 -41 9 -42.5 15 -43.5 L18 -23 C10 -22.5 2 -23.5 -5 -25.5 Z" fill="#14234a" stroke="#0a1230" stroke-width=".8"/>
      <path d="M-4.6 -33 L16.4 -34.6 L16.8 -31.4 L-4.4 -29.6 Z" fill="#e8f22e" opacity=".9"/>
      <text x="5.8" y="-35.6" text-anchor="middle" font-family="Archivo Black, Arial, sans-serif" font-size="4.6" fill="#fff" transform="rotate(-4 5.8 -36)">POLITIE</text>
      <path d="M12 -42 C15 -50 22 -56 30 -55 L35 -47 C31 -43 27 -37 24 -29 Z" fill="url(#rDog)"/>
      <path d="M12 -42 C15 -50 22 -56 30 -55 L31 -51 C24 -51 18 -46 15 -40 Z" fill="#1e1610" opacity=".85"/>
      <path d="M14 -40 C19 -42 24 -41 27 -37" stroke="#b3261e" stroke-width="2.4" fill="none"/>`;
    const head = el('g', {}, root);
    head.innerHTML = `
      <path d="M-4 -4 L-2 -17 Q2 -14 5 -6 Z" fill="#2a1c10"/><path d="M-2 -5 L-1 -13.5 Q1.5 -11 3 -6 Z" fill="#8a5a2e"/>
      <ellipse cx="0" cy="0" rx="8.5" ry="7" fill="url(#rDog)"/>
      <path d="M-6 -5 Q0 -8 6 -4 L4 -1 Q-1 -3 -6 -1 Z" fill="#1e1610" opacity=".7"/>
      <path d="M4 -3.5 L17 -1.8 Q20 -.5 19.5 1.8 L5 3.5 Z" fill="#a86a2e"/>
      <path d="M6 -3.2 L17 -1.8 Q19.5 -.8 19.5 .8 L7 0 Z" fill="#1e1610" opacity=".9"/>
      <ellipse cx="18.8" cy="-.4" rx="2.1" ry="1.7" fill="#0b0806"/>
      <circle cx="4.2" cy="-2.6" r="1.4" fill="#1b0f06"/><circle cx="4.6" cy="-3" r=".45" fill="#fff"/>
      <g class="jaw"><path d="M4 2.5 L16 2.6 Q16.5 5.2 13.5 5.6 L5 5.4 Z" fill="#7e4c1d"/>
        <path class="tongue" d="M9 4.5 Q12 9.5 9.5 11 Q7.5 9 8 4.6 Z" fill="#e0697a"/></g>
      <g class="loot" style="display:none" transform="translate(15 4) rotate(70)">
        <path d="M-7 -2 L7 -2 L6.4 9 L1.2 9 L0 6 L-1.2 9 L-6.4 9 Z" fill="url(#rDots)" stroke="#7a1015" stroke-width=".6"/>
        <path d="M-7.2 -3 L7.2 -3 L7 -1 L-7 -1 Z" fill="#fbfbf8"/></g>`;
    legs.hf = leg(root, '#8a5424', 7.5); legs.ff = leg(root, '#9a5e27', 6.5);
    const q = s => head.querySelector(s);
    return { root, shadow, legs, tail, body, head, jaw: q('.jaw'), tongue: q('.tongue'), loot: q('.loot'),
      x: 0, dx: 0, phase: 0, hz: 2.7, hzMul: 1, brace: 0, pitch: 0, headRot: 0, bite: 0, wag: 0 };
  }
  const dog = makeDog();
  // lokaal hondpunt (lx, ly) naar wereld, met de kanteling van het lijf rond de schoft
  const dogPt = (lx, ly) => { const a = dog.pitch * R, oy = ly + 32; return [dog.x + lx * cos(a) - oy * sin(a), dog.y - 32 + lx * sin(a) + oy * cos(a)]; };
  function poseDog(dt) {
    const d = dog, prev = d.phase;
    d.phase += dt * d.hz * 2 * Math.PI * d.hzMul * (1 - .85 * d.brace);
    const p = d.phase, br = d.brace;
    const bob = (3 * Math.abs(sin(p)) - 1.5) * (1 - br);
    d.y = GROUND - bob;
    const pitch = d.pitch + 4 * sin(p) * (1 - br);
    const save = d.pitch; d.pitch = pitch;
    const tf = `translate(${d.x.toFixed(1)} ${d.y.toFixed(1)}) rotate(${pitch.toFixed(1)} 0 -32)`;
    d.body.setAttribute('transform', tf);
    // galop: voorpoten en achterpoten om en om, binnen een paar ook een beetje verschoven
    const jit = br ? 3 * sin(p * 9) : 0;
    const front = (L, off) => {
      const q = p + off, up = mix(32 * sin(q), 34 + jit, br), bend = mix(55 * Math.max(0, cos(q)), 4, br);
      const s = dogPt(17, -30), k = pt(s[0], s[1], up, 15), f = pt(k[0], k[1], up - bend, 14);
      setLine(L.a, s, k); setLine(L.b, k, f); L.foot.setAttribute('cx', (f[0] + 1.5).toFixed(1)); L.foot.setAttribute('cy', Math.min(f[1], GROUND - 1).toFixed(1));
    };
    const hind = (L, off) => {
      const q = p + Math.PI + off, up = mix(22 + 28 * sin(q), 38 + jit, br), bend = mix(58 + 28 * Math.max(0, cos(q)), 40, br);
      const s = dogPt(-21, -31), k = pt(s[0], s[1], up, 15), f = pt(k[0], k[1], up - bend, 18);
      setLine(L.a, s, k); setLine(L.b, k, f); L.foot.setAttribute('cx', (f[0] + 1.5).toFixed(1)); L.foot.setAttribute('cy', Math.min(f[1], GROUND - 1).toFixed(1));
    };
    front(d.legs.fb, .55); hind(d.legs.hb, .55); front(d.legs.ff, 0); hind(d.legs.hf, 0);
    const hp = dogPt(31, -51);
    d.head.setAttribute('transform', `translate(${hp[0].toFixed(1)} ${hp[1].toFixed(1)}) rotate(${(pitch + d.headRot + 3 * sin(p * 2) * (1 - br)).toFixed(1)})`);
    d.jaw.setAttribute('transform', `rotate(${(d.bite ? 2 : 14 + 6 * sin(p * 2)).toFixed(1)} 5 3)`);
    show(d.tongue, !d.bite);
    d.wag += dt * (d.loot.style.display === 'none' ? 9 : 20);
    const tp = dogPt(-27, -35);
    d.tail.setAttribute('transform', `translate(${tp[0].toFixed(1)} ${tp[1].toFixed(1)}) rotate(${(pitch - 10 + 18 * sin(d.wag)).toFixed(1)})`);
    d.pitch = save;
    d.shadow.setAttribute('cx', (d.x + 2).toFixed(1)); d.shadow.setAttribute('cy', GROUND + 2);
    if (Math.floor(p / Math.PI) !== Math.floor(prev / Math.PI) && br < .5) puff(d.x - 18, GROUND - 2);
    if (br > .5 && Math.random() < dt * 14) puff(d.x + 30 + Math.random() * 6, GROUND - 2);   // remmende poten schuiven
  }
  const strip = el('path', { fill: 'url(#rDots)', stroke: '#7a1015', 'stroke-width': .7 }, layerFx);
  // Agent-skin volgens jouw rang (skins.js). Onthouden, zodat hij bij opstarten meteen goed staat.
  // Testen: #skin=0 t/m #skin=7 achter de link.
  let skinLevel = -1;
  function setSkin(l) {
    l = Math.max(0, Math.min(7, l | 0));
    if (l === skinLevel || !window.kkSkins) return;
    skinLevel = l; cops.forEach(c => kkSkins.apply(c, defs, l));
  }
  const forcedSkin = (location.hash.match(/skin=(\d)/) || [])[1];
  let savedSkin = 0; try { savedSkin = +localStorage.getItem('kkSkin') || 0; } catch (e) {}
  setSkin(forcedSkin != null ? +forcedSkin : savedSkin);
  window.chaseSkin = l => { if (forcedSkin != null) return; try { localStorage.setItem('kkSkin', l); } catch (e) {} setSkin(l); };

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
      bob = 5 * Math.abs(cos(p)) - 2.5; lean = 12 + 2 * sin(2 * p) + (style === 'flee' ? 5 : 0) + (c.extraLean || 0);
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
      const g = c.reach || 0;          // bij de struikel-scène: arm helemaal vooruit gestrekt
      poseArm(c.AB, s[0] - 2, s[1], 50 * sin(p) * (1 - .6 * g) - 20 * g, 85 - 25 * sin(p), 21, 19);
      hf = poseArm(c.AF, s[0] + 2, s[1], (95 + 8 * sin(p * .5)) * (1 - g) + (78 + 4 * sin(p * 3)) * g, (-10 + 8 * sin(p)) * (1 - g) + 2 * g, 21, 19);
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
  const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  const seg = (u, a, b) => sm((u - a) / (b - a));
  const mix = (a, b, w) => a + (b - a) * w;
  const mixG = (g1, g2, w) => ({ thigh: mix(g1.thigh, g2.thigh, w), knee: mix(g1.knee, g2.knee, w), ankle: mix(g1.ankle || 0, g2.ankle || 0, w) });
  // struikelen: hoek van het glas (graden voorover) over de tijd u sinds de struikeling
  function tripLean(u, normal) {
    let a = 7 + 18 * seg(u, 0, .13);                                  // voet blijft haken, romp schiet naar voren
    const fall = Math.min(1, Math.max(0, (u - .13) / .29)); a += 63 * fall * fall;   // vallen versnelt
    a += 6 * sin(Math.PI * seg(u, .42, .58));                         // klap op de grond, veert even na
    a -= 55 * seg(u, 1.1, 1.42);                                      // op de armpjes omhoog drukken
    a -= 18 * seg(u, 1.42, 1.7);                                      // en weer vooroverleunend sprinten
    return mix(a, normal, seg(u, 1.75, 2.3));
  }
  function poseBeer(c, dt, style) {
    const tu = c.tripU;                // undefined = gewoon rennen
    const scramble = tu != null && tu > 1.05 && tu < 1.9 ? 1.9 : 1;
    const stall = tu != null && tu > .1 && tu < 1.05 ? .25 : 1;       // benen stoppen bijna als hij ligt
    const prev = c.phase; c.phase += dt * c.hz * 2 * Math.PI * scramble * stall * (c.hzMul || 1); const p = c.phase, hx = c.x;
    const bob = 3 * Math.abs(cos(p)) - 1.5, normalLean = 7 + 2 * sin(2 * p);
    const lean = tu == null ? normalLean : tripLean(tu, normalLean);
    const f = tu == null ? 0 : Math.min(1, Math.max(0, (lean - 7) / 81));   // 0 = rechtop, 1 = plat op de buik
    const hipY = mix(GROUND - c.hip - bob, GROUND - 16, f);
    if (tu == null) { poseLeg(c.LB, hx - 4, hipY, gait(p + Math.PI), c.L1, c.L2); poseLeg(c.LF, hx + 4, hipY, gait(p), c.L1, c.L2); }
    else {
      // liggend: benen achter zich, trappelen een beetje; bij opstaan weer rengang
      const kick = tu > .45 && tu < 1.1 ? 1 : 0;
      const lieB = { thigh: -78 + 6 * kick * sin(tu * 13), knee: 28 + 22 * kick * Math.max(0, sin(tu * 13)), ankle: 0 };
      const lieF = { thigh: -70 + 6 * kick * sin(tu * 13 + 2), knee: 40 + 22 * kick * Math.max(0, sin(tu * 13 + 2)), ankle: 0 };
      const hook = tu < .13 ? { thigh: -25, knee: 10, ankle: 20 } : null;   // achterste voet blijft achter de stoeprand haken
      poseLeg(c.LB, hx - 4, hipY, hook && tu < .13 ? mixG(gait(p + Math.PI), hook, seg(tu, 0, .08)) : mixG(gait(p + Math.PI), lieB, f), c.L1, c.L2);
      poseLeg(c.LF, hx + 4, hipY, mixG(gait(p), lieF, f), c.L1, c.L2);
    }
    c.body.setAttribute('transform', `translate(${hx.toFixed(1)} ${(hipY + 1).toFixed(1)}) rotate(${lean.toFixed(1)})`);
    const sh = (ox, oy) => { const l = lean * R; return [hx + ox * cos(l) - oy * sin(l), hipY + 1 + ox * sin(l) + oy * cos(l)]; };
    c.sh = sh;
    const sl = sh(-14, -34), sr = sh(14, -34);
    if (tu != null && tu < 1.75) {   // armen: opvangen, op de grond steunen, omhoog drukken
      const k = 1.5, w = seg(tu, .08, .3) * (1 - seg(tu, 1.45, 1.75));
      const braceUp = tu < .45 ? 118 : tu < 1.1 ? 28 : mix(28, 4, seg(tu, 1.1, 1.35));
      const braceFore = tu < .45 ? -25 : tu < 1.1 ? 35 : mix(35, 10, seg(tu, 1.1, 1.35));
      poseArm(c.armB, sl[0], sl[1], mix(-150 + 25 * sin(p * k), braceUp - 8, w), mix(-40 + 30 * sin(p * k + 1), braceFore, w), 10, 9);
      poseArm(c.armF, sr[0], sr[1], mix(150 + 25 * sin(p * k + 2), braceUp, w), mix(40 + 30 * sin(p * k + 3), braceFore, w), 10, 9);
    } else if (style === 'boos') {           // knuppel boven het hoofd zwaaien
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
    struikel:   { speed: 100, cops: 1, copStyle: 'run',   copMood: '',      beerStyle: 'bang',     mirror: false, talk: true },
    hond:       { speed: 100, cops: 1, copStyle: 'run',   copMood: '',      beerStyle: 'bang',     mirror: false, talk: true },
    fiets:      { speed: 115, cops: 1, copStyle: 'run',   copMood: '',      beerStyle: 'bang',     mirror: false, talk: true },
    gravity:    { speed: 72,  cops: 1, copStyle: 'moon',  copMood: '',      beerStyle: 'bang',     mirror: false, talk: true },
  };
  // struikel-scène: het achterste biertje haakt, valt plat, de agent duikt erop af en grijpt mis
  const trip = { state: 'wacht', u: 0 };
  function resetTrip() {
    trip.state = 'wacht'; trip.u = 0;
    beers.forEach(b => { b.dx = 0; b.tripU = undefined; });
    cops.forEach(c => { c.dx = 0; c.reach = 0; c.extraLean = 0; });
  }
  function updateTrip(dt) {
    const b = beers[0], c = cops[0], sp = SCENES.struikel.speed;
    if (trip.state === 'wacht') {
      if (b.x > W * .45) { trip.state = 'bezig'; trip.u = 0; beerMood(b, 'heelbang'); }
      return;
    }
    if (trip.state !== 'bezig') return;
    const u0 = trip.u; trip.u += dt; const u = trip.u;
    b.tripU = u;
    // snelheid van het biertje: remt af, ligt stil, sprint daarna harder dan de rest om bij te komen
    let vf = 1 - seg(u, .08, .45);
    if (u > 1.1) vf = mix(0, 1.9, seg(u, 1.1, 1.6));
    if (u > 1.6 && b.dx >= 0) vf = 1;
    b.dx += sp * (vf - 1) * dt;
    if (u > 1.6 && b.dx > 0) b.dx = 0;
    // agent: versnelt, strekt zijn arm met de handboeien, duikt naar de benen ... en mist
    const baseCop = c.x - c.dx;
    if (u > .35 && u < 1.25) {
      const want = b.x - 62 - baseCop, step = 170 * dt;
      c.dx += Math.max(-step, Math.min(step, want - c.dx));
    } else if (u >= 1.25) c.dx = Math.max(0, c.dx - 110 * dt);   // grijpt mis en verliest vaart
    if (u > .35) c.dx = Math.min(c.dx, b.x - 58 - baseCop);        // nooit door het biertje heen
    c.reach = seg(u, .55, .95) * (1 - seg(u, 1.35, 1.8));
    c.extraLean = 16 * seg(u, .6, 1.0) + 10 * sin(Math.PI * seg(u, 1.25, 1.75)) - 16 * seg(u, 1.4, 1.9);
    copMood(c, u > .5 && u < 1.25 ? 'stoer' : u >= 1.25 && u < 2.2 ? 'bang' : '');
    // effecten op de belangrijke momenten
    const hit = t => u0 < t && u >= t;
    if (hit(.42)) {   // klap: stof en schuim dat naar voren spat
      for (let i = 0; i < 5; i++) puff(b.x + 5 + i * 12, GROUND - 2);
      for (let i = 0; i < 9; i++) drop(b.x + 60 + Math.random() * 14, GROUND - 14 - Math.random() * 8, '#fffaf0', 1.3 + Math.random() * 1.6, 30 + Math.random() * 110, -50 - Math.random() * 90);
      for (let i = 0; i < 4; i++) drop(b.x + 50, GROUND - 10, '#f4a52a', 1.2 + Math.random(), 20 + Math.random() * 80, -30 - Math.random() * 60);
    }
    if (hit(1.12)) for (let i = 0; i < 3; i++) puff(b.x - 10 + i * 14, GROUND - 2);
    if (hit(1.25)) { const hx = c.x + 52, hy = GROUND - 118; for (let i = 0; i < 6; i++) drop(hx, hy, '#e8edf3', 1, -40 + Math.random() * 80, -60 - Math.random() * 40); }
    if (u > 2.6 && b.dx === 0 && c.dx === 0) { trip.state = 'klaar'; b.tripU = undefined; c.reach = 0; c.extraLean = 0; beerMood(b, 'bang'); copMood(c, ''); }
  }
  // hondenbrigade: de hond sprint naar het achterste biertje, bijt in zijn onderbroekje,
  // wordt een stuk meegesleurd, en houdt het kapotte broekje als buit in zijn bek
  const hond = { state: 'wacht', u: 0 };
  function resetHond() {
    hond.state = 'wacht'; hond.u = 0;
    Object.assign(dog, { dx: 0, hzMul: 1, brace: 0, pitch: 0, headRot: 0, bite: 0 });
    show(dog.loot, false); show(strip, false);
    beers.forEach(b => { b.hzMul = 1; show(b.shorts, false); });
  }
  function updateHond(dt) {
    const b = beers[0], c = cops[0], sp = SCENES.hond.speed;
    const baseDog = c.x - (c.dx || 0) + 50;
    if (hond.state === 'wacht' && b.x > W * .36) { hond.state = 'bezig'; hond.u = 0; copMood(c, 'stoer'); }
    const u0 = hond.u; if (hond.state === 'bezig') hond.u += dt; const u = hond.u;
    const hit = t => u0 < t && u >= t;
    if (hond.state === 'bezig') {
      if (u < .9) {                       // sprinten tot de snuit bij het broekje is
        dog.hzMul = 1.5;
        const want = b.x - 58 - baseDog, step = 190 * dt;
        dog.dx += Math.max(-step, Math.min(step, want - dog.dx));
        dog.headRot = mix(dog.headRot, -6, dt * 4);
      } else if (u < 2.5) {               // vastgebeten: biertje sleurt de hond mee
        if (hit(.9)) { beerMood(b, 'heelbang'); for (let i = 0; i < 3; i++) drop(b.x - 14, GROUND - 22, '#fffaf0', 1.4, -20 - Math.random() * 30, -40 - Math.random() * 40); }
        dog.bite = 1; dog.hzMul = 1;
        const pull = seg(u, .9, 1.4);
        dog.brace = pull; dog.pitch = -9 * pull;
        dog.headRot = -6 + 14 * sin(u * 34) * pull;        // kop schudden
        b.hzMul = mix(1, 2, pull);                          // pootjes rennen zich een ongeluk
        b.dx += sp * (mix(1, .42, pull) - 1) * dt;
        dog.dx = b.x - 52 - (6 + 20 * pull + 4 * sin(u * 17) * pull) - baseDog;     // broekje rekt uit
      } else {                            // RITS: broekje scheurt los
        if (hit(2.5)) {
          show(b.shorts, false); show(dog.loot, true); show(strip, false);
          const [mx, my] = dogPt(48, -48);
          for (let i = 0; i < 10; i++) drop(mx + Math.random() * 10, my, i % 2 ? '#d0222c' : '#ffffff', 1 + Math.random(), -40 + Math.random() * 100, -60 - Math.random() * 70);
          for (let i = 0; i < 4; i++) puff(dog.x + 10 + i * 8, GROUND - 2);
        }
        dog.bite = 1;
        const v = seg(u, 2.5, 2.75);
        dog.pitch = mix(-9, -24, v) * (1 - seg(u, 2.75, 3.4));         // valt op zijn kont
        dog.brace = 1 - seg(u, 2.9, 3.4);
        dog.headRot = mix(dog.headRot, -14, dt * 5);                    // trots kop omhoog met buit
        b.hzMul = 1;
        let vf = mix(1.9, 1, seg(u, 3, 3.6));
        if (b.dx >= 0) vf = 1;
        b.dx += sp * (vf - 1) * dt; if (b.dx > 0) b.dx = 0;
        dog.dx -= 30 * dt * (1 - seg(u, 2.6, 3));                       // stuitert even terug
        if (u > 2.9) { const st = 70 * dt; dog.dx += Math.max(-st, Math.min(st, -dog.dx)); }
        if (u > 3.5) beerMood(b, 'bang');
        if (u > 2.8 && u < 3) copMood(c, '');
        if (u > 3.6 && b.dx === 0 && Math.abs(dog.dx) < 1) { dog.dx = 0; dog.brace = 0; dog.pitch = 0; hond.state = 'klaar'; }
      }
    }
    dog.x = baseDog + dog.dx;
    // agent loopt nooit door de hond heen
    const baseCop = c.x - (c.dx || 0), lim = dog.x - 48 - baseCop;
    c.dx = Math.min(lim, Math.min(0, (c.dx || 0) + 70 * dt));
    poseDog(dt);
    if (hond.state === 'bezig' && u >= .9 && u < 2.5) {     // uitgerekt broekje tussen bek en biertje
      const [mx, my] = dogPt(48, -48), a = b.sh(-13, -15), z = b.sh(-12.5, 2.5);
      show(strip, true);
      strip.setAttribute('d', `M${a[0].toFixed(1)} ${a[1].toFixed(1)} Q${(mx + 4).toFixed(1)} ${(my - 3).toFixed(1)} ${mx.toFixed(1)} ${(my - 1.5).toFixed(1)} L${mx.toFixed(1)} ${(my + 2).toFixed(1)} Q${(mx + 4).toFixed(1)} ${(my + 5).toFixed(1)} ${z[0].toFixed(1)} ${z[1].toFixed(1)} Z`);
    }
  }
  // ---------- gravity lean (los van de moonwalk) ----------
  // De agent moonwalkt binnen, stopt in het midden (de biertjes rennen door), doet de
  // gravity lean, houdt hem vast, raakt in paniek, valt voorover op zijn neus, krabbelt op
  // en sjokt verdrietig terug met een dikke rode bloedneus. Testen: #scene=gravity
  const grav = { state: 'wacht', u: 0, X0: 0, th: 0, om: 0, lie: null, walk: 0, drip: 0, blood: [] };
  const gNose = el('g', { transform: 'translate(1 -84)', style: 'display:none' });
  gNose.innerHTML = `
    <path class="gstreak" d="M9.6 4 Q10.6 7.5 9.2 10.4 Q8.4 12.6 9.6 14.2 Q7 13.6 7.6 10.6 Q8.4 7.4 8 4.6 Z" fill="#9e0f18" opacity="0"/>
    <g class="gbulb" transform="translate(12 1) scale(0)">
      <path d="M-5 -6 Q1 -7.5 5.5 -2.5 Q9 2 7.6 5 Q6 7.6 1.6 7 Q-1.6 6.8 -3.6 5.2 Q-5.6 3 -5 -6 Z" fill="url(#rNose)" stroke="#b0645a" stroke-width=".7"/>
      <path d="M-1 -3.5 Q3 -3 5 0" stroke="#fff" stroke-width="1" stroke-linecap="round" fill="none" opacity=".35"/>
      <path d="M0.4 5.4 Q2.6 6.4 4.6 5.4" stroke="#8a3a32" stroke-width="1" stroke-linecap="round" fill="none"/>
    </g>`;
  defs.insertAdjacentHTML('beforeend', `<radialGradient id="rNose" cx=".6" cy=".55" r=".75"><stop offset="0" stop-color="#ec8f7e"/><stop offset=".45" stop-color="#eaa489"/><stop offset="1" stop-color="#cf8a6c"/></radialGradient>`);
  const gBulb = gNose.querySelector('.gbulb'), gStreak = gNose.querySelector('.gstreak');
  const pool = el('ellipse', { rx: 0, ry: 0, fill: '#7d0a12', opacity: .85, style: 'display:none' }, layerShadow.parentNode.insertBefore(el('g', {}), layerFx));
  const splats = pool.parentNode;
  const BLOOD = '#a3101a';
  // tijden (seconden sinds hij begint te remmen)
  const TA = .55, TB = 1.35, TC = 2.45, TD = 3.75, TE = 4.85;
  // twee-botten-IK: schouder/heup S naar doel T; dir 1 = knie naar voren, -1 = elleboog naar achter
  function ik(S, T, L1, L2, dir) {
    const dx = T[0] - S[0], dy = T[1] - S[1];
    const d = Math.max(Math.abs(L1 - L2) + .01, Math.min(L1 + L2 - .01, Math.hypot(dx, dy)));
    const at = Math.atan2(dx, dy) / R;
    const al = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)) / R;
    const be = Math.acos((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2)) / R;
    const up = at + dir * al, lo = up - dir * (180 - be);
    const m = pt(S[0], S[1], up, L1);
    return { m, e: pt(m[0], m[1], lo, L2) };
  }
  // tekent de agent in een vrije houding; x-coördinaten lokaal (voor = +x), het spiegelen doet root
  function gravRender(c, P) {
    const out = { feet: [], hands: [] };
    [[c.LB, P.legB, -2], [c.LF, P.legF, 2]].forEach(([L, s, o]) => {
      const h = [P.hx + o, P.hy];
      let k, f;
      if (s.ik) ({ m: k, e: f } = ik(h, s.ik, c.L1, c.L2, 1));
      else { k = pt(h[0], h[1], s.thigh, c.L1); f = pt(k[0], k[1], s.thigh - s.knee, c.L2); }
      setLine(L.a, h, k); setLine(L.b, k, f);
      const fy = s.clamp ? Math.min(f[1], GROUND - 1) : f[1];
      L.foot.setAttribute('transform', `translate(${f[0].toFixed(1)} ${fy.toFixed(1)}) rotate(${(s.rot || 0).toFixed(1)})`);
      out.feet.push([f[0], fy]);
    });
    const l = P.lean * R, ox = P.hx, oy = P.hy + 2;
    const W2 = (x, y) => [ox + x * cos(l) - y * sin(l), oy + x * sin(l) + y * cos(l)];
    c.body.setAttribute('transform', `translate(${ox.toFixed(1)} ${oy.toFixed(1)}) rotate(${P.lean.toFixed(1)})`);
    [[c.AB, P.armB, -2], [c.AF, P.armF, 2]].forEach(([A, s, o]) => {
      const S = W2(o, -60);
      if (s.ik) {
        const { m, e } = ik(S, s.ik, 21, 19, -1);
        setLine(A.a, S, m); setLine(A.b, m, e); A.hand.setAttribute('cx', e[0].toFixed(1)); A.hand.setAttribute('cy', e[1].toFixed(1));
        out.hands.push(e);
      } else out.hands.push(poseArm(A, S[0], S[1], s.up, s.fore, 21, 19));
    });
    out.W2 = W2; out.nose = W2(18, -83); out.eye = W2(7, -86);
    out.low = Math.max(W2(15, -44)[1], W2(13, -81)[1], W2(17, -91)[1]);   // borst, neus, klep van de pet
    show(c.cuffs, false); show(c.gun, false); show(c.bazooka, false);
    return out;
  }
  const sX = x => 2 * grav.X0 - x;                // lokaal (gespiegeld) naar scherm
  function bleed(lx, ly, vx, vy, size) {
    const e = el('circle', { r: size, fill: BLOOD }, layerFx);
    grav.blood.push({ e, x: sX(lx), y: ly, vx: -vx, vy, r: size });
  }
  function updateBlood(dt) {
    for (let i = grav.blood.length - 1; i >= 0; i--) {
      const b = grav.blood[i];
      if (b.splat != null) {           // vlekje op straat, vervaagt langzaam
        b.splat += dt; b.e.setAttribute('opacity', Math.max(0, .9 - b.splat / 9).toFixed(2));
        if (b.splat > 9) { b.e.remove(); grav.blood.splice(i, 1); }
        continue;
      }
      b.vy += 420 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.y >= GROUND + 1) {
        b.e.remove();
        b.e = el('ellipse', { cx: b.x.toFixed(1), cy: (GROUND + 1 + Math.random() * 3).toFixed(1), rx: (b.r * 1.5).toFixed(1), ry: (b.r * .45).toFixed(1), fill: '#7d0a12' }, splats);
        b.splat = 0; continue;
      }
      b.e.setAttribute('cx', b.x.toFixed(1)); b.e.setAttribute('cy', b.y.toFixed(1));
    }
  }
  function resetGrav() {
    grav.blood.forEach(b => b.e.remove()); grav.blood = [];
    Object.assign(grav, { state: 'wacht', u: 0, th: 0, om: 0, lie: null, walk: 0, drip: 0, uImp: 0, capHand: null, lastP: null });
    show(gNose, false); show(pool, false); pool.setAttribute('rx', 0);
    gBulb.setAttribute('transform', 'translate(12 1) scale(0)'); gStreak.setAttribute('opacity', 0);
  }
  // keyframes voor het opstaan (tijd na het begin van opstaan)
  function getupKeys(L) {
    const x = L.hx, G = GROUND;
    const hang = (hx, hy, lean, dx) => { const l = lean * R; return [hx + 60 * sin(l) + dx, hy + 2 - 60 * cos(l) + 37]; };
    return [
      { t: 0,   hx: x,      hy: L.hy,   lean: L.lean, fB: L.feet[0], fF: L.feet[1], rB: L.rot, rF: L.rot, hB: L.hands[0], hF: L.hands[1] },
      { t: .45, hx: x,      hy: L.hy,   lean: L.lean, fB: L.feet[0], fF: L.feet[1], rB: L.rot, rF: L.rot, hB: [x + 40, G - 3], hF: [x + 46, G - 3], arc: 1 },
      { t: 1.25, hx: x - 18, hy: G - 30, lean: 80,    fB: [x - 49, G - 4], fF: [x - 45, G - 4], rB: 62, rF: 58, hB: [x + 40, G - 3], hF: [x + 46, G - 3] },
      { t: 1.95, hx: x - 8, hy: G - 44, lean: 42,     fB: [x - 22, G - 2], fF: [x + 6, G - 2], rB: 28, rF: 0, hB: [x + 14, G - 50], hF: [x + 22, G - 52] },
      { t: 2.7, hx: x - 4,  hy: G - 61, lean: 12,     fB: [x - 7, G - 2], fF: [x - 1, G - 2], rB: 0, rF: 0, hB: hang(x - 4, G - 61, 12, -6), hF: hang(x - 4, G - 61, 12, -2) },
      { t: 3.2, hx: x - 4,  hy: G - 61, lean: 13,     fB: [x - 7, G - 2], fF: [x - 1, G - 2], rB: 0, rF: 0, hB: hang(x - 4, G - 61, 13, -6), hF: [x + 29, G - 136], nose: 1 },
      { t: 3.75, hx: x - 4, hy: G - 61, lean: 13,     fB: [x - 7, G - 2], fF: [x - 1, G - 2], rB: 0, rF: 0, hB: hang(x - 4, G - 61, 13, -6), hF: [x + 29, G - 136] },
      { t: 4.3, hx: x - 4,  hy: G - 61, lean: 12,     fB: [x - 7, G - 2], fF: [x - 1, G - 2], rB: 0, rF: 0, hB: hang(x - 4, G - 61, 12, -6), hF: [x + 40, G - 126] },
      { t: 4.8, hx: x - 4,  hy: G - 61, lean: 12,     fB: [x - 7, G - 2], fF: [x - 1, G - 2], rB: 0, rF: 0, hB: hang(x - 4, G - 61, 12, -6), hF: [x + 40, G - 126] },
      { t: 5.3, hx: x - 4,  hy: G - 61, lean: 14,     fB: [x - 7, G - 2], fF: [x - 1, G - 2], rB: 0, rF: 0, hB: hang(x - 4, G - 61, 14, -6), hF: hang(x - 4, G - 61, 14, -2) },
    ];
  }
  const mixP = (a, b, w) => [mix(a[0], b[0], w), mix(a[1], b[1], w)];
  // houding bij de gravity lean / val: tenen blijven op hun plek, lijf is een stijve plank
  function leanPose(th, roll, toeX) {
    const r = roll * R, ax = toeX - (15 * cos(r) - 2 * sin(r)), ay = GROUND + 1 - (15 * sin(r) + 2 * cos(r));
    return { hx: ax + 60 * sin(th * R), hy: ay - 60 * cos(th * R), lean: th, rot: roll };
  }
  function updateGrav(dt, c) {
    const g = grav, G = GROUND;
    const u0 = g.u; g.u += dt; const u = g.u, hit = t => u0 < t && u >= t;
    let P, out;
    if (u < TA) {                                   // moonwalk remt af, voeten komen bij elkaar
      const w = seg(u, 0, TA);
      c.x = g.Xt + 72 * (u - u * u / (2 * TA));
      g.X0 = c.x;
      c.phase += dt * c.hz * 2 * Math.PI * .6 * (1 - w);
      const p = c.phase, half = ((p / Math.PI) % 2 + 2) % 2, s = half % 1, first = half < 1;
      const slide = { thigh: -16 + 32 * (1 - s), knee: 0, ankle: 0 }, toe = { thigh: 12, knee: 40, ankle: 30 }, st = { thigh: 0, knee: 0, ankle: 0 };
      const gb = mixG(first ? slide : toe, st, w), gf = mixG(first ? toe : slide, st, w);
      const leg = gg => ({ thigh: gg.thigh, knee: gg.knee, rot: -(gg.thigh - gg.knee) * .6 + gg.ankle, clamp: 1 });
      const hx = c.x;
      P = { hx, hy: G - 62 - 1.5 * sin(2 * p) * (1 - w), lean: -3 * (1 - w), legB: leg(gb), legF: leg(gf),
        armB: { up: mix(-8 + 6 * sin(p), 3, w), fore: mix(18, 4, w) }, armF: { up: 150, fore: 75 } };
      g.lastP = P;
      if (hit(.1)) { c.body.appendChild(gNose); show(gNose, true); }
    } else if (u < TC) {             // stilstaan, pet goed zetten, dan de lean
      const x0 = g.X0, th = 45 * sm(seg(u, TB, TC));
      if (!g.capHand) g.capHand = gravRender(c, g.lastP).hands[1];
      const P0 = leanPose(th, 0, x0 + 14);
      const fl = { thigh: -th, knee: 0, rot: 0 };
      P = { ...P0, legB: fl, legF: fl, armB: { up: mix(3, -th + 4, seg(u, TA, TB)), fore: 3 }, armF: { up: 4 - th, fore: 2 } };
      if (u < TB) {                                 // hand van de pet (tikje tegen de klep) langs de borst naar beneden
        const sx = P0.hx + 2, sy = P0.hy + 2 - 60, side = [sx + 39 * sin(4 * R), sy + 39 * cos(4 * R)];
        const cap = g.capHand || side, tip = sin(Math.PI * seg(u, TA, TA + .3));
        const tgt = mixP([cap[0] + 4 * tip, cap[1] - 1.5 * tip], side, sm(seg(u, TA + .42, TB - .08)));
        P.armF = { ik: tgt };
      }
      if (hit(TA)) copMood(c, 'stoer');
      if (hit(TA)) for (let i = 0; i < 2; i++) puff(sX(x0 + 6 - i * 10), G - 2);
    } else if (u < TE) {                            // vasthouden ... en dan paniek
      const pk = seg(u, TD, TD + .25);
      g.th = 45 + 2.5 * seg(u, TD - .7, TD) + 9 * Math.pow(seg(u, TD, TE), 2.2);
      const th = g.th + .8 * sin(u * 46) * pk;
      const P0 = leanPose(th, 0, g.X0 + 14), fl = { thigh: -th, knee: 0, rot: 0 };
      const spin = (u - TD) * 360 * 2.1;            // armen maaien rond
      const side = -th + 4;
      P = { ...P0, legB: fl, legF: fl,
        armB: { up: mix(side, side + 30 + spin + 180, pk), fore: mix(3, 30, pk) },
        armF: { up: mix(side + 1, side + 30 + spin, pk), fore: mix(2, 25, pk) } };
      if (hit(TD + .05)) copMood(c, 'bang');
      if (u > TD && Math.random() < dt * 5) { const e = (gravRender(c, P)).eye; drop(sX(e[0] - 6), e[1] - 4, '#7cc6ff', 1.5, 40 * (Math.random() - .5), -50); }
      g.om = 9 * 2.2 * Math.pow(seg(u, TD, TE), 1.2) / Math.max(.1, TE - TD);
      g.spin = spin;
    } else {                                        // vallen: stijve plank kantelt om de tenen
      if (g.state === 'bezig' && !g.uImp) {
        g.om += 470 * sin(g.th * R) * dt; g.th += g.om * dt;
      }
      const roll = 78 * seg(g.th, 50, 84);
      let P0 = leanPose(g.th, roll, g.X0 + 14);
      const fl = { thigh: -g.th, knee: 0, rot: roll };
      const ui = g.uImp ? u - g.uImp : -1;
      const kick = ui >= 0 ? 48 * sin(Math.PI * seg(ui, 0, .5)) : 0, kick2 = ui >= 0 ? 40 * sin(Math.PI * seg(ui, .06, .55)) : 0;
      const twitch = ui > 1.2 && ui < 1.45 ? 22 * sin(Math.PI * seg(ui, 1.2, 1.45)) : 0;
      const fling = seg(u, TE, TE + .22), side = -g.th - 6;
      const near = a => a - 360 * Math.round((a - side) / 360);
      P = { ...P0, legB: { thigh: -g.th, knee: kick2, rot: roll + kick2 * .5 }, legF: { thigh: -g.th, knee: kick + twitch, rot: roll + (kick + twitch) * .5 },
        armB: { up: mix(near(-g.th + 34 + g.spin + 180), side - 10, fling), fore: mix(30, 8, fling) },
        armF: { up: mix(near(-g.th + 34 + g.spin), side, fling), fore: mix(25, 6, fling) } };
      if (!g.uImp) {
        out = gravRender(c, P);
        if (out.low >= G - .5) {                     // BAM: met zijn neus op de stoep
          g.uImp = u; g.thImp = g.th; g.om *= -.22;
          copMood(c, 'au');
          const n = out.nose;
          for (let i = 0; i < 6; i++) puff(sX(n[0] - 30 + i * 12), G - 2);
          for (let i = 0; i < 9; i++) bleed(n[0] + 2, n[1] - 2, 20 + Math.random() * 90, -60 - Math.random() * 110, .9 + Math.random() * 1.2);
          for (let i = 0; i < 4; i++) drop(sX(n[0] - 50 + Math.random() * 30), G - 8, '#e8edf3', 1, -40 + Math.random() * 80, -50 - Math.random() * 40);
          show(pool, true); pool.setAttribute('cx', sX(n[0] + 1).toFixed(1)); pool.setAttribute('cy', G + 1.5);
        }
      } else {                                      // stuitert na en blijft liggen
        if (g.state === 'bezig') {
          g.om += 470 * sin(g.th * R) * dt; g.th += g.om * dt;
          if (g.th >= g.thImp) { g.th = g.thImp; g.om = Math.abs(g.om) > 25 ? -g.om * .25 : 0; }
          if (ui > .7) { g.th = g.thImp; g.om = 0; }
        }
        const sc = ui < .12 ? 1.25 * seg(ui, 0, .12) : mix(1.25, 1, seg(ui, .12, .4));
        gBulb.setAttribute('transform', `translate(12 1) scale(${sc.toFixed(2)})`);
        gStreak.setAttribute('opacity', seg(ui, .3, 1.2).toFixed(2));
        pool.setAttribute('rx', (11 * seg(ui, .1, 1.8)).toFixed(1)); pool.setAttribute('ry', (2 * seg(ui, .1, 1.8)).toFixed(1));
        if (ui > 1.8 && !g.lie) {                   // houding vastleggen en opstaan
          out = gravRender(c, P);
          g.lie = { hx: P.hx, hy: P.hy, lean: P.lean, rot: roll, feet: out.feet, hands: out.hands };
          g.keys = getupKeys(g.lie); g.gu = 0; g.state = 'opstaan';
        }
      }
      if (g.state === 'opstaan') {
        g.gu += dt; const t = g.gu, K = g.keys;
        let i = 0; while (i < K.length - 2 && t > K[i + 1].t) i++;
        const a = K[i], b = K[i + 1], w = sm(Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))));
        const arc = b.arc ? -9 * sin(Math.PI * w) : 0;
        const hB = mixP(a.hB, b.hB, w), hF = mixP(a.hF, b.hF, w); hB[1] += arc; hF[1] += arc;
        P = { hx: mix(a.hx, b.hx, w), hy: mix(a.hy, b.hy, w), lean: mix(a.lean, b.lean, w),
          legB: { ik: mixP(a.fB, b.fB, w), rot: mix(a.rB, b.rB, w) }, legF: { ik: mixP(a.fF, b.fF, w), rot: mix(a.rF, b.rF, w) },
          armB: { ik: hB }, armF: { ik: hF } };
        if (t > 2.4 && t - dt <= 2.4) copMood(c, 'sip');
        if (t > 2.75 && t - dt <= 2.75) copMood(c, 'au');
        if (t > 3.6 && t - dt <= 3.6) copMood(c, 'sip');
        if (t > 1.3 && t - dt <= 1.3) for (let j = 0; j < 3; j++) puff(sX(g.lie.hx - 30 + j * 20), G - 2);
        if (t >= K[K.length - 1].t) { g.state = 'lopen'; g.wx = P.hx; g.wp = 0; g.walkT = 0; }
      }
      if (g.state === 'lopen') {                    // verdrietig weg sjokken
        g.walkT += dt; const ramp = seg(g.walkT, 0, .7), A = 13 * ramp, hz = .75;
        g.wp += dt * hz * 2 * Math.PI;
        g.wx += 4 * 60 * sin(A * R) * hz * dt;
        const leg = q => {
          const th = A * sin(q), swing = cos(q) > 0;
          const knee = swing ? 34 * Math.pow(cos(q), 2) * ramp : 3;
          const rot = swing ? -(th - knee) * .6 - 8 * ramp : Math.max(0, -th - 7) * 1.6;
          return { thigh: th, knee, rot, clamp: 1 };
        };
        const qB = g.wp + Math.PI, qF = g.wp;
        const stance = cos(qF) > 0 ? A * sin(qB) : A * sin(qF);
        const hy = G - 2 - 60 * cos(stance * R) - 1;
        const lean = 14 + 1.5 * sin(2 * g.wp);
        const l = lean * R, shx = g.wx + 60 * sin(l), shy = hy + 2 - 60 * cos(l);
        const swing = s => [shx + 37 * sin(s * R), shy + 37 * cos(s * R)];
        P = { hx: g.wx, hy, lean, legB: leg(qB), legF: leg(qF),
          armB: { ik: swing(-2 + 8 * ramp * sin(qF)) }, armF: { ik: swing(2 + 8 * ramp * sin(qB)) } };
        if (Math.random() < dt * .45) { const e = gravRender(c, P).eye; drop(sX(e[0]), e[1] + 2, '#9fd4ff', 1.3, 0, 10); }
        if (sX(g.wx) < -80) g.state = 'klaar';
      }
      // neus blijft druppelen zodra hij overeind komt
      if (g.lie && (g.state === 'lopen' || g.gu > 1.6)) {
        g.drip -= dt;
        if (g.drip <= 0) { g.drip = .28 + Math.random() * .35; const n = (out || gravRender(c, P)).nose; bleed(n[0] - 2, n[1] + 4, -5 + Math.random() * 10, 10, .9 + Math.random() * .6); }
      }
    }
    out = gravRender(c, P);
    c.root.setAttribute('transform', `matrix(-1 0 0 1 ${(2 * g.X0).toFixed(1)} 0)`);
    // schaduw: ligt onder het hele lijf
    const xs = [P.hx, out.feet[0][0], out.feet[1][0], out.W2(0, -95)[0]], lo = Math.min(...xs), hi = Math.max(...xs);
    c.shadow.setAttribute('cx', sX((lo + hi) / 2).toFixed(1)); c.shadow.setAttribute('cy', GROUND + 2);
    c.shadow.setAttribute('rx', (16 + (hi - lo) / 2).toFixed(1));
    updateBlood(dt);
  }
  // ---------- agent op de politiefiets (zeldzaam) ----------
  // De agent fietst achter de biertjes aan, maar ze zijn hem te snel af. Als ze uit beeld zijn
  // knalt zijn voorwiel tegen een losse stoeptegel: hij vliegt over het stuur, valt op zijn bek,
  // zijn tanden vliegen eruit, hij krabbelt op en loopt tandeloos verder. Testen: #scene=fiets
  const BR = 17;                                   // wielstraal
  function makeBike() {
    const g = el('g', { style: 'display:none' });
    const wheel = cx => `<g transform="translate(${cx} -17)">
        <circle r="17" fill="none" stroke="#101010" stroke-width="3.4"/>
        <circle r="15.2" fill="none" stroke="#9aa1ab" stroke-width="1.1"/>
        <g class="spk" stroke="#c9ced6" stroke-width=".55">${Array.from({ length: 9 }, (_, i) => { const a = i * 40 * R; return `<line x1="0" y1="0" x2="${(15 * cos(a)).toFixed(1)}" y2="${(15 * sin(a)).toFixed(1)}"/>`; }).join('')}
          <line x1="-15" y1="0" x2="15" y2="0" stroke-width=".55"/></g>
        <circle r="2.2" fill="#5a616b" stroke="#2a2e34" stroke-width=".6"/></g>`;
    g.innerHTML = `
      ${wheel(-30)}${wheel(30)}
      <path d="M-30 -17 L0 -15 L-14 -52 Z M0 -15 L24 -50 M-14 -48 L23 -46" fill="none" stroke="#1c2f5e" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M-14 -48 L23 -46" stroke="#e8f22e" stroke-width="1" stroke-dasharray="3 3"/>
      <path d="M24 -50 L30 -17" stroke="#1c2f5e" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M-30 -17 L-36 -26 L-20 -29" stroke="#2a2e34" stroke-width="1.4" fill="none"/>
      <g transform="translate(-37 -40)">
        <rect x="-8" y="-7" width="17" height="15" rx="2" fill="#f4f4f0" stroke="#9aa1ab" stroke-width=".7"/>
        <rect x="-8" y="1" width="17" height="4" fill="url(#rStripe)"/>
        <text x=".5" y="-1.2" text-anchor="middle" font-family="Archivo Black, Arial, sans-serif" font-size="3.6" fill="#1c2f5e">POLITIE</text></g>
      <path d="M-36 -33 L-22 -31" stroke="#2a2e34" stroke-width="1.6"/>
      <path d="M24 -50 L25 -58 Q25 -61 21 -61 L19 -61" stroke="#2a2e34" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <rect x="17" y="-62.4" width="5" height="2.8" rx="1.2" fill="#111"/>
      <circle cx="26" cy="-56" r="1.6" fill="#c9ced6"/>
      <path d="M27 -52 L31 -51 L31 -48 L27 -49 Z" fill="#2a2e34"/><circle cx="31" cy="-49.5" r="1.3" fill="#fffbe0"/>
      <path d="M-14 -52 L-14 -55" stroke="#2a2e34" stroke-width="2"/>
      <path d="M-22 -56.5 Q-15 -59 -7 -56.5 Q-14 -54 -22 -56.5 Z" fill="#111" stroke="#333" stroke-width=".5"/>
      <g class="crank"><line x1="0" y1="0" x2="9" y2="0" stroke="#5a616b" stroke-width="1.8" stroke-linecap="round"/>
        <line x1="0" y1="0" x2="-9" y2="0" stroke="#3a3f47" stroke-width="1.8" stroke-linecap="round"/></g>
      <circle cx="0" cy="-15" r="3.6" fill="none" stroke="#5a616b" stroke-width="1.2"/>`;
    const q = s => g.querySelectorAll(s);
    return { g, spokes: [...q('.spk')], crank: q('.crank')[0], x: 0, phi: 0, lift: 0, ang: 0 };
  }
  const bike = makeBike();
  const bikeShadow = el('ellipse', { rx: 40, ry: 4, fill: '#000', opacity: .45, style: 'display:none' }, layerShadow);
  const tegel = el('g', { style: 'display:none' }, layerFx);
  tegel.innerHTML = `<path d="M-7 0 L-6 -5 L6 -6.5 L8 0 Z" fill="#7d746a" stroke="#3a342e" stroke-width=".8"/><path d="M-5 -4.4 L5 -5.6" stroke="#a59a8c" stroke-width=".8"/>`;
  const gGap = el('g', { transform: 'translate(1 -84)', style: 'display:none' });
  gGap.innerHTML = `<rect x="6.4" y="5.5" width="1.7" height="2" rx=".4" fill="#fffdf3"/>`;
  const TOOTH = 'M-1.6 -2 Q0 -2.8 1.6 -2 L1.3 1.6 Q.8 2.6 .4 1.2 L0 .6 L-.4 1.2 Q-.8 2.6 -1.3 1.6 Z';
  const fiets = { state: 'uit', u: 0, teeth: [] };
  // wereldpunt van een fietspunt (lokaal t.o.v. de grond onder de trapas)
  function bikePt(lx, ly) {
    const a = bike.phi * R, px = 30, py = -17;       // kantelt om de voornaaf
    const dx = lx - px, dy = ly - py;
    return [bike.x + px + dx * cos(a) - dy * sin(a), GROUND - bike.lift + py + dx * sin(a) + dy * cos(a)];
  }
  function drawBike() {
    const a = bike.phi;
    bike.g.setAttribute('transform', (bike.dir < 0 ? `matrix(-1 0 0 1 ${(2 * bike.x).toFixed(1)} 0) ` : '') + `translate(${bike.x.toFixed(1)} ${(GROUND - bike.lift).toFixed(1)}) rotate(${a.toFixed(1)} 30 -17)`);
    bike.spokes[0].setAttribute('transform', `rotate(${(bike.ang / R % 360).toFixed(1)})`);
    bike.spokes[1].setAttribute('transform', `rotate(${((bike.front ?? bike.ang) / R % 360).toFixed(1)})`);
    bike.crank.setAttribute('transform', `translate(0 -15) rotate(${(bike.ang / R * .55 % 360).toFixed(1)})`);
    const xs = [bikePt(-47, 0)[0], bikePt(47, 0)[0]];
    bikeShadow.setAttribute('cx', ((xs[0] + xs[1]) / 2).toFixed(1)); bikeShadow.setAttribute('cy', GROUND + 2);
    bikeShadow.setAttribute('rx', (Math.abs(xs[1] - xs[0]) / 2).toFixed(1));
  }
  // dronken gezicht: rode wangen en neus, hangende oogleden
  const gDrunk = el('g', { transform: 'translate(1 -84)', style: 'display:none' });
  gDrunk.innerHTML = `
    <ellipse cx="2.5" cy="3" rx="4.2" ry="2.6" fill="#e0504a" opacity=".42"/>
    <ellipse cx="10.4" cy="1.6" rx="2.4" ry="2" fill="#e0504a" opacity=".45"/>
    <path class="lid" d="M2 -4.4 Q5 -5.6 8.2 -4.2 L8.2 -1.7 Q5 -2.7 2 -1.8 Z" fill="#e6b08c"/>`;
  function resetFiets() {
    fiets.teeth.forEach(t => t.e.remove()); fiets.teeth = [];
    if (fiets.thiefB) { fiets.thiefB.root.setAttribute('transform', ''); fiets.thiefB.hzMul = 1; }
    Object.assign(fiets, { state: 'uit', u: 0, lie: null, thief: null, thiefB: null, chase: null });
    show(bike.g, false); show(bikeShadow, false); show(tegel, false); show(gGap, false); show(gDrunk, false);
    Object.assign(bike, { phi: 0, om: 0, lift: 0, ang: 0, front: null, sc: 1, dir: 1 });
  }
  function startFiets(c) {
    resetFiets();
    fiets.state = 'fietsen'; fiets.t = 0; fiets.slip = 2.5 + Math.random();
    c.root.insertBefore(bike.g, c.body); c.body.appendChild(gGap); c.body.appendChild(gDrunk);
    show(bike.g, true); show(bikeShadow, true); show(tegel, true); show(gDrunk, true);
    copMood(c, 'dronken');
    fiets.stone = Math.max(W * .48, 190);
    tegel.setAttribute('transform', `translate(${fiets.stone} ${GROUND - 1})`);
    bike.x = c.x; fiets.v = 60;
  }
  // diepte: dronken slingeren (iets dichterbij/verder weg) als schaal rond het grondpunt
  const depth = (x, s) => Math.abs(s - 1) < .002 ? '' : `translate(${x.toFixed(1)} ${GROUND}) scale(${s.toFixed(3)}) translate(${(-x).toFixed(1)} ${-GROUND})`;
  function lieDown(c, P, out) {      // houding liggend vastleggen voor het opstaan
    fiets.lie = { hx: P.hx, hy: P.hy, lean: P.lean, rot: 70, feet: out.feet, hands: out.hands };
    fiets.keys = getupKeys(fiets.lie); fiets.gu = 0; fiets.state = 'opstaan';
  }
  function updateTeeth(dt) {
    for (const t of fiets.teeth) {
      if (t.rest) continue;
      t.vy += 545 * dt; t.x += t.vx * dt; t.y += t.vy * dt; t.a += t.spin * dt;
      if (t.y >= GROUND - 1) {
        t.y = GROUND - 1;
        if (Math.abs(t.vy) < 40) { t.rest = 1; t.a = 90 * Math.round(t.a / 90) + 8; }
        else { t.vy *= -.38; t.vx *= .55; t.spin *= -.5; }
      }
      t.e.setAttribute('transform', `translate(${t.x.toFixed(1)} ${t.y.toFixed(1)}) rotate(${t.a.toFixed(0)}) scale(1.35)`);
    }
  }
  // fiets steigert om de voornaaf en valt weer terug op zijn wielen (zwaartepunt achter de naaf)
  function bikePhysics(dt) {
    const a = bike.phi * R, dx = -35, dy = -13;
    const cx = dx * cos(a) - dy * sin(a);                 // horizontale arm van het zwaartepunt
    bike.om += 545 / 37.3 * (cx / 37.3) * 1.4 * dt / R * R;
    bike.phi += bike.om * dt / R;
    if (bike.phi < 0) { bike.phi = 0; bike.om = Math.abs(bike.om) > .8 ? -bike.om * .28 : 0; if (Math.abs(bike.om) > .3) for (let i = 0; i < 2; i++) puff(bike.x - 30 + i * 60, GROUND - 2); }
  }
  // biertje op de gestolen fiets: staat op de trappers (te klein voor het zadel), één hand aan het stuur
  function poseThief(b, dt) {
    const ca = bike.ang * .55, pedal = k => { const a = ca + k * Math.PI; return [bike.x + 9 * cos(a), GROUND - 15 + 9 * sin(a)]; };
    const pB = pedal(1), pF = pedal(0);
    const hx = bike.x + 1, hy = GROUND - 33 + 1.5 * sin(2 * ca), lean = 8 + 2 * sin(2 * ca);
    const leg = (L, o, p) => { const h = [hx + o, hy]; const { m, e } = ik(h, [p[0], p[1] - 1.5], b.L1, b.L2, 1); setLine(L.a, h, m); setLine(L.b, m, e); L.foot.setAttribute('transform', `translate(${e[0].toFixed(1)} ${e[1].toFixed(1)})`); };
    leg(b.LB, -4, pB); leg(b.LF, 4, pF);
    b.body.setAttribute('transform', `translate(${hx.toFixed(1)} ${(hy + 1).toFixed(1)}) rotate(${lean.toFixed(1)})`);
    const l = lean * R, sh = (ox, oy) => [hx + ox * cos(l) - oy * sin(l), hy + 1 + ox * sin(l) + oy * cos(l)];
    b.sh = sh;
    const sr = sh(14, -34), sl = sh(-14, -34);
    { const { m, e } = ik(sr, [bike.x + 20, GROUND - 62], 10, 9, -1); setLine(b.armF.a, sr, m); setLine(b.armF.b, m, e); }
    poseArm(b.armB, sl[0], sl[1], 175 + 25 * sin(fiets.t * 9), 30 + 25 * sin(fiets.t * 9 + 1), 10, 9);   // zwaait triomfantelijk
    for (const bb of b.bubbles) { bb.y -= bb.v * dt; if (bb.y < -56) { bb.y = 0; bb.x = -10 + Math.random() * 20; } bb.e.setAttribute('cx', bb.x.toFixed(1)); bb.e.setAttribute('cy', bb.y.toFixed(1)); }
    b.shadow.setAttribute('cx', (hx + 3).toFixed(1));
  }
  function updateFiets(dt, c) {
    const f = fiets, G = GROUND;
    let P;
    f.t += dt;
    if (f.state === 'fietsen') {                          // dronken fietsen
      const t = f.t;
      const beerLeft = (W + 30 - Math.min(...beers.map(b => b.x))) / SCENES.fiets.speed, copLeft = f.stone - 47 - bike.x;
      const want = beerLeft > .05 ? Math.min(85, Math.max(20, copLeft / beerLeft)) : 85;
      f.v = mix(f.v, want, Math.min(1, dt * 2));
      const v = f.v * (1 + .3 * sin(t * 1.7) + .12 * sin(t * 4.1));      // trapt ongelijk door
      bike.x += v * dt; bike.ang += v * dt / BR;
      bike.sc = 1 + .03 * sin(t * 1.15) + .012 * sin(t * 2.9);           // slingert naar en van je af
      const ca = bike.ang * .55;
      const hic = Math.max(0, 1 - Math.abs((t % 2.7) - 1.3) * 9);        // hik: schokje omhoog
      const sway = 7 * sin(t * .95) + 3 * sin(t * 2.3);
      const pedal = k => { const a = ca + k * Math.PI; return [bike.x + 9 * cos(a), G - 15 + 9 * sin(a)]; };
      const pB = pedal(1), pF = pedal(0);
      const slipW = t > f.slip && t < f.slip + .9 ? sin(Math.PI * (t - f.slip) / .9) : 0;
      if (t > f.slip + .9) f.slip = t + 2.2 + Math.random() * 1.6;
      const fF = mixP([pF[0] - 2, pF[1] - 2.5], [bike.x + 6, G - 3], slipW);   // voet glipt van de trapper en sleept even
      P = { hx: bike.x - 15, hy: G - 59 - .8 * sin(2 * ca) - 3 * hic, lean: 36 + sway,
        legB: { ik: [pB[0] - 2, pB[1] - 2.5], rot: 8 * sin(ca + Math.PI) }, legF: { ik: fF, rot: mix(8 * sin(ca), -10, slipW) },
        armB: { ik: [bike.x + 19, G - 62] }, armF: sway > 6 ? { ik: [bike.x + 21 + (sway - 6) * 2, G - 61.5 - (sway - 6) * 3] } : { ik: [bike.x + 21, G - 61.5] } };
      if (slipW > .5 && Math.random() < dt * 20) puff(bike.x + 8, G - 2);
      if (bike.x + 30 + BR >= f.stone - 5) {          // voorwiel tegen de losse tegel
        f.state = 'vliegen'; f.u = 0;
        Object.assign(f, { hx: P.hx, hy: P.hy, lean: P.lean, vx: v * 1.1 + 55, vy: -95, om: 95, bx0: bike.x });
        bike.om = 4.2; bike.front = bike.ang;
        copMood(c, 'bang');
        for (let i = 0; i < 3; i++) puff(f.stone + i * 6, G - 2);
      }
    } else {
      f.u += dt;
      if (!f.thief || f.thief.state === 'komt') {
        bikePhysics(dt);
        if (f.u < .35) bike.x += mix(f.v, 0, seg(f.u, 0, .35)) * dt * .3;
        bike.ang += dt * mix(4, 0, seg(f.u, 0, 3));
      }
      bike.sc = mix(bike.sc, 1, Math.min(1, dt * 3));
    }
    if (f.state === 'vliegen') {                        // over het stuur, voorover
      f.vy += 545 * dt; f.hx += f.vx * dt; f.hy += f.vy * dt;
      f.lean = Math.min(88, f.lean + f.om * dt); if (f.lean > 70) f.om = Math.max(30, f.om - 200 * dt);
      const tuck = seg(f.u, 0, .25);
      P = { hx: f.hx, hy: f.hy, lean: f.lean,
        legB: { thigh: -f.lean + 40 * tuck, knee: 55 * tuck, rot: 20 }, legF: { thigh: -f.lean + 25 * tuck, knee: 40 * tuck, rot: 20 },
        armB: { up: mix(20, 80, tuck) + 15 * sin(f.u * 14), fore: 30 }, armF: { up: mix(25, 95, tuck) + 15 * sin(f.u * 14 + 2), fore: 25 } };
      const out = gravRender(c, P);
      if (out.low >= G - .5 && f.vy > 0) {               // met zijn bek op de klinkers
        f.hy -= out.low - (G - .5);
        f.state = 'glijden'; f.uImp = f.u; f.vx *= .6;
        copMood(c, 'au'); show(gDrunk, false);
        const m = out.W2(9, -79);
        for (let i = 0; i < 5; i++) {
          const e = el('path', { d: TOOTH, fill: '#fffdf3', stroke: '#b9b3a4', 'stroke-width': .4 }, layerFx);
          f.teeth.push({ e, x: m[0], y: m[1] - 2, vx: 30 + Math.random() * 110, vy: -100 - Math.random() * 110, a: Math.random() * 360, spin: (Math.random() < .5 ? -1 : 1) * (500 + Math.random() * 700) });
        }
        for (let i = 0; i < 5; i++) drop(m[0], m[1], '#a3101a', 1 + Math.random() * .8, 30 + Math.random() * 70, -60 - Math.random() * 80);
        for (let i = 0; i < 6; i++) puff(m[0] - 40 + i * 12, G - 2);
      }
    }
    if (f.state === 'glijden') {
      const ui = f.u - f.uImp;
      f.vx = Math.max(0, f.vx - 380 * dt); f.hx += f.vx * dt;
      f.lean = mix(f.lean, 86, Math.min(1, dt * 10));
      const kick = 46 * sin(Math.PI * seg(ui, .05, .55)), kick2 = 38 * sin(Math.PI * seg(ui, .1, .6));
      const relax = seg(ui, 0, .3);
      P = { hx: f.hx, hy: f.hy, lean: f.lean,
        legB: { thigh: -f.lean + 40 * (1 - relax), knee: mix(55, 0, relax) + kick2, rot: 60 }, legF: { thigh: -f.lean + 25 * (1 - relax), knee: mix(40, 0, relax) + kick, rot: 60 },
        armB: { up: mix(80, -f.lean - 10, relax), fore: mix(30, 8, relax) }, armF: { up: mix(95, -f.lean - 4, relax), fore: mix(25, 6, relax) } };
      let out = gravRender(c, P);
      f.hy -= out.low - (G - .5); P.hy = f.hy;
      if (Math.random() < dt * 30 && f.vx > 20) puff(out.W2(14, -60)[0], G - 2);
      if (ui > 1.9) { out = gravRender(c, P); lieDown(c, P, out); }
    }
    if (f.state === 'opstaan') {
      f.gu += dt; const t = f.gu, K = f.keys;
      let i = 0; while (i < K.length - 2 && t > K[i + 1].t) i++;
      const a = K[i], b = K[i + 1], w = sm(Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))));
      const arc = b.arc ? -9 * sin(Math.PI * w) : 0;
      const hB = mixP(a.hB, b.hB, w), hF = mixP(a.hF, b.hF, w); hB[1] += arc; hF[1] += arc;
      P = { hx: mix(a.hx, b.hx, w), hy: mix(a.hy, b.hy, w), lean: mix(a.lean, b.lean, w),
        legB: { ik: mixP(a.fB, b.fB, w), rot: mix(a.rB, b.rB, w) }, legF: { ik: mixP(a.fF, b.fF, w), rot: mix(a.rF, b.rF, w) },
        armB: { ik: hB }, armF: { ik: hF } };
      if (t > 2.4 && t - dt <= 2.4) copMood(c, 'sip');
      if (t > 2.75 && t - dt <= 2.75) copMood(c, 'au');
      if (t > 3.75 && t - dt <= 3.75) { copMood(c, 'tandloos'); show(gGap, true); }
      if (t > 1.3 && t - dt <= 1.3) for (let j = 0; j < 3; j++) puff(f.lie.hx - 30 + j * 20, G - 2);
      if (f.thief && f.thief.state === 'komt' && f.thief.x < f.lie.hx + 140 && c.mood !== 'bang') copMood(c, 'bang');
      if (t > 2.2 && !f.thief) { f.thiefB = beers[1]; f.thief = { state: 'komt', x: W + 40, t: 0 }; beerMood(f.thiefB, 'boos'); show(f.thiefB.club, false); }
      if (f.thief && f.thief.state === 'rijdt' && f.thief.t > .35 && t > 4.2) { f.state = 'achterna'; f.cv = 0; f.cx = f.lastHx; copMood(c, 'stoer'); show(gGap, true); }
    }
    // het biertje: rent terug, springt op de fiets en fietst weg
    const th = f.thief;
    if (th) {
      th.t += dt;
      const b = f.thiefB;
      if (th.state === 'komt') {
        const stop = bike.x + 26;
        th.x = Math.max(stop, th.x - 150 * dt);
        if (th.x === stop) { th.state = 'stapt'; th.t = 0; for (let i = 0; i < 3; i++) puff(th.x + 6, G - 2); }
      } else if (th.state === 'stapt' && th.t > .55) { th.state = 'rijdt'; th.t = 0; th.v = 0; }
      if (th.state === 'stapt' && th.t > .3 && bike.dir > 0) { bike.dir = -1; layerChars.insertBefore(bike.g, b.root); }   // fiets omgedraaid
      if (th.state === 'rijdt') { th.v = Math.min(110, th.v + 110 * dt); bike.x -= th.v * dt; bike.ang += th.v * dt / BR; }
    }
    if (f.state === 'achterna') {                           // tandeloos, woest erachteraan
      f.cv = Math.min(120, f.cv + 150 * dt);
      f.cx -= f.cv * dt; c.x = f.cx;
      c.extraLean = 4;
      if (c.x < -70 && bike.x < -80) f.state = 'klaar';
    }
    if (f.state !== 'achterna' && f.state !== 'klaar') {
      const out = gravRender(c, P);
      c.x = P.hx; f.lastHx = P.hx;
      c.root.setAttribute('transform', depth(bike.x, bike.sc));
      const xs = [P.hx, out.feet[0][0], out.feet[1][0], out.W2(0, -95)[0]], lo = Math.min(...xs), hi = Math.max(...xs);
      c.shadow.setAttribute('cx', ((lo + hi) / 2).toFixed(1)); c.shadow.setAttribute('cy', GROUND + 2);
      c.shadow.setAttribute('rx', (16 + (hi - lo) / 2).toFixed(1));
    } else {
      // bike hangt in de cop-root; die wordt door poseCop niet getransformeerd
      poseCop(c, dt, 'run');
      c.root.setAttribute('transform', `matrix(-1 0 0 1 ${(2 * c.x).toFixed(1)} 0)`);
    }
    drawBike(); updateTeeth(dt);
    if (bike.sc !== 1) bike.g.setAttribute('transform', depth(bike.x, bike.sc) + ' ' + bike.g.getAttribute('transform'));
  }
  // na updateFiets: biertje op zijn plek zetten (layout zet hem anders terug in de groep)
  function placeThief(b, dt) {
    const th = fiets.thief;
    b.x = th.state === 'komt' ? th.x : th.state === 'stapt' ? mix(th.x, bike.x - 1, sm(seg(th.t, .1, .5))) : bike.x + 1;
    if (th.state === 'komt') { poseBeer(b, dt, 'bang'); b.root.setAttribute('transform', `matrix(-1 0 0 1 ${(2 * b.x).toFixed(1)} 0)`); }
    else if (th.state === 'stapt') {
      poseBeer(b, dt * .3, 'bang');
      const hop = -26 * sin(Math.PI * seg(th.t, .1, .5));
      b.root.setAttribute('transform', `translate(0 ${hop.toFixed(1)}) matrix(-1 0 0 1 ${(2 * b.x).toFixed(1)} 0)`);
    } else { poseThief(b, dt); b.root.setAttribute('transform', bike.dir < 0 ? `matrix(-1 0 0 1 ${(2 * bike.x).toFixed(1)} 0)` : ''); }
  }
  let scene = 'normaal', base = 40, T = 0, talkT = 0;
  const forced = (location.hash.match(/scene=(\w+)/) || [])[1];
  // ---------- politiehelikopter met zoeklicht (los van de scènes, heel af en toe) ----------
  // eigen laag over het hele beginscherm, zodat hij boven de knoppen kan vliegen
  const heliSky = el('svg', { 'aria-hidden': 'true', style: 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:2;overflow:visible' });
  (svg.closest('.view') || document.body).appendChild(heliSky);
  const beamG = el('g', { style: 'mix-blend-mode:screen', opacity: 0 }, heliSky);
  const beam = el('path', { fill: 'url(#rBeam)' }, beamG);
  const spot = el('ellipse', { rx: 30, ry: 6, fill: 'url(#rSpot)' }, beamG);
  const glow = el('ellipse', { rx: 30, ry: 46, fill: 'url(#rSpot)', opacity: .55 }, beamG);
  const heliG = el('g', { style: 'display:none' }, heliSky);
  heliG.innerHTML = `
    <path d="M-14 3 L-60 -1 L-60 -4.5 L-12 -3 Z" fill="url(#rHeli)"/>
    <path d="M-58 -2 L-65 -16 L-60 -16 L-53 -2 Z" fill="#1c2f5e"/>
    <path d="M-50 2 L-44 2 L-42 -1 L-49 -1 Z" fill="#1c2f5e"/>
    <g class="trotor" transform="translate(-61 -8)"><circle r="7.5" fill="#cfd6df" opacity=".18"/><line class="tb" x1="0" y1="-7.5" x2="0" y2="7.5" stroke="#d9dee5" stroke-width="1.6" opacity=".8"/></g>
    <path d="M-17 -2 C-17 -10 -7 -13 8 -13 C21 -13 30 -5 33 5 C33 14 25 16 10 16 L-12 16 C-19 16 -21 9 -17 -2 Z" fill="url(#rHeli)" stroke="#0a1228" stroke-width=".8"/>
    <path d="M-17 7 L32.5 7 L32 11 L-16.5 11 Z" fill="url(#rStripe)" opacity=".95"/>
    <text x="4" y="3.5" text-anchor="middle" font-family="Archivo Black, Arial, sans-serif" font-size="5" fill="#fff">POLITIE</text>
    <path d="M12 -10.5 C21 -10 28 -4 31 4 L15 4 Z" fill="url(#rHeliGlass)" stroke="#0a1228" stroke-width=".6"/>
    <path d="M15 -8 C20 -7 24 -4 26 -1" stroke="#fff" stroke-width="1" opacity=".55" fill="none"/>
    <rect x="-9" y="-17.5" width="22" height="5.5" rx="2.5" fill="#22386b"/>
    <rect x="1" y="-21" width="2.4" height="4" fill="#2a2e34"/>
    <ellipse class="rdisc" cx="2" cy="-21.5" rx="52" ry="2.2" fill="#cfd6df" opacity=".18"/>
    <line class="rotor" y1="-21.5" y2="-21.5" stroke="#1a1d21" stroke-width="2" stroke-linecap="round"/>
    <path d="M-10 16 L-12 21 M18 16 L20 21" stroke="#2a2e34" stroke-width="1.6"/>
    <path d="M-17 21 L27 21 Q31 21 32 18" stroke="#2a2e34" stroke-width="2" fill="none" stroke-linecap="round"/>
    <g transform="translate(24 15)"><rect x="-3" y="-1" width="6" height="4" rx="1.5" fill="#3a3f47"/><circle cx="2.5" cy="2" r="2.2" fill="#fffbe0"/></g>
    <circle class="blink" cx="2" cy="-18.5" r="1.6" fill="#ff3b30"/>
    <circle class="blink2" cx="-64" cy="-16" r="1.3" fill="#ff3b30"/>`;
  const hq = s => heliG.querySelector(s);
  const H_ROTOR = hq('.rotor'), H_TB = hq('.tb'), H_BL = hq('.blink'), H_BL2 = hq('.blink2');
  const heli = { on: false, t: 0, x: 0, y: 0, k: 0, s: 1 };
  function startHeli() {
    Object.assign(heli, { on: true, t: 0, x: -90, y: null, vx: 0, k: Math.random() < .6 ? 0 : 1, tilt: 0, out: 99, lit: 99 });
    heliG.style.display = '';
  }
  function updateHeli(dt) {
    if (!heli.on) return;
    const h = heli; h.t += dt;
    // stage-coördinaten omrekenen naar pixels op het beginscherm
    const sr = heliSky.getBoundingClientRect(), m = svg.getScreenCTM();
    if (!m || !sr.width) return;
    const SW = sr.width, toSky = (x, y) => [m.a * x + m.c * y + m.e - sr.left, m.b * x + m.d * y + m.f - sr.top];
    const mir = SCENES[scene].mirror, b = beers[h.k];
    const [bx, gy] = toSky(mir ? W - b.x : b.x, GROUND + 2), k = m.a;
    const top = toSky(0, 0)[1];
    if (h.y == null) h.y = top - 150;
    if (h.lit === 99 && bx > 25 && bx < SW - 60 && h.t > .8) h.lit = h.t;                   // biertje in beeld: licht aan
    if (h.out === 99 && (bx > SW + 5 || h.t > h.lit + 6 || h.t > 12)) h.out = h.t;          // biertje weg of tijd om: wegvliegen
    const px = h.x, leaving = h.t > h.out;
    if (!leaving) {                      // komt binnen en hangt boven het biertje
      const want = Math.max(40, Math.min(SW - 70, bx - 30));
      h.x += (want - h.x) * Math.min(1, dt * 1.3);
      h.y = mix(h.y, top - 65 + 5 * sin(h.t * 1.7), Math.min(1, dt * 1.1));
    } else { h.x += 230 * dt * seg(h.t, h.out, h.out + .8); h.y -= 40 * dt; }   // en weer weg
    h.vx = (h.x - px) / Math.max(dt, 1e-3);
    h.tilt = mix(h.tilt, Math.max(-14, Math.min(14, h.vx * .09)), Math.min(1, dt * 3));
    heliG.setAttribute('transform', `translate(${h.x.toFixed(1)} ${h.y.toFixed(1)}) rotate(${h.tilt.toFixed(1)}) scale(${h.s})`);
    const a = h.t * 50;
    H_ROTOR.setAttribute('x1', (2 - 50 * cos(a)).toFixed(1)); H_ROTOR.setAttribute('x2', (2 + 50 * cos(a)).toFixed(1));
    H_TB.setAttribute('transform', `rotate(${(h.t * 2900 % 360).toFixed(0)})`);
    const bl = (h.t % 1) < .12; H_BL.setAttribute('opacity', bl ? 1 : .15); H_BL2.setAttribute('opacity', (h.t + .5) % 1 < .12 ? 1 : .15);
    // zoeklicht: zoekt eerst heen en weer, dan vast op het biertje
    const on = seg(h.t, h.lit, h.lit + .4) * (1 - seg(h.t, h.out - .3, h.out + .2));
    beamG.setAttribute('opacity', (on * (.92 + .08 * sin(h.t * 23))).toFixed(2));
    if (on > 0) {
      const tl = h.tilt * R, lx = h.x + h.s * (24 * cos(tl) - 17 * sin(tl)), ly = h.y + h.s * (24 * sin(tl) + 17 * cos(tl));
      const sx = bx + k * (70 * sin(h.t * 2.6) * (1 - seg(h.t, h.lit + .4, h.lit + 1.6)) + 1.5 * sin(h.t * 5));
      const sw = k * mix(34, 24, seg(h.t, h.lit + 1.2, h.lit + 2));
      beam.setAttribute('d', `M${(lx - 2).toFixed(1)} ${ly.toFixed(1)} L${(lx + 2).toFixed(1)} ${ly.toFixed(1)} L${(sx + sw).toFixed(1)} ${gy.toFixed(1)} L${(sx - sw).toFixed(1)} ${gy.toFixed(1)} Z`);
      spot.setAttribute('cx', sx.toFixed(1)); spot.setAttribute('cy', (gy - 2 * k).toFixed(1)); spot.setAttribute('rx', sw.toFixed(1)); spot.setAttribute('ry', (6 * k).toFixed(1));
      glow.setAttribute('cx', sx.toFixed(1)); glow.setAttribute('cy', (gy - 42 * k).toFixed(1)); glow.setAttribute('rx', (sw * .9).toFixed(1)); glow.setAttribute('ry', (46 * k).toFixed(1));
    }
    if (h.x > SW + 120) { h.on = false; heliG.style.display = 'none'; beamG.setAttribute('opacity', 0); }
  }

  function layout(t) {
    const s = SCENES[scene];
    if (scene === 'omgedraaid') {     // biertjes achteraan met knuppels, agent rent voorop weg
      beers[0].x = base + 10 * sin(t * 2.1);
      beers[1].x = base + 50 + 8 * sin(t * 1.7 + 1);
      beers[2].x = base + 100 + 10 * sin(t * 1.3 + 2);
      cops[0].x = base + 230 + 25 * sin(t * .9);
    } else {
      const gap = (scene === 'wraak' ? 150 : scene === 'fiets' ? 195 : 125) + 30 * sin(t * .9);
      for (let i = 0; i < 5; i++) cops[i].x = base - i * 52 + 8 * sin(t * 1.5 + i);
      beers[0].x = base + gap + 10 * sin(t * 2.1);
      beers[1].x = base + gap + 55 + 8 * sin(t * 1.7 + 1);
      beers[2].x = base + gap + 108 + 10 * sin(t * 1.3 + 2);
    }
    beers.forEach(b => b.x += b.dx || 0); cops.forEach(c => c.x += c.dx || 0);
    cops.forEach((c, i) => { const on = i < s.cops; show(c.root, on); show(c.shadow, on); });
    show(dog.root, scene === 'hond'); show(dog.shadow, scene === 'hond');
  }
  function extent() {
    const xs = [...beers.map(b => b.x), ...cops.slice(0, SCENES[scene].cops).map(c => c.x)];
    if (scene === 'hond') xs.push(cops[0].x + 50 + dog.dx);
    return [Math.min(...xs) - 60, Math.max(...xs) + 60];
  }
  function applyScene() {
    const s = SCENES[scene];
    world.setAttribute('transform', s.mirror ? `matrix(-1 0 0 1 ${W} 0)` : '');
    cops.forEach(c => copMood(c, s.copMood));
    beers.forEach(b => { beerMood(b, s.beerStyle); b.outfitOn = !!s.outfit; show(b.outfit, b.outfitOn); show(b.tail, b.outfitOn); });
    talkT = 0;
    resetTrip(); resetHond(); resetGrav(); resetFiets();
    if (scene === 'hond') show(beers[0].shorts, true);
  }
  function nextScene() {
    if (forced && /herhaal/.test(location.hash)) scene = forced;   // preview: steeds dezelfde scène
    else if (scene === 'omgedraaid') scene = 'wraak';
    else {
      const r = Math.random();
      scene = r < KANS_OMGEDRAAID ? 'omgedraaid'
        : r < KANS_OMGEDRAAID + KANS_STRUIKEL ? 'struikel'
        : r < KANS_OMGEDRAAID + KANS_STRUIKEL + KANS_HOND ? 'hond'
        : r < KANS_OMGEDRAAID + KANS_STRUIKEL + KANS_HOND + KANS_SJAAL ? 'sjaal'
        : r < KANS_OMGEDRAAID + KANS_STRUIKEL + KANS_HOND + KANS_SJAAL + KANS_MOONWALK ? 'moonwalk'
        : r < KANS_OMGEDRAAID + KANS_STRUIKEL + KANS_HOND + KANS_SJAAL + KANS_MOONWALK + KANS_GRAVITY ? 'gravity'
        : r < KANS_OMGEDRAAID + KANS_STRUIKEL + KANS_HOND + KANS_SJAAL + KANS_MOONWALK + KANS_GRAVITY + KANS_FIETS ? 'fiets' : 'normaal';
    }
    applyScene();
    base = 0; layout(T); base = -extent()[1];   // start net links buiten beeld
    if (!heli.on && scene !== 'omgedraaid' && Math.random() < KANS_HELI) startHeli();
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
    if (scene === 'struikel') updateTrip(dt);
    if (scene === 'gravity' && grav.state === 'wacht' && cops[0].x > Math.max(W * .55, 175)) { grav.state = 'bezig'; grav.u = 0; grav.Xt = cops[0].x; }
    if (scene === 'fiets' && fiets.state === 'uit') startFiets(cops[0]);
    cops.slice(0, s.cops).forEach((c, i) => i === 0 && scene === 'gravity' && grav.state !== 'wacht' ? updateGrav(dt, c)
      : i === 0 && scene === 'fiets' ? updateFiets(dt, c) : poseCop(c, dt, s.copStyle));
    beers.forEach(b => scene === 'fiets' && fiets.thief && b === fiets.thiefB ? placeThief(b, dt) : poseBeer(b, dt, s.beerStyle));
    if (scene === 'hond') updateHond(dt);
    updateHeli(dt);
    // tekstballon boven de voorste agent
    talkT += dt;
    const ct = talkT % 8, on = s.talk && ct > 1 && ct < 3.4 && trip.state !== 'bezig' && hond.state !== 'bezig' && grav.state === 'wacht' && (scene !== 'fiets' || fiets.state === 'fietsen' && cops[0].x > 30);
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
    if (scene === 'gravity' ? grav.state === 'klaar' && Math.min(...beers.map(b => b.x)) > W + 80
      : scene === 'fiets' ? fiets.state === 'klaar' : extent()[0] > W + 20) nextScene();
  }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let last = 0, running = false;
  function loop(now) {
    frame(Math.min(.05, (now - last) / 1000)); last = now;
    if (!reduce.matches && !document.hidden) requestAnimationFrame(loop); else running = false;
  }
  function start() { if (running || reduce.matches) return; running = true; last = performance.now(); requestAnimationFrame(loop); }

  // Begin met een normale achtervolging, al in beeld.
  // Testen: zet #scene=moonwalk, #scene=gravity, #scene=fiets, #scene=sjaal, #scene=omgedraaid, #scene=wraak, #scene=struikel of #scene=hond achter de link.
  // De helikopter: #heli.
  if (forced && SCENES[forced]) scene = forced;
  resize();
  addEventListener('resize', resize);
  applyScene();
  base = scene === 'wraak' ? 260 : scene === 'hond' ? -40 : 40;
  layout(0);
  nextLine();
  if (document.fonts) document.fonts.ready.then(fitBubble);
  if (reduce.matches) frame(0); else start();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  if (/heli/.test(location.hash)) { base = -170; layout(0); startHeli(); }
  window.chaseStart = start;
  window.chaseHeli = startHeli;
  window.chaseStep = (secs, step = 1 / 60) => { for (let t = 0; t < secs; t += step) frame(step); };
})();
