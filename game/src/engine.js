// Match engine: 9v9 formations, ball physics with height and sea-gust swerve,
// passing / through balls / rising shots / bicycle kicks, pressing AI, diving
// keepers, offside, stamina, clock, full-time and a penalty shootout.
import { PITCH, GOAL, FORMATION_9V9, TUNING, clamp, distance } from "./config.js";
import { playKick, playWhistle, playCrowdGoal, playPostPing, playSave } from "./audio.js";

export function createMatch() {
  const state = {
    players: [], ball: { x: 640, y: 394, vx: 0, vy: 0, z: 0, vz: 0, spin: 0, trail: [], owner: null, lastTouch: 0 },
    score: [0, 0], clock: 0, phase: "play", phaseLabel: "1ST HALF · GOLDEN HOUR",
    phaseTimer: 0, charge: 0, gust: 14, gustTimer: 0, excitement: 0.25,
    stats: { shots: [0, 0], onTarget: [0, 0], passes: [0, 0], possession: [50, 50], saves: [0, 0] },
    possessionTicks: [1, 1], shootout: [[], []], shootoutTurn: 0, banner: null,
    controlledPlayer: null, message: "", paused: false, time: 0, confetti: [],
    passTarget: null, offsideArmed: null, kickoffTeam: 0,
  };
  resetPositions(state, 0);
  return state;
}

export function homePosition(player) {
  const fx = player.team === 0 ? player.fx : 1 - player.fx;
  return { x: PITCH.x + fx * PITCH.w, y: PITCH.y + player.fy * PITCH.h };
}

export function resetPositions(state, kickoffTeam) {
  state.players = [];
  for (let team = 0; team < 2; team++) {
    FORMATION_9V9.forEach((slot, i) => {
      const player = {
        team, role: slot.role, number: slot.number, fx: slot.fx, fy: slot.fy,
        x: 0, y: 0, vx: 0, vy: 0, facing: team === 0 ? 1 : -1, phase: i * 1.37 + team * 2.1,
        keeper: slot.role === "GK", stamina: 1, speedNow: 0, pose: "run", poseTimer: 0,
        controlled: false, diveVx: 0, diveVy: 0,
      };
      const home = homePosition(player);
      player.x = home.x; player.y = home.y;
      state.players.push(player);
    });
  }
  const striker = state.players.find((p) => p.team === kickoffTeam && p.number === 9);
  striker.x = 640 + (kickoffTeam === 0 ? -26 : 26); striker.y = 394;
  state.ball = { x: 640, y: 394, vx: 0, vy: 0, z: 0, vz: 0, spin: 0, trail: [], owner: striker, lastTouch: kickoffTeam };
  state.passTarget = null; state.offsideArmed = null; state.charge = 0;
  pickControlled(state);
}

export function pickControlled(state) {
  const mine = state.players.filter((p) => p.team === 0 && !p.keeper);
  let best = state.ball.owner && state.ball.owner.team === 0 ? state.ball.owner : null;
  if (!best) {
    best = mine.reduce((a, b) => (distance(a, state.ball) < distance(b, state.ball) ? a : b));
  }
  state.players.forEach((p) => { p.controlled = p === best; });
  state.controlledPlayer = best;
}

function attackGoalX(team) { return team === 0 ? PITCH.x + PITCH.w : PITCH.x; }
function ownGoalX(team) { return team === 0 ? PITCH.x : PITCH.x + PITCH.w; }
const MID_Y = PITCH.y + PITCH.h / 2;

export function offsideLineX(state, attackingTeam) {
  const defenders = state.players.filter((p) => p.team !== attackingTeam)
    .map((p) => p.x).sort((a, b) => (attackingTeam === 0 ? b - a : a - b));
  return defenders[1] ?? (attackingTeam === 0 ? PITCH.x + PITCH.w : PITCH.x);
}

function isOffside(state, receiver) {
  if (receiver.keeper) return false;
  const line = offsideLineX(state, receiver.team);
  const beyond = receiver.team === 0 ? receiver.x > line + 4 : receiver.x < line - 4;
  const inOppHalf = receiver.team === 0 ? receiver.x > 640 : receiver.x < 640;
  return beyond && inOppHalf;
}

