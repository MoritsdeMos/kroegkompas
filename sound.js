// Eigen aankomstgeluid: zelf opnemen met de microfoon (max 4 seconden).
// Wordt alleen op je eigen telefoon bewaard (localStorage, al gecomprimeerd door de telefoon)
// en speelt als jij bij de kroeg aankomt, met daarna (instelbaar) de gewone sirene.
(() => {
  const KEY = 'kk_snd', KEY_SIR = 'kk_snd_sirene', KEY_RADIO = 'kk_radio', MAX = 4;
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } };
  const $ = id => document.getElementById(id);

  const css = document.createElement('style');
  css.textContent = `
  #sndModal{position:fixed;inset:0;z-index:20;background:#0009;display:flex;align-items:center;justify-content:center;padding:20px}
  #sndModal .box{background:var(--card);border-radius:20px;padding:22px;width:100%;max-width:340px;display:grid;gap:12px;box-shadow:0 20px 50px #000a}
  #sndModal h3{font:30px/1 Bangers,sans-serif;letter-spacing:.5px;color:var(--gold);margin:0}
  #sndModal p{font-size:14px;color:var(--dim);margin:0}
  #sndModal .row{display:flex;gap:10px}
  #sndModal button{flex:1;border:0;border-radius:12px;padding:12px;font:600 15px Archivo,sans-serif;cursor:pointer;min-height:44px;background:#ffffff1a;color:var(--ink)}
  #sndModal button:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
  #sndModal .ok{background:var(--gold);color:#14110f}
  #sndModal .rec{background:#d0222c;color:#fff;font-size:17px;min-height:56px}
  #sndModal .state{font:600 15px Archivo,sans-serif;color:var(--ink)}
  #sndModal .meter{height:10px;border-radius:99px;background:#0b1020;overflow:hidden}
  #sndModal .meter i{display:block;height:100%;width:0;background:linear-gradient(90deg,#8ac926,#f5b700,#e4572e);transition:width .06s}
  #sndModal label{display:flex;gap:10px;align-items:center;font:600 14px Archivo,sans-serif;color:var(--ink)}
  #sndModal input{width:20px;height:20px;accent-color:var(--gold)}
  #sndBtn{position:absolute;top:calc(env(safe-area-inset-top) + 56px);right:14px;z-index:3;border:0;border-radius:999px;background:#ffffff1f;color:var(--ink);font:600 13px Archivo,sans-serif;padding:8px 12px;min-height:36px;cursor:pointer}
  #sndBtn:focus-visible{outline:3px solid var(--gold)}`;
  document.head.appendChild(css);

  // knopje rechtsboven, onder je naam
  const home = $('home');
  if (home) {
    const b = document.createElement('button');
    b.id = 'sndBtn'; b.textContent = '🔊 Geluid'; b.setAttribute('aria-label', 'Jouw aankomstgeluid');
    home.appendChild(b);
    b.addEventListener('click', open);
  }

  // ---------- afspelen ----------
  const ctx = () => { try { return window.kkActx ? kkActx() : null; } catch (e) { return null; } };
  function toBuf(dataUrl) {
    const bin = atob(dataUrl.split(',')[1]), a = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
    return a.buffer;
  }
  const decode = (ac, data) => new Promise((ok, no) => { const p = ac.decodeAudioData(toBuf(data), ok, no); if (p && p.catch) p.catch(no); });
  let playing = null;
  // speelt het geluid af, stilte aan begin en eind eraf, en even hard gemaakt; geeft de duur terug
  async function play(data) {
    const ac = ctx(); if (!ac) throw new Error('geen audio');
    if (ac.state === 'suspended') try { await ac.resume(); } catch (e) {}
    const buf = await decode(ac, data), ch = buf.getChannelData(0);
    let peak = 0; for (let i = 0; i < ch.length; i++) { const v = Math.abs(ch[i]); if (v > peak) peak = v; }
    if (peak < .003) peak = .003;
    let s = 0, e = ch.length - 1;
    while (s < e && Math.abs(ch[s]) < peak * .08) s++;
    while (e > s && Math.abs(ch[e]) < peak * .04) e--;
    const sr = buf.sampleRate, from = Math.max(0, s / sr - .02), dur = Math.min(MAX, (e - s) / sr + .08);
    if (playing) try { playing.stop(); } catch (err) {}
    const src = ac.createBufferSource(), g = ac.createGain();
    src.buffer = buf; g.gain.value = Math.min(8, .95 / peak);
    src.connect(g).connect(ac.destination); src.start(0, from, dur);
    playing = src;
    return dur;
  }

  // Bij aankomst (vanuit index.html): eigen geluid, en daarna eventueel de sirene.
  window.kkArrive = siren => {
    const d = ls(KEY);
    if (!d) return siren();
    play(d).then(dur => { if (ls(KEY_SIR) !== '0') setTimeout(siren, dur * 1000 + 150); }).catch(() => siren());
  };

  // ---------- opnemen ----------
  let modal = null, state = 'leeg', pending = null, rec = null, stream = null, t0 = 0, raf = null, analyser = null, msg = '';
  const canRecord = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);

  async function startRec() {
    msg = '';
    const ac = ctx();   // nu meteen, tijdens de tik, anders mag het later niet afspelen
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    } catch (e) {
      msg = 'Geen toegang tot de microfoon. Sta de microfoon toe (Instellingen › Safari › Microfoon) en probeer opnieuw.';
      return render();
    }
    const type = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'].find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t));
    try { rec = new MediaRecorder(stream, type ? { mimeType: type, audioBitsPerSecond: 48000 } : undefined); }
    catch (e) { rec = new MediaRecorder(stream); }
    const chunks = [];
    rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    rec.onstop = () => {
      stopStream();
      const blob = new Blob(chunks, { type: rec.mimeType || type || 'audio/mp4' });
      const fr = new FileReader();
      fr.onload = () => {
        if (!blob.size) { msg = 'Er is niks opgenomen. Probeer het nog eens.'; state = ls(KEY) ? 'klaar' : 'leeg'; }
        else if (fr.result.length > 450000) { msg = 'Dat werd te groot. Probeer het korter.'; state = ls(KEY) ? 'klaar' : 'leeg'; }
        else { pending = fr.result; state = 'luister'; play(pending).catch(() => {}); }
        render();
      };
      fr.readAsDataURL(blob);
    };
    try { if (ac) { analyser = ac.createAnalyser(); analyser.fftSize = 512; ac.createMediaStreamSource(stream).connect(analyser); } } catch (e) { analyser = null; }
    rec.start();
    t0 = performance.now(); state = 'opname'; render(); tick();
  }
  function stopRec() { if (rec && rec.state !== 'inactive') rec.stop(); cancelAnimationFrame(raf); }
  function stopStream() { if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; analyser = null; }
  function tick() {
    const s = (performance.now() - t0) / 1000;
    const st = modal && modal.querySelector('.state'), bar = modal && modal.querySelector('.meter i');
    if (st) st.textContent = `Opnemen… ${Math.max(0, MAX - s).toFixed(1).replace('.', ',')} s`;
    if (bar && analyser) {
      const a = new Uint8Array(analyser.fftSize); analyser.getByteTimeDomainData(a);
      let m = 0; for (const v of a) m = Math.max(m, Math.abs(v - 128));
      bar.style.width = Math.min(100, m / 128 * 160) + '%';
    }
    if (s >= MAX) return stopRec();
    raf = requestAnimationFrame(tick);
  }

  // ---------- venster ----------
  function open() {
    if (modal) return;
    modal = document.createElement('div'); modal.id = 'sndModal';
    modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-label', 'Jouw aankomstgeluid');
    modal.addEventListener('click', e => {
      const a = e.target.closest('[data-a]'); if (!a) { if (e.target === modal && state !== 'opname') close(); return; }
      act(a.dataset.a);
    });
    modal.addEventListener('change', e => {
      if (e.target.id === 'sndSir') ls(KEY_SIR, e.target.checked ? '1' : '0');
      if (e.target.id === 'sndRadio') { ls(KEY_RADIO, e.target.checked ? '1' : '0'); if (!e.target.checked && window.kkRadio) kkRadio.stop(); }
    });
    document.body.appendChild(modal);
    state = ls(KEY) ? 'klaar' : 'leeg'; msg = ''; pending = null;
    render();
  }
  function close() { stopRec(); stopStream(); if (playing) try { playing.stop(); } catch (e) {} if (modal) modal.remove(); modal = null; }
  function act(a) {
    if (a === 'rec') startRec();
    else if (a === 'stop') stopRec();
    else if (a === 'play') play(state === 'luister' ? pending : ls(KEY)).catch(() => { msg = 'Afspelen lukte niet. Neem het opnieuw op.'; render(); });
    else if (a === 'save') { ls(KEY, pending); if (ls(KEY) !== pending) { msg = 'Opslaan lukte niet (geen ruimte).'; return render(); } pending = null; state = 'klaar'; msg = ''; render(); }
    else if (a === 'cancel') { pending = null; state = ls(KEY) ? 'klaar' : 'leeg'; render(); }
    else if (a === 'del') { ls(KEY, null); state = 'leeg'; render(); }
    else if (a === 'close') close();
  }
  function render() {
    if (!modal) return;
    const intro = '<h3>Jouw aankomstgeluid</h3><p>Neem zelf een geluidje op van max 4 seconden: een sirene, een fluitje, een knallende kurk of je eigen strijdkreet. Het speelt als jij bij de kroeg aankomt. Het blijft alleen op deze telefoon.</p>';
    let body = '';
    if (!canRecord()) body = '<p class="state">Deze browser kan helaas niet opnemen.</p><div class="row"><button data-a="close" class="ok">Sluiten</button></div>';
    else if (state === 'leeg') body = '<p class="state">Nu speelt alleen de sirene.</p><button class="rec" data-a="rec">🎙️ Opnemen</button><div class="row"><button data-a="close">Sluiten</button></div>';
    else if (state === 'opname') body = '<p class="state">Opnemen…</p><div class="meter"><i></i></div><button class="rec" data-a="stop">⏹ Stop</button>';
    else if (state === 'luister') body = '<p class="state">Zo klinkt het. Goed zo?</p><div class="row"><button data-a="play">▶️ Luister</button><button data-a="rec">🎙️ Opnieuw</button></div><div class="row"><button data-a="cancel">Annuleren</button><button class="ok" data-a="save">Bewaren</button></div>';
    else body = `<p class="state">✅ Je eigen geluid staat klaar.</p><div class="row"><button data-a="play">▶️ Luister</button><button data-a="rec">🎙️ Nieuw</button></div>
      <label><input type="checkbox" id="sndSir"${ls(KEY_SIR) !== '0' ? ' checked' : ''}> Daarna ook de sirene</label>
      <div class="row"><button data-a="del">🗑️ Weghalen</button><button class="ok" data-a="close">Klaar</button></div>`;
    const radio = state === 'opname' ? '' : `<label><input type="checkbox" id="sndRadio"${ls(KEY_RADIO) !== '0' ? ' checked' : ''}> 📻 Politieradio op het kompas</label>`;
    modal.innerHTML = `<div class="box">${intro}${msg ? `<p style="color:#ff8a7a">${msg}</p>` : ''}${body}${radio}</div>`;
    const f = modal.querySelector('.rec, .ok'); if (f) f.focus({ preventScroll: true });
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && modal && state !== 'opname') close(); });

  if (location.hash === '#geluid') setTimeout(open, 300);
  window.kkSound = { open, play: () => ls(KEY) && play(ls(KEY)) };
})();
