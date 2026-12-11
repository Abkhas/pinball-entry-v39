// targets.js — the ALARM drop-target bank, the slingshots, the CUT rollover
// lanes and the spinner. Every one of them feeds the same vault crack.
import {
  CRACK_LANE, CRACK_SPIN, CRACK_TARGET, DROP_TARGET_VALUE, LANE_VALUE,
  SLING_HITS, SPINNER_VALUE,
} from './constants.js';
import { award, popup } from './scoring.js';
import { addCrack, showBanner } from './vault.js';
import { LANES, SPINNER, TARGETS } from './table.js';

let spinnerCooldown = 0;

export function checkTargets(S, ball) {
  checkDropTargets(S, ball);
  checkSlings(S, ball);
  checkLanes(S, ball);
  checkSpinner(S, ball);
}

function checkDropTargets(S, ball) {
  for (let i = 0; i < TARGETS.length; i++) {
    if (S.targetsDown[i]) continue;
    const t = TARGETS[i];
    const cx = t.x + t.w / 2, cy = t.y + t.h / 2;
    const dx = ball.x - cx, dy = ball.y - cy;
    if (Math.abs(dx) < t.w / 2 + ball.r && Math.abs(dy) < t.h / 2 + ball.r + 4) {
      S.targetsDown[i] = true;
      S.targetHits += 1;
      ball.vy = Math.abs(ball.vy) * 0.6 + 120;
      award(S, 'TARGETS', DROP_TARGET_VALUE, cx, t.y - 14);
      addCrack(S, CRACK_TARGET);
      if (S.targetsDown.every(Boolean)) {
        addCrack(S, 10);
        showBanner(S, 'ALARM SILENCED', 'NO MORE DECAY — CRACK FREELY');
      }
    }
  }
}

function slingKick(S, ball, ax, ay, bx, by, kx, ky) {
  const dx = bx - ax, dy = by - ay;
  const len2 = dx * dx + dy * dy;
  let t = ((ball.x - ax) * dx + (ball.y - ay) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const cx = ax + dx * t, cy = ay + dy * t;
  const nx = ball.x - cx, ny = ball.y - cy;
  const d = Math.hypot(nx, ny);
  if (d < ball.r + 4 && d > 0.001) {
    ball.x = cx + (nx / d) * (ball.r + 4);
    ball.y = cy + (ny / d) * (ball.r + 4);
    ball.vx += kx; ball.vy += ky;
    award(S, 'BUMPERS', SLING_HITS, ball.x, ball.y - 18);
  }
}

function checkSlings(S, ball) {
  slingKick(S, ball, 345, 505, 400, 555, -140, 320);
  slingKick(S, ball, 679, 505, 624, 555, 140, 320);
}

function checkLanes(S, ball) {
  for (const lane of LANES) {
    if (S.lanes[lane.id]) continue;
    const dx = ball.x - lane.x, dy = ball.y - lane.y;
    if (Math.hypot(dx, dy) < lane.r + ball.r) {
      S.lanes[lane.id] = true;
      S.laneHits += 1;
      award(S, 'LANES', LANE_VALUE, lane.x, lane.y - 20);
      popup(S, lane.x, lane.y + 24, lane.id, '#7fe7ff');
      addCrack(S, CRACK_LANE);
    }
  }
}

function checkSpinner(S, ball) {
  spinnerCooldown -= 1 / 240;
  const dx = ball.x - SPINNER.x;
  if (Math.abs(dx) < ball.r + 5 && ball.y > SPINNER.top && ball.y < SPINNER.bottom) {
    if (spinnerCooldown <= 0) {
      spinnerCooldown = 0.3;
      S.spinnerSpins += 1;
      SPINNER.spin = 1;
      award(S, 'SPINNER', SPINNER_VALUE, SPINNER.x, SPINNER.top - 12);
      addCrack(S, CRACK_SPIN);
    }
  }
}

export function tickSpinner(dt) {
  SPINNER.spin = Math.max(0, SPINNER.spin - dt * 2);
}
