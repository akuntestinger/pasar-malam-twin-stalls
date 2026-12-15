// scene.js — composing the twin stalls.
//
// buildSceneSVG renders ONE panel: the chapter's light and weather, the stall
// architecture, then every object from objects.js. The left panel is built
// with an empty mutation set (your stall, as it should be); the right panel
// is built with the seeded mistakes applied (the copycat across the lane).
// Because both panels come from this single function, they cannot drift
// apart in any way the mutation pool did not intend.

import {
  drawAwning, drawBackgroundStars, drawBananaBunch, drawBicycle, drawBucket,
  drawBunting, drawCandyJar, drawCat, drawCoconuts, drawCornBasket, drawCrate,
  drawDrinkBottles, drawFerrisWheel, drawFirework, drawFlowerPot, drawKite,
  drawLantern, drawLeafCluster, drawMangoPyramid, drawMoon, drawParasol,
  drawPriceTag, drawPuddle, drawRain, drawRambutanPile, drawSatayGrill,
  drawSign, drawStarCluster, drawStool, drawStringLights, drawVendor,
  drawWatermelon,
} from './objects.js';
import { PANEL_HEIGHT, PANEL_WIDTH } from './mutations.js';

/** Distant rooftops and a water tower, silhouetted against the sky. */
function drawSkyline(silhouette) {
  return `<g class="skyline" fill="${silhouette}">
    <path d="M 0 392 L 0 300 L 34 300 L 52 272 L 74 300 L 104 300 L 104 392 Z" opacity="0.85"/>
    <path d="M 496 392 L 496 312 L 528 312 L 546 286 L 566 312 L 600 312 L 600 392 Z" opacity="0.85"/>
    <rect x="548" y="238" width="34" height="26" rx="4" opacity="0.8"/>
    <path d="M 544 238 L 565 220 L 586 238 Z" opacity="0.8"/>
    <path d="M 554 264 l -4 48 M 576 264 l 4 48" stroke="${silhouette}" stroke-width="5"/>
  </g>`;
}

/** Stall architecture: posts, warm back wall, shelf and plank counter. */
function drawStallFrame(palette) {
  let planks = '';
  for (let i = 0; i < 9; i++) {
    planks += `<line x1="${128 + i * 43}" y1="334" x2="${128 + i * 43}" y2="394" stroke="${palette.woodDark}" stroke-width="3" opacity="0.55"/>`;
  }
  return `<g class="stall-frame">
    <rect x="112" y="148" width="376" height="186" fill="#3a2a4d"/>
    <rect x="112" y="148" width="376" height="186" fill="${palette.glow}" opacity="0.16"/>
    <rect x="126" y="268" width="348" height="10" rx="3" fill="${palette.wood}"/>
    <rect x="102" y="140" width="14" height="258" rx="5" fill="${palette.woodDark}"/>
    <rect x="484" y="140" width="14" height="258" rx="5" fill="${palette.woodDark}"/>
    <rect x="96" y="326" width="408" height="14" rx="5" fill="${palette.counter}"/>
    <rect x="106" y="340" width="388" height="56" fill="${palette.wood}"/>
    ${planks}
    <rect x="106" y="340" width="388" height="9" fill="${palette.woodDark}" opacity="0.6"/>
  </g>`;
}

/** Chapter weather/light extras that are identical in both panels. */
function drawChapterAtmosphere(chapter) {
  if (chapter.weather === 'sunset') {
    return `<g class="atmosphere"><circle cx="86" cy="300" r="46" fill="#ffb35c" opacity="0.9"/>
      <circle cx="86" cy="300" r="62" fill="#ffb35c" opacity="0.25"/></g>`;
  }
  if (chapter.weather === 'dawn') {
    return `<g class="atmosphere"><circle cx="528" cy="292" r="38" fill="#ffe3b3" opacity="0.95"/>
      <circle cx="528" cy="292" r="56" fill="#ffe3b3" opacity="0.3"/></g>`;
  }
  if (chapter.weather === 'festival') {
    return `<g class="atmosphere">${drawFirework(250, 52, '#ef476f', '#ffd166')}</g>`;
  }
  return '';
}

