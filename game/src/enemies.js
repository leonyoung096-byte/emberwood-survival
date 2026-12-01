// Emberwood: wolves. They prowl at night, chase the forager, and bite.
// A lit campfire keeps them at bay: inside its glow they burn and back off.
import { WORLD_W, WORLD_H, FIRE_RADIUS, WOLF_BITE, clamp, dist } from './config.js';

export function createWolf(x, y) {
  return { x, y, hp: 50, bite: 0, flash: 0 };
}

export function spawnNightWolves(wolves, player, count, rand) {
  for (let i = 0; i < count; i++) {
    const a = rand() * Math.PI * 2;
    wolves.push(createWolf(
      clamp(player.x + Math.cos(a) * 600, 40, WORLD_W - 40),
      clamp(player.y + Math.sin(a) * 600, 40, WORLD_H - 40),
    ));
  }
}

export function updateWolves(wolves, player, campfires, walls, dt, isNight, onBite) {
  for (const w of wolves) {
    w.bite = Math.max(0, w.bite - dt);
    w.flash = Math.max(0, w.flash - dt);
    // Firelight burns wolves that push into it.
    let nearFire = false;
    for (const f of campfires) {
      if (dist(w.x, w.y, f.x, f.y) < FIRE_RADIUS) { nearFire = true; break; }
    }
    if (nearFire) {
      w.hp -= dt * 14;
      const d = dist(w.x, w.y, player.x, player.y) || 1;
      w.x += ((w.x - player.x) / d) * 150 * dt;
      w.y += ((w.y - player.y) / d) * 150 * dt;
      continue;
    }
    if (!isNight) {
      // By day wolves keep their distance and circle.
      const d = dist(w.x, w.y, player.x, player.y) || 1;
      if (d < 260) {
        w.x += ((w.x - player.x) / d) * 60 * dt;
        w.y += ((w.y - player.y) / d) * 60 * dt;
      }
      continue;
    }
    const d = dist(w.x, w.y, player.x, player.y) || 1;
    const speed = 165;
    w.x += ((player.x - w.x) / d) * speed * dt;
    w.y += ((player.y - w.y) / d) * speed * dt;
    // Wooden walls block them: push out of a wall's circle.
    for (const wall of walls) {
      const wd = dist(w.x, w.y, wall.x, wall.y);
      if (wd < 46) {
        w.x += ((w.x - wall.x) / (wd || 1)) * (46 - wd);
        w.y += ((w.y - wall.y) / (wd || 1)) * (46 - wd);
      }
    }
    if (d < 44 && w.bite <= 0) {
      w.bite = 1.1;
      player.hp = Math.max(0, player.hp - WOLF_BITE);
      w.flash = 0.15;
      onBite();
    }
  }
  for (let i = wolves.length - 1; i >= 0; i--) {
    if (wolves[i].hp <= 0) wolves.splice(i, 1);
  }
}