function moveToward(player, tx, ty, speed, dt) {
  const dx = tx - player.x, dy = ty - player.y;
  const len = Math.hypot(dx, dy);
  if (len < 4) { player.speedNow = 0; return; }
  const step = Math.min(len, speed * dt);
  player.x += (dx / len) * step; player.y += (dy / len) * step;
  player.speedNow = speed;
  if (Math.abs(dx) > 6) player.facing = dx > 0 ? 1 : -1;
}

export function kickBall(state, player, tx, ty, speed, lift) {
  const dx = tx - state.ball.x, dy = ty - state.ball.y;
  const len = Math.hypot(dx, dy) || 1;
  state.ball.vx = (dx / len) * speed;
  state.ball.vy = (dy / len) * speed;
  state.ball.vz = lift;
  state.ball.owner = null;
  state.ball.lastTouch = player.team;
  player.pose = lift > 260 && state.ball.z > 26 ? "bicycle" : "kick";
  player.poseTimer = 0.45;
  playKick(clamp(speed / 900, 0.15, 1));
}

export function passBall(state, player, through) {
  const mates = state.players.filter((p) => p.team === player.team && p !== player && !p.keeper);
  const dir = player.team === 0 ? 1 : -1;
  mates.sort((a, b) => {
    const scoreA = (a.x - player.x) * dir - Math.abs(a.y - player.y) * 0.55;
    const scoreB = (b.x - player.x) * dir - Math.abs(b.y - player.y) * 0.55;
    return scoreB - scoreA;
  });
  const target = mates[0];
  const lead = through ? 120 : 26;
  const tx = target.x + dir * lead, ty = target.y + (target.y - MID_Y) * (through ? 0.12 : 0);
  state.passTarget = target;
  state.offsideArmed = isOffside(state, target) ? target : null;
  state.stats.passes[player.team]++;
  kickBall(state, player, tx, ty, through ? TUNING.throughSpeed : TUNING.passSpeed, through ? 90 : 30);
}

export function shootBall(state, player, power, aimY) {
  const gx = attackGoalX(player.team);
  const ty = aimY ?? MID_Y + (player.y < MID_Y ? 38 : -38);
  state.stats.shots[player.team]++;
  if (Math.abs(ty - MID_Y) < GOAL.mouth / 2) state.stats.onTarget[player.team]++;
  state.passTarget = null;
  // striking an airborne ball becomes a bicycle kick: extra lift, extra swerve,
  // and the terrace knows it
  const bicycle = state.ball.z > 26;
  if (bicycle) {
    state.message = "BICYCLE KICK!";
    state.excitement = Math.min(1, state.excitement + 0.3);
  }
  kickBall(state, player, gx + (player.team === 0 ? 30 : -30), ty,
    TUNING.shotSpeed * (0.55 + power * 0.65) * (bicycle ? 1.08 : 1),
    (150 + power * 300) * (bicycle ? 1.25 : 1));
  state.excitement = Math.min(1, state.excitement + 0.35);
}

