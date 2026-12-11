// state.js — one game state object. Every award goes through the ledger,
// so the score on any screen is always the exact sum of its lines.
import { BALLS_PER_GAME, BALL_RADIUS, MISSIONS } from './constants.js';

export function createState() {
  return {
    time: 0, // game seconds, fixed-step accumulated
    phase: 'plunger', // plunger | play | bonus | gameover
    score: 0,
    ballNumber: 1,
    ballsLeft: BALLS_PER_GAME,
    multiplier: 1,
    rampCombo: 0,
    // The vault: the one contested resource (0..100).
    crack: 0,
    tumblers: 0, // ramp completions, 0..3 — the lock pips
    vaultOpens: 0,
    jackpotLit: false,
    hurryUpUntil: 0,
    getawayUsed: false,
    // Features.
    lanes: { V: false, A: false, U: false },
    targetsDown: [false, false, false, false],
    spinnerSpins: 0,
    bumperHits: 0,
    rampHits: 0,
    laneHits: 0,
    targetHits: 0,
    missionsDone: {}, // id -> true
    rampsDone: {}, // 'vault' | 'lava' -> true (this ball's tumbler run)
    // Balls (multiball = 2-3 live at once).
    balls: [newBall(739, 580)],
    ballSaveUntil: 0,
    ballsSaved: 0,
    longestBall: 0,
    ballStartTime: 0,
    // Plunger.
    plungerPower: 0,
    plungerCharging: false,
    launchedPower: 0,
    skillAwarded: false,
    // Nudge / tilt.
    tiltMeter: 0,
    tiltedUntil: 0,
    // Feedback.
    popups: [], // {x, y, text, born, color}
    banner: null, // {text, sub, until}
    // The proof ledger — score is always the sum of these lines.
    ledger: {
      BUMPERS: 0, RAMPS: 0, TARGETS: 0, LANES: 0, SPINNER: 0,
      SKILL: 0, JACKPOT: 0, MYSTERY: 0, BONUS: 0,
    },
    bonusInfo: null, // {lines: [{label, value}], total} while the panel shows
    bonusUntil: 0,
    demo: true, // attract autopilot until a human key lands
    demoIdle: 0,
    proofOpen: false, // player-toggled stats overlay (P)
    gameOverAt: 0,
  };
}

export function newBall(x, y) {
  return {
    x, y, vx: 0, vy: 0, r: BALL_RADIUS,
    onRamp: null, // {path, t} while guided along a ramp
    trail: [], // last positions, for the motion trail
    stuck: 0,
  };
}

export function missionsCompleted(S) {
  return MISSIONS.filter((m) => S.missionsDone[m.id]).length;
}

export function ledgerTotal(S) {
  return Object.values(S.ledger).reduce((a, b) => a + b, 0);
}
