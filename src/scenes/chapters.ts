import { text, type TextKey } from '../data/text';
import { onLang } from '../lib/language';
import { FALL_START, HARVEST_START, SPROUT_START } from './journey';

/** start: where the chapter begins; stop: where a click lands. Both in screen heights. */
const STORY: { id: string; label: TextKey; start: number; stop: number }[] = [
  { id: 'dawn', label: 'dawn', start: 0, stop: 0 },
  { id: 'seed', label: 'seed', start: FALL_START, stop: FALL_START + 1.1 },
  { id: 'roots', label: 'roots', start: SPROUT_START, stop: SPROUT_START + 1.6 },
  { id: 'harvest', label: 'harvestDot', start: HARVEST_START, stop: HARVEST_START + 1.5 },
];

/** The small marks at the right-hand side. */
export function startChapters() {
  const nav = document.querySelector<HTMLElement>('.chapters')!;
  const story = document.querySelector<HTMLElement>('.dawn')!;
  const crops = document.querySelector<HTMLElement>('#crops')!;
  const contact = document.querySelector<HTMLElement>('#contact')!;

  for (const { id, stop } of STORY) {
    const mark = document.createElement('i');
    mark.id = id;
    mark.className = 'stop';
    mark.style.top = `${stop * 100}svh`;
    story.append(mark);
  }
  const chapters = [...STORY, { id: 'crops', label: 'navCrops' as const }, { id: 'contact', label: 'navContact' as const }];
  const links = chapters.map(({ id }) => {
    const link = document.createElement('a');
    link.href = `#${id}`;
    link.append(document.createElement('span'));
    nav.append(link);
    return link;
  });
  onLang((lang) => links.forEach((link, i) => { link.firstElementChild!.textContent = text[chapters[i].label][lang]; }));

  const mark = () => {
    const screens = scrollY / innerHeight;
    const middle = scrollY + innerHeight * 0.5;
    let here = STORY.filter((scene) => screens >= scene.start - 0.05).length - 1;
    if (middle > crops.offsetTop) here = STORY.length;
    if (middle > contact.offsetTop) here = STORY.length + 1;
    links.forEach((link, i) => {
      link.classList.toggle('here', i === here);
      if (i === here) link.setAttribute('aria-current', 'true'); else link.removeAttribute('aria-current');
    });
  };
  addEventListener('scroll', mark, { passive: true });
  mark();
}
