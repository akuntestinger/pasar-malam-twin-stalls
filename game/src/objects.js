// objects.js — the stall's object library.
//
// Every prop in the night market is a small named function returning an SVG
// fragment in panel space (600 x 460). scene.js composes them; mutations.js
// decides which variant the copycat stall gets. Keeping one function per
// object is what makes the two panels pixel-identical except for the seeded
// mistakes — there is no second drawing to drift out of sync.

const n = (v) => Math.round(v * 10) / 10;

/** Crescent moon; `flipped` mirrors the horns to the other side. */
export function drawMoon(x, y, flipped) {
  // Crescent = full disc minus an offset disc (even-odd fill), so the horns
  // point right normally and left when the copycat flips it.
  const cut = flipped ? -18 : 18;
  const disc = (cx, cy, r) =>
    `M ${cx - r} ${cy} a ${r} ${r} 0 1 0 ${r * 2} 0 a ${r} ${r} 0 1 0 ${-r * 2} 0`;
  return `<g class="obj moon">
    <circle cx="${x}" cy="${y}" r="31" fill="#ffe9a8" opacity="0.10"/>
    <path d="${disc(x, y, 27)} ${disc(x + cut, y, 21)}" fill="#ffedb0" fill-rule="evenodd"/>
  </g>`;
}

/** A little cluster of four-point stars (one mutation slot). */
export function drawStarCluster(x, y) {
  const star = (cx, cy, r, fill) =>
    `<path d="M ${cx} ${cy - r} L ${cx + r * 0.28} ${cy - r * 0.28} L ${cx + r} ${cy}
             L ${cx + r * 0.28} ${cy + r * 0.28} L ${cx} ${cy + r}
             L ${cx - r * 0.28} ${cy + r * 0.28} L ${cx - r} ${cy}
             L ${cx - r * 0.28} ${cy - r * 0.28} Z" fill="${fill}"/>`;
  return `<g class="obj stars">${star(x - 22, y, 13, '#fff6d8')}${star(x + 8, y - 12, 10, '#ffe9a8')}${star(x + 26, y + 10, 8, '#ffffff')}</g>`;
}

/** Scattered background stars, identical in both panels. */
export function drawBackgroundStars(opacity) {
  const pts = [
    [40, 30], [120, 78], [230, 26], [320, 44], [368, 96], [462, 30],
    [556, 104], [268, 84], [64, 112], [540, 150], [196, 108], [428, 118],
  ];
  return `<g class="obj bg-stars" fill="#ffffff" opacity="${opacity}">${
    pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 === 0 ? 2.4 : 1.6}"/>`).join('')
  }</g>`;
}

/** Firework burst with trailing sparks. */
export function drawFirework(x, y, colourA, colourB) {
  let rays = '';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const inner = 10, outer = i % 2 ? 30 : 40;
    rays += `<line x1="${n(x + Math.cos(a) * inner)}" y1="${n(y + Math.sin(a) * inner)}"
      x2="${n(x + Math.cos(a) * outer)}" y2="${n(y + Math.sin(a) * outer)}"
      stroke="${i % 2 ? colourA : colourB}" stroke-width="3.4" stroke-linecap="round"/>
      <circle cx="${n(x + Math.cos(a) * (outer + 5))}" cy="${n(y + Math.sin(a) * (outer + 5))}" r="3" fill="${i % 2 ? colourB : colourA}"/>`;
  }
  return `<g class="obj firework">${rays}<circle cx="${x}" cy="${y}" r="5" fill="#fff6d8"/></g>`;
}

/**
 * Ferris wheel behind the stall. Cabins ride the rim; the top cabin is a
 * mutation slot (`topCabinColour`).
 */
export function drawFerrisWheel(cx, cy, r, silhouette, topCabinColour) {
  const cabinColours = ['#e63946', '#ffd166', '#2a9d8f', '#f4845f', '#6a4c93', '#4cc9f0', '#ef476f', '#90be6d'];
  let spokes = '', cabins = '';
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + (i / 8) * Math.PI * 2;
    const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
    spokes += `<line x1="${cx}" y1="${cy}" x2="${n(px)}" y2="${n(py)}" stroke="${silhouette}" stroke-width="3"/>`;
    const fill = i === 0 ? topCabinColour : cabinColours[i];
    cabins += `<g><line x1="${n(px)}" y1="${n(py)}" x2="${n(px)}" y2="${n(py + 8)}" stroke="${silhouette}" stroke-width="2.4"/>
      <rect x="${n(px - 11)}" y="${n(py + 8)}" width="22" height="16" rx="5" fill="${fill}"/>
      <rect x="${n(px - 7)}" y="${n(py + 11)}" width="14" height="7" rx="2" fill="#fff8e1" opacity="0.85"/></g>`;
  }
  return `<g class="obj ferris">
    <path d="M ${cx - 34} ${cy + r + 58} L ${cx} ${cy} L ${cx + 34} ${cy + r + 58}" fill="none" stroke="${silhouette}" stroke-width="5"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${silhouette}" stroke-width="4"/>
    <circle cx="${cx}" cy="${cy}" r="${r - 16}" fill="none" stroke="${silhouette}" stroke-width="2" opacity="0.7"/>
    ${spokes}${cabins}
    <circle cx="${cx}" cy="${cy}" r="8" fill="#ffd166"/>
  </g>`;
}

/** Striped awning with scalloped valance; centre stripe is a mutation slot. */
export function drawAwning(palette, centreStripeColour) {
  const x0 = 84, x1 = 516, yTop = 92, yBot = 142, stripes = 12;
  const w = (x1 - x0) / stripes;
  let body = '', scallops = '';
  for (let i = 0; i < stripes; i++) {
    const isCentre = i === 5 || i === 6;
    const fill = isCentre && centreStripeColour
      ? centreStripeColour
      : (i % 2 ? palette.awningB : palette.awningA);
    const skew = (i - stripes / 2) * 1.6;
    body += `<path d="M ${n(x0 + i * w + skew)} ${yTop} L ${n(x0 + (i + 1) * w + skew)} ${yTop}
      L ${n(x0 + (i + 1) * w)} ${yBot} L ${n(x0 + i * w)} ${yBot} Z" fill="${fill}"/>`;
    scallops += `<path d="M ${n(x0 + i * w)} ${yBot} a ${n(w / 2)} 13 0 0 0 ${n(w)} 0 Z" fill="${fill}"/>`;
  }
  return `<g class="obj awning">${body}${scallops}
    <rect x="${x0 - 6}" y="${yTop - 8}" width="${x1 - x0 + 12}" height="10" rx="5" fill="${palette.woodDark}"/></g>`;
}

