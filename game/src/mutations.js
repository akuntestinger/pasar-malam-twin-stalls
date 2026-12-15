// mutations.js — the copycat's mistake pool.
//
// Every entry is one object-level slot in the stall scene: something that can
// vanish, recolour, resize, flip, change count, swap pattern or move by a
// whole object width. No pixel nudges — if a difference cannot be spotted in
// a thumbnail, it does not belong in this pool. Coordinates live in the
// shared panel space (600 x 460) used by scene.js; `r` is both the generous
// click radius and the marker-ring radius, so what you can click is exactly
// what gets ringed.

export const PANEL_WIDTH = 600;
export const PANEL_HEIGHT = 460;

/**
 * kind: vanish | appear | recolour | resize | flip | pattern | count | move
 * difficulty: 1 = big & friendly (chapter 1), 2 = medium, 3 = pattern/count
 * group: mutually exclusive slots (the cat cannot vanish AND flip its tail)
 */
export const MUTATION_POOL = [
  // --- sky -----------------------------------------------------------------
  { id: 'moon-flip',        label: 'The crescent moon faces the other way', kind: 'flip',     difficulty: 1, x: 512, y: 56,  r: 40 },
  { id: 'star-cluster',     label: 'A cluster of stars is missing',         kind: 'vanish',   difficulty: 2, x: 168, y: 42,  r: 36 },
  { id: 'ferris-cabin',     label: 'The top ferris cabin changed colour',   kind: 'recolour', difficulty: 2, x: 86,  y: 62,  r: 34 },
  { id: 'firework',         label: 'A firework burst appeared (or vanished)', kind: 'appear', difficulty: 1, x: 406, y: 58,  r: 40 },
  // --- awning, sign, lights --------------------------------------------------
  { id: 'awning-stripe',    label: 'The centre awning stripe changed colour', kind: 'recolour', difficulty: 2, x: 300, y: 116, r: 38 },
  { id: 'sign-icon',        label: 'The painted sign icon swapped',         kind: 'pattern',  difficulty: 1, x: 300, y: 176, r: 38 },
  { id: 'bulb-dark',        label: 'One string-light bulb went dark',       kind: 'vanish',   difficulty: 3, x: 186, y: 159, r: 30 },
  { id: 'bunting-pattern',  label: 'A bunting flag swapped stripes for dots', kind: 'pattern', difficulty: 3, x: 452, y: 138, r: 34 },
  { id: 'lantern-recolour', label: 'The red lantern turned teal',           kind: 'recolour', difficulty: 1, x: 122, y: 202, r: 38 },
  { id: 'lantern-vanish',   label: 'The right lantern is gone',             kind: 'vanish',   difficulty: 1, x: 484, y: 202, r: 38 },
  // --- shelf goods -----------------------------------------------------------
  { id: 'drink-bottles',    label: 'The drink bottles changed colour',      kind: 'recolour', difficulty: 2, x: 172, y: 244, r: 36 },
  { id: 'watermelon',       label: 'The watermelon lost its stripes',       kind: 'pattern',  difficulty: 2, x: 230, y: 246, r: 36 },
  { id: 'banana-resize',    label: 'The banana bunch grew huge',            kind: 'resize',   difficulty: 2, x: 338, y: 238, r: 36 },
  { id: 'candy-jar',        label: 'The candy jar contents swapped',        kind: 'recolour', difficulty: 2, x: 436, y: 244, r: 38 },
  { id: 'kite-bows',        label: 'The kite tail lost its bows',           kind: 'count',    difficulty: 3, x: 520, y: 252, r: 36 },
  // --- counter goods ---------------------------------------------------------
  { id: 'corn-basket',      label: 'The corn basket vanished',              kind: 'vanish',   difficulty: 2, x: 104, y: 330, r: 34 },
  { id: 'mango-count',      label: 'The mango pyramid shrank',              kind: 'count',    difficulty: 1, x: 168, y: 296, r: 44 },
  { id: 'rambutan-colour',  label: 'Rambutans became purple mangosteens',   kind: 'recolour', difficulty: 2, x: 240, y: 302, r: 40 },
  { id: 'satay-count',      label: 'Satay skewers went from five to three', kind: 'count',    difficulty: 2, x: 396, y: 302, r: 44 },
  { id: 'smoke-vanish',     label: 'The grill smoke curls are gone',        kind: 'vanish',   difficulty: 2, x: 412, y: 252, r: 34 },
  { id: 'coconut-count',    label: 'A coconut rolled away',                 kind: 'count',    difficulty: 3, x: 486, y: 330, r: 34 },
  { id: 'price-tag',        label: 'The price tag flipped blank',           kind: 'flip',     difficulty: 3, x: 300, y: 352, r: 32 },
  // --- vendor ----------------------------------------------------------------
  { id: 'vendor-hat',       label: "The vendor's hat changed colour",       kind: 'recolour', difficulty: 2, x: 306, y: 234, r: 32, group: 'vendor-head' },
  { id: 'vendor-scarf',     label: "The vendor's scarf is missing",         kind: 'vanish',   difficulty: 3, x: 306, y: 300, r: 30 },
  // --- ground props ------------------------------------------------------------
  { id: 'parasol-pattern',  label: 'The parasol swapped its pattern',       kind: 'pattern',  difficulty: 3, x: 62,  y: 306, r: 38 },
  { id: 'flower-pot',       label: 'The flower pot vanished',               kind: 'vanish',   difficulty: 2, x: 92,  y: 420, r: 34 },
  { id: 'cat-vanish',       label: 'The sleeping cat is gone',              kind: 'vanish',   difficulty: 1, x: 172, y: 414, r: 44, group: 'cat' },
  { id: 'cat-tail',         label: "The cat's tail flipped sides",          kind: 'flip',     difficulty: 3, x: 172, y: 414, r: 44, group: 'cat' },
  { id: 'cat-eyes',         label: 'The cat opened its eyes',               kind: 'pattern',  difficulty: 3, x: 172, y: 414, r: 44, group: 'cat' },
  { id: 'stool-move',       label: 'The stool slid across the lane',        kind: 'move',     difficulty: 2, x: 262, y: 412, r: 36, group: 'ground-mid' },
  { id: 'bucket-appear',    label: 'A bucket appeared by the counter',      kind: 'appear',   difficulty: 2, x: 334, y: 424, r: 34, group: 'ground-mid' },
  { id: 'crate-stencil',    label: 'The crate stencil icon swapped',        kind: 'pattern',  difficulty: 3, x: 432, y: 414, r: 38 },
  { id: 'bicycle-wheel',    label: 'The bicycle wheel changed colour',      kind: 'recolour', difficulty: 2, x: 548, y: 406, r: 40 },
  { id: 'puddle-moon',      label: 'The moon left the puddle',              kind: 'vanish',   difficulty: 3, x: 356, y: 448, r: 34 },
  { id: 'leaf-cluster',     label: 'Fallen leaves appeared on the lane',    kind: 'appear',   difficulty: 3, x: 502, y: 450, r: 32 },
  { id: 'bunting-recolour', label: 'The left bunting flag changed colour',  kind: 'recolour', difficulty: 3, x: 150, y: 138, r: 32 },
];

export function mutationById(id) {
  return MUTATION_POOL.find((m) => m.id === id);
}

/** Resolve a list of ids (screenshot scripts, chapter seeds) to pool entries. */
export function mutationsByIds(ids) {
  return ids.map(mutationById).filter(Boolean);
}

/**
 * Nearest unfound mutation to a panel-space point, within its click radius
 * (plus a small grace margin). Returns null for a genuine miss.
 */
export function nearestMutation(mutations, foundIds, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const m of mutations) {
    if (foundIds.has(m.id)) continue;
    const dist = Math.hypot(m.x - x, m.y - y);
    if (dist <= m.r + 12 && dist < bestDist) {
      best = m;
      bestDist = dist;
    }
  }
  return best;
}

/** True when the point lands on an already-found difference (not a miss). */
export function hitsFoundMutation(mutations, foundIds, x, y) {
  return mutations.some(
    (m) => foundIds.has(m.id) && Math.hypot(m.x - x, m.y - y) <= m.r + 12,
  );
}
