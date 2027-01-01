// A family in silhouette, drawn in centimetres with feet at y = 0, facing right.
// Drawing and poses only: main.js moves them with GSAP.

const HIP = -88, KNEE = 42, SHOULDER = -141, ELBOW = 29;
const LEG = 84;
const STRIDE = 24; // degrees each leg swings either way

const limb = (length, top, end) => `<path d="M${-top} 0 ${-end} ${length}A${end} ${end} 0 0 0 ${end} ${length}L${top} 0A${top} ${top} 0 0 0 ${-top} 0Z"/>`;
const SHOE = '<path d="M-3.6-3H3.6Q6 1 13 2.4 15 3 14.6 5H-4.4Q-5 1-3.6-3Z"/>';

const leg = (name) => `<g data-part="${name}" data-at="0 ${HIP}">${limb(KNEE, 7.6, 5.2)}
<g data-part="${name}Knee" data-at="0 ${KNEE}">${limb(40, 5.2, 3.2)}<g transform="translate(0 41)">${SHOE}</g></g></g>`;
const arm = (name) => `<g data-part="${name}" data-at="-1 ${SHOULDER}">${limb(ELBOW, 4.8, 3.7)}
<g data-part="${name}Elbow" data-at="0 ${ELBOW}">${limb(23, 3.6, 2.5)}<ellipse cx=".6" cy="27" rx="3" ry="5"/></g></g>`;

const HAIR = {
  short: '<path d="M-9.5-9Q-12-25 1-25.5 10-25 9.5-17L4-16Q-3-12-6-4Z"/>',
  bun: '<path d="M-7-4Q-13-26 1-25.5 10-25 9.5-17Z"/><circle cx="-11" cy="-9" r="5.6"/>',
  tail: '<path d="M-7-4Q-13-26 1-25.5 10-25 9.5-17Z"/><path d="M-8-18Q-19-17-18 4-13-2-8-10Z"/>',
};
const head = (hair) => `<path d="M-4.5-155H4L5-138H-7Z"/><g data-part="head" data-at="0 -150">
<path d="M-8.5-13A9.5 11 0 0 1 9.3-16L9.8-13.5 12.3-9.8 10-8.8 10.3-6.5 9.3-5.8 9.3-3.5Q8 0 2 0L-4 1Q-8.5-5-8.5-13Z"/>${HAIR[hair]}</g>`;

const CLOTHES = {
  jacket: '<path d="M-8-145Q2-149 8-142 12-132 11-112L10.5-78Q0-75-10.5-78L-11.5-118Q-13-140-8-145Z"/>',
  dress: '<path d="M-7-145Q2-148 7-142 11-130 8-112L19-52Q0-46-19-52L-9-112Q-12-138-7-145Z"/>',
  saree: '<path d="M-7-145Q2-148 7-142 12-130 8-110 12-92 11-84H-11Q-12-98-8-112-12-138-7-145Z"/>',
};

function figure({ id, x, scale, clothes, hair }) {
  const long = clothes === 'saree';
  const legs = long
    ? `<g data-part="footBack" data-at="0 -5">${SHOE}</g><g data-part="footFront" data-at="0 -5">${SHOE}</g>
<g data-part="skirt" data-at="0 -88"><path d="M-10.5-4H10.5Q13 40 15 83 0 87-18 83-13 40-10.5-4Z"/></g>
<path d="M-8-143Q-16-120-17-92L-22-58Q-15-56-11-62L-6-110Z"/>`
    : leg('legFront');
  return `<g transform="translate(${x} 0) scale(${scale})"><g data-figure="${id}" data-part="body" data-at="0 0">
${arm('armBack')}${long ? '' : leg('legBack')}${legs}${CLOTHES[clothes]}${head(hair)}${arm('armFront')}</g></g>`;
}