function updateAI(state, dt) {
  const ball = state.ball;
  const ownerTeam = ball.owner ? ball.owner.team : -1;
  for (const player of state.players) {
    if (player.controlled && player.team === 0) continue;
    if (player.poseTimer > 0) { player.poseTimer -= dt; if (player.poseTimer <= 0) player.pose = "run"; }
    if (player.keeper) { updateKeeper(state, player, dt); continue; }
    const home = homePosition(player);
    const shiftX = clamp((ball.x - 640) * 0.34, -190, 190);
    let tx = home.x + shiftX, ty = home.y + clamp((ball.y - MID_Y) * 0.22, -70, 70);
    let speed = TUNING.aiSpeed * (0.82 + player.stamina * 0.25);
    const hasBall = ball.owner === player;
    if (hasBall && player.team === 1) {
      // Coral Cove dribble toward goal, shoot in range, else pass under pressure
      const gx = attackGoalX(1);
      tx = gx; ty = MID_Y + Math.sin(state.time * 1.4 + player.phase) * 90;
      speed = TUNING.aiSpeed * 1.02;
      const nearest = Math.min(...state.players.filter((p) => p.team === 0).map((p) => distance(p, player)));
      if (Math.abs(player.x - gx) < 300 && Math.random() < dt * 1.6) shootBall(state, player, 0.55 + Math.random() * 0.4);
      else if (nearest < 74 && Math.random() < dt * 2.2) passBall(state, player, Math.random() < 0.3);
    } else if (!ball.owner && state.passTarget === player) {
      tx = ball.x + ball.vx * 0.18; ty = ball.y + ball.vy * 0.18; speed = TUNING.sprintSpeed * 0.92;
    } else if (ownerTeam !== player.team && ownerTeam !== -1) {
      // pressing: nearest two chase, the rest hold shape
      const mates = state.players.filter((p) => p.team === player.team && !p.keeper)
        .sort((a, b) => distance(a, ball) - distance(b, ball));
      const rank = mates.indexOf(player);
      if (rank < 2) { tx = ball.x; ty = ball.y; speed = TUNING.sprintSpeed * (0.86 + player.stamina * 0.16); }
      if (rank === 0 && distance(player, ball) < TUNING.tackleRange && ball.owner && Math.random() < dt * 2.6) {
        ball.owner = player; state.passTarget = null; pickControlled(state);
      }
    } else if (ownerTeam === player.team && player.team === 0) {
      // Shorebreak support runs: wingers stretch, striker pins the line
      const dir = 1;
      tx += dir * (player.role === "LW" || player.role === "ST" ? 90 : 34);
      if (player.role === "LW") ty = PITCH.y + 52;
    }
    moveToward(player, clamp(tx, PITCH.x + 8, PITCH.x + PITCH.w - 8), clamp(ty, PITCH.y + 10, PITCH.y + PITCH.h - 10), speed, dt);
    player.stamina = clamp(player.stamina + (speed > 280 ? -dt * 0.05 : dt * 0.028), 0.25, 1);
  }
}

function updateKeeper(state, keeper, dt) {
  const ball = state.ball;
  const gx = ownGoalX(keeper.team);
  const dir = keeper.team === 0 ? 1 : -1;
  if (keeper.pose === "dive" && keeper.poseTimer > 0) {
    keeper.x += keeper.diveVx * dt; keeper.y += keeper.diveVy * dt;
    keeper.poseTimer -= dt;
    if (keeper.poseTimer <= 0) keeper.pose = "run";
    return;
  }
  const threat = ball.owner && ball.owner.team !== keeper.team;
  const ballComing = !ball.owner && Math.sign(ball.vx) === -dir && Math.abs(ball.vx) > 240;
  const tx = gx + dir * (threat ? 34 : 22);
  const ty = clamp(MID_Y + (ball.y - MID_Y) * 0.52, MID_Y - GOAL.mouth / 2 - 8, MID_Y + GOAL.mouth / 2 + 8);
  moveToward(keeper, tx, ty, TUNING.keeperSpeed, dt);
  keeper.facing = dir;
  if (ballComing && Math.abs(ball.x - gx) < 210) {
    const tHit = Math.abs((gx - ball.x) / ball.vx);
    const predictedY = ball.y + ball.vy * tHit;
    if (Math.abs(predictedY - MID_Y) < GOAL.mouth / 2 + 26 && ball.z < 120) {
      keeper.pose = "dive"; keeper.poseTimer = 0.62;
      keeper.diveVx = dir * 150;
      keeper.diveVy = clamp((predictedY - keeper.y) * 3.4, -330, 330);
      keeper.facing = dir;
    }
  }
  if (ball.owner === keeper) {
    // distribute quickly to a full-back
    if (Math.random() < dt * 1.4) passBall(state, keeper, false);
  }
}

