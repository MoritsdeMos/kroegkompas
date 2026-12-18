// Uiltje op de Laurentius-knop.
// Af en toe pakt hij met beide vleugels een rode das, doet die om, pakt een biertje,
// drinkt het in één keer leeg, zet het glas weg en doet de das weer af.
(() => {
  const svg = document.getElementById('owl');
  if (!svg) return;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs = {}, parent = svg) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    parent.appendChild(e); return e;
  };
  const sin = Math.sin, cos = Math.cos, R = Math.PI / 180;

  svg.innerHTML = `<defs>
    <linearGradient id="owB" x1="0" x2="1"><stop offset="0" stop-color="#5b3a22"/><stop offset=".55" stop-color="#8a5a34"/><stop offset="1" stop-color="#5f3d24"/></linearGradient>
    <radialGradient id="owC" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#f0dcb8"/><stop offset="1" stop-color="#c9a878"/></radialGradient>
    <radialGradient id="owI" cx=".4" cy=".4" r=".6"><stop offset="0" stop-color="#ffd85a"/><stop offset="1" stop-color="#e08a0b"/></radialGradient>
    <linearGradient id="owBeer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7b733"/><stop offset="1" stop-color="#c2700a"/></linearGradient>
  </defs>
  <ellipse cx="30" cy="59" rx="16" ry="2" fill="#000" opacity=".35"/>
  <path d="M17 56 C12 44 14 32 30 30 C46 32 48 44 43 56 Z" fill="url(#owB)"/>
  <path d="M22 55 C19 46 22 38 30 37 C38 38 41 46 38 55 Z" fill="url(#owC)"/>
  <g stroke="#8a6a44" stroke-width="1" fill="none" opacity=".8"><path d="M26 42 q2 2 4 0 q2 2 4 0"/><path d="M24 47 q2 2 4 0 q2 2 4 0 q2 2 4 0"/><path d="M26 52 q2 2 4 0 q2 2 4 0"/></g>
  <path d="M24 55 l-2 4 M26 55 l0 4 M28 55 l2 4 M32 55 l-2 4 M34 55 l0 4 M36 55 l2 4" stroke="#d9a020" stroke-width="2" stroke-linecap="round"/>`;

  // das: los (tussen twee vleugels) of om
  const tieWorn = el('g', { opacity: 0 });
  tieWorn.innerHTML = `<path d="M28.4 35.6 L31.6 35.6 L31 38.6 L29 38.6 Z" fill="#7a1418"/>
    <g class="blade"><path d="M29 38.6 L31 38.6 L32.3 48.5 L30 51 L27.7 48.5 Z" fill="#a51c22"/>
    <path d="M28.4 42 L31.6 40 M28 45.5 L32 43.2 M28.3 48.6 L32.1 46.4" stroke="#e0b84a" stroke-width=".45"/></g>`;
  const blade = tieWorn.querySelector('.blade');
  const tieLoose = el('g', { opacity: 0 });
  const strip = el('path', { fill: 'none', stroke: '#a51c22', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, tieLoose);
  const stripGold = el('path', { fill: 'none', stroke: '#e0b84a', 'stroke-width': .5, 'stroke-dasharray': '1 2.2' }, tieLoose);
  const tail = el('path', { fill: '#a51c22' }, tieLoose);

  // kop (binnenste groep doet het rustige knipperen/kantelen via CSS)
  const headOuter = el('g');
  const head = el('g', { class: 'head' }, headOuter);
  head.innerHTML = `<path d="M15 22 L13 6 L22 14 Q30 11 38 14 L47 6 L45 22 C47 32 40 37 30 37 C20 37 13 32 15 22 Z" fill="url(#owB)"/>
    <ellipse cx="23" cy="23" rx="8" ry="8" fill="url(#owC)"/><ellipse cx="37" cy="23" rx="8" ry="8" fill="url(#owC)"/>
    <circle cx="23" cy="23" r="5.2" fill="url(#owI)"/><circle cx="37" cy="23" r="5.2" fill="url(#owI)"/>
    <circle class="pl" cx="23.5" cy="23" r="2.8" fill="#14110f"/><circle class="pr" cx="37.5" cy="23" r="2.8" fill="#14110f"/>
    <circle cx="24.6" cy="21.8" r="1" fill="#fff"/><circle cx="38.6" cy="21.8" r="1" fill="#fff"/>
    <rect class="lid" x="17.5" y="17.5" width="11" height="11" rx="5.5" fill="#6e4a2c"/><rect class="lid" x="31.5" y="17.5" width="11" height="11" rx="5.5" fill="#6e4a2c"/>
    <path d="M28 27 L32 27 L30 32 Z" fill="#e3b34a" stroke="#8a6010" stroke-width=".6"/>`;
  const pupils = [head.querySelector('.pl'), head.querySelector('.pr')];
  svg.appendChild(tieLoose);   // losse das over de kop heen tekenen

  // biertje
  const beer = el('g', { opacity: 0 });
  beer.innerHTML = `<path d="M-4 -12 L4 -12 L3.4 0 L-3.4 0 Z" fill="#fff" fill-opacity=".2" stroke="#fff" stroke-opacity=".85" stroke-width=".6"/>`;
  const liquid = el('g', {}, beer);
  liquid.innerHTML = `<path d="M-3.8 -10 L3.8 -10 L3.4 0 L-3.4 0 Z" fill="url(#owBeer)"/><rect x="-4" y="-12.6" width="8" height="3" rx="1.2" fill="#fffaf0"/>`;

  // vleugels als armen: bovenvleugel, ondervleugel en een "hand" van veren
  function makeWing(dark) {
    const g = el('g');
    const up = el('line', { stroke: dark, 'stroke-width': 6.2, 'stroke-linecap': 'round' }, g);
    const lo = el('line', { stroke: dark, 'stroke-width': 4.6, 'stroke-linecap': 'round' }, g);
    const f = [0, 1, 2].map(() => el('line', { stroke: '#3c2414', 'stroke-width': 1.7, 'stroke-linecap': 'round' }, g));
    const hi = el('line', { stroke: '#8a5a34', 'stroke-width': 1.2, 'stroke-linecap': 'round', opacity: .8 }, g);
    return { g, up, lo, f, hi };
  }
  const L1 = 10.5, L2 = 10.5;
  const SL = [19, 38], SR = [41, 38];
  const wingL = makeWing('#4a2e1a'), wingR = makeWing('#52321c');
  const set = (l, a, b) => { l.setAttribute('x1', a[0].toFixed(2)); l.setAttribute('y1', a[1].toFixed(2)); l.setAttribute('x2', b[0].toFixed(2)); l.setAttribute('y2', b[1].toFixed(2)); };
  // twee-schakel IK: elleboog wijst naar buiten
  function drawWing(w, S, T, side) {
    let dx = T[0] - S[0], dy = T[1] - S[1], d = Math.hypot(dx, dy);
    const max = L1 + L2 - .01; if (d > max) { dx *= max / d; dy *= max / d; d = max; }
    const th = Math.atan2(dx, dy), al = Math.acos(Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)));
    const a1 = th + side * al;
    const E = [S[0] + L1 * sin(a1), S[1] + L1 * cos(a1)], H = [S[0] + dx, S[1] + dy];
    set(w.up, S, E); set(w.lo, E, H); set(w.hi, [S[0] + side * 1.2, S[1] + 1], [E[0] + side * .8, E[1]]);
    const a2 = Math.atan2(H[0] - E[0], H[1] - E[1]);
    w.f.forEach((l, i) => { const a = a2 + (i - 1) * .45; set(l, H, [H[0] + 3.2 * sin(a), H[1] + 3.2 * cos(a)]); });
    return H;
  }

  // ---------- tijdlijn ----------
  // h = [links x, links y, rechts x, rechts y], tie: 0 weg, 1 los, 2 om; beer: 0 weg, 1 staat, 2 in hand
  const REST = [18, 52, 42, 52];
  const K = [
    { t: 0,    h: REST, head: 0, tie: 0, beer: 0 },
    { t: .5,   h: REST, head: 0, tie: 1, beer: 1, look: 1 },          // das en biertje verschijnen
    { t: 1.4,  h: [26, 56, 34, 56], head: 8, tie: 1, beer: 1, look: 1 }, // bukken naar de das
    { t: 1.7,  h: [26, 56, 34, 56], head: 8, tie: 1, beer: 1, grab: 1 },
    { t: 2.7,  h: [21, 33, 39, 33], head: -4, tie: 1, beer: 1, grab: 1 }, // das om de nek
    { t: 3.3,  h: [28.4, 37, 31.6, 37], head: 4, tie: 1, beer: 1, grab: 1 }, // knoop leggen
    { t: 3.6,  h: [28.6, 38, 31.4, 38], head: 4, tie: 2, beer: 1 },
    { t: 4.3,  h: REST, head: -6, tie: 2, beer: 1 },                   // trots
    { t: 5.1,  h: [18, 52, 50, 55], head: 6, tie: 2, beer: 1, look: 2 }, // rechtervleugel naar het bier
    { t: 5.4,  h: [18, 52, 50, 55], head: 6, tie: 2, beer: 2 },
    { t: 6.2,  h: [18, 50, 38, 33], head: 0, tie: 2, beer: 2, tilt: 0 }, // bier naar de snavel
    { t: 6.6,  h: [24, 40, 37, 33], head: -14, tie: 2, beer: 2, tilt: -70, fill: 1 },
    { t: 8.0,  h: [24, 40, 37, 33], head: -18, tie: 2, beer: 2, tilt: -82, fill: 0 }, // in één keer leeg
    { t: 8.5,  h: [18, 52, 40, 40], head: 0, tie: 2, beer: 2, tilt: 0, fill: 0 },
    { t: 9.2,  h: [18, 52, 50, 55], head: 4, tie: 2, beer: 2, fill: 0 },  // glas terugzetten
    { t: 9.5,  h: [18, 52, 50, 55], head: 4, tie: 2, beer: 1, fill: 0 },
    { t: 10.2, h: [28.6, 38, 31.4, 38], head: 4, tie: 2, beer: 1, fill: 0 }, // das losmaken
    { t: 10.5, h: [28.4, 37, 31.6, 37], head: 4, tie: 1, beer: 1, fill: 0, grab: 1 },
    { t: 11.3, h: [21, 24, 39, 24], head: -2, tie: 1, beer: 1, fill: 0, grab: 1 },  // over de kop
    { t: 12.0, h: [8, 40, 22, 40], head: 0, tie: 1, beer: 1, fill: 0, grab: 1 },    // opzij leggen
    { t: 12.4, h: [8, 40, 22, 40], head: 0, tie: 0, beer: 0, fill: 0 },
    { t: 13.2, h: REST, head: 0, tie: 0, beer: 0 },
  ];
  const ease = x => x < .5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
  const lerp = (a, b, k) => a + (b - a) * k;

  function pose(t) {
    let i = 0; while (i < K.length - 2 && t > K[i + 1].t) i++;
    const A = K[i], B = K[i + 1], k = ease(Math.max(0, Math.min(1, (t - A.t) / (B.t - A.t))));
    const h = A.h.map((v, j) => lerp(v, B.h[j], k));
    const headR = lerp(A.head, B.head, k);
    headOuter.setAttribute('transform', `rotate(${headR.toFixed(2)} 30 34)`);
    const look = (B.look || 0);
    pupils.forEach((p, j) => p.setAttribute('cx', (j ? 37.5 : 23.5) + (look === 1 ? 0 : look === 2 ? 1.6 : 0)));
    pupils.forEach(p => p.setAttribute('cy', look === 1 ? 24.6 : 23));
    const lh = drawWing(wingL, SL, [h[0], h[1]], -1), rh = drawWing(wingR, SR, [h[2], h[3]], 1);

    // das
    const tieState = A.tie === B.tie ? A.tie : (k < .5 ? A.tie : B.tie);
    tieWorn.setAttribute('opacity', tieState === 2 ? 1 : 0);
    tieLoose.setAttribute('opacity', tieState === 1 ? (A.tie === 0 ? k : B.tie === 0 ? 1 - k : 1) : 0);
    if (tieState === 2) {
      const grow = A.tie === 1 ? .4 + .6 * k : 1;
      blade.setAttribute('transform', `translate(30 38.6) scale(1 ${grow.toFixed(2)}) translate(-30 -38.6)`);
    }
    if (tieState === 1) {
      let a, b;
      if (A.grab || B.grab && k > .5) { a = lh; b = rh; }
      else { a = [25, 57.5]; b = [35, 57.5]; }          // ligt voor zijn voeten
      const mid = [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 2.5];
      const d = `M${a[0].toFixed(1)} ${a[1].toFixed(1)} Q${mid[0].toFixed(1)} ${mid[1].toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
      strip.setAttribute('d', d); stripGold.setAttribute('d', d);
      tail.setAttribute('d', `M${(b[0] - 1).toFixed(1)} ${b[1].toFixed(1)} L${(b[0] + 1).toFixed(1)} ${b[1].toFixed(1)} L${(b[0] + 1.6).toFixed(1)} ${(b[1] + 6).toFixed(1)} L${b[0].toFixed(1)} ${(b[1] + 7.5).toFixed(1)} L${(b[0] - 1.6).toFixed(1)} ${(b[1] + 6).toFixed(1)} Z`);
    }

    // bier
    const beerState = A.beer === B.beer ? A.beer : (k < .5 ? A.beer : B.beer);
    beer.setAttribute('opacity', beerState === 0 ? 0 : (A.beer === 0 ? k : B.beer === 0 ? 1 - k : 1));
    const fill = lerp(A.fill ?? 1, B.fill ?? 1, k);
    liquid.setAttribute('transform', `scale(1 ${Math.max(.02, fill).toFixed(3)})`);
    if (beerState === 2) {
      const tilt = lerp(A.tilt ?? 0, B.tilt ?? 0, k);
      beer.setAttribute('transform', `translate(${(rh[0] - 1).toFixed(2)} ${(rh[1] + 2).toFixed(2)}) rotate(${tilt.toFixed(1)})`);
    } else beer.setAttribute('transform', 'translate(51 58)');
  }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let t0 = 0, busy = false;
  pose(0);
  function step(now) {
    const t = (now - t0) / 1000;
    pose(Math.min(t, K[K.length - 1].t));
    if (t < K[K.length - 1].t) requestAnimationFrame(step);
    else { busy = false; svg.classList.remove('busy'); schedule(); }
  }
  function play() {
    const home = document.getElementById('home');
    if (reduce.matches || document.hidden || (home && home.hidden)) return schedule();
    busy = true; svg.classList.add('busy'); t0 = performance.now(); requestAnimationFrame(step);
  }
  function schedule(ms) { setTimeout(play, ms ?? 20000 + Math.random() * 25000); }
  // testen: #uil in de link laat hem meteen beginnen
  schedule(location.hash === '#uil' ? 800 : 7000);
  window.owlPose = pose;   // voor schermafbeeldingen
})();
