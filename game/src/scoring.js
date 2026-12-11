// scoring.js — every point on the table passes through award(), so the
// ledger, the score and the proof screen can never disagree.
import { ledgerTotal } from './state.js';

export function hurryUpActive(S) {
  return S.time < S.hurryUpUntil;
}

// Award base points: multiplied by the ladder, doubled in a hurry-up, and
// written to the ledger under its category. Returns the points actually paid.
export function award(S, category, base, x, y) {
  let value = base * S.multiplier;
  if (hurryUpActive(S)) value *= 2;
  S.ledger[category] = (S.ledger[category] || 0) + value;
  S.score = ledgerTotal(S);
  if (x !== undefined) {
    S.popups.push({ x, y, text: `+${value.toLocaleString('en-US')}`, born: S.time, color: '#ffd76a' });
    if (S.popups.length > 12) S.popups.shift();
  }
  return value;
}

export function popup(S, x, y, text, color) {
  S.popups.push({ x, y, text, born: S.time, color: color || '#ffffff' });
  if (S.popups.length > 12) S.popups.shift();
}

export function fmt(n) {
  return n.toLocaleString('en-US');
}
