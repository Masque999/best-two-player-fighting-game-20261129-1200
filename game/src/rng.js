// Seeded random numbers. One clear job: every random choice in the match
// comes from here, so a fixed seed replays the same match exactly.

export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pick(rng, lo, hi) {
  return lo + rng() * (hi - lo);
}

export function pickInt(rng, lo, hi) {
  return lo + Math.floor(rng() * (hi - lo + 1));
}
