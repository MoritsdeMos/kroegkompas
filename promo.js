// Promotie-moment: groot scherm met draaiend embleem, lichtbundels, goudregen en de sirene.
(function () {
  const css = document.createElement('style');
  css.textContent = `
  #promo{position:fixed;inset:0;z-index:50;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center;
    background:radial-gradient(circle at 50% 42%,#1d2b66 0,#0b1030 55%,#04060f 100%);animation:prIn .3s ease-out both;cursor:pointer;-webkit-user-select:none;user-select:none}
  #promo.out{animation:prOut .45s ease-in forwards}
  #promo .rays{position:absolute;left:50%;top:42%;width:260vmax;height:260vmax;margin:-130vmax 0 0 -130vmax;
    background:repeating-conic-gradient(from 0deg,#ffd35c33 0deg 7deg,transparent 7deg 20deg);animation:prSpin 14s linear infinite;opacity:0;animation-delay:.9s;animation-fill-mode:both}
  #promo .rays.on{opacity:1;transition:opacity .6s}
  #promo .beam{position:absolute;bottom:-10%;width:34vmax;height:140%;transform-origin:50% 100%;
    background:linear-gradient(to top,#ff2d2d55,transparent 80%);filter:blur(6px);mix-blend-mode:screen}
  #promo .beam.b{background:linear-gradient(to top,#2d6bff66,transparent 80%)}
  #promo .beam.l{left:-12%;animation:prSweepL 2.2s ease-in-out infinite alternate}
  #promo .beam.r{right:-12%;animation:prSweepR 2.2s ease-in-out infinite alternate}
  #promo canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
  #promo .flash{position:absolute;inset:0;background:#fff;opacity:0;animation:prFlash .7s ease-out .85s}
  #promo .big{position:relative;width:min(62vw,240px);height:min(62vw,240px);perspective:800px;margin-top:-4vh}
  #promo .big .spin{width:100%;height:100%;animation:prBadge 1.1s cubic-bezier(.2,.9,.25,1.15) both}
  #promo .big svg{width:100%;height:100%;filter:drop-shadow(0 0 30px #ffd35caa) drop-shadow(0 14px 18px #000c)}
  #promo .big .shine{position:absolute;inset:0;border-radius:50%;overflow:hidden;pointer-events:none;-webkit-mask:radial-gradient(circle,#000 62%,transparent 64%);mask:radial-gradient(circle,#000 62%,transparent 64%)}
  #promo .big .shine::after{content:'';position:absolute;top:-20%;left:-60%;width:40%;height:140%;background:linear-gradient(90deg,transparent,#fff9,transparent);transform:rotate(20deg);animation:prShine 2.6s ease-in-out 1.4s infinite}
  #promo h2{position:relative;font:clamp(52px,15vw,84px)/.95 Bangers,sans-serif;letter-spacing:1px;color:#ffd35c;margin:22px 0 0;
    text-shadow:0 4px 0 #8a5f08,0 8px 18px #000,0 0 40px #ffb30088;animation:prStamp .55s cubic-bezier(.2,1.6,.4,1) 1.05s both}
  #promo .tot{position:relative;font:600 16px Archivo,sans-serif;letter-spacing:3px;text-transform:uppercase;color:#f6efe4cc;animation:prUp .5s ease-out 1.45s both}
  #promo .rk{position:relative;font:clamp(34px,10vw,54px)/1 Bangers,sans-serif;letter-spacing:.5px;color:#fff;padding:0 16px;
    text-shadow:0 3px 0 #000a,0 0 24px #2d6bffaa;animation:prUp .6s cubic-bezier(.2,1.4,.4,1) 1.6s both}
  #promo .tap{position:absolute;bottom:calc(env(safe-area-inset-bottom) + 26px);font:600 13px Archivo,sans-serif;color:#f6efe499;animation:prUp .5s ease-out 3s both}
  @keyframes prIn{from{opacity:0}}
  @keyframes prOut{to{opacity:0;transform:scale(1.06)}}
  @keyframes prSpin{to{transform:rotate(360deg)}}
  @keyframes prSweepL{from{transform:rotate(-38deg)}to{transform:rotate(18deg)}}
  @keyframes prSweepR{from{transform:rotate(38deg)}to{transform:rotate(-18deg)}}
  @keyframes prFlash{0%{opacity:.85}100%{opacity:0}}
  @keyframes prBadge{0%{transform:translateY(-70vh) rotateY(0) scale(.35)}70%{transform:translateY(0) rotateY(1080deg) scale(1.18)}100%{transform:translateY(0) rotateY(1080deg) scale(1)}}
  @keyframes prShine{0%{left:-60%}45%,100%{left:130%}}
  @keyframes prStamp{0%{opacity:0;transform:scale(3) rotate(-8deg)}60%{opacity:1;transform:scale(.92) rotate(2deg)}100%{transform:scale(1) rotate(-3deg)}}
  @keyframes prUp{from{opacity:0;transform:translateY(24px)}}
  @media (prefers-reduced-motion:reduce){#promo *{animation-duration:.01s!important;animation-delay:0s!important}}`;
  document.head.appendChild(css);

  let busy = false;
  window.kkPromote = function (level, rankName, badgeSvg) {
    if (busy) return; busy = true;
    const o = document.createElement('div');
    o.id = 'promo'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Gepromoveerd tot ' + rankName);
    o.innerHTML = '<div class="rays"></div><div class="beam l"></div><div class="beam b r"></div><canvas></canvas><div class="flash"></div>' +
      '<div class="big"><div class="spin"></div><div class="shine"></div></div><h2>Gepromoveerd!</h2><div class="tot">tot</div><div class="rk"></div><div class="tap">Tik om verder te gaan</div>';
    o.querySelector('.spin').innerHTML = badgeSvg;
    o.querySelector('.rk').textContent = rankName;
    document.body.appendChild(o);
    setTimeout(() => o.querySelector('.rays').classList.add('on'), 900);
    if (window.kkSiren) kkSiren();
    if (navigator.vibrate) navigator.vibrate([120, 80, 120, 80, 400]);

    // goudregen: een explosie als het embleem landt, daarna dwarrelende glitters
    const cv = o.querySelector('canvas'), x = cv.getContext('2d'), dpr = devicePixelRatio || 1;
    const W = cv.width = innerWidth * dpr, H = cv.height = innerHeight * dpr;
    const cols = ['#ffd35c', '#fff3b0', '#f5b700', '#ffffff', '#e0a92a'];
    const parts = [];
    const burst = () => {
      const cx = W / 2, cy = H * .38;
      for (let i = 0; i < 160; i++) {
        const a = Math.random() * Math.PI * 2, v = (4 + Math.random() * 11) * dpr;
        parts.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3 * dpr, s: (2 + Math.random() * 4) * dpr, c: cols[Math.random() * 5 | 0], r: Math.random() * 6, vr: (Math.random() - .5) * .4, life: 1 });
      }
    };
    const t0 = performance.now();
    let burstDone = false, raf;
    (function step(t) {
      const el = (t - t0) / 1000;
      if (!burstDone && el > .9) { burstDone = true; burst(); }
      if (el > 1 && el < 7 && Math.random() < .7) parts.push({ x: Math.random() * W, y: -10, vx: (Math.random() - .5) * dpr, vy: (1.5 + Math.random() * 2) * dpr, s: (1.5 + Math.random() * 3) * dpr, c: cols[Math.random() * 5 | 0], r: Math.random() * 6, vr: (Math.random() - .5) * .2, life: 1, fall: true });
      x.clearRect(0, 0, W, H);
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.x += p.vx; p.y += p.vy; p.r += p.vr;
        if (p.fall) p.vx += Math.sin(t / 300 + i) * .02 * dpr; else { p.vx *= .97; p.vy = p.vy * .97 + .25 * dpr; p.life -= .006; }
        if (p.y > H + 20 || p.life <= 0) { parts.splice(i, 1); continue; }
        x.save(); x.globalAlpha = Math.max(0, p.life); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c;
        x.fillRect(-p.s, -p.s / 2.5, p.s * 2, p.s / 1.25); x.restore();
      }
      raf = requestAnimationFrame(step);
    })(t0);

    let closable = false;
    setTimeout(() => closable = true, 2500);
    const close = () => {
      if (!closable || !o.isConnected) return;
      o.classList.add('out');
      setTimeout(() => { cancelAnimationFrame(raf); o.remove(); busy = false; }, 450);
    };
    o.addEventListener('click', close);
    setTimeout(() => { closable = true; close(); }, 9000);
  };

  // voorbeeld: #promotie
  if (location.hash === '#promotie') addEventListener('load', () => setTimeout(() => {
    const l = 4, r = window.rank;
    kkPromote(l, r ? r.ranks[l].n : 'Kutjesinspecteur', r ? r.badge(l, 220) : '');
  }, 300));
})();