function updateBall(state, dt) {
  const ball = state.ball;
  if (ball.owner) {
    const owner = ball.owner;
    ball.x = owner.x + owner.facing * 20;
    ball.y = owner.y + 4;
    ball.z = Math.max(0, ball.z - 300 * dt);
    ball.spin += dt * (owner.speedNow * 0.05);
    ball.trail = [];
    state.possessionTicks[owner.team]++;
    return;
  }
  // sea gust bends flight, stronger when the ball is up
  ball.vy += state.gust * 2.1 * dt * (0.4 + ball.z / 60);
  ball.x += ball.vx * dt; ball.y += ball.vy * dt;
  ball.z += ball.vz * dt; ball.vz -= TUNING.gravity * dt;
  if (ball.z <= 0) {
    ball.z = 0;
    if (ball.vz < -160) ball.vz = -ball.vz * 0.42; else ball.vz = 0;
    const friction = Math.pow(TUNING.ballFriction, dt * 2.2);
    ball.vx *= friction; ball.vy *= friction;
  }
  ball.spin += dt * Math.hypot(ball.vx, ball.vy) * 0.02;
  ball.trail.push({ x: ball.x, y: ball.y, z: ball.z });
  if (ball.trail.length > 14) ball.trail.shift();
  checkGoalAndBounds(state);
  checkInterceptions(state);
}

function checkGoalAndBounds(state) {
  const ball = state.ball;
  if (state.phase !== "play" && state.phase !== "shootout") return;
  for (const team of [0, 1]) {
    const gx = attackGoalX(team);
    const crossed = team === 0 ? ball.x > gx + 8 : ball.x < gx - 8;
    if (crossed && Math.abs(ball.y - MID_Y) < GOAL.mouth / 2 && ball.z < 96) {
      onGoal(state, team);
      return;
    }
    // post ping
    if (Math.abs(ball.x - gx) < 10 && Math.abs(Math.abs(ball.y - MID_Y) - GOAL.mouth / 2) < 9 && ball.z < 96) {
      ball.vx = -ball.vx * 0.55; ball.vy += (ball.y < MID_Y ? -90 : 90);
      playPostPing(); state.excitement = Math.min(1, state.excitement + 0.3);
    }
  }
  // touchlines: throw-in to the other team, goal-kick / corner simplified to keeper ball
  if (ball.y < PITCH.y - 6 || ball.y > PITCH.y + PITCH.h + 6) {
    ball.y = clamp(ball.y, PITCH.y + 14, PITCH.y + PITCH.h - 14);
    giveBallToNearest(state, 1 - ball.lastTouch);
    state.message = "THROW-IN";
  }
  if (ball.x < PITCH.x - 46 || ball.x > PITCH.x + PITCH.w + 46) {
    const defending = ball.x < 640 ? 0 : 1;
    const keeper = state.players.find((p) => p.team === defending && p.keeper);
    ball.owner = keeper; ball.vx = ball.vy = ball.vz = 0; ball.z = 0;
    state.message = "GOAL KICK";
  }
}

function giveBallToNearest(state, team) {
  const candidates = state.players.filter((p) => p.team === team && !p.keeper);
  const nearest = candidates.reduce((a, b) => (distance(a, state.ball) < distance(b, state.ball) ? a : b));
  state.ball.owner = nearest; state.ball.vx = state.ball.vy = state.ball.vz = 0; state.ball.z = 0;
  state.passTarget = null;
  pickControlled(state);
}

function checkInterceptions(state) {
  const ball = state.ball;
  if (ball.owner || state.phase !== "play") return;
  const speed = Math.hypot(ball.vx, ball.vy);
  for (const player of state.players) {
    const reach = player.keeper ? 34 : TUNING.controlRange;
    if (distance(player, ball) > reach) continue;
    if (ball.z > 74 && !player.keeper) continue;
    if (player.keeper && player.team !== ball.lastTouch && speed > 330) {
      // diving save: parry wide
      state.stats.saves[player.team]++;
      ball.vx = -ball.vx * 0.34;
      ball.vy = (ball.y < MID_Y ? -1 : 1) * (260 + Math.random() * 120);
      ball.vz = 190; ball.lastTouch = player.team;
      playSave(); state.excitement = Math.min(1, state.excitement + 0.4);
      state.message = "SAVED!";
      return;
    }
    if (state.offsideArmed === player) {
      state.message = "OFFSIDE!";
      playWhistle(1);
      giveBallToNearest(state, 1 - player.team);
      state.offsideArmed = null;
      return;
    }
    if (speed > 640 && player.team !== ball.lastTouch && Math.random() < 0.55) continue; // beaten by pace
    ball.owner = player; ball.vx = ball.vy = ball.vz = 0; ball.z = Math.min(ball.z, 8);
    state.passTarget = null; state.offsideArmed = null;
    pickControlled(state);
    return;
  }
}

