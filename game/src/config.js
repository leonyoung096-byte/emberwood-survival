// Emberwood: shared constants and the seeded random number generator.
export const WORLD_W = 2400;
export const WORLD_H = 1800;
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const DAY_LENGTH = 135; // seconds per full day: 90 day, 45 night
export const DAY_FRACTION = 90 / DAY_LENGTH; // portion of the cycle that is day
export const PLAYER_SPEED = 230;
export const GATHER_RANGE = 110;
export const ATTACK_RANGE = 100;
export const CAMPFIRE_COST = { wood: 5, stone: 0 };
export const WALL_COST = { wood: 3, stone: 2 };
export const FIRE_RADIUS = 230;
export const WOLF_BITE = 9;

// Deterministic RNG so screenshots are reproducible from ?seed=.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
export function dist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }
