// Match rules: goals, kick-ins from the touchline, goal kicks and corners
// behind the bamboo goals, the countdown clock and full time.

import { MATCH, PITCH, TEAMS, TUNING } from './config.js';
import { resetKickoff, showBanner, spawnSandBurst } from './world.js';

export function applyMatchRules(world, dt) {
  updateWind(world, dt);
  updateParticles(world, dt);
  if (world.bannerTimer > 0) world.bannerTimer -= dt;
  if (world.messageTimer > 0) world.messageTimer -= dt;
  if (world.passTarget) {
    world.passTarget.timer -= dt;
    if (world.passTarget.timer <= 0) world.passTarget = null;
  }
  world.crowdExcitement = Math.max(0.14, world.crowdExcitement - dt * 0.16);

  if (world.phase === 'goal') {
    world.phaseTimer -= dt;
    if (world.phaseTimer <= 0) {
      resetKickoff(world, 1 - world.lastScorer);
      world.phase = 'play';
      world.events.push('whistle');
    }
    return;
  }
  if (world.phase === 'kickin') {
    world.phaseTimer -= dt;
    if (world.phaseTimer <= 0) world.phase = 'play';
    return;
  }
  if (world.phase !== 'play') return;

  world.timeLeft -= dt;
  if (world.timeLeft <= 0) {
    world.timeLeft = 0;
    world.phase = 'fulltime';
    world.crowdExcitement = 1;
    world.events.push('fulltimeWhistle');
    showBanner(world, 'FULL TIME', finalScoreLine(world), 999);
    return;
  }
  checkBallOutOfPlay(world);
}

export function finalScoreLine(world) {
  return `${TEAMS[0].name} ${world.score[0]} - ${world.score[1]} ${TEAMS[1].name}`;
}

export function attemptTackle(world, player) {
  const ball = world.ball;
  if (world.phase !== 'play' || player.tackleCooldown > 0) return;
  player.tackleCooldown = 0.85;
  spawnSandBurst(world, player.x + player.facingX * 2, player.y + player.facingY * 2, 10, '#f3d9a4');
  if (ball.ownerIndex < 0) return;
  const owner = world.players[ball.ownerIndex];
  if (owner.team === player.team) return;
  const distance = Math.hypot(owner.x - player.x, owner.y - player.y);
  if (distance <= TUNING.tackleRange + 0.6) {
    ball.ownerIndex = player.index;
    ball.lastTouchTeam = player.team;
    owner.stunTimer = 0.55;
    world.crowdExcitement = Math.min(1, world.crowdExcitement + 0.25);
    world.events.push('tackle');
  } else {
    player.stunTimer = 0.35;
    world.events.push('missedTackle');
  }
}

function checkBallOutOfPlay(world) {
  const ball = world.ball;
  if (ball.ownerIndex >= 0) return;
  const betweenPosts = Math.abs(ball.y - PITCH.height / 2) <= PITCH.goalHalfWidth;
  if ((ball.x <= 0 || ball.x >= PITCH.width) && betweenPosts && ball.z <= PITCH.goalHeight) {
    const scoringTeam = ball.x >= PITCH.width ? 0 : 1;
    awardGoal(world, scoringTeam);
    return;
  }
  if (ball.y < -0.6 || ball.y > PITCH.height + 0.6) {
    const team = 1 - ball.lastTouchTeam;
    restartFromTouchline(world, team, clampToPitch(ball.x), ball.y < 0 ? 2.2 : PITCH.height - 2.2, 'KICK-IN');
    return;
  }
  if (ball.x < -1.2 || ball.x > PITCH.width + 1.2) {
    const defendingTeam = ball.x < 0 ? 0 : 1;
    if (ball.lastTouchTeam === defendingTeam) {
      const attackingTeam = 1 - defendingTeam;
      const cornerX = defendingTeam === 0 ? 3 : PITCH.width - 3;
      const cornerY = ball.y < PITCH.height / 2 ? 3.5 : PITCH.height - 3.5;
      restartFromTouchline(world, attackingTeam, cornerX, cornerY, 'CORNER');
    } else {
      const keeper = world.players[defendingTeam * MATCH.teamSize];
      giveBallTo(world, keeper, 'GOAL KICK');
    }
  }
}

function awardGoal(world, scoringTeam) {
  world.score[scoringTeam] += 1;
  world.lastScorer = scoringTeam;
  world.phase = 'goal';
  world.phaseTimer = MATCH.goalCelebrationSeconds;
  world.crowdExcitement = 1;
  world.ball.vx *= 0.25;
  world.ball.vy *= 0.25;
  world.ball.vz = 0;
  world.ball.z = 0;
  for (const player of world.players) {
    if (player.team === scoringTeam) player.celebrateTimer = MATCH.goalCelebrationSeconds;
  }
  showBanner(
    world,
    'GOAL!',
    `${TEAMS[scoringTeam].name} score  ·  ${finalScoreLine(world)}`,
    MATCH.goalCelebrationSeconds,
  );
  spawnSandBurst(world, world.ball.x, world.ball.y, 42, '#ffffff');
  spawnSandBurst(world, world.ball.x, world.ball.y, 30, TEAMS[scoringTeam].shirt);
  world.events.push('goal');
}

function restartFromTouchline(world, team, x, y, label) {
  let taker = null;
  let bestDistance = Infinity;
  for (const player of world.players) {
    if (player.team !== team || player.role === 'keeper') continue;
    const distance = Math.hypot(player.x - x, player.y - y);
    if (distance < bestDistance) {
      bestDistance = distance;
      taker = player;
    }
  }
  if (!taker) return;
  taker.x = x;
  taker.y = y;
  taker.vx = 0;
  taker.vy = 0;
  taker.facingX = TEAMS[team].attackDirection;
  taker.facingY = y < PITCH.height / 2 ? 0.5 : -0.5;
  giveBallTo(world, taker, label);
}

function giveBallTo(world, player, label) {
  world.ball.ownerIndex = player.index;
  world.ball.lastTouchTeam = player.team;
  world.ball.intendedReceiverIndex = -1;
  world.ball.vx = 0;
  world.ball.vy = 0;
  world.ball.vz = 0;
  world.ball.z = 0;
  world.phase = 'kickin';
  world.phaseTimer = MATCH.kickInSeconds;
  world.message = `${label} · ${TEAMS[player.team].name}`;
  world.messageTimer = MATCH.kickInSeconds;
  world.events.push('whistle');
}

function updateWind(world, dt) {
  world.wind.timer -= dt;
  if (world.wind.timer <= 0) {
    world.wind.timer = world.rng.range(15, 24);
    const angle = world.rng.range(0, Math.PI * 2);
    const strength = world.rng.range(0.8, 2.6);
    world.wind.x = Math.cos(angle) * strength;
    world.wind.y = Math.sin(angle) * strength * 0.6;
  }
}

function updateParticles(world, dt) {
  for (const particle of world.particles) {
    particle.life -= dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.z += particle.vz * dt;
    particle.vz -= 22 * dt;
    if (particle.z < 0) particle.z = 0;
  }
  world.particles = world.particles.filter((particle) => particle.life > 0);
}

function clampToPitch(x) {
  return Math.max(4, Math.min(PITCH.width - 4, x));
}
