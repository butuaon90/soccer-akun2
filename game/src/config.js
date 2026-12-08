// Sunset Shores 9v9 — shared constants: pitch geometry, kits, formations, tuning.
export const VIEW = { width: 1280, height: 720 };
export const PITCH = { x: 118, y: 168, w: 1044, h: 452 };
export const GOAL = { depth: 34, mouth: 118 };
export const TEAMS = [
  { name: "SHOREBREAK", short: "SHO", kit: "#0e7c86", kitDark: "#0a5a63", trim: "#ffffff", shorts: "#f4fbff", socks: "#0e7c86", keeper: "#ffd23f" },
  { name: "CORAL COVE", short: "COR", kit: "#e63946", kitDark: "#b51f2d", trim: "#ffe8d6", shorts: "#2b2d42", socks: "#e63946", keeper: "#7b2ff7" },
];
export const FORMATION_9V9 = [
  { role: "GK", fx: 0.035, fy: 0.50, number: 1 },
  { role: "LB", fx: 0.16, fy: 0.16, number: 3 },
  { role: "CB", fx: 0.13, fy: 0.42, number: 4 },
  { role: "CB", fx: 0.13, fy: 0.62, number: 5 },
  { role: "RB", fx: 0.16, fy: 0.86, number: 2 },
  { role: "CM", fx: 0.34, fy: 0.34, number: 8 },
  { role: "CM", fx: 0.34, fy: 0.68, number: 6 },
  { role: "LW", fx: 0.52, fy: 0.18, number: 11 },
  { role: "ST", fx: 0.56, fy: 0.50, number: 9 },
];
export const TUNING = {
  playerSpeed: 238, sprintSpeed: 322, aiSpeed: 218, keeperSpeed: 260,
  ballFriction: 0.55, passSpeed: 520, throughSpeed: 600, shotSpeed: 860,
  matchSeconds: 150, gravity: 980, tackleRange: 30, controlRange: 26,
  bicycleLiftBonus: 1.25, gustSwerve: 2.1, pressRange: 74,
};
// Bench numbers shown in each dugout; substitutes warm up and react to goals.
export const BENCH_NUMBERS = [12, 13, 14, 15];
export function pitchPoint(fx, fy) {
  return { x: PITCH.x + fx * PITCH.w, y: PITCH.y + fy * PITCH.h };
}
export function clamp(value, lo, hi) { return Math.max(lo, Math.min(hi, value)); }
export function distance(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
export function lerp(a, b, t) { return a + (b - a) * t; }