function onGoal(state, team) {
  if (state.phase === "shootout") { recordShootoutKick(state, "goal"); return; }
  state.score[team]++;
  state.phase = "goal"; state.phaseTimer = 2.6;
  state.banner = { title: "GOAL!", subtitle: (team === 0 ? "SHOREBREAK" : "CORAL COVE") + " score at golden hour", color: team === 0 ? "#7bf1d3" : "#ff8fa3" };
  state.excitement = 1;
  spawnConfetti(state);
  playCrowdGoal(); playWhistle(1);
}

export function spawnConfetti(state) {
  const colors = ["#ffd23f", "#7bf1d3", "#ff8fa3", "#ffffff", "#f4845f"];
  state.confetti = [];
  for (let i = 0; i < 150; i++) {
    state.confetti.push({
      x: 140 + Math.random() * 1000, y: 120 + Math.random() * 260,
      vx: (Math.random() - 0.5) * 90, vy: 60 + Math.random() * 150,
      rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 9,
      size: 7 + Math.random() * 8, color: colors[i % colors.length],
    });
  }
}

function updateConfetti(state, dt) {
  for (const p of state.confetti) {
    p.x += p.vx * dt + Math.sin(state.time * 3 + p.rot) * 22 * dt;
    p.y += p.vy * dt; p.rot += p.vr * dt;
    if (p.y > 650) { p.y = 110; }
  }
}

function recordShootoutKick(state, result) {
  state.shootout[state.shootoutTurn].push(result);
  state.shootoutTurn = 1 - state.shootoutTurn;
  state.phase = "shootoutWait"; state.phaseTimer = 1.5;
  state.banner = result === "goal"
    ? { title: "SCORED!", subtitle: "Shootout pressure rises", color: "#2ee66b" }
    : { title: "MISSED!", subtitle: "The keeper reads it", color: "#e63946" };
  const goals = state.shootout.map((kicks) => kicks.filter((k) => k === "goal").length);
  const taken = state.shootout.map((kicks) => kicks.length);
  if ((taken[0] >= 5 && taken[1] >= 5 && goals[0] !== goals[1]) || Math.abs(goals[0] - goals[1]) > 5 - Math.min(taken[0], taken[1])) {
    state.phase = "fulltime";
    state.banner = { title: "FULL TIME", subtitle: (goals[0] > goals[1] ? "SHOREBREAK" : "CORAL COVE") + " win the shootout " + goals[0] + "–" + goals[1], color: "#ffd23f" };
    playWhistle(3);
  }
}

export function startShootoutKick(state) {
  const team = state.shootoutTurn;
  const taker = state.players.find((p) => p.team === team && p.number === 9);
  const keeper = state.players.find((p) => p.team !== team && p.keeper);
  const gx = attackGoalX(team);
  taker.x = gx - (team === 0 ? 104 : -104); taker.y = MID_Y + 16; taker.facing = team === 0 ? 1 : -1;
  keeper.x = gx + (team === 0 ? -14 : 14); keeper.y = MID_Y; keeper.pose = "run";
  state.ball = { x: taker.x + taker.facing * 22, y: MID_Y, vx: 0, vy: 0, z: 0, vz: 0, spin: 0, trail: [], owner: taker, lastTouch: team };
  state.phase = "shootout";
  state.banner = null;
  if (team === 1) {
    setTimeout(() => {
      if (state.phase === "shootout" && state.shootoutTurn === 1) {
        shootBall(state, taker, 0.72, MID_Y + (Math.random() < 0.5 ? -42 : 42));
      }
    }, 900);
  }
}

