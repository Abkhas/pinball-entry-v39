// missions.js — the six heist jobs. Each one is earned by playing a named
// feature, and each completion lights its insert on the left rail.
import { MISSIONS } from './constants.js';
import { showBanner } from './vault.js';

export function checkMissions(S) {
  const done = (id) => {
    if (S.missionsDone[id]) return;
    S.missionsDone[id] = true;
    const m = MISSIONS.find((x) => x.id === id);
    showBanner(S, 'MISSION DONE', m.name);
  };
  if (S.lanes.V && S.lanes.A && S.lanes.U) done('case');
  if (S.bumperHits >= 20) done('dial');
  if (S.targetsDown.every(Boolean)) done('alarm');
  if (S.spinnerSpins >= 10) done('glass');
  if (S.rampsDone.vault && S.rampsDone.lava) done('tumblers');
  if (S.vaultOpens >= 1) done('vault');
}

export function missionsCompleted(S) {
  return MISSIONS.filter((m) => S.missionsDone[m.id]).length;
}
