import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { openFilm } from '../lib/film';
import { sharpness } from '../lib/quality';
import { journey, SPROUT_LENGTH, SPROUT_START } from './journey';

gsap.registerPlugin(ScrollTrigger);

/** The camera reaches the buried kernel at this point of the scene. */
export const DIVE_END = 0.15;

/** The kernel in the two versions of the video: its place, and half its length as a share of the height. */
const VIEWS = {
  wide: { u: 0.503, v: 0.581, half: 0.093, zoom: 2.6, frames: 76 },
  tall: { u: 0.501, v: 0.337, half: 0.054, zoom: 3.1, frames: 38 },
} as const;

const viewOf = (stage: HTMLElement) => (stage.clientWidth / stage.clientHeight < 0.9 ? VIEWS.tall : VIEWS.wide);
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };

/** Half the length of the kernel when the dive ends, as a share of the screen height. */
export const seedSize = (stage: HTMLElement) => { const view = viewOf(stage); return view.half * view.zoom; };

/** Scene 3: under the ground, roots go down and a shoot comes up. */
export function startSprout() {
  const section = document.querySelector<HTMLElement>('.dawn')!;
  const stage = section.querySelector<HTMLElement>('.stage')!;
  const canvas = stage.querySelector<HTMLCanvasElement>('.ground')!;
  const brush = canvas.getContext('2d', { alpha: false })!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: section, start: () => `top+=${stage.clientHeight * SPROUT_START} top`, end: () => `+=${stage.clientHeight * SPROUT_LENGTH}`,
      scrub: calm ? true : 0.9, invalidateOnRefresh: true,
    },
  })
    .to(journey, { sprout: 1, duration: 1 }, 0)
    .fromTo('.fall-two', { opacity: 1 }, { opacity: 0, duration: 0.04, immediateRender: false }, 0)
    .fromTo(canvas, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.035 }, DIVE_END - 0.012)
    .fromTo('.sprout-one', { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.06, ease: 'sine.out' }, 0.32)
    .to('.sprout-one', { autoAlpha: 0, y: -40, duration: 0.05, ease: 'sine.in' }, 0.54)
    .fromTo('.sprout-two', { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.06, ease: 'sine.out' }, 0.68);

  let film: ReturnType<typeof openFilm> | undefined;
  let filmOf = '';
  let drawn = '';

  function draw() {
    const s = journey.sprout;
    const { clientWidth: w, clientHeight: h } = stage;
    const view = viewOf(stage);
    const kind = view === VIEWS.tall ? 'tall' : 'wide';
    if (filmOf !== kind) {
      filmOf = kind;
      film = openFilm('sprout', view.frames, kind === 'tall');
    }
    const found = film!(clamp((s - 0.2) / 0.69) * (view.frames - 1));
    if (!found) return;
    const [index, frame] = found;

    // Start close to the kernel, then draw back to see everything.
    const close = 1 - smooth((s - DIVE_END + 0.02) / 0.19);
    const zoom = view.zoom ** close;
    const ratio = Math.max(0.8, Math.min(sharpness(2), Math.max(1, frame.width / w)));
    const state = `${index} ${zoom.toFixed(4)} ${w} ${h} ${ratio}`;
    if (state === drawn) return;
    drawn = state;
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
    }
    const cover = Math.max(w / frame.width, h / frame.height);
    const fw = frame.width * cover;
    const fh = frame.height * cover;
    const restX = (w - fw) / 2;
    const restY = kind === 'tall' ? 0 : (h - fh) / 2;
    // The kernel moves from the middle of the screen to its own place.
    const x = gsap.utils.interpolate(restX + view.u * fw, w / 2, close) - view.u * fw * zoom;
    const y = gsap.utils.interpolate(restY + view.v * fh, h / 2, close) - view.v * fh * zoom;
    brush.setTransform(ratio, 0, 0, ratio, 0, 0);
    brush.imageSmoothingQuality = 'high';
    brush.drawImage(
      frame,
      Math.min(0, Math.max(w - fw * zoom, x)), Math.min(0, Math.max(h - fh * zoom, y)), fw * zoom, fh * zoom,
    );
  }

  let visible = false;
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(section);
  // The pictures start loading while the seeds are still falling.
  gsap.ticker.add(() => { if (visible && journey.fall > 0.25 && journey.harvest < 0.3) draw(); });
}
