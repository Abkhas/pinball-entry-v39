// render-hud.js — the two side rails: score, vault crack meter, missions,
// spenders, high scores, controls. Dense edge HUD, nothing over the table.
import { HIGH_SCORES, JACKPOT_BASE, MISSIONS } from './constants.js';
import { missionsCompleted } from './missions.js';
import { highScoreRank } from './bonus.js';
import { fmt } from './scoring.js';

const GOLD = '#ffd76a', CREAM = '#f2e8c9', DIM = '#8fa8b5';
const GREEN = '#37e08b', RED = '#ff5a4e', CYAN = '#7fe7ff';

export function renderHud(ctx, S) {
  ctx.fillStyle = '#101c26';
  ctx.fillRect(0, 0, 262, 640);
  ctx.fillRect(762, 0, 262, 640);
  drawLeft(ctx, S);
  drawRight(ctx, S);
}

function drawLeft(ctx, S) {
  const x = 16;
  ctx.textAlign = 'left';
  ctx.fillStyle = GOLD; ctx.font = 'bold 27px Arial';
  ctx.fillText('THE', x, 34);
  ctx.fillText('STRONGROOM', x, 62);
  ctx.fillStyle = DIM; ctx.font = '13px Arial';
  ctx.fillText('VAULT-HEIST PINBALL', x, 82);

  ctx.fillStyle = DIM; ctx.font = 'bold 12px Arial';
  ctx.fillText('SCORE', x, 112);
  ctx.fillStyle = GOLD; ctx.font = 'bold 34px Arial';
  ctx.fillText(fmt(S.score), x, 146);
  ctx.fillStyle = CREAM; ctx.font = 'bold 15px Arial';
  ctx.fillText(`BALL ${S.ballNumber}/3    MULT ×${S.multiplier}`, x, 170);
  const rank = highScoreRank(S.score);
  ctx.fillStyle = rank <= 5 ? GREEN : DIM;
  ctx.font = '13px Arial';
  ctx.fillText(rank <= 5 ? `RANK ${rank} — ON THE BOARD` : 'CHASING THE BOARD', x, 190);

  // VAULT CRACK — the one resource, with spend ticks at 20/30/50.
  ctx.fillStyle = DIM; ctx.font = 'bold 12px Arial';
  ctx.fillText(`VAULT CRACK  ${Math.floor(S.crack)}%`, x, 222);
  ctx.fillStyle = '#0a1218';
  ctx.fillRect(x, 230, 230, 20);
  const w = (S.crack / 100) * 230;
  const g = ctx.createLinearGradient(x, 0, x + 230, 0);
  g.addColorStop(0, '#c9a227'); g.addColorStop(1, GREEN);
  ctx.fillStyle = g;
  ctx.fillRect(x, 230, w, 20);
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 1;
  ctx.strokeRect(x, 230, 230, 20);
  for (const t of [20, 30, 50]) {
    ctx.fillStyle = '#0a1218';
    ctx.fillRect(x + (t / 100) * 230 - 1, 230, 2, 20);
  }
  ctx.fillStyle = DIM; ctx.font = '11px Arial';
  ctx.fillText('20 MYSTERY · 30 GETAWAY · 50 HURRY-UP', x, 264);

  const jackpot = JACKPOT_BASE * S.multiplier;
  ctx.fillStyle = S.crack >= 90 ? GREEN : GOLD;
  ctx.font = 'bold 16px Arial';
  ctx.fillText(`JACKPOT  ${fmt(jackpot)}`, x, 290);
  ctx.fillStyle = CREAM; ctx.font = '13px Arial';
  ctx.fillText(`TUMBLERS  ${'●'.repeat(S.tumblers)}${'○'.repeat(3 - S.tumblers)}  —  3 TO PRIME`, x, 310);
  ctx.fillStyle = S.jackpotLit ? GREEN : DIM;
  ctx.fillText(S.jackpotLit ? 'VAULT PRIMED' : 'VAULT SEALED', x, 328);

  // Missions.
  ctx.fillStyle = DIM; ctx.font = 'bold 12px Arial';
  ctx.fillText(`MISSIONS  ${missionsCompleted(S)}/6`, x, 360);
  ctx.font = '13px Arial';
  MISSIONS.forEach((m, i) => {
    const done = S.missionsDone[m.id];
    ctx.fillStyle = done ? GREEN : CREAM;
    ctx.fillText(`${done ? '✓' : '○'}  ${m.name}`, x, 380 + i * 20);
  });

  // Alarm state.
  const armed = S.targetsDown.some((d) => !d);
  ctx.fillStyle = armed ? RED : GREEN;
  ctx.font = 'bold 13px Arial';
  ctx.fillText(armed ? '⚠ ALARM ARMED — DECAYING' : '✓ ALARM SILENCED', x, 516);
  ctx.fillStyle = DIM; ctx.font = '12px Arial';
  ctx.fillText('Drop all 4 targets to stop the decay.', x, 534);

  // Ball save / hurry-up status.
  ctx.fillStyle = CREAM; ctx.font = '13px Arial';
  if (S.time < S.ballSaveUntil) {
    ctx.fillText(`BALL SAVE  ${Math.ceil(S.ballSaveUntil - S.time)}s`, x, 562);
  }
  if (S.time < S.hurryUpUntil) {
    ctx.fillStyle = GOLD;
    ctx.fillText(`HURRY-UP  ${Math.ceil(S.hurryUpUntil - S.time)}s  —  AWARDS ×2`, x, 582);
  }
  if (S.time < S.tiltedUntil) {
    ctx.fillStyle = RED;
    ctx.fillText('TILT — FLIPPERS DEAD', x, 602);
  }
}

