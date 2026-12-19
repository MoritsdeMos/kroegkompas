// Kompas-gekte: soms heeft het kompas er zelf ook al een paar op.
// Bij ongeveer 1 op de 5 keer kompas openen, ergens na 12-30 seconden: de naald tolt rond, het glas loopt vol bier met bubbels,
// de roos slingert, "hik!", en na een paar seconden zakt het bier weg en wijst de naald weer gewoon de goede kant op.
// Alleen als je nog meer dan 60 m van de kroeg bent (dichtbij heb je de pijl echt nodig). Test: #gekte (elke 9 s).
(function () {
  const DEMO = /^#gekte\b/.test(location.hash);
  const CHANCE = 0.2, DUR = 6200;
  const $ = id => document.getElementById(id);
  const nav = $('nav'), dial = nav && nav.querySelector('.dial');
  if (!dial) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const css = document.createElement('style');
  css.textContent = `
  .dial.drunk #arrow>svg{animation:gkSpin ${DUR}ms cubic-bezier(.3,0,.3,1) both}
  .dial.drunk #roseSvg{animation:gkRose ${DUR}ms ease-in-out both}
  .dial.drunk{animation:gkShake ${DUR}ms ease-in-out both}
  @keyframes gkSpin{0%{transform:rotate(0)}22%{transform:rotate(900deg)}30%{transform:rotate(760deg)}38%{transform:rotate(980deg)}46%{transform:rotate(830deg)}
    54%{transform:rotate(1150deg)}62%{transform:rotate(1050deg)}70%{transform:rotate(1120deg)}78%{transform:rotate(1060deg)}88%{transform:rotate(1086deg)}100%{transform:rotate(1080deg)}}
  @keyframes gkRose{0%,100%{transform:rotate(0)}15%{transform:rotate(-25deg)}35%{transform:rotate(30deg)}55%{transform:rotate(-18deg)}75%{transform:rotate(10deg)}90%{transform:rotate(-3deg)}}
  @keyframes gkShake{0%,100%{transform:none}8%{transform:translate(-4px,2px) rotate(-3deg)}16%{transform:translate(5px,-2px) rotate(4deg)}24%{transform:translate(-3px,0) rotate(-2deg)}
    40%{transform:translate(2px,3px) rotate(2deg) scale(1.02)}60%{transform:translate(-2px,-1px) rotate(-1deg)}80%{transform:rotate(.5deg)}}
  .gkBeer{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:0}
  .dial.drunk .gkBeer{animation:gkFade ${DUR}ms linear both}
  @keyframes gkFade{0%{opacity:0}6%,82%{opacity:1}100%{opacity:0}}
  .gkLiquid{animation:gkFill ${DUR}ms cubic-bezier(.4,0,.3,1) both}
  @keyframes gkFill{0%{transform:translateY(190px)}30%{transform:translateY(40px)}45%{transform:translateY(55px)}60%{transform:translateY(35px)}78%{transform:translateY(50px)}100%{transform:translateY(200px)}}
  .gkWave{animation:gkWave 1.1s linear infinite}
  @keyframes gkWave{to{transform:translateX(-80px)}}
  .gkBub{animation:gkBub 1.6s ease-in infinite}
  @keyframes gkBub{0%{transform:translateY(0);opacity:0}15%{opacity:.9}100%{transform:translateY(-110px);opacity:0}}
  .gkHik{position:absolute;font:36px/1 Bangers,sans-serif;letter-spacing:1px;color:var(--gold);text-shadow:0 2px 0 #000,0 0 12px #000;pointer-events:none;opacity:0;z-index:2}
  .gkHik.on{animation:gkHik 1.3s cubic-bezier(.2,1.6,.4,1) both}
  @keyframes gkHik{0%{opacity:0;transform:translateY(10px) scale(.3) rotate(var(--r))}25%{opacity:1;transform:translateY(0) scale(1.15) rotate(var(--r))}75%{opacity:1}100%{opacity:0;transform:translateY(-30px) scale(1) rotate(var(--r))}}
  `;
  document.head.append(css);

  // bier in het glas: geklemd binnen de wijzerplaat, met golfje, schuim en bubbels; tussen roos en naald
  let bubs = '';
  for (let i = 0; i < 16; i++) {
    const x = 30 + (i * 37) % 140, y = 150 + (i * 23) % 40, r = 1.2 + (i % 4) * .6;
    bubs += `<circle class="gkBub" cx="${x}" cy="${y}" r="${r}" fill="#fff6d6" style="animation-delay:${(i * .19) % 1.6}s"/>`;
  }
  const beer = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  beer.setAttribute('viewBox', '0 0 200 200'); beer.setAttribute('class', 'gkBeer'); beer.setAttribute('aria-hidden', 'true');
  beer.innerHTML = `<defs><clipPath id="gkClip"><circle cx="100" cy="100" r="90"/></clipPath>
    <linearGradient id="gkAmber" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc93c" stop-opacity=".88"/><stop offset="1" stop-color="#c46f07" stop-opacity=".92"/></linearGradient></defs>
    <g clip-path="url(#gkClip)"><g class="gkLiquid">
      <g class="gkWave"><path d="M-40 10 Q-20 0 0 10 T40 10 T80 10 T120 10 T160 10 T200 10 T240 10 T280 10 V260 H-40 Z" fill="url(#gkAmber)"/>
        <path d="M-40 10 Q-20 0 0 10 T40 10 T80 10 T120 10 T160 10 T200 10 T240 10 T280 10 V20 Q260 28 240 20 T200 20 T160 20 T120 20 T80 20 T40 20 T0 20 T-40 20 Z" fill="#fffaf0"/>
        <g fill="#fffaf0"><circle cx="10" cy="8" r="5"/><circle cx="55" cy="6" r="6"/><circle cx="100" cy="9" r="5"/><circle cx="150" cy="6" r="6"/><circle cx="200" cy="8" r="5"/><circle cx="245" cy="7" r="6"/></g></g>
      ${bubs}
    </g></g>`;
  $('arrow').before(beer);

  function dist() {
    const t = ($('dist').textContent || '').replace(',', '.');
    const n = parseFloat(t); if (isNaN(n)) return 0;
    return /km/.test(t) ? n * 1000 : n;
  }
  function hik(delay, x, y, r) {
    setTimeout(() => {
      const h = document.createElement('div'); h.className = 'gkHik'; h.textContent = 'hik!';
      h.style.left = x + '%'; h.style.top = y + '%'; h.style.setProperty('--r', r + 'deg');
      dial.append(h); requestAnimationFrame(() => h.classList.add('on'));
      setTimeout(() => h.remove(), 1400);
    }, delay);
  }

  let busy = false;
  function go() {
    if (busy || nav.hidden) return;
    busy = true;
    if (!reduce) dial.classList.add('drunk');
    hik(900, 4, 10, -12); hik(2500, 70, 4, 10); hik(4100, 10, 70, -6);
    if (navigator.vibrate) try { navigator.vibrate([80, 120, 80, 400, 60]); } catch (e) {}
    setTimeout(() => { dial.classList.remove('drunk'); busy = false; }, DUR + 50);
  }
  window.kompasGekte = go;

  // ingeplande gekte per keer dat het kompas opengaat
  let timer = null;
  function arm() {
    clearTimeout(timer); timer = null;
    if (nav.hidden || (!DEMO && Math.random() > CHANCE)) return;
    timer = setTimeout(function tryIt() {
      if (nav.hidden) return;
      if (DEMO || dist() > 60) go();
      if (DEMO) timer = setTimeout(tryIt, 9000);
    }, DEMO ? 1500 : 12000 + Math.random() * 18000);
  }
  new MutationObserver(arm).observe(nav, { attributes: true, attributeFilter: ['hidden'] });
  arm();
})();