/** Hand-painted sign: icon (chicken or fish) over the stall's name. */
export function drawSign(icon) {
  const chicken = `<g transform="translate(300 167) scale(1.25)">
      <ellipse cx="0" cy="4" rx="17" ry="12" fill="#f4845f"/>
      <ellipse cx="-3" cy="5" rx="10" ry="7" fill="#c75b39"/>
      <circle cx="14" cy="-6" r="8" fill="#f79d7a"/>
      <path d="M 10 -13 q 3 -7 8 -3 q 5 -5 7 1 q -6 4 -15 2" fill="#e63946"/>
      <path d="M 21 -6 l 9 3 l -9 4 Z" fill="#f2a541"/>
      <circle cx="16" cy="-7" r="2" fill="#22223b"/>
      <path d="M -14 0 q -12 -10 -16 -2 q 8 2 10 8 q -8 -2 -12 4 q 10 4 18 -2 Z" fill="#ffd166"/>
    </g>`;
  const fish = `<g transform="translate(300 167) scale(1.2)">
      <path d="M -24 2 Q -4 -16 20 -4 Q 28 0 20 6 Q -4 18 -24 2 Z" fill="#4cc9f0"/>
      <path d="M -22 2 L -36 -10 L -34 14 Z" fill="#2a9d8f"/>
      <circle cx="12" cy="-2" r="3" fill="#14213d"/>
      <path d="M -6 -8 q 6 10 0 18 M 4 -9 q 6 11 0 19" fill="none" stroke="#ffffff" stroke-width="2.6" opacity="0.8"/>
    </g>`;
  return `<g class="obj sign">
    <line x1="238" y1="142" x2="238" y2="152" stroke="#3a2a1a" stroke-width="3"/>
    <line x1="362" y1="142" x2="362" y2="152" stroke="#3a2a1a" stroke-width="3"/>
    <rect x="214" y="150" width="172" height="54" rx="10" fill="#fff3d6" stroke="#7a4a2b" stroke-width="4"/>
    ${icon === 'fish' ? fish : chicken}
    <text x="300" y="198" text-anchor="middle" font-size="15" font-weight="800"
      letter-spacing="2" fill="#7a3b1e" font-family="inherit">SATE &amp; MANGGA</text>
  </g>`;
}

/** String of glowing bulbs sagging under the awning; one can go dark. */
export function drawStringLights(darkIndex, glow) {
  let bulbs = '';
  const count = 11;
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const x = 108 + t * 384;
    const y = 146 + Math.sin(t * Math.PI) * 16;
    const dark = i === darkIndex;
    bulbs += `<line x1="${n(x)}" y1="${n(y - 7)}" x2="${n(x)}" y2="${n(y)}" stroke="#2b2b3a" stroke-width="2"/>
      ${dark ? '' : `<circle cx="${n(x)}" cy="${n(y + 4)}" r="11" fill="${glow}" opacity="0.35"/>`}
      <circle cx="${n(x)}" cy="${n(y + 4)}" r="6.4" fill="${dark ? '#3d405b' : '#ffe9a8'}" stroke="${dark ? '#22223b' : '#f2a541'}" stroke-width="1.6"/>`;
  }
  return `<g class="obj string-lights">
    <path d="M 108 139 Q 300 178 492 139" fill="none" stroke="#2b2b3a" stroke-width="2.4"/>${bulbs}</g>`;
}

