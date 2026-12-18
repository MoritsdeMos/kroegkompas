// Geluidsinstellingen: sirene bij aankomst (en bij een razzia) en de politieradio op het kompas.
// Knop "🔊 Geluid" rechtsboven op het beginscherm. Testen: #geluid
(() => {
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } };
  const $ = id => document.getElementById(id);
  ls('kk_snd', null); ls('kk_snd_sirene', null);   // opruimen: zelf opgenomen geluid bestaat niet meer
  const sirenOn = () => ls('kk_siren') !== '0';

  const css = document.createElement('style');
  css.textContent = `
  #sndModal{position:fixed;inset:0;z-index:20;background:#0009;display:flex;align-items:center;justify-content:center;padding:20px}
  #sndModal .box{background:var(--card);border-radius:20px;padding:22px;width:100%;max-width:340px;display:grid;gap:14px;box-shadow:0 20px 50px #000a}
  #sndModal h3{font:30px/1 Bangers,sans-serif;letter-spacing:.5px;color:var(--gold);margin:0}
  #sndModal label{display:flex;gap:10px;align-items:center;font:600 15px Archivo,sans-serif;color:var(--ink);min-height:36px}
  #sndModal input{width:22px;height:22px;accent-color:var(--gold);flex:none}
  #sndModal button{border:0;border-radius:12px;padding:12px;font:600 15px Archivo,sans-serif;cursor:pointer;min-height:44px;background:var(--gold);color:#14110f}
  #sndModal button:focus-visible{outline:3px solid var(--ink);outline-offset:2px}
  #sndBtn{position:absolute;top:calc(env(safe-area-inset-top) + 56px);right:14px;z-index:3;border:0;border-radius:999px;background:#ffffff1f;color:var(--ink);font:600 13px Archivo,sans-serif;padding:8px 12px;min-height:36px;cursor:pointer}
  #sndBtn:focus-visible{outline:3px solid var(--gold)}`;
  document.head.appendChild(css);

  const home = $('home');
  if (home) {
    const b = document.createElement('button');
    b.id = 'sndBtn'; b.textContent = '🔊 Geluid'; b.setAttribute('aria-label', 'Geluidsinstellingen');
    home.appendChild(b);
    b.addEventListener('click', open);
  }

  // Bij aankomst (vanuit index.html) en bij een razzia: sirene alleen als die aan staat.
  window.kkArrive = siren => { if (sirenOn()) siren(); };
  window.kkSirenOn = sirenOn;

  let modal = null;
  function open() {
    if (modal) return;
    modal = document.createElement('div'); modal.id = 'sndModal';
    modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-label', 'Geluid');
    modal.innerHTML = `<div class="box"><h3>Geluid</h3>
      <label><input type="checkbox" id="sndSiren"${sirenOn() ? ' checked' : ''}> 🚨 Sirene bij aankomst en razzia</label>
      <label><input type="checkbox" id="sndRadio"${ls('kk_radio') !== '0' ? ' checked' : ''}> 📻 Politieradio op het kompas</label>
      <button id="sndOk">Klaar</button></div>`;
    modal.addEventListener('change', e => {
      if (e.target.id === 'sndSiren') ls('kk_siren', e.target.checked ? '1' : '0');
      if (e.target.id === 'sndRadio') { ls('kk_radio', e.target.checked ? '1' : '0'); if (!e.target.checked && window.kkRadio) kkRadio.stop(); }
    });
    modal.addEventListener('click', e => { if (e.target === modal || e.target.id === 'sndOk') close(); });
    document.body.appendChild(modal);
    $('sndOk').focus({ preventScroll: true });
  }
  function close() { if (modal) modal.remove(); modal = null; }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && modal) close(); });
  if (location.hash === '#geluid') setTimeout(open, 300);
})();
