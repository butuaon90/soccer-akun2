// Team intelligence: formation shift with the ball, one presser plus one
// lane-cutter, keepers who track and dive, and short passing triangles that
// suit heavy sand instead of hopeful sprints.

import { MATCH, PITCH, TEAMS, TUNING, clamp } from './config.js';
import { passBallTo, shootAtGoal } from './ball.js';
import { movePlayerToward } from './players.js';

export function updateTeamAi(world, dt) {
  const ball = world.ball;
  const owner = ball.ownerIndex >= 0 ? world.players[ball.ownerIndex] : null;
  for (const player of world.players) {
    if (player.index === world.activeIndex && player.team === 0) continue;
    if (player.stunTimer > 0) continue;
    if (player.role === 'keeper') {
      updateKeeper(world, player, dt);
      continue;
    }
    if (owner && owner.index === player.index) {
      updateAiBallCarrier(world, player, dt);
      continue;
    }
    if (ball.intendedReceiverIndex === player.index) {
      movePlayerToward(player, ball.x + ball.vx * 0.22, ball.y + ball.vy * 0.22, TUNING.aiSpeed + 3, dt);
      continue;
    }
    const teamHasBall = owner && owner.team === player.team;
    const looseBall = !owner;
    const pressRank = pressingRank(world, player);
    if ((looseBall || (owner && owner.team !== player.team)) && pressRank === 0) {
      // First presser hunts the ball; sprinting on sand is rationed by stamina.
      const speed = player.stamina > 0.25 ? TUNING.aiSpeed + 4.5 : TUNING.aiSpeed - 2;
      if (speed > TUNING.aiSpeed) player.stamina = clamp(player.stamina - dt * 0.14, 0, 1);
      movePlayerToward(player, ball.x, ball.y, speed, dt);
      maybeAiTackle(world, player);
      continue;
    }
    if (owner && owner.team !== player.team && pressRank === 1) {
      // Second defender cuts the easiest passing lane instead of ball-chasing.
      const lane = easiestPassLane(world, owner);
      if (lane) {
        movePlayerToward(player, (owner.x + lane.x) / 2, (owner.y + lane.y) / 2, TUNING.aiSpeed, dt);
        continue;
      }
    }
    const spot = formationSpot(world, player, teamHasBall);
    movePlayerToward(player, spot.x, spot.y, TUNING.aiSpeed - 1.5, dt);
  }
}

export function choosePassReceiver(world, player, aimX, aimY) {
  let best = null;
  let bestScore = -Infinity;
  for (const mate of world.players) {
    if (mate.team !== player.team || mate.index === player.index) continue;
    const dx = mate.x - player.x;
    const dy = mate.y - player.y;
    const distance = Math.hypot(dx, dy) || 1;
    const alignment = (dx / distance) * aimX + (dy / distance) * aimY;
    const forwardBonus = (mate.x - player.x) * TEAMS[player.team].attackDirection * 0.045;
    const keeperPenalty = mate.role === 'keeper' ? 0.55 : 0;
    const score = alignment * 2.1 + forwardBonus - distance * 0.012 - keeperPenalty;
    if (score > bestScore) {
      bestScore = score;
      best = mate;
    }
  }
  return best;
}

function formationSpot(world, player, teamHasBall) {
  const direction = TEAMS[player.team].attackDirection;
  const ballShift = (world.ball.x - PITCH.width / 2) * 0.34;
  const push = teamHasBall ? direction * 7 : -direction * 4;
  let x = player.homeX + ballShift + push;
  let y = player.homeY + (world.ball.y - PITCH.height / 2) * 0.22;
  if (teamHasBall && player.role !== 'defender') {
    // Attackers drift to the far side of the pitch to open a passing lane.
    y += world.ball.y < PITCH.height / 2 ? 6 : -6;
  }
  x = clamp(x, 6, PITCH.width - 6);
  y = clamp(y, 5, PITCH.height - 5);
  return { x, y };
}

function pressingRank(world, player) {
  const rivals = world.players
    .filter((p) => p.team === player.team && p.role !== 'keeper')
    .sort((a, b) =>
      Math.hypot(a.x - world.ball.x, a.y - world.ball.y) -
      Math.hypot(b.x - world.ball.x, b.y - world.ball.y));
  return rivals.findIndex((p) => p.index === player.index);
}

function easiestPassLane(world, owner) {
  let best = null;
  let bestDistance = Infinity;
  for (const mate of world.players) {
    if (mate.team !== owner.team || mate.index === owner.index || mate.role === 'keeper') continue;
    const distance = Math.hypot(mate.x - owner.x, mate.y - owner.y);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = mate;
    }
  }
  return best;
}

