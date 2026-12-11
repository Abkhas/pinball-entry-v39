// bumpers.js — the SAFE DIALS. Each hit turns the combination dial,
// pays, flashes, and feeds the vault crack.
import { CRACK_BUMPER, POP_BUMPER_HITS } from './constants.js';
import { award } from './scoring.js';
import { addCrack } from './vault.js';
import { BUMPERS } from './table.js';

export function checkBumpers(S, ball) {
  for (const b of BUMPERS) {
    const dx = ball.x - b.x, dy = ball.y - b.y;
    const d = Math.hypot(dx, dy);
    const min = b.r + ball.r;
    if (d < min && d > 0.001) {
      const nx = dx / d, ny = dy / d;
      ball.x = b.x + nx * min;
      ball.y = b.y + ny * min;
      const vn = ball.vx * nx + ball.vy * ny;
      if (vn < 0) {
        ball.vx -= 1.9 * vn * nx;
        ball.vy -= 1.9 * vn * ny;
      }
      ball.vx += nx * 260;
      ball.vy += ny * 260;
      b.flash = 1;
      S.bumperHits += 1;
      award(S, 'BUMPERS', POP_BUMPER_HITS, b.x, b.y - 28);
      addCrack(S, CRACK_BUMPER);
    }
  }
}

export function tickBumpers(dt) {
  for (const b of BUMPERS) b.flash = Math.max(0, b.flash - dt * 3);
}
