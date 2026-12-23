import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { openFilm } from '../lib/film';
import { loadImage } from '../lib/layer';
import { sharpness } from '../lib/quality';
import { HARVEST_START, journey } from './journey';

gsap.registerPlugin(ScrollTrigger);

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };

/**
 * Maize that shoots up between the seedling and the ripe field.
 * x: place across the screen, size: height when grown (1 = the screen),
 * from: when it starts, near: 1 stands right in front of the camera and is out of focus.
 */
const GROWTH = [
  { image: 'grow-maize-low', x: 0.3, size: 0.8, from: 0.015, near: 0 },
  { image: 'grow-maize', x: 0.74, size: 0.86, from: 0.03, near: 0 },
  { image: 'grow-maize', x: 0.06, size: 1.0, from: 0.07, near: 0.2 },
  { image: 'grow-maize-low', x: 0.97, size: 1.0, from: 0.09, near: 0.2 },
  { image: 'grow-maize', x: 0.47, size: 1.12, from: 0.1, near: 0.4 },
  { image: 'near-maize', x: 0.16, size: 1.5, from: 0.125, near: 0.8 },
  { image: 'near-maize', x: 0.86, size: 1.6, from: 0.14, near: 0.9 },
  { image: 'near-maize', x: 0.52, size: 1.7, from: 0.15, near: 1 },
];
/** The ripe field takes over while the leaves cover the view, then they move aside. */
const COVERED = 0.25;

/** Scene 4: the seedling becomes a field, the field turns ripe, and night falls. */
export function startHarvest() {
  const section = document.querySelector<HTMLElement>('.dawn')!;
  const stage = section.querySelector<HTMLElement>('.stage')!;
  const canvas = stage.querySelector<HTMLCanvasElement>('.evening')!;
  const brush = canvas.getContext('2d', { alpha: false })!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: section, start: () => `top+=${stage.clientHeight * HARVEST_START} top`, end: 'bottom bottom',
      scrub: calm ? true : 0.9, invalidateOnRefresh: true,
    },
  })
    .to(journey, { harvest: 1, duration: 1 }, 0)
    .fromTo('.sprout-two', { opacity: 1 }, { opacity: 0, duration: 0.05, immediateRender: false }, 0)
    .fromTo('.harvest-line', { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.07, ease: 'sine.out' }, 0.42)
    .to('.fall-end', { opacity: 1, duration: 0.05 }, 0.95);

  let film: ReturnType<typeof openFilm> | undefined;
  let tall = false;
  let seedling: HTMLImageElement | undefined;
  let plants: HTMLImageElement[] = [];
  let loadedFor = '';
  let drawn = '';

  function load() {
    tall = stage.clientWidth / stage.clientHeight < 0.9;
    const kind = tall ? 'tall' : 'wide';
    if (loadedFor === kind) return;
    loadedFor = kind;
    seedling = undefined;
    plants = [];
    film = openFilm('harvest', tall ? 22 : 44, tall);
    const files = [
      tall ? 'sprout/s37.webp' : 'sprout/75.webp',
      ...GROWTH.map(({ image }) => `${image}.webp`),
    ];
    Promise.all(files.map(loadImage)).then(([first, ...rest]) => {
      if (loadedFor !== kind) return;
      seedling = first;
      plants = rest;
    }).catch((error) => console.warn('Some pictures of the harvest did not load.', error));
  }

  /** Fills the screen with a picture, enlarged around one point of it. */
  function fill(image: CanvasImageSource, iw: number, ih: number, w: number, h: number, zoom: number, u: number, v: number, stick: number) {
    const cover = Math.max(w / iw, h / ih);
    const fw = iw * cover;
    const fh = ih * cover;
    const x = (w - fw) / 2 - u * fw * (zoom - 1);
    const y = (h - fh) * stick - v * fh * (zoom - 1);
    brush.drawImage(image, x, y, fw * zoom, fh * zoom);
  }

  function draw() {
    load();
    const p = journey.harvest;
    const { clientWidth: w, clientHeight: h } = stage;
    if (!seedling || p <= 0) { canvas.style.visibility = 'hidden'; return; }

    const total = tall ? 22 : 44;
    const place = clamp((p - 0.2) / 0.74) * (total - 1);
    const now = film!(Math.floor(place));
    const next = film!(Math.min(total - 1, Math.floor(place) + 1));
    const time = calm ? 0 : gsap.ticker.time;
    const growing = p < 0.46;
    const state = `${p.toFixed(4)} ${w} ${h} ${now?.[0]} ${next?.[0]} ${growing ? Math.round(time * 30) : 0}`;
    if (state === drawn) return;
    drawn = state;

    const ratio = Math.max(0.8, sharpness(2));
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
    }
    brush.setTransform(ratio, 0, 0, ratio, 0, 0);
    brush.imageSmoothingQuality = 'high';
    brush.globalAlpha = 1;

    const ripe = now ? smooth((p - COVERED + 0.045) / 0.07) : 0;
    if (ripe < 1) {
      // The camera follows the seedling up out of the ground.
      const rise = smooth(p / 0.3);
      fill(seedling, seedling.naturalWidth, seedling.naturalHeight, w, h, 1 + rise * 0.9, 0.5, tall ? 0.12 : 0.2, tall ? 0 : 0.5);
    }
    if (now && ripe > 0) {
      // It starts a little closer and settles.
      const zoom = 1 + 0.22 * (1 - smooth((p - COVERED + 0.04) / 0.32));
      const stick = tall ? 1 : 0.5;
      brush.globalAlpha = ripe;
      fill(now[1], now[1].width, now[1].height, w, h, zoom, 0.5, 0.55, stick);
      const blend = place - Math.floor(place);
      if (next && next[0] === now[0] + 1 && blend > 0.02) {
        brush.globalAlpha = ripe * blend;
        fill(next[1], next[1].width, next[1].height, w, h, zoom, 0.5, 0.55, stick);
      }
      brush.globalAlpha = 1;
    }

    // Maize grows up in front, covers the view, and moves aside.
    if (growing) {
      GROWTH.forEach((plant, i) => {
        const image = plants[i];
        const grown = smooth((p - plant.from) / 0.13);
        const aside = clamp((p - COVERED - 0.01) / (0.18 - plant.near * 0.06));
        if (!image || grown <= 0 || aside >= 1) return;
        const away = aside * aside;
        const height = h * plant.size * (0.72 + 0.28 * grown) * (1 + away * (0.8 + plant.near));
        const width = height * (image.naturalWidth / image.naturalHeight) * 1.08;
        const side = plant.x < 0.5 ? -1 : 1;
        const x = w * plant.x + side * away * (w * 0.55 + width * 0.6);
        const sway = Math.sin(time * 1.1 + i * 2) * 0.012;
        brush.save();
        brush.translate(x, h * (1.04 + away * 0.35) + (1 - grown) * height * 1.02);
        brush.transform(1, 0, sway, 1, 0, 0);
        brush.globalAlpha = 1 - smooth((aside - 0.7) / 0.3);
        brush.drawImage(image, -width / 2, -height, width, height);
        brush.restore();
      });
      brush.globalAlpha = 1;
    }
    canvas.style.visibility = 'visible';
  }

  let visible = false;
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(section);
  // The pictures start loading while the roots are still growing.
  gsap.ticker.add(() => { if (visible && journey.sprout > 0.3) draw(); });
}
