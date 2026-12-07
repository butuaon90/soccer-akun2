// audio.js — synthesized WebAudio: kicks, posts, saves, crowd, waves, whistle.
let audioCtx = null, crowdGain = null;
function unlockAudio() {
  if (audioCtx) { if (audioCtx.state === "suspended") audioCtx.resume(); return; }
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    // Gentle looping sea: filtered noise swelling slowly under everything.
    const len = audioCtx.sampleRate * 2;
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { last = last * 0.98 + (Math.random() * 2 - 1) * 0.02; data[i] = last * 3; }
    const sea = audioCtx.createBufferSource(); sea.buffer = buf; sea.loop = true;
    const seaGain = audioCtx.createGain(); seaGain.gain.value = 0.05;
    const lfo = audioCtx.createOscillator(); lfo.frequency.value = 0.11;
    const lfoGain = audioCtx.createGain(); lfoGain.gain.value = 0.025;
    lfo.connect(lfoGain); lfoGain.connect(seaGain.gain);
    sea.connect(seaGain); seaGain.connect(audioCtx.destination);
    sea.start(); lfo.start();
    // Crowd bed: brighter noise whose gain rises with excitement.
    const crowd = audioCtx.createBufferSource(); crowd.buffer = buf; crowd.loop = true;
    crowd.playbackRate.value = 2.7;
    const band = audioCtx.createBiquadFilter(); band.type = "bandpass"; band.frequency.value = 900;
    crowdGain = audioCtx.createGain(); crowdGain.gain.value = 0.012;
    crowd.connect(band); band.connect(crowdGain); crowdGain.connect(audioCtx.destination);
    crowd.start();
  } catch (err) { audioCtx = null; }
}
function tone(freq, dur, type, vol, slideTo) {
  if (!audioCtx) return;
  const o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.type = type || "sine"; o.frequency.value = freq;
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, audioCtx.currentTime + dur);
  g.gain.setValueAtTime(vol || 0.12, audioCtx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
  o.connect(g); g.connect(audioCtx.destination);
  o.start(); o.stop(audioCtx.currentTime + dur);
}
function playKick(speed) { tone(120 + speed * 0.08, 0.12, "triangle", 0.16, 55); }
function playTackle() { tone(90, 0.16, "square", 0.08, 50); }
function playPost() { tone(1240, 0.35, "sine", 0.14, 1180); }
function playSave() { tone(300, 0.18, "triangle", 0.14, 160); playCrowdRise(); }
function playWhistle(n) { for (let i = 0; i < n; i++) setTimeout(() => tone(2200, 0.22, "square", 0.05), i * 300); }
function playCrowdRise() {
  if (!crowdGain) return;
  crowdGain.gain.cancelScheduledValues(audioCtx.currentTime);
  crowdGain.gain.setValueAtTime(0.09, audioCtx.currentTime);
  crowdGain.gain.exponentialRampToValueAtTime(0.014, audioCtx.currentTime + 1.6);
}
function playGoal() {
  playCrowdRise();
  [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.32, "triangle", 0.13), i * 110));
  playWhistle(1);
}
