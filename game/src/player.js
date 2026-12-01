// Emberwood: the forager. Moves with WASD/arrows, gathers and fights with a
// mouse click, eats berries with E. Hunger drains; at zero hunger, health drains.
import { WORLD_W, WORLD_H, PLAYER_SPEED, GATHER_RANGE, ATTACK_RANGE, clamp } from './config.js';
import { nearestNode, hitNode } from './world.js';

export function createPlayer(x, y) {
  return {
    x, y, hp: 100, hunger: 100,
    wood: 0, stone: 0, berries: 0,
    swing: 0, // attack/gather cooldown
    face: 1, // 1 right, -1 left
    gathered: 0, built: 0,
  };
}

export function updatePlayer(p, input, world, wolves, dt, isNight, onToast) {
  let mx = 0, my = 0;
  if (input.keys.has('a') || input.keys.has('arrowleft')) mx -= 1;
  if (input.keys.has('d') || input.keys.has('arrowright')) mx += 1;
  if (input.keys.has('w') || input.keys.has('arrowup')) my -= 1;
  if (input.keys.has('s') || input.keys.has('arrowdown')) my += 1;
  if (mx || my) {
    const len = Math.hypot(mx, my);
    p.x = clamp(p.x + (mx / len) * PLAYER_SPEED * dt, 24, WORLD_W - 24);
    p.y = clamp(p.y + (my / len) * PLAYER_SPEED * dt, 24, WORLD_H - 24);
    p.face = mx !== 0 ? Math.sign(mx) : p.face;
  }
  p.swing = Math.max(0, p.swing - dt);
  // Hunger drains faster at night; starving drains health.
  p.hunger = Math.max(0, p.hunger - dt * (isNight ? 0.55 : 0.3));
  if (p.hunger <= 0) p.hp = Math.max(0, p.hp - dt * 2);
  const ei = input.pressed.indexOf('e');
  if (ei !== -1) {
    input.pressed.splice(ei, 1);
    if (p.berries > 0 && p.hunger < 100) {
      p.berries -= 1;
      p.hunger = Math.min(100, p.hunger + 30);
      p.hp = Math.min(100, p.hp + 5);
      onToast('Ate berries  +30 hunger');
    }
  }
  if (input.mouse.clicked) {
    input.mouse.clicked = false;
    // clickX/clickY are already world coordinates (main.js converts them).
    const wx = input.mouse.clickX, wy = input.mouse.clickY;
    if (p.swing <= 0) {
      p.swing = 0.25;
      // Wolf in reach takes the swing first; otherwise gather the nearest node.
      let target = null, bestD = ATTACK_RANGE;
      for (const w of wolves) {
        const d = Math.hypot(w.x - wx, w.y - wy);
        if (d < bestD) { target = w; bestD = d; }
      }
      if (target) {
        target.hp -= 25;
        onToast('Hit the wolf!');
      } else {
        const node = nearestNode(world, wx, wy, GATHER_RANGE);
        if (node) {
          const got = hitNode(node);
          if (got) {
            p[got] += 1;
            p.gathered += 1;
            onToast(`Gathered ${got}  (${node.kind} ${node.hits}/3 left)`);
          }
        }
      }
    }
  }
}
