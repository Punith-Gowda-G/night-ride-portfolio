/* =====================================================================
   PG NIGHT RIDE — Procedural Web Audio Atmosphere Engine
   Zero external files. Strictly opt-in (off by default).
   Generates: gentle midnight rain, warm lo-fi cruise hum, crisp UI ticks.
   ===================================================================== */
(() => {
  let ctx = null;
  let master = null;
  let rainGain = null;
  let humOsc1 = null;
  let humOsc2 = null;
  let humFilter = null;
  let humGain = null;
  let enabled = false;
  let mood = 'midnight';

  function init() {
    if (ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    ctx = new AudioCtx();
    master = ctx.createGain();
    master.gain.value = 0.0001;
    master.connect(ctx.destination);

    // Filtered pink-ish noise for rain / road hush
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.04 * white) / 1.04;
      lastOut = data[i];
      data[i] *= 2.8;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 1100;
    rainFilter.Q.value = 0.55;

    rainGain = ctx.createGain();
    rainGain.gain.value = 0.14;

    noise.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(master);
    noise.start();

    // Soft electric GT cruise hum (dual detuned warm sine/triangle)
    humOsc1 = ctx.createOscillator();
    humOsc2 = ctx.createOscillator();
    humOsc1.type = 'sine';
    humOsc2.type = 'triangle';
    humOsc1.frequency.value = 54;
    humOsc2.frequency.value = 108.4;

    humFilter = ctx.createBiquadFilter();
    humFilter.type = 'lowpass';
    humFilter.frequency.value = 160;

    humGain = ctx.createGain();
    humGain.gain.value = 0.07;

    humOsc1.connect(humFilter);
    humOsc2.connect(humFilter);
    humFilter.connect(humGain);
    humGain.connect(master);

    humOsc1.start();
    humOsc2.start();
  }

  function setEnabled(next) {
    enabled = Boolean(next);
    if (enabled) {
      init();
      if (!ctx) return false;
      if (ctx.state === 'suspended') ctx.resume();
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setTargetAtTime(0.45, now, 0.25);
      chime(523.25, 0.06, 0.16);
    } else if (ctx && master) {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setTargetAtTime(0.0001, now, 0.18);
    }
    return enabled;
  }

  function updateDrive(speedRatio, indoors) {
    if (!ctx || !enabled) return;
    const now = ctx.currentTime;
    const s = Math.max(0, Math.min(1, speedRatio || 0));
    if (humOsc1 && humOsc2 && humFilter && humGain) {
      humOsc1.frequency.setTargetAtTime(48 + s * 46, now, 0.12);
      humOsc2.frequency.setTargetAtTime(96 + s * 92, now, 0.12);
      humFilter.frequency.setTargetAtTime(indoors ? 105 : 145 + s * 220, now, 0.15);
      humGain.gain.setTargetAtTime(indoors ? 0.025 : 0.055 + s * 0.06, now, 0.2);
    }
    if (rainGain) {
      const base = mood === 'monsoon' ? 0.25 : mood === 'dusk' ? 0.08 : 0.15;
      rainGain.gain.setTargetAtTime(indoors ? base * 0.4 : base + s * 0.06, now, 0.25);
    }
  }

  function setMood(m) {
    mood = m;
    updateDrive(0, false);
  }

  function chime(freq = 440, vol = 0.045, dur = 0.12) {
    if (!ctx || !enabled || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.12, now + dur);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function pageFlip() {
    if (!ctx || !enabled || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.14);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(2800, now + 0.12);
    filter.Q.value = 1.4;
    const g = ctx.createGain();
    g.gain.value = 0.11;
    src.connect(filter);
    filter.connect(g);
    g.connect(master);
    src.start(now);
  }

  window.rideAudio = {
    isEnabled: () => enabled,
    toggle: () => setEnabled(!enabled),
    setEnabled,
    setMood,
    updateDrive,
    click: () => chime(640, 0.028, 0.07),
    enter: () => { chime(330, 0.04, 0.2); setTimeout(() => chime(495, 0.036, 0.26), 65); },
    boundary: () => { chime(523.25, 0.05, 0.15); setTimeout(() => chime(659.25, 0.048, 0.18), 80); setTimeout(() => chime(783.99, 0.05, 0.26), 165); },
    wicket: () => chime(165, 0.06, 0.28),
    pageFlip
  };
})();
