// Player movement on sand: acceleration, sprinting that burns stamina,
// barefoot running animation state, and switching the controlled player.

import { PITCH, TUNING, clamp } from './config.js';
import { nearestOutfieldIndex } from './world.js';

export function movePlayerToward(player, targetX, targetY, speed, dt) {
  const dx = targetX - player.x;
  const dy = targetY - player.y;
  const distance = Math.hypot(dx, dy);
  if (distance < 0.35) {
    player.vx *= 0.6;
    player.vy *= 0.6;
    return true;
  }
  const wantedVx = (dx / distance) * speed;
  const wantedVy = (dy / distance) * speed;
  const blend = Math.min(1, dt * 7);
  player.vx += (wantedVx - player.vx) * blend;
  player.vy += (wantedVy - player.vy) * blend;
  return false;
}

export function integratePlayers(world, dt) {
  for (const player of world.players) {
    if (player.stunTimer > 0) {
      player.stunTimer -= dt;
      player.vx *= 0.8;
      player.vy *= 0.8;
    }
    player.x = clamp(player.x + player.vx * dt, 1.2, PITCH.width - 1.2);
    player.y = clamp(player.y + player.vy * dt, 1.6, PITCH.height - 1.6);
    const speed = Math.hypot(player.vx, player.vy);
    if (speed > 1.2) {
      player.facingX = player.vx / speed;
      player.facingY = player.vy / speed;
      player.runPhase += dt * (4 + speed * 0.55);
    }
    player.kickCooldown = Math.max(0, player.kickCooldown - dt);
    player.tackleCooldown = Math.max(0, player.tackleCooldown - dt);
    player.celebrateTimer = Math.max(0, player.celebrateTimer - dt);
    player.diveTimer = Math.max(0, player.diveTimer - dt);
    if (player.index !== world.activeIndex || !world.sprinting) {
      player.stamina = clamp(player.stamina + TUNING.staminaRegenPerSecond * dt, 0, 1);
    }
  }
}

export function controlActivePlayer(world, input, dt) {
  const player = world.players[world.activeIndex];
  if (!player || player.stunTimer > 0) return;
  let dx = 0;
  let dy = 0;
  if (input.keys.has('left')) dx -= 1;
  if (input.keys.has('right')) dx += 1;
  if (input.keys.has('up')) dy -= 1;
  if (input.keys.has('down')) dy += 1;
  world.sprinting = input.keys.has('sprint') && player.stamina > 0.03 && (dx !== 0 || dy !== 0);
  if (dx === 0 && dy === 0) {
    player.vx *= Math.pow(0.001, dt);
    player.vy *= Math.pow(0.001, dt);
    return;
  }
  const length = Math.hypot(dx, dy);
  const speed = world.sprinting ? TUNING.playerSprintSpeed : TUNING.playerWalkSpeed;
  if (world.sprinting) {
    player.stamina = clamp(player.stamina - TUNING.staminaDrainPerSecond * dt, 0, 1);
  }
  const blend = Math.min(1, dt * 9);
  player.vx += ((dx / length) * speed - player.vx) * blend;
  player.vy += ((dy / length) * speed - player.vy) * blend;
}

export function refreshActivePlayer(world) {
  const owner = world.ball.ownerIndex >= 0 ? world.players[world.ball.ownerIndex] : null;
  if (owner && owner.team === 0) {
    world.activeIndex = owner.index;
    return;
  }
  const current = world.players[world.activeIndex];
  const nearest = nearestOutfieldIndex(world, 0);
  if (!current || current.team !== 0 || current.role === 'keeper') {
    world.activeIndex = nearest;
    return;
  }
  // Only hand control over when another Sunset player is clearly closer,
  // so control never flickers between two nearby defenders.
  const currentDistance = Math.hypot(current.x - world.ball.x, current.y - world.ball.y);
  const nearestPlayer = world.players[nearest];
  const nearestDistance = Math.hypot(nearestPlayer.x - world.ball.x, nearestPlayer.y - world.ball.y);
  if (nearestDistance < currentDistance - 7) world.activeIndex = nearest;
}

export function cycleActivePlayer(world) {
  const outfield = world.players.filter((p) => p.team === 0 && p.role !== 'keeper');
  const position = outfield.findIndex((p) => p.index === world.activeIndex);
  const next = outfield[(position + 1) % outfield.length];
  if (next) world.activeIndex = next.index;
}
