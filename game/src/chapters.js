// chapters.js — the five relightings of the same twin stalls, plus the seeded
// sampling that decides which copycat mistakes a given run hides.
//
// One hero scene, five moods: the stall never moves, but the light, weather
// and shelf dressing change around it, so a replay feels like returning to
// the night market at a different hour rather than replaying a level.

/** Deterministic PRNG (mulberry32): same seed, same mistakes, every run. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Hash a string seed ("festival-7") into a 32-bit integer for mulberry32. */
export function seedFromString(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export const CHAPTERS = [
  {
    id: 'golden-hour',
    name: 'Golden Hour',
    subtitle: 'The stalls open under a tangerine sky',
    diffCount: 5,
    seed: 1101,
    weather: 'sunset',
    palette: {
      skyTop: '#3b2a6b', skyMid: '#b84a6e', skyBot: '#f59a52',
      ground: '#4a2c3d', groundLine: '#6e4258',
      awningA: '#e4572e', awningB: '#ffd166',
      wood: '#7a4a2b', woodDark: '#5c3620', counter: '#8a5a33',
      glow: '#ffd166', silhouette: '#2e1f4d',
    },
  },
  {
    id: 'blue-hour',
    name: 'Blue Hour',
    subtitle: 'First lamps lit, the lane turns indigo',
    diffCount: 7,
    seed: 2202,
    weather: 'dusk',
    palette: {
      skyTop: '#141c4d', skyMid: '#2c3a7d', skyBot: '#7a5aa0',
      ground: '#232044', groundLine: '#37315e',
      awningA: '#2a9d8f', awningB: '#f4f1de',
      wood: '#6b4630', woodDark: '#4e3120', counter: '#7d5438',
      glow: '#ffe8a3', silhouette: '#10163a',
    },
  },
  {
    id: 'festival-night',
    name: 'Festival Night',
    subtitle: 'Fireworks, bunting, and a shameless copycat',
    diffCount: 9,
    seed: 3303,
    weather: 'festival',
    palette: {
      skyTop: '#0d1440', skyMid: '#1d2a6e', skyBot: '#4a3a8a',
      ground: '#1c1a3e', groundLine: '#2f2a5c',
      awningA: '#e63946', awningB: '#fff3d6',
      wood: '#7a4a2b', woodDark: '#57331d', counter: '#8a5a33',
      glow: '#ffd166', silhouette: '#0a0f33',
    },
  },
  {
    id: 'rainy-night',
    name: 'Rainy Night',
    subtitle: 'Rain on the awning, puddles full of moonlight',
    diffCount: 10,
    seed: 4404,
    weather: 'rain',
    palette: {
      skyTop: '#101a33', skyMid: '#1e3350', skyBot: '#33506e',
      ground: '#16233a', groundLine: '#27405e',
      awningA: '#f2a541', awningB: '#264653',
      wood: '#5f4030', woodDark: '#43301f', counter: '#6e4c36',
      glow: '#ffdf9e', silhouette: '#0b1526',
    },
  },
  {
    id: 'dawn-packing-up',
    name: 'Dawn Packing-Up',
    subtitle: 'Crates half-packed, one last look for mistakes',
    diffCount: 12,
    seed: 5505,
    weather: 'dawn',
    palette: {
      skyTop: '#4a5a8a', skyMid: '#c97b8a', skyBot: '#f7c873',
      ground: '#3d3350', groundLine: '#574a6e',
      awningA: '#6a4c93', awningB: '#ffd6a5',
      wood: '#7a5a40', woodDark: '#5a4230', counter: '#8a6a4a',
      glow: '#ffe3b3', silhouette: '#33304f',
    },
  },
];

export function chapterById(id) {
  return CHAPTERS.find((c) => c.id === id) || CHAPTERS[2];
}

/**
 * Sample `count` mutations from the pool with a seeded shuffle.
 * Mutations sharing a conflict `group` (e.g. the cat vanishing vs. its tail
 * flipping) can never be picked together — the copycat is sloppy, not
 * impossible. Early chapters only draw from the big, friendly slots.
 */
export function sampleMutations(pool, count, seed, maxDifficulty = 3) {
  const rand = mulberry32(seed);
  const eligible = pool.filter((m) => m.difficulty <= maxDifficulty);
  const shuffled = [...eligible];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const picked = [];
  const usedGroups = new Set();
  for (const mutation of shuffled) {
    if (picked.length >= count) break;
    if (mutation.group && usedGroups.has(mutation.group)) continue;
    picked.push(mutation);
    if (mutation.group) usedGroups.add(mutation.group);
  }
  // Extremely defensive: if difficulty filtering starved the pool, top up.
  if (picked.length < count) {
    for (const mutation of pool) {
      if (picked.length >= count) break;
      if (picked.includes(mutation)) continue;
      if (mutation.group && usedGroups.has(mutation.group)) continue;
      picked.push(mutation);
      if (mutation.group) usedGroups.add(mutation.group);
    }
  }
  return picked;
}

/** Star rating for a finished chapter: speed, mistakes and hints all count. */
export function starRating({ seconds, mistakes, hintsUsed, diffCount }) {
  const par = diffCount * 22; // ~22s per difference is a relaxed par
  let stars = 3;
  if (seconds > par * 1.6 || mistakes >= 4 || hintsUsed >= 3) stars = 2;
  if (seconds > par * 2.6 || mistakes >= 8) stars = 1;
  return stars;
}

export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}
