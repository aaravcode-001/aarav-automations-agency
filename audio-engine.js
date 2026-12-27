/* ==========================================================================
   Aarav Automations — Procedural Web Audio Engine (Zero Audio Files)
   Synthesizes warm Dm9 -> Bbmaj7 -> Fmaj9 -> Cadd9 through a 2.8s hall
   ConvolverNode reverb + tactile UI click / hover / simulator ping SFX.
   ========================================================================== */
(function () {
  "use strict";

  const STORAGE_VOL = "aarav_audio_volume";
  const STORAGE_SFX = "aarav_sfx_enabled";

  const CHORDS = [
    // Dm9
    { bass: 73.42, pad: [146.83, 174.61, 220.0, 261.63, 329.63], shim: [659.25, 587.33] },
    // Bbmaj7
    { bass: 58.27, pad: [116.54, 174.61, 220.0, 293.66, 349.23], shim: [523.25, 587.33] },
    // Fmaj9
    { bass: 87.31, pad: [130.81, 174.61, 220.0, 261.63, 329.63], shim: [659.25, 523.25] },
    // Cadd9
    { bass: 65.41, pad: [130.81, 164.81, 196.0, 293.66, 329.63], shim: [587.33, 659.25] },
  ];

  // Ascending pentatonic scale for workflow simulator pings (D minor pentatonic)
  const SIM_NOTES = [293.66, 349.23, 392.0, 440.0, 523.25, 587.33];

  let ctx = null;
  let masterGain = null;
  let musicGain = null;
  let sfxGain = null;
  let dryGain = null;
  let wetGain = null;
  let reverb = null;
  let filter = null;

  let isPlaying = false;
  let chordTimer = null;
  let chordIdx = 0;
  let energy = 0;
  let energyTarget = 0;

  let volume = parseFloat(localStorage.getItem(STORAGE_VOL));
  if (!Number.isFinite(volume)) volume = 0.55;
  volume = Math.max(0, Math.min(1, volume));

  let sfxEnabled = localStorage.getItem(STORAGE_SFX) !== "false";

  function buildHallImpulse(audioCtx, duration = 2.8, decay = 2.6) {
    const rate = audioCtx.sampleRate;
    const len = Math.floor(rate * duration);
    const impulse = audioCtx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let prev = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len;
        const env = Math.pow(1 - t, decay);
        // Slightly darkened diffuse noise for warm concert-hall feel
        const white = Math.random() * 2 - 1;
        prev = prev * 0.42 + white * 0.58;
        const preDelay = i < rate * 0.018 ? 0.15 : 1.0;
        data[i] = prev * env * preDelay;
      }
    }
    return impulse;
  }

  function ensureContext() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();

    masterGain = ctx.createGain();
    masterGain.gain.value = volume;
    masterGain.connect(ctx.destination);

    musicGain = ctx.createGain();
    musicGain.gain.value = 0.72;

    sfxGain = ctx.createGain();
    sfxGain.gain.value = sfxEnabled ? 0.5 : 0;

    filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1450;
    filter.Q.value = 0.8;

    dryGain = ctx.createGain();
    dryGain.gain.value = 0.55;

    wetGain = ctx.createGain();
    wetGain.gain.value = 0.58;

    reverb = ctx.createConvolver();
    reverb.buffer = buildHallImpulse(ctx, 2.8, 2.7);

    musicGain.connect(filter);
    filter.connect(dryGain);
    filter.connect(reverb);
    reverb.connect(wetGain);
    dryGain.connect(masterGain);
    wetGain.connect(masterGain);

    sfxGain.connect(masterGain);
    sfxGain.connect(reverb);
    return ctx;
  }

  function scheduleChord() {
    if (!ctx || !isPlaying) return;
    const now = ctx.currentTime;
    const chord = CHORDS[chordIdx % CHORDS.length];
    chordIdx++;

    // Pulse visual energy envelope
    energyTarget = 1.0;
    setTimeout(() => { energyTarget = 0.35; }, 1100);

    // Warm sub-bass
    const bassOsc = ctx.createOscillator();
    const bassGain = ctx.createGain();
    bassOsc.type = "sine";
    bassOsc.frequency.setValueAtTime(chord.bass, now);
    bassGain.gain.setValueAtTime(0.0001, now);
    bassGain.gain.exponentialRampToValueAtTime(0.16, now + 0.9);
    bassGain.gain.exponentialRampToValueAtTime(0.0001, now + 4.3);
    bassOsc.connect(bassGain);
    bassGain.connect(musicGain);
    bassOsc.start(now);
    bassOsc.stop(now + 4.45);

    // Detuned lush pad voices
    chord.pad.forEach((freq, idx) => {
      [-6, 6].forEach((detune, dIdx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = dIdx === 0 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime(detune, now);
        const peak = 0.022 / (idx * 0.14 + 1);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(peak, now + 1.15);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 4.4);
        osc.connect(g);
        g.connect(musicGain);
        osc.start(now);
        osc.stop(now + 4.55);
      });
    });

    // Subtle high shimmer pluck
    chord.shim.forEach((freq, i) => {
      const start = now + 0.9 + i * 1.15;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(0.018, start + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 2.1);
      osc.connect(g);
      g.connect(musicGain);
      osc.start(start);
      osc.stop(start + 2.2);
    });
  }

  function playTone(freq, dur, vol, type = "sine", slideTo = null) {
    if (!sfxEnabled) return;
    const ac = ensureContext();
    if (!ac) return;
    if (ac.state === "suspended") ac.resume().catch(() => {});
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(vol, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(sfxGain);
    osc.start(now);
    osc.stop(now + dur + 0.04);
  }

  function syncUiState() {
    document.documentElement.classList.toggle("is-playing", isPlaying);
    const btn = document.getElementById("musicToggle");
    if (btn) btn.setAttribute("aria-pressed", String(isPlaying));
    const drawerMusic = document.getElementById("arMusicBtn");
    if (drawerMusic) drawerMusic.textContent = isPlaying ? "Music: On" : "Music: Off";
    const drawerSfx = document.getElementById("arSfxBtn");
    if (drawerSfx) drawerSfx.textContent = sfxEnabled ? "SFX: On" : "SFX: Off";
    const volSlider = document.getElementById("arVolumeSlider");
    if (volSlider && Math.abs(parseFloat(volSlider.value) - volume) > 0.02) {
      volSlider.value = String(volume);
    }
  }

  // Smooth energy decay ticker for visualizers
  function tickEnergy() {
    const target = isPlaying ? energyTarget : 0;
    energy += (target - energy) * 0.06;
    if (isPlaying && energyTarget > 0.25) energyTarget *= 0.992;
    requestAnimationFrame(tickEnergy);
  }
  tickEnergy();

  window.AaravAudio = {
    async toggleMusic() {
      const ac = ensureContext();
      if (!ac) return false;
      if (ac.state === "suspended") {
        await ac.resume().catch(() => {});
      }
      isPlaying = !isPlaying;
      if (isPlaying) {
        energyTarget = 0.85;
        scheduleChord();
        clearInterval(chordTimer);
        chordTimer = setInterval(scheduleChord, 4200);
      } else {
        clearInterval(chordTimer);
        chordTimer = null;
        energyTarget = 0;
      }
      syncUiState();
      return isPlaying;
    },
    setVolume(v) {
      const n = Math.max(0, Math.min(1, parseFloat(v)));
      if (!Number.isFinite(n)) return;
      volume = n;
      localStorage.setItem(STORAGE_VOL, String(volume));
      if (masterGain && ctx) {
        masterGain.gain.setTargetAtTime(volume, ctx.currentTime, 0.04);
      }
    },
    toggleSfx() {
      sfxEnabled = !sfxEnabled;
      localStorage.setItem(STORAGE_SFX, String(sfxEnabled));
      if (sfxGain && ctx) {
        sfxGain.gain.setTargetAtTime(sfxEnabled ? 0.5 : 0, ctx.currentTime, 0.04);
      }
      syncUiState();
      if (sfxEnabled) this.playClick();
      return sfxEnabled;
    },
    playClick() {
      playTone(540, 0.085, 0.09, "triangle", 320);
    },
    playHover() {
      playTone(880, 0.045, 0.02, "sine", 980);
    },
    playNodePing(stepIndex = 0) {
      const freq = SIM_NOTES[stepIndex % SIM_NOTES.length];
      playTone(freq, 0.24, 0.085, "sine", freq * 1.005);
    },
    playSuccess() {
      playTone(440, 0.16, 0.075, "sine");
      setTimeout(() => playTone(587.33, 0.18, 0.075, "sine"), 85);
      setTimeout(() => playTone(880, 0.32, 0.08, "triangle"), 175);
    },
    getEnergy() {
      return energy;
    },
    isPlaying() {
      return isPlaying;
    },
    getVolume() {
      return volume;
    },
    isSfxEnabled() {
      return sfxEnabled;
    },
    syncUiState,
  };

  document.addEventListener("DOMContentLoaded", syncUiState);
})();
