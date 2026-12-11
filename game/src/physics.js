// physics.js — fixed-step ball motion: gravity, wall bounce, flipper snap,
// ramp transit. Feature hits (bumpers, targets, lanes) live in their own files.
import {
  BALL_RADIUS, DRAIN_Y, FIXED_DT, GRAVITY, MAX_SPEED, RESTITUTION, SUBSTEPS,
} from './constants.js';
import { WALLS, pathPoint } from './table.js';
import { collideFlippers, updateFlippers } from './flippers.js';
import { checkBumpers } from './bumpers.js';
import { checkRamps, transitRamp } from './ramps.js';
import { checkTargets } from './targets.js';
import { drainBall } from './ballsave.js';

// One fixed step for the whole table.
export function stepPhysics(S, dt) {
  updateFlippers(S, dt);
  let sub = dt;
  let n = 1;
  if (dt > FIXED_DT) { n = SUBSTEPS; sub = dt / SUBSTEPS; }
  for (let i = 0; i < n; i++) {
    for (const ball of [...S.balls]) stepBall(S, ball, sub);
  }
}

function stepBall(S, ball, dt) {
  if (ball.onRamp) {
    transitRamp(S, ball, dt);
    return;
  }
  ball.vy += GRAVITY * dt;
  const sp = Math.hypot(ball.vx, ball.vy);
  if (sp > MAX_SPEED) { ball.vx *= MAX_SPEED / sp; ball.vy *= MAX_SPEED / sp; }
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.trail.push([ball.x, ball.y]);
  if (ball.trail.length > 9) ball.trail.shift();

  collideWalls(ball);
  collideFlippers(S, ball);
  checkBumpers(S, ball);
  checkTargets(S, ball);
  checkRamps(S, ball);

  // Stuck rescue: a ball parked on a ledge gets a nudge, never a dead frame.
  if (Math.hypot(ball.vx, ball.vy) < 28 && S.phase === 'play' && !ball.onRamp) {
    ball.stuck += dt;
    if (ball.stuck > 2.5) { ball.vy -= 260; ball.vx += (ball.x < 512 ? 90 : -90); ball.stuck = 0; }
  } else ball.stuck = 0;

  // Plunger lane: a ball that falls back rests on the spring for a relaunch.
  if (ball.x > 724 && ball.y > 560 && ball.vy > 0 && S.balls.length === 1) {
    ball.x = 739; ball.y = 580; ball.vx = 0; ball.vy = 0;
    if (S.phase === 'play') S.phase = 'plunger';
  }
  if (ball.y > DRAIN_Y) drainBall(S, ball);
}

function collideWalls(ball) {
  for (const [x1, y1, x2, y2] of WALLS) {
    const dx = x2 - x1, dy = y2 - y1;
    const len2 = dx * dx + dy * dy;
    let t = ((ball.x - x1) * dx + (ball.y - y1) * dy) / len2;
    t = Math.max(0, Math.min(1, t));
    const cx = x1 + dx * t, cy = y1 + dy * t;
    let nx = ball.x - cx, ny = ball.y - cy;
    const d = Math.hypot(nx, ny);
    if (d < ball.r && d > 0.001) {
      nx /= d; ny /= d;
      ball.x = cx + nx * ball.r;
      ball.y = cy + ny * ball.r;
      const vn = ball.vx * nx + ball.vy * ny;
      if (vn < 0) {
        ball.vx -= (1 + RESTITUTION) * vn * nx;
        ball.vy -= (1 + RESTITUTION) * vn * ny;
      }
    }
  }
}

export { pathPoint };
