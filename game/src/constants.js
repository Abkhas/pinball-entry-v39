// constants.js — every tuned number for THE STRONGROOM, named at the top.
// The vault is the ONE contested resource: every system builds it, spends it,
// or drains it. Nothing pays on its own.

// Physics — fixed timestep, substepped so the ball never tunnels a flipper.
export const GRAVITY = 1500;
export const RESTITUTION = 0.45;
export const BALL_RADIUS = 9;
export const SUBSTEPS = 4;
export const FIXED_DT = 1 / 240;
export const MAX_SPEED = 1700;
export const FLIPPER_SNAP_SPEED = 14; // rad/s up-stroke
export const FLIPPER_RETURN_SPEED = 5;

// Table geometry (canvas 1024x640; playfield x 270..754, y 0..640).
export const TABLE_LEFT = 270;
export const TABLE_RIGHT = 754;
export const PLUNGER_DIVIDER_X = 724;
export const DRAIN_Y = 634;
export const FLIPPER_Y = 590;
export const FLIPPER_LEN = 62;
export const LEFT_PIVOT_X = 400;
export const RIGHT_PIVOT_X = 624;
export const FLIPPER_REST = 0.5; // rad below horizontal
export const FLIPPER_UP = -0.52; // rad above horizontal

// The vault — one resource, fought over by every system.
export const VAULT_MAX = 100;
export const VAULT_OPEN_AT = 100;
export const VAULT_RESET_AFTER_OPEN = 25;
export const JACKPOT_BASE = 25000;
export const TUMBLERS_NEEDED = 3;
export const HURRY_UP_COST = 50; // % of crack
export const HURRY_UP_SECONDS = 20;
export const MYSTERY_COST = 20; // % of crack
export const GETAWAY_COST = 30; // % of crack, auto-spent on a drain
export const ALARM_DECAY_PER_SEC = 0.5; // % of crack lost while the alarm stands

// Builders: what each hit adds to VAULT CRACK.
export const CRACK_BUMPER = 5;
export const CRACK_RAMP = 6;
export const CRACK_TARGET = 8;
export const CRACK_LANE = 4;
export const CRACK_SPIN = 1;

// Scoring — base values; the multiplier ladder and hurry-up multiply at award time.
export const POP_BUMPER_HITS = 150;
export const SLING_HITS = 250;
export const RAMP_VALUE = 2500;
export const DROP_TARGET_VALUE = 5000;
export const LANE_VALUE = 2500;
export const SPINNER_VALUE = 500;
export const SKILL_SHOT_VALUE = 10000;
export const SKILL_POWER_LOW = 1150;
export const SKILL_POWER_HIGH = 1300;
export const PLUNGER_MAX_POWER = 1500;
export const MYSTERY_VALUE = 10000;

// Multiplier ladder: ramp combos climb it, a drain resets it.
export const MULTIPLIER_MAX = 5;
export const BALLS_PER_GAME = 3;
export const BALL_SAVE_MS = 8000;
export const BONUS_PANEL_MS = 5200;

// Bonus countdown at ball end — the proof screen's arithmetic.
export const BONUS_PER_LANE = 1000;
export const BONUS_PER_TARGET = 2500;
export const BONUS_PER_MISSION = 5000;
export const BONUS_PER_CRACK = 100;

// The six heist missions. Completing one lights its insert and pays the bonus.
export const MISSIONS = [
  { id: 'case', name: 'CASE THE JOINT', hint: 'Light V-A-U' },
  { id: 'dial', name: 'CRACK THE DIAL', hint: '20 bumper hits' },
  { id: 'alarm', name: 'SILENCE THE ALARM', hint: 'Drop all 4 targets' },
  { id: 'glass', name: 'CUT THE GLASS', hint: '10 spinner spins' },
  { id: 'tumblers', name: 'TURN THE TUMBLERS', hint: 'Both ramps' },
  { id: 'vault', name: 'OPEN THE VAULT', hint: 'Crack 100%' },
];

// High-score table the cover score is chasing (fixed house scores).
export const HIGH_SCORES = [
  { name: 'ACE', score: 1450000 },
  { name: 'FOX', score: 1120000 },
  { name: 'MIRA', score: 640000 },
  { name: 'DOC', score: 420000 },
  { name: 'KID', score: 250000 },
];

// Demo autopilot — the attract player that plays the real game for screenshots.
export const DEMO_SEED = 20261211;
export const DEMO_MISS_CHANCE = 0.12;
