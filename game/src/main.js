// main.js — boot, the fixed-step loop, and the wiring. One rAF frame is
// exactly one 1/60s step, so the demo game plays the same story every load.
import { DEMO_SEED } from './constants.js';
import { mulberry32 } from './rng.js';
import { createState, ledgerTotal } from './state.js';
import { initFlippers } from './flippers.js';
import { applyInput, bindInput, initInput } from './input.js';
import { demoStep } from './demo.js';
import { stepPhysics } from './physics.js';
import { tickBumpers } from './bumpers.js';
import { tickSpinner } from './targets.js';
import { tickAlarm } from './vault.js';
import { tickTilt } from './ballsave.js';
import { checkMissions } from './missions.js';
import { checkSkillShot } from './plunger.js';
import { endBonus } from './bonus.js';
import { renderTable } from './render-table.js';
import { renderHud } from './render-hud.js';
import { renderProof } from './render-proof.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const DT = 1 / 60;

let S = freshGame(null);

function freshGame(prev) {
  const next = createState();
  next.rand = prev && prev.rand ? prev.rand : mulberry32(DEMO_SEED);
  next.demo = true;
  initInput(next);
  initFlippers(next);
  return next;
}

bindInput(S);

function step(dt) {
  S.time += dt;
  if (!S.demo) {
    S.demoIdle += dt;
    if (S.demoIdle > 10) S.demo = true;
  }
  if (S.demo) demoStep(S, dt);
  applyInput(S, dt);

  if (S.phase === 'plunger' || S.phase === 'play') {
    stepPhysics(S, dt);
    for (const ball of S.balls) checkSkillShot(S, ball);
    tickAlarm(S, dt);
    tickTilt(S, dt);
    tickBumpers(dt);
    tickSpinner(dt);
    checkMissions(S);
    S.popups = S.popups.filter((p) => S.time - p.born < 1.2);
  }
  if (S.phase === 'bonus' && S.time >= S.bonusUntil) {
    const next = endBonus(S);
    if (next) S = next;
  }
  if (S.phase === 'gameover' && S.demo && S.time > S.gameOverAt + 6) {
    S = freshGame(S);
  }
}

function render() {
  ctx.clearRect(0, 0, 1024, 640);
  renderTable(ctx, S);
  renderHud(ctx, S);
  renderProof(ctx, S);
  // Status line for headless probing: score, ball, phase, crack, ledger check.
  const ok = ledgerTotal(S) === S.score ? 1 : 0;
  const b0 = S.balls[0] ? `${Math.round(S.balls[0].x)},${Math.round(S.balls[0].y)},${Math.round(S.balls[0].vx)},${Math.round(S.balls[0].vy)}` : 'none';
  document.title = `STR t=${S.time.toFixed(1)} score=${S.score} ball=${S.ballNumber} phase=${S.phase} crack=${Math.floor(S.crack)} mult=${S.multiplier} balls=${S.balls.length} ledger=${ok} tumblers=${S.tumblers} missions=${Object.keys(S.missionsDone).length} b0=${b0}`;
  const status = document.getElementById('status');
  if (status) status.textContent = document.title;
}

function frame() {
  try {
    step(DT);
  } catch (err) {
    console.error('frame error:', err);
  }
  render();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