/** Bunting flags across the top corners; flags can swap pattern/colour. */
export function drawBunting(leftColour, rightPattern) {
  const flag = (x, y, fill, pattern) => {
    const dots = pattern === 'dots'
      ? `<circle cx="${x}" cy="${y + 10}" r="3.4" fill="#ffffff"/><circle cx="${x - 8}" cy="${y + 18}" r="3" fill="#ffffff"/><circle cx="${x + 8}" cy="${y + 18}" r="3" fill="#ffffff"/>`
      : `<path d="M ${x - 13} ${y + 12} L ${x + 13} ${y + 12}" stroke="#ffffff" stroke-width="4"/>`;
    return `<g><path d="M ${x - 19} ${y} L ${x + 19} ${y} L ${x} ${y + 40} Z" fill="${fill}" stroke="#2b2b3a" stroke-width="2"/>${dots}</g>`;
  };
  return `<g class="obj bunting">
    <path d="M 96 108 Q 170 138 244 116" fill="none" stroke="#2b2b3a" stroke-width="2.2"/>
    <path d="M 356 116 Q 430 138 504 108" fill="none" stroke="#2b2b3a" stroke-width="2.2"/>
    ${flag(150, 118, leftColour, 'stripes')}
    ${flag(196, 128, '#2a9d8f', 'dots')}
    ${flag(404, 128, '#ffd166', 'stripes')}
    ${flag(452, 118, '#7b2d8b', rightPattern)}
  </g>`;
}

/** Round paper lantern with ribs and a tassel. */
export function drawLantern(x, y, colour, darkColour) {
  let ribs = '';
  for (const dx of [-16, -8, 0, 8, 16]) {
    ribs += `<path d="M ${x + dx} ${y - 24} Q ${x + dx * 1.25} ${y} ${x + dx} ${y + 24}" fill="none" stroke="${darkColour}" stroke-width="2" opacity="0.55"/>`;
  }
  return `<g class="obj lantern">
    <line x1="${x}" y1="${y - 52}" x2="${x}" y2="${y - 26}" stroke="#2b2b3a" stroke-width="2.4"/>
    <circle cx="${x}" cy="${y}" r="34" fill="${colour}" opacity="0.28"/>
    <ellipse cx="${x}" cy="${y}" rx="27" ry="26" fill="${colour}"/>
    ${ribs}
    <rect x="${x - 10}" y="${y - 30}" width="20" height="7" rx="2" fill="#7a4a2b"/>
    <rect x="${x - 10}" y="${y + 23}" width="20" height="7" rx="2" fill="#7a4a2b"/>
    <path d="M ${x} ${y + 30} l -4 16 M ${x} ${y + 30} l 0 18 M ${x} ${y + 30} l 4 16" stroke="#ffd166" stroke-width="2.6" stroke-linecap="round"/>
  </g>`;
}

/** Pyramid of mangoes on a woven tray; `rows` shrinks the pile. */
export function drawMangoPyramid(x, y, rows) {
  const mango = (cx, cy) => `<g><ellipse cx="${cx}" cy="${cy}" rx="17" ry="14" fill="#f6a83b"/>
    <ellipse cx="${cx - 5}" cy="${cy - 5}" rx="7" ry="5" fill="#ffd166"/>
    <path d="M ${cx} ${cy - 13} q 4 -7 11 -6 q -2 7 -11 6" fill="#2a9d8f"/></g>`;
  const layout = rows >= 3
    ? [[-34, 0], [0, 0], [34, 0], [-17, -22], [17, -22], [0, -44]]
    : [[-20, 0], [16, 0], [-2, -22]];
  return `<g class="obj mangoes">
    <path d="M ${x - 56} ${y + 14} L ${x + 56} ${y + 14} L ${x + 44} ${y + 28} L ${x - 44} ${y + 28} Z" fill="#a9713f"/>
    ${layout.map(([dx, dy]) => mango(x + dx, y + dy)).join('')}
  </g>`;
}

/** Spiky rambutan pile — or purple mangosteens when the copycat strikes. */
export function drawRambutanPile(x, y, purple) {
  const fruit = (cx, cy) => {
    if (purple) {
      return `<g><circle cx="${cx}" cy="${cy}" r="15" fill="#6a2a6e"/>
        <circle cx="${cx - 5}" cy="${cy - 5}" r="5" fill="#9b4d9e"/>
        <path d="M ${cx - 8} ${cy - 13} q 8 -7 16 0 q -8 5 -16 0" fill="#2a9d8f"/></g>`;
    }
    let spikes = '';
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      spikes += `<line x1="${n(cx + Math.cos(a) * 12)}" y1="${n(cy + Math.sin(a) * 12)}"
        x2="${n(cx + Math.cos(a) * 19)}" y2="${n(cy + Math.sin(a) * 19)}"
        stroke="#c9184a" stroke-width="2.6" stroke-linecap="round"/>`;
    }
    return `<g>${spikes}<circle cx="${cx}" cy="${cy}" r="14" fill="#e63946"/>
      <circle cx="${cx - 4}" cy="${cy - 4}" r="5" fill="#ff8fa3"/></g>`;
  };
  return `<g class="obj rambutans">
    <path d="M ${x - 52} ${y + 16} L ${x + 52} ${y + 16} L ${x + 40} ${y + 30} L ${x - 40} ${y + 30} Z" fill="#2a7d6f"/>
    ${fruit(x - 30, y + 2)}${fruit(x + 2, y + 4)}${fruit(x + 32, y + 2)}${fruit(x - 14, y - 20)}${fruit(x + 18, y - 20)}
  </g>`;
}

