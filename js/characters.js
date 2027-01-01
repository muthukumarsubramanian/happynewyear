// Cartoon family and sky lanterns, drawn as SVG/HTML strings. Movement lives in style.css.
// Every moving part sits in its own translated group, so it turns around its joint at 0,0.

const SPARKLER = `<path d="M0 0 6-16" stroke="#cbd5e1" stroke-width="2"/><g transform="translate(6 -18)"><path class="spark" stroke="#fde68a" stroke-width="2" d="M0-11V11M-11 0H11M-8-8 8 8M-8 8 8-8"/></g>`;
const BALLOON = `<path d="M0 0Q5-16 0-34" fill="none" stroke="#cbd5e1" stroke-width="1.5"/><ellipse cy="-51" rx="14" ry="17" fill="#fb7185"/><ellipse cx="-5" cy="-57" rx="3" ry="5" fill="#fff" opacity=".5"/>`;
const HAT = (color) => `<path d="M-10-92 1-117 11-92Z" fill="${color}"/><circle cx="1" cy="-117" r="4" fill="#fff6d6"/>`;

/** One person standing with their feet at (x, 125). */
export function person({ x, scale, skin = '#c98a5b', hair = '#241a1a', outfit, trim = '#fde68a', long = false, hat = '', prop = '', beat = 0 }) {
  const hem = long ? 19 : 14;
  const bottom = long ? -12 : -26;
  const leg = (side, name) => `<g transform="translate(${side * 6} -30)"><g class="leg ${name}"><path d="M0 0V26" stroke="${long ? skin : '#334155'}" stroke-width="8"/><path d="M-1 27H5" stroke="#f1f5f9" stroke-width="7"/></g></g>`;
  return `<g class="person" transform="translate(${x} 125) scale(${scale})"><g class="bob" style="animation-delay:${beat}s">
${long ? `<path d="M-17-82Q-17-99 0-99T17-82L19-56Q0-48-19-56Z" fill="${hair}"/>` : ''}
${leg(-1, 'left')}${leg(1, 'right')}
<path d="M-11-58-18-36" stroke="${skin}" stroke-width="7"/>
<path d="M-12-63Q0-69 12-63L${hem} ${bottom}Q0 ${bottom + 5}-${hem} ${bottom}Z" fill="${outfit}"/>
<path d="M-${hem - 1} ${bottom - 3}Q0 ${bottom + 2} ${hem - 1} ${bottom - 3}" fill="none" stroke="${trim}" stroke-width="3"/>
<circle cy="-80" r="15" fill="${skin}"/>
<path d="M-15-80Q-16-97 0-97T15-80Q8-90-3-89T-15-80Z" fill="${hair}"/>
<circle cx="-4" cy="-79" r="2" fill="#1e1b1b"/><circle cx="7" cy="-79" r="2" fill="#1e1b1b"/>
<path d="M-4-73Q2-67 8-73" fill="none" stroke="#1e1b1b" stroke-width="2"/>
${hat && HAT(hat)}
<g transform="translate(11 -59)"><g class="wave" style="animation-delay:${beat}s"><path d="M0 0 14-20" stroke="${skin}" stroke-width="7"/><g transform="translate(15 -22)">${prop}</g></g></g>
</g></g>`;
}

export function dog(x) {
  const leg = (at, name) => `<g transform="translate(${at} -16)"><g class="leg ${name}"><path d="M0 0V13" stroke="#e5a86a" stroke-width="6"/></g></g>`;
  return `<g class="dog" transform="translate(${x} 125)"><g class="bob">
<g transform="translate(-17 -26)"><path class="tail" d="M0 0Q-9-4-9-14" fill="none" stroke="#e5a86a" stroke-width="6"/></g>
${leg(-12, 'left')}${leg(-5, 'right')}${leg(8, 'left')}${leg(14, 'right')}
<rect x="-20" y="-32" width="39" height="19" rx="9.5" fill="#f0bd83"/>
<circle cx="20" cy="-38" r="12" fill="#f0bd83"/><ellipse cx="31" cy="-34" rx="7" ry="5" fill="#fff1dc"/><circle cx="36" cy="-36" r="2.5" fill="#1e1b1b"/>
<circle cx="23" cy="-41" r="2" fill="#1e1b1b"/><ellipse cx="12" cy="-37" rx="4.5" ry="9" fill="#a86a3a"/>
<path d="M12-48 19-64 27-47Z" fill="#22d3ee"/><circle cx="19" cy="-64" r="3" fill="#fff6d6"/>
</g></g>`;
}

export function family() {
  return `<svg viewBox="0 0 330 130" stroke-linecap="round"><g class="jump">${[
    person({ x: 45, scale: 1, outfit: '#0ea5b7', prop: SPARKLER }),
    person({ x: 108, scale: 0.94, outfit: '#d9466f', long: true, beat: -0.2 }),
    person({ x: 167, scale: 0.7, outfit: '#f59e0b', trim: '#fb7185', long: true, hat: '#e879f9', prop: SPARKLER, beat: -0.35 }),
    person({ x: 220, scale: 0.62, outfit: '#34d399', hat: '#fbbf24', prop: BALLOON, beat: -0.1 }),
    dog(282),
  ].join('')}</g></svg>`;
}

/** Lanterns rise near the edges, leaving the middle clear for the words. */
export function lanterns() {
  return [[3, 30, 0], [13, 20, -9], [84, 24, -4], [92, 34, -15], [76, 16, -20]]
    .map(([left, size, delay]) => `<i style="left:${left}%;width:${size}px;animation-delay:${delay}s"></i>`).join('');
}
