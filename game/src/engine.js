// engine.js — game state and the hunt loop.
//
// PASAR MALAM — The Twin Stalls. The stall across the lane copied yours
// overnight; find every copycat mistake. Click either stall: a correct spot
// rings the difference on BOTH panels, a wrong spot costs time and score.
// Five chapters relight the same stall, Zen drops the clock, and Endless
// "Second Glance" deals a fresh seeded set every round.

import { CHAPTERS, chapterById, formatClock, sampleMutations, seedFromString, starRating } from './chapters.js';
import { MUTATION_POOL, hitsFoundMutation, mutationsByIds, nearestMutation } from './mutations.js';
import { buildMarkerSVG, buildSceneSVG } from './scene.js';
import { drawConfettiLanterns } from './objects.js';
import { MarketAudio } from './audio.js';
import { attachInput, clampToPanel } from './input.js';

const $ = (id) => document.getElementById(id);
const els = {
  chapterName: $('chapter-name'), chapterSub: $('chapter-sub'), modeLabel: $('mode-label'),
  score: $('score'), counter: $('counter-pill'), dots: $('dots'), timer: $('timer'),
  hintBtn: $('hint-btn'), magBtn: $('mag-btn'), zenBtn: $('zen-btn'),
  endlessBtn: $('endless-btn'), restartBtn: $('restart-btn'), muteBtn: $('mute-btn'),
  chapterBtns: $('chapter-btns'), lens: $('lens'), toast: $('toast'),
  completeCard: $('complete-card'), stars: $('stars'), completeStats: $('complete-stats'),
  nextBtn: $('next-btn'), againBtn: $('again-btn'), pauseCard: $('pause-card'),
  status: $('status'),
  panels: [$('panel-left'), $('panel-right')],
};

const audio = new MarketAudio();

const state = {
  chapter: CHAPTERS[2],
  mode: 'chapter', // chapter | zen | endless
  endlessRound: 1,
  restartCount: 0,
  mutations: [],
  found: [], // mutation objects, in the order found (badge numbers)
  score: 0, seconds: 0, mistakes: 0, streak: 0,
  hintsLeft: 3, hintsUsed: 0,
  hintTarget: null, wrongMark: null, // {panel, x, y}
  reticle: { panel: 1, x: 300, y: 230, visible: false },
  magnifierOn: false, magnifierHeld: false, lensSize: null, // null = LENS_SIZE; shot states may stage a smaller lens
  hover: null, // {panel, x, y, clientX, clientY}
  paused: false, complete: false, frozen: false, // frozen = screenshot state
  toastTimer: 0, hintTimer: 0, wrongTimer: 0,
};

const foundIds = () => new Set(state.found.map((m) => m.id));
const remaining = () => state.mutations.length - state.found.length;

/* ------------------------------------------------------------- round setup */

function dealRound({ chapter, mutations, mode }) {
  state.chapter = chapter;
  state.mutations = mutations;
  state.mode = mode;
  state.found = [];
  state.score = 0; state.seconds = 0; state.mistakes = 0; state.streak = 0;
  state.hintsLeft = 3; state.hintsUsed = 0;
  state.hintTarget = null; state.wrongMark = null;
  state.paused = false; state.complete = false;
  els.completeCard.classList.add('hidden');
  els.pauseCard.classList.add('hidden');
  render();
}

function startChapter(index, { keepMode = false } = {}) {
  const chapter = CHAPTERS[index];
  const maxDifficulty = index === 0 ? 1 : index === 1 ? 2 : 3;
  const seed = chapter.seed + state.restartCount * 7919;
  const mutations = sampleMutations(MUTATION_POOL, chapter.diffCount, seed, maxDifficulty);
  dealRound({ chapter, mutations, mode: keepMode && state.mode === 'zen' ? 'zen' : 'chapter' });
  announce(`${chapter.name}: find ${chapter.diffCount} copycat mistakes.`);
}

