// Sunset Shores beach football: pitch geometry, kit colours and tuning.
// The pitch is a 100 x 60 world drawn in gentle perspective: the far touchline
// is narrower and higher on screen, the near touchline wider and lower, so
// players near the camera stand taller. Every other module works in world
// units and only the renderer converts through projectPitchPoint.

export function projectPitchPoint(x, y) {
  const t = clamp(y / PITCH.height, 0, 1);
  const screenY = VIEW.topY + t * (VIEW.bottomY - VIEW.topY);
  const halfWidth = VIEW.topHalf + t * (VIEW.bottomHalf - VIEW.topHalf);
  const screenX = VIEW.centerX + ((x - PITCH.width / 2) / (PITCH.width / 2)) * halfWidth;
  const scale = 0.62 + t * 0.74;
  return { x: screenX, y: screenY, scale, t };
}

export function unprojectScreenPoint(screenX, screenY) {
  const t = clamp((screenY - VIEW.topY) / (VIEW.bottomY - VIEW.topY), 0, 1);
  const halfWidth = VIEW.topHalf + t * (VIEW.bottomHalf - VIEW.topHalf);
  const x = PITCH.width / 2 + ((screenX - VIEW.centerX) / halfWidth) * (PITCH.width / 2);
  return { x: clamp(x, 0, PITCH.width), y: t * PITCH.height };
}

export function clamp(value, low, high) {
  return value < low ? low : value > high ? high : value;
}

export function distanceBetween(ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  return Math.sqrt(dx * dx + dy * dy);
}

export const VIEW = {
  width: 1280,
  height: 720,
  centerX: 640,
  topY: 172,
  bottomY: 626,
  topHalf: 448,
  bottomHalf: 606,
};

export const PITCH = {
  width: 100,
  height: 60,
  goalHalfWidth: 7.5,
  goalHeight: 4.6,
  boxDepth: 15,
  boxHalfWidth: 17,
  centreCircleRadius: 9,
};

export const MATCH = {
  durationSeconds: 120,
  teamSize: 5,
  goalCelebrationSeconds: 2.8,
  kickInSeconds: 1.1,
};

export const TEAMS = [
  {
    name: 'SUNSET',
    shirt: '#12b5a5',
    shirtDark: '#0a7d74',
    shorts: '#ffffff',
    keeperShirt: '#7c3aed',
    attackDirection: 1,
  },
  {
    name: 'CORAL',
    shirt: '#f43f4e',
    shirtDark: '#b91c2e',
    shorts: '#172554',
    keeperShirt: '#a3e635',
    attackDirection: -1,
  },
];

export const TUNING = {
  playerWalkSpeed: 17,
  playerSprintSpeed: 25,
  aiSpeed: 16.5,
  keeperSpeed: 21,
  sandBallDeceleration: 16,
  ballGravity: 26,
  passBaseSpeed: 30,
  shotBaseSpeed: 46,
  tackleRange: 3.4,
  possessionRange: 2.1,
  staminaDrainPerSecond: 0.32,
  staminaRegenPerSecond: 0.16,
};

export const SKIN_TONES = ['#f2c79b', '#d99a63', '#a96b3f', '#7c4a2d', '#f7d7b5'];
export const HAIR_COLOURS = ['#201612', '#4a2c17', '#0f0f12', '#8a5a2b', '#e8e3d8'];
