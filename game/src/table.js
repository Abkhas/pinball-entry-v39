// table.js — the playfield layout: walls, bumpers, ramps, targets, lanes.
// One source of truth for geometry; physics and render both read it.

// Wall segments: [x1, y1, x2, y2]. The arch is an ellipse over the top.
function archWalls() {
  const pts = [];
  const cx = 512, cy = 130, rx = 242, ry = 120;
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI + (i / 12) * Math.PI;
    pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  const segs = [];
  for (let i = 0; i < pts.length - 1; i++) segs.push([...pts[i], ...pts[i + 1]]);
  return segs;
}

export const WALLS = [
  ...archWalls(),
  // Left + right outer walls down to the slings.
  [270, 130, 270, 545],
  [754, 130, 754, 545],
  // Plunger lane divider (ball launches up the right lane).
  [724, 140, 724, 545],
  // Outlane dividers — balls left of these fall straight to the drain.
  [338, 470, 338, 590],
  [686, 470, 686, 590],
  // Inlane guides feeding the flippers — each meets its flipper arm
  // mid-slope, so a ball rolls onto the flipper and never parks on a shelf.
  [338, 590, 420, 601],
  [686, 590, 604, 601],
  // Sling faces above the flippers.
  [345, 505, 400, 555],
  [679, 505, 624, 555],
];

// SAFE DIALS — the three pop bumpers that feed the combination.
export const BUMPERS = [
  { x: 400, y: 215, r: 20, flash: 0 },
  { x: 512, y: 175, r: 20, flash: 0 },
  { x: 624, y: 215, r: 20, flash: 0 },
];

// TUMBLER RAMPS — drawn paths, not flat rectangles. Mouth, path points, exit.
export const RAMPS = [
  {
    id: 'vault', name: 'VAULT RAMP', value: 2500,
    mouth: { x: 300, y: 340, r: 26 },
    path: [[300, 340], [288, 255], [330, 165], [430, 108], [560, 95], [690, 140], [712, 205]],
    exitV: [-60, 380],
  },
  {
    id: 'lava', name: 'LAVA RAMP', value: 2500,
    mouth: { x: 724, y: 360, r: 26 },
    path: [[724, 360], [732, 270], [700, 180], [600, 118], [480, 103], [360, 140], [328, 212]],
    exitV: [60, 380],
  },
];

// ALARM — the drop-target bank. Each down target disarms one alarm segment.
export const TARGETS = [
  { x: 440, y: 330, w: 44, h: 16 },
  { x: 492, y: 330, w: 44, h: 16 },
  { x: 544, y: 330, w: 44, h: 16 },
  { x: 596, y: 330, w: 44, h: 16 },
];

// CUT lanes — the top rollovers V-A-U.
export const LANES = [
  { id: 'V', x: 380, y: 122, r: 11 },
  { id: 'A', x: 512, y: 100, r: 11 },
  { id: 'U', x: 644, y: 122, r: 11 },
];

// The spinner gate on the right lane.
export const SPINNER = { x: 700, y: 380, top: 380, bottom: 432, spin: 0 };

// Point on a polyline path at t in [0,1] (piecewise linear).
export function pathPoint(path, t) {
  const total = path.length - 1;
  const f = Math.max(0, Math.min(1, t)) * total;
  const i = Math.min(total - 1, Math.floor(f));
  const u = f - i;
  const a = path[i], b = path[i + 1];
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
}