/** Satay grill: skewers over coals, smoke curls above. */
export function drawSatayGrill(x, y, skewerCount, withSmoke) {
  let skewers = '';
  for (let i = 0; i < skewerCount; i++) {
    const sx = x - 36 + i * 18 + (skewerCount === 3 ? 18 : 0);
    skewers += `<g transform="rotate(-14 ${sx} ${y})">
      <line x1="${sx}" y1="${y + 16}" x2="${sx}" y2="${y - 34}" stroke="#d9b380" stroke-width="3"/>
      <rect x="${sx - 8}" y="${y - 34}" width="16" height="13" rx="5" fill="#a0522d"/>
      <rect x="${sx - 8}" y="${y - 20}" width="16" height="13" rx="5" fill="#c46a35"/>
      <rect x="${sx - 8}" y="${y - 6}" width="16" height="13" rx="5" fill="#8a4a26"/>
    </g>`;
  }
  const smoke = withSmoke
    ? `<g fill="none" stroke="#e8e6f0" stroke-width="5" stroke-linecap="round" opacity="0.75">
        <path d="M ${x - 16} ${y - 48} q -10 -16 2 -26 q 12 -10 4 -24"/>
        <path d="M ${x + 14} ${y - 48} q 10 -16 -2 -26 q -12 -10 -4 -24"/>
      </g>`
    : '';
  return `<g class="obj satay">${smoke}
    <rect x="${x - 54}" y="${y + 8}" width="108" height="22" rx="6" fill="#3d405b"/>
    <ellipse cx="${x - 30}" cy="${y + 14}" rx="13" ry="6" fill="#f4572e"/>
    <ellipse cx="${x}" cy="${y + 16}" rx="15" ry="7" fill="#ff8c42"/>
    <ellipse cx="${x + 30}" cy="${y + 14}" rx="13" ry="6" fill="#f4572e"/>
    ${skewers}
    <path d="M ${x - 44} ${y + 30} l -6 12 M ${x + 44} ${y + 30} l 6 12" stroke="#2b2b3a" stroke-width="4"/>
  </g>`;
}

/** Glass candy jar; contents swap colour + shape with the mutation. */
export function drawCandyJar(x, y, swapped) {
  const candies = swapped
    ? [[-14, 6, '#4cc9f0'], [4, 10, '#4361ee'], [16, -2, '#90e0ef'], [-6, -8, '#4361ee'], [12, -16, '#4cc9f0'], [-16, -14, '#90e0ef']]
    : [[-14, 6, '#ef476f'], [4, 10, '#ffd166'], [16, -2, '#06d6a0'], [-6, -8, '#ef476f'], [12, -16, '#ffd166'], [-16, -14, '#06d6a0']];
  return `<g class="obj candy-jar">
    <rect x="${x - 28}" y="${y - 30}" width="56" height="62" rx="12" fill="#dff3f7" opacity="0.55"/>
    ${candies.map(([dx, dy, c]) => `<circle cx="${x + dx}" cy="${y + dy}" r="10" fill="${c}"/><circle cx="${x + dx - 3}" cy="${y + dy - 3}" r="3.4" fill="#ffffff" opacity="0.75"/>`).join('')}
    <rect x="${x - 28}" y="${y - 30}" width="56" height="62" rx="12" fill="none" stroke="#bfe3ea" stroke-width="3"/>
    <rect x="${x - 20}" y="${y - 42}" width="40" height="13" rx="5" fill="#e63946"/>
    <circle cx="${x}" cy="${y - 46}" r="6" fill="#ffd166"/>
  </g>`;
}

/** Row of bottled drinks on the back shelf. */
export function drawDrinkBottles(x, y, swapped) {
  const colours = swapped ? ['#6a4c93', '#9b5de5', '#f15bb5'] : ['#06d6a0', '#ffd166', '#ef476f'];
  return `<g class="obj bottles">${colours.map((c, i) => {
    const bx = x - 30 + i * 30;
    return `<g><rect x="${bx - 11}" y="${y - 26}" width="22" height="52" rx="8" fill="${c}"/>
      <rect x="${bx - 5}" y="${y - 40}" width="10" height="16" rx="3" fill="${c}"/>
      <rect x="${bx - 6}" y="${y - 46}" width="12" height="7" rx="2" fill="#fff3d6"/>
      <rect x="${bx - 11}" y="${y - 8}" width="22" height="16" fill="#fff8e1" opacity="0.9"/>
      <circle cx="${bx}" cy="${y}" r="4.4" fill="${c}"/></g>`;
  }).join('')}</g>`;
}

