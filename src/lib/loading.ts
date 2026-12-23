/** The opening screen: the seedling of the logo fills up while the first pictures arrive. */
let total = 0;
let done = 0;
let finished = false;

function show() {
  const share = total ? done / total : 0;
  document.querySelector<HTMLElement>('.loading')?.style.setProperty('--loaded', share.toFixed(3));
}

/** Counts a file towards the opening screen. */
export async function counted<T>(work: Promise<T>): Promise<T> {
  if (finished) return work;
  total++;
  try {
    return await work;
  } finally {
    done++;
    show();
  }
}

export function finishLoading() {
  if (finished) return;
  finished = true;
  const screen = document.querySelector<HTMLElement>('.loading');
  if (!screen) return;
  screen.style.setProperty('--loaded', '1');
  setTimeout(() => screen.classList.add('gone'), 350);
  setTimeout(() => screen.remove(), 1600);
}