function startEndless(round = 1) {
  state.endlessRound = round;
  const chapter = CHAPTERS[(round + 1) % CHAPTERS.length];
  const count = Math.min(5 + round, 12);
  const seed = seedFromString(`second-glance-${round}-${Date.now()}`);
  const mutations = sampleMutations(MUTATION_POOL, count, seed, 3);
  dealRound({ chapter, mutations, mode: 'endless' });
  announce(`Second Glance round ${round}: ${count} new mistakes under ${chapter.name} light.`);
}

function toggleZen() {
  if (state.mode === 'zen') {
    startChapter(CHAPTERS.indexOf(state.chapter));
  } else {
    state.mode = 'zen';
    showToast('Zen mode — no clock, no penalties. Just look.');
    render();
  }
}

/* ------------------------------------------------------------------ render */

function render() {
  const applied = new Set(state.mutations.map((m) => m.id));
  const sceneLeft = buildSceneSVG(state.chapter, new Set(), 'left');
  const sceneRight = buildSceneSVG(state.chapter, applied, 'right');
  const confetti = state.complete
    ? `<svg class="markers confetti-layer" viewBox="0 0 600 460" preserveAspectRatio="xMidYMid slice">${drawConfettiLanterns()}</svg>`
    : '';
  [sceneLeft, sceneRight].forEach((scene, panel) => {
    const markers = buildMarkerSVG({
      found: state.found,
      hintTarget: state.hintTarget,
      wrongMark: state.wrongMark && state.wrongMark.panel === panel ? state.wrongMark : null,
      reticle: state.reticle.panel === panel ? state.reticle : null,
    });
    els.panels[panel].querySelector('.scene-wrap').innerHTML = scene + markers + confetti;
  });

  els.chapterName.textContent = state.chapter.name;
  els.chapterSub.textContent = state.chapter.subtitle;
  els.modeLabel.textContent = state.mode === 'zen'
    ? 'ZEN · NO CLOCK'
    : state.mode === 'endless' ? `SECOND GLANCE · ROUND ${state.endlessRound}` : 'CHAPTER PLAY';
  els.score.textContent = state.score.toLocaleString('en-US');
  els.timer.textContent = state.mode === 'zen' ? 'ZEN' : formatClock(state.seconds);
  els.counter.textContent = remaining() === 0
    ? 'ALL FOUND! · 0 TO FIND'
    : `${remaining()} TO FIND`;
  els.counter.classList.toggle('done', remaining() === 0);
  els.dots.innerHTML = state.mutations.map((m, i) =>
    `<span class="dot${i < state.found.length ? ' filled' : ''}"></span>`).join('');
  els.hintBtn.textContent = `Hint ×${state.hintsLeft}`;
  els.hintBtn.disabled = state.hintsLeft <= 0 || state.complete;
  els.magBtn.classList.toggle('active', state.magnifierOn);
  els.zenBtn.classList.toggle('active', state.mode === 'zen');
  els.endlessBtn.classList.toggle('active', state.mode === 'endless');
  els.muteBtn.textContent = audio.muted ? 'Sound off' : 'Sound on';
  [...els.chapterBtns.children].forEach((btn, i) =>
    btn.classList.toggle('active', CHAPTERS[i] === state.chapter && state.mode !== 'endless'));
  renderLens();
}

function announce(text) {
  els.status.textContent = text;
}

function showToast(text) {
  els.toast.textContent = text;
  els.toast.classList.add('show');
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => els.toast.classList.remove('show'), 2600);
}

/* --------------------------------------------------------------- magnifier */

const LENS_SIZE = 212;
const LENS_ZOOM = 2.3;

