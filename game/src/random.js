// random.js — small seeded RNG so staged screenshots are deterministic.
function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
let rng = makeRng(20261208);
function rand(a, b) { return a + rng() * (b - a); }
function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
function dist(ax, ay, bx, by) { const dx = bx - ax, dy = by - ay; return Math.hypot(dx, dy); }
function lerp(a, b, t) { return a + (b - a) * t; }
