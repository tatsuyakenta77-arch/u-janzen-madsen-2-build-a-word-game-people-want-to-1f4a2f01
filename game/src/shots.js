// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh world for a fixed number of steps, steered by a
// simple autopilot, so the frame is what a short game really looks like and
// the same seed always gives the same frame.

import { FIELD, STEP, TRAY } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 26;
/** The end scene plays well first, so its game-over screen carries a real score, then goes reckless. */
const END_GOOD_SECONDS = 20;
const END_LIMIT_SECONDS = 600;
/** How far ahead, in seconds, the autopilot looks for a wrong tile landing. */
const HORIZON = 0.5;
const SAMPLE = 0.05;
const DIRECTIONS = [-1, 0, 1];

/**
 * Of the three ways the tray could move, the one that gets closest to the
 * next letter the word needs without crossing a wrong tile's path. Each
 * direction is walked forward in small steps and a wrong tile landing on the
 * tray at any step costs far more than being far from the letter.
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
    let x = tray.x;
    let score = 0;
    let danger = 0;
    for (let t = SAMPLE; t <= HORIZON; t += SAMPLE) {
      x = Math.min(
        FIELD.width - tray.width,
        Math.max(0, tray.x + direction * TRAY.speed * t),
      );
      for (let index = 0; index < state.tiles.length; index += 1) {
        const tile = state.tiles[index];
        if (!tile.active || tile.letter === neededLetter) continue;
        const y = tile.y + tile.speed * t;
        const overlaps = tile.x < x + tray.width && tile.x + tile.size > x
          && y + tile.size > tray.y && y < tray.y + tray.height;
        if (overlaps) danger += 1;
      }
    }
    score = -Math.abs(x + tray.width / 2 - wantedX) - danger * 1000;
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
  for (let index = 0; index < limit / STEP; index += 1) {
    const good = name !== 'end' || index < END_GOOD_SECONDS / STEP;
    const needed = world.neededLetter();
    const direction = good ? autopilot(world.state, needed) : recklessPilot(world.state, needed);
    if (world.step(STEP, direction, null, false) & EVENT_OVER) break;
  }
  const over = world.state.hearts === 0;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
}
