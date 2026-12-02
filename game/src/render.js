// Drawing only: the world's state and the current screen in, pixels out. The
// 1280x720 playfield is scaled to fit the window and centred, the margin
// filled with the backdrop colour. Warm paper tones, big readable letters, and
// the word itself always on screen: its slots, its clue, and the next letter
// it needs. Text that holds a number is rebuilt only when the number changes,
// so a frame allocates nothing.

import { FIELD, FONT, FX, HEARTS, PALETTE } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

/** The word panel across the top; tiles spawn just below it. */
export const PANEL_TOP = 150;
const PANEL = { width: 640, line: 32, bottom: 64 };
const SLOT = { size: 46, gap: 8 };
const HEART_SIZE = 26;
const HEART_GAP = 8;

function cachedLabel(prefix) {
  let value = -1;
  let text = '';
  return function label(next) {
    if (next !== value) {
      value = next;
      text = prefix + next;
    }
    return text;
  };
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const scoreLabel = cachedLabel('Score ');
  const levelLabel = cachedLabel('Level ');
  const finalLabel = cachedLabel('Score ');
  const bestLabel = cachedLabel('Best ');
  const wordsLabel = cachedLabel('Words ');
  const comboLabel = cachedLabel('Combo x');

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align) {
    if (!fonts.has(size)) fonts.set(size, `bold ${size}px ${FONT}`);
    context.font = fonts.get(size);
    context.fillStyle = color;
    context.textAlign = align;
    context.fillText(value, x, y);
  }

  function plain(value, x, y, size, color, align) {
    if (!fonts.has(`p${size}`)) fonts.set(`p${size}`, `${size}px ${FONT}`);
    context.font = fonts.get(`p${size}`);
    context.fillStyle = color;
    context.textAlign = align;
    context.fillText(value, x, y);
  }

  function roundRect(x, y, width, height, radius) {
    context.beginPath();
    context.moveTo(x + radius, y);
    context.arcTo(x + width, y, x + width, y + height, radius);
    context.arcTo(x + width, y + height, x, y + height, radius);
    context.arcTo(x, y + height, x, y, radius);
    context.arcTo(x, y, x + width, y, radius);
    context.closePath();
  }

  function drawField(state) {
    context.fillStyle = PALETTE.sky;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    // Soft clouds for depth; they never move, so every frame matches.
    context.fillStyle = '#f3e6cd';
    context.beginPath();
    context.arc(180, 210, 46, 0, Math.PI * 2);
    context.arc(225, 200, 58, 0, Math.PI * 2);
    context.arc(275, 212, 42, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.arc(1020, 250, 40, 0, Math.PI * 2);
    context.arc(1060, 240, 52, 0, Math.PI * 2);
    context.arc(1100, 252, 38, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = PALETTE.ground;
    context.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    context.fillStyle = '#dcc69c';
    context.fillRect(0, FIELD.groundY, FIELD.width, 4);
  }

  function drawTiles(state) {
    const tiles = state.tiles;
    for (let index = 0; index < tiles.length; index += 1) {
      const tile = tiles[index];
      if (!tile.active) continue;
      const half = tile.size / 2;
      roundRect(tile.x, tile.y, tile.size, tile.size, 10);
      context.fillStyle = PALETTE.tile;
      context.fill();
      context.lineWidth = 3;
      context.strokeStyle = PALETTE.tileEdge;
      context.stroke();
      text(tile.letter, tile.x + half, tile.y + half + 13, 34, PALETTE.tileLetter, 'center');
    }
  }

  function drawTray(state) {
    const tray = state.tray;
    roundRect(tray.x, tray.y, tray.width, tray.height, 8);
    context.fillStyle = PALETTE.tray;
    context.fill();
    context.fillStyle = PALETTE.trayRim;
    context.fillRect(tray.x + 4, tray.y, tray.width - 8, 6);
    // The next letter the word needs, printed on the tray as a reminder.
    const next = state.filled < state.word.length ? state.word[state.filled] : '★';
    text(next, tray.x + tray.width / 2, tray.y + tray.height / 2 + 8, 20, '#fdf6e9', 'center');
  }

  function drawWordPanel(state) {
    const word = state.word;
    const total = word.length * SLOT.size + (word.length - 1) * SLOT.gap;
    const startX = (FIELD.width - total) / 2;
    const y = 18;
    for (let index = 0; index < word.length; index += 1) {
      const x = startX + index * (SLOT.size + SLOT.gap);
      const filled = index < state.filled;
      const next = index === state.filled;
      roundRect(x, y, SLOT.size, SLOT.size, 8);
      context.fillStyle = filled ? '#dff0e2' : PALETTE.panel;
      context.fill();
      context.lineWidth = next ? 4 : 2;
      context.strokeStyle = filled ? PALETTE.slotFilled : next ? PALETTE.neededGlow : PALETTE.slotEmpty;
      context.stroke();
      if (filled) text(word[index], x + SLOT.size / 2, y + SLOT.size / 2 + 12, 30, PALETTE.slotFilled, 'center');
      else if (next) text('?', x + SLOT.size / 2, y + SLOT.size / 2 + 12, 26, PALETTE.neededGlow, 'center');
    }
    plain(`Clue: ${state.clue}`, FIELD.width / 2, y + SLOT.size + 30, 21, PALETTE.muted, 'center');
  }

  function drawHud(state) {
    context.textBaseline = 'top';
    text(scoreLabel(state.score), 24, 120, 26, PALETTE.text, 'left');
    text(levelLabel(state.level), FIELD.width / 2, 120, 26, PALETTE.text, 'center');
    const firstHeart = FIELD.width - 24 - HEARTS * (HEART_SIZE + HEART_GAP) + HEART_GAP;
    plain('Lives', firstHeart - 14, 124, 22, PALETTE.text, 'right');
    for (let heart = 0; heart < HEARTS; heart += 1) {
      const cx = firstHeart + heart * (HEART_SIZE + HEART_GAP) + HEART_SIZE / 2;
      const cy = 120 + HEART_SIZE / 2 + 4;
      context.fillStyle = heart < state.hearts ? PALETTE.heart : PALETTE.heartLost;
      context.beginPath();
      context.arc(cx - 6, cy - 3, 7, 0, Math.PI * 2);
      context.arc(cx + 6, cy - 3, 7, 0, Math.PI * 2);
      context.fill();
      context.beginPath();
      context.moveTo(cx - 12, cy - 1);
      context.lineTo(cx + 12, cy - 1);
      context.lineTo(cx, cy + 12);
      context.closePath();
      context.fill();
    }
    if (state.combo >= 2) {
      text(comboLabel(Math.min(state.combo, 5)), 24, 152, 24, PALETTE.accent, 'left');
    }
    context.textBaseline = 'alphabetic';
  }

  function drawPop(state) {
    const pop = state.pop;
    if (pop === null) return;
    const rise = (1 - pop.t / FX.popSeconds) * 44;
    context.globalAlpha = Math.max(0, pop.t / FX.popSeconds);
    text(
      (pop.good ? '+' : '−') + pop.letter,
      pop.x,
      pop.y - rise,
      30,
      pop.good ? PALETTE.goodFlash : PALETTE.wrongFlash,
      'center',
    );
    context.globalAlpha = 1;
  }

  function drawPanel(title, lines, prompt) {
    const height = 150 + lines.length * PANEL.line + PANEL.bottom;
    const x = (FIELD.width - PANEL.width) / 2;
    const y = (FIELD.height - height) / 2;
    roundRect(x, y, PANEL.width, height, 16);
    context.fillStyle = PALETTE.panel;
    context.fill();
    context.lineWidth = 3;
    context.strokeStyle = PALETTE.tileEdge;
    context.stroke();
    context.textBaseline = 'alphabetic';
    text(title, FIELD.width / 2, y + 76, 52, PALETTE.text, 'center');
    for (let index = 0; index < lines.length; index += 1) {
      plain(lines[index], FIELD.width / 2, y + 132 + index * PANEL.line, 21, PALETTE.muted, 'center');
    }
    text(prompt, FIELD.width / 2, y + height - 34, 23, PALETTE.accent, 'center');
  }

  const TITLE_LINES = [
    'Letters rain from the sky. Catch them in order to spell the word.',
    'The clue tells you the word — the gold slot is the letter you need next.',
    'Catch a wrong letter and you lose a heart. Three hearts, then game over.',
    'Move with ← → or A D, or steer with the mouse. Pause with P.',
    '',
  ];
  const PAUSED_LINES = ['The letters will wait for you.'];
  const OVER_LINES = ['', '', ''];

  /** Paint one frame: the field, then the HUD or a panel for the screen. */
  function draw(state, screen, best) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    // The HUD draws with a 'top' baseline; reset here so no frame's baseline
    // leaks into the next frame's tiles and tray letters.
    context.textBaseline = 'alphabetic';
    const shake = state.shake > 0 ? Math.sin(state.shake * 47) * 7 * (state.shake / 0.3) : 0;
    context.setTransform(view.scale, 0, 0, view.scale, view.x + shake * view.scale, view.y);
    drawField(state);
    drawTiles(state);
    drawTray(state);
    drawPop(state);
    if (screen === SCREEN_TITLE) {
      TITLE_LINES[4] = bestLabel(best);
      drawPanel('SPELLFALL', TITLE_LINES, 'Press Space or click to start');
    } else if (screen === SCREEN_PAUSED) {
      drawWordPanel(state);
      drawHud(state);
      drawPanel('Paused', PAUSED_LINES, 'Press P or Space to keep playing');
    } else if (screen === SCREEN_OVER) {
      OVER_LINES[0] = finalLabel(state.score);
      OVER_LINES[1] = wordsLabel(state.wordsDone) + (state.wordsDone === 1 ? ' word spelled' : ' words spelled');
      OVER_LINES[2] = bestLabel(best);
      drawPanel('Game Over', OVER_LINES, 'Press Space or click to play again');
    } else {
      drawWordPanel(state);
      drawHud(state);
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, resize };
}