/** Watermelon half; stripes can vanish. */
export function drawWatermelon(x, y, striped) {
  const stripes = striped
    ? `<path d="M ${x - 22} ${y - 16} q 6 22 0 38 M ${x} ${y - 20} q 5 24 0 44 M ${x + 22} ${y - 16} q -6 22 0 38"
         fill="none" stroke="#1d6a4f" stroke-width="6" stroke-linecap="round"/>`
    : '';
  return `<g class="obj watermelon">
    <path d="M ${x - 36} ${y - 6} A 36 30 0 0 0 ${x + 36} ${y - 6} Z" fill="#2a9d5c"/>
    ${stripes}
    <path d="M ${x - 30} ${y - 8} A 30 24 0 0 0 ${x + 30} ${y - 8} Z" fill="#ef476f"/>
    ${[[-16, 2], [0, 8], [16, 2], [-8, -2], [9, -3]].map(([dx, dy]) =>
      `<ellipse cx="${x + dx}" cy="${y + dy}" rx="2.6" ry="3.8" fill="#22223b"/>`).join('')}
  </g>`;
}

/** Hanging banana bunch; the copycat's bunch is comically large. */
export function drawBananaBunch(x, y, huge) {
  const s = huge ? 1.55 : 1;
  const banana = (rot) => `<path d="M 0 0 Q ${14 * s} ${26 * s} ${4 * s} ${46 * s} Q ${-8 * s} ${30 * s} ${-6 * s} ${4 * s} Z"
    fill="#ffd60a" stroke="#e0a800" stroke-width="1.6" transform="rotate(${rot})"/>`;
  return `<g class="obj bananas" transform="translate(${x} ${y - 34})">
    <line x1="0" y1="-16" x2="0" y2="2" stroke="#2b2b3a" stroke-width="2.6"/>
    ${banana(-26)}${banana(0)}${banana(26)}
    <rect x="-6" y="-4" width="12" height="10" rx="3" fill="#7a4a2b"/>
  </g>`;
}

/** Diamond kite leaning by the post; tail bows can go missing. */
export function drawKite(x, y, withBows) {
  const bows = withBows
    ? [[-6, 44], [6, 62], [-6, 80]].map(([dx, dy]) =>
        `<path d="M ${x + dx} ${y + dy} l -11 -6 l 0 12 Z M ${x + dx} ${y + dy} l 11 -6 l 0 12 Z" fill="#ffd166"/>`).join('')
    : '';
  return `<g class="obj kite">
    <path d="M ${x} ${y - 38} L ${x + 26} ${y} L ${x} ${y + 42} L ${x - 26} ${y} Z" fill="#ef476f"/>
    <path d="M ${x} ${y - 38} L ${x + 26} ${y} L ${x} ${y} Z" fill="#ffd166"/>
    <path d="M ${x} ${y} L ${x - 26} ${y} L ${x} ${y + 42} Z" fill="#06d6a0"/>
    <path d="M ${x} ${y + 42} q -8 22 2 44" fill="none" stroke="#fff3d6" stroke-width="2.4"/>
    ${bows}
  </g>`;
}

/** Basket of corn cobs at the counter's end. */
export function drawCornBasket(x, y) {
  const cob = (cx, rot) => `<g transform="rotate(${rot} ${cx} ${y})">
    <rect x="${cx - 9}" y="${y - 38}" width="18" height="42" rx="9" fill="#ffd60a"/>
    <path d="M ${cx - 9} ${y - 24} h 18 M ${cx - 9} ${y - 12} h 18 M ${cx} ${y - 38} v 42" stroke="#e0a800" stroke-width="2"/>
    <path d="M ${cx - 9} ${y + 2} q -14 10 -8 22 q 10 -6 12 -16 Z" fill="#2a9d5c"/></g>`;
  return `<g class="obj corn">${cob(x - 18, -12)}${cob(x + 4, 4)}${cob(x + 24, 16)}
    <path d="M ${x - 36} ${y + 4} L ${x + 38} ${y + 4} L ${x + 28} ${y + 34} L ${x - 26} ${y + 34} Z" fill="#a9713f"/>
    <path d="M ${x - 34} ${y + 16} h 68" stroke="#7a4a2b" stroke-width="4"/></g>`;
}

/** Pile of coconuts with straws; one can roll away. */
export function drawCoconuts(x, y, count) {
  const nut = (cx, cy, straw) => `<g><circle cx="${cx}" cy="${cy}" r="17" fill="#5c8a4d"/>
    <circle cx="${cx - 5}" cy="${cy - 6}" r="6" fill="#7fb069"/>
    ${straw ? `<line x1="${cx + 4}" y1="${cy - 12}" x2="${cx + 14}" y2="${cy - 30}" stroke="#ef476f" stroke-width="4" stroke-linecap="round"/>` : ''}</g>`;
  const all = [nut(x - 20, y + 8, false), nut(x + 18, y + 8, false), nut(x, y - 16, true)];
  return `<g class="obj coconuts">${all.slice(0, count).join('')}</g>`;
}

