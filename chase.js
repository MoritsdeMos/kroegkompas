// Achtervolging op het beginscherm.
// Normaal: een agent rent achter drie biertjes aan. Soms moonwalkt de agent.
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
  const H = 200, GROUND = 186;
  let W = 400;

  // Wat de agent roept. Alleen zinnen van Morits; nieuwe zinnen hier toevoegen.
  const LINES = [
    'Stoute biertjes!',
    'Kom naar papa!',
    '600GB bier downloaden',
    'Kut.. zwembandjes vergeten',
    'Boze sessie aan de bar',
    'Tettergenocide',
  ];

  // Hoe vaak de bijzondere scènes voorkomen (kans per keer dat ze voorbij rennen)
  const KANS_MOONWALK = 0.22;
  const KANS_OMGEDRAAID = 0.10;   // daarna volgt altijd de wraak van de 5 agenten
  const KANS_SJAAL = 0.10;        // biertjes met rijsthoed en witte sjaal

  const defs = el('defs', {}, svg);
  defs.innerHTML = `
    <linearGradient id="gBeer" x1="0" x2="1">
      <stop offset="0" stop-color="#e09a00"/><stop offset=".45" stop-color="#ffc21a"/>
      <stop offset=".7" stop-color="#ffd85a"/><stop offset="1" stop-color="#d88f00"/></linearGradient>
    <linearGradient id="gCop" x1="0" x2="1">
      <stop offset="0" stop-color="#25488f"/><stop offset=".55" stop-color="#3a6cc4"/><stop offset="1" stop-color="#2a4f99"/></linearGradient>
    <radialGradient id="gSkin" cx=".6" cy=".4" r=".7">
      <stop offset="0" stop-color="#ffd7b5"/><stop offset="1" stop-color="#e3a77c"/></radialGradient>
    <clipPath id="cGlass"><path d="M-18 -62 L18 -62 L15 0 L-15 0 Z"/></clipPath>`;

  const world = el('g', {}, svg);            // wordt gespiegeld als iedereen naar links rent
  const layerShadow = el('g', {}, world);
  const layerFx = el('g', {}, world);
  const layerChars = el('g', {}, world);
  const layerTop = el('g', {}, svg);

  const pt = (x, y, a, L) => [x + L * sin(a * R), y + L * cos(a * R)];
  function legPath(hx, hy, thigh, knee, L1, L2) {
    const [kx, ky] = pt(hx, hy, thigh, L1);
    const [fx, fy] = pt(kx, ky, thigh - knee, L2);
    return { d: `M${hx.toFixed(1)} ${hy.toFixed(1)} L${kx.toFixed(1)} ${ky.toFixed(1)} L${fx.toFixed(1)} ${fy.toFixed(1)}`, fx, fy, fa: thigh - knee };
  }
  function armPath(sx, sy, upper, fore, L1, L2) {
    const [ex, ey] = pt(sx, sy, upper, L1);
    const [hx, hy] = pt(ex, ey, upper + fore, L2);
    return { d: `M${sx.toFixed(1)} ${sy.toFixed(1)} L${ex.toFixed(1)} ${ey.toFixed(1)} L${hx.toFixed(1)} ${hy.toFixed(1)}`, hx, hy };
  }
  const runCycle = p => ({ thigh: 38 * sin(p), knee: 12 + 85 * Math.pow(Math.max(0, cos(p)), 1.3) });
  const show = (e, on) => e.style.display = on ? '' : 'none';

  // ---------- agent ----------
  function makeCop() {
    const root = el('g', {}, layerChars);
    const shadow = el('ellipse', { rx: 26, ry: 5, fill: '#000', opacity: .35 }, layerShadow);
    const legB = el('path', { stroke: '#203d78', 'stroke-width': 12, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, root);
    const shoeB = el('ellipse', { rx: 9, ry: 5, fill: '#0e0e0e' }, root);
    const armB = el('path', { stroke: '#25488f', 'stroke-width': 10, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, root);
    const handB = el('circle', { r: 5.5, fill: 'url(#gSkin)', stroke: '#14110f', 'stroke-width': 1.5 }, root);
    const body = el('g', {}, root);
    body.innerHTML = `
      <rect x="-17" y="-56" width="34" height="60" rx="13" fill="url(#gCop)" stroke="#14110f" stroke-width="2.5"/>
      <path d="M-4 -54 L0 -40 L4 -54" fill="#e9eef7" stroke="#14110f" stroke-width="1.5"/>
      <path d="M-1.5 -46 L1.5 -46 L2.5 -38 L0 -35 L-2.5 -38 Z" fill="#14110f"/>
      <rect x="-17" y="-8" width="34" height="7" fill="#14110f"/>
      <rect x="-3" y="-8" width="6" height="7" fill="#f5b700"/>
      <rect x="-15" y="-7" width="6" height="9" rx="2" fill="#2a2a2a"/>
      <path d="M8 -40 l2 4.2 4.6 .5 -3.4 3.2 .9 4.5 -4.1-2.3 -4.1 2.3 .9-4.5 -3.4-3.2 4.6-.5 Z" fill="#f5b700" stroke="#8a6500" stroke-width=".6"/>
      <g transform="translate(6 -73)">
        <circle r="18" fill="url(#gSkin)" stroke="#14110f" stroke-width="2.5"/>
        <path d="M-17 -2 Q-21 4 -16 8" fill="#e3a77c" stroke="#14110f" stroke-width="2"/>
        <circle cx="19" cy="2" r="5" fill="#f0b48b" stroke="#14110f" stroke-width="2"/>
        <path d="M5 9 Q12 5 22 10 Q14 15 5 11 Z" fill="#5a3418" stroke="#2e1a0b" stroke-width="1"/>
        <path class="mouth" d="M8 14 Q13 20 19 14 Z" fill="#7a1f12" stroke="#14110f" stroke-width="2"/>
        <ellipse class="eyeW" cx="10" cy="-3" rx="3.2" ry="3.6" fill="#fff" stroke="#14110f" stroke-width="1"/>
        <circle class="pupil" cx="11.5" cy="-2.6" r="1.8" fill="#14110f"/>
        <path class="brow" d="M4 -10 L15 -7" stroke="#14110f" stroke-width="3" stroke-linecap="round"/>
        <path d="M-19 -4 Q-14 -27 8 -24 Q22 -22 21 -9 Z" fill="#1c2b4a" stroke="#14110f" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M10 -10 L33 -8 Q31 -3 10 -5 Z" fill="#0e0e0e"/>
        <rect x="-19" y="-8" width="31" height="4" fill="#f6efe4" opacity=".9"/>
        <circle cx="0" cy="-15" r="4" fill="#f5b700" stroke="#8a6500" stroke-width=".8"/>
      </g>`;
    const legF = el('path', { stroke: '#3a6cc4', 'stroke-width': 12, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, root);
    const shoeF = el('ellipse', { rx: 9, ry: 5, fill: '#1a1a1a' }, root);
    const armF = el('path', { stroke: '#3a6cc4', 'stroke-width': 10, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, root);
    const cuffs = el('g', {}, root);
    cuffs.innerHTML = `<circle cx="0" cy="8" r="6" fill="none" stroke="#c9ced6" stroke-width="3"/>
      <circle cx="9" cy="17" r="6" fill="none" stroke="#aab1bb" stroke-width="3"/>
      <path d="M3 12 L6 13" stroke="#c9ced6" stroke-width="2.5"/>`;
    // dik cartoon-geweer, vastgehouden met twee handen
    const gun = el('g', {}, root);
    gun.innerHTML = `
      <rect x="-22" y="-5" width="16" height="10" rx="3" fill="#5b4a3a" stroke="#14110f" stroke-width="2"/>
      <rect x="-8" y="-8" width="30" height="15" rx="4" fill="#3c4149" stroke="#14110f" stroke-width="2"/>
      <rect x="20" y="-5" width="22" height="9" rx="3" fill="#555c66" stroke="#14110f" stroke-width="2"/>
      <rect x="40" y="-7" width="6" height="13" rx="2" fill="#f5b700" stroke="#14110f" stroke-width="1.5"/>
      <rect x="2" y="6" width="8" height="12" rx="2" fill="#2a2e34" stroke="#14110f" stroke-width="1.5"/>
      <rect x="-2" y="-14" width="14" height="6" rx="2" fill="#2a2e34" stroke="#14110f" stroke-width="1.5"/>`;
    const handF = el('circle', { r: 5.5, fill: 'url(#gSkin)', stroke: '#14110f', 'stroke-width': 1.5 }, root);
    const q = s => body.querySelector(s);
    return { kind: 'cop', root, shadow, legB, legF, shoeB, shoeF, armB, armF, handB, handF, body, cuffs, gun,
      mouth: q('.mouth'), brow: q('.brow'), pupil: q('.pupil'), eyeW: q('.eyeW'),
      hz: 2.6, phase: Math.random() * 6, x: 0, L1: 23, L2: 23, hipH: 44, lean: 9, mood: null };
  }
  function copMood(c, mood) {
    if (c.mood === mood) return; c.mood = mood;
    if (mood === 'bang') {
      c.mouth.setAttribute('d', 'M9 12 Q14 24 19 12 Q14 8 9 12 Z');
      c.brow.setAttribute('d', 'M5 -13 L15 -15');
      c.eyeW.setAttribute('rx', 4.4); c.eyeW.setAttribute('ry', 5);
      c.pupil.setAttribute('cx', 8.5); c.pupil.setAttribute('r', 1.5);
    } else {
      c.mouth.setAttribute('d', 'M8 14 Q13 20 19 14 Z');
      c.brow.setAttribute('d', mood === 'stoer' ? 'M3 -11 L15 -6' : 'M4 -10 L15 -7');
      c.eyeW.setAttribute('rx', 3.2); c.eyeW.setAttribute('ry', 3.6);
      c.pupil.setAttribute('cx', 11.5); c.pupil.setAttribute('r', 1.8);
    }
  }

  // ---------- biertje ----------
  function makeBeer(tint) {
    const root = el('g', {}, layerChars);
    const shadow = el('ellipse', { rx: 18, ry: 4, fill: '#000', opacity: .35 }, layerShadow);
    const limb = { stroke: '#fff3dc', 'stroke-width': 4.5, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
    const legB = el('path', { ...limb, stroke: '#d9ccb4' }, root);
    const shoeB = el('ellipse', { rx: 6.5, ry: 3.8, fill: '#b8401f' }, root);
    const armB = el('path', { ...limb, stroke: '#d9ccb4' }, root);
    const body = el('g', {}, root);
    body.innerHTML = `
      <path d="M-18 -62 L18 -62 L15 0 L-15 0 Z" fill="url(#gBeer)" style="filter:hue-rotate(${tint}deg)"/>
      <g clip-path="url(#cGlass)" class="bubbles"></g>
      <path d="M9 -56 L7 -6" stroke="#fff6c9" stroke-width="3.5" stroke-linecap="round" opacity=".75"/>
      <path d="M-18 -62 L18 -62 L15 0 L-15 0 Z" fill="none" stroke="#3a2405" stroke-width="2.5" stroke-linejoin="round"/>
      <g fill="#fffaf0" stroke="#3a2405" stroke-width="2">
        <circle cx="-15" cy="-63" r="7.5"/><circle cx="-4" cy="-68" r="9"/><circle cx="8" cy="-67" r="8"/><circle cx="16" cy="-62" r="6.5"/>
      </g>
      <rect x="-19" y="-66" width="38" height="7" fill="#fffaf0"/>
      <ellipse class="ew" cx="-6" cy="-41" rx="6" ry="6.6" fill="#fff" stroke="#3a2405" stroke-width="1.5"/>
      <ellipse class="ew" cx="7" cy="-41" rx="6" ry="6.6" fill="#fff" stroke="#3a2405" stroke-width="1.5"/>
      <circle class="eye" cx="-8.6" cy="-40" r="2.7" fill="#1a1006"/><circle class="eye" cx="4.4" cy="-40" r="2.7" fill="#1a1006"/>
      <path class="browL" d="M-12 -51 L-2 -49" stroke="#3a2405" stroke-width="2.2" stroke-linecap="round"/>
      <path class="browR" d="M2 -49 L12 -51" stroke="#3a2405" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse class="mouth" cx="0" cy="-24" rx="4.5" ry="6" fill="#3a1a05"/>
      <path class="grin" d="M-7 -27 L7 -27 L6 -21 L-6 -21 Z" fill="#fff" stroke="#3a1a05" stroke-width="2" style="display:none"/>`;
    // rijsthoed en witte sjaal (bar-traditie), alleen in de scène "sjaal"
    const outfit = el('g', { style: 'display:none' }, body);
    outfit.innerHTML = `
      <path class="tail" d="M-14 -30 Q-26 -26 -34 -20" stroke="#ffffff" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M-16.5 -34 L16 -34 L15.6 -26 L-16 -26 Z" fill="#ffffff" stroke="#3a2405" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M-27 -66 L0 -90 L27 -66 Q0 -61 -27 -66 Z" fill="#d9b46a" stroke="#3a2405" stroke-width="2" stroke-linejoin="round"/>
      <path d="M-14 -72 L0 -86 M0 -86 L14 -72 M-7 -69 L0 -86 L7 -69" stroke="#a8823e" stroke-width="1.2" fill="none"/>`;
    const tail = outfit.querySelector('.tail');
    const bub = body.querySelector('.bubbles');
    const bubbles = Array.from({ length: 7 }, () => ({
      e: el('circle', { r: 1 + Math.random() * 1.6, fill: '#fff6c9', opacity: .8 }, bub),
      x: -12 + Math.random() * 24, y: -Math.random() * 60, v: 12 + Math.random() * 18 }));
    const legF = el('path', limb, root);
    const shoeF = el('ellipse', { rx: 6.5, ry: 3.8, fill: '#e4572e' }, root);
    const club = el('path', { d: 'M0 2 L3 -28', stroke: '#7a4a22', 'stroke-width': 8, 'stroke-linecap': 'round' }, root);
    const armF = el('path', limb, root);
    const q = s => body.querySelectorAll(s);
    return { kind: 'beer', root, shadow, legB, legF, shoeB, shoeF, armB, armF, body, bubbles, club, outfit, tail,
      mouth: q('.mouth')[0], grin: q('.grin')[0], eyes: [...q('.eye')], ew: [...q('.ew')], browL: q('.browL')[0], browR: q('.browR')[0],
      hz: 3.4, phase: Math.random() * 6, x: 0, L1: 13, L2: 13, hipH: 25, lean: 6, mood: null };
  }
  function beerMood(b, mood) {
    if (b.mood === mood) return; b.mood = mood;
    const boos = mood === 'boos', heelBang = mood === 'heelbang';
    show(b.club, boos); show(b.mouth, !boos); show(b.grin, boos);
    b.browL.setAttribute('d', boos ? 'M-12 -52 L-2 -47' : heelBang ? 'M-12 -53 L-2 -52' : 'M-12 -51 L-2 -49');
    b.browR.setAttribute('d', boos ? 'M2 -47 L12 -52' : heelBang ? 'M2 -52 L12 -53' : 'M2 -49 L12 -51');
    b.eyes[0].setAttribute('cx', boos ? -4 : -8.6); b.eyes[1].setAttribute('cx', boos ? 9 : 4.4);
    b.eyes.forEach(e => e.setAttribute('r', heelBang ? 2 : 2.7));
    b.ew.forEach(e => { e.setAttribute('rx', heelBang ? 7 : 6); e.setAttribute('ry', heelBang ? 8 : 6.6); });
  }

  // ---------- effecten ----------
  const fx = [];
  function puff(x, y) {
    const e = el('circle', { cx: x, cy: y, r: 2, fill: '#8f8474', opacity: .55 }, layerFx);
    fx.push({ e, x, y, vx: -18 - Math.random() * 15, vy: -10 - Math.random() * 8, r: 2, gr: 14, life: .55, t: 0, kind: 'puff' });
  }
  function drop(x, y, color, size) {
    const e = el('circle', { cx: x, cy: y, r: size, fill: color }, layerFx);
    fx.push({ e, x, y, vx: -30 - Math.random() * 40, vy: -40 - Math.random() * 50, r: size, gr: 0, life: 1.2, t: 0, kind: 'drop' });
  }

  const cops = Array.from({ length: 5 }, makeCop);
  const beers = [makeBeer(0), makeBeer(-8), makeBeer(6)];
  beers[1].hz = 3.7; beers[2].hz = 3.2;
  cops.forEach((c, i) => c.hz = 2.6 + i * .13);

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

  function resize() {
    const r = svg.getBoundingClientRect();
    W = Math.max(300, Math.round(H * (r.width / Math.max(1, r.height))));
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    if (SCENES[scene]) world.setAttribute('transform', SCENES[scene].mirror ? `matrix(-1 0 0 1 ${W} 0)` : '');
  }

  // ---------- houding per frame ----------
  function pose(c, dt, style) {
    const prev = c.phase;
    c.phase += dt * c.hz * Math.PI * 2 * (style === 'moon' ? .55 : 1);
    const p = c.phase, isCop = c.kind === 'cop';
    const hx = c.x;
    let bob, LBa, LFa, lean;
    if (style === 'moon') {
      // moonwalk: één voet plat naar achter glijden, de andere hiel omhoog; dan wisselen
      const half = ((p / Math.PI) % 2 + 2) % 2, s = half % 1, first = half < 1;
      const slide = { thigh: -14 + 28 * (1 - s), knee: 0 };
      const toe = { thigh: 10, knee: 38 };
      LBa = first ? slide : toe; LFa = first ? toe : slide;
      bob = 1.5 * sin(p * 2); lean = -4;
    } else {
      LBa = runCycle(p + Math.PI); LFa = runCycle(p);
      bob = 4.5 * Math.abs(sin(p)) * (isCop ? 1 : .8);
      lean = c.lean + 2 * sin(2 * p) + (style === 'flee' ? 4 : 0);
    }
    const hipY = GROUND - c.hipH - bob;
    const sp = isCop ? 4 : 6;
    const LB = legPath(hx - sp / 2, hipY, LBa.thigh, LBa.knee, c.L1, c.L2);
    const LF = legPath(hx + sp / 2, hipY, LFa.thigh, LFa.knee, c.L1, c.L2);
    c.legB.setAttribute('d', LB.d); c.legF.setAttribute('d', LF.d);
    const shoe = (s, L) => s.setAttribute('transform', `translate(${(L.fx + (isCop ? 5 : 3)).toFixed(1)} ${Math.min(L.fy, GROUND - 3).toFixed(1)}) rotate(${(-(L.fa) * .5).toFixed(1)})`);
    shoe(c.shoeB, LB); shoe(c.shoeF, LF);
    c.body.setAttribute('transform', `translate(${hx.toFixed(1)} ${(hipY + 2).toFixed(1)}) rotate(${lean.toFixed(1)})`);
    const sh = (ox, oy) => { const l = lean * R; return [hx + ox * cos(l) - oy * sin(l), hipY + 2 + ox * sin(l) + oy * cos(l)]; };

    if (isCop) {
      const [sbx, sby] = sh(-8, -44), [sfx, sfy] = sh(10, -44);
      let A, F;
      if (style === 'flee') {          // armen in paniek omhoog
        A = armPath(sbx, sby, -155 + 25 * sin(p * 1.6), -30, 16, 15);
        F = armPath(sfx, sfy, 155 + 25 * sin(p * 1.6 + 2), 30, 17, 15);
      } else if (style === 'moon') {   // ontspannen armen, één hand bij de pet
        A = armPath(sbx, sby, -10 + 6 * sin(p), 20, 16, 15);
        F = armPath(sfx, sfy, 150, 60, 17, 15);
      } else if (style === 'armed') {  // geweer met twee handen vooruit
        A = armPath(sbx, sby, 70, 25, 16, 15);
        F = armPath(sfx, sfy, 80 + 4 * sin(p), 5, 17, 15);
      } else {                         // normaal: handboeien vooruit
        A = armPath(sbx, sby, -45 * sin(p), 80, 16, 15);
        F = armPath(sfx, sfy, 105 + 8 * sin(p * .5), -15 + 10 * sin(p), 17, 17);
      }
      c.armB.setAttribute('d', A.d); c.handB.setAttribute('cx', A.hx.toFixed(1)); c.handB.setAttribute('cy', A.hy.toFixed(1));
      c.armF.setAttribute('d', F.d); c.handF.setAttribute('cx', F.hx.toFixed(1)); c.handF.setAttribute('cy', F.hy.toFixed(1));
      show(c.cuffs, style === 'run'); show(c.gun, style === 'armed');
      if (style === 'run') c.cuffs.setAttribute('transform', `translate(${F.hx.toFixed(1)} ${F.hy.toFixed(1)}) rotate(${(25 * sin(p * 1.3)).toFixed(1)})`);
      if (style === 'armed') c.gun.setAttribute('transform', `translate(${(F.hx - 2).toFixed(1)} ${(F.hy + 1).toFixed(1)}) rotate(${(-4 + 3 * sin(p)).toFixed(1)})`);
      if (style === 'flee' && Math.random() < dt * 2.5) { const [x, y] = sh(16, -90); drop(x, y, '#7cc6ff', 2); }
      // moonwalk: agent kijkt de andere kant op, maar glijdt vooruit
      c.root.setAttribute('transform', style === 'moon' ? `matrix(-1 0 0 1 ${(2 * hx).toFixed(1)} 0)` : '');
    } else {
      const [sbx, sby] = sh(-15, -36), [sfx, sfy] = sh(15, -36);
      let A, B;
      if (style === 'boos') {          // knuppel boven het hoofd zwaaien
        A = armPath(sbx, sby, -120 + 20 * sin(p), -30, 11, 10);
        B = armPath(sfx, sfy, 160 + 25 * sin(p * 1.4), 15, 11, 10);
        const ang = 20 + 35 * sin(p * 1.4);
        c.club.setAttribute('transform', `translate(${B.hx.toFixed(1)} ${B.hy.toFixed(1)}) rotate(${ang.toFixed(1)})`);
      } else {
        const k = style === 'heelbang' ? 2.1 : 1.5;
        A = armPath(sbx, sby, -150 + 25 * sin(p * k), -40 + 30 * sin(p * k + 1), 11, 10);
        B = armPath(sfx, sfy, 150 + 25 * sin(p * k + 2), 40 + 30 * sin(p * k + 3), 11, 10);
      }
      c.armB.setAttribute('d', A.d); c.armF.setAttribute('d', B.d);
      if (c.outfitOn) c.tail.setAttribute('d', `M-14 -30 Q-26 ${(-28 + 5 * sin(p * 2)).toFixed(1)} -36 ${(-22 + 6 * sin(p * 2 + 1)).toFixed(1)}`);
      c.mouth.setAttribute('ry', ((style === 'heelbang' ? 7 : 5) + 1.5 * sin(p * 2)).toFixed(1));
      for (const bb of c.bubbles) {
        bb.y -= bb.v * dt; if (bb.y < -62) { bb.y = 0; bb.x = -12 + Math.random() * 24; }
        bb.e.setAttribute('cx', bb.x.toFixed(1)); bb.e.setAttribute('cy', bb.y.toFixed(1));
      }
      if (Math.random() < dt * 2.2) { const [x, y] = sh(-10 + Math.random() * 20, -70); drop(x, y, '#fffaf0', 2 + Math.random() * 2); }
      const sweat = style === 'heelbang' ? 4 : style === 'boos' ? 0 : .8;
      if (Math.random() < dt * sweat) { const [x, y] = sh(Math.random() < .5 ? 17 : -17, -62); drop(x, y, '#7cc6ff', 1.8); }
    }
    c.shadow.setAttribute('cx', (hx + 3).toFixed(1)); c.shadow.setAttribute('cy', GROUND + 1);
    c.shadow.setAttribute('rx', ((isCop ? 26 : 17) - bob * .8).toFixed(1));
    if (style !== 'moon') {
      const step = Math.floor((p - Math.PI / 2) / Math.PI), prevStep = Math.floor((prev - Math.PI / 2) / Math.PI);
      if (step !== prevStep && Math.random() < .8) puff(hx + (step % 2 ? 6 : -2), GROUND - 2);
    }
  }

  // ---------- scènes ----------
  // Elke scène is één keer voorbij rennen. Posities zijn ten opzichte van "base".
  const SCENES = {
    normaal:    { speed: 95,  cops: 1, copStyle: 'run',   copMood: '',      beerStyle: 'bang',     mirror: false, talk: true },
    moonwalk:   { speed: 72,  cops: 1, copStyle: 'moon',  copMood: '',      beerStyle: 'bang',     mirror: false, talk: true },
    omgedraaid: { speed: 118, cops: 1, copStyle: 'flee',  copMood: 'bang',  beerStyle: 'boos',     mirror: true,  talk: false },
    sjaal:      { speed: 95,  cops: 1, copStyle: 'run',   copMood: '',      beerStyle: 'bang',     mirror: false, talk: true, outfit: true },
    wraak:      { speed: 108, cops: 5, copStyle: 'armed', copMood: 'stoer', beerStyle: 'heelbang', mirror: false, talk: true },
  };
  let scene = 'normaal', base = 40, T = 0, talkT = 0;
  function layout(t) {
    const s = SCENES[scene];
    if (scene === 'omgedraaid') {
      // biertjes achteraan met knuppels, agent rent voorop weg
      beers[0].x = base + 10 * sin(t * 2.1);
      beers[1].x = base + 55 + 8 * sin(t * 1.7 + 1);
      beers[2].x = base + 110 + 10 * sin(t * 1.3 + 2);
      cops[0].x = base + 250 + 25 * sin(t * .9);
    } else {
      const gap = (scene === 'wraak' ? 150 : 120) + 30 * sin(t * .9);
      for (let i = 0; i < 5; i++) cops[i].x = base - i * 58 + 8 * sin(t * 1.5 + i);
      beers[0].x = base + gap + 12 * sin(t * 2.1);
      beers[1].x = base + gap + 62 + 10 * sin(t * 1.7 + 1);
      beers[2].x = base + gap + 118 + 14 * sin(t * 1.3 + 2);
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
    beers.forEach(b => { beerMood(b, s.beerStyle); b.outfitOn = !!s.outfit; show(b.outfit, b.outfitOn); });
    talkT = 0;
  }
  function nextScene() {
    if (scene === 'omgedraaid') scene = 'wraak';
    else { const r = Math.random(); scene = r < KANS_OMGEDRAAID ? 'omgedraaid' : r < KANS_OMGEDRAAID + KANS_SJAAL ? 'sjaal' : r < KANS_OMGEDRAAID + KANS_SJAAL + KANS_MOONWALK ? 'moonwalk' : 'normaal'; }
    applyScene();
    base = 0; layout(T); base = -extent()[1];   // start net links buiten beeld
  }

  function frame(dt) {
    T += dt;
    const s = SCENES[scene];
    base += s.speed * dt;
    layout(T);
    cops.slice(0, s.cops).forEach(c => pose(c, dt, s.copStyle));
    beers.forEach(b => pose(b, dt, s.beerStyle));
    // tekstballon boven de voorste agent
    talkT += dt;
    const ct = talkT % 3.4, on = s.talk && ct < 2.2;
    if (ct < dt) nextLine();
    bubble.setAttribute('opacity', on ? 1 : 0);
    const bw = +bubbleBox.getAttribute('width') || 150;
    const bx = Math.max(4, Math.min(cops[0].x + (s.copStyle === 'moon' ? -20 : 12), W - bw - 4));
    if (on) bubble.setAttribute('transform', `translate(${bx.toFixed(1)} ${(GROUND - 152).toFixed(1)}) scale(${Math.min(1, ct * 6).toFixed(2)})`);
    for (let i = fx.length - 1; i >= 0; i--) {
      const f = fx[i]; f.t += dt;
      if (f.t > f.life) { f.e.remove(); fx.splice(i, 1); continue; }
      f.x += f.vx * dt; f.y += f.vy * dt;
      if (f.kind === 'drop') { f.vy += 260 * dt; if (f.y > GROUND) { f.e.remove(); fx.splice(i, 1); continue; } }
      else f.r += f.gr * dt;
      f.e.setAttribute('cx', f.x.toFixed(1)); f.e.setAttribute('cy', f.y.toFixed(1)); f.e.setAttribute('r', f.r.toFixed(1));
      f.e.setAttribute('opacity', ((f.kind === 'puff' ? .55 : .95) * (1 - f.t / f.life)).toFixed(2));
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
  // Testen: zet #scene=moonwalk, #scene=omgedraaid, #scene=wraak of #scene=sjaal achter de link.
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
