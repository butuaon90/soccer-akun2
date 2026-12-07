// Sunset Shores entry point: wires input, AI, ball physics, rules, crowd,
// procedural audio and rendering into a fixed-step match loop that runs
// entirely offline from static files.

import { TEAMS, VIEW, clamp, unprojectScreenPoint } from './config.js';
import { updateTeamAi, choosePassReceiver } from './ai.js';
import { createBeachAudio } from './audio.js';
import { passBallTo, shootAtGoal, updateBallPhysics } from './ball.js';
import { createBeachCrowd } from './crowd.js';
import { attachInput, clearFrameInput, createInputState } from './input.js';
import { controlActivePlayer, cycleActivePlayer, integratePlayers, refreshActivePlayer } from './players.js';
import { renderBeachMatch } from './render.js';
import { applyMatchRules, attemptTackle } from './rules.js';
import { stageScreenshotScene } from './shots.js';
import { createMatchWorld, resetKickoff } from './world.js';

export function startSunsetShoresGame() {
  const canvas = document.getElementById('game');
  const status = document.getElementById('status');
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(window.location.search);
  const seed = Number(params.get('seed')) || 20261207;
  const world = createMatchWorld(seed);
  const crowd = createBeachCrowd();
  const input = createInputState();
  const audio = createBeachAudio();
  const staged = stageScreenshotScene(world, params.get('shot') || '');

  function resize() {
    const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
    canvas.width = VIEW.width;
    canvas.height = VIEW.height;
    canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
    canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
  }
  window.addEventListener('resize', resize);
  resize();
  attachInput(input, canvas, () => audio.unlock());

  function startMatch() {
    world.score = [0, 0];
    world.timeLeft = 120;
    world.phase = 'play';
    world.bannerTimer = 0;
    world.crowdExcitement = 0.3;
    resetKickoff(world, 0);
    world.events.push('whistle');
    status.textContent = 'Kick off. Sunset against Coral on the beach.';
  }

  function handleActions(dt) {
    if (input.pressed.has('pause') && (world.phase === 'play' || world.paused)) {
      world.paused = !world.paused;
    }
    if (world.phase === 'menu' || world.phase === 'fulltime') {
      if (input.pressed.has('confirm') || input.pressed.has('restart') || input.clicked) startMatch();
      return;
    }
    if (world.phase !== 'play' || world.paused) return;
    if (input.pressed.has('switch')) cycleActivePlayer(world);

    const active = world.players[world.activeIndex];
    const ownsBall = world.ball.ownerIndex === active.index;
    if (input.pressed.has('tackle') && !ownsBall) attemptTackle(world, active);

    if (ownsBall) {
      if (input.pressed.has('pass')) world.charge = { kind: 'pass', amount: 0 };
      if (input.pressed.has('shoot')) world.charge = { kind: 'shoot', amount: 0 };
      if (world.charge.kind && input.keys.has(world.charge.kind)) {
        world.charge.amount = clamp(world.charge.amount + dt * 1.15, 0, 1);
      }
      if (input.released.has('pass') && world.charge.kind === 'pass') {
        const receiver = choosePassReceiver(world, active, active.facingX, active.facingY);
        if (receiver) {
          passBallTo(world, active,
            receiver.x + receiver.vx * 0.32, receiver.y + receiver.vy * 0.32,
            world.charge.amount, receiver.index);
        }
        world.charge = { kind: '', amount: 0 };
      }
      if (input.released.has('shoot') && world.charge.kind === 'shoot') {
        const aim = clamp((30 - active.y) * 0.22, -5.6, 5.6) +
          (input.keys.has('up') ? -2.4 : input.keys.has('down') ? 2.4 : 0);
        shootAtGoal(world, active, Math.max(0.22, world.charge.amount), aim);
        world.charge = { kind: '', amount: 0 };
      }
      if (input.clicked) {
        const target = unprojectScreenPoint(input.clicked.x, input.clicked.y);
        const receiver = nearestTeammateTo(world, active, target.x, target.y);
        passBallTo(world, active, target.x, target.y, 0.4,
          receiver ? receiver.index : -1);
      }
      if (input.rightClicked) {
        const target = unprojectScreenPoint(input.rightClicked.x, input.rightClicked.y);
        shootAtGoal(world, active, 0.62, clamp(target.y - 30, -6, 6));
      }
    } else {
      world.charge = { kind: '', amount: 0 };
      if (input.clicked && world.ball.ownerIndex >= 0 &&
          world.players[world.ball.ownerIndex].team !== 0) {
        attemptTackle(world, active);
      }
    }
    void TEAMS;
  }

  function step(dt) {
    world.elapsed += dt;
    handleActions(dt);
    if (!world.paused && world.phase !== 'menu') {
      if (world.phase === 'play') {
        refreshActivePlayer(world);
        controlActivePlayer(world, input, dt);
        updateTeamAi(world, dt);
      }
      integratePlayers(world, dt);
      updateBallPhysics(world, dt);
      applyMatchRules(world, dt);
    }
    for (const eventName of world.events.splice(0)) {
      if (!staged) audio.play(eventName);
      if (eventName === 'goal') status.textContent = `Goal. Sunset ${world.score[0]}, Coral ${world.score[1]}.`;
      if (eventName === 'fulltimeWhistle') {
        status.textContent = `Full time. Sunset ${world.score[0]}, Coral ${world.score[1]}.`;
      }
    }
    clearFrameInput(input);
  }

  let lastTimestamp = performance.now();
  let accumulator = 0;
  const fixedStep = 1 / 60;
  function frame(timestamp) {
    const frameSeconds = Math.min(0.1, (timestamp - lastTimestamp) / 1000);
    lastTimestamp = timestamp;
    if (staged) {
      // A staged screenshot moment stays frozen and reproducible.
      renderBeachMatch(ctx, world, crowd, 12.5);
    } else {
      accumulator += frameSeconds;
      while (accumulator >= fixedStep) {
        step(fixedStep);
        accumulator -= fixedStep;
      }
      renderBeachMatch(ctx, world, crowd, timestamp / 1000);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  // A tiny handle for local play-testing in the console; not used by the game.
  window.sunsetShores = { world, startMatch };
}

function nearestTeammateTo(world, player, x, y) {
  let best = null;
  let bestDistance = 9;
  for (const mate of world.players) {
    if (mate.team !== player.team || mate.index === player.index) continue;
    const distance = Math.hypot(mate.x - x, mate.y - y);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = mate;
    }
  }
  return best;
}

startSunsetShoresGame();
