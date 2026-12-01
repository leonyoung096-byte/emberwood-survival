// Emberwood: game loop, day/night cycle, wolf nights, and screenshot staging.
// Play: WASD/arrows move, click gathers or fights, E eats berries,
// 1+B builds a campfire, 2+B builds a spike wall, R restarts after death.
// Screenshots: ?shot=day|night|build&seed=7 freezes a staged scene.
import { VIEW_W, VIEW_H, WORLD_W, WORLD_H, DAY_LENGTH, DAY_FRACTION, clamp, mulberry32 } from './config.js';
import { generateWorld } from './world.js';
import { createInput } from './input.js';
import { createPlayer, updatePlayer } from './player.js';
import { spawnNightWolves, updateWolves } from './enemies.js';
import { updateBuild } from './craft.js';
import { drawWorld, drawHUD } from './render.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const shot = params.get('shot');
const rand = mulberry32(seed);

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
input.buildKind = 'campfire';

const world = generateWorld(seed);
const player = createPlayer(WORLD_W / 2, WORLD_H / 2);
const wolves = [];
const state = {
  world, player, wolves,
  cam: { x: 0, y: 0 },
  day: 1, timeOfDay: 0.12, isNight: false,
  toast: '', toastT: 0, flicker: 0.5, swingT: 0,
  over: false, wasNight: false,
};
let elapsed = 0;

function toast(msg) { state.toast = msg; state.toastT = 3; }

// Staged scenes for the three screenshots: every shot shows the character,
// the HUD, the inventory, something gathered, something built, and a threat.
function stageShot(kind) {
  state.timeOfDay = kind === 'day' ? 0.3 : kind === 'night' ? 0.85 : 0.62;
  state.isNight = kind === 'night';
  state.day = kind === 'day' ? 1 : 2;
  player.x = WORLD_W / 2; player.y = WORLD_H / 2;
  player.wood = kind === 'day' ? 6 : kind === 'night' ? 4 : 9;
  player.stone = kind === 'day' ? 4 : kind === 'night' ? 2 : 6;
  player.berries = kind === 'day' ? 3 : kind === 'night' ? 2 : 5;
  player.gathered = 9;
  if (kind === 'day') {
    player.hp = 100; player.hunger = 86;
    wolves.push({ x: player.x + 320, y: player.y - 180, hp: 50, bite: 0, flash: 0 });
    toast('Day 1 — gather wood, stone and berries before dark');
  } else if (kind === 'night') {
    player.hp = 78; player.hunger = 64;
    world.campfires.push({ x: player.x + 120, y: player.y + 40 });
    world.walls.push({ x: player.x - 140, y: player.y - 60 });
    wolves.push({ x: player.x + 300, y: player.y - 120, hp: 50, bite: 0, flash: 0 });
    wolves.push({ x: player.x - 320, y: player.y + 140, hp: 35, bite: 0, flash: 0 });
    toast('Night — the wolves hunt. Stay by the fire!');
  } else {
    player.hp = 92; player.hunger = 74;
    world.campfires.push({ x: player.x + 110, y: player.y + 30 });
    world.walls.push({ x: player.x - 130, y: player.y - 50 });
    world.walls.push({ x: player.x - 130, y: player.y + 90 });
    wolves.push({ x: player.x + 330, y: player.y + 60, hp: 50, bite: 0, flash: 0 });
    toast('Built: Campfire — wolves fear the light');
  }
  state.flicker = 0.5;
}

if (shot) stageShot(shot);
window.__emberwood = state; // self-test hook: lets a test drive time, input, wolves
window.__emberwoodInput = input;

function update(dt) {
  if (state.over) {
    if (input.pressed.includes('r')) location.reload();
    return;
  }
  // Clicks arrive in canvas pixels; turn them into world coordinates.
  if (input.mouse.clicked) {
    input.mouse.clickX += state.cam.x;
    input.mouse.clickY += state.cam.y;
  }
  state.timeOfDay += dt / DAY_LENGTH;
  if (state.timeOfDay >= 1) {
    state.timeOfDay -= 1;
    state.day += 1;
  }
  state.isNight = state.timeOfDay > DAY_FRACTION;
  if (state.isNight && !state.wasNight) {
    spawnNightWolves(wolves, player, 2 + Math.min(2, state.day), rand);
    toast(`Night ${state.day} — wolves are coming!`);
  }
  state.wasNight = state.isNight;
  state.flicker = 0.5 + 0.5 * Math.sin(elapsed * 9);
  state.toastT = Math.max(0, state.toastT - dt);
  updateBuild(input, player, world, toast);
  updatePlayer(player, input, world, wolves, dt, state.isNight, toast);
  updateWolves(wolves, player, world.campfires, world.walls, dt, state.isNight, () => toast('A wolf bit you!'));
  state.swingT = player.swing;
  if (player.hp <= 0) state.over = true;
  state.cam.x = clamp(player.x - VIEW_W / 2, 0, WORLD_W - VIEW_W);
  state.cam.y = clamp(player.y - VIEW_H / 2, 0, WORLD_H - VIEW_H);
}

function render() {
  drawWorld(ctx, state);
  drawHUD(ctx, state);
  if (state.over) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 48px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`You survived ${state.day - 1} day${state.day === 2 ? '' : 's'}`, VIEW_W / 2, VIEW_H / 2 - 20);
    ctx.font = '20px sans-serif';
    ctx.fillText(`Gathered ${player.gathered}  •  Built ${player.built}  •  Press R to try again`, VIEW_W / 2, VIEW_H / 2 + 24);
    ctx.textAlign = 'left';
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  elapsed += dt;
  if (!shot) update(dt);
  else {
    // Frozen staged scene: keep the camera on the player.
    state.cam.x = clamp(player.x - VIEW_W / 2, 0, WORLD_W - VIEW_W);
    state.cam.y = clamp(player.y - VIEW_H / 2, 0, WORLD_H - VIEW_H);
    state.toastT = 3;
  }
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
