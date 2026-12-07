// The match world: both squads, the ball, score, clock, sea breeze and the
// phase machine (menu, play, goal celebration, kick-in, full time).

import { MATCH, PITCH, SKIN_TONES, HAIR_COLOURS, TEAMS } from './config.js';
import { createSeededRandom } from './random.js';

export function createMatchWorld(seed) {
  const rng = createSeededRandom(seed);
  const world = {
    rng,
    phase: 'menu',
    phaseTimer: 0,
    elapsed: 0,
    timeLeft: MATCH.durationSeconds,
    score: [0, 0],
    players: [],
    ball: createBall(),
    activeIndex: 4,
    wind: { x: 1.6, y: 0.4, timer: 18 },
    banner: '',
    bannerSub: '',
    bannerTimer: 0,
    crowdExcitement: 0.15,
    particles: [],
    events: [],
    charge: { kind: '', amount: 0 },
    passTarget: null,
    lastScorer: -1,
    kickInTeam: 0,
    paused: false,
    shotMode: '',
    message: '',
    messageTimer: 0,
  };
  world.players = [...createSquad(0, rng), ...createSquad(1, rng)];
  resetKickoff(world, 0);
  return world;
}

export function createBall() {
  return {
    x: PITCH.width / 2,
    y: PITCH.height / 2,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    ownerIndex: -1,
    lastTouchTeam: 0,
    intendedReceiverIndex: -1,
    spin: 0,
    trail: [],
  };
}

export function createSquad(team, rng) {
  const roles = [
    { role: 'keeper', homeX: 7, homeY: 30, number: 1 },
    { role: 'defender', homeX: 25, homeY: 15, number: 4 },
    { role: 'defender', homeX: 25, homeY: 45, number: 5 },
    { role: 'midfielder', homeX: 42, homeY: 30, number: 8 },
    { role: 'forward', homeX: 47, homeY: 30, number: 9 },
  ];
  return roles.map((slot, slotIndex) => {
    const homeX = team === 0 ? slot.homeX : PITCH.width - slot.homeX;
    return {
      index: team * MATCH.teamSize + slotIndex,
      team,
      role: slot.role,
      number: slot.number,
      homeX,
      homeY: slot.homeY,
      x: homeX,
      y: slot.homeY,
      vx: 0,
      vy: 0,
      facingX: TEAMS[team].attackDirection,
      facingY: 0,
      runPhase: rng.range(0, Math.PI * 2),
      stamina: 1,
      kickCooldown: 0,
      tackleCooldown: 0,
      stunTimer: 0,
      celebrateTimer: 0,
      diveTimer: 0,
      skin: SKIN_TONES[(slotIndex + team * 2) % SKIN_TONES.length],
      hair: HAIR_COLOURS[(slotIndex * 2 + team) % HAIR_COLOURS.length],
    };
  });
}

export function resetKickoff(world, teamWithBall) {
  for (const player of world.players) {
    player.x = player.homeX;
    player.y = player.homeY;
    player.vx = 0;
    player.vy = 0;
    player.stunTimer = 0;
    player.celebrateTimer = 0;
    player.facingX = TEAMS[player.team].attackDirection;
    player.facingY = 0;
  }
  const taker = world.players[teamWithBall * MATCH.teamSize + 4];
  taker.x = PITCH.width / 2 - TEAMS[teamWithBall].attackDirection * 1.4;
  taker.y = PITCH.height / 2;
  world.ball = createBall();
  world.ball.ownerIndex = taker.index;
  world.ball.lastTouchTeam = teamWithBall;
  world.activeIndex = teamWithBall === 0 ? taker.index : nearestOutfieldIndex(world, 0);
  world.charge = { kind: '', amount: 0 };
  world.passTarget = null;
}

export function nearestOutfieldIndex(world, team) {
  let best = team * MATCH.teamSize + 3;
  let bestDistance = Infinity;
  for (const player of world.players) {
    if (player.team !== team || player.role === 'keeper') continue;
    const dx = player.x - world.ball.x;
    const dy = player.y - world.ball.y;
    const distance = dx * dx + dy * dy;
    if (distance < bestDistance) {
      bestDistance = distance;
      best = player.index;
    }
  }
  return best;
}

export function showBanner(world, text, subText, seconds) {
  world.banner = text;
  world.bannerSub = subText;
  world.bannerTimer = seconds;
}

export function spawnSandBurst(world, x, y, count, colour) {
  for (let i = 0; i < count; i++) {
    world.particles.push({
      x,
      y,
      z: 0.2,
      vx: world.rng.range(-7, 7),
      vy: world.rng.range(-5, 5),
      vz: world.rng.range(3, 10),
      life: world.rng.range(0.45, 0.95),
      colour,
      size: world.rng.range(0.14, 0.34),
    });
  }
}

export function formatClock(secondsLeft) {
  const total = Math.max(0, Math.ceil(secondsLeft));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}