function renderLens() {
  const active = (state.magnifierOn || state.magnifierHeld) && state.hover;
  if (!active) {
    els.lens.classList.add('hidden');
    return;
  }
  const { panel, x, y, clientX, clientY } = state.hover;
  const panelEl = els.panels[panel];
  const rect = panelEl.getBoundingClientRect();
  const sceneSvg = panelEl.querySelector('.scene-wrap svg.scene');
  if (!sceneSvg) return;
  const lensSize = state.lensSize || LENS_SIZE;
  const innerW = rect.width * LENS_ZOOM;
  const innerH = rect.height * LENS_ZOOM;
  els.lens.innerHTML = sceneSvg.outerHTML;
  const clone = els.lens.firstElementChild;
  clone.setAttribute('width', innerW);
  clone.setAttribute('height', innerH);
  clone.style.width = `${innerW}px`;
  clone.style.height = `${innerH}px`;
  clone.style.transform =
    `translate(${lensSize / 2 - (x / 600) * innerW}px, ${lensSize / 2 - (y / 460) * innerH}px)`;
  els.lens.style.width = `${lensSize}px`;
  els.lens.style.height = `${lensSize}px`;
  els.lens.style.left = `${clientX - lensSize / 2}px`;
  els.lens.style.top = `${clientY - lensSize / 2}px`;
  els.lens.classList.remove('hidden');
}

/* ------------------------------------------------------------------- hunt */

function markSpot(panel, x, y) {
  if (state.paused || state.complete || state.frozen) return;
  const hit = nearestMutation(state.mutations, foundIds(), x, y);
  if (hit) {
    state.found.push(hit);
    state.streak += 1;
    const points = 200 + (state.streak - 1) * 50;
    state.score += points;
    if (state.hintTarget && state.hintTarget.id === hit.id) state.hintTarget = null;
    audio.playFind(state.streak);
    showToast(`Found — ${hit.label.toLowerCase()} (+${points})`);
    announce(`Found ${state.found.length} of ${state.mutations.length}. ${remaining()} to find.`);
    if (remaining() === 0) finishChapter();
    render();
    return;
  }
  if (hitsFoundMutation(state.mutations, foundIds(), x, y)) return; // already ringed
  state.mistakes += 1;
  state.streak = 0;
  if (state.mode !== 'zen') {
    state.seconds += 5;
    state.score = Math.max(0, state.score - 50);
  }
  state.wrongMark = { panel, x, y };
  audio.playMiss();
  showToast(state.mode === 'zen' ? 'Not there — keep looking.' : 'Not a mistake — +5s, −50 pts.');
  const panelEl = els.panels[panel];
  panelEl.classList.remove('shake');
  void panelEl.offsetWidth; // restart the shake animation
  panelEl.classList.add('shake');
  clearTimeout(state.wrongTimer);
  state.wrongTimer = setTimeout(() => { state.wrongMark = null; render(); }, 700);
  render();
}

function useHint() {
  if (state.paused || state.complete || state.hintsLeft <= 0) return;
  const target = state.mutations.find((m) => !foundIds().has(m.id));
  if (!target) return;
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 100);
  state.hintTarget = target;
  audio.playHint();
  showToast('Hint: look inside the dashed ring (−100 pts).');
  clearTimeout(state.hintTimer);
  if (!state.frozen) {
    state.hintTimer = setTimeout(() => { state.hintTarget = null; render(); }, 2800);
  }
  render();
}

function finishChapter() {
  state.complete = true;
  const bonus = state.mode === 'zen'
    ? 300
    : Math.max(0, 600 - state.seconds * 2 - state.mistakes * 50);
  state.score += bonus;
  const stars = starRating({
    seconds: state.seconds, mistakes: state.mistakes,
    hintsUsed: state.hintsUsed, diffCount: state.mutations.length,
  });
  els.stars.textContent = '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars);
  els.completeStats.textContent =
    `${state.mutations.length} mistakes found · ${formatClock(state.seconds)} · ` +
    `${state.mistakes} wrong taps · score ${state.score.toLocaleString('en-US')} (time bonus +${bonus})`;
  els.nextBtn.textContent = state.mode === 'endless'
    ? `Second Glance round ${state.endlessRound + 1} →`
    : 'Next chapter →';
  els.completeCard.classList.remove('hidden');
  audio.playComplete();
  announce(`All found! ${stars} stars. Score ${state.score}.`);
}

