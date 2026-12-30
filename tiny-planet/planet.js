// The rules of the planet. No drawing in here, so it can be tested on its own.
// Vectors are plain [x, y, z] arrays. The planet spins around the y axis and
// the sun sits still, far away along +x.

const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const scale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const sub = (a, b) => add(a, scale(b, -1));
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = a => scale(a, 1 / Math.hypot(...a));

// A football is an icosahedron with its 12 points cut off: each point leaves a
// pentagon, each of the 20 triangles becomes a hexagon.
export function makeTiles() {
  const phi = (1 + Math.sqrt(5)) / 2;
  const points = [];
  for (const s of [1, -1]) for (const t of [phi, -phi]) {
    points.push([0, s, t], [s, t, 0], [t, 0, s]);
  }
  const touching = (a, b) => Math.abs(Math.hypot(...sub(a, b)) - 2) < 1e-6;
  const third = (a, b) => unit(add(scale(a, 2 / 3), scale(b, 1 / 3)));

  const tiles = [];
  for (const p of points) {
    const corners = points.filter(q => touching(p, q)).map(q => third(p, q));
    tiles.push({ kind: 'pentagon', centre: unit(p), corners });
  }
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++) {
    const [a, b, c] = [points[i], points[j], points[k]];
    if (!touching(a, b) || !touching(b, c) || !touching(a, c)) continue;
    const corners = [third(a, b), third(b, a), third(b, c), third(c, b), third(c, a), third(a, c)];
    tiles.push({ kind: 'hexagon', centre: unit(add(add(a, b), c)), corners });
  }

  const same = (a, b) => Math.hypot(...sub(a, b)) < 1e-6;
  tiles.forEach((tile, id) => {
    tile.id = id;
    // Put the corners in order, anticlockwise seen from outside.
    const x = unit(sub(tile.corners[0], scale(tile.centre, dot(tile.corners[0], tile.centre))));
    const y = cross(tile.centre, x);
    const angle = c => Math.atan2(dot(c, y), dot(c, x));
    tile.corners.sort((a, b) => angle(a) - angle(b));
    // Tiles are neighbours when they share an edge, which means two corners.
    tile.neighbours = tiles
      .map((other, otherId) => ({ other, otherId }))
      .filter(({ other }) => other !== tile &&
        tile.corners.filter(c => other.corners.some(d => same(c, d))).length === 2)
      .map(({ otherId }) => otherId);
  });
  return tiles;
}

// Shortest walk between two tiles, not including the one you start on. Only passes
// through tiles that `allowed` accepts. Returns null if there is no way.
export function findPath(tiles, from, to, allowed = () => true) {
  const cameFrom = new Map([[from, null]]);
  const queue = [from];
  while (queue.length) {
    const id = queue.shift();
    if (id === to) break;
    for (const next of tiles[id].neighbours) {
      if (!cameFrom.has(next) && (next === to || allowed(next))) { cameFrom.set(next, id); queue.push(next); }
    }
  }
  if (!cameFrom.has(to)) return null;
  const path = [];
  for (let id = to; id !== from; id = cameFrom.get(id)) path.unshift(id);
  return path;
}

const TURN = Math.PI * 2;
const wrap = a => a - TURN * Math.floor((a + Math.PI) / TURN); // into -PI..PI

// Local solar time as an angle: -PI/2 sunrise, 0 noon, PI/2 sunset.
export function solarAngle(position, spin) {
  return wrap(spin - Math.atan2(position[2], position[0]));
}

// How directly a place faces the sun: 1 overhead, 0 on the horizon, below 0 night.
export function sunlight(position, spin) {
  return Math.hypot(position[0], position[2]) * Math.cos(solarAngle(position, spin));
}

export const isDay = (position, spin) => sunlight(position, spin) > 0;

// Seconds until day turns to night (or night to day) if you stand still.
export function secondsToChange(position, spin, dayLength) {
  const target = isDay(position, spin) ? Math.PI / 2 : -Math.PI / 2;
  const left = (target - solarAngle(position, spin) + TURN) % TURN;
  return left / TURN * dayLength;
}

// The spin that puts a place at a given local solar time.
export function spinFor(position, angle) {
  return Math.atan2(position[2], position[0]) + angle;
}