export const PEOPLE = [
  { id: 'girl', x: 70, scale: 0.66, clothes: 'dress', hair: 'tail' },
  { id: 'mother', x: 130, scale: 0.94, clothes: 'saree', hair: 'bun' },
  { id: 'father', x: 205, scale: 1.02, clothes: 'jacket', hair: 'short' },
  { id: 'boy', x: 262, scale: 0.58, clothes: 'jacket', hair: 'short' },
];
export const WIDTH = 340;
export const HEIGHT = 200;

/** The gold copy behind, nudged up and right, reads as light catching an edge. */
export const familySvg = () => `<svg viewBox="0 ${10 - HEIGHT} ${WIDTH} ${HEIGHT}">
<use href="#people" class="rim" transform="translate(1.3 -1.1)"/><g class="ink"><g id="people">${PEOPLE.map(figure).join('')}</g></g></svg>`;

/**
 * Joint angles for one person. Positive turns clockwise, so a leg swings back.
 * `distance` is how far they have walked (cm); steps follow it, so feet never slide.
 * walk, look, point and cheer run from 0 to 1.
 */
export function pose({ id, scale }, { distance = 0, walk = 0, look = 0, point = 0, cheer = 0, time = 0 }) {
  const stepLength = 2 * LEG * Math.sin((STRIDE * Math.PI) / 180) * scale;
  const phase = (distance / stepLength) * Math.PI + scale * 9;
  const swing = Math.sin(phase) * STRIDE * walk;
  const lift = (p) => 4 * walk + 46 * walk * Math.max(0, Math.cos(p));
  const still = 1 - walk;
  const sway = Math.sin(time * 1.3 + scale * 20) * still;
  const raise = { girl: cheer, boy: Math.max(cheer, look * 0.9), father: Math.max(point, cheer), mother: cheer * 0.8 }[id];
  return {
    body: { rotate: sway * 0.6 + walk * 1.5, y: LEG * (1 - Math.cos((swing * Math.PI) / 180)) },
    legFront: { rotate: -swing + 4 * still },
    legFrontKnee: { rotate: lift(phase) },
    legBack: { rotate: swing - 5 * still },
    legBackKnee: { rotate: lift(phase + Math.PI) },
    footFront: { x: swing * 0.6 + 2, rotate: 0 },
    footBack: { x: -swing * 0.6 - 2, rotate: 0 },
    skirt: { rotate: swing * 0.07 + sway * 0.5 },
    armFront: { rotate: swing * 0.8 * (1 - raise) - raise * (138 + sway * 5) + 3 * still },
    armFrontElbow: { rotate: -14 - 6 * walk + raise * 4 },
    armBack: { rotate: -swing * 0.8 - 6 * still - cheer * 140 },
    armBackElbow: { rotate: -16 + cheer * 8 },
    head: { rotate: -look * (22 + sway * 2) + walk * 1 },
  };
}

/** A distant city: rooftops as one path, lit windows as another. */
export function skylineSvg(width = 1600, height = 120, seed = 7) {
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let roofs = `M0 ${height}`, windows = '';
  for (let x = 0; x < width;) {
    const w = Math.min(width - x, 16 + Math.floor(random() * 30));
    const centre = 1 - Math.abs(x / width - 0.5);
    const top = Math.round(height - 14 - random() * 84 * centre);
    roofs += `V${top}H${x + w}`;
    if (w > 30 && random() > 0.6) roofs += `V${top - 12}h-2V${top}h2`;
    for (let wy = top + 7; wy < height - 6; wy += 8) {
      for (let wx = x + 4; wx < x + w - 4; wx += 6) if (random() > 0.8) windows += `M${wx} ${wy}h2v3h-2Z`;
    }
    x += w;
  }
  return `<svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMax slice"><path fill="#10122e" d="${roofs}V${height}Z"/><path fill="#ffd9a0" opacity=".65" d="${windows}"/></svg>`;
}

/** Lanterns rise near the edges, leaving the middle clear for the words. */
export const lanterns = () => [[4, 24, 0], [13, 15, -9], [85, 18, -4], [93, 27, -15], [77, 12, -20]]
  .map(([left, size, delay]) => `<i style="left:${left}%;width:${size}px;animation-delay:${delay}s"></i>`).join('');
