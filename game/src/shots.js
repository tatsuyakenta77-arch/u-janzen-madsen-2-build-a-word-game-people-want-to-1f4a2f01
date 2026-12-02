// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh world for a fixed number of steps, steered by a
// simple autopilot, so the frame is what a short game really looks like and
// the same seed always gives the same frame.

import { FIELD, STEP, TRAY } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 26;
const END_LIMIT_SECONDS = 600;
/** How far ahead, in seconds, the autopilot looks for a wrong tile landing. */
const HORIZON = 0.45;
const DIRECTIONS = [-1, 0, 1];

/**
 * Of the three ways the tray could move, the one that gets closest to the
 * next letter the word needs without sitting under a wrong tile that is
 * about to land. A wrong tile about to land on a candidate spot costs far
 * more than being far from the letter.
 */
function autopilot(state, neededLetter) {
  const tray = state.tray;
  let target = null;
  for (let index = 0; index < state.tiles.length; index += 1) {
    const tile = state.tiles[index];
    if (!tile.active || tile.letter !== neededLetter) continue;
    if (target === null || tile.y > target.y) target = tile;
  }
  const wantedX = target === null ? FIELD.width / 2 : target.x + target.size / 2;
  let best = 0;
  let bestScore = -Infinity;
  for (const direction of DIRECTIONS) {
    const x = Math.min(
      FIELD.width - tray.width,
      Math.max(0, tray.x + direction * TRAY.speed * HORIZON),
    );
    let score = -Math.abs(x + tray.width / 2 - wantedX);
    for (let index = 0; index < state.tiles.length; index += 1) {
      const tile = state.tiles[index];
      if (!tile.active || tile.letter === neededLetter) continue;
      const landsSoon = tile.y + tile.size + tile.speed * HORIZON > tray.y;
      const overlaps = tile.x < x + tray.width && tile.x + tile.size > x;
      if (landsSoon && overlaps) score -= 1000;
    }
    if (score > bestScore) {
      bestScore = score;
      best = direction;
    }
  }
  return best;
}

/** The end scene's pilot: it chases the lowest wrong letter on purpose. */
function recklessPilot(state, neededLetter) {
  const tray = state.tray;
  let target = null;
  for (let index = 0; index < state.tiles.length; index += 1) {
    const tile = state.tiles[index];
    if (!tile.active || tile.letter === neededLetter) continue;
    if (target === null || tile.y > target.y) target = tile;
  }
  if (target === null) return 0;
  const centre = tray.x + tray.width / 2;
  const wanted = target.x + target.size / 2;
  return wanted > centre + 8 ? 1 : wanted < centre - 8 ? -1 : 0;
}

/**
 * Set `world` to the named scene (start, play or end; any other name is
 * start) and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) world.step(STEP, 0, null, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const limit = name === 'end' ? END_LIMIT_SECONDS : PLAY_SECONDS;
  const pilot = name === 'end' ? recklessPilot : autopilot;
  for (let index = 0; index < limit / STEP; index += 1) {
    const needed = world.neededLetter();
    if (world.step(STEP, pilot(world.state, needed), null, false) & EVENT_OVER) break;
  }
  const over = world.state.hearts === 0;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
}
