// The puzzles and their rules. No drawing in here either.
import { isDay, spinFor } from './planet.js';

export const DAY_LENGTH = 240;        // seconds for one full turn of the asteroid
export const SECONDS_PER_TILE = 0.9;

// Each level teaches one idea. Numbers are tile ids.
//   holes    never passable
//   hatches  cover a hole; shut in sunlight so you can cross, hanging open in the dark
//   look     tile you face at the start
//   clock    [tile, angle]: the local time at that tile when the level starts
//            (-90 sunrise, 0 noon, 90 sunset, in degrees)
export const LEVELS = [
  {
    name: 'The far side',
    intro: 'Hatches ring the rocket. They shut in sunlight and hang open in the dark.',
    hint: 'It isn’t the same time everywhere. Somewhere on this asteroid the sun is already up.',
    start: 2, look: 8, rocket: 8,
    hatches: [17, 19, 21, 23, 26],
    holes: [7, 10, 13, 15, 22, 25, 30],
    clock: [8, -122],
  },
  {
    name: 'Stepping light',
    intro: 'Three hatches in a row, and they’re never all shut at once.',
    hint: 'You can wait on a shut hatch. Move on before the sun leaves it.',
    start: 3, look: 18, rocket: 0,
    hatches: [18, 1, 13],
    holes: [7, 12, 14, 15, 16, 17, 19],
    clock: [18, -30],
  },
  {
    name: 'Two bridges',
    intro: 'One bridge over the top, one underneath. Only one of them can be crossed.',
    hint: 'Sunrise only travels one way round. Take the bridge that goes the same way.',
    start: 24, look: 11, rocket: 14,
    hatches: [18, 1, 13, 10, 25, 4],
    holes: [3, 5, 6, 7, 8, 9, 12, 15, 16, 17, 19, 20, 23, 26, 27, 28, 29, 30],
    clock: [24, -39],
  },
];

export const startSpin = (level, tiles) =>
  spinFor(tiles[level.clock[0]].centre, level.clock[1] * Math.PI / 180);

export const kindOf = (level, id) =>
  level.holes.includes(id) ? 'hole' :
  level.hatches.includes(id) ? 'hatch' :
  id === level.rocket ? 'rocket' : 'ground';

// Will this tile hold you right now?
export function isSolid(level, tiles, id, spin) {
  const kind = kindOf(level, id);
  if (kind === 'hole') return false;
  if (kind === 'hatch') return isDay(tiles[id].centre, spin);
  return true;
}
