// input.js — keyboard and mouse: move, pass, through ball, charged rising shot.
const keys = { left: false, right: false, up: false, down: false, sprint: false,
               switchPressed: false };
let shotCharge = 0, chargingShot = false, passCharge = 0, chargingPass = false;
const mouse = { x: 640, y: 360, down: false };

function bindInput(canvas) {
  const keyMap = {
    KeyA: "left", ArrowLeft: "left", KeyD: "right", ArrowRight: "right",
    KeyW: "up", ArrowUp: "up", KeyS: "down", ArrowDown: "down",
    ShiftLeft: "sprint", ShiftRight: "sprint"
  };
  window.addEventListener("keydown", e => {
    unlockAudio();
    if (keyMap[e.code]) { keys[keyMap[e.code]] = true; e.preventDefault(); }
    if (e.repeat) return;
    if (e.code === "KeyQ") keys.switchPressed = true;
    if (e.code === "KeyJ") { chargingPass = true; passCharge = 0; }
    if (e.code === "KeyU") humanPass(true);                 // through ball
    if (e.code === "KeyK") { chargingShot = true; shotCharge = 0; }
    if (e.code === "Space") { humanPress(); e.preventDefault(); }
    if (e.code === "KeyR" && S.phase === "fulltime") newMatch();
    if (e.code === "Enter" && S.phase === "fulltime") newMatch();
  });
  window.addEventListener("keyup", e => {
    if (keyMap[e.code]) keys[keyMap[e.code]] = false;
    if (e.code === "KeyJ" && chargingPass) { chargingPass = false; humanPass(passCharge > 0.55); }
    if (e.code === "KeyK" && chargingShot) { chargingShot = false; humanShoot(shotCharge); }
  });
  canvas.addEventListener("mousemove", e => {
    const r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) / r.width * VIEW_W;
    mouse.y = (e.clientY - r.top) / r.height * VIEW_H;
  });
  canvas.addEventListener("mousedown", e => {
    unlockAudio();
    mouse.down = true;
    if (S.phase === "fulltime") { newMatch(); return; }
    if (e.button === 0) humanPassToPoint(mouse.x, mouse.y);  // click: pass to the sand there
    if (e.button === 2) { chargingShot = true; shotCharge = 0; }
  });
  canvas.addEventListener("mouseup", e => {
    mouse.down = false;
    if (e.button === 2 && chargingShot) { chargingShot = false; humanShoot(shotCharge); }
  });
  canvas.addEventListener("contextmenu", e => e.preventDefault());
}

function updateCharges(dt) {
  if (chargingShot) shotCharge = Math.min(1, shotCharge + dt * 1.5);
  if (chargingPass) passCharge = Math.min(1, passCharge + dt * 1.8);
  keys.switchPressed = false;
}
