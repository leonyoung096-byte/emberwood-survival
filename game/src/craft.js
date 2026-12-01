// Emberwood: building. A campfire (5 wood) lights the night and burns wolves
// that push into its glow; a spike wall (3 wood, 2 stone) blocks them.
import { CAMPFIRE_COST, WALL_COST } from './config.js';

export function canBuild(kind, p) {
  const cost = kind === 'campfire' ? CAMPFIRE_COST : WALL_COST;
  return p.wood >= cost.wood && p.stone >= cost.stone;
}

export function build(kind, p, world, x, y, onToast) {
  const cost = kind === 'campfire' ? CAMPFIRE_COST : WALL_COST;
  if (!canBuild(kind, p)) {
    onToast(`Need ${cost.wood} wood${cost.stone ? ` + ${cost.stone} stone` : ''} for ${kind}`);
    return false;
  }
  p.wood -= cost.wood;
  p.stone -= cost.stone;
  if (kind === 'campfire') world.campfires.push({ x, y });
  else world.walls.push({ x, y });
  p.built += 1;
  onToast(`Built: ${kind === 'campfire' ? 'Campfire — wolves fear the light' : 'Spike Wall'}`);
  return true;
}

// Keys 1/2 pick what to build; B (or click with build mode) places it ahead.
export function updateBuild(input, p, world, onToast) {
  const take = (k) => {
    const i = input.pressed.indexOf(k);
    if (i !== -1) { input.pressed.splice(i, 1); return true; }
    return false;
  };
  if (take('1')) input.buildKind = 'campfire';
  if (take('2')) input.buildKind = 'wall';
  if (take('b')) {
    build(input.buildKind || 'campfire', p, world, p.x + p.face * 70, p.y, onToast);
  }
}
