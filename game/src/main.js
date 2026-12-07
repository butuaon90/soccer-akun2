// main.js — boot, fixed-step-ish loop, wiring every system together.
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
buildCrowd();
newMatch();
bindInput(canvas);

const shotParam = new URLSearchParams(location.search).get("shot");
if (shotParam) stageShot(shotParam);

let lastTs = performance.now();
function frame(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  if (!S.shotMode) {
    S.time += dt;
    updateCharges(dt);
    updateHuman(dt);
    updateAI(dt);
    updateBall(dt);
    updateRules(dt);
    updatePlayerTimers(dt);
    updateParticles(dt);
    updateCrowd(dt);
    // Auto-switch keeps the nearest outfield teammate under your fingers.
    if (S.owner && S.owner.team === 1) switchActive();
  }
  drawScene(ctx);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