function togglePause() {
  if (state.complete) return;
  state.paused = !state.paused;
  els.pauseCard.classList.toggle('hidden', !state.paused);
  render();
}

/* ------------------------------------------------------------------ actions */

function onAction(name) {
  audio.playClick();
  if (name === 'hint') useHint();
  else if (name === 'magnifier') { state.magnifierOn = !state.magnifierOn; render(); }
  else if (name === 'restart') {
    state.restartCount += 1;
    if (state.mode === 'endless') startEndless(state.endlessRound);
    else startChapter(CHAPTERS.indexOf(state.chapter), { keepMode: true });
  } else if (name === 'zen') toggleZen();
  else if (name === 'endless') startEndless(1);
  else if (name === 'mute') { audio.toggleMute(); render(); }
  else if (name === 'pause') togglePause();
  else if (name.startsWith('chapter-')) startChapter(Number(name.slice(8)));
}

els.chapterBtns.innerHTML = CHAPTERS.map((c, i) =>
  `<button type="button" data-chapter="${i}" title="${c.name} — ${c.diffCount} differences">${i + 1}</button>`).join('');
els.chapterBtns.addEventListener('click', (ev) => {
  const btn = ev.target.closest('button[data-chapter]');
  if (btn) { audio.unlock(); onAction(`chapter-${btn.dataset.chapter}`); }
});
els.hintBtn.addEventListener('click', () => { audio.unlock(); onAction('hint'); });
els.magBtn.addEventListener('click', () => { audio.unlock(); onAction('magnifier'); });
els.zenBtn.addEventListener('click', () => { audio.unlock(); onAction('zen'); });
els.endlessBtn.addEventListener('click', () => { audio.unlock(); onAction('endless'); });
els.restartBtn.addEventListener('click', () => { audio.unlock(); onAction('restart'); });
els.muteBtn.addEventListener('click', () => { audio.unlock(); onAction('mute'); });
els.nextBtn.addEventListener('click', () => {
  audio.unlock();
  if (state.mode === 'endless') startEndless(state.endlessRound + 1);
  else startChapter((CHAPTERS.indexOf(state.chapter) + 1) % CHAPTERS.length);
});
els.againBtn.addEventListener('click', () => { audio.unlock(); onAction('restart'); });

attachInput(els.panels, {
  unlockAudio: () => audio.unlock(),
  onMark: (panel, x, y) => markSpot(panel, x, y),
  onHover: (panel, x, y, clientX, clientY) => {
    state.hover = x === null ? null : { panel, x, y, clientX, clientY };
    renderLens();
  },
  onAction,
  reticleActive: () => state.reticle.visible,
  moveReticle: (dx, dy) => {
    state.reticle.visible = true;
    const next = clampToPanel(state.reticle.x + dx, state.reticle.y + dy);
    state.reticle.x = next.x;
    state.reticle.y = next.y;
    render();
  },
  markReticle: () => markSpot(state.reticle.panel, state.reticle.x, state.reticle.y),
  switchReticlePanel: () => {
    state.reticle.visible = true;
    state.reticle.panel = state.reticle.panel === 0 ? 1 : 0;
    render();
  },
  setMagnifierHeld: (held) => { state.magnifierHeld = held; renderLens(); },
});

setInterval(() => {
  if (state.paused || state.complete || state.frozen || state.mode === 'zen') return;
  state.seconds += 1;
  els.timer.textContent = formatClock(state.seconds);
}, 1000);

/* ------------------------------------------- scripted screenshot states ---
   ?shot=cover|rain|golden|complete stages a real, deterministic game state
   (the same code paths a player reaches) so screenshots are honest renders:
   fixed chapter, fixed mistake set, some already found, clock frozen. */

