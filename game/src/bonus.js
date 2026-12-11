// bonus.js — the ball-end bonus countdown and the proof ledger.
// The panel's lines are the arithmetic: every line adds to the total,
// and the total is the score. Game over follows the last ball.
import {
  BALLS_PER_GAME, BONUS_PANEL_MS, BONUS_PER_CRACK, BONUS_PER_LANE,
  BONUS_PER_MISSION, BONUS_PER_TARGET, HIGH_SCORES,
} from './constants.js';
import { fmt } from './scoring.js';
import { missionsCompleted } from './missions.js';
import { createState, ledgerTotal, newBall } from './state.js';

export function startBonus(S) {
  const lanesLit = ['V', 'A', 'U'].filter((k) => S.lanes[k]).length;
  const targetsDown = S.targetsDown.filter(Boolean).length;
  const missions = missionsCompleted(S);
  const crack = Math.floor(S.crack);
  const lines = [
    { label: `LANES LIT ${lanesLit}/3`, value: lanesLit * BONUS_PER_LANE },
    { label: `TARGETS DOWN ${targetsDown}/4`, value: targetsDown * BONUS_PER_TARGET },
    { label: `MISSIONS ${missions}/6`, value: missions * BONUS_PER_MISSION },
    { label: `VAULT CRACK ${crack}%`, value: crack * BONUS_PER_CRACK },
  ];
  const base = lines.reduce((a, l) => a + l.value, 0);
  const total = base * S.multiplier;
  // Bonus is already multiplied: write it straight to the ledger, not
  // through award() (which would multiply a second time).
  S.ledger.BONUS = (S.ledger.BONUS || 0) + total;
  S.score = ledgerTotal(S);
  S.bonusInfo = { lines, base, mult: S.multiplier, total, score: S.score };
  S.phase = 'bonus';
  S.bonusUntil = S.time + BONUS_PANEL_MS / 1000;
  S.multiplier = 1;
}

export function endBonus(S) {
  S.bonusInfo = null;
  S.ballsLeft -= 1;
  if (S.ballsLeft <= 0) {
    S.phase = 'gameover';
    S.gameOverAt = S.time;
    return null; // game over; main.js restarts after a pause in demo
  }
  // Next ball: fresh features, the crack carries over — the heist continues.
  const next = createState();
  next.score = S.score;
  next.ledger = S.ledger;
  next.ballsLeft = S.ballsLeft;
  next.ballNumber = S.ballNumber + 1;
  next.crack = S.crack;
  next.vaultOpens = S.vaultOpens;
  next.missionsDone = S.missionsDone;
  next.bumperHits = S.bumperHits;
  next.rampHits = S.rampHits;
  next.laneHits = S.laneHits;
  next.targetHits = S.targetHits;
  next.spinnerSpins = S.spinnerSpins;
  next.ballsSaved = S.ballsSaved;
  next.longestBall = S.longestBall;
  next.demo = S.demo;
  next.rand = S.rand;
  next.input = S.input;
  next.flippers = S.flippers;
  return next;
}

export function highScoreRank(score) {
  const better = HIGH_SCORES.filter((h) => h.score > score).length;
  return better + 1; // 1..6; 6 means below the table
}

export function fmtScore(n) { return fmt(n); }
export { BALLS_PER_GAME };