/**
 * Render one panel as a standalone SVG string.
 * `applied` is the Set of mutation ids active in this panel (empty = original).
 * `uid` keeps gradient ids unique when both panels share one document.
 */
export function buildSceneSVG(chapter, applied, uid) {
  const p = chapter.palette;
  const has = (id) => applied.has(id);
  const festival = chapter.weather === 'festival';
  const showFirework = festival !== has('firework'); // appear / vanish toggle

  return `<svg class="scene" viewBox="0 0 ${PANEL_WIDTH} ${PANEL_HEIGHT}"
      preserveAspectRatio="xMidYMid slice" role="img"
      aria-label="${chapter.name} market stall">
    <defs>
      <linearGradient id="sky-${uid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${p.skyTop}"/>
        <stop offset="0.55" stop-color="${p.skyMid}"/>
        <stop offset="1" stop-color="${p.skyBot}"/>
      </linearGradient>
      <radialGradient id="lampglow-${uid}" cx="0.5" cy="0.52" r="0.55">
        <stop offset="0" stop-color="${p.glow}" stop-opacity="0.34"/>
        <stop offset="1" stop-color="${p.glow}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="${PANEL_WIDTH}" height="${PANEL_HEIGHT}" fill="url(#sky-${uid})"/>
    ${drawBackgroundStars(chapter.weather === 'sunset' || chapter.weather === 'dawn' ? 0.35 : 0.9)}
    ${has('star-cluster') ? '' : drawStarCluster(168, 42)}
    ${drawMoon(512, 56, has('moon-flip'))}
    ${showFirework ? drawFirework(406, 58, '#4cc9f0', '#ffd166') : ''}
    ${drawChapterAtmosphere(chapter)}
    ${drawFerrisWheel(86, 140, 78, p.silhouette, has('ferris-cabin') ? '#06d6a0' : '#e63946')}
    ${drawSkyline(p.silhouette)}
    <rect x="0" y="392" width="${PANEL_WIDTH}" height="68" fill="${p.ground}"/>
    <rect x="0" y="392" width="${PANEL_WIDTH}" height="5" fill="${p.groundLine}"/>
    <ellipse cx="300" cy="404" rx="250" ry="16" fill="${p.glow}" opacity="0.12"/>
    ${drawPuddle(356, 448, !has('puddle-moon'))}
    ${has('leaf-cluster') ? drawLeafCluster(502, 450) : ''}
    ${drawParasol(62, 306, has('parasol-pattern'))}
    ${drawBicycle(524, 390, has('bicycle-wheel') ? '#ef476f' : '#cfd8dc')}
    ${drawStallFrame(p)}
    <rect x="100" y="140" width="400" height="262" fill="url(#lampglow-${uid})"/>
    ${drawDrinkBottles(172, 242, has('drink-bottles'))}
    ${drawWatermelon(230, 258, !has('watermelon'))}
    ${drawBananaBunch(338, 238, has('banana-resize'))}
    ${drawCandyJar(436, 242, has('candy-jar'))}
    ${drawVendor(306, 262, has('vendor-hat') ? '#4361ee' : '#e4572e', !has('vendor-scarf'))}
    ${has('corn-basket') ? '' : drawCornBasket(104, 296)}
    ${drawMangoPyramid(168, 296, has('mango-count') ? 2 : 3)}
    ${drawRambutanPile(240, 300, has('rambutan-colour'))}
    ${drawSatayGrill(396, 302, has('satay-count') ? 3 : 5, !has('smoke-vanish'))}
    ${drawCoconuts(486, 322, has('coconut-count') ? 2 : 3)}
    ${drawPriceTag(300, 352, has('price-tag'))}
    ${drawKite(520, 252, !has('kite-bows'))}
    ${drawAwning(p, has('awning-stripe') ? '#2a9d8f' : null)}
    ${drawBunting(has('bunting-recolour') ? '#4cc9f0' : '#ffd166', has('bunting-pattern') ? 'dots' : 'stripes')}
    ${drawStringLights(has('bulb-dark') ? 2 : -1, p.glow)}
    ${drawSign(has('sign-icon') ? 'fish' : 'chicken')}
    ${drawLantern(122, 202, has('lantern-recolour') ? '#2a9d8f' : '#e63946', has('lantern-recolour') ? '#1d6a5f' : '#a41623')}
    ${has('lantern-vanish') ? '' : drawLantern(484, 202, '#f2a541', '#c46a1b')}
    ${has('flower-pot') ? '' : drawFlowerPot(92, 404)}
    ${has('cat-vanish') ? '' : drawCat(172, 402, has('cat-tail'), has('cat-eyes'))}
    ${drawStool(has('stool-move') ? 318 : 262, 412)}
    ${has('bucket-appear') ? drawBucket(334, 410) : ''}
    ${drawCrate(432, 404, has('crate-stencil') ? 'fish' : 'mango')}
    ${chapter.weather === 'rain' ? drawRain() : ''}
  </svg>`;
}

