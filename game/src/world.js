// Spellfall's rules and state, with no drawing and no browser in it: the
// falling letter tiles, the tray, the word being spelled, score, combo, hearts
// and level. step() advances one fixed step and returns what happened as bit
// flags, so the caller can react without the world knowing about screens or
// sound. Nothing here allocates after createWorld returns.

import { FIELD, FX, HEARTS, SCORE, TILE, TRAY } from './config.js';
import { pickWord, randomLetter } from './words.js';

export const EVENT_CAUGHT = 1;
export const EVENT_WRONG = 2;
export const EVENT_WORD = 4;
export const EVENT_OVER = 8;

/** How many falling tiles can exist at once; the pool is allocated once. */
const POOL_SIZE = 48;

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function createWorld(random) {
  const tray = {
    x: (FIELD.width - TRAY.width) / 2,
    y: FIELD.groundY - TRAY.height - 4,
    width: TRAY.width,
    height: TRAY.height,
  };
  const tiles = [];
  for (let index = 0; index < POOL_SIZE; index += 1) {
    tiles.push({ active: false, letter: 'A', x: 0, y: 0, size: TILE.size, width: TILE.size, height: TILE.size, speed: 0 });
  }
  const state = {
    tray,
    tiles,
    word: '',
    clue: '',
    filled: 0,
    score: 0,
    combo: 0,
    bestCombo: 0,
    hearts: HEARTS,
    level: 1,
    wordsDone: 0,
    elapsed: 0,
    spawnTimer: 0,
    spawnCount: 0,
    pop: null,
    shake: 0,
    usedWords: new Set(),
  };

  function nextWord() {
    const entry = pickWord(random, state.level, state.usedWords);
    state.usedWords.add(entry.word);
    state.word = entry.word;
    state.clue = entry.clue;
    state.filled = 0;
  }

  function reset() {
    tray.x = (FIELD.width - TRAY.width) / 2;
    for (const tile of tiles) tile.active = false;
    state.score = 0;
    state.combo = 0;
    state.bestCombo = 0;
    state.hearts = HEARTS;
    state.level = 1;
    state.wordsDone = 0;
    state.elapsed = 0;
    state.spawnTimer = TILE.spawnInterval;
    state.spawnCount = 0;
    state.pop = null;
    state.shake = 0;
    state.usedWords = new Set();
    nextWord();
  }

  function freeTile() {
    for (let index = 0; index < tiles.length; index += 1) {
      if (!tiles[index].active) return tiles[index];
    }
    return null;
  }

  /** The next letter the word needs, or null once the word is complete. */
  function neededLetter() {
    return state.filled < state.word.length ? state.word[state.filled] : null;
  }

  function spawnInterval() {
    return Math.max(
      TILE.minSpawnInterval,
      TILE.spawnInterval * TILE.spawnScale ** (state.level - 1),
    );
  }

  function tileSpeed() {
    return Math.min(TILE.maxSpeed, TILE.baseSpeed + TILE.speedPerLevel * (state.level - 1));
  }

  function spawnTile() {
    const tile = freeTile();
    if (tile === null) return;
    state.spawnCount += 1;
    const needed = neededLetter();
    let letter;
    if (needed !== null && state.spawnCount % TILE.neededEvery === 0) {
      // A guaranteed catch: the letter the word needs next.
      letter = needed;
    } else if (needed !== null && random() < 0.25) {
      // A tempting near-miss: another letter of this word, out of order.
      const others = state.word.split('').filter((c) => c !== needed);
      letter = others.length > 0 ? others[Math.floor(random() * others.length)] : randomLetter(random, needed);
    } else {
      letter = randomLetter(random, needed);
    }
    tile.active = true;
    tile.letter = letter;
    tile.size = TILE.size;
    tile.width = TILE.size;
    tile.height = TILE.size;
    tile.x = random() * (FIELD.width - tile.size);
    tile.y = -tile.size;
    tile.speed = tileSpeed() * (0.9 + random() * 0.2);
  }

  function catchTile(tile) {
    const needed = neededLetter();
    tile.active = false;
    if (needed !== null && tile.letter === needed) {
      state.combo += 1;
      if (state.combo > state.bestCombo) state.bestCombo = state.combo;
      const points = SCORE.letter * Math.min(state.combo, SCORE.comboCap);
      state.score += points;
      state.filled += 1;
      state.pop = { letter: tile.letter, x: tile.x + tile.size / 2, y: tile.y, t: FX.popSeconds, good: true };
      return EVENT_CAUGHT;
    }
    state.combo = 0;
    state.hearts -= 1;
    state.shake = FX.shakeSeconds;
    state.pop = { letter: tile.letter, x: tile.x + tile.size / 2, y: tile.y, t: FX.popSeconds, good: false };
    return EVENT_WRONG;
  }

  function completeWord() {
    const bonus = SCORE.wordBase + SCORE.wordPerLetter * state.word.length;
    state.score += bonus;
    state.wordsDone += 1;
    state.level = state.wordsDone + 1;
    nextWord();
    return EVENT_WORD;
  }

  /**
   * One fixed step. `direction` is -1, 0 or 1 (left, still, right);
   * `pointerX` steers the tray toward an x in field coordinates, or null.
   * With `harmless` set (the title screen's backdrop) letters fall but nothing
   * is caught and nothing scores.
   */
  function step(dt, direction, pointerX, harmless) {
    let events = 0;
    state.elapsed += dt;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt);
    if (state.pop !== null) {
      state.pop.t -= dt;
      if (state.pop.t <= 0) state.pop = null;
    }

    if (pointerX !== null && pointerX !== undefined) {
      const target = Math.min(FIELD.width - tray.width, Math.max(0, pointerX - tray.width / 2));
      const delta = target - tray.x;
      const maxMove = TRAY.speed * 1.6 * dt;
      tray.x += Math.max(-maxMove, Math.min(maxMove, delta));
    } else {
      tray.x = Math.min(FIELD.width - tray.width, Math.max(0, tray.x + direction * TRAY.speed * dt));
    }

    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      spawnTile();
      state.spawnTimer += spawnInterval();
    }

    for (let index = 0; index < tiles.length; index += 1) {
      const tile = tiles[index];
      if (!tile.active) continue;
      tile.y += tile.speed * dt;
      if (tile.y > FIELD.groundY) {
        tile.active = false;
        continue;
      }
      if (harmless || !overlaps(tile, tray)) continue;
      events |= catchTile(tile);
      if (events & EVENT_WRONG && state.hearts === 0) {
        events |= EVENT_OVER;
        break;
      }
      if (events & EVENT_CAUGHT && state.filled >= state.word.length) {
        events |= completeWord();
      }
    }
    return events;
  }

  reset();
  return { state, reset, step, neededLetter };
}
