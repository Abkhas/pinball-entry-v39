// input.js — keyboard + mouse, merged into S.input. Any human input wakes
// the game out of the demo autopilot; ten idle seconds hand it back.
import { release, snap } from './flippers.js';
import { chargePlunger, releasePlunger, startCharge } from './plunger.js';
import { nudge } from './ballsave.js';
import { tryHurryUp, tryMystery } from './vault.js';

export function initInput(S) {
  S.input = {
    left: false, right: false, plunger: false,
    hurry: false, mystery: false, proof: false, nudge: null,
    _hurryPrev: false, _mysteryPrev: false, _proofPrev: false, _nudgePrev: false,
  };
}

export function bindInput(S) {
  const wake = () => { S.demo = false; S.demoIdle = 0; };
  const key = (e, down) => {
    wake();
    const inp = S.input;
    switch (e.code) {
      case 'ArrowLeft': case 'KeyZ': inp.left = down; break;
      case 'ArrowRight': case 'Slash': case 'Period': inp.right = down; break;
      case 'Space': inp.plunger = down; e.preventDefault(); break;
      case 'KeyN': if (down) inp.nudge = { dx: 0, dy: -60 }; break;
      case 'KeyH': inp.hurry = down; break;
      case 'KeyM': inp.mystery = down; break;
      case 'KeyP': inp.proof = down; break;
    }
  };
  window.addEventListener('keydown', (e) => key(e, true));
  window.addEventListener('keyup', (e) => key(e, false));
  const canvas = document.getElementById('game');
  canvas.addEventListener('mousedown', (e) => {
    wake();
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * (1024 / r.width);
    const y = (e.clientY - r.top) * (640 / r.height);
    if (x > 724 && y > 500) S.input.plunger = true;
    else if (x < 512) S.input.left = true;
    else S.input.right = true;
  });
  window.addEventListener('mouseup', () => {
    S.input.left = false; S.input.right = false; S.input.plunger = false;
  });
}

// Apply one frame of input: flippers, plunger, spenders, nudge, proof toggle.
export function applyInput(S, dt) {
  const inp = S.input;
  if (inp.left) snap(S, 'left'); else release(S, 'left');
  if (inp.right) snap(S, 'right'); else release(S, 'right');
  if (inp.plunger) { if (!S.plungerCharging) startCharge(S); }
  else if (S.plungerCharging) releasePlunger(S);
  chargePlunger(S, dt);
  if (inp.hurry && !inp._hurryPrev) tryHurryUp(S);
  if (inp.mystery && !inp._mysteryPrev) tryMystery(S, S.rand || Math.random);
  if (inp.proof && !inp._proofPrev) S.proofOpen = !S.proofOpen;
  if (inp.nudge && !inp._nudgePrev) nudge(S, inp.nudge.dx, inp.nudge.dy);
  inp._hurryPrev = inp.hurry;
  inp._mysteryPrev = inp.mystery;
  inp._proofPrev = inp.proof;
  inp._nudgePrev = !!inp.nudge;
  inp.nudge = null;
  inp.hurry = false;
  inp.mystery = false;
  inp.proof = false;
}
