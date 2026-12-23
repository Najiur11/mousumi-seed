import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onQuality } from '../lib/quality';
import { DIVE_END, seedSize } from './sprout';
import { FALL_LENGTH, FALL_START, journey } from './journey';

gsap.registerPlugin(ScrollTrigger);

/** Scene 2: the field goes out of focus, hands open, and seeds fall down to the soil. */
export function startFall() {
  const section = document.querySelector<HTMLElement>('.dawn')!;
  const stage = section.querySelector<HTMLElement>('.stage')!;
  const back = stage.querySelector<HTMLElement>('.fall-back')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mouse = { x: 0, y: 0 };

  gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: section, start: () => `top+=${stage.clientHeight * FALL_START} top`, end: () => `+=${stage.clientHeight * FALL_LENGTH}`,
      scrub: calm ? true : 0.9, invalidateOnRefresh: true,
    },
  })
    .to(journey, { fall: 1, duration: 1 }, 0)
    .fromTo(back, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.07 }, 0)
    .fromTo('.fall-one', { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.05, ease: 'sine.out' }, 0.09)
    .to('.fall-one', { autoAlpha: 0, y: -60, duration: 0.06, ease: 'sine.in' }, 0.25)
    .fromTo('.fall-two', { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.07, ease: 'sine.out' }, 0.82);

  // The 3D part is loaded a little after the page itself, before anyone reaches it.
  const watcher = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    watcher.disconnect();
    setTimeout(() => void start(), 1500);
  });
  watcher.observe(section);

  async function start() {
    try {
      const { createSeeds } = await import('./seeds');
      const scene = await createSeeds(stage.querySelector('.seeds')!, stage.clientWidth < 700);
      const draw = () => {
        const down = scene.draw(journey.fall, calm ? 0 : gsap.ticker.time, mouse.x, mouse.y, Math.min(1, journey.sprout / DIVE_END), seedSize(stage));
        back.style.transform = `translate3d(0, ${(-down * 200) / 3}%, 0)`;
      };
      const layout = () => { scene.resize(stage.clientWidth, stage.clientHeight); draw(); };
      layout();
      new ResizeObserver(layout).observe(stage);
      onQuality(layout);
      let visible = false;
      new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(section);
      let last = -1;
      gsap.ticker.add(() => {
        const p = journey.fall;
        if (visible && (p > 0 || last > 0) && journey.sprout < DIVE_END + 0.06) draw();
        last = p;
      });
      stage.classList.add('live');
    } catch (error) {
      console.warn('Showing the scene without 3D seeds.', error);
    }
  }

  if (!calm && matchMedia('(hover: hover)').matches) {
    const x = gsap.quickTo(mouse, 'x', { duration: 1.4, ease: 'power2.out' });
    const y = gsap.quickTo(mouse, 'y', { duration: 1.4, ease: 'power2.out' });
    addEventListener('pointermove', (e) => { x((e.clientX / innerWidth) * 2 - 1); y((e.clientY / innerHeight) * 2 - 1); });
  }
}