function drawRight(ctx, S) {
  const x = 778;
  ctx.textAlign = 'left';
  ctx.fillStyle = GOLD; ctx.font = 'bold 15px Arial';
  ctx.fillText('SPEND THE CRACK', x, 34);
  ctx.fillStyle = CREAM; ctx.font = '13px Arial';
  ctx.fillText('H  HURRY-UP — spend 50% · 20s ×2', x, 56);
  ctx.fillText('M  MYSTERY BOX — spend 20%', x, 76);
  ctx.fillText('GETAWAY — auto-spends 30% on drain', x, 96);
  ctx.fillStyle = DIM; ctx.font = '12px Arial';
  ctx.fillText('One vault. Four spenders. No free lunch.', x, 116);

  ctx.fillStyle = GOLD; ctx.font = 'bold 15px Arial';
  ctx.fillText('THE CUT', x, 150);
  ctx.fillStyle = CREAM; ctx.font = '13px Arial';
  const lit = ['V', 'A', 'U'].filter((k) => S.lanes[k]).length;
  ctx.fillText(`LANES LIT  ${lit}/3    SPINS  ${S.spinnerSpins}`, x, 172);
  ctx.fillStyle = CYAN;
  ctx.fillText(['V', 'A', 'U'].map((k) => (S.lanes[k] ? `●${k}` : `○${k}`)).join('  '), x, 192);

  ctx.fillStyle = GOLD; ctx.font = 'bold 15px Arial';
  ctx.fillText('HIGH SCORES', x, 226);
  ctx.font = '13px Arial';
  HIGH_SCORES.forEach((h, i) => {
    const you = S.score >= h.score && (i === 0 || S.score < HIGH_SCORES[i - 1].score);
    ctx.fillStyle = you ? GREEN : CREAM;
    ctx.fillText(`${i + 1}. ${h.name}`, x, 248 + i * 20);
    ctx.textAlign = 'right';
    ctx.fillText(fmt(h.score), x + 216, 248 + i * 20);
    ctx.textAlign = 'left';
    if (you) ctx.fillText('★ YOU', x + 78, 248 + i * 20);
  });
  const rank = highScoreRank(S.score);
  ctx.fillStyle = DIM; ctx.font = '12px Arial';
  ctx.fillText(rank <= 5 ? `You are ${rank} — chasing ${rank - 1}.` : 'You are 6th — chase the board.', x, 358);

  ctx.fillStyle = GOLD; ctx.font = 'bold 15px Arial';
  ctx.fillText('CONTROLS', x, 392);
  ctx.fillStyle = CREAM; ctx.font = '13px Arial';
  const controls = [
    'Z / ←  left flipper', '/ or .  right flipper',
    'SPACE  hold + release plunger', 'N  nudge (watch the tilt)',
    'H  hurry-up    M  mystery', 'P  proof screen',
  ];
  controls.forEach((c, i) => ctx.fillText(c, x, 414 + i * 20));

  ctx.fillStyle = DIM; ctx.font = '11px Arial';
  ctx.fillText('BEST-PINBALL-GAME-20261208-1600 · R58', x, 612);
}
