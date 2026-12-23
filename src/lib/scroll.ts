import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

/** Soft mouse-wheel scrolling, and a top bar that steps aside while reading on. */
export function startScroll() {
  gsap.registerPlugin(ScrollTrigger);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const lenis = new Lenis({ lerp: 0.13, anchors: { duration: 1.8 } });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  const bar = document.querySelector('.bar')!;
  let last = scrollY;
  addEventListener('scroll', () => {
    if (Math.abs(scrollY - last) < 8) return;
    bar.classList.toggle('away', scrollY > last && scrollY > innerHeight * 0.4);
    last = scrollY;
  }, { passive: true });
}
