// render-table.js — the playfield itself: walls, ramps with drawn paths,
// bumpers, targets, lanes, flippers, ball with trail and shadow, plunger.
import { BUMPERS, LANES, RAMPS, SPINNER, TARGETS, WALLS } from './table.js';
import { FLIPPER_LEN } from './constants.js';
import { flipperTip } from './flippers.js';

const GOLD = '#ffd76a', BRASS = '#c9a227', CREAM = '#f2e8c9';
const TEAL = '#0d3b33', TEAL_HI = '#14564a', RED = '#ff5a4e', CYAN = '#7fe7ff';

export function renderTable(ctx, S) {
  drawPlayfield(ctx);
  drawVaultDoor(ctx);
  drawRamps(ctx, S);
  drawLanes(ctx, S);
  drawTargets(ctx, S);
  drawSpinner(ctx, S);
  drawBumpers(ctx, S);
  drawSlings(ctx);
  drawWalls(ctx);
  drawPlunger(ctx, S);
  drawFlippers(ctx, S);
  drawBalls(ctx, S);
  drawPopups(ctx, S);
  drawBanner(ctx, S);
}

function drawPlayfield(ctx) {
  const g = ctx.createRadialGradient(512, 320, 60, 512, 320, 420);
  g.addColorStop(0, TEAL_HI);
  g.addColorStop(1, TEAL);
  ctx.fillStyle = g;
  ctx.fillRect(270, 0, 484, 640);
  // Brass frame around the playfield.
  ctx.strokeStyle = BRASS; ctx.lineWidth = 4;
  ctx.strokeRect(270, 0, 484, 640);
  // Drain trough under the flippers.
  ctx.fillStyle = '#05080a';
  ctx.fillRect(270, 618, 484, 22);
  ctx.fillStyle = '#5a6b74';
  ctx.font = 'bold 11px Arial'; ctx.textAlign = 'center';
  ctx.fillText('D R A I N', 512, 633);
}

function drawWalls(ctx) {
  ctx.strokeStyle = '#8a6d1f'; ctx.lineWidth = 3;
  ctx.beginPath();
  for (const [x1, y1, x2, y2] of WALLS) { ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); }
  ctx.stroke();
}

function drawRamps(ctx, S) {
  for (const ramp of RAMPS) {
    const done = S.rampsDone[ramp.id];
    const p = ramp.path;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // The channel.
    ctx.strokeStyle = done ? '#8a6d1f' : '#4a3410';
    ctx.lineWidth = 17;
    ctx.beginPath();
    ctx.moveTo(p[0][0], p[0][1]);
    for (let i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]);
    ctx.stroke();
    // The gold guide line + arrows.
    ctx.strokeStyle = done ? GOLD : '#a8852e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(p[0][0], p[0][1]);
    for (let i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]);
    ctx.stroke();
    // Arrowheads along the path.
    ctx.fillStyle = done ? GOLD : '#d9b64a';
    for (let i = 1; i < p.length - 1; i += 2) {
      const [x, y] = p[i];
      ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
    }
    // Mouth + label.
    ctx.beginPath(); ctx.arc(ramp.mouth.x, ramp.mouth.y, ramp.mouth.r, 0, Math.PI * 2);
    ctx.fillStyle = done ? 'rgba(255,215,106,0.35)' : 'rgba(255,215,106,0.14)';
    ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = CREAM;
    ctx.font = 'bold 13px Arial'; ctx.textAlign = 'center';
    const lx = ramp.id === 'vault' ? 322 : 700;
    const ly = ramp.id === 'vault' ? 392 : 494;
    ctx.fillText(ramp.id === 'vault' ? 'VAULT 2,500' : 'LAVA 2,500', lx, ly);
  }
}

