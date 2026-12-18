// Achtervolging op het beginscherm: een agent rent achter drie biertjes aan.
// Alles wordt per frame berekend: echte renbeweging met knieën, armen, op-en-neer,
// schaduwen, stofwolkjes, spetterend schuim en zweetdruppels.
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

  // kleurverlopen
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

  const layerShadow = el('g', {}, svg);
  const layerFx = el('g', {}, svg);
  const layerChars = el('g', {}, svg);
  const layerTop = el('g', {}, svg);

  const pt = (x, y, a, L) => [x + L * sin(a * R), y + L * cos(a * R)];
  // been: dij + scheenbeen, hoek 0 = recht omlaag, positief = naar voren
  function legPath(hx, hy, thigh, knee, L1, L2) {
    const [kx, ky] = pt(hx, hy, thigh, L1);
    const [fx, fy] = pt(kx, ky, thigh - knee, L2);
    return { d: `M${hx} ${hy} L${kx.toFixed(1)} ${ky.toFixed(1)} L${fx.toFixed(1)} ${fy.toFixed(1)}`, fx, fy, fa: thigh - knee };
  }
  function armPath(sx, sy, upper, fore, L1, L2) {
    const [ex, ey] = pt(sx, sy, upper, L1);
    const [hx, hy] = pt(ex, ey, upper + fore, L2);
    return { d: `M${sx} ${sy} L${ex.toFixed(1)} ${ey.toFixed(1)} L${hx.toFixed(1)} ${hy.toFixed(1)}`, hx, hy };
  }
  const cycle = p => ({ thigh: 38 * sin(p), knee: 12 + 85 * Math.pow(Math.max(0, cos(p)), 1.3) });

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
        <ellipse cx="10" cy="-3" rx="3.2" ry="3.6" fill="#fff" stroke="#14110f" stroke-width="1"/>
        <circle cx="11.5" cy="-2.6" r="1.8" fill="#14110f"/>
        <path d="M4 -10 L15 -7" stroke="#14110f" stroke-width="3" stroke-linecap="round"/>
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
    const handF = el('circle', { r: 5.5, fill: 'url(#gSkin)', stroke: '#14110f', 'stroke-width': 1.5 }, root);
    return { root, shadow, legB, legF, shoeB, shoeF, armB, armF, handB, handF, body, cuffs,
      hz: 2.6, phase: 0, x: 0, L1: 23, L2: 23, hipH: 44, lean: 9, lastStep: [0, 0] };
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
      <g fill="#fffaf0" stroke="#3a2405" stroke-width="2" class="foam">
        <circle cx="-15" cy="-63" r="7.5"/><circle cx="-4" cy="-68" r="9"/><circle cx="8" cy="-67" r="8"/><circle cx="16" cy="-62" r="6.5"/>
      </g>
      <rect x="-19" y="-66" width="38" height="7" fill="#fffaf0"/>
      <ellipse cx="-6" cy="-41" rx="6" ry="6.6" fill="#fff" stroke="#3a2405" stroke-width="1.5"/>
      <ellipse cx="7" cy="-41" rx="6" ry="6.6" fill="#fff" stroke="#3a2405" stroke-width="1.5"/>
      <circle class="eye" cx="-8.6" cy="-40" r="2.7" fill="#1a1006"/><circle class="eye" cx="4.4" cy="-40" r="2.7" fill="#1a1006"/>
      <path d="M-12 -51 L-2 -49" stroke="#3a2405" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M2 -49 L12 -51" stroke="#3a2405" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse class="mouth" cx="0" cy="-24" rx="4.5" ry="6" fill="#3a1a05"/>`;
    const bub = body.querySelector('.bubbles');
    const bubbles = Array.from({ length: 7 }, () => ({
      e: el('circle', { r: 1 + Math.random() * 1.6, fill: '#fff6c9', opacity: .8 }, bub),
      x: -12 + Math.random() * 24, y: -Math.random() * 60, v: 12 + Math.random() * 18 }));
    const legF = el('path', limb, root);
    const shoeF = el('ellipse', { rx: 6.5, ry: 3.8, fill: '#e4572e' }, root);
    const armF = el('path', limb, root);
    return { root, shadow, legB, legF, shoeB, shoeF, armB, armF, body, bubbles,
      mouth: body.querySelector('.mouth'), hz: 3.4, phase: Math.random() * 6, x: 0, L1: 13, L2: 13, hipH: 25, lean: 6, lastStep: [0, 0] };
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

  const cop = makeCop();
  const beers = [makeBeer(0), makeBeer(-8), makeBeer(6)];
  beers[1].hz = 3.7; beers[2].hz = 3.2;

  // tekstballon van de agent
  const bubble = el('g', { opacity: 0 }, layerTop);
  const bubbleBox = el('rect', { rx: 9, fill: '#fff8ea', stroke: '#14110f', 'stroke-width': 2.5, height: 30, y: -30 }, bubble);
  el('path', { d: 'M10 -2 L4 12 L22 -2 Z', fill: '#fff8ea', stroke: '#14110f', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, bubble);
  el('rect', { x: 8, y: -5, width: 16, height: 5, fill: '#fff8ea' }, bubble);
  const bubbleText = el('text', { x: 10, y: -9, 'font-family': 'Bangers, Archivo Black, sans-serif', 'font-size': 19, fill: '#14110f' }, bubble);
  const LINES = ['HALT! POLITIE!', 'U BENT AANGEHOUDEN!', 'IN DE BOEIEN!', 'BLIJF STAAN, PILSJE!', 'ALLES WAT JE ZEGT...'];
  let lineIdx = 0;

  function resize() {
    const r = svg.getBoundingClientRect();
    W = Math.max(300, Math.round(H * (r.width / Math.max(1, r.height))));
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  }
  resize();
  addEventListener('resize', resize);

  function poseChar(c, t, dt, isCop) {
    const prev = c.phase;
    c.phase += dt * c.hz * Math.PI * 2;
    const p = c.phase;
    const bob = 4.5 * Math.abs(sin(p)) * (isCop ? 1 : .8);
    const hipY = GROUND - c.hipH - bob;
    const hx = c.x;
    const a = cycle(p), b = cycle(p + Math.PI);
    const lean = c.lean + 2 * sin(2 * p);
    // benen
    const sp = isCop ? 4 : 6;
    const LB = legPath(hx - sp / 2, hipY, b.thigh, b.knee, c.L1, c.L2);
    const LF = legPath(hx + sp / 2, hipY, a.thigh, a.knee, c.L1, c.L2);
    c.legB.setAttribute('d', LB.d); c.legF.setAttribute('d', LF.d);
    const shoe = (s, L) => s.setAttribute('transform', `translate(${(L.fx + (isCop ? 5 : 3)).toFixed(1)} ${Math.min(L.fy, GROUND - 3).toFixed(1)}) rotate(${(-(L.fa) * .5).toFixed(1)})`);
    shoe(c.shoeB, LB); shoe(c.shoeF, LF);
    // bovenlijf met lichte voorover-helling
    const bodyT = `translate(${hx} ${hipY + 2}) rotate(${lean.toFixed(1)})`;
    c.body.setAttribute('transform', bodyT);
    // schouders meedraaien met helling
    const sh = (ox, oy) => { const l = lean * R; return [hx + ox * cos(l) - oy * sin(l), hipY + 2 + ox * sin(l) + oy * cos(l)]; };
    if (isCop) {
      const [sbx, sby] = sh(-8, -44);
      const A = armPath(sbx, sby, -45 * sin(p), 80, 16, 15);
      c.armB.setAttribute('d', A.d); c.handB.setAttribute('cx', A.hx); c.handB.setAttribute('cy', A.hy);
      const [sfx, sfy] = sh(10, -44);
      const reach = 105 + 8 * sin(p * .5);
      const F = armPath(sfx, sfy, reach, -15 + 10 * sin(p), 17, 17);
      c.armF.setAttribute('d', F.d); c.handF.setAttribute('cx', F.hx); c.handF.setAttribute('cy', F.hy);
      c.cuffs.setAttribute('transform', `translate(${F.hx.toFixed(1)} ${F.hy.toFixed(1)}) rotate(${(25 * sin(p * 1.3)).toFixed(1)})`);
    } else {
      // biertjes zwaaien in paniek met hun armpjes omhoog
      const [sbx, sby] = sh(-15, -36), [sfx, sfy] = sh(15, -36);
      const A = armPath(sbx, sby, -150 + 25 * sin(p * 1.5), -40 + 30 * sin(p * 1.5 + 1), 11, 10);
      const B = armPath(sfx, sfy, 150 + 25 * sin(p * 1.5 + 2), 40 + 30 * sin(p * 1.5 + 3), 11, 10);
      c.armB.setAttribute('d', A.d); c.armF.setAttribute('d', B.d);
      c.mouth.setAttribute('ry', (5 + 1.5 * sin(p * 2)).toFixed(1));
      for (const bb of c.bubbles) {
        bb.y -= bb.v * dt; if (bb.y < -62) { bb.y = 0; bb.x = -12 + Math.random() * 24; }
        bb.e.setAttribute('cx', bb.x.toFixed(1)); bb.e.setAttribute('cy', bb.y.toFixed(1));
      }
      if (Math.random() < dt * 2.2) {
        const [fxp, fyp] = sh(-10 + Math.random() * 20, -70);
        drop(fxp, fyp, '#fffaf0', 2 + Math.random() * 2);
      }
      if (Math.random() < dt * .8) { const [sx, sy] = sh(17, -62); drop(sx, sy, '#7cc6ff', 1.8); }
    }
    // schaduw krimpt als het lijf omhoog gaat
    c.shadow.setAttribute('cx', hx + 3); c.shadow.setAttribute('cy', GROUND + 1);
    c.shadow.setAttribute('rx', ((isCop ? 26 : 17) - bob * .8).toFixed(1));
    // stofwolkje bij elke voetstap
    const step = Math.floor((p - Math.PI / 2) / Math.PI), prevStep = Math.floor((prev - Math.PI / 2) / Math.PI);
    if (step !== prevStep && Math.random() < .8) puff(hx + (step % 2 ? 6 : -2), GROUND - 2);
  }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let last = performance.now(), T = 0, startX = 50;
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now; T += dt;
    const speed = 95;                         // eenheden per seconde over het scherm
    const span = W + 400;
    const base = ((T * speed + startX + 330) % span) - 330;
    // agent komt steeds dichterbij en valt dan weer terug
    const gap = 120 + 30 * sin(T * .9);
    cop.x = base;
    beers[0].x = base + gap + 12 * sin(T * 2.1);
    beers[1].x = base + gap + 62 + 10 * sin(T * 1.7 + 1);
    beers[2].x = base + gap + 118 + 14 * sin(T * 1.3 + 2);
    poseChar(cop, T, dt, true);
    beers.forEach(b => poseChar(b, T, dt, false));
    // tekstballon
    const cycleT = T % 3.2, show = cycleT < 1.8;
    if (cycleT < dt) { lineIdx = (lineIdx + 1) % LINES.length; bubbleText.textContent = LINES[lineIdx]; fitBubble(); }
    bubble.setAttribute('opacity', show ? 1 : 0);
    bubble.setAttribute('transform', `translate(${(cop.x + 12).toFixed(1)} ${(GROUND - 152).toFixed(1)}) scale(${show ? Math.min(1, cycleT * 6) : 1})`);
    // effecten
    for (let i = fx.length - 1; i >= 0; i--) {
      const f = fx[i]; f.t += dt;
      if (f.t > f.life) { f.e.remove(); fx.splice(i, 1); continue; }
      f.x += f.vx * dt; f.y += f.vy * dt;
      if (f.kind === 'drop') { f.vy += 260 * dt; if (f.y > GROUND) { f.e.remove(); fx.splice(i, 1); continue; } }
      else f.r += f.gr * dt;
      f.e.setAttribute('cx', f.x.toFixed(1)); f.e.setAttribute('cy', f.y.toFixed(1)); f.e.setAttribute('r', f.r.toFixed(1));
      f.e.setAttribute('opacity', (f.kind === 'puff' ? .55 : .95) * (1 - f.t / f.life));
    }
    if (!reduce.matches && !document.hidden) requestAnimationFrame(frame);
    else { running = false; }
  }
  let running = false;
  function start() { if (running || reduce.matches) return; running = true; last = performance.now(); requestAnimationFrame(frame); }
  function fitBubble() { try { bubbleBox.setAttribute('width', bubbleText.getComputedTextLength() + 20); } catch {} }
  bubbleText.textContent = LINES[0]; fitBubble();
  if (document.fonts) document.fonts.ready.then(fitBubble);
  // stilstaand plaatje bij "minder beweging"
  if (reduce.matches) { T = 0; last = performance.now(); frame(last); }
  else start();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  window.chaseStart = start;
})();
