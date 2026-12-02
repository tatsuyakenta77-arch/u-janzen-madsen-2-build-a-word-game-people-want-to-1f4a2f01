// Spellfall — every tuning number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to
// the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 660 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** The tray the player steers along the bottom to catch letters. */
export const TRAY = {
  width: 132,
  height: 30,
  speed: 620,
};

/** Hearts: one is lost for every wrong letter caught. */
export const HEARTS = 3;

/** Falling letter tiles. Speeds grow with the level. */
export const TILE = {
  size: 56,
  baseSpeed: 165,
  speedPerLevel: 16,
  maxSpeed: 420,
  /** Seconds between spawns at level 1; shrinks as levels rise. */
  spawnInterval: 0.95,
  spawnScale: 0.94,
  minSpawnInterval: 0.45,
  /** Every Nth spawn is guaranteed to be the next letter the word needs. */
  neededEvery: 3,
};

/** Points for catching the next letter the word needs. */
export const SCORE = {
  letter: 10,
  wordBase: 50,
  wordPerLetter: 10,
  /** Combo multiplier caps here (x5). */
  comboCap: 5,
};

/** Seconds a caught-letter pop and a wrong-catch shake last. */
export const FX = {
  popSeconds: 0.35,
  shakeSeconds: 0.3,
  shakePixels: 7,
};

/** How many words a level lasts before the rain gets faster. */
export const LEVEL = { wordsPerLevel: 1 };

export const PALETTE = {
  backdrop: '#f7ead7',
  sky: '#fdf6e9',
  ground: '#e8d5b5',
  tray: '#8a5a2b',
  trayRim: '#6b4420',
  tile: '#fffdf6',
  tileEdge: '#2b2118',
  tileLetter: '#2b2118',
  neededGlow: '#e8a100',
  wrongFlash: '#d64541',
  goodFlash: '#2e9e5b',
  text: '#2b2118',
  muted: '#7a6a55',
  accent: '#e8a100',
  panel: '#fffdf6',
  slotEmpty: '#d9c8a8',
  slotFilled: '#2e9e5b',
  heart: '#d64541',
  heartLost: '#cbb9a0',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'spellfall.best';
