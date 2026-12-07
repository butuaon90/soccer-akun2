// Ball physics on sand: passes that glide and die in the sand, shots that
// rise into the sea breeze, post rebounds, and possession pickups.

import { PITCH, TEAMS, TUNING, clamp } from './config.js';
import { spawnSandBurst } from './world.js';

export function kickBall(world, player, directionX, directionY, speed, lift) {
  const ball = world.ball;
  const length = Math.hypot(directionX, directionY) || 1;
  ball.ownerIndex = -1;
  ball.intendedReceiverIndex = -1;
  ball.vx = (directionX / length) * speed;
  ball.vy = (directionY / length) * speed;
  ball.vz = lift;
  ball.z = Math.max(ball.z, lift > 0 ? 0.25 : 0);
  ball.lastTouchTeam = player.team;
  player.kickCooldown = 0.35;
  world.events.push(lift > 3 ? 'shot' : 'kick');
  spawnSandBurst(world, player.x, player.y, lift > 3 ? 16 : 7, '#f3d9a4');
}

export function passBallTo(world, player, targetX, targetY, chargeAmount, receiverIndex) {
  const dx = targetX - world.ball.x;
  const dy = targetY - world.ball.y;
  const distance = Math.hypot(dx, dy);
  // Sand kills a rolling ball fast, so a good pass is struck firmly enough
  // to travel the whole way and arrive at the receiver's feet.
  const speed = clamp(15 + distance * 0.95 + chargeAmount * 13, 20, 52);
  const lift = distance > 26 && chargeAmount > 0.45 ? 4.5 : 0;
  kickBall(world, player, dx, dy, speed, lift);
  world.ball.intendedReceiverIndex = receiverIndex;
  world.passTarget = { x: targetX, y: targetY, timer: 0.9 };
}

export function shootAtGoal(world, player, chargeAmount, aimOffsetY) {
  const direction = TEAMS[player.team].attackDirection;
  const goalX = direction > 0 ? PITCH.width + 2 : -2;
  const goalY = PITCH.height / 2 + aimOffsetY;
  const speed = TUNING.shotBaseSpeed + chargeAmount * 24;
  const lift = 2.2 + chargeAmount * 7.5;
  kickBall(world, player, goalX - world.ball.x, goalY - world.ball.y, speed, lift);
}

export function updateBallPhysics(world, dt) {
  const ball = world.ball;
  if (ball.ownerIndex >= 0) {
    const owner = world.players[ball.ownerIndex];
    const lead = 1.55;
    ball.x = owner.x + owner.facingX * lead;
    ball.y = owner.y + owner.facingY * lead;
    ball.z = 0;
    ball.vx = owner.vx;
    ball.vy = owner.vy;
    ball.spin += Math.hypot(owner.vx, owner.vy) * dt * 0.7;
    ball.trail.length = 0;
    return;
  }

  if (ball.z > 0.4) {
    ball.vx += world.wind.x * dt * 1.7;
    ball.vy += world.wind.y * dt * 1.7;
  }
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.z += ball.vz * dt;
  if (ball.z > 0 || ball.vz !== 0) {
    ball.vz -= TUNING.ballGravity * dt;
    if (ball.z <= 0) {
      ball.z = 0;
      ball.vz = Math.abs(ball.vz) > 5 ? Math.abs(ball.vz) * 0.32 : 0;
      spawnSandBurst(world, ball.x, ball.y, 6, '#f3d9a4');
    }
  } else {
    const speed = Math.hypot(ball.vx, ball.vy);
    if (speed > 0) {
      const slowed = Math.max(0, speed - TUNING.sandBallDeceleration * dt);
      ball.vx = (ball.vx / speed) * slowed;
      ball.vy = (ball.vy / speed) * slowed;
    }
  }
  ball.spin += Math.hypot(ball.vx, ball.vy) * dt * 0.45;

  ball.trail.push({ x: ball.x, y: ball.y, z: ball.z });
  if (ball.trail.length > 9) ball.trail.shift();
  if (Math.hypot(ball.vx, ball.vy) < 6) ball.trail.length = 0;

  bounceOffPosts(world);
  tryPossessionPickup(world);
}

function bounceOffPosts(world) {
  const ball = world.ball;
  const postYs = [PITCH.height / 2 - PITCH.goalHalfWidth, PITCH.height / 2 + PITCH.goalHalfWidth];
  for (const goalX of [0, PITCH.width]) {
    for (const postY of postYs) {
      const dx = ball.x - goalX;
      const dy = ball.y - postY;
      if (Math.hypot(dx, dy) < 0.85 && ball.z < PITCH.goalHeight) {
        ball.vx = -ball.vx * 0.62;
        ball.vy = ball.vy * 0.62 + (dy >= 0 ? 3 : -3);
        ball.x = goalX + (goalX === 0 ? 0.9 : -0.9);
        world.events.push('post');
        spawnSandBurst(world, ball.x, ball.y, 8, '#ffffff');
      }
    }
    // Crossbar: a rising shot that clips the bamboo bar drops back into play.
    const nearGoalLine = Math.abs(ball.x - goalX) < 0.7;
    const betweenPosts = Math.abs(ball.y - PITCH.height / 2) < PITCH.goalHalfWidth;
    if (nearGoalLine && betweenPosts && ball.z >= PITCH.goalHeight && ball.z < PITCH.goalHeight + 0.8 && ball.vz < 2) {
      ball.vx = -ball.vx * 0.45;
      ball.vz = -2;
      world.events.push('post');
    }
  }
}

function tryPossessionPickup(world) {
  const ball = world.ball;
  if (ball.z > 2.1) return;
  const ballSpeed = Math.hypot(ball.vx, ball.vy);
  let best = null;
  let bestDistance = TUNING.possessionRange;
  for (const player of world.players) {
    if (player.kickCooldown > 0 || player.stunTimer > 0) continue;
    const distance = Math.hypot(player.x - ball.x, player.y - ball.y);
    const reach = player.role === 'keeper' ? TUNING.possessionRange + 0.9 : TUNING.possessionRange;
    if (distance < Math.min(bestDistance, reach) || (distance < reach && best === null)) {
      if (distance < bestDistance || best === null) {
        best = player;
        bestDistance = distance;
      }
    }
  }
  if (!best) return;
  if (best.role === 'keeper' && ballSpeed > 34) {
    // A firm shot is parried away into the sand instead of being caught.
    best.diveTimer = 0.55;
    ball.vx = -ball.vx * 0.34 + world.rng.range(-4, 4);
    ball.vy = ball.vy * 0.3 + (ball.y < PITCH.height / 2 ? -11 : 11);
    ball.vz = 3.2;
    ball.z = 0.4;
    ball.lastTouchTeam = best.team;
    best.kickCooldown = 0.5;
    world.events.push('save');
    spawnSandBurst(world, best.x, best.y, 18, '#f3d9a4');
    return;
  }
  if (ballSpeed > 40 && best.index !== ball.intendedReceiverIndex) {
    // Too hot to control: the ball spills loose off the player's shin.
    ball.vx *= 0.32;
    ball.vy *= 0.32;
    ball.lastTouchTeam = best.team;
    best.kickCooldown = 0.4;
    return;
  }
  ball.ownerIndex = best.index;
  ball.lastTouchTeam = best.team;
  ball.intendedReceiverIndex = -1;
  world.passTarget = null;
  if (best.role === 'keeper') best.diveTimer = Math.max(best.diveTimer, 0.3);
}
