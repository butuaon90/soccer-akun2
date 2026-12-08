// Procedural WebAudio: whistle, kick thump, crowd swell, post ping — no audio files.
let ctx = null;
let master = null;
export function unlockAudio() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
}
function tone(freq, dur, type, gain, slideTo) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
  g.gain.setValueAtTime(gain, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  osc.connect(g); g.connect(master);
  osc.start(); osc.stop(ctx.currentTime + dur + 0.02);
}
function noiseBurst(dur, gain, filterFreq) {
  if (!ctx) return;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = "bandpass"; filter.frequency.value = filterFreq;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(filter); filter.connect(g); g.connect(master); src.start();
}
export function playKick(power) { tone(120, 0.12, "sine", 0.25 + power * 0.3, 55); noiseBurst(0.06, 0.12, 900); }
export function playWhistle(times) {
  for (let i = 0; i < times; i++) setTimeout(() => tone(2350, 0.22, "square", 0.05), i * 300);
}
export function playCrowdGoal() { noiseBurst(1.6, 0.5, 1100); tone(523, 0.5, "triangle", 0.12); setTimeout(() => tone(784, 0.7, "triangle", 0.12), 180); }
export function playPostPing() { tone(1560, 0.4, "sine", 0.18, 1420); }
export function playSave() { noiseBurst(0.18, 0.3, 700); tone(220, 0.2, "triangle", 0.14, 160); }
export function playClick() { tone(660, 0.06, "triangle", 0.08); }
export function playBicycleWhoosh() { noiseBurst(0.28, 0.22, 1800); tone(392, 0.3, "triangle", 0.1, 587); }
export function playCrowdOoh() { noiseBurst(0.7, 0.28, 850); }
