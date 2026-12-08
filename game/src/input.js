// Keyboard + mouse input: WASD/arrows move, J pass, K through, Space/L shoot, Shift sprint.
export const keys = new Set();
export const mouse = { x: 640, y: 360, down: false, clicked: false };
const pressedOnce = new Set();
export function installInput(canvas) {
  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) event.preventDefault();
    if (!keys.has(key)) pressedOnce.add(key);
    keys.add(key);
  });
  window.addEventListener("keyup", (event) => keys.delete(event.key.toLowerCase()));
  canvas.addEventListener("mousemove", (event) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = (event.clientX - rect.left) * (canvas.width / rect.width);
    mouse.y = (event.clientY - rect.top) * (canvas.height / rect.height);
  });
  canvas.addEventListener("mousedown", () => { mouse.down = true; mouse.clicked = true; });
  window.addEventListener("mouseup", () => { mouse.down = false; });
}
export function moveVector() {
  let x = 0, y = 0;
  if (keys.has("a") || keys.has("arrowleft")) x -= 1;
  if (keys.has("d") || keys.has("arrowright")) x += 1;
  if (keys.has("w") || keys.has("arrowup")) y -= 1;
  if (keys.has("s") || keys.has("arrowdown")) y += 1;
  const len = Math.hypot(x, y) || 1;
  return { x: x / len, y: y / len, active: x !== 0 || y !== 0 };
}
export function sprintHeld() { return keys.has("shift"); }
export function shootHeld() { return keys.has(" ") || keys.has("l") || keys.has("c"); }
export function consumePress(key) {
  if (pressedOnce.has(key)) { pressedOnce.delete(key); return true; }
  return false;
}
export function endFrameInput() { pressedOnce.clear(); mouse.clicked = false; }
