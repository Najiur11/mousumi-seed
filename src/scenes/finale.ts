import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { contact } from '../data/contact';
import { text, type TextKey } from '../data/text';
import { onLang } from '../lib/language';
import { maskWords } from '../lib/words';

/** The last screen: a new morning, the logo and how to get in touch. */
export function startFinale() {
  gsap.registerPlugin(ScrollTrigger);
  const section = document.querySelector<HTMLElement>('.finale')!;
  const links = section.querySelector<HTMLElement>('.finale-links')!;
  const line = section.querySelector<HTMLElement>('.finale-line')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const real = [
    { label: 'whatsapp' as TextKey, value: contact.whatsapp && `+${contact.whatsapp}`, href: `https://wa.me/${contact.whatsapp}` },
    { label: 'email' as TextKey, value: contact.email, href: `mailto:${contact.email}` },
  ].filter((item) => item.value);
  const rows = real.length ? real : [
    { label: 'whatsapp' as TextKey, value: '+880 1XXX-XXXXXX', href: '' },
    { label: 'email' as TextKey, value: 'hello@example.com', href: '' },
  ];
  section.querySelector<HTMLElement>('.sample')!.hidden = real.length > 0;
  const names = rows.map(({ label, value, href }) => {
    const row = document.createElement(href ? 'a' : 'div');
    const name = document.createElement('small');
    const words = document.createElement('b');
    if (row instanceof HTMLAnchorElement) row.href = href;
    words.textContent = value;
    row.append(name, words);
    links.append(row);
    return { name, label };
  });

  gsap.fromTo(section.querySelector('picture'), { scale: 1.22 }, {
    scale: 1, ease: 'none', transformOrigin: '60% 80%',
    scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom bottom', scrub: calm ? true : 0.8 },
  });

  let rise: gsap.core.Tween | undefined;
  onLang((lang) => {
    names.forEach(({ name, label }) => { name.textContent = text[label][lang]; });
    rise?.scrollTrigger?.kill();
    rise?.kill();
    const words = maskWords(line);
    if (calm) return;
    rise = gsap.fromTo(words, { yPercent: 115, rotate: 5 }, {
      yPercent: 0, rotate: 0, duration: 1.3, stagger: 0.09, ease: 'power4.out',
      scrollTrigger: { trigger: line, start: 'top 88%' },
    });
  });
}