function drawLanes(ctx, S) {
  for (const lane of LANES) {
    const lit = S.lanes[lane.id];
    ctx.beginPath(); ctx.arc(lane.x, lane.y, lane.r, 0, Math.PI * 2);
    ctx.fillStyle = lit ? CYAN : '#12333d';
    ctx.fill();
    ctx.strokeStyle = lit ? '#e8fbff' : '#3d6b78'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = lit ? '#062a33' : '#7fb8c4';
    ctx.font = 'bold 13px Arial'; ctx.textAlign = 'center';
    ctx.fillText(lane.id, lane.x, lane.y + 5);
  }
  ctx.fillStyle = CREAM; ctx.font = 'bold 12px Arial';
  ctx.fillText('CUT LANES', 512, 76);
}

function drawTargets(ctx, S) {
  const letters = ['A', 'L', 'A', 'R'];
  for (let i = 0; i < TARGETS.length; i++) {
    const t = TARGETS[i];
    const down = S.targetsDown[i];
    ctx.fillStyle = down ? '#3a1512' : '#e0402f';
    ctx.fillRect(t.x, t.y, t.w, t.h);
    ctx.strokeStyle = down ? '#5a2320' : '#ff8a7a'; ctx.lineWidth = 2;
    ctx.strokeRect(t.x, t.y, t.w, t.h);
    ctx.fillStyle = down ? '#6b3a34' : '#fff';
    ctx.font = 'bold 13px Arial'; ctx.textAlign = 'center';
    ctx.fillText(letters[i], t.x + t.w / 2, t.y + 12);
  }
  ctx.fillStyle = CREAM; ctx.font = 'bold 12px Arial';
  ctx.fillText('ALARM — DROP ALL 4 TO SILENCE', 512, 318);
}

function drawSpinner(ctx, S) {
  const a = SPINNER.spin * Math.PI * 4;
  ctx.save();
  ctx.translate(SPINNER.x, (SPINNER.top + SPINNER.bottom) / 2);
  ctx.rotate(a);
  ctx.strokeStyle = GOLD; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(0, 24); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = CREAM; ctx.font = 'bold 11px Arial'; ctx.textAlign = 'center';
  ctx.fillText(`SPIN ${S.spinnerSpins}`, SPINNER.x, SPINNER.bottom + 16);
}

