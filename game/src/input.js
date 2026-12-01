// Emberwood: keyboard + mouse input, in canvas pixels.
export function createInput(canvas) {
  const input = {
    keys: new Set(),
    pressed: [], // one-shot key taps, consumed by the game (a quick tap must not fall between frames)
    mouse: { x: 0, y: 0, clicked: false, clickX: 0, clickY: 0 },
  };
  window.addEventListener('keydown', (e) => {
    input.keys.add(e.key.toLowerCase());
    if (!e.repeat) input.pressed.push(e.key.toLowerCase());
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(e.key.toLowerCase())) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => input.keys.delete(e.key.toLowerCase()));
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
    input.mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
  });
  canvas.addEventListener('mousedown', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouse.clickX = (e.clientX - r.left) * (canvas.width / r.width);
    input.mouse.clickY = (e.clientY - r.top) * (canvas.height / r.height);
    input.mouse.clicked = true;
  });
  return input;
}
