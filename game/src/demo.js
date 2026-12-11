// demo.js — the attract autopilot. It plays the real game through the same
// input the human uses: flippers, plunger, nudge, hurry-up, mystery. Seeded,
// so the same load always plays the same story.
import { DEMO_MISS_CHANCE, DEMO_SEED } from './constants.js';
import { mulberry32 } from './rng.js';

const rand = mulberry32(DEMO_SEED);
let flipUntil = { left: 0, right: 0 };

export function demoStep(S, dt) {
  const inp = S.input;
  inp.left = false; inp.right = false;

  if (S.phase === 'plunger') {
    // Charge to the gold skill window, then let go.
    inp.plunger = true;
    if (S.plungerPower >= 1220) inp.plunger = false;
    return;
  }
  inp.plunger = false;
  if (S.phase !== 'play') return;

  for (const ball of S.balls) {
    if (ball.onRamp) continue;
    const speed = Math.hypot(ball.vx, ball.vy);
    // Cradle-breaker: a slow ball parked on a flipper gets flipped back up.
    if (ball.y > 480 && speed < 80) {
      const side = ball.x < 512 ? 'left' : 'right';
      inp[side] = true;
      flipUntil[side] = S.time + 0.2;
      continue;
    }
    if (ball.vy < 40 || ball.y < 470) continue;
    const side = ball.x < 512 ? 'left' : 'right';
    if (ball.noFlipUntil && S.time < ball.noFlipUntil) continue;
    if (rand() < DEMO_MISS_CHANCE) {
      ball.noFlipUntil = S.time + 0.35; // the demo misses sometimes — drains happen
      continue;
    }
    inp[side] = true;
    flipUntil[side] = S.time + 0.14;
  }
  if (S.time > flipUntil.left) inp.left = false;
  if (S.time > flipUntil.right) inp.right = false;

  // Spend the crack like a player would: hurry-up when rich, mystery when flush.
  if (S.crack >= 55 && S.time >= S.hurryUpUntil && rand() < dt * 0.15) inp.hurry = true;
  else if (S.crack >= 25 && rand() < dt * 0.1) inp.mystery = true;

  // Nudge a ball sliding toward an outlane back toward the middle.
  for (const ball of S.balls) {
    if (ball.y > 480 && ball.vy > 0 && (ball.x < 350 || ball.x > 674) && rand() < dt * 2) {
      inp.nudge = { dx: ball.x < 512 ? 170 : -170, dy: -50 };
    }
  }
}
