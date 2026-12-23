import { gsap } from 'gsap';
import { crops } from '../data/crops';
import { text } from '../data/text';
import { AirLayer } from '../lib/air';
import { getLang, onLang } from '../lib/language';
import { whenNear } from '../lib/near';
import { journey } from './journey';

const REST = 6; // seconds each crop stands in front while nobody touches the ring

/** A turning ring of crops. The one in front brings its season with it. */
export function startSeasons() {
  const section = document.querySelector<HTMLElement>('.seasons')!;
  const find = <T extends HTMLElement>(selector: string) => section.querySelector<T>(selector)!;
  const ring = find('.ring');
  const skies = find('.season-skies');
  const name = find('.season-name');
  const word = find('.season-name span');
  const low = find('.season-low');
  const info = find('.season-info');
  const facts = find('.season-facts');
  const arrows = [...section.querySelectorAll<HTMLButtonElement>('.season-nav button')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const count = crops.length;
  const air = new AirLayer(find<HTMLCanvasElement>('.season-air'));

  const turn = { at: 0 }; // which crop is in front; grows without end
  let front = -1;
  let touched = false;
  let visible = false;

  // Pictures wait until the visitor comes near.
  const base = `${import.meta.env.BASE_URL}images/`;
  const end = innerWidth / innerHeight < 0.9 ? '-small' : '';
  const plants = crops.map((_, i) => {
    const button = document.createElement('button');
    const image = new Image();
    image.alt = '';
    image.draggable = false;
    image.onload = () => place();
    button.type = 'button';
    button.append(image);
    button.addEventListener('click', (event) => {
      if (moved) return;
      const hit = event.detail ? plantUnder(event.clientX, event.clientY) : i; // detail is 0 for the keyboard
      if (hit >= 0) choose(hit);
    });
    ring.append(button);
    return { button, image };
  });
  const views = new Map<string, HTMLImageElement>();
  for (const { sky } of crops) {
    if (views.has(sky)) continue;
    const image = new Image();
    image.alt = '';
    views.set(sky, image);
    skies.append(image);
  }
  whenNear(section, () => {
    crops.forEach((crop, i) => { plants[i].image.src = `${base}seasons/plant-${crop.plant}${end}.webp`; });
    views.forEach((image, sky) => { image.src = `${base}${sky}${end}.webp`; });
  });

  const mod = (i: number) => ((i % count) + count) % count;

  function place() {
    const { clientWidth: w, clientHeight: h } = section;
    const tall = w / h < 0.9;
    const reach = tall ? w * 0.62 : Math.min(w * 0.4, h * 0.95);
    const floor = tall ? low.offsetHeight * 0.42 : h * 0.1;
    plants.forEach(({ button, image }, i) => {
      const away = mod(i - turn.at + count / 2) - count / 2;
      const angle = (away / count) * Math.PI * 2;
      const depth = (Math.cos(angle) + 1) / 2; // 1 in front, 0 at the far side
      const shape = image.naturalWidth ? image.naturalWidth / image.naturalHeight : 1;
      const height = Math.min(h * crops[i].size * (tall ? 0.8 : 1), (w * (tall ? 0.98 : 0.56)) / shape);
      const scale = 0.24 + 0.76 * depth ** 2.6;
      button.style.width = `${height * shape}px`;
      button.style.zIndex = String(Math.round(depth * 200));
      button.style.opacity = String(Math.min(1, 0.35 + depth * 1.2));
      button.style.transform = `translate3d(${Math.sin(angle) * reach}px, ${-floor - (1 - depth) * h * 0.2}px, 0) translateX(-50%) scale(${scale})`;
    });
    const now = mod(Math.round(turn.at));
    if (now !== front) show(now);
  }

  /** The plant that is really painted at this spot: the pictures overlap and are mostly see-through. */
  const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
  probe.canvas.width = probe.canvas.height = 9;
  function plantUnder(x: number, y: number) {
    const order = plants.map((_, i) => i).sort((a, b) => Number(plants[b].button.style.zIndex) - Number(plants[a].button.style.zIndex));
    for (const i of order) {
      const { image } = plants[i];
      const box = image.getBoundingClientRect();
      if (!image.naturalWidth || x < box.left || x > box.right || y < box.top || y > box.bottom) continue;
      // Look at a fingertip of 24 px around the spot.
      const scale = image.naturalWidth / box.width;
      probe.clearRect(0, 0, 9, 9);
      probe.drawImage(image, (x - box.left - 12) * scale, (y - box.top - 12) * scale, 24 * scale, 24 * scale, 0, 0, 9, 9);
      const { data } = probe.getImageData(0, 0, 9, 9);
      if (data.some((value, k) => k % 4 === 3 && value > 90)) return i;
    }
    return -1;
  }

  function fitName() {
    const { clientWidth: w, clientHeight: h } = section;
    name.style.fontSize = '100px';
    const wide = word.offsetWidth || 1;
    name.style.fontSize = `${Math.min((w * 0.9 * 100) / wide, h * (w / h < 0.9 ? 0.2 : getLang() === 'bn' ? 0.38 : 0.46))}px`;
  }

  function write() {
    const lang = getLang();
    const crop = crops[front];
    word.textContent = crop.name[lang];
    find('.season-label').textContent = crop.season[lang];
    find('.season-about').textContent = crop.about[lang];
    find('.button').hidden = crop.facts.length > 0;
    facts.style.visibility = crop.facts.length ? '' : 'hidden';
    find('.season-facts .sample').hidden = !crop.sample;
    find('dl').replaceChildren(...crop.facts.map(({ label, value }) => {
      const row = document.createElement('div');
      const term = document.createElement('dt');
      const detail = document.createElement('dd');
      term.textContent = label[lang];
      detail.textContent = value[lang];
      row.append(term, detail);
      return row;
    }));
    fitName();
  }

  function show(i: number) {
    front = i;
    const crop = crops[i];
    air.kind = crop.air;
    journey.air = crop.air;
    views.forEach((image, sky) => image.classList.toggle('on', sky === crop.sky));
    plants.forEach(({ button }, k) => {
      button.classList.toggle('front', k === i);
      if (k === i) button.setAttribute('aria-current', 'true'); else button.removeAttribute('aria-current');
    });
    write();
    if (calm) return;
    gsap.fromTo(word, { yPercent: 45, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.1, ease: 'power3.out', overwrite: true });
    gsap.fromTo([...info.children, ...find('dl').children], { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.06, ease: 'power3.out', overwrite: true });
  }

  function turnTo(target: number, duration = 1.5) {
    gsap.to(turn, { at: target, duration: calm ? 0 : duration, ease: 'power3.inOut', overwrite: true, onUpdate: place });
  }
  /** Turns the short way round. */
  function choose(i: number) {
    touch();
    const from = Math.round(turn.at);
    turnTo(from + mod(i - from + Math.floor(count / 2)) - Math.floor(count / 2));
  }
  function touch() {
    touched = true;
    info.setAttribute('aria-live', 'polite');
  }

  arrows.forEach((arrow) => arrow.addEventListener('click', () => { touch(); step(Number(arrow.dataset.step)); }));
  let goal = 0;
  function step(by: number) {
    goal = (gsap.isTweening(turn) ? goal : Math.round(turn.at)) + by;
    turnTo(goal, 1.2);
  }
  section.addEventListener('keydown', (event) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (by) { event.preventDefault(); touch(); step(by); }
  });

  // Drag with a mouse or a finger. Up and down still scrolls the page.
  let drag: { x: number; at: number; last: number; time: number; speed: number } | undefined;
  let moved = false;
  section.addEventListener('pointerdown', (event) => {
    moved = false;
    if (event.button || (event.target as Element).closest('.season-low a, .season-low button')) return;
    drag = { x: event.clientX, at: turn.at, last: event.clientX, time: event.timeStamp, speed: 0 };
  });
  section.addEventListener('pointermove', (event) => {
    if (!drag) return;
    const gone = event.clientX - drag.x;
    if (!moved) {
      if (Math.abs(gone) < 7) return;
      moved = true;
      touch();
      gsap.killTweensOf(turn);
      drag.at = turn.at;
      drag.x = event.clientX;
      section.setPointerCapture(event.pointerId);
      section.classList.add('dragging');
      return;
    }
    const unit = Math.max(150, section.clientWidth * 0.26);
    const passed = Math.max(1, event.timeStamp - drag.time);
    drag.speed = drag.speed * 0.6 + (((event.clientX - drag.last) / passed) / unit) * 0.4;
    drag.last = event.clientX;
    drag.time = event.timeStamp;
    turn.at = drag.at - gone / unit;
    place();
  });
  const drop = () => {
    if (drag && moved) {
      const push = Math.max(-1.4, Math.min(1.4, drag.speed * 260));
      gsap.to(turn, { at: Math.round(turn.at - push), duration: calm ? 0 : 0.9, ease: 'power3.out', overwrite: true, onUpdate: place });
    }
    drag = undefined;
    section.classList.remove('dragging');
  };
  section.addEventListener('pointerup', drop);
  section.addEventListener('pointercancel', drop);

  onLang((lang) => {
    plants.forEach(({ button }, i) => button.setAttribute('aria-label', crops[i].name[lang]));
    arrows[0].setAttribute('aria-label', text.previous[lang]);
    arrows[1].setAttribute('aria-label', text.next[lang]);
    if (front >= 0) write();
    place();
  });
  new ResizeObserver(() => {
    air.resize(section.clientWidth, section.clientHeight);
    if (front >= 0) fitName();
    place();
  }).observe(section);
  void document.fonts.ready.then(() => { if (front >= 0) fitName(); });

  let waited = 0;
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; waited = 0; }, { threshold: 0.05 }).observe(section);
  if (calm) return;
  gsap.ticker.add((_, delta) => {
    if (!visible) return;
    const seconds = Math.min(delta, 60) / 1000;
    air.draw(seconds);
    waited += seconds;
    if (!touched && !drag && waited > REST) {
      waited = 0;
      if (!section.contains(document.activeElement)) step(1);
    }
  });
}
