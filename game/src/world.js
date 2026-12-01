// Emberwood: the forest. Trees give wood, rocks give stone, bushes give
// berries. Every node takes 3 hits; a spent node stays as a stump.
import { WORLD_W, WORLD_H, mulberry32 } from './config.js';

export function generateWorld(seed) {
  const rand = mulberry32(seed);
  const trees = [], rocks = [], bushes = [];
  for (let i = 0; i < 90; i++) {
    trees.push({ kind: 'tree', x: 80 + rand() * (WORLD_W - 160), y: 80 + rand() * (WORLD_H - 160), hits: 3 });
  }
  for (let i = 0; i < 26; i++) {
    rocks.push({ kind: 'rock', x: 80 + rand() * (WORLD_W - 160), y: 80 + rand() * (WORLD_H - 160), hits: 3 });
  }
  for (let i = 0; i < 30; i++) {
    bushes.push({ kind: 'bush', x: 80 + rand() * (WORLD_W - 160), y: 80 + rand() * (WORLD_H - 160), hits: 3 });
  }
  return { trees, rocks, bushes, campfires: [], walls: [] };
}

export function allNodes(world) {
  return [...world.trees, ...world.rocks, ...world.bushes];
}

// Nearest node with hits left inside range, or null.
export function nearestNode(world, x, y, range) {
  let best = null, bestD = range;
  for (const n of allNodes(world)) {
    if (n.hits <= 0) continue;
    const d = Math.hypot(n.x - x, n.y - y);
    if (d < bestD) { best = n; bestD = d; }
  }
  return best;
}

// One hit on a node: returns what it yields, or null when spent.
export function hitNode(node) {
  if (node.hits <= 0) return null;
  node.hits -= 1;
  if (node.kind === 'tree') return 'wood';
  if (node.kind === 'rock') return 'stone';
  return 'berries';
}