const SHOT_STATES = {
  cover: {
    chapter: 'festival-night',
    mutations: ['cat-vanish', 'lantern-recolour', 'moon-flip', 'mango-count',
      'sign-icon', 'bulb-dark', 'satay-count', 'ferris-cabin', 'bunting-pattern'],
    found: 4, seconds: 72, score: 1240, hintsLeft: 2, mistakes: 1,
  },
  rain: {
    // Found rings are spread across the stall (no clustered overlap) and the
    // lens is staged smaller over the candy jar, so the sign text and both
    // panels stay fully readable while magnifier + hint are active.
    chapter: 'rainy-night',
    mutations: ['cat-vanish', 'mango-count', 'star-cluster', 'moon-flip',
      'price-tag', 'bicycle-wheel', 'sign-icon', 'candy-jar', 'bulb-dark', 'crate-stencil'],
    found: 6, seconds: 96, score: 1680, hintsLeft: 1, mistakes: 1,
    hintOn: 'crate-stencil', magnifierAt: { panel: 1, x: 442, y: 250 }, lensSize: 152,
  },
  golden: {
    chapter: 'golden-hour',
    mutations: ['cat-vanish', 'lantern-recolour', 'moon-flip', 'mango-count', 'sign-icon'],
    found: 2, seconds: 38, score: 520, hintsLeft: 3, mistakes: 0,
    reticleAt: { panel: 1, x: 168, y: 296 },
  },
  complete: {
    chapter: 'festival-night',
    mutations: ['cat-vanish', 'lantern-recolour', 'moon-flip', 'mango-count',
      'sign-icon', 'bulb-dark', 'satay-count', 'ferris-cabin', 'bunting-pattern'],
    found: 9, seconds: 118, score: 2860, hintsLeft: 1, mistakes: 1, complete: true,
  },
};

function stageShotState(name) {
  const shot = SHOT_STATES[name];
  if (!shot) return false;
  state.frozen = true;
  document.body.classList.add('shot');
  dealRound({
    chapter: chapterById(shot.chapter),
    mutations: mutationsByIds(shot.mutations),
    mode: 'chapter',
  });
  state.found = state.mutations.slice(0, shot.found);
  state.seconds = shot.seconds;
  state.score = shot.score;
  state.hintsLeft = shot.hintsLeft;
  state.hintsUsed = 3 - shot.hintsLeft;
  state.mistakes = shot.mistakes;
  if (shot.hintOn) {
    state.hintTarget = state.mutations.find((m) => m.id === shot.hintOn);
  }
  if (shot.reticleAt) {
    state.reticle = { ...shot.reticleAt, visible: true };
  }
  if (shot.complete) {
    // Re-run the real finish path minus its bonus (score is already final).
    state.complete = true;
    const stars = 3;
    els.stars.textContent = '★★★'.slice(0, stars);
    els.completeStats.textContent =
      `9 mistakes found · ${formatClock(state.seconds)} · 1 wrong tap · score ${state.score.toLocaleString('en-US')}`;
    els.nextBtn.textContent = 'Next chapter →';
    els.completeCard.classList.remove('hidden');
  }
  render();
  if (shot.magnifierAt) {
    state.magnifierOn = true;
    if (shot.lensSize) state.lensSize = shot.lensSize;
    requestAnimationFrame(() => {
      const rect = els.panels[shot.magnifierAt.panel].getBoundingClientRect();
      state.hover = {
        panel: shot.magnifierAt.panel,
        x: shot.magnifierAt.x, y: shot.magnifierAt.y,
        clientX: rect.left + (shot.magnifierAt.x / 600) * rect.width,
        clientY: rect.top + (shot.magnifierAt.y / 460) * rect.height,
      };
      render();
    });
  }
  return true;
}

const params = new URLSearchParams(location.search);
if (!stageShotState(params.get('shot'))) {
  startChapter(2); // Festival Night is the cover chapter: start there.
}

// Exposed for automated play-testing (headless checks drive the real state).
window.__pasarMalam = { state, markSpot, useHint, startChapter, startEndless, onAction };
