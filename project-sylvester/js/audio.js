/* Synthesized event sounds behind one shared, persisted preference. */
const Sound = (() => {
  const EVENT = "soundchange";
  let enabled = readPreference();
  let audioContext = null;
  let masterGain = null;

  function readPreference() {
    try {
      return localStorage.getItem(CONFIG.SOUND_KEY) === "on";
    } catch (error) {
      return false;
    }
  }

  function storePreference() {
    try {
      localStorage.setItem(CONFIG.SOUND_KEY, enabled ? "on" : "off");
    } catch (error) {
      /* Storage may be blocked; the toggle still works for this visit. */
    }
  }

  function ensureContext() {
    if (audioContext) return audioContext;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    audioContext = new AudioCtor();
    masterGain = audioContext.createGain();
    masterGain.gain.value = 0.55;
    masterGain.connect(audioContext.destination);
    return audioContext;
  }

  function unlock() {
    if (!enabled) return null;
    const audio = ensureContext();
    if (!audio) return null;
    if (audio.state === "suspended") {
      audio.resume().catch(() => {});
    }
    return audio;
  }

  function notify() {
    window.dispatchEvent(new CustomEvent(EVENT, { detail: { enabled } }));
  }

  function setEnabled(value) {
    const next = Boolean(value);
    if (next === enabled) return enabled;
    enabled = next;
    storePreference();
    if (enabled) unlock();
    notify();
    return enabled;
  }

  function toggle() {
    return setEnabled(!enabled);
  }

  function playTone(audio, options) {
    const {
      type = "sine",
      from = 440,
      to = from,
      delay = 0,
      duration = 0.2,
      gain = 0.08,
    } = options;
    const start = audio.currentTime + delay;
    const oscillator = audio.createOscillator();
    const envelope = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(Math.max(1, from), start);
    if (to !== from) {
      oscillator.frequency.exponentialRampToValueAtTime(
        Math.max(1, to),
        start + duration
      );
    }
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.exponentialRampToValueAtTime(gain, start + 0.012);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(envelope).connect(masterGain);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.03);
  }

  function playNoise(audio, options) {
    const {
      delay = 0,
      duration = 0.2,
      gain = 0.05,
      filter = "highpass",
      frequency = 1200,
      rampTo = frequency,
    } = options;
    const start = audio.currentTime + delay;
    const length = Math.max(1, Math.floor(audio.sampleRate * duration));
    const buffer = audio.createBuffer(1, length, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    }
    const source = audio.createBufferSource();
    const envelope = audio.createGain();
    const band = audio.createBiquadFilter();
    band.type = filter;
    band.frequency.setValueAtTime(frequency, start);
    if (rampTo !== frequency) {
      band.frequency.exponentialRampToValueAtTime(
        Math.max(20, rampTo),
        start + duration
      );
    }
    source.buffer = buffer;
    envelope.gain.setValueAtTime(gain, start);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.connect(band).connect(envelope).connect(masterGain);
    source.start(start);
  }

  const PLAYERS = {
    success(audio) {
      playTone(audio, { type: "triangle", from: 523, to: 784, duration: 0.28, gain: 0.09 });
      playTone(audio, { type: "sine", from: 784, to: 1046, delay: 0.06, duration: 0.34, gain: 0.06 });
      playNoise(audio, { delay: 0.03, duration: 0.18, gain: 0.035, filter: "highpass", frequency: 2200, rampTo: 3600 });
    },
    wrong(audio) {
      playTone(audio, { type: "sine", from: 160, to: 80, duration: 0.26, gain: 0.11 });
      playNoise(audio, { duration: 0.18, gain: 0.045, filter: "lowpass", frequency: 500, rampTo: 240 });
    },
    flip(audio) {
      playTone(audio, { type: "square", from: 1150, to: 900, duration: 0.05, gain: 0.025 });
    },
    match(audio) {
      playTone(audio, { type: "sine", from: 880, duration: 0.42, gain: 0.07 });
      playTone(audio, { type: "sine", from: 1320, delay: 0.07, duration: 0.42, gain: 0.05 });
    },
    mismatch(audio) {
      playTone(audio, { type: "triangle", from: 220, to: 160, duration: 0.16, gain: 0.05 });
    },
    ignite(audio) {
      playTone(audio, { type: "sine", from: 300, to: 900, duration: 0.32, gain: 0.07 });
      playNoise(audio, { duration: 0.28, gain: 0.05, filter: "highpass", frequency: 900, rampTo: 1800 });
    },
    burnout(audio) {
      playTone(audio, { type: "sine", from: 190, to: 60, duration: 0.34, gain: 0.07 });
      playNoise(audio, { duration: 0.36, gain: 0.05, filter: "lowpass", frequency: 900, rampTo: 200 });
    },
    ui(audio) {
      playTone(audio, { type: "sine", from: 700, to: 620, duration: 0.045, gain: 0.022 });
    },
    finaleBoom(audio, options) {
      const willow = Boolean(options && options.willow);
      playTone(audio, { type: "sine", from: 120, to: 38, duration: 0.45, gain: 0.16 });
      playNoise(audio, {
        duration: willow ? 0.4 : 0.22,
        gain: 0.09,
        filter: "highpass",
        frequency: willow ? 1200 : 2200,
      });
    },
  };

  function play(event, options) {
    if (!enabled) return;
    const audio = unlock();
    const player = PLAYERS[event];
    if (!audio || !player) return;
    player(audio, options || {});
  }

  function isEnabled() {
    return enabled;
  }

  window.addEventListener("storage", (event) => {
    if (event.key !== CONFIG.SOUND_KEY) return;
    const next = event.newValue === "on";
    if (next === enabled) return;
    enabled = next;
    notify();
  });

  return { isEnabled, setEnabled, toggle, play };
})();
