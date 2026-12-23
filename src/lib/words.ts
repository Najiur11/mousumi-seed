import { getLang } from './language';
import { text, type TextKey } from '../data/text';

/** Puts every word of a line behind its own mask and returns the words, ready to slide up. */
export function maskWords(line: HTMLElement): HTMLElement[] {
  const inner: HTMLElement[] = [];
  line.replaceChildren();
  for (const word of text[line.dataset.words as TextKey][getLang()].split(' ')) {
    const mask = document.createElement('span');
    const span = document.createElement('span');
    mask.className = 'mask';
    span.textContent = word;
    mask.append(span);
    line.append(mask, ' ');
    inner.push(span);
  }
  return inner;
}
