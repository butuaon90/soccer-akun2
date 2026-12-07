// Deterministic screenshot staging: ?shot=cover, ?shot=shot, ?shot=goal or
// ?shot=end freezes a real match moment so the cover shows the whole game —
// sand pitch, both bamboo goals, both kits, ball, scoreboard and clock.

import { showBanner, spawnSandBurst } from './world.js';

export function stageScreenshotScene(world, shotName) {
  if (!shotName) return false;
  world.shotMode = shotName;
  world.phase = 'play';
  world.score = [2, 1];
  world.timeLeft = 107;
  world.crowdExcitement = 0.35;
  world.wind = { x: 2.1, y: -0.7, timer: 20 };
  placePlayers(world, COVER_POSITIONS);
  giveBallToPlayer(world, 4);
  world.activeIndex = 4;
  world.passTarget = { x: 76, y: 22, timer: 5 };

  if (shotName === 'shot') {
    world.timeLeft = 38;
    world.crowdExcitement = 0.62;
    placePlayers(world, SHOT_POSITIONS);
    world.ball.ownerIndex = -1;
    world.ball.x = 86;
    world.ball.y = 30.5;
    world.ball.z = 3.4;
    world.ball.vx = 42;
    world.ball.vy = -1;
    world.ball.vz = 4;
    world.ball.trail = [
      { x: 79, y: 33.5, z: 0.7 },
      { x: 81.5, y: 32.6, z: 1.6 },
      { x: 83.8, y: 31.7, z: 2.5 },
      { x: 85.2, y: 31, z: 3.1 },
    ];
    world.passTarget = null;
    world.players[5].diveTimer = 0.6;
    world.message = 'RISING SHOT · SEA BREEZE BENDING IT';
    world.messageTimer = 5;
  } else if (shotName === 'goal') {
    world.score = [3, 1];
    world.timeLeft = 24;
    world.phase = 'goal';
    world.phaseTimer = 2.5;
    world.crowdExcitement = 1;
    placePlayers(world, GOAL_POSITIONS);
    world.ball.ownerIndex = -1;
    world.ball.x = 98.4;
    world.ball.y = 30;
    world.ball.z = 0.6;
    world.ball.trail = [
      { x: 92, y: 31.5, z: 1.8 },
      { x: 95, y: 30.8, z: 1.2 },
      { x: 97.2, y: 30.3, z: 0.8 },
    ];
    world.passTarget = null;
    for (const player of world.players) {
      if (player.team === 0) player.celebrateTimer = 2.5;
    }
    showBanner(world, 'GOAL!', 'SUNSET score  ·  SUNSET 3 - 1 CORAL', 2.5);
    spawnSandBurst(world, 97, 30, 46, '#ffffff');
    spawnSandBurst(world, 97, 30, 34, '#12b5a5');
    spawnSandBurst(world, 97, 30, 26, '#ffd166');
  } else if (shotName === 'end') {
    world.score = [3, 1];
    world.timeLeft = 0;
    world.phase = 'fulltime';
    world.crowdExcitement = 0.9;
    placePlayers(world, END_POSITIONS);
    giveBallToPlayer(world, 3);
    world.passTarget = null;
    for (const player of world.players) {
      if (player.team === 0) player.celebrateTimer = 3;
    }
  } else if (shotName === 'menu') {
    world.phase = 'menu';
    world.score = [0, 0];
    world.timeLeft = 120;
    world.passTarget = null;
  }
  return true;
}

const COVER_POSITIONS = [
  [7, 30], [29, 14], [31, 46], [47, 21], [62, 36],
  [93, 30], [79, 17], [81, 44], [69, 27], [56, 13],
];
const SHOT_POSITIONS = [
  [7, 30], [34, 16], [36, 45], [58, 24], [76, 38],
  [93, 26], [84, 18], [85, 43], [70, 33], [52, 15],
];
const GOAL_POSITIONS = [
  [7, 30], [38, 18], [40, 44], [66, 22], [82, 39],
  [93, 37], [86, 19], [87, 44], [72, 30], [54, 14],
];
const END_POSITIONS = [
  [12, 30], [34, 18], [36, 43], [50, 30], [63, 36],
  [88, 30], [72, 18], [73, 43], [58, 20], [45, 47],
];

function placePlayers(world, positions) {
  positions.forEach(([x, y], index) => {
    const player = world.players[index];
    player.x = x;
    player.y = y;
    player.vx = player.team === 0 ? 7 : -7;
    player.vy = (index % 3 - 1) * 2.4;
    player.facingX = player.team === 0 ? 1 : -1;
    player.facingY = 0.12;
    player.runPhase = index * 1.37;
    player.stamina = 0.72 + (index % 4) * 0.07;
  });
}

function giveBallToPlayer(world, index) {
  const owner = world.players[index];
  world.ball.ownerIndex = index;
  world.ball.x = owner.x + owner.facingX * 1.55;
  world.ball.y = owner.y + owner.facingY * 1.55;
  world.ball.lastTouchTeam = owner.team;
  world.ball.z = 0;
  world.ball.vx = 0;
  world.ball.vy = 0;
  world.ball.vz = 0;
}
