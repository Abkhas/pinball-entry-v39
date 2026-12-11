// ramps.js — the TUMBLER RAMPS. A ball entering the mouth fast enough is
// guided along the drawn path and released at the exit; each completion
// cracks a tumbler, climbs the multiplier, and feeds the vault.
import { CRACK_RAMP, MULTIPLIER_MAX, RAMP_VALUE } from './constants.js';
import { award } from './scoring.js';
import { addCrack, showBanner } from './vault.js';
import { tumblerCracked } from './modes.js';
import { RAMPS, pathPoint } from './table.js';

export function checkRamps(S, ball) {
  if (ball.onRamp) return;
  for (const ramp of RAMPS) {
    // The diverter resets after each ride: a ramp cannot be re-entered
    // until its cooldown has passed.
    if (S.rampCooldown && S.time < S.rampCooldown[ramp.id]) continue;
    const dx = ball.x - ramp.mouth.x, dy = ball.y - ramp.mouth.y;
    if (Math.hypot(dx, dy) < ramp.mouth.r + ball.r && ball.vy < -120) {
      ball.onRamp = { ramp, t: 0 };
      ball.vx = 0; ball.vy = 0;
      return;
    }
  }
}

export function transitRamp(S, ball, dt) {
  const ride = ball.onRamp;
  ride.t += dt / 0.85;
  const [x, y] = pathPoint(ride.ramp.path, ride.t);
  ball.x = x; ball.y = y;
  ball.trail.push([x, y]);
  if (ball.trail.length > 9) ball.trail.shift();
  if (ride.t >= 1) {
    ball.onRamp = null;
    ball.vx = ride.ramp.exitV[0];
    ball.vy = ride.ramp.exitV[1];
    completeRamp(S, ride.ramp, ball);
  }
}

function completeRamp(S, ramp, ball) {
  S.rampHits += 1;
  S.rampCombo += 1;
  S.rampCooldown = S.rampCooldown || {};
  S.rampCooldown[ramp.id] = S.time + 4; // diverter reset
  // The ladder climbs slowly: every fourth ramp completion is worth +1.
  S.multiplier = Math.min(MULTIPLIER_MAX, 1 + Math.floor(S.rampCombo / 4));
  award(S, 'RAMPS', RAMP_VALUE, ball.x, ball.y - 24);
  addCrack(S, CRACK_RAMP);
  S.rampsDone[ramp.id] = true;
  tumblerCracked(S);
  if (S.multiplier >= MULTIPLIER_MAX) showBanner(S, `${ramp.name} ×${S.multiplier}`, 'MAX MULTIPLIER');
}
