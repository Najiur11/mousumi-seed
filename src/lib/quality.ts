import { gsap } from 'gsap';

/** Phones draw a little less than their full pixel count. The words are ordinary text and stay sharp. */
export const phone = Math.min(innerWidth, innerHeight) < 700 && matchMedia('(pointer: coarse)').matches;

const STEPS = phone ? [1, 0.8, 0.64, 0.52] : [1, 0.85, 0.72];
let step = 0;
const listeners: (() => void)[] = [];

/** Pixels drawn per screen point: never more than `most`, and fewer on a device that cannot keep up. */
export const sharpness = (most: number) => Math.min(devicePixelRatio, most) * STEPS[step];
export const onQuality = (fn: () => void) => { listeners.push(fn); };

/** Watches how long frames take, and draws less sharply when scrolling is not smooth. */
export function startQuality() {
  let slow = 0;
  let frames = 0;
  let strikes = 0;
  let spent = 0;
  let rest = performance.now() + 2500; // loading is always uneven, so wait a moment
  document.addEventListener('visibilitychange', () => { rest = performance.now() + 1000; frames = slow = spent = 0; });
  gsap.ticker.add((_, delta) => {
    const now = performance.now();
    if (step === STEPS.length - 1 || now < rest || !document.documentElement.classList.contains('ready')) return;
    frames++;
    spent += delta;
    if (delta > 25) slow++; // under 40 pictures a second
    if (frames < 40 && spent < 1000) return;
    const stuck = spent / frames > 45;
    strikes = slow > frames * 0.45 ? strikes + 1 : 0;
    if (strikes > 1 || (strikes && stuck)) { // one short hiccup is not a reason
      strikes = 0;
      step++;
      rest = now + 1200;
      listeners.forEach((fn) => fn());
    }
    frames = slow = spent = 0;
  });
}
