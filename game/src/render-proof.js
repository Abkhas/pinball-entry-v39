// render-proof.js — the proof screen: ball-end bonus panel, the P-key stats
// overlay, and the game-over panel. Every line adds to the total shown.
import { HIGH_SCORES } from './constants.js';
import { highScoreRank } from './bonus.js';
import { missionsCompleted } from './missions.js';
import { fmt, } from './scoring.js';
import { ledgerTotal } from './state.js';

const GOLD = '#ffd76a', CREAM = '#f2e8c9', DIM = '#8fa8b5', GREEN = '#37e08b';

export function renderProof(ctx, S) {
  if (S.phase === 'bonus' && S.bonusInfo) drawBonusPanel(ctx, S);
  else if (S.phase === 'gameover') drawGameOver(ctx, S);
  else if (S.proofOpen) drawStatsPanel(ctx, S);
}

function panel(ctx, title) {
  ctx.fillStyle = 'rgba(6,10,14,0.88)';
  ctx.fillRect(0, 0, 1024, 640);
  ctx.fillStyle = '#101c26';
  ctx.fillRect(212, 52, 600, 536);
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
  ctx.strokeRect(212, 52, 600, 536);
  ctx.fillStyle = GOLD; ctx.font = 'bold 30px Arial'; ctx.textAlign = 'center';
  ctx.fillText(title, 512, 100);
}

function ledgerRows(ctx, S, y0) {
  const rows = [
    ['BUMPERS — SAFE DIALS', S.ledger.BUMPERS],
    ['RAMPS — TUMBLERS', S.ledger.RAMPS],
    ['TARGETS — ALARM', S.ledger.TARGETS],
    ['LANES — THE CUT', S.ledger.LANES],
    ['SPINNER — GLASS', S.ledger.SPINNER],
    ['SKILL SHOTS', S.ledger.SKILL],
    ['JACKPOT — THE VAULT', S.ledger.JACKPOT],
    ['MYSTERY BOXES', S.ledger.MYSTERY],
    ['BONUS COUNTDOWN', S.ledger.BONUS],
  ];
  ctx.font = '16px Arial';
  rows.forEach(([label, value], i) => {
    const y = y0 + i * 26;
    ctx.textAlign = 'left'; ctx.fillStyle = CREAM;
    ctx.fillText(label, 252, y);
    ctx.textAlign = 'right'; ctx.fillStyle = value > 0 ? GOLD : DIM;
    ctx.fillText(fmt(value), 772, y);
  });
  return y0 + rows.length * 26;
}

function totalLine(ctx, S, y) {
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(252, y); ctx.lineTo(772, y); ctx.stroke();
  ctx.textAlign = 'left'; ctx.fillStyle = GOLD; ctx.font = 'bold 22px Arial';
  ctx.fillText('TOTAL SCORE', 252, y + 32);
  ctx.textAlign = 'right';
  ctx.fillText(fmt(S.score), 772, y + 32);
}

function drawBonusPanel(ctx, S) {
  const info = S.bonusInfo;
  panel(ctx, `BALL ${S.ballNumber} — BONUS COUNT`);
  ctx.textAlign = 'center';
  ctx.fillStyle = CREAM; ctx.font = '16px Arial';
  ctx.fillText('The vault crack, the lanes, the targets, the missions — counted.', 512, 128);
  let y = 168;
  ctx.font = '16px Arial';
  for (const line of info.lines) {
    ctx.textAlign = 'left'; ctx.fillStyle = CREAM;
    ctx.fillText(line.label, 252, y);
    ctx.textAlign = 'right'; ctx.fillStyle = GOLD;
    ctx.fillText(fmt(line.value), 772, y);
    y += 26;
  }
  ctx.textAlign = 'left'; ctx.fillStyle = DIM;
  ctx.fillText('SUBTOTAL', 252, y);
  ctx.textAlign = 'right'; ctx.fillStyle = CREAM;
  ctx.fillText(fmt(info.base), 772, y);
  y += 26;
  ctx.textAlign = 'left'; ctx.fillStyle = DIM;
  ctx.fillText(`× MULTIPLIER ${info.mult}`, 252, y);
  ctx.textAlign = 'right'; ctx.fillStyle = GOLD; ctx.font = 'bold 18px Arial';
  ctx.fillText(`BONUS  ${fmt(info.total)}`, 772, y);
  y += 44;
  totalLine(ctx, S, y);
  const rank = highScoreRank(S.score);
  ctx.textAlign = 'center'; ctx.fillStyle = rank <= 5 ? GREEN : CREAM;
  ctx.font = 'bold 17px Arial';
  const chase = rank <= 5
    ? (rank === 1 ? 'YOU LEAD THE BOARD' : `YOU ARE ${rank} — CHASING ${rank - 1}: ${HIGH_SCORES[rank - 2].name} ${fmt(HIGH_SCORES[rank - 2].score)}`)
    : 'YOU ARE 6th — CHASE THE BOARD';
  ctx.fillText(chase, 512, y + 76);
}

function drawStatsPanel(ctx, S) {
  panel(ctx, 'THE STRONGROOM — PROOF');
  ctx.textAlign = 'center';
  ctx.fillStyle = CREAM; ctx.font = '16px Arial';
  ctx.fillText(`BALL ${S.ballNumber}/3   ·   MISSIONS ${missionsCompleted(S)}/6   ·   VAULT CRACK ${Math.floor(S.crack)}%`, 512, 128);
  const y = ledgerRows(ctx, S, 168);
  totalLine(ctx, S, y + 8);
  ctx.textAlign = 'center'; ctx.fillStyle = DIM; ctx.font = '14px Arial';
  ctx.fillText(`RAMP HITS ${S.rampHits} · BUMPER HITS ${S.bumperHits} · SPINS ${S.spinnerSpins} · BALLS SAVED ${S.ballsSaved} · LONGEST BALL ${Math.round(S.longestBall)}s`, 512, y + 76);
  ctx.fillText('P — CLOSE   ·   Every line above adds to the total.', 512, y + 100);
}

function drawGameOver(ctx, S) {
  panel(ctx, 'GAME OVER — THE HEIST ENDS');
  const y = ledgerRows(ctx, S, 150);
  totalLine(ctx, S, y + 8);
  const rank = highScoreRank(S.score);
  ctx.textAlign = 'center'; ctx.fillStyle = rank <= 5 ? GREEN : CREAM;
  ctx.font = 'bold 18px Arial';
  ctx.fillText(rank <= 5 ? `FINAL RANK ${rank} — ON THE BOARD` : 'FINAL — OFF THE BOARD, SO CLOSE', 512, y + 76);
  ctx.fillStyle = DIM; ctx.font = '15px Arial';
  ctx.fillText(`VAULTS OPENED ${S.vaultOpens} · MISSIONS ${missionsCompleted(S)}/6 · BALLS SAVED ${S.ballsSaved}`, 512, y + 104);
}
