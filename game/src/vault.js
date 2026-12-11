// vault.js — the ONE contested resource. Bumpers, ramps, targets, lanes and
// the spinner all build VAULT CRACK. The jackpot, hurry-up, mystery box and
// getaway all spend it. The standing alarm drains it. Nothing else pays.
import {
  ALARM_DECAY_PER_SEC, GETAWAY_COST, HURRY_UP_COST, HURRY_UP_SECONDS,
  JACKPOT_BASE, MYSTERY_COST, MYSTERY_VALUE, TUMBLERS_NEEDED,
  VAULT_MAX, VAULT_OPEN_AT, VAULT_RESET_AFTER_OPEN,
} from './constants.js';
import { award } from './scoring.js';
import { newBall } from './state.js';

export function addCrack(S, n) {
  S.crack = Math.min(VAULT_MAX, S.crack + n);
  if (S.crack >= VAULT_OPEN_AT) openVault(S);
}

export function spendCrack(S, n) {
  S.crack = Math.max(0, S.crack - n);
}

// The vault opens: jackpot pays, the heist crew arrives (multiball), the
// crack falls back so the fight starts again.
export function openVault(S) {
  S.vaultOpens += 1;
  S.jackpotLit = false;
  award(S, 'JACKPOT', JACKPOT_BASE);
  S.missionsDone.vault = true;
  S.tumblers = 0;
  S.rampsDone = {};
  S.crack = VAULT_RESET_AFTER_OPEN;
  showBanner(S, 'VAULT OPEN', `JACKPOT ${(JACKPOT_BASE * S.multiplier).toLocaleString('en-US')} — CREW IN`);
  // The crew: extra balls drop in from the plunger lane, capped at 3 live.
  for (let i = 0; i < 2 && S.balls.length < 3; i++) {
    const b = newBall(739, 300 - i * 40);
    b.vy = -1250;
    b.vx = 0;
    S.balls.push(b);
  }
  if (S.phase === 'plunger') S.phase = 'play';
}

// Hurry-up: spend half the crack for 20 seconds of double awards.
export function tryHurryUp(S) {
  if (S.crack < HURRY_UP_COST) return false;
  if (S.time < S.hurryUpUntil) return false;
  if (S.phase !== 'play') return false;
  spendCrack(S, HURRY_UP_COST);
  S.hurryUpUntil = S.time + HURRY_UP_SECONDS;
  showBanner(S, 'HURRY-UP', 'ALL AWARDS ×2 FOR 20s');
  return true;
}

// Mystery safe-deposit box: spend crack for a sealed award.
export function tryMystery(S, rand) {
  if (S.crack < MYSTERY_COST) return false;
  if (S.phase !== 'play') return false;
  spendCrack(S, MYSTERY_COST);
  const roll = rand();
  if (roll < 0.55) {
    award(S, 'MYSTERY', MYSTERY_VALUE);
    showBanner(S, 'SAFE-DEPOSIT', `+${(MYSTERY_VALUE * S.multiplier).toLocaleString('en-US')}`);
  } else if (roll < 0.8) {
    S.multiplier = Math.min(5, S.multiplier + 1);
    showBanner(S, 'SAFE-DEPOSIT', `MULTIPLIER ×${S.multiplier}`);
  } else {
    S.ballsLeft += 1;
    showBanner(S, 'SAFE-DEPOSIT', 'EXTRA BALL');
  }
  return true;
}

// Getaway driver: a draining ball is rescued, at the crack's expense.
export function tryGetaway(S) {
  if (S.getawayUsed) return false;
  if (S.crack < GETAWAY_COST) return false;
  spendCrack(S, GETAWAY_COST);
  S.getawayUsed = true;
  S.ballsSaved += 1;
  return true;
}

// The alarm eats the crack while any drop target still stands.
export function tickAlarm(S, dt) {
  const armed = S.targetsDown.some((d) => !d);
  if (armed && S.phase === 'play') {
    S.crack = Math.max(0, S.crack - ALARM_DECAY_PER_SEC * dt);
  }
}

export function showBanner(S, text, sub) {
  S.banner = { text, sub: sub || '', until: S.time + 2.6 };
}
