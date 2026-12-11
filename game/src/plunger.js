// plunger.js — hold-to-charge launch with a lit skill-shot window.
// A precise launch pays; a weak or wild one just feeds the table.
import {
  BALL_SAVE_MS, PLUNGER_MAX_POWER, SKILL_POWER_HIGH, SKILL_POWER_LOW, SKILL_SHOT_VALUE,
} from './constants.js';
import { award } from './scoring.js';
import { showBanner } from './vault.js';

export function chargePlunger(S, dt) {
  if (!S.plungerCharging) return;
  S.plungerPower = Math.min(PLUNGER_MAX_POWER, S.plungerPower + 1400 * dt);
}

export function startCharge(S) {
  if (S.phase !== 'plunger') return;
  S.plungerCharging = true;
  S.plungerPower = 0;
}

export function releasePlunger(S) {
  if (S.phase !== 'plunger' || !S.plungerCharging) return;
  const ball = S.balls[0];
  if (!ball) return;
  S.launchedPower = S.plungerPower;
  ball.vy = -S.plungerPower;
  ball.vx = 0; // straight up the lane — the arch carries it into play
  S.plungerCharging = false;
  S.plungerPower = 0;
  S.phase = 'play';
  S.ballSaveUntil = S.time + BALL_SAVE_MS / 1000;
  S.ballStartTime = S.time;
  S.skillAwarded = false;
  S.getawayUsed = false;
}

// The ball crests the lane: a launch in the gold window is a skill shot.
export function checkSkillShot(S, ball) {
  if (S.skillAwarded) return;
  if (ball.y < 150 && ball.x > 724 && ball.vy < 0) {
    S.skillAwarded = true;
    if (S.launchedPower >= SKILL_POWER_LOW && S.launchedPower <= SKILL_POWER_HIGH) {
      award(S, 'SKILL', SKILL_SHOT_VALUE, ball.x, 170);
      showBanner(S, 'SKILL SHOT', `+${SKILL_SHOT_VALUE.toLocaleString('en-US')}`);
    }
  }
}
