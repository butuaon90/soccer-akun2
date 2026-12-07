// Procedural WebAudio sound: referee whistle, sand-softened kicks, post
// clang, crowd cheer and a gentle wash of waves. No audio files, no network.

export function createBeachAudio() {
  let context = null;
  let master = null;
  let wavesStarted = false;

  function ensureContext() {
    if (context) {
      if (context.state === 'suspended') context.resume();
      return true;
    }
    try {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return false;
      context = new AudioCtor();
      master = context.createGain();
      master.gain.value = 0.5;
      master.connect(context.destination);
      startWaves();
      return true;
    } catch {
      return false;
    }
  }

  function startWaves() {
    if (wavesStarted || !context) return;
    wavesStarted = true;
    const source = noiseSource(2.5);
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    const gain = context.createGain();
    gain.gain.value = 0.035;
    const swell = context.createOscillator();
    swell.frequency.value = 0.09;
    const swellGain = context.createGain();
    swellGain.gain.value = 0.02;
    swell.connect(swellGain);
    swellGain.connect(gain.gain);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start();
    swell.start();
  }

  function noiseSource(seconds) {
    const buffer = context.createBuffer(1, context.sampleRate * seconds, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    return source;
  }

  function tone(frequency, seconds, type, volume, slideTo) {
    if (!context) return;
    const osc = context.createOscillator();
    const gain = context.createGain();
    const now = context.currentTime;
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + seconds);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + seconds + 0.02);
  }

  function noiseBurst(seconds, filterFrequency, volume, type) {
    if (!context) return;
    const source = noiseSource(seconds + 0.1);
    const filter = context.createBiquadFilter();
    filter.type = type || 'bandpass';
    filter.frequency.value = filterFrequency;
    const gain = context.createGain();
    const now = context.currentTime;
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start(now);
    source.stop(now + seconds + 0.05);
  }

  function whistle(blasts) {
    for (let i = 0; i < blasts; i++) {
      setTimeout(() => {
        if (!context) return;
        const osc = context.createOscillator();
        const gain = context.createGain();
        const now = context.currentTime;
        osc.type = 'square';
        osc.frequency.value = 2350;
        const warble = context.createOscillator();
        warble.frequency.value = 38;
        const warbleGain = context.createGain();
        warbleGain.gain.value = 260;
        warble.connect(warbleGain);
        warbleGain.connect(osc.frequency);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
        osc.connect(gain);
        gain.connect(master);
        osc.start(now);
        warble.start(now);
        osc.stop(now + 0.36);
        warble.stop(now + 0.36);
      }, i * 380);
    }
  }

  return {
    unlock() {
      ensureContext();
    },
    play(eventName) {
      if (!ensureContext()) return;
      if (eventName === 'kick') {
        tone(120, 0.12, 'sine', 0.22, 55);
        noiseBurst(0.08, 700, 0.05, 'lowpass');
      } else if (eventName === 'shot') {
        tone(95, 0.2, 'sine', 0.34, 42);
        noiseBurst(0.16, 900, 0.09, 'lowpass');
      } else if (eventName === 'post') {
        tone(1180, 0.5, 'triangle', 0.16, 900);
        tone(1760, 0.35, 'sine', 0.08, 1400);
      } else if (eventName === 'save') {
        noiseBurst(0.22, 500, 0.16, 'lowpass');
        tone(160, 0.16, 'sine', 0.18, 80);
      } else if (eventName === 'tackle') {
        noiseBurst(0.18, 600, 0.13, 'lowpass');
      } else if (eventName === 'missedTackle') {
        noiseBurst(0.12, 800, 0.06, 'lowpass');
      } else if (eventName === 'goal') {
        noiseBurst(1.7, 1100, 0.3, 'bandpass');
        tone(523, 0.5, 'triangle', 0.12);
        setTimeout(() => tone(659, 0.5, 'triangle', 0.12), 140);
        setTimeout(() => tone(784, 0.8, 'triangle', 0.14), 280);
        whistle(1);
      } else if (eventName === 'whistle') {
        whistle(1);
      } else if (eventName === 'fulltimeWhistle') {
        whistle(3);
        noiseBurst(1.4, 1000, 0.2, 'bandpass');
      }
    },
  };
}