function updateAiBallCarrier(world, player, dt) {
  const direction = TEAMS[player.team].attackDirection;
  const goalX = direction > 0 ? PITCH.width : 0;
  const distanceToGoal = Math.hypot(goalX - player.x, PITCH.height / 2 - player.y);
  const nearestRival = nearestOpponent(world, player);
  const pressure = nearestRival ? Math.hypot(nearestRival.x - player.x, nearestRival.y - player.y) : 99;

  if (player.kickCooldown <= 0) {
    const losingLate = world.timeLeft < 32 && world.score[player.team] < world.score[1 - player.team];
    if (distanceToGoal < 31 && Math.abs(player.y - PITCH.height / 2) < 19) {
      const aim = world.rng.range(-5.4, 5.4);
      shootAtGoal(world, player, clamp(1 - distanceToGoal / 42, 0.25, 0.9), aim);
      return;
    }
    if ((pressure < 7.5 || world.rng.next() < dt * 0.35) && distanceToGoal > 22) {
      const receiver = choosePassReceiver(world, player, direction * 0.8, (PITCH.height / 2 - player.y) / 60);
      if (receiver) {
        passBallTo(world, player, receiver.x + receiver.vx * 0.3, receiver.y + receiver.vy * 0.3, 0.35, receiver.index);
        return;
      }
    }
    if (losingLate && distanceToGoal < 40) {
      shootAtGoal(world, player, 0.85, world.rng.range(-4, 4));
      return;
    }
  }
  // Dribble toward goal, veering away from the nearest presser.
  let targetX = goalX;
  let targetY = PITCH.height / 2 + (player.y < PITCH.height / 2 ? 5 : -5);
  if (nearestRival && pressure < 10) {
    targetY = clamp(player.y + (player.y < nearestRival.y ? -13 : 13), 6, PITCH.height - 6);
    targetX = player.x + direction * 16;
  }
  const sprinting = pressure > 12 && player.stamina > 0.3;
  if (sprinting) player.stamina = clamp(player.stamina - dt * 0.16, 0, 1);
  movePlayerToward(player, targetX, targetY, sprinting ? TUNING.aiSpeed + 4 : TUNING.aiSpeed, dt);
}

function updateKeeper(world, player, dt) {
  const ball = world.ball;
  const ownGoalX = player.team === 0 ? 0 : PITCH.width;
  const direction = TEAMS[player.team].attackDirection;
  if (ball.ownerIndex === player.index) {
    if (player.kickCooldown <= 0) {
      const receiver = choosePassReceiver(world, player, direction, 0);
      if (receiver) {
        passBallTo(world, player, receiver.x, receiver.y, 0.55, receiver.index);
        return;
      }
    }
    movePlayerToward(player, ownGoalX + direction * 8, PITCH.height / 2, TUNING.aiSpeed - 4, dt);
    return;
  }
  const ballDistance = Math.hypot(ball.x - ownGoalX, ball.y - PITCH.height / 2);
  const comeOut = ballDistance < 17 ? 6.5 : 3.6;
  const targetX = ownGoalX + direction * comeOut;
  const targetY = clamp(
    PITCH.height / 2 + (ball.y - PITCH.height / 2) * 0.62,
    PITCH.height / 2 - PITCH.goalHalfWidth + 1,
    PITCH.height / 2 + PITCH.goalHalfWidth - 1,
  );
  const shotIncoming = ball.ownerIndex < 0 && Math.hypot(ball.vx, ball.vy) > 30 &&
    Math.sign(ball.vx) === -direction;
  if (shotIncoming && ballDistance < 24) player.diveTimer = Math.max(player.diveTimer, 0.4);
  movePlayerToward(player, targetX, targetY, shotIncoming ? TUNING.keeperSpeed + 5 : TUNING.keeperSpeed, dt);
}

function nearestOpponent(world, player) {
  let best = null;
  let bestDistance = Infinity;
  for (const rival of world.players) {
    if (rival.team === player.team) continue;
    const distance = Math.hypot(rival.x - player.x, rival.y - player.y);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = rival;
    }
  }
  return best;
}

function maybeAiTackle(world, player) {
  const ball = world.ball;
  if (ball.ownerIndex < 0 || player.tackleCooldown > 0) return;
  const owner = world.players[ball.ownerIndex];
  if (owner.team === player.team) return;
  const distance = Math.hypot(owner.x - player.x, owner.y - player.y);
  if (distance > TUNING.tackleRange) return;
  player.tackleCooldown = 1.15;
  if (world.rng.next() < 0.52) {
    ball.ownerIndex = player.index;
    ball.lastTouchTeam = player.team;
    owner.stunTimer = 0.45;
    world.events.push('tackle');
  } else {
    player.stunTimer = 0.5;
    world.events.push('missedTackle');
  }
}

export function teamPlayerCount() {
  return MATCH.teamSize;
}
