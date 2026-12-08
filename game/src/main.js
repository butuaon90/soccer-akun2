// Sunset Shores 9v9 bootstrap: canvas loop, scene composition, pause/restart,
// staged screenshot mode, and the render order (sea, sand pitch, players, HUD).
import { createMatch, updateMatch, offsideLineX } from "./engine.js";
import { drawSunsetSea, drawSandPitch, drawOffsideLine, drawCrowdTerrace, drawDugouts } from "./pitch.js";
import { drawPlayer, drawBall } from "./players.js";
import { drawScoreboard, drawMeters, drawBanner, drawControlsHint, drawConfetti, drawShootoutPanel } from "./hud.js";
import { installInput, moveVector, sprintHeld, shootHeld, consumePress, endFrameInput, mouse } from "./input.js";
import { unlockAudio, playClick, playWhistle } from "./audio.js";
import { stageShot, isStagedShot } from "./staging.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
installInput(canvas);
canvas.addEventListener("mousedown", unlockAudio);
window.addEventListener("keydown", unlockAudio);

let state = createMatch();
const staged = isStagedShot();
if (staged) stageShot(state, staged);
let lastTimestamp = performance.now();
let frozenTime = 12.4;

function readInput() {
  return {
    move: moveVector(),
    sprint: sprintHeld(),
    shootHeld: shootHeld(),
    pass: consumePress("j") || consumePress("z"),
    through: consumePress("k") || consumePress("x"),
    switchPlayer: consumePress("q") || consumePress("tab"),
    mouse, mouseClicked: mouse.clicked,
  };
}

function handleMetaKeys() {
  if (consumePress("p") || consumePress("escape")) {
    state.paused = !state.paused;
    playClick();
  }
  if (consumePress("r")) {
    state = createMatch();
    playWhistle(1);
  }
  if (consumePress("m")) unlockAudio();
}

function drawThroughBallLane() {
  if (!state.ball.owner && state.ball.lastTouch === 0 && state.ball.z < 22 &&
      Math.hypot(state.ball.vx, state.ball.vy) > 260 && state.ball.x < 1020) {
    ctx.save();
    ctx.strokeStyle = "rgba(123,241,211,0.85)";
    ctx.lineWidth = 4; ctx.setLineDash([16, 12]); ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(state.ball.x, state.ball.y);
    ctx.lineTo(state.ball.x + state.ball.vx * 0.42, state.ball.y + state.ball.vy * 0.42);
    ctx.stroke();
    ctx.restore();
  }
}

function render(time) {
  drawSunsetSea(ctx, time);
  drawSandPitch(ctx);
  const attacking = state.ball.owner ? state.ball.owner.team : state.ball.lastTouch;
  drawOffsideLine(ctx, offsideLineX(state, attacking),
    attacking === 0 ? "OFFSIDE LINE · SHOREBREAK ATTACK" : "OFFSIDE LINE · CORAL COVE ATTACK");
  drawThroughBallLane();
  const sorted = [...state.players].sort((a, b) => a.y - b.y);
  for (const player of sorted) {
    if (player.y <= state.ball.y) drawPlayer(ctx, player, time);
  }
  drawBall(ctx, state.ball, time);
  for (const player of sorted) {
    if (player.y > state.ball.y) drawPlayer(ctx, player, time);
  }
  drawCrowdTerrace(ctx, time, state.excitement);
  drawDugouts(ctx, time);
  drawConfetti(ctx, state.confetti);
  drawScoreboard(ctx, state);
  if (state.controlledPlayer && state.controlledPlayer.controlled) drawMeters(ctx, state);
  drawControlsHint(ctx, "WASD move · J pass · K through · SPACE shoot · SHIFT sprint");
  if (state.message) {
    ctx.fillStyle = "rgba(24,16,48,0.88)";
    ctx.beginPath(); ctx.roundRect(830, 626, 300, 30, 10); ctx.fill();
    ctx.fillStyle = "#ffd23f";
    ctx.font = "900 15px Trebuchet MS, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(state.message, 980, 642);
  }
  if (state.phase === "shootout" || state.phase === "shootoutWait" ||
      (staged === "end")) {
    drawShootoutPanel(ctx, state);
  }
  if (state.banner) drawBanner(ctx, state.banner.title, state.banner.subtitle, state.banner.color);
  if (state.paused) drawBanner(ctx, "PAUSED", "Press P to resume the golden-hour final", "#ffffff");
}

function frame(timestamp) {
  const dt = Math.min(0.033, (timestamp - lastTimestamp) / 1000);
  lastTimestamp = timestamp;
  if (staged) {
    render(frozenTime);
    endFrameInput();
    requestAnimationFrame(frame);
    return;
  }
  handleMetaKeys();
  updateMatch(state, dt, readInput());
  render(state.time);
  endFrameInput();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
