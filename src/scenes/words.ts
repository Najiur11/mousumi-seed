import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onLang } from '../lib/language';
import { whenNear } from '../lib/near';
import { maskWords } from '../lib/words';

/** Three short lines, each on its own picture that wipes in from below. */
export function startWords() {
  gsap.registerPlugin(ScrollTrigger);
  const section = document.querySelector<HTMLElement>('.words')!;
  const panels = [...section.querySelectorAll<HTMLElement>('.words-panel')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  whenNear(section, () => section.querySelectorAll('img').forEach((image) => { image.loading = 'eager'; }));

  let timeline: gsap.core.Timeline | undefined;
  onLang(() => {
    timeline?.scrollTrigger?.kill();
    timeline?.kill();
    timeline = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: section, start: 'top 70%', end: 'bottom bottom', scrub: calm ? true : 0.8 },
    });
    panels.forEach((panel, i) => {
      const words = maskWords(panel.querySelector('p')!);
      const at = i * 1.4;
      timeline!
        .fromTo(panel, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, ease: 'power2.inOut' }, at)
        .fromTo(panel.querySelector('img'), { scale: 1.35, yPercent: 8 }, { scale: 1.04, yPercent: 0, duration: 1.7, ease: 'power1.out' }, at)
        .fromTo(words, { yPercent: 115, rotate: calm ? 0 : 5 }, { yPercent: 0, rotate: 0, duration: 0.42, stagger: 0.07, ease: 'power3.out' }, at + 0.3);
      if (i < panels.length - 1) timeline!.to(words, { yPercent: -115, duration: 0.3, stagger: 0.03, ease: 'power2.in' }, at + 1.32);
    });
    timeline.to({}, { duration: 0.35 });
  });
}
