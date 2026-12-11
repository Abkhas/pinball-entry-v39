// modes.js — the lock pipeline: every ramp completion cracks one tumbler.
// Three tumblers primed means the vault is one push away from opening.
import { TUMBLERS_NEEDED } from './constants.js';
import { addCrack, showBanner } from './vault.js';

export function tumblerCracked(S) {
  S.tumblers = Math.min(TUMBLERS_NEEDED, S.tumblers + 1);
  if (S.tumblers >= TUMBLERS_NEEDED) {
    showBanner(S, 'TUMBLERS 3/3', 'VAULT PRIMED — CRACK IT OPEN');
    addCrack(S, 20);
  }
}

export function multiballActive(S) {
  return S.balls.length > 1;
}
