// Agent-skins: hoe hoger jouw rang, hoe mooier het pak van de agent op het beginscherm.
// Volgorde = rang-niveau uit rank.js (0 Aspirant ... 7 Hoofdcommissaris pils). Gekozen door Morits.
// Coördinaten: romp-lokaal (0,0 = heup, romp tot y=-66), hoofd-lokaal via translate(1 -84), kijkt naar rechts.
(() => {
  const HEAD = s => `<g transform="translate(1 -84)">${s}</g>`;
  const sparkle = (x, y, d, c = '#fff6c2') => `<path d="M${x} ${y - 4} L${x + 1} ${y - 1} L${x + 4} ${y} L${x + 1} ${y + 1} L${x} ${y + 4} L${x - 1} ${y + 1} L${x - 4} ${y} L${x - 1} ${y - 1} Z" fill="${c}" opacity="0"><animate attributeName="opacity" values="0;1;0" dur="1.6s" begin="${d}s" repeatCount="indefinite"/></path>`;
  const aviator = (frame, lens) => `
    <path d="M-8 -2.5 L2 -3.5" stroke="${frame}" stroke-width="1.1"/>
    <path d="M1.5 -4.6 L11.5 -4.6 Q12 1.8 7.4 2.6 Q2.6 2.6 1.5 -1.5 Z" fill="url(#${lens})" stroke="${frame}" stroke-width="1.1"/>
    <path d="M3.5 -3.4 L6.5 -3.4 L4 0.5 Z" fill="#fff" opacity=".55"/>`;

  const star = (cx, cy, R, r, n) => { let p = ''; for (let i = 0; i < n * 2; i++) { const a = Math.PI * i / n - Math.PI / 2, d = i % 2 ? r : R; p += (i ? 'L' : 'M') + (cx + d * Math.cos(a)).toFixed(2) + ' ' + (cy + d * Math.sin(a)).toFixed(2) + ' '; } return p + 'Z'; };
  const SKINS = [
    { id: 'aspirant', rang: 'Aspirant', pts: 0, naam: 'Het standaardpak',
      uitleg: 'Zoals hij nu rent: blauw uniform, gewone pet, handboeien.' },

    { id: 'brigadier', rang: 'Brigadier', pts: 2, naam: 'Pilotenbril en dikke snor',
      uitleg: 'Spiegelende pilotenbril, een stevige krulsnor en twee strepen op de schouder.',
      defs: `<linearGradient id="sBriLens" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd27a"/><stop offset=".45" stop-color="#d0633a"/><stop offset="1" stop-color="#3b1c4a"/></linearGradient>`,
      hide: ['stache'],
      over: `
        <path d="M-11 -66 L-1 -66 L-1 -60 L-11 -61 Z" fill="#0f1526"/>
        <path d="M-10 -64.5 L-6 -62.5 L-2 -64.5 M-10 -62 L-6 -60 L-2 -62" stroke="#e8f22e" stroke-width="1.2" fill="none"/>` +
        HEAD(`<path d="M0.5 4.8 Q5 1.2 10.5 3.6 Q14 3.2 14.6 0.6 Q16 4.6 12 6 Q7 4.4 1.5 6.6 Z" fill="#3a2414" stroke="#24160c" stroke-width=".6"/>` + aviator('#c9a227', 'sBriLens')) },

    { id: 'fluit', rang: 'Agent Fluit', pts: 5, naam: 'Engelse bobby-helm',
      uitleg: 'Zo\'n hoge zwarte Londense politiehelm met zilveren ster. Hij wiebelt bij elke stap heen en weer. Zilveren fluitketting op de borst.',
      defs: `<linearGradient id="bbHelm" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#070a12"/><stop offset=".55" stop-color="#1f2740"/><stop offset="1" stop-color="#0b0f1a"/></linearGradient>
        <linearGradient id="bbSilver" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#b9c0ca"/><stop offset="1" stop-color="#6d7682"/></linearGradient>`,
      hide: ['cap'],
      over: `
        <path d="M9 -63 Q6 -53 -3 -50" stroke="#c9ced6" stroke-width="1.1" fill="none" stroke-dasharray="1.3 .7"/>
        <rect x="-8" y="-52" width="6" height="3" rx="1.2" fill="url(#bbSilver)"/>` +
        HEAD(`<g><animateTransform attributeName="transform" type="rotate" values="-5 0 -5;6 0 -5;-5 0 -5" dur=".42s" repeatCount="indefinite"/>
          <path d="M-12 -4 Q-13.5 -14 -8.5 -25 Q-4.5 -36.5 1 -37.5 Q6.5 -36.5 10.5 -25 Q15.5 -14 14 -4 Q1 -1.5 -12 -4 Z" fill="url(#bbHelm)" stroke="#000" stroke-width=".7"/>
          <path d="M-13.5 -4.2 Q1 -0.5 16 -4.8 Q16.5 -2.6 15 -2 Q1 1.2 -13.5 -2 Z" fill="#05070d"/>
          <path d="M-9.5 -22 Q1 -26 11.5 -22" stroke="#2c3654" stroke-width="1" fill="none"/>
          <rect x="-1" y="-41" width="4" height="4.2" rx="1" fill="url(#bbSilver)"/>
          <path d="${star(2.5, -14, 5.6, 2.6, 8)}" fill="url(#bbSilver)" stroke="#5c6470" stroke-width=".4"/>
          <circle cx="2.5" cy="-14" r="1.6" fill="#1d3a7a"/>
          <path d="M-6 -29 Q-3 -34 1 -35" stroke="#fff" stroke-opacity=".28" stroke-width="1.6" fill="none"/></g>
        <path d="M-8 -3 Q-2 9.5 8.5 8.5" stroke="#111" stroke-width="1.2" fill="none"/>`) },
    { id: 'poes', rang: 'Poes patrouille', pts: 10, naam: 'Kattenoren en staart',
      uitleg: 'Kattenoortjes op de pet, snorharen, een roze pootjes-embleem en een staart die meezwiept.',
      defs: `<linearGradient id="sTail" x1="0" x2="1"><stop offset="0" stop-color="#c66a1e"/><stop offset="1" stop-color="#f0a04b"/></linearGradient>`,
      under: `<path stroke="url(#sTail)" stroke-width="6" stroke-linecap="round" fill="none" d="M-11 -10 Q-30 -12 -32 -32 Q-33 -44 -24 -46">
          <animate attributeName="d" dur=".9s" repeatCount="indefinite" values="M-11 -10 Q-30 -12 -32 -32 Q-33 -44 -24 -46;M-11 -10 Q-34 -6 -40 -24 Q-44 -36 -36 -42;M-11 -10 Q-30 -12 -32 -32 Q-33 -44 -24 -46"/></path>
        <path stroke="#7a3d0e" stroke-width="2" stroke-dasharray="2 5" fill="none" d="M-15 -10 Q-30 -12 -32 -32">
          <animate attributeName="d" dur=".9s" repeatCount="indefinite" values="M-15 -10 Q-30 -12 -32 -32;M-15 -10 Q-34 -6 -40 -24;M-15 -10 Q-30 -12 -32 -32"/></path>`,
      over: `
        <g transform="translate(-4 -52)"><ellipse cx="0" cy="1.5" rx="2.6" ry="2.2" fill="#ff7eb6"/><circle cx="-2.6" cy="-1.6" r="1.1" fill="#ff7eb6"/><circle cx="0" cy="-2.6" r="1.1" fill="#ff7eb6"/><circle cx="2.6" cy="-1.6" r="1.1" fill="#ff7eb6"/></g>` +
        HEAD(`
          <path d="M-9 -13 L-7 -24 L0 -15 Z" fill="#141b2e" stroke="#0a0f1c" stroke-width=".8"/><path d="M-7.6 -14.5 L-6.8 -20.5 L-2.6 -15.4 Z" fill="#ff9fc8"/>
          <path d="M1 -15.5 L6 -25 L10 -13.5 Z" fill="#141b2e" stroke="#0a0f1c" stroke-width=".8"/><path d="M3 -15.2 L6 -21.4 L8.5 -14.4 Z" fill="#ff9fc8"/>
          <circle cx="11.6" cy="0.6" r="1.4" fill="#ff7eb6"/>
          <g stroke="#f5efe6" stroke-width=".6" stroke-linecap="round"><path d="M10 3 L19 0.5"/><path d="M10 3.6 L19.5 3.6"/><path d="M10 4.2 L18.5 6.8"/></g>`) },

    { id: 'inspecteur', rang: 'Kutjesinspecteur', pts: 16, naam: 'Speurneus met loep',
      uitleg: 'Geruite jagerspet, tweed cape, een pijp die rookt en een vergrootglas in plaats van handboeien.',
      defs: `<pattern id="sCheck" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#8a6a43"/><path d="M0 0.8 H6 M0 3.8 H6" stroke="#5e4426" stroke-width="1"/><path d="M0.8 0 V6 M3.8 0 V6" stroke="#a9875a" stroke-width=".8"/></pattern>
             <linearGradient id="sTweed" x1="0" x2="1"><stop offset="0" stop-color="#5b4329"/><stop offset=".55" stop-color="#8a6a43"/><stop offset="1" stop-color="#6b4f31"/></linearGradient>
             <radialGradient id="sGlass"><stop offset="0" stop-color="#e8f6ff" stop-opacity=".25"/><stop offset=".8" stop-color="#bfe3ff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity=".8"/></radialGradient>`,
      uni: 'url(#sTweed)', arm: '#7a5c39', armBack: '#4a3620', legs: ['#3b2e22', '#4a3a2b'], legBack: '#2a2018',
      hide: ['cap', 'stripe', 'collar'],
      over: `
        <path d="M-14 -67 Q0 -71 14 -67 L20 -40 Q0 -34 -20 -40 Z" fill="url(#sCheck)" stroke="#4a3620" stroke-width="1"/>
        <path d="M-14 -67 Q0 -71 14 -67 L20 -40 Q0 -34 -20 -40 Z" fill="url(#rUni)" opacity=".18"/>` +
        HEAD(`
          <path d="M-11 -4 Q-12 -17 1 -17.5 Q12 -17 12 -5 Z" fill="url(#sCheck)" stroke="#4a3620" stroke-width=".9"/>
          <path d="M10 -6 Q16 -6 19 -3.5 Q14 -3 10 -4 Z" fill="url(#sCheck)" stroke="#4a3620" stroke-width=".8"/>
          <path d="M-9 -6 Q-15 -5 -17 -1 Q-12 -2 -9 -4 Z" fill="url(#sCheck)" stroke="#4a3620" stroke-width=".8"/>
          <path d="M-2 -17 Q1 -20 4 -17" stroke="#4a3620" stroke-width="1.2" fill="none"/>
          <path d="M8 6 Q13 9 15 8" stroke="#2a1a10" stroke-width="1.8" fill="none"/><path d="M14 4 L17.5 4 L17 10 Q15.5 11.5 14 10 Z" fill="#5a3418" stroke="#2a1a10" stroke-width=".8"/>
          <g fill="#d8d2c8"><circle cx="16" cy="1" r="1.5" opacity="0"><animate attributeName="opacity" values="0;.7;0" dur="1.8s" repeatCount="indefinite"/><animate attributeName="cy" values="2;-14" dur="1.8s" repeatCount="indefinite"/><animate attributeName="r" values="1.2;3.6" dur="1.8s" repeatCount="indefinite"/></circle>
            <circle cx="16" cy="1" r="1.5" opacity="0"><animate attributeName="opacity" values="0;.7;0" dur="1.8s" begin=".9s" repeatCount="indefinite"/><animate attributeName="cy" values="2;-14" dur="1.8s" begin=".9s" repeatCount="indefinite"/><animate attributeName="cx" values="16;11" dur="1.8s" begin=".9s" repeatCount="indefinite"/><animate attributeName="r" values="1.2;3.6" dur="1.8s" begin=".9s" repeatCount="indefinite"/></circle></g>`),
      cuffs: `<rect x="-1.6" y="0" width="3.2" height="12" rx="1.4" fill="#5a3418" transform="rotate(-30)"/>
        <circle cx="7" cy="12" r="7.5" fill="url(#sGlass)" stroke="#c9a227" stroke-width="2.2"/>
        <path d="M3 9 Q5 6.5 8 6.5" stroke="#fff" stroke-width="1.2" fill="none" opacity=".8"/>` },

    { id: 'foef', rang: 'Rechercheur Natte Foef', pts: 25, naam: 'Undercover in de regen',
      uitleg: 'Trenchcoat met opgezette kraag, hoed, zonnebril en een eigen regenwolkje dat hem overal achtervolgt.',
      defs: `<linearGradient id="sTrench" x1="0" x2="1"><stop offset="0" stop-color="#8f7a52"/><stop offset=".55" stop-color="#c9b07a"/><stop offset="1" stop-color="#a48c5c"/></linearGradient>
             <linearGradient id="sShade" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a4f5a"/><stop offset=".5" stop-color="#111"/><stop offset="1" stop-color="#000"/></linearGradient>`,
      uni: 'url(#sTrench)', arm: '#b39a68', armBack: '#6e5c3a', legs: ['#26282e', '#33363d'], legBack: '#1a1b20',
      hide: ['cap', 'stripe', 'collar', 'radio', 'holster', 'pouch', 'badge', 'belt'],
      under: `<path d="M-13 -4 L-22 20 Q-6 25 4 21 L12 -4 Z" fill="url(#sTrench)" stroke="#6e5c3a" stroke-width="1">
          <animate attributeName="d" dur=".44s" repeatCount="indefinite" values="M-13 -4 L-22 20 Q-6 25 4 21 L12 -4 Z;M-13 -4 L-26 18 Q-9 25 2 21 L12 -4 Z;M-13 -4 L-22 20 Q-6 25 4 21 L12 -4 Z"/></path>`,
      over: `
        <path d="M-13.5 -10 L13 -10 L13 -5 L-13.5 -5 Z" fill="#8a7448"/><rect x="-2" y="-10.5" width="6" height="6" fill="none" stroke="#3a3020" stroke-width="1.2"/>
        <path d="M1 -66 L-2 -30 M-6 -50 L-6 -50" stroke="#7d6942" stroke-width="1"/>
        <g fill="#3a3020"><circle cx="3.5" cy="-46" r="1.1"/><circle cx="3.5" cy="-34" r="1.1"/><circle cx="3.5" cy="-22" r="1.1"/></g>
        <path d="M-12 -66 L-14 -80 L-4 -70 Z M11 -66 L13 -77 L5 -68 Z" fill="#b39a68" stroke="#6e5c3a" stroke-width=".9"/>
        <g transform="translate(-4 -132)">
          <g fill="#8b93a3"><ellipse cx="0" cy="0" rx="16" ry="7"/><circle cx="-8" cy="-4" r="7"/><circle cx="4" cy="-7" r="9"/><circle cx="12" cy="-2" r="6"/></g>
          <g fill="#aab2c0"><circle cx="2" cy="-9" r="5"/><circle cx="-9" cy="-6" r="4"/></g>
          <g stroke="#7cc6ff" stroke-width="1.3" stroke-linecap="round">
            <path d="M-8 6 L-9 12"><animateTransform attributeName="transform" type="translate" values="0 0;-4 34" dur=".6s" repeatCount="indefinite"/></path>
            <path d="M0 6 L-1 12"><animateTransform attributeName="transform" type="translate" values="0 0;-4 34" dur=".6s" begin=".2s" repeatCount="indefinite"/></path>
            <path d="M8 6 L7 12"><animateTransform attributeName="transform" type="translate" values="0 0;-4 34" dur=".6s" begin=".4s" repeatCount="indefinite"/></path>
            <path d="M-4 6 L-5 12"><animateTransform attributeName="transform" type="translate" values="0 0;-4 34" dur=".6s" begin=".3s" repeatCount="indefinite"/></path>
            <path d="M4 6 L3 12"><animateTransform attributeName="transform" type="translate" values="0 0;-4 34" dur=".6s" begin=".1s" repeatCount="indefinite"/></path>
          </g>
        </g>` +
        HEAD(`
          <path d="M-8 -2.5 L2 -3.5" stroke="#111" stroke-width="1.2"/><path d="M1.5 -4.8 L11.6 -4.8 Q11.6 0.8 7 1.4 Q2.6 1.4 1.5 -1.8 Z" fill="url(#sShade)" stroke="#000" stroke-width=".8"/>
          <path d="M-16 -6.5 Q1 -11 19 -7 Q20 -4.8 17 -4.6 Q1 -7.5 -15 -4 Z" fill="#2b2a2c" stroke="#121112" stroke-width=".8"/>
          <path d="M-9 -7.5 Q-10 -19 1 -19.5 Q10 -19.5 11 -8 Z" fill="#323133" stroke="#121112" stroke-width=".8"/>
          <path d="M-9.2 -10 L10.8 -10.4 L10.9 -7.8 L-9 -7.4 Z" fill="#7a1f1f"/>
          <path d="M-2 -19.3 Q1 -16 4 -19.3" stroke="#1a191b" stroke-width="1" fill="none"/>
          <g fill="#7cc6ff"><circle cx="18" cy="-4" r="1.1"><animate attributeName="cy" values="-4;10" dur=".8s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur=".8s" repeatCount="indefinite"/></circle>
            <circle cx="-15" cy="-3" r="1.1"><animate attributeName="cy" values="-3;12" dur=".9s" begin=".4s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur=".9s" begin=".4s" repeatCount="indefinite"/></circle></g>`) },

    { id: 'commissaris', rang: 'Commissaris pils', pts: 40, naam: 'Galatenue met goud',
      uitleg: 'Donker galapak met gouden epauletten, een gouden schouderkoord, medailles en een pet met gouden eikenloof en een pilsje als embleem.',
      defs: `<linearGradient id="sGala" x1="0" x2="1"><stop offset="0" stop-color="#0d1430"/><stop offset=".55" stop-color="#1d2a55"/><stop offset="1" stop-color="#121c3e"/></linearGradient>
             <linearGradient id="sGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a8"/><stop offset=".45" stop-color="#e0b23a"/><stop offset="1" stop-color="#9a6d12"/></linearGradient>`,
      uni: 'url(#sGala)', arm: '#1d2a55', armBack: '#0d1430', legs: ['#0d1430', '#18224a'], legBack: '#0a0f24',
      hide: ['stripe', 'radio', 'badge', 'capStripe', 'capBadge', 'pouch'],
      capDome: '#0d1430',
      over: `
        <path d="M-12 -66 L-1 -66 L-1 -61 L-12 -61.5 Z" fill="url(#sGold)" stroke="#7a560c" stroke-width=".6"/>
        <g stroke="#d4a52c" stroke-width="1.1"><path d="M-12 -61 L-12.5 -57 M-10 -61 L-10.3 -57 M-8 -61 L-8 -57 M-6 -61 L-6 -57 M-4 -61 L-4 -57 M-2 -61 L-2 -57"/></g>
        <path d="M-1 -63 Q6 -54 10 -44 M1 -63 Q9 -56 12 -48" stroke="url(#sGold)" stroke-width="1.6" fill="none"/>
        <g><rect x="-9" y="-52" width="3" height="5" fill="#c0392b"/><rect x="-6" y="-52" width="3" height="5" fill="#2e86de"/><rect x="-3" y="-52" width="3" height="5" fill="#27ae60"/>
          <circle cx="-7.5" cy="-45" r="1.8" fill="url(#sGold)"/><circle cx="-4.5" cy="-45" r="1.8" fill="#d7dbe0"/><circle cx="-1.5" cy="-45" r="1.8" fill="url(#sGold)"/></g>
        <g fill="url(#sGold)"><circle cx="4" cy="-38" r="1.3"/><circle cx="4" cy="-30" r="1.3"/><circle cx="4" cy="-22" r="1.3"/><circle cx="4" cy="-14" r="1.3"/></g>
        <rect x="-13" y="-8" width="26" height="6" fill="url(#sGold)"/><rect x="-2" y="-9" width="6" height="8" rx="1" fill="#0d1430" stroke="#e0b23a" stroke-width="1"/>` +
        HEAD(`
          <path d="M-11.5 -8 L12.5 -8 L12.5 -5 L-11.5 -5 Z" fill="url(#sGold)"/>
          <g fill="#f2cf5e"><ellipse cx="7" cy="-6" rx="2.2" ry="1" transform="rotate(-20 7 -6)"/><ellipse cx="11" cy="-5.8" rx="2.2" ry="1" transform="rotate(-10 11 -5.8)"/><ellipse cx="14.5" cy="-5.4" rx="2" ry=".9"/></g>
          <path d="M3 -7.5 L17 -6 Q16 -3.5 3 -4.5 Z" fill="#0a0a0a"/><path d="M4 -6.6 L16 -5.4" stroke="#e0b23a" stroke-width=".9"/>
          <g transform="translate(0 -12.5)"><rect x="-2.4" y="-3" width="4.4" height="6" rx=".8" fill="#f7b733" stroke="#7a560c" stroke-width=".6"/><path d="M-2.6 -3 Q-0.4 -5 2.2 -3 Z" fill="#fffdf6"/><path d="M2 -1.6 Q4 -1 2 1.4" stroke="#7a560c" stroke-width=".7" fill="none"/></g>`) },

    { id: 'hoofdcommissaris', rang: 'Hoofdcommissaris pils', pts: 60, naam: 'Gouden uniform met cape',
      uitleg: 'Alles goud: glimmend uniform, gouden pet met kroontje, gouden pilotenbril, rode cape die wappert, gouden handboeien en fonkelingen.',
      defs: `<linearGradient id="sGoldUni" x1="0" x2="1"><stop offset="0" stop-color="#a87a14"/><stop offset=".35" stop-color="#f6d469"/><stop offset=".55" stop-color="#fff3b8"/><stop offset=".75" stop-color="#e3b13b"/><stop offset="1" stop-color="#b8861c"/></linearGradient>
             <linearGradient id="sGold2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a8"/><stop offset=".45" stop-color="#e0b23a"/><stop offset="1" stop-color="#9a6d12"/></linearGradient>
             <linearGradient id="sCape" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d0202a"/><stop offset="1" stop-color="#7a0c14"/></linearGradient>
             <linearGradient id="sGoldLens" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6c2"/><stop offset=".4" stop-color="#e0a020"/><stop offset="1" stop-color="#5a3a06"/></linearGradient>`,
      uni: 'url(#sGoldUni)', arm: '#e8bf4a', armBack: '#9a6d12', legs: ['#2a1d06', '#3a2a0c'], legBack: '#1e1504',
      hide: ['stripe', 'radio', 'badge', 'stache', 'capStripe', 'capBadge', 'pouch', 'holster'],
      capDome: 'url(#sGold2)', collar: '#7a0c14',
      under: `<path fill="url(#sCape)" stroke="#5a0810" stroke-width="1" d="M-10 -66 Q-30 -50 -46 -20 Q-36 -14 -28 -18 Q-22 -12 -14 -16 L-6 -60 Z">
          <animate attributeName="d" dur=".5s" repeatCount="indefinite" values="M-10 -66 Q-30 -50 -46 -20 Q-36 -14 -28 -18 Q-22 -12 -14 -16 L-6 -60 Z;M-10 -66 Q-34 -54 -54 -34 Q-44 -24 -36 -28 Q-28 -18 -18 -22 L-6 -60 Z;M-10 -66 Q-30 -50 -46 -20 Q-36 -14 -28 -18 Q-22 -12 -14 -16 L-6 -60 Z"/></path>`,
      over: `
        <path d="M-12 -66 L-1 -66 L-1 -61 L-12 -61.5 Z" fill="#7a0c14" stroke="#e0b23a" stroke-width=".8"/>
        <g stroke="#fff0a8" stroke-width="1.1"><path d="M-12 -61 L-12.5 -56 M-10 -61 L-10.3 -56 M-8 -61 L-8 -56 M-6 -61 L-6 -56 M-4 -61 L-4 -56 M-2 -61 L-2 -56"/></g>
        <path d="M-1 -63 Q6 -54 10 -44" stroke="#d0202a" stroke-width="2" fill="none"/>
        <g><rect x="-10" y="-52" width="3" height="5" fill="#c0392b"/><rect x="-7" y="-52" width="3" height="5" fill="#fff"/><rect x="-4" y="-52" width="3" height="5" fill="#2e86de"/>
          <path d="M-7 -46 L-5.5 -42.5 L-1.8 -42.5 L-4.8 -40.2 L-3.6 -36.6 L-7 -38.8 L-10.4 -36.6 L-9.2 -40.2 L-12.2 -42.5 L-8.5 -42.5 Z" fill="#fff3b8" stroke="#9a6d12" stroke-width=".6"/></g>
        <rect x="-13" y="-8" width="26" height="6" fill="#7a0c14"/><rect x="-2" y="-9" width="7" height="8" rx="1" fill="url(#sGold2)" stroke="#7a560c" stroke-width=".8"/>
        ${sparkle(-16, -40, 0)}${sparkle(14, -58, .5)}${sparkle(6, -20, 1.0)}` +
        HEAD(`
          <path d="M0.5 4.8 Q5 1.2 10.5 3.6 Q14 3.2 14.6 0.6 Q16 4.6 12 6 Q7 4.4 1.5 6.6 Z" fill="#3a2414"/>
          ${aviator('#9a6d12', 'sGoldLens')}
          <path d="M-11.5 -8 L12.5 -8 L12.5 -5 L-11.5 -5 Z" fill="#7a0c14"/>
          <path d="M3 -7.5 L17 -6 Q16 -3.5 3 -4.5 Z" fill="url(#sGold2)" stroke="#7a560c" stroke-width=".6"/>
          <path d="M-5 -16 L-5 -23 L-2 -19.5 L1 -25 L4 -19.5 L7 -23 L7 -16 Z" fill="url(#sGold2)" stroke="#7a560c" stroke-width=".7"/>
          <circle cx="1" cy="-25" r="1.2" fill="#d0202a"/><circle cx="-5" cy="-23" r=".9" fill="#2e86de"/><circle cx="7" cy="-23" r=".9" fill="#2e86de"/>
          ${sparkle(12, -20, .3)}${sparkle(-12, -14, 1.2)}`),
      cuffs: `<circle cx="0" cy="6" r="4.5" fill="none" stroke="#f6d469" stroke-width="2.4"/>
        <circle cx="6" cy="13" r="4.5" fill="none" stroke="#c99a26" stroke-width="2.4"/><path d="M2 9 L4 10" stroke="#f6d469" stroke-width="2"/>` },
  ];

  // Onderdelen van de bestaande agent (chase.js makeCop) die een skin kan verbergen of kleuren
  function parts(c) {
    const b = c.body.children, h = c.body.querySelector('g').children;
    return { torso: b[0], stripe: b[1], belt: b[2], holster: b[3], pouch: b[4], radio: b[5], badge: b[6], collar: b[7],
      stache: h[3], cap: [h[8], h[9], h[10], h[11]], capDome: h[8], capStripe: h[10], capBadge: h[11] };
  }
  const NS = 'http://www.w3.org/2000/svg';
  function frag(svgStr) {
    const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'skinx'); g.innerHTML = svgStr; return g;
  }
  // terug naar het standaardpak (zodat een skin later gewisseld kan worden)
  function reset(c) {
    if (!c.orig) {
      const P = parts(c), get = (e, a) => [e, a, e.getAttribute(a)];
      c.orig = { P, cuffs: c.cuffs.innerHTML, attrs: [get(P.torso, 'fill'), get(P.collar, 'fill'), get(P.capDome, 'fill'),
        ...[c.AF.a, c.AF.b, c.AB.a, c.AB.b, c.LF.a, c.LF.b, c.LB.a, c.LB.b].map(e => get(e, 'stroke')),
        get(c.AF.hand, 'fill'), get(c.AB.hand, 'fill')] };
      return c.orig.P;
    }
    c.body.querySelectorAll('.skinx').forEach(e => e.remove());
    c.orig.attrs.forEach(([e, a, v]) => v == null ? e.removeAttribute(a) : e.setAttribute(a, v));
    c.AF.hand.removeAttribute('stroke'); c.AF.hand.removeAttribute('stroke-width');
    const P = c.orig.P;
    Object.values(P).flat().forEach(e => e.style.display = '');
    c.cuffs.innerHTML = c.orig.cuffs;
    return P;
  }
  function apply(c, defs, level) {
    const P = reset(c), s = SKINS[level];
    if (!s || !level) return;
    if (s.defs && !defs.querySelector('#' + s.defs.match(/id="([^"]+)"/)[1])) defs.insertAdjacentHTML('beforeend', s.defs);
    (s.hide || []).forEach(k => [].concat(P[k]).forEach(e => e.style.display = 'none'));
    if (s.uni) P.torso.setAttribute('fill', s.uni);
    if (s.collar) P.collar.setAttribute('fill', s.collar);
    if (s.capTop) P.capDome.setAttribute('fill', s.capTop);
    if (s.capDome) P.capDome.setAttribute('fill', s.capDome);
    if (s.arm) { c.AF.a.setAttribute('stroke', s.arm); c.AF.b.setAttribute('stroke', s.arm); }
    if (s.armBack) { c.AB.a.setAttribute('stroke', s.armBack); c.AB.b.setAttribute('stroke', s.armBack); }
    if (s.legs) { c.LF.a.setAttribute('stroke', s.legs[0]); c.LF.b.setAttribute('stroke', s.legs[1]); }
    if (s.legBack) { c.LB.a.setAttribute('stroke', s.legBack); c.LB.b.setAttribute('stroke', s.legBack); }
    if (s.hand) { c.AF.hand.setAttribute('fill', s.hand); c.AB.hand.setAttribute('fill', s.hand); c.AF.hand.setAttribute('stroke', '#bbb'); c.AF.hand.setAttribute('stroke-width', '.6'); }
    if (s.under) c.body.insertBefore(frag(s.under), c.body.firstChild);
    if (s.over) c.body.appendChild(frag(s.over));
    if (s.cuffs) c.cuffs.innerHTML = s.cuffs;
  }

  // ---------- aankomstscherm (party.js): dezelfde skins op de agent met het pilsje ----------
  // rig = { cop, torso, head, armF:[a,b], armB:[a,b], legs:[achter, voor], hands:[achter-ellips, voor-groep], elbow, cuff }
  // Torso-lokaal is gelijk aan de achtervolging (heup 0,0; hoofd op 1,-84), dus de tekeningen passen 1-op-1.
  function partyParts(r) {
    const b = r.torso.children, h = r.head.children;
    return { torso: b[0], stripe: b[2], belt: b[3], holster: b[4], pouch: b[5], radio: b[6], badge: b[7], collar: b[8],
      stache: h[4], cap: [h[9], h[10], h[11], h[12]], capDome: h[9], capStripe: h[11], capBadge: h[12] };
  }
  function applyParty(r, defs, level) {
    if (!r.orig) {
      const P = partyParts(r), get = (e, a) => [e, a, e.getAttribute(a)];
      r.orig = { P, attrs: [get(P.torso, 'fill'), get(P.collar, 'fill'), get(P.capDome, 'fill'),
        ...r.armF.concat(r.armB).map(e => get(e, 'fill')), ...r.legs.map(e => get(e, 'stroke')),
        get(r.hands[0], 'fill'), get(r.elbow, 'fill'), get(r.cuff, 'stroke'), ...[...r.hands[1].querySelectorAll('ellipse,g')].map(e => get(e, 'fill'))] };
    }
    r.cop.querySelectorAll('.skinx').forEach(e => e.remove());
    r.orig.attrs.forEach(([e, a, v]) => v == null ? e.removeAttribute(a) : e.setAttribute(a, v));
    const P = r.orig.P;
    Object.values(P).flat().forEach(e => e.style.display = '');
    const s = SKINS[level];
    if (!s || !level) return;
    if (s.defs && !defs.querySelector('#' + s.defs.match(/id="([^"]+)"/)[1])) defs.insertAdjacentHTML('beforeend', s.defs);
    (s.hide || []).forEach(k => [].concat(P[k]).forEach(e => e.style.display = 'none'));
    if (s.uni) P.torso.setAttribute('fill', s.uni);
    if (s.collar) P.collar.setAttribute('fill', s.collar);
    if (s.capTop) P.capDome.setAttribute('fill', s.capTop);
    if (s.capDome) P.capDome.setAttribute('fill', s.capDome);
    if (s.arm) { r.armF.forEach(e => e.setAttribute('fill', s.arm)); r.elbow.setAttribute('fill', s.arm); r.cuff.setAttribute('stroke', s.armBack || s.arm); }
    if (s.armBack) r.armB.forEach(e => e.setAttribute('fill', s.armBack));
    if (s.legs) r.legs[1].setAttribute('stroke', s.legs[1]);
    if (s.legBack) r.legs[0].setAttribute('stroke', s.legBack);
    if (s.hand) { r.hands[0].setAttribute('fill', s.hand); r.hands[1].querySelectorAll('ellipse,g').forEach(e => e.setAttribute('fill', s.hand)); }
    if (s.under) { const u = frag(s.under); u.setAttribute('transform', 'translate(0 -60)'); r.cop.insertBefore(u, r.cop.firstChild); }
    if (s.over) {
      const o = frag(s.over);
      // hoofddeksel en bril bewegen mee met het hoofd (slok nemen), de rest blijft op de romp
      [...o.children].filter(e => e.getAttribute('transform') === 'translate(1 -84)').forEach(g => {
        const hg = document.createElementNS(NS, 'g'); hg.setAttribute('class', 'skinx'); hg.innerHTML = g.innerHTML; r.head.appendChild(hg); g.remove();
      });
      r.torso.appendChild(o);
    }
  }
  window.kkSkins = { list: SKINS, apply, applyParty };
})();
