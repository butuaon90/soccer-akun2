// Keyboard and mouse input: WASD or arrows to move, Shift to sprint,
// hold J to charge a pass, hold K to charge a rising shot, Space to press,
// Q to switch player, and mouse clicks to pass to a chosen patch of sand.

export function createInputState() {
  return {
    keys: new Set(),
    pressed: new Set(),
    released: new Set(),
    mouseX: 640,
    mouseY: 360,
    clicked: null,
    rightClicked: null,
    anyGesture: false,
  };
}

export function attachInput(input, canvas, onGesture) {
  const keyMap = new Map([
    ['KeyW', 'up'], ['ArrowUp', 'up'],
    ['KeyS', 'down'], ['ArrowDown', 'down'],
    ['KeyA', 'left'], ['ArrowLeft', 'left'],
    ['KeyD', 'right'], ['ArrowRight', 'right'],
    ['ShiftLeft', 'sprint'], ['ShiftRight', 'sprint'],
    ['KeyJ', 'pass'], ['KeyK', 'shoot'], ['Space', 'tackle'], ['KeyL', 'tackle'],
    ['KeyQ', 'switch'], ['Enter', 'confirm'], ['KeyP', 'pause'], ['KeyR', 'restart'],
  ]);
  window.addEventListener('keydown', (event) => {
    const action = keyMap.get(event.code);
    if (!action) return;
    event.preventDefault();
    input.anyGesture = true;
    onGesture();
    if (!event.repeat) input.pressed.add(action);
    input.keys.add(action);
  });
  window.addEventListener('keyup', (event) => {
    const action = keyMap.get(event.code);
    if (!action) return;
    event.preventDefault();
    input.keys.delete(action);
    input.released.add(action);
  });
  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = ((event.clientX - rect.left) / rect.width) * 1280;
    input.mouseY = ((event.clientY - rect.top) / rect.height) * 720;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 1280;
    const y = ((event.clientY - rect.top) / rect.height) * 720;
    input.anyGesture = true;
    onGesture();
    if (event.button === 2) input.rightClicked = { x, y };
    else input.clicked = { x, y };
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
}

export function clearFrameInput(input) {
  input.pressed.clear();
  input.released.clear();
  input.clicked = null;
  input.rightClicked = null;
}