/**
 * Marker overlay for one panel: numbered coral rings on found differences,
 * an optional pulsing hint ring, a transient wrong-click X, and the keyboard
 * reticle. Drawn in the same panel space, stacked above the scene.
 */
export function buildMarkerSVG({ found, hintTarget, wrongMark, reticle }) {
  let out = '';
  found.forEach((m, i) => {
    const badgeX = m.x + m.r * 0.72;
    const badgeY = m.y - m.r * 0.72;
    out += `<g class="marker found-marker">
      <circle cx="${m.x}" cy="${m.y}" r="${m.r}" fill="none" stroke="#ffffff" stroke-width="11" opacity="0.92"/>
      <circle cx="${m.x}" cy="${m.y}" r="${m.r}" fill="none" stroke="#ff4d5e" stroke-width="6.5"/>
      <circle cx="${badgeX}" cy="${badgeY}" r="14" fill="#ff4d5e" stroke="#ffffff" stroke-width="3.4"/>
      <text x="${badgeX}" y="${badgeY + 5.5}" text-anchor="middle" font-size="16"
        font-weight="800" fill="#ffffff" font-family="inherit">${i + 1}</text>
    </g>`;
  });
  if (hintTarget) {
    out += `<g class="marker hint-marker">
      <circle class="hint-pulse" cx="${hintTarget.x}" cy="${hintTarget.y}" r="${hintTarget.r + 9}"
        fill="none" stroke="#ffd166" stroke-width="5" stroke-dasharray="10 8"/>
      <circle cx="${hintTarget.x}" cy="${hintTarget.y}" r="${hintTarget.r + 20}"
        fill="none" stroke="#ffd166" stroke-width="3" opacity="0.55"/>
    </g>`;
  }
  if (wrongMark) {
    const { x, y } = wrongMark;
    out += `<g class="marker wrong-marker" stroke="#ff3355" stroke-width="7" stroke-linecap="round">
      <line x1="${x - 15}" y1="${y - 15}" x2="${x + 15}" y2="${y + 15}"/>
      <line x1="${x + 15}" y1="${y - 15}" x2="${x - 15}" y2="${y + 15}"/>
    </g>`;
  }
  if (reticle && reticle.visible) {
    const { x, y } = reticle;
    out += `<g class="marker reticle" fill="none">
      <circle cx="${x}" cy="${y}" r="31" stroke="#14143a" stroke-width="8" opacity="0.55"/>
      <circle cx="${x}" cy="${y}" r="31" stroke="#ffd166" stroke-width="4.4"/>
      <path d="M ${x - 46} ${y} h 20 M ${x + 26} ${y} h 20 M ${x} ${y - 46} v 20 M ${x} ${y + 26} v 20"
        stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>
      <circle cx="${x}" cy="${y}" r="4.2" fill="#ffd166"/>
    </g>`;
  }
  return `<svg class="markers" viewBox="0 0 ${PANEL_WIDTH} ${PANEL_HEIGHT}"
    preserveAspectRatio="xMidYMid slice" aria-hidden="true">${out}</svg>`;
}
