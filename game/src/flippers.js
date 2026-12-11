// flippers.js — snapping flippers with a real snap(): fast up-stroke, slower
// return, hold-up cradle, and swept-capsule collision that kicks the ball.
import {
  FLIPPER_LEN, FLIPPER_REST, FLIPPER_RETURN_SPEED, FLIPPER_SNAP_SPEED,
  FLIPPER_UP, FLIPPER_Y, LEFT_PIVOT_X, RIGHT_PIVOT_X,
} from './constants.js';

export function initFlippers(S) {
  S.flippers = {
    left: { pivotX: LEFT_PIVOT_X, pivotY: FLIPPER_Y, angle: FLIPPER_REST, vel: 0, pressed: false },
    right: { pivotX: RIGHT_PIVOT_X, pivotY: FLIPPER_Y, angle: Math.PI - FLIPPER_REST, vel: 0, pressed: false },
  };
}

export function snap(S, side) {
  const f = S.flippers[side];
  if (!f) return;
  f.pressed = true;
}

export function release(S, side) {
  const f = S.flippers[side];
  if (!f) return;
  f.pressed = false;
}

export function updateFlippers(S, dt) {
  if (!S.flippers) initFlippers(S);
  const tilted = S.time < S.tiltedUntil;
  for (const side of ['left', 'right']) {
    const f = S.flippers[side];
    const target = (f.pressed && !tilted)
      ? (side === 'left' ? FLIPPER_UP : Math.PI - FLIPPER_UP)
      : (side === 'left' ? FLIPPER_REST : Math.PI - FLIPPER_REST);
    const speed = f.pressed ? FLIPPER_SNAP_SPEED : FLIPPER_RETURN_SPEED;
    const prev = f.angle;
    const diff = target - f.angle;
    const step = Math.max(-speed * dt, Math.min(speed * dt, diff));
    f.angle = prev + step;
    f.vel = (f.angle - prev) / dt;
  }
}

export function flipperTip(S, side) {
  const f = S.flippers[side];
  return [f.pivotX + FLIPPER_LEN * Math.cos(f.angle), f.pivotY + FLIPPER_LEN * Math.sin(f.angle)];
}

// Swept capsule: the ball bounces off the flipper arm, and a snapping flipper
// throws it with the arm's surface velocity.
export function collideFlippers(S, ball) {
  for (const side of ['left', 'right']) {
    const f = S.flippers[side];
    const tx = f.pivotX + FLIPPER_LEN * Math.cos(f.angle);
    const ty = f.pivotY + FLIPPER_LEN * Math.sin(f.angle);
    const dx = tx - f.pivotX, dy = ty - f.pivotY;
    const len2 = dx * dx + dy * dy;
    let t = ((ball.x - f.pivotX) * dx + (ball.y - f.pivotY) * dy) / len2;
    // A ball rolling in off the inlane guide passes the pivot freely —
    // the pivot is a pin, not a wall, so it never traps the ball.
    if (t < 0.12) continue;
    t = Math.max(0, Math.min(1, t));
    const cx = f.pivotX + dx * t, cy = f.pivotY + dy * t;
    let nx = ball.x - cx, ny = ball.y - cy;
    const d = Math.hypot(nx, ny);
    if (d < ball.r && d > 0.001) {
      nx /= d; ny /= d;
      ball.x = cx + nx * ball.r;
      ball.y = cy + ny * ball.r;
      // Surface velocity of the arm at the contact point.
      const svx = -Math.sin(f.angle) * f.vel * FLIPPER_LEN * t;
      const svy = Math.cos(f.angle) * f.vel * FLIPPER_LEN * t;
      const rvx = ball.vx - svx, rvy = ball.vy - svy;
      const vn = rvx * nx + rvy * ny;
      if (vn < 0) {
        ball.vx -= 1.45 * vn * nx;
        ball.vy -= 1.45 * vn * ny;
      }
    }
  }
}
