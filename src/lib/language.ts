import { text, type Lang, type TextKey } from '../data/text';

const KEY = 'mousumi-lang';
let current: Lang = 'en';
const listeners: ((lang: Lang) => void)[] = [];

export const getLang = () => current;
export const onLang = (fn: (lang: Lang) => void) => { listeners.push(fn); };

function setLang(lang: Lang) {
  current = lang;
  document.documentElement.lang = lang;
  document.querySelectorAll<HTMLElement>('[data-t]').forEach((el) => {
    el.textContent = text[el.dataset.t as TextKey][lang];
  });
  const button = document.querySelector<HTMLButtonElement>('#lang')!;
  button.textContent = lang === 'en' ? 'বাংলা' : 'English';
  button.lang = lang === 'en' ? 'bn' : 'en';
  listeners.forEach((fn) => fn(lang));
}

export function startLanguage() {
  let saved: string | null = null;
  try { saved = localStorage.getItem(KEY); } catch { /* storage is blocked */ }
  setLang(saved === 'bn' ? 'bn' : 'en');
  document.querySelector('#lang')!.addEventListener('click', () => {
    setLang(current === 'en' ? 'bn' : 'en');
    try { localStorage.setItem(KEY, current); } catch { /* storage is blocked */ }
  });
}