/** Hanging price tag; flipped blank by the copycat. */
export function drawPriceTag(x, y, blank) {
  return `<g class="obj price-tag">
    <line x1="${x}" y1="${y - 34}" x2="${x}" y2="${y - 16}" stroke="#2b2b3a" stroke-width="2.2"/>
    <g transform="rotate(-8 ${x} ${y})">
      <rect x="${x - 30}" y="${y - 17}" width="60" height="36" rx="7" fill="${blank ? '#cbb9a0' : '#fff3d6'}" stroke="#7a4a2b" stroke-width="3"/>
      ${blank ? '' : `<text x="${x}" y="${y + 7}" text-anchor="middle" font-size="19" font-weight="800" fill="#c9184a" font-family="inherit">5rb</text>`}
      <circle cx="${x - 20}" cy="${y - 8}" r="3.6" fill="#7a4a2b"/>
    </g></g>`;
}

/** The vendor behind the counter: hat, scarf and a cheerful wave. */
export function drawVendor(x, y, hatColour, withScarf) {
  return `<g class="obj vendor">
    <path d="M ${x - 30} ${y + 62} q 0 -44 30 -44 q 30 0 30 44 Z" fill="#2a9d8f"/>
    ${withScarf ? `<path d="M ${x - 20} ${y + 16} q 20 12 40 0 l -4 16 q -16 8 -32 0 Z" fill="#ffd166"/>
      <rect x="${x + 8}" y="${y + 26}" width="13" height="30" rx="5" fill="#f2a541"/>` : ''}
    <circle cx="${x}" cy="${y - 8}" r="24" fill="#c98a5e"/>
    <circle cx="${x - 8}" cy="${y - 10}" r="3" fill="#22223b"/>
    <circle cx="${x + 8}" cy="${y - 10}" r="3" fill="#22223b"/>
    <path d="M ${x - 8} ${y + 2} q 8 7 16 0" fill="none" stroke="#22223b" stroke-width="2.8" stroke-linecap="round"/>
    <circle cx="${x - 16}" cy="${y}" r="5" fill="#e58e6d" opacity="0.8"/>
    <circle cx="${x + 16}" cy="${y}" r="5" fill="#e58e6d" opacity="0.8"/>
    <path d="M ${x - 30} ${y - 26} q 30 -26 60 0 q -30 8 -60 0" fill="${hatColour}"/>
    <path d="M ${x - 18} ${y - 28} q 4 -20 18 -20 q 14 0 18 20 q -18 6 -36 0" fill="${hatColour}"/>
    <path d="M ${x + 28} ${y + 34} q 24 -14 26 -36" fill="none" stroke="#c98a5e" stroke-width="11" stroke-linecap="round"/>
    <circle cx="${x + 55}" cy="${y - 4}" r="8" fill="#c98a5e"/>
  </g>`;
}

/** Sleeping cat under the counter; tail side and eyes are slots. */
export function drawCat(x, y, tailFlipped, eyesOpen) {
  const tailDir = tailFlipped ? -1 : 1;
  const eyes = eyesOpen
    ? `<circle cx="${x + 26}" cy="${y - 6}" r="3.4" fill="#14213d"/><circle cx="${x + 38}" cy="${y - 6}" r="3.4" fill="#14213d"/>`
    : `<path d="M ${x + 22} ${y - 6} q 4 3 8 0 M ${x + 34} ${y - 6} q 4 3 8 0" fill="none" stroke="#14213d" stroke-width="2.4" stroke-linecap="round"/>`;
  return `<g class="obj cat">
    <ellipse cx="${x}" cy="${y + 16}" rx="46" ry="9" fill="#000000" opacity="0.22"/>
    <path d="M ${x - 34 * tailDir} ${y + 8} q ${-26 * tailDir} -4 ${-22 * tailDir} -26"
      fill="none" stroke="#f4845f" stroke-width="10" stroke-linecap="round"/>
    <path d="M ${x - 34 * tailDir} ${y + 8} q ${-26 * tailDir} -4 ${-22 * tailDir} -26"
      fill="none" stroke="#c75b39" stroke-width="10" stroke-linecap="round" stroke-dasharray="7 12"/>
    <ellipse cx="${x}" cy="${y + 4}" rx="40" ry="21" fill="#f4845f" stroke="#c75b39" stroke-width="2.4"/>
    <path d="M ${x - 18} ${y - 14} q 4 10 0 20 M ${x - 2} ${y - 17} q 4 12 0 24" fill="none" stroke="#c75b39" stroke-width="5" stroke-linecap="round"/>
    <circle cx="${x + 32}" cy="${y - 9}" r="18" fill="#f79d7a" stroke="#c75b39" stroke-width="2.2"/>
    <path d="M ${x + 18} ${y - 22} l -5 -18 l 16 9 Z M ${x + 42} ${y - 22} l 6 -18 l 13 11 Z" fill="#c75b39"/>
    <path d="M ${x + 20} ${y - 25} l -2 -9 l 8 5 Z M ${x + 45} ${y - 25} l 3 -9 l 7 6 Z" fill="#ffc4b2"/>
    <path d="M ${x + 44} ${y - 4} l 14 -3 M ${x + 44} ${y} l 14 2" stroke="#fff3d6" stroke-width="2" stroke-linecap="round"/>
    ${eyes}
    <path d="M ${x + 30} ${y + 2} q 3 3 6 0" fill="none" stroke="#14213d" stroke-width="2.2" stroke-linecap="round"/>
    <ellipse cx="${x + 14}" cy="${y + 18}" rx="13" ry="6" fill="#f79d7a"/>
    ${eyesOpen ? '' : `<text x="${x + 52}" y="${y - 26}" font-size="17" font-weight="800" fill="#cfd8ff" font-family="inherit">z</text>
    <text x="${x + 64}" y="${y - 40}" font-size="13" font-weight="800" fill="#cfd8ff" opacity="0.75" font-family="inherit">z</text>`}
  </g>`;
}

