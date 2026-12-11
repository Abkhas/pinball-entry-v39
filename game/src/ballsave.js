// ballsave.js — the drain, the getaway, the ball save, and the tilt.
// A drain is never silent: something always spends, saves, or ends the ball.
import { BALL_SAVE_MS } from './constants.js';
import { newBall } from './state.js';
import { tryGetaway, showBanner } from './vault.js';
import { startBonus } from './bonus.js';

export function ballSaveActive(S) {
  return S.time < S.ballSaveUntil;
}

export function drainBall(S, ball) {
  const i = S.balls.indexOf(ball);
  if (i >= 0) S.balls.splice(i, 1);
  S.longestBall = Math.max(S.longestBall, S.time - S.ballStartTime);

  // Multiball: the crew keeps playing; saves only rescue the LAST ball.
  if (S.balls.length > 0) return;
  // Ball save first, then the getaway driver spends crack to rescue the ball.
  if (ballSaveActive(S)) {
    S.ballsSaved += 1;
    rescueBall(S, 'BALL SAVED');
    return;
  }
  if (tryGetaway(S)) {
    rescueBall(S, 'GETAWAY — 30% CRACK SPENT');
    return;
  }
  startBonus(S);
}

function rescueBall(S, text) {
  const b = newBall(739, 580);
  S.balls.push(b);
  S.phase = 'plunger';
  // No fresh save window: a rescued ball is live the moment it launches.
  S.ballSaveUntil = S.time;
  showBanner(S, text, 'BACK ON THE TABLE');
}

// Nudge: a shove that risks the tilt meter.
export function nudge(S, dx, dy) {
  if (S.time < S.tiltedUntil) return;
  for (const b of S.balls) { b.vx += dx; b.vy += dy; }
  S.tiltMeter = Math.min(100, S.tiltMeter + 25);
  if (S.tiltMeter >= 100) {
    S.tiltedUntil = S.time + 3;
    S.tiltMeter = 0;
    showBanner(S, 'TILT', 'FLIPPERS DEAD 3s');
  }
}

export function tickTilt(S, dt) {
  S.tiltMeter = Math.max(0, S.tiltMeter - dt * 6);
}