function drawBumpers(ctx, S) {
  for (const b of BUMPERS) {
    const glow = b.flash;
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 6 * glow, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,215,106,${0.25 * glow})`;
    ctx.fill();
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fillStyle = glow > 0.4 ? '#ffe9a8' : '#d9a521';
    ctx.fill();
    ctx.strokeStyle = '#7a5a10'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#4a3208';
    ctx.font = 'bold 11px Arial'; ctx.textAlign = 'center';
    ctx.fillText('DIAL', b.x, b.y + 4);
  }
  ctx.fillStyle = CREAM; ctx.font = 'bold 12px Arial';
  ctx.fillText('SAFE DIALS — 150', 512, 250);
}

function drawSlings(ctx) {
  for (const [x1, y1, x2, y2] of [[345, 505, 400, 555], [679, 505, 624, 555]]) {
    ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.strokeStyle = '#f2e8c9'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }
}

function drawPlunger(ctx, S) {
  // Spring at the bottom of the launch lane.
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 3;
  ctx.beginPath();
  let y = 596;
  ctx.moveTo(739, 620);
  for (let i = 0; i < 4; i++) { ctx.lineTo(731, y - 6); ctx.lineTo(747, y - 12); y -= 12; }
  ctx.stroke();
  // Power meter with the gold skill window.
  const h = 150, x = 742, top = 400;
  ctx.fillStyle = '#0a1218';
  ctx.fillRect(x - 5, top, 10, h);
  const gy0 = top + h * (1 - 1300 / 1500), gy1 = top + h * (1 - 1150 / 1500);
  ctx.fillStyle = 'rgba(255,215,106,0.45)';
  ctx.fillRect(x - 5, gy0, 10, gy1 - gy0);
  const ph = (S.plungerPower / 1500) * h;
  ctx.fillStyle = GOLD;
  ctx.fillRect(x - 5, top + h - ph, 10, ph);
  ctx.strokeStyle = BRASS; ctx.lineWidth = 1;
  ctx.strokeRect(x - 5, top, 10, h);
  ctx.fillStyle = CREAM; ctx.font = 'bold 10px Arial'; ctx.textAlign = 'center';
  ctx.fillText('SKILL', 739, top - 8);
}

function drawFlippers(ctx, S) {
  if (!S.flippers) return;
  for (const side of ['left', 'right']) {
    const f = S.flippers[side];
    const [tx, ty] = flipperTip(S, side);
    ctx.strokeStyle = '#f2e8c9'; ctx.lineWidth = 12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(f.pivotX, f.pivotY); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(f.pivotX, f.pivotY); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.beginPath(); ctx.arc(f.pivotX, f.pivotY, 7, 0, Math.PI * 2);
    ctx.fillStyle = BRASS; ctx.fill();
  }
}

function drawBalls(ctx, S) {
  for (const ball of S.balls) {
    // Motion trail — three fading ghosts behind the ball.
    for (let i = 0; i < ball.trail.length; i += 3) {
      const [tx, ty] = ball.trail[i];
      ctx.beginPath(); ctx.arc(tx, ty, ball.r * (0.4 + 0.1 * i), 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${0.10 + 0.03 * i})`;
      ctx.fill();
    }
    // Drop shadow, displaced down-right — the ball has weight.
    ctx.beginPath(); ctx.ellipse(ball.x + 4, ball.y + 5, ball.r, ball.r * 0.7, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fill();
    const g = ctx.createRadialGradient(ball.x - 3, ball.y - 3, 1, ball.x, ball.y, ball.r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(1, '#aebfc9');
    ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = '#1d2830'; ctx.lineWidth = 1.5; ctx.stroke();
  }
}

function drawPopups(ctx, S) {
  ctx.textAlign = 'center';
  for (const p of S.popups) {
    const age = S.time - p.born;
    if (age > 1.2) continue;
    ctx.globalAlpha = 1 - age / 1.2;
    ctx.font = 'bold 16px Arial';
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, p.y - age * 42);
  }
  ctx.globalAlpha = 1;
}

function drawBanner(ctx, S) {
  if (!S.banner || S.time >= S.banner.until) return;
  // A slim pill low on the table — it never covers the bumpers or targets.
  const cx = 512, cy = 445;
  ctx.fillStyle = 'rgba(5,8,10,0.85)';
  const w = 340, h = 52;
  ctx.fillRect(cx - w / 2, cy - h / 2, w, h);
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2;
  ctx.strokeRect(cx - w / 2, cy - h / 2, w, h);
  ctx.fillStyle = GOLD; ctx.font = 'bold 24px Arial'; ctx.textAlign = 'center';
  ctx.fillText(S.banner.text, cx, cy - 1);
  if (S.banner.sub) {
    ctx.fillStyle = CREAM; ctx.font = 'bold 13px Arial';
    ctx.fillText(S.banner.sub, cx, cy + 19);
  }
}

// The vault door set into the playfield floor — the theme's anchor in the
// lower half, drawn under everything so it never reads as a target.
function drawVaultDoor(ctx) {
  const cx = 512, cy = 515, r = 42;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = '#123f36'; ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r - 10, 0, Math.PI * 2);
  ctx.strokeStyle = '#8a6d1f'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 12, cy + Math.sin(a) * 12);
    ctx.lineTo(cx + Math.cos(a) * (r - 10), cy + Math.sin(a) * (r - 10));
    ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(cx, cy, 12, 0, Math.PI * 2);
  ctx.fillStyle = BRASS; ctx.fill();
  ctx.fillStyle = '#0d3b33'; ctx.font = 'bold 11px Arial'; ctx.textAlign = 'center';
  ctx.fillText('VAULT', cx, cy + 30);
}