/** Wooden stool; the copycat's has slid sideways. */
export function drawStool(x, y) {
  return `<g class="obj stool">
    <rect x="${x - 28}" y="${y - 22}" width="56" height="12" rx="5" fill="#a9713f"/>
    <path d="M ${x - 20} ${y - 10} l -6 34 M ${x + 20} ${y - 10} l 6 34" stroke="#7a4a2b" stroke-width="7" stroke-linecap="round"/>
    <line x1="${x - 23}" y1="${y + 12}" x2="${x + 23}" y2="${y + 12}" stroke="#7a4a2b" stroke-width="5"/>
  </g>`;
}

/** Galvanised bucket that may or may not be there. */
export function drawBucket(x, y) {
  return `<g class="obj bucket">
    <path d="M ${x - 22} ${y - 20} L ${x + 22} ${y - 20} L ${x + 16} ${y + 24} L ${x - 16} ${y + 24} Z" fill="#90a4ae"/>
    <ellipse cx="${x}" cy="${y - 20}" rx="22" ry="6" fill="#b0bec5"/>
    <ellipse cx="${x}" cy="${y - 20}" rx="16" ry="4" fill="#4cc9f0"/>
    <path d="M ${x - 22} ${y - 18} q 22 -26 44 0" fill="none" stroke="#607d8b" stroke-width="3.4"/>
    <path d="M ${x - 19} ${y - 2} h 38 M ${x - 17} ${y + 12} h 34" stroke="#607d8b" stroke-width="3"/>
  </g>`;
}

/** Packing crate with a stencilled icon (mango or fish). */
export function drawCrate(x, y, icon) {
  const stencil = icon === 'fish'
    ? `<path d="M ${x - 18} ${y} Q ${x} ${y - 14} ${x + 16} ${y - 3} Q ${x + 20} ${y} ${x + 16} ${y + 3} Q ${x} ${y + 13} ${x - 18} ${y} Z" fill="#5c3620"/>
       <path d="M ${x - 16} ${y} l -10 -8 l 1 16 Z" fill="#5c3620"/>`
    : `<ellipse cx="${x}" cy="${y}" rx="14" ry="11" fill="#5c3620"/>
       <path d="M ${x} ${y - 11} q 4 -7 11 -6 q -2 7 -11 6" fill="#5c3620"/>`;
  return `<g class="obj crate">
    <rect x="${x - 40}" y="${y - 30}" width="80" height="58" rx="5" fill="#a9713f"/>
    <path d="M ${x - 40} ${y - 10} h 80 M ${x - 40} ${y + 10} h 80" stroke="#7a4a2b" stroke-width="4"/>
    <rect x="${x - 40}" y="${y - 30}" width="80" height="58" rx="5" fill="none" stroke="#7a4a2b" stroke-width="4"/>
    ${stencil}
  </g>`;
}

/** Bicycle leaning at the lane's edge; front wheel colour is a slot. */
export function drawBicycle(x, y, wheelColour) {
  return `<g class="obj bicycle">
    <circle cx="${x - 34}" cy="${y + 16}" r="27" fill="none" stroke="#cfd8dc" stroke-width="4"/>
    <circle cx="${x + 38}" cy="${y + 16}" r="27" fill="none" stroke="${wheelColour}" stroke-width="6"/>
    <path d="M ${x - 34} ${y + 16} L ${x - 2} ${y - 22} L ${x + 38} ${y + 16} L ${x + 2} ${y + 16} Z
             M ${x - 2} ${y - 22} L ${x + 2} ${y + 16}" fill="none" stroke="#2a9d8f" stroke-width="5" stroke-linejoin="round"/>
    <line x1="${x - 14}" y1="${y - 30}" x2="${x + 8}" y2="${y - 30}" stroke="#3d405b" stroke-width="6" stroke-linecap="round"/>
    <path d="M ${x + 30} ${y - 34} q 14 -4 16 8" fill="none" stroke="#3d405b" stroke-width="5" stroke-linecap="round"/>
    <circle cx="${x + 2}" cy="${y + 16}" r="7" fill="#ffd166"/>
  </g>`;
}

