// Eindscherm: nachtelijke steeg. Politieauto met zwaailichten, trotse agent die een slok neemt,
// drie biertjes in de boeien met hun gezicht naar de muur. Zelfde tekenstijl als de achtervolging.
(() => {
  const svg = document.getElementById('partyScene');
  if (!svg) return;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs = {}, parent = svg) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    parent.appendChild(e); return e;
  };
  const sin = Math.sin, cos = Math.cos, R = Math.PI / 180;
  const W = 300;
  let H = 600, GROUND = 540;

  svg.innerHTML = `<defs>
    <linearGradient id="pSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070b18"/><stop offset="1" stop-color="#151827"/></linearGradient>
    <pattern id="pBrick" width="48" height="24" patternUnits="userSpaceOnUse">
      <rect width="48" height="24" fill="#3b2119"/>
      <rect x="1" y="1" width="22" height="10" rx=".8" fill="#6f3524"/><rect x="25" y="1" width="22" height="10" rx=".8" fill="#7c3d29"/>
      <rect x="-11" y="13" width="22" height="10" rx=".8" fill="#743826"/><rect x="13" y="13" width="22" height="10" rx=".8" fill="#663020"/><rect x="37" y="13" width="22" height="10" rx=".8" fill="#743826"/>
      <rect x="3" y="2" width="9" height="3" fill="#8a4a33" opacity=".35"/><rect x="28" y="15" width="7" height="2" fill="#4f2418" opacity=".35"/>
    </pattern>
    <radialGradient id="pLampCone" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#ffd38a" stop-opacity=".55"/><stop offset=".6" stop-color="#ffb85c" stop-opacity=".12"/><stop offset="1" stop-color="#ffb85c" stop-opacity="0"/></radialGradient>
    <radialGradient id="pVig" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".65"/></radialGradient>
    <linearGradient id="pWalk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b4540"/><stop offset="1" stop-color="#2e2a27"/></linearGradient>
    <linearGradient id="pRoad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c1a1c"/><stop offset="1" stop-color="#0d0c10"/></linearGradient>
    <radialGradient id="pRed"><stop offset="0" stop-color="#ff2a2a" stop-opacity=".9"/><stop offset=".35" stop-color="#ff2a2a" stop-opacity=".35"/><stop offset="1" stop-color="#ff2a2a" stop-opacity="0"/></radialGradient>
    <radialGradient id="pBlue"><stop offset="0" stop-color="#3b7bff" stop-opacity=".95"/><stop offset=".35" stop-color="#3b7bff" stop-opacity=".38"/><stop offset="1" stop-color="#3b7bff" stop-opacity="0"/></radialGradient>
    <linearGradient id="pCar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#e3e7ec"/><stop offset="1" stop-color="#b9c0c8"/></linearGradient>
    <linearGradient id="pGlassCar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b3647"/><stop offset="1" stop-color="#0d1118"/></linearGradient>
    <pattern id="pChk" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#f2e21b"/><rect x="4" width="4" height="4" fill="#1d4fb8"/><rect y="4" width="4" height="4" fill="#1d4fb8"/><rect x="4" y="4" width="4" height="4" fill="#f2e21b"/></pattern>
    <linearGradient id="pUni" x1="0" x2="1"><stop offset="0" stop-color="#22325a"/><stop offset=".55" stop-color="#3a5290"/><stop offset="1" stop-color="#2a3d6c"/></linearGradient>
    <linearGradient id="pPants" x1="0" x2="1"><stop offset="0" stop-color="#1d2640"/><stop offset="1" stop-color="#34436e"/></linearGradient>
    <linearGradient id="pSkin" x1="0" x2="1"><stop offset="0" stop-color="#c98e6a"/><stop offset=".6" stop-color="#f0c39f"/><stop offset="1" stop-color="#d9a07c"/></linearGradient>
    <pattern id="pStripe" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#e8f22e"/><rect x="5" width="5" height="5" fill="#1d4fb8"/><rect y="5" width="5" height="5" fill="#1d4fb8"/><rect x="5" y="5" width="5" height="5" fill="#e8f22e"/></pattern>
    <linearGradient id="pBeer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7b733"/><stop offset=".6" stop-color="#e08a0b"/><stop offset="1" stop-color="#a85a04"/></linearGradient>
    <linearGradient id="pGlassHi" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".2" stop-color="#fff" stop-opacity=".45"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".85" stop-color="#fff" stop-opacity="0"/><stop offset=".92" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <linearGradient id="pFoam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf6"/><stop offset="1" stop-color="#e9dcc2"/></linearGradient>
    <clipPath id="pGlassClip"><path d="M-15 -66 C-17 -40 -13 -20 -11 0 L11 0 C13 -20 17 -40 15 -66 Z"/></clipPath>
    <filter id="pBlur3" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
    <filter id="pBlur8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>
  </defs>`;

  // ---------- decor ----------
  const sky = el('rect', { x: 0, y: 0, width: W, fill: 'url(#pSky)' });
  const wall = el('rect', { x: 0, width: W, fill: 'url(#pBrick)' });
  const wallShade = el('rect', { x: 0, width: W, fill: '#000', opacity: .25 });
  const win = el('g');
  const cone = el('path', { fill: 'url(#pLampCone)' });
  const lamp = el('g');
  const chart = el('g', { opacity: .7 });
  const walk = el('rect', { x: 0, width: W, fill: 'url(#pWalk)' });
  const curb = el('rect', { x: 0, width: W, height: 5, fill: '#5d5650' });
  const road = el('rect', { x: 0, width: W, fill: 'url(#pRoad)' });
  const puddles = el('g', { filter: 'url(#pBlur8)' });
  const car = el('g');
  const spill = el('g', { style: 'mix-blend-mode:screen' });
  const shadows = el('g', { filter: 'url(#pBlur3)' });
  const actors = el('g');
  const tape = el('g');
  const vignette = el('rect', { x: 0, y: 0, width: W, fill: 'url(#pVig)' });

  // ---------- politieauto (zijkant, neus naar links) ----------
  car.innerHTML = `
    <ellipse cx="95" cy="2" rx="96" ry="7" fill="#000" opacity=".55" filter="url(#pBlur3)"/>
    <path d="M6 -14 Q4 -32 22 -36 L52 -40 L74 -62 Q80 -66 92 -66 L140 -66 Q150 -66 156 -58 L170 -40 L182 -37 Q190 -35 190 -24 L190 -12 Q190 -6 184 -6 L8 -6 Q4 -6 6 -14 Z" fill="url(#pCar)" stroke="#8b939c" stroke-width="1"/>
    <path d="M60 -41 L78 -60 Q82 -63 90 -63 L112 -63 L112 -41 Z" fill="url(#pGlassCar)"/>
    <path d="M116 -63 L140 -63 Q147 -63 151 -57 L163 -41 L116 -41 Z" fill="url(#pGlassCar)"/>
    <path d="M66 -45 L80 -59" stroke="#fff" stroke-opacity=".25" stroke-width="3"/>
    <rect x="6" y="-30" width="184" height="9" fill="url(#pChk)"/>
    <rect x="6" y="-33" width="184" height="3" fill="#1d4fb8"/>
    <text x="104" y="-36" font-family="Archivo Black,sans-serif" font-size="8.5" fill="#1d4fb8" letter-spacing=".6">POLITIE</text>
    <path d="M112 -41 L112 -8 M60 -41 L56 -8" stroke="#9aa3ad" stroke-width=".8"/>
    <rect x="96" y="-19" width="8" height="2" rx="1" fill="#9aa3ad"/><rect x="146" y="-19" width="8" height="2" rx="1" fill="#9aa3ad"/>
    <path d="M6 -22 Q2 -22 3 -16 L10 -16 L10 -22 Z" fill="#fff6d0"/>
    <path d="M186 -26 L190 -26 L190 -18 L186 -18 Z" fill="#c0262c"/>
    <g transform="translate(40 -6)"><circle r="14" fill="#111"/><circle r="8" fill="#9aa3ad"/><circle r="3" fill="#555"/></g>
    <g transform="translate(152 -6)"><circle r="14" fill="#111"/><circle r="8" fill="#9aa3ad"/><circle r="3" fill="#555"/></g>
    <path d="M22 -6 Q24 -26 40 -26 Q56 -26 58 -6 M134 -6 Q136 -26 152 -26 Q168 -26 170 -6" fill="none" stroke="#2a2e34" stroke-width="2.4"/>
    <rect x="92" y="-72" width="52" height="7" rx="2" fill="#222"/>
    <rect class="lr" x="94" y="-71" width="22" height="5" rx="1.5" fill="#ff2a2a"/>
    <rect class="lb" x="120" y="-71" width="22" height="5" rx="1.5" fill="#3b7bff"/>
    <circle class="gr" cx="105" cy="-69" r="34" fill="url(#pRed)"/>
    <circle class="gb" cx="131" cy="-69" r="34" fill="url(#pBlue)"/>`;
  const [lr, lb, gr, gb] = ['.lr', '.lb', '.gr', '.gb'].map(s => car.querySelector(s));
  const spillR = el('ellipse', { rx: 260, ry: 200, fill: 'url(#pRed)', opacity: 0 }, spill);
  const spillB = el('ellipse', { rx: 260, ry: 200, fill: 'url(#pBlue)', opacity: 0 }, spill);
  const refR = el('ellipse', { rx: 60, ry: 10, fill: '#ff2a2a', opacity: 0 }, puddles);
  const refB = el('ellipse', { rx: 60, ry: 10, fill: '#3b7bff', opacity: 0 }, puddles);
  const refL = el('ellipse', { rx: 40, ry: 8, fill: '#ffcf7a', opacity: .25 }, puddles);

  const line = (attrs, p) => el('line', { 'stroke-linecap': 'round', ...attrs }, p);
  const setLine = (l, a, b) => { l.setAttribute('x1', a[0].toFixed(1)); l.setAttribute('y1', a[1].toFixed(1)); l.setAttribute('x2', b[0].toFixed(1)); l.setAttribute('y2', b[1].toFixed(1)); };
  // ledemaat als taps toelopende mouw: vierhoek + ronde uiteinden
  function limb(fill, p) {
    const g = el('g', { fill, stroke: '#0c1428', 'stroke-width': .9, 'paint-order': 'stroke' }, p);
    return { g, q: el('path', {}, g), c1: el('circle', { stroke: 'none' }, g), c2: el('circle', { stroke: 'none' }, g) };
  }
  function setLimb(L, a, b, wa, wb) {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
    const f = v => v.toFixed(1);
    L.q.setAttribute('d', `M${f(a[0] + nx * wa)} ${f(a[1] + ny * wa)} L${f(b[0] + nx * wb)} ${f(b[1] + ny * wb)} L${f(b[0] - nx * wb)} ${f(b[1] - ny * wb)} L${f(a[0] - nx * wa)} ${f(a[1] - ny * wa)} Z`);
    L.c1.setAttribute('cx', f(a[0])); L.c1.setAttribute('cy', f(a[1])); L.c1.setAttribute('r', wa);
    L.c2.setAttribute('cx', f(b[0])); L.c2.setAttribute('cy', f(b[1])); L.c2.setAttribute('r', wb);
  }
  function ik(S, T, L1, L2, side) {
    let dx = T[0] - S[0], dy = T[1] - S[1], d = Math.hypot(dx, dy);
    const max = L1 + L2 - .01; if (d > max) { dx *= max / d; dy *= max / d; d = max; }
    const th = Math.atan2(dx, dy), al = Math.acos(Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)));
    const a = th + side * al;
    return [[S[0] + L1 * sin(a), S[1] + L1 * cos(a)], [S[0] + dx, S[1] + dy]];
  }

  // ---------- agent (lokaal: voeten op y=0, kijkt naar rechts) ----------
  const cop = el('g', {}, actors);
  const copShadow = el('ellipse', { rx: 34, ry: 6, fill: '#000', opacity: .6 }, shadows);
  const armB = { a: limb('#1a2542', cop), b: limb('#1a2542', cop) };
  const handB = el('ellipse', { rx: 4.6, ry: 3.6, fill: '#c48f6c' }, cop);
  cop.insertAdjacentHTML('beforeend', `
    <path d="M-4 -62 L-9 -31 L-12 -2" stroke="#1a2238" stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M4 -62 L8 -31 L11 -2" stroke="url(#pPants)" stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M-24 -6 L-6 -6 Q-2 -5 -2 1 L-25 1 Q-27 -2 -24 -6 Z" fill="#0a0a0a"/>
    <path d="M5 -6 L22 -6 Q27 -4 27 1 L4 1 Z" fill="#0a0a0a"/>
    <g transform="translate(0 -60)">
      <path d="M-13 -2 C-15 -25 -16 -48 -11 -66 L13 -66 C17 -48 15 -25 12 -2 Z" fill="url(#pUni)"/>
      <path d="M-2 -66 L-1 -2" stroke="#16213d" stroke-width=".8" opacity=".7"/>
      <rect x="-14.5" y="-44" width="29" height="7" fill="url(#pStripe)" opacity=".95"/>
      <rect x="-13" y="-8" width="26" height="6" fill="#0c0c0c"/>
      <rect x="-12" y="-10" width="7" height="11" rx="2" fill="#1a1a1a"/>
      <rect x="6" y="-9" width="6" height="8" rx="1.5" fill="#222"/>
      <rect x="2" y="-62" width="8" height="10" rx="1.5" fill="#1b1b1b"/>
      <circle cx="-6" cy="-55" r="2.2" fill="#c9a227"/>
      <path d="M-11 -66 L13 -66 L11 -63 L-9 -63 Z" fill="#0f1526"/>
      <rect x="-3.5" y="-74" width="8" height="9" fill="#d9a07c"/>
    </g>`);
  const head = el('g', {}, cop);
  head.innerHTML = `
    <ellipse rx="10" ry="11.5" fill="url(#pSkin)"/>
    <path d="M8 -2 L12 2 L8 4" fill="#e3ae89" stroke="#b07a58" stroke-width=".8"/>
    <path d="M1.5 5 Q6 11.5 10.5 5 Z" fill="#6e1c12"/><path d="M2 5.2 L10 5.2 L9.6 6.6 L2.4 6.6 Z" fill="#fff"/>
    <path d="M0 3.6 Q6 1.4 11 3.6" stroke="#4a2c1a" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M3 -2 Q5.5 -4.8 8 -2" stroke="#1b1b1b" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <path d="M2 -7.2 L8.5 -7.8" stroke="#3b2a1e" stroke-width="1.4" stroke-linecap="round"/>
    <circle cx="7" cy="1.6" r="2" fill="#e88" opacity=".4"/>
    <path d="M-9 4 Q-11 0 -9 -4" stroke="#b07a58" stroke-width="1" fill="#d9a07c"/>
    <path d="M-11 -5 Q-10 -16 2 -16 Q12 -16 12 -7 L-11 -5 Z" fill="#141b2e"/>
    <path d="M3 -7.5 L17 -6 Q16 -3.5 3 -4.5 Z" fill="#0a0a0a"/>
    <rect x="-11" y="-8" width="23" height="2.5" fill="url(#pStripe)"/>
    <circle cx="0" cy="-12" r="2.3" fill="#c9a227"/>`;
  const pint = el('g', {}, cop);
  pint.innerHTML = `
    <path d="M-7 -24 C-8 -14 -6 -6 -5.5 0 L5.5 0 C6 -6 8 -14 7 -24 Z" fill="#fff" fill-opacity=".12"/>
    <g class="liq"><path d="M-6.6 -19 C-7.4 -12 -5.8 -6 -5.2 0 L5.2 0 C5.8 -6 7.4 -12 6.6 -19 Z" fill="url(#pBeer)"/></g>
    <path d="M-7.6 -24 Q-4 -29 0 -27 Q4 -30 7.6 -24 L7 -19 L-6.6 -19 Z" fill="url(#pFoam)"/>
    <path d="M-7 -24 C-8 -14 -6 -6 -5.5 0 L5.5 0 C6 -6 8 -14 7 -24" fill="url(#pGlassHi)" stroke="#fff" stroke-opacity=".55" stroke-width=".8"/>`;
  const armF = { a: limb('#3d5694', cop), b: limb('#364d86', cop) };
  const elbowShade = el('circle', { r: 4.2, fill: '#3a5290' }, cop);
  const cuffF = el('line', { stroke: '#1d2c52', 'stroke-width': 9.6, 'stroke-linecap': 'butt' }, cop);
  // hand die het glas omklemt: duim achter, vingers voor het glas
  const handF = el('g', {}, cop);
  handF.innerHTML = `
    <ellipse cx="-1" cy="0" rx="5.2" ry="4.6" fill="url(#pSkin)"/>
    <g fill="#e2ac86" stroke="#a8714f" stroke-width=".5">
      <rect x="1.5" y="-5.2" width="7.6" height="3" rx="1.5"/>
      <rect x="2" y="-2.1" width="7.8" height="3" rx="1.5"/>
      <rect x="1.8" y="1" width="7.2" height="2.9" rx="1.45"/>
      <rect x="1.2" y="3.9" width="6" height="2.6" rx="1.3"/>
    </g>`;

  // ---------- biertjes van achteren, handen in de boeien ----------
  function makePerp() {
    const g = el('g', {}, actors);
    const sh = el('ellipse', { rx: 20, ry: 4.5, fill: '#000', opacity: .6 }, shadows);
    g.innerHTML = `
      <path d="M-5 -25 L-10 -1 M5 -25 L10 -1" stroke="#e3d8c2" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M-14 -3 L-4 -3 Q-2 -2 -2 1 L-15 1 Z M4 -3 L13 -3 Q15 -2 15 1 L3 1 Z" fill="#a83a1c"/>
      <g class="bod" transform="translate(0 -24)">
        <path d="M-15 -66 C-17 -40 -13 -20 -11 0 L11 0 C13 -20 17 -40 15 -66 Z" fill="#fff" opacity=".08"/>
        <g clip-path="url(#pGlassClip)">
          <rect x="-20" y="-58" width="40" height="60" fill="url(#pBeer)"/>
          <g class="bub" fill="#fff4cf" opacity=".7"></g>
          <rect x="-20" y="-66" width="40" height="10" fill="url(#pFoam)"/>
        </g>
        <path d="M-15 -66 C-17 -40 -13 -20 -11 0 L11 0 C13 -20 17 -40 15 -66" fill="url(#pGlassHi)" stroke="#fff" stroke-opacity=".5" stroke-width="1.1"/>
        <path d="M-16 -66 Q-12 -76 -3 -73 Q3 -80 10 -74 Q17 -74 16 -66 Z" fill="url(#pFoam)" stroke="#d9c9a8" stroke-width=".8"/>
        <g fill="#fff" opacity=".5"><circle cx="-9" cy="-30" r="1"/><circle cx="8" cy="-44" r="1.1"/><circle cx="10" cy="-20" r=".8"/><circle cx="-11" cy="-50" r=".9"/></g>
        <path d="M-15 -40 Q-14 -26 -5 -22 M15 -40 Q14 -26 5 -22" stroke="#e3d8c2" stroke-width="3.2" fill="none" stroke-linecap="round"/>
        <circle cx="-5" cy="-22" r="2.6" fill="#e3d8c2"/><circle cx="5" cy="-22" r="2.6" fill="#e3d8c2"/>
        <circle cx="-5" cy="-21" r="4.6" fill="none" stroke="#dfe4ea" stroke-width="2.2"/>
        <circle cx="5" cy="-21" r="4.6" fill="none" stroke="#dfe4ea" stroke-width="2.2"/>
        <path d="M-1 -21 h2" stroke="#aab2bc" stroke-width="2.2"/>
        <circle cx="-6.5" cy="-24.5" r=".9" fill="#fff"/><circle cx="3.5" cy="-24.5" r=".9" fill="#fff"/>
      </g>`;
    const bub = g.querySelector('.bub');
    const bubbles = Array.from({ length: 9 }, () => ({ e: el('circle', { r: .6 + Math.random(), cx: 0, cy: 0 }, bub), x: -10 + Math.random() * 20, y: -Math.random() * 56, v: 8 + Math.random() * 14 }));
    return { g, sh, bubbles, ph: Math.random() * 6 };
  }
  const perps = [makePerp(), makePerp(), makePerp()];


  // ---------- Laurentius: uil met das vliegt in, landt op de lamp en proost mee ----------
  const owl = el('g', { style: 'display:none' }, actors);
  owl.innerHTML = `<defs>
    <linearGradient id="poB" x1="0" x2="1"><stop offset="0" stop-color="#5b3a22"/><stop offset=".55" stop-color="#8a5a34"/><stop offset="1" stop-color="#5f3d24"/></linearGradient>
    <radialGradient id="poC" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#f0dcb8"/><stop offset="1" stop-color="#c9a878"/></radialGradient>
    <radialGradient id="poI" cx=".4" cy=".4" r=".6"><stop offset="0" stop-color="#ffd85a"/><stop offset="1" stop-color="#e08a0b"/></radialGradient>
    <linearGradient id="poBeer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7b733"/><stop offset="1" stop-color="#c2700a"/></linearGradient>
    <linearGradient id="poW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6e4a2c"/><stop offset="1" stop-color="#3c2414"/></linearGradient>
  </defs>`;
  const owlBody = el('g', {}, owl);
  const owlWingBack = el('g', {}, owlBody);           // gespreide vleugels (vlucht) achter het lijf
  const flyWing = side => {
    const g = el('g', {}, owlWingBack);
    return { g, p: el('path', { fill: 'url(#poW)', stroke: '#2a180c', 'stroke-width': .6 }, g),
      bars: el('path', { fill: 'none', stroke: '#c9a878', 'stroke-width': .7, opacity: .55 }, g), side };
  };
  const flyL = flyWing(-1), flyR = flyWing(1);
  owlBody.insertAdjacentHTML('beforeend', `
    <path d="M17 56 C12 44 14 32 30 30 C46 32 48 44 43 56 Z" fill="url(#poB)"/>
    <path d="M22 55 C19 46 22 38 30 37 C38 38 41 46 38 55 Z" fill="url(#poC)"/>
    <g stroke="#8a6a44" stroke-width="1" fill="none" opacity=".8"><path d="M26 42 q2 2 4 0 q2 2 4 0"/><path d="M24 47 q2 2 4 0 q2 2 4 0 q2 2 4 0"/><path d="M26 52 q2 2 4 0 q2 2 4 0"/></g>
    <path d="M28.4 35.6 L31.6 35.6 L31 38.6 L29 38.6 Z" fill="#7a1418"/>`);
  const owlTie = el('g', {}, owlBody);
  owlTie.innerHTML = `<path d="M29 38.6 L31 38.6 L32.3 48.5 L30 51 L27.7 48.5 Z" fill="#a51c22"/>
    <path d="M28.4 42 L31.6 40 M28 45.5 L32 43.2 M28.3 48.6 L32.1 46.4" stroke="#e0b84a" stroke-width=".45"/>`;
  const owlFeet = el('g', {}, owlBody);
  owlFeet.innerHTML = `<path d="M24 55 l-2 4 M26 55 l0 4 M28 55 l2 4 M32 55 l-2 4 M34 55 l0 4 M36 55 l2 4" stroke="#d9a020" stroke-width="2" stroke-linecap="round"/>`;
  const owlHeadO = el('g', {}, owlBody);
  owlHeadO.innerHTML = `<path d="M15 22 L13 6 L22 14 Q30 11 38 14 L47 6 L45 22 C47 32 40 37 30 37 C20 37 13 32 15 22 Z" fill="url(#poB)"/>
    <ellipse cx="23" cy="23" rx="8" ry="8" fill="url(#poC)"/><ellipse cx="37" cy="23" rx="8" ry="8" fill="url(#poC)"/>
    <circle cx="23" cy="23" r="5.2" fill="url(#poI)"/><circle cx="37" cy="23" r="5.2" fill="url(#poI)"/>
    <circle class="pl" cx="23.5" cy="23" r="2.8" fill="#14110f"/><circle class="pr" cx="37.5" cy="23" r="2.8" fill="#14110f"/>
    <circle class="gl" cx="24.6" cy="21.8" r="1" fill="#fff"/><circle class="gl2" cx="38.6" cy="21.8" r="1" fill="#fff"/>
    <g class="lids" opacity="0"><circle cx="23" cy="23" r="5.6" fill="#e6cfa6"/><circle cx="37" cy="23" r="5.6" fill="#e6cfa6"/><path d="M18.6 22.6 Q23 26.4 27.4 22.6 M32.6 22.6 Q37 26.4 41.4 22.6" stroke="#3c2414" stroke-width="1.3" fill="none" stroke-linecap="round"/></g>
    <path d="M28 27 L32 27 L30 32 Z" fill="#e3b34a" stroke="#8a6010" stroke-width=".6"/>`;
  const oPup = [owlHeadO.querySelector('.pl'), owlHeadO.querySelector('.pr')];
  const oGlint = [owlHeadO.querySelector('.gl'), owlHeadO.querySelector('.gl2')];
  const oLids = owlHeadO.querySelector('.lids');
  // vleugels als armen (zelfde bouw als het uiltje op de knop)
  function oWing(dark) {
    const g = el('g', {}, owlBody);
    const mk = (c, w) => el('line', { stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' }, g);
    return { g, up: mk(dark, 6.2), lo: mk(dark, 4.6), f: [0, 1, 2].map(() => mk('#3c2414', 1.7)), hi: mk('#8a5a34', 1.2) };
  }
  const oWL = oWing('#4a2e1a'), oWR = oWing('#52321c');
  const oBeer = el('g', {}, owlBody);
  oBeer.innerHTML = `<path d="M-4 -12 L4 -12 L3.4 0 L-3.4 0 Z" fill="#fff" fill-opacity=".2" stroke="#fff" stroke-opacity=".85" stroke-width=".6"/>`;
  const oLiq = el('g', {}, oBeer);
  oLiq.innerHTML = `<path d="M-3.8 -10 L3.8 -10 L3.4 0 L-3.4 0 Z" fill="url(#poBeer)"/>`;
  const oFoam = el('rect', { x: -4, y: -12.6, width: 8, height: 3, rx: 1.2, fill: '#fffaf0' }, oBeer);
  const feathers = [0, 1, 2].map(() => el('path', { d: 'M0 -3 Q1.6 0 0 3 Q-1.6 0 0 -3 Z', fill: '#8a5a34', stroke: '#5b3a22', 'stroke-width': .4, opacity: 0 }, actors));
  const oS = [[19, 38], [41, 38]];
  const setL = (l, a, b) => setLine(l, a, b);
  function oArm(w, S, T, side) {
    let dx = T[0] - S[0], dy = T[1] - S[1], d = Math.hypot(dx, dy);
    const max = 20.99; if (d > max) { dx *= max / d; dy *= max / d; d = max; }
    const th = Math.atan2(dx, dy), al = Math.acos(Math.min(1, (110.25 + d * d - 110.25) / (21 * d)));
    const a1 = th + side * al, E = [S[0] + 10.5 * sin(a1), S[1] + 10.5 * cos(a1)], Hh = [S[0] + dx, S[1] + dy];
    setL(w.up, S, E); setL(w.lo, E, Hh); setL(w.hi, [S[0] + side * 1.2, S[1] + 1], [E[0] + side * .8, E[1]]);
    const a2 = Math.atan2(Hh[0] - E[0], Hh[1] - E[1]);
    w.f.forEach((l, i) => { const a = a2 + (i - 1) * .45; setL(l, Hh, [Hh[0] + 3.2 * sin(a), Hh[1] + 3.2 * cos(a)]); });
    return Hh;
  }
  // gespreide vleugel: a = slagfase (-1 omhoog .. 1 omlaag)
  function oFly(w, a, open) {
    const S = w.side < 0 ? [20, 38] : [40, 38], sd = w.side;
    if (open <= 0.01) { w.g.setAttribute('opacity', 0); return; }
    w.g.setAttribute('opacity', 1);
    const ang = (-28 + 58 * a) * R, len = 34 * open;
    const tip = [S[0] + sd * len * cos(ang), S[1] + len * sin(ang)];
    const mid = [S[0] + sd * len * .5 * cos(ang * .7), S[1] + len * .5 * sin(ang * .7) - 3];
    // achterrand met slagpennen
    let d = `M${S[0]} ${S[1] - 3} Q${mid[0].toFixed(1)} ${(mid[1] - 5).toFixed(1)} ${tip[0].toFixed(1)} ${tip[1].toFixed(1)}`;
    const n = 6;
    for (let i = 1; i <= n; i++) {
      const k = i / n, bx = tip[0] + (S[0] + sd * 2 - tip[0]) * k, by = tip[1] + (S[1] + 10 - tip[1]) * k;
      const fl = 9 * (1 - k * .5) * open, px = bx + sd * -2 + 0, py = by + fl;
      d += ` L${px.toFixed(1)} ${py.toFixed(1)} L${bx.toFixed(1)} ${(by + 1).toFixed(1)}`;
    }
    w.p.setAttribute('d', d + ' Z');
    w.bars.setAttribute('d', `M${(S[0] + (tip[0] - S[0]) * .3).toFixed(1)} ${(S[1] + (tip[1] - S[1]) * .3 + 3).toFixed(1)} L${(S[0] + (tip[0] - S[0]) * .85).toFixed(1)} ${(S[1] + (tip[1] - S[1]) * .85 + 3).toFixed(1)}`);
  }
  const lerp = (a, b, k) => a + (b - a) * k;
  const lerp2 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  let perch = [218, 200];
  const OS = 1.8;                       // schaal van de uil
  const REST_L = [18, 52], REST_R = [42, 52];
  function drawOwl(t, c) {
    // 0-1.9 s invliegen met biertje in de klauwen, landen; 1.9-2.6 bier pakken; 2.6-3.1 das rechttrekken; daarna met de agent mee
    const fly = t < 1.9 ? 1 - smooth((t - 1.45) / .45) : 0;
    const k = smooth(t / 1.9);
    const start = [W + 60, perch[1] - 230];
    const ctrl = [W + 10, perch[1] - 40];
    const u = Math.min(1, t / 1.9), e = 1 - (1 - u) * (1 - u);
    const pos = [ (1 - e) * (1 - e) * start[0] + 2 * (1 - e) * e * ctrl[0] + e * e * perch[0],
                  (1 - e) * (1 - e) * start[1] + 2 * (1 - e) * e * ctrl[1] + e * e * perch[1] ];
    const land = t > 1.9 && t < 2.35 ? sin((t - 1.9) / .45 * Math.PI) : 0;   // inveren bij de landing
    const sq = 1 - .07 * land;
    const bank = fly * (-8 + 4 * sin(t * 3));
    const bob = fly > 0 ? 4 * sin(t * 22) * fly : 0;
    owl.setAttribute('transform', `translate(${pos[0].toFixed(1)} ${(pos[1] + bob).toFixed(1)}) rotate(${bank.toFixed(1)}) scale(${OS} ${(OS * sq).toFixed(3)}) translate(-30 -59)`);
    const flap = sin(t * 22);
    oFly(flyL, flap, fly); oFly(flyR, flap, fly);
    oWL.g.setAttribute('opacity', (1 - fly).toFixed(2)); oWR.g.setAttribute('opacity', (1 - fly).toFixed(2));
    owlFeet.setAttribute('transform', fly > .5 ? 'translate(0 2)' : '');

    // armen (vleugels) en bier
    let L = REST_L, Rr = REST_R, head = 0, tilt = 0, fill = 1, beerAt = 'feet', look = [0, 0];
    if (t < 1.9) { beerAt = 'feet'; look = [-.8, .6]; }
    else if (t < 3.1) {
      const g1 = smooth((t - 1.95) / .3), g2 = smooth((t - 2.3) / .3);
      L = lerp2(lerp2(REST_L, [22, 58], g1), [14, 46], g2);
      beerAt = t < 2.25 ? 'feet' : 'L';
      head = 6 * g1 - 6 * g2;
      const tie = smooth((t - 2.55) / .2) - smooth((t - 2.95) / .2);
      Rr = lerp2(REST_R, [31.5, 40], tie);
      head += -6 * tie;
      look = [-1, .5];
    } else {
      // zelfde 7 s-ritme als de agent: proosten, samen een slok, das rechttrekken
      const toast = smooth((c - .4) / .5) - smooth((c - 1.6) / .5);
      const drink = smooth((c - 3.2) / .7) - smooth((c - 5.6) / .7);
      const tie = smooth((c - 6.0) / .25) - smooth((c - 6.55) / .25);
      L = lerp2(lerp2([14, 46], [4, 22], toast), [27, 33], drink);
      Rr = lerp2(REST_R, [31.5, 40], tie);
      tilt = 12 * toast + 76 * drink;
      head = -4 * toast + 16 * drink - 6 * tie;
      fill = c < .3 ? smooth(c / .3) : 1 - smooth((c - 3.9) / 1.6);
      beerAt = 'L';
      look = drink > .5 ? [0, 0] : [-1.2, .6];
    }
    const lh = oArm(oWL, oS[0], L, -1); oArm(oWR, oS[1], Rr, 1);
    owlHeadO.setAttribute('transform', `rotate(${head.toFixed(1)} 30 34)`);
    oPup.forEach((p, j) => { p.setAttribute('cx', ((j ? 37.5 : 23.5) + look[0]).toFixed(2)); p.setAttribute('cy', (23 + look[1]).toFixed(2)); });
    oGlint.forEach((p, j) => { p.setAttribute('cx', ((j ? 38.6 : 24.6) + look[0]).toFixed(2)); p.setAttribute('cy', (21.8 + look[1]).toFixed(2)); });
    const blink = (t % 3.7) < .12 || (c > 4.2 && c < 5.2 && t > 3) ? 1 : 0;   // knipperen, ogen dicht van genot bij de slok
    oLids.setAttribute('opacity', blink);
    oLiq.setAttribute('transform', `scale(1 ${Math.max(.02, fill).toFixed(3)})`);
    oFoam.setAttribute('opacity', fill > .15 ? 1 : 0);
    if (beerAt === 'feet') oBeer.setAttribute('transform', `translate(30 ${fly > .5 ? 70 : 59}) rotate(${(fly * 6 * sin(t * 11)).toFixed(1)} 0 -12)`);
    else oBeer.setAttribute('transform', `translate(${(lh[0] + 1).toFixed(2)} ${(lh[1] + 2).toFixed(2)}) rotate(${tilt.toFixed(1)})`);
    // een paar veertjes dwarrelen omlaag na de landing
    feathers.forEach((f, i) => {
      const ft = t - 1.95 - i * .12;
      if (ft < 0 || ft > 3) { f.setAttribute('opacity', 0); return; }
      const fx = perch[0] + (i - 1) * 16 + 10 * sin(ft * 2.6 + i), fy = perch[1] - 10 + ft * 34;
      f.setAttribute('opacity', (1 - ft / 3).toFixed(2));
      f.setAttribute('transform', `translate(${fx.toFixed(1)} ${fy.toFixed(1)}) rotate(${(50 * sin(ft * 3 + i)).toFixed(1)}) scale(1.3)`);
    });
  }
  let variant = null;

  svg.insertBefore(spill, vignette);   // zwaailicht valt ook over de figuren

  // ---------- opbouw afhankelijk van de schermverhouding ----------
  const S = 1.5;            // schaal van de figuren
  let copX, perpX = [], carX;
  function layout() {
    const r = svg.getBoundingClientRect();
    H = Math.round(Math.min(600, Math.max(300, W * r.height / Math.max(1, r.width))));
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    GROUND = H - 48;
    const wallBottom = GROUND - 22;
    sky.setAttribute('height', H);
    wall.setAttribute('y', 0); wall.setAttribute('height', wallBottom);
    wallShade.setAttribute('y', 0); wallShade.setAttribute('height', wallBottom);
    walk.setAttribute('y', wallBottom); walk.setAttribute('height', GROUND - wallBottom + 16);
    curb.setAttribute('y', GROUND + 14);
    road.setAttribute('y', GROUND + 19); road.setAttribute('height', H - GROUND);
    vignette.setAttribute('height', H);
    // lamp boven de biertjes
    const lx = 218, ly = Math.max(30, wallBottom - 250);
    perch = [lx, ly - 16];
    lamp.innerHTML = `<rect x="${lx - 3}" y="${ly - 16}" width="6" height="16" fill="#1a1a1a"/><path d="M${lx - 14} ${ly} L${lx + 14} ${ly} L${lx + 9} ${ly + 8} L${lx - 9} ${ly + 8} Z" fill="#222"/><ellipse cx="${lx}" cy="${ly + 8}" rx="9" ry="2.4" fill="#ffe7b0"/>`;
    cone.setAttribute('d', `M${lx - 9} ${ly + 8} L${lx + 9} ${ly + 8} L${lx + 120} ${GROUND + 20} L${lx - 120} ${GROUND + 20} Z`);
    // verlicht raam hoog in de muur
    const wy = Math.max(14, wallBottom - 330);
    win.innerHTML = `<rect x="34" y="${wy - 6}" width="88" height="6" fill="#4a2a20"/><rect x="38" y="${wy}" width="80" height="96" fill="#2a1a10"/>
      <rect x="42" y="${wy + 4}" width="34" height="42" fill="#ffcf7a" opacity=".75"/><rect x="80" y="${wy + 4}" width="34" height="42" fill="#ffc666" opacity=".7"/>
      <rect x="42" y="${wy + 50}" width="34" height="42" fill="#ffbf5a" opacity=".65"/><rect x="80" y="${wy + 50}" width="34" height="42" fill="#ffcf7a" opacity=".72"/>
      <path d="M52 ${wy + 4} v88 M104 ${wy + 4} v88" stroke="#3a2416" stroke-width="1" opacity=".5"/>
      <rect x="34" y="${wy + 96}" width="88" height="5" fill="#5a3a2a"/>
      <ellipse cx="78" cy="${wy + 48}" rx="80" ry="70" fill="#ffb347" opacity=".12" filter="url(#pBlur8)"/>`;
    // meetlat op de muur achter de biertjes
    let c = '';
    for (let i = 0, y = wallBottom; y > wallBottom - 210; i++, y -= 14) {
      const big = i % 5 === 0;
      c += `<line x1="146" x2="${big ? 300 : 158}" y1="${y}" y2="${y}" stroke="#f4efe4" stroke-width="${big ? 1.2 : .8}"/>`;
      if (big && i) c += `<text x="149" y="${y - 2}" font-family="Archivo,sans-serif" font-size="7" fill="#f4efe4">${i * 10}</text>`;
    }
    chart.innerHTML = c;
    carX = -70; car.setAttribute('transform', `translate(${carX} ${wallBottom + 8}) scale(1.12)`);
    copX = 88; perpX = [162, 215, 268];
    spillR.setAttribute('cx', 30); spillR.setAttribute('cy', wallBottom - 120);
    spillB.setAttribute('cx', 120); spillB.setAttribute('cy', wallBottom - 140);
    refR.setAttribute('cx', 40); refR.setAttribute('cy', GROUND + 36);
    refB.setAttribute('cx', 100); refB.setAttribute('cy', GROUND + 40);
    refL.setAttribute('cx', lx); refL.setAttribute('cy', GROUND + 40);
    copShadow.setAttribute('cx', copX + 4); copShadow.setAttribute('cy', GROUND + 2);
    perps.forEach((p, i) => { p.sh.setAttribute('cx', perpX[i] + 2); p.sh.setAttribute('cy', GROUND + 1); });
  }

  // ---------- animatie ----------
  const smooth = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
  function draw(t) {
    // zwaailichten: rood en blauw om de beurt, met een dubbele flits
    const ph = (t * 1.6) % 2, flash = x => (x % 1 < .18 || (x % 1 > .3 && x % 1 < .45)) ? 1 : .08;
    const red = ph < 1 ? flash(ph) : .06, blue = ph >= 1 ? flash(ph) : .06;
    lr.setAttribute('opacity', .35 + .65 * red); lb.setAttribute('opacity', .35 + .65 * blue);
    gr.setAttribute('opacity', red); gb.setAttribute('opacity', blue);
    spillR.setAttribute('opacity', (red * .55).toFixed(2)); spillB.setAttribute('opacity', (blue * .6).toFixed(2));
    refR.setAttribute('opacity', (red * .7).toFixed(2)); refB.setAttribute('opacity', (blue * .7).toFixed(2));

    // agent: proosten, dan een flinke slok (cyclus van 7 seconden)
    const c = t % 7;
    const toMouth = smooth((c - 3.2) / .7) - smooth((c - 5.6) / .7);
    const lift = .5 + .5 * sin(c * 1.2);
    const shoulderF = [4, -118], shoulderB = [-4, -118];
    const holdHand = [22 + 1.5 * lift, -103 - 3 * lift];
    const sipHand = [28, -130];
    let hand = [holdHand[0] + (sipHand[0] - holdHand[0]) * toMouth, holdHand[1] + (sipHand[1] - holdHand[1]) * toMouth];
    let up = 0;
    if (variant === 'laurentius' && t > 3) {   // proost omhoog naar de uil
      up = smooth((c - .4) / .5) - smooth((c - 1.6) / .5);
      hand = [hand[0] + (34 - hand[0]) * up, hand[1] + (-150 - hand[1]) * up];
    }
    const [eF] = ik(shoulderF, hand, 23, 21, -1);   // elleboog omlaag, niet opzij
    // pols iets voor de hand, zodat de mouw netjes in de manchet eindigt
    const fx = hand[0] - eF[0], fy = hand[1] - eF[1], fl = Math.hypot(fx, fy) || 1;
    const wrist = [hand[0] - fx / fl * 5, hand[1] - fy / fl * 5];
    setLimb(armF.a, shoulderF, eF, 6.2, 5.2); setLimb(armF.b, eF, wrist, 5.1, 4.4);
    elbowShade.setAttribute('cx', eF[0].toFixed(1)); elbowShade.setAttribute('cy', eF[1].toFixed(1));
    const cuffA = [wrist[0] - fx / fl * 2.5, wrist[1] - fy / fl * 2.5];
    setLine(cuffF, cuffA, wrist);
    const tilt = -66 * toMouth;
    handF.setAttribute('transform', `translate(${hand[0].toFixed(1)} ${hand[1].toFixed(1)}) rotate(${tilt.toFixed(1)})`);
    pint.setAttribute('transform', `translate(${(hand[0] + 5).toFixed(1)} ${(hand[1] + 9).toFixed(1)}) rotate(${tilt.toFixed(1)} -5 -9)`);
    const level = 1 - .5 * smooth((c - 3.9) / 1.6);
    pint.querySelector('.liq').setAttribute('transform', `translate(0 0) scale(1 ${level.toFixed(3)})`);
    // andere hand in de zij
    const hip = [-13, -74];
    const [eB] = ik(shoulderB, hip, 23, 21, -1);
    setLimb(armB.a, shoulderB, eB, 6, 5); setLimb(armB.b, eB, hip, 5, 4.2);
    handB.setAttribute('cx', hip[0]); handB.setAttribute('cy', hip[1]);
    head.setAttribute('transform', `translate(1 -144) rotate(${(-4 - 14 * toMouth - 12 * up + 1.5 * sin(t * 1.3)).toFixed(1)} 0 8)`);
    if (variant === 'laurentius') drawOwl(t, c);
    const breathe = 1 + .006 * sin(t * 2.2);
    cop.setAttribute('transform', `translate(${copX} ${GROUND}) scale(${S} ${(S * breathe).toFixed(4)})`);

    // biertjes: van voet op voet, belletjes
    perps.forEach((p, i) => {
      const sway = 1.6 * sin(t * 1.4 + p.ph), dip = .6 * Math.abs(sin(t * 1.4 + p.ph));
      p.g.setAttribute('transform', `translate(${perpX[i]} ${GROUND + dip}) scale(1.36) rotate(${sway.toFixed(2)})`);
      for (const b of p.bubbles) {
        b.y -= b.v / 60; if (b.y < -56) { b.y = 0; b.x = -10 + Math.random() * 20; }
        b.e.setAttribute('cx', b.x.toFixed(1)); b.e.setAttribute('cy', b.y.toFixed(1));
      }
    });
  }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let raf = null, t0 = 0;
  function loop(now) { draw((now - t0) / 1000); raf = requestAnimationFrame(loop); }
  // agent-skin volgens jouw rang (skins.js); test met #skin=0..7
  const rig = { cop, torso: cop.querySelector(':scope > g[transform="translate(0 -60)"]'), head,
    armF: [armF.a.g, armF.b.g], armB: [armB.a.g, armB.b.g], legs: [...cop.querySelectorAll(':scope > path')].slice(0, 2), hands: [handB, handF], elbow: elbowShade, cuff: cuffF };
  function skin() {
    if (!window.kkSkins || !kkSkins.applyParty) { if (document.readyState !== 'complete') addEventListener('load', skin, { once: true }); return; }
    let l = ((location.hash + location.search).match(/skin=(\d)/) || [])[1];
    if (l == null) try { l = localStorage.getItem('kkSkin'); } catch (e) {}
    kkSkins.applyParty(rig, svg.querySelector('defs'), +l || 0);
  }
  window.partyScene = {
    skin(l) { if (window.kkSkins) kkSkins.applyParty(rig, svg.querySelector('defs'), l); },
    start(v) { skin(); variant = v || null; owl.style.display = variant === 'laurentius' ? '' : 'none'; feathers.forEach(f => f.setAttribute('opacity', 0)); layout(); if (reduce.matches) { draw(1); return; } t0 = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); },
    stop() { cancelAnimationFrame(raf); raf = null; },
    at(t, v) { if (v !== undefined) { variant = v; owl.style.display = v === 'laurentius' ? '' : 'none'; } layout(); draw(t); },   // voor schermafbeeldingen
  };
  addEventListener('resize', () => { if (raf) layout(); });
})();
