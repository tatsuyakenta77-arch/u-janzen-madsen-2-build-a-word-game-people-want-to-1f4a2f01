// The word bank: every word Spellfall can ask for, with its clue.
// Words are grouped by length; the world picks longer words as the level rises.
// Clues are written for this game: short, plain, and fair to a player who has
// never seen the word before.

/** One entry: the word itself and the clue the player reads. */
export const WORDS = [
  // 3 letters
  { word: 'CAT', clue: 'A pet that purrs and chases mice' },
  { word: 'DOG', clue: 'A loyal pet that barks and wags its tail' },
  { word: 'SUN', clue: 'It rises in the morning and sets at night' },
  { word: 'MOON', clue: 'It glows in the night sky' },
  { word: 'STAR', clue: 'It twinkles in the night sky' },
  { word: 'FISH', clue: 'It swims and breathes underwater' },
  { word: 'BIRD', clue: 'It has wings and sings at dawn' },
  { word: 'TREE', clue: 'It grows leaves and gives shade' },
  { word: 'CAKE', clue: 'A sweet treat with candles on birthdays' },
  { word: 'BOOK', clue: 'You read its pages to learn a story' },
  { word: 'BALL', clue: 'Round and bouncy, kicked or thrown in games' },
  { word: 'RAIN', clue: 'Water that falls from clouds' },
  { word: 'SNOW', clue: 'Soft white flakes that fall in winter' },
  { word: 'FIRE', clue: 'It burns, gives heat and light' },
  { word: 'SHIP', clue: 'It sails across the sea' },
  { word: 'KITE', clue: 'It flies on a string in the wind' },
  { word: 'FROG', clue: 'It hops and croaks near ponds' },
  { word: 'BEAR', clue: 'A big furry animal that loves honey' },
  { word: 'LION', clue: 'King of the jungle, with a mighty roar' },
  { word: 'WOLF', clue: 'It howls at the moon in a pack' },
  // 5 letters
  { word: 'APPLE', clue: 'A red fruit that keeps the doctor away' },
  { word: 'BREAD', clue: 'Baked daily, best with butter' },
  { word: 'OCEAN', clue: 'Vast salty water covering most of Earth' },
  { word: 'RIVER', clue: 'Water that flows to the sea' },
  { word: 'CLOUD', clue: 'A white puff drifting across the sky' },
  { word: 'PIANO', clue: 'You press its keys to make music' },
  { word: 'TIGER', clue: 'A striped big cat that hunts alone' },
  { word: 'EAGLE', clue: 'A bird of prey with keen eyes' },
  { word: 'HONEY', clue: 'Sweet gold made by bees' },
  { word: 'MUSIC', clue: 'Melody and rhythm you hear and hum' },
  { word: 'DANCE', clue: 'Move your body to the beat' },
  { word: 'LIGHT', clue: 'It chases away the dark' },
  { word: 'HEART', clue: 'It beats in your chest and loves' },
  { word: 'DREAM', clue: 'A story your mind tells while you sleep' },
  { word: 'MAGIC', clue: 'Tricks that seem impossible' },
  { word: 'ROBOT', clue: 'A machine that moves and works like a person' },
  { word: 'SPACE', clue: 'The dark beyond the sky, full of stars' },
  { word: 'COMET', clue: 'An icy traveller with a glowing tail' },
  { word: 'PEARL', clue: 'A gem found inside an oyster' },
  { word: 'CANDY', clue: 'A small sweet you unwrap and enjoy' },
  // 6 letters
  { word: 'BANANA', clue: 'A yellow fruit monkeys love' },
  { word: 'ORANGE', clue: 'A round citrus fruit, also a colour' },
  { word: 'CASTLE', clue: 'A king lives in this stone fortress' },
  { word: 'DRAGON', clue: 'A fire-breathing beast of legend' },
  { word: 'PIRATE', clue: 'It sails the seas hunting for treasure' },
  { word: 'WIZARD', clue: 'A wise one who casts spells' },
  { word: 'GUITAR', clue: 'Six strings you strum to play a song' },
  { word: 'PLANET', clue: 'Earth is one, Mars is another' },
  { word: 'ROCKET', clue: 'It blasts off into space' },
  { word: 'JUNGLE', clue: 'A dense green forest full of wild life' },
  { word: 'DESERT', clue: 'A dry land of sand and hot sun' },
  { word: 'VOLCANO', clue: 'A mountain that erupts with lava' },
  { word: 'BRIDGE', clue: 'It carries you across a river' },
  { word: 'GARDEN', clue: 'Where flowers grow and bees buzz' },
  { word: 'MARKET', clue: 'Stalls full of fresh food and goods' },
  { word: 'FARMER', clue: 'Grows crops and raises animals' },
  { word: 'DOCTOR', clue: 'Helps sick people feel better' },
  { word: 'TEACHER', clue: 'Helps you learn new things at school' },
  { word: 'DOLPHIN', clue: 'A clever sea mammal that leaps in waves' },
  { word: 'PENGUIN', clue: 'A flightless bird that waddles on ice' },
  // 7 letters and longer
  { word: 'RAINBOW', clue: 'Colours arched across the sky after rain' },
  { word: 'MYSTERY', clue: 'A puzzle waiting to be solved' },
  { word: 'JOURNEY', clue: 'A long trip to somewhere new' },
  { word: 'LIBRARY', clue: 'A quiet place full of books' },
  { word: 'BALLOON', clue: 'It floats up when filled with air' },
  { word: 'TORNADO', clue: 'A spinning storm that touches the ground' },
  { word: 'GIRAFFE', clue: 'The tallest animal, with a very long neck' },
  { word: 'ELEPHANT', clue: 'The largest land animal, with a trunk' },
  { word: 'CHOCOLATE', clue: 'A sweet brown treat made from cocoa' },
  { word: 'ADVENTURE', clue: 'An exciting journey into the unknown' },
];

/**
 * Pick a word for `level`, drawing from the bank with the seeded random so the
 * same seed always deals the same words. Short words first; longer words as
 * the level rises. `used` is the set of words already played this game.
 */
export function pickWord(random, level, used) {
  const maxLen = level <= 1 ? 4 : level === 2 ? 5 : level === 3 ? 6 : level === 4 ? 7 : 9;
  const pool = WORDS.filter((entry) => entry.word.length <= maxLen && !used.has(entry.word));
  const fallback = WORDS.filter((entry) => !used.has(entry.word));
  const list = pool.length > 0 ? pool : fallback.length > 0 ? fallback : WORDS;
  const entry = list[Math.floor(random() * list.length)];
  return entry;
}

/** A random letter that is not `avoid` (used for distractor tiles). */
export function randomLetter(random, avoid) {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let letter = letters[Math.floor(random() * letters.length)];
  let guard = 0;
  while (letter === avoid && guard < 10) {
    letter = letters[Math.floor(random() * letters.length)];
    guard += 1;
  }
  return letter;
}