export function updateMatch(state, dt, input) {
  state.time += dt;
  state.excitement = clamp(state.excitement - dt * 0.16, 0.22, 1);
  updateConfetti(state, dt);
  if (state.paused) return;
  // sea gust drifts and occasionally freshens
  state.gustTimer -= dt;
  if (state.gustTimer <= 0) {
    state.gustTimer = 6 + Math.random() * 7;
    state.gust = Math.round((Math.random() * 2 - 0.72) * 24);
  }
  if (state.phase === "goal") {
    state.phaseTimer -= dt;
    updateBall(state, dt);
    if (state.phaseTimer <= 0) {
      state.banner = null; state.phase = "play";
      resetPositions(state, state.score[0] > state.score[1] ? 1 : 0);
    }
    return;
  }
  if (state.phase === "shootoutWait") {
    state.phaseTimer -= dt;
    if (state.phaseTimer <= 0 && state.phase !== "fulltime") startShootoutKick(state);
    return;
  }
  if (state.phase === "fulltime") return;
  if (state.phase === "play") {
    state.clock += dt * (90 / TUNING.matchSeconds);
    state.phaseLabel = state.clock < 45 ? "1ST HALF · GOLDEN HOUR" : "2ND HALF · LANTERNS LIT";
    if (state.clock >= 90) {
      state.clock = 90;
      playWhistle(3);
      if (state.score[0] === state.score[1]) {
        state.phase = "shootoutWait"; state.phaseTimer = 2.2;
        state.banner = { title: "FULL TIME", subtitle: "Level at sunset — penalty shootout decides it", color: "#ffd23f" };
        state.phaseLabel = "PENALTY SHOOTOUT";
      } else {
        state.phase = "fulltime";
        state.banner = { title: "FULL TIME", subtitle: (state.score[0] > state.score[1] ? "SHOREBREAK" : "CORAL COVE") + " take the Sunset Shores cup", color: "#ffd23f" };
        spawnConfetti(state);
      }
      return;
    }
  }
  handlePlayerInput(state, dt, input);
  updateAI(state, dt);
  updateBall(state, dt);
  if (state.phase === "shootout" && !state.ball.owner && Math.hypot(state.ball.vx, state.ball.vy) < 60 && state.ball.z === 0) {
    recordShootoutKick(state, "miss");
  }
  const total = state.possessionTicks[0] + state.possessionTicks[1];
  state.stats.possession = [Math.round((state.possessionTicks[0] / total) * 100), 0];
  state.stats.possession[1] = 100 - state.stats.possession[0];
}

function handlePlayerInput(state, dt, input) {
  const player = state.controlledPlayer;
  if (!player) return;
  const hasBall = state.ball.owner === player;
  const sprinting = input.sprint && player.stamina > 0.05;
  const speed = (sprinting ? TUNING.sprintSpeed : TUNING.playerSpeed) * (0.8 + player.stamina * 0.3);
  if (input.move.active) {
    player.x = clamp(player.x + input.move.x * speed * dt, PITCH.x + 8, PITCH.x + PITCH.w - 8);
    player.y = clamp(player.y + input.move.y * speed * dt, PITCH.y + 10, PITCH.y + PITCH.h - 10);
    player.speedNow = speed;
    if (Math.abs(input.move.x) > 0.2) player.facing = input.move.x > 0 ? 1 : -1;
    player.stamina = clamp(player.stamina + (sprinting ? -dt * 0.11 : dt * 0.02), 0, 1);
  } else {
    player.speedNow = 0;
    player.stamina = clamp(player.stamina + dt * 0.045, 0, 1);
  }
  if (input.switchPlayer && !hasBall) {
    const mates = state.players.filter((p) => p.team === 0 && !p.keeper && p !== player)
      .sort((a, b) => distance(a, state.ball) - distance(b, state.ball));
    state.players.forEach((p) => { p.controlled = p === mates[0]; });
    state.controlledPlayer = mates[0];
  }
  if (!hasBall) { state.charge = 0; return; }
  if (input.pass) passBall(state, player, false);
  else if (input.through) passBall(state, player, true);
  else if (input.shootHeld) state.charge = clamp(state.charge + dt * 1.5, 0, 1);
  else if (state.charge > 0.04) {
    const aimY = clamp(input.mouse.y, MID_Y - 70, MID_Y + 70);
    shootBall(state, player, state.charge, state.phase === "shootout" ? aimY : undefined);
    state.charge = 0;
  }
  if (input.mouseClicked && state.phase === "play") {
    kickBall(state, player, input.mouse.x, input.mouse.y, TUNING.passSpeed, 40);
    state.stats.passes[0]++;
  }
}
