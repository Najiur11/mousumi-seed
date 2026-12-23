import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { field } from '../data/field';
import { Garden } from '../lib/garden';
import { Layer, loadImage } from '../lib/layer';
import { finishLoading } from '../lib/loading';
import { onLang } from '../lib/language';
import { onQuality, phone, sharpness } from '../lib/quality';
import { journey, SUNRISE_LENGTH } from './journey';
import { backShader } from './sunrise.shaders';

gsap.registerPlugin(ScrollTrigger);

/** Where things are in each picture, as a share of its width and height. */
const VIEWS = {
  wide: { back: 'sunrise-wide.webp', sun: [0.693, 0.569], vanish: [0.54, 0.69], plants: field.wide, size: '' },
  tall: { back: 'sunrise-tall.webp', sun: [0.557, 0.71], vanish: [0.48, 0.735], plants: field.tall, size: '-small' },
} as const;

export async function startSunrise() {
  const section = document.querySelector<HTMLElement>('.dawn')!;
  const stage = section.querySelector<HTMLElement>('.stage')!;
  const title = section.querySelector<HTMLElement>('.title')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Everything the shaders need. GSAP moves these numbers, draw() reads them.
  const now = { intro: 0, sun: 0, push: 0, grow: 0, walk: 0 };
  const mouse = { x: 0, y: 0 };
  let view: (typeof VIEWS)[keyof typeof VIEWS] = VIEWS.wide;

  gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: section, start: 'top top', end: () => `+=${stage.clientHeight * SUNRISE_LENGTH}`, invalidateOnRefresh: true, scrub: calm ? true : 0.9 },
  })
    .to(now, { sun: 1, duration: 0.5, ease: 'sine.out' }, 0)
    .to(now, { push: 1, duration: 1 }, 0)
    .to('.cue', { autoAlpha: 0, duration: 0.08 }, 0.02)
    .to(now, { grow: 1, duration: 1 }, 0)
    .to(now, { walk: 1.6, duration: 0.7, ease: 'sine.inOut' }, 0.3)
    .to(title, { yPercent: -28, autoAlpha: 0, duration: 0.16, ease: 'sine.in' }, 0.46)
    .to('.veil', { opacity: 0.42, duration: 0.14 }, 0.62)
    .fromTo('.line', { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.13, ease: 'sine.out' }, 0.66)
    .to('.line', { autoAlpha: 0, y: -40, duration: 0.08, ease: 'sine.in' }, 0.9)
    .to('.veil', { opacity: 0, duration: 0.09 }, 0.91);

  onLang(() => ScrollTrigger.refresh());

  const showTitle = () => {
    finishLoading();
    document.documentElement.classList.add('ready');
    gsap.to(now, { intro: 1, duration: calm ? 0 : 3.2, ease: 'sine.inOut' });
  };

  let back: Layer;
  let garden: Garden;
  try {
    back = new Layer(stage.querySelector('.back')!, backShader);
    garden = new Garden(stage.querySelector('.front')!);
  } catch (error) {
    console.warn('Showing still pictures instead.', error);
    document.documentElement.classList.add('no-gl');
    showTitle();
    return;
  }

  let loaded = '';
  async function layout() {
    const { clientWidth: w, clientHeight: h } = stage;
    const next = w / h < 0.9 ? VIEWS.tall : VIEWS.wide;
    const ratio = sharpness(phone ? 1.7 : 2);
    if (loaded !== next.back) {
      loaded = next.back;
      const [backImage, ...plantImages] = await Promise.all([
        loadImage(next.back),
        ...next.plants.map((plant) => loadImage(`crops/${plant.image}${next.size}.webp`)),
      ]);
      if (loaded !== next.back) return; // turned again while loading
      back.setImage(backImage);
      garden.setPlants(next.plants, plantImages);
      view = next;
    }
    back.resize(w, h, ratio);
    garden.resize(w, h, ratio);
    draw();
  }

  function draw() {
    const time = calm ? 8 : gsap.ticker.time;
    const dawn = 0.3 * now.intro + 0.7 * now.sun * now.intro;
    stage.style.setProperty('--dawn', dawn.toFixed(3));
    const uMouse = [mouse.x, mouse.y];
    back.draw({ uTime: time, uDawn: dawn, uPush: now.push, uSun: view.sun, uVanish: view.vanish, uMouse });
    garden.draw({
      time, dawn, mouse: uMouse, walk: now.walk, sunX: view.sun[0], horizon: 0.66,
      grow: now.grow + (now.intro - 1) * 0.1,
    });
  }

  try {
    await layout();
  } catch (error) {
    console.warn('Pictures did not load.', error);
    document.documentElement.classList.add('no-gl');
    showTitle();
    return;
  }
  showTitle();
  new ResizeObserver(() => void layout()).observe(stage);
  onQuality(() => void layout());

  // Draw only while the scene is on screen.
  let visible = true;
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(section);
  gsap.ticker.add(() => { if (visible && journey.fall < 0.08) draw(); });

  if (!calm && matchMedia('(hover: hover)').matches) {
    const x = gsap.quickTo(mouse, 'x', { duration: 1.2, ease: 'power2.out' });
    const y = gsap.quickTo(mouse, 'y', { duration: 1.2, ease: 'power2.out' });
    addEventListener('pointermove', (e) => { x((e.clientX / innerWidth) * 2 - 1); y((e.clientY / innerHeight) * 2 - 1); });
  }
}
