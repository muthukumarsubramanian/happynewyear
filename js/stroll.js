// Moves the silhouettes with GSAP: walk in, stop to watch the sky, let a lantern go, walk on.
import { HEIGHT, PEOPLE, WIDTH, familySvg, pose } from './figures.js';

export function createStroll(stage, lantern, gsap) {
  stage.innerHTML = familySvg();
  const parts = PEOPLE.map((person) => {
    const root = stage.querySelector(`[data-figure=${person.id}]`);
    return [person, [root, ...root.querySelectorAll('[data-part]')].map((el) => [el, el.dataset.part, el.dataset.at.split(' ').map(Number)])];
  });
  const state = { place: 0, walk: 0, look: 1, point: 1, cheer: 0 };

  function render() {
    const scale = stage.clientHeight / HEIGHT;
    const travel = innerWidth / 2 + (WIDTH * scale) / 2 + 20; // just past the screen edge
    const x = state.place * travel;
    stage.style.transform = `translateX(${x}px)`;
    const input = { ...state, distance: x / scale, time: gsap.ticker.time };
    for (const [person, joints] of parts) {
      const angles = pose(person, input);
      for (const [el, name, [px, py]] of joints) {
        const { rotate, x: dx = 0, y: dy = 0 } = angles[name];
        el.setAttribute('transform', `translate(${(px + dx).toFixed(2)} ${(py + dy).toFixed(2)}) rotate(${rotate.toFixed(2)})`);
      }
    }
  }

  const story = gsap.timeline({ repeat: -1, repeatDelay: 1, paused: true, onUpdate: render })
    .set(state, { look: 0, point: 0, walk: 1, immediateRender: false })
    .set(lantern, { autoAlpha: 0 })
    .fromTo(state, { place: -1 }, { place: 0, duration: 8, ease: 'sine.out', immediateRender: false }, 0)
    .fromTo(state, { walk: 1 }, { walk: 0, duration: 1.4, ease: 'sine.inOut', immediateRender: false }, 6.6)
    .to(state, { look: 1, duration: 1.2, ease: 'sine.inOut' }, 7.6)
    .to(state, { point: 1, duration: 1.1, ease: 'back.out(1.3)' }, 8.4)
    .fromTo(lantern, { x: 0, y: 0, scale: 0.5 }, { x: 46, y: () => -innerHeight * 1.1, scale: 1, duration: 15, ease: 'power1.in' }, 9)
    .to(lantern, { autoAlpha: 1, duration: 0.8 }, 9)
    .to(state, { point: 0, duration: 1, ease: 'sine.inOut' }, 14)
    .to(state, { look: 0, duration: 1, ease: 'sine.inOut' }, 21)
    .to(state, { walk: 1, duration: 1.2, ease: 'sine.inOut' }, 21.6)
    .to(state, { place: 1, duration: 8, ease: 'sine.in' }, 21.6);

  render(); // standing together, looking up: what people who prefer less motion see
  return {
    start() {
      story.restart().time(0.001); // apply the opening pose now, not a frame later
      render();
    },
    resize: render,
    cheer: () => gsap.timeline({ defaults: { overwrite: 'auto' } })
      .to(state, { cheer: 1, duration: 0.5, ease: 'back.out(1.6)' })
      .to(state, { cheer: 0, duration: 0.9, ease: 'sine.inOut' }, '+=1.4'),
  };
}
