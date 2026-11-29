// Ember Clash — tuning, fighters, moves and controls.
// One clear job: every number the fight runs on lives here, so balance
// changes touch this file and nothing else.

export const GAME = {
  title: "EMBER CLASH",
  width: 1280,
  height: 720,
  groundY: 600,
  roundTime: 60,
  roundsToWin: 2,
  walkSpeed: 260,
  dashSpeed: 620,
  jumpSpeed: 760,
  gravity: 2100,
  hitstopFrames: 5,
  chipDamage: 0.12,
  meterPerHit: 14,
  meterPerBlock: 6,
  meterPerTaken: 8,
};

// A move is data: startup frames, active frames, recovery frames, reach in
// pixels, damage, knockback, meter gain and the height it hits at. Distinct
// reach and recovery per move is what makes the match-up learnable.
export const MOVES = {
  jab:    { startup: 5,  active: 3,  recovery: 8,  reach: 78,  damage: 5,  knock: 90,  height: "mid",  meter: 10 },
  cross:  { startup: 11, active: 4,  recovery: 16, reach: 108, damage: 9,  knock: 190, height: "mid",  meter: 14 },
  sweep:  { startup: 13, active: 4,  recovery: 20, reach: 132, damage: 8,  knock: 150, height: "low",  meter: 14 },
  upper:  { startup: 9,  active: 5,  recovery: 22, reach: 84,  damage: 12, knock: 260, height: "high", meter: 18 },
  surge:  { startup: 14, active: 10, recovery: 24, reach: 150, damage: 14, knock: 320, height: "mid",  meter: 0, costsMeter: 50 },
  airKick:{ startup: 4,  active: 8,  recovery: 10, reach: 92,  damage: 7,  knock: 170, height: "mid",  meter: 12 },
};

// Fighters are original characters drawn from code, not borrowed art.
// Ember fights close and fast; Brine fights long and heavy.
export const FIGHTERS = {
  ember: {
    name: "EMBER",
    full: "Ember the Cinder Fox",
    color: "#ff7a1a",
    dark: "#b34a00",
    accent: "#ffd23e",
    height: 150,
    width: 52,
    speed: 1.12,
    hp: 100,
    taunt: "Catch me if you can!",
    win: "Burn bright, burn fast.",
  },
  brine: {
    name: "BRINE",
    full: "Brine the Tide Knight",
    color: "#19b8c9",
    dark: "#0a6d7d",
    accent: "#9ff2ff",
    height: 168,
    width: 60,
    speed: 0.92,
    hp: 100,
    taunt: "The tide takes all.",
    win: "The sea keeps its promises.",
  },
};

// Same-keyboard two-player controls. P1 left hand, P2 right hand.
export const CONTROLS = {
  p1: {
    left: "KeyA", right: "KeyD", jump: "KeyW", block: "KeyS",
    jab: "KeyF", cross: "KeyG", sweep: "KeyH", upper: "KeyT", surge: "KeyR",
  },
  p2: {
    left: "ArrowLeft", right: "ArrowRight", jump: "ArrowUp", block: "ArrowDown",
    jab: "Comma", cross: "Period", sweep: "Slash", upper: "KeyL", surge: "Semicolon",
  },
};

export const HELP_LINES = [
  "P1 — A/D move · W jump · S block · F jab · G cross · H sweep · T uppercut · R surge (50 meter)",
  "P2 — ←/→ move · ↑ jump · ↓ block · , jab · . cross · / sweep · L uppercut · ; surge (50 meter)",
  "First to 2 rounds. Block high against uppers, crouch-block against sweeps.",
];