/** Striped parasol at the lane edge; pattern can swap to dots. */
export function drawParasol(x, y, dotted) {
  const pattern = dotted
    ? [[-24, -6], [0, -16], [24, -6], [-12, 4], [13, 4]].map(([dx, dy]) =>
        `<circle cx="${x + dx}" cy="${y + dy}" r="6" fill="#ffffff"/>`).join('')
    : `<path d="M ${x} ${y - 34} L ${x - 16} ${y + 8} L ${x + 16} ${y + 8} Z" fill="#ffffff" opacity="0.9"/>`;
  return `<g class="obj parasol">
    <line x1="${x}" y1="${y - 30}" x2="${x + 8}" y2="${y + 62}" stroke="#5c3620" stroke-width="5" stroke-linecap="round"/>
    <path d="M ${x - 46} ${y + 10} A 48 40 0 0 1 ${x + 46} ${y + 10}
             q -12 -10 -23 0 q -12 -10 -23 0 q -12 -10 -23 0 q -11 -10 -23 0 Z" fill="#e63946"/>
    ${pattern}
    <circle cx="${x}" cy="${y - 36}" r="5" fill="#ffd166"/>
  </g>`;
}

/** Potted marigolds by the post. */
export function drawFlowerPot(x, y) {
  const flower = (cx, cy, c) => `<g>${[0, 72, 144, 216, 288].map((a) => {
    const rad = (a * Math.PI) / 180;
    return `<circle cx="${n(cx + Math.cos(rad) * 7)}" cy="${n(cy + Math.sin(rad) * 7)}" r="6" fill="${c}"/>`;
  }).join('')}<circle cx="${cx}" cy="${cy}" r="4.6" fill="#fff3d6"/></g>`;
  return `<g class="obj flower-pot">
    <path d="M ${x} ${y + 8} q -4 -22 -18 -30 M ${x} ${y + 8} q 0 -26 2 -36 M ${x} ${y + 8} q 6 -20 20 -28"
      fill="none" stroke="#2a9d5c" stroke-width="4" stroke-linecap="round"/>
    ${flower(x - 20, y - 26, '#f4845f')}${flower(x + 2, y - 36, '#ffd166')}${flower(x + 22, y - 24, '#ef476f')}
    <path d="M ${x - 24} ${y + 6} L ${x + 24} ${y + 6} L ${x + 17} ${y + 36} L ${x - 17} ${y + 36} Z" fill="#c75b39"/>
    <rect x="${x - 27}" y="${y - 2}" width="54" height="11" rx="4" fill="#a0522d"/>
  </g>`;
}

/** Puddle with (or without) the moon's reflection. */
export function drawPuddle(x, y, withMoon) {
  return `<g class="obj puddle">
    <ellipse cx="${x}" cy="${y}" rx="42" ry="11" fill="#33506e"/>
    <ellipse cx="${x}" cy="${y - 1}" rx="34" ry="8" fill="#4a7aa5" opacity="0.8"/>
    ${withMoon ? `<path d="M ${x + 8} ${y - 6} A 8 6 0 1 0 ${x + 8} ${y + 5} A 6.4 4.6 0 1 1 ${x + 8} ${y - 6} Z" fill="#ffedb0"/>
      <path d="M ${x - 26} ${y + 1} h 16 M ${x - 18} ${y + 5} h 22" stroke="#ffe9a8" stroke-width="2.4" stroke-linecap="round" opacity="0.8"/>` : ''}
  </g>`;
}

/** Cluster of fallen leaves on the lane. */
export function drawLeafCluster(x, y) {
  const leaf = (cx, cy, rot, c) =>
    `<path d="M 0 -11 Q 9 0 0 11 Q -9 0 0 -11" fill="${c}" transform="translate(${cx} ${cy}) rotate(${rot})"/>`;
  return `<g class="obj leaves">${leaf(x - 20, y, -50, '#f4845f')}${leaf(x, y - 4, 20, '#ffd166')}${leaf(x + 20, y, 65, '#e4572e')}${leaf(x + 6, y + 6, -15, '#90be6d')}</g>`;
}

/** Deterministic rain streaks (same drops in both panels). */
export function drawRain() {
  let drops = '';
  let seed = 987654321;
  const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let i = 0; i < 90; i++) {
    const x = rand() * 600, y = rand() * 440;
    drops += `<line x1="${n(x)}" y1="${n(y)}" x2="${n(x - 5)}" y2="${n(y + 17)}" stroke="#bfe3ea" stroke-width="2" opacity="0.5" stroke-linecap="round"/>`;
  }
  return `<g class="obj rain">${drops}</g>`;
}

/** Confetti lanterns for the completion moment (overlay, not a slot). */
export function drawConfettiLanterns() {
  const colours = ['#e63946', '#ffd166', '#2a9d8f', '#ef476f', '#4cc9f0'];
  let out = '';
  for (let i = 0; i < 14; i++) {
    const x = 36 + i * 42, y = 8 + (i % 3) * 9;
    out += `<g><line x1="${x}" y1="0" x2="${x}" y2="${y}" stroke="#ffffff" stroke-width="1.6" opacity="0.6"/>
      <ellipse cx="${x}" cy="${y + 10}" rx="10" ry="9" fill="${colours[i % colours.length]}"/></g>`;
  }
  return `<g class="obj confetti">${out}</g>`;
}
