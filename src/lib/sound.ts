import { text } from '../data/text';
import { journey } from '../scenes/journey';
import { getLang, onLang } from './language';

/**
 * Every sound is made in the browser, there are no audio files. Silent until the visitor presses the button.
 * wind: soft noise, birds: short whistles, seeds: dry patter, deep: under the soil, crickets: evening.
 */
type Voice = 'wind' | 'birds' | 'seeds' | 'deep' | 'crickets';
const QUIET: Record<Voice, number> = { wind: 0, birds: 0, seeds: 0, deep: 0, crickets: 0 };

/** How loud each voice is at this place on the page. */
function mix(): Record<Voice, number> {
  const crops = document.querySelector('#crops')!.getBoundingClientRect();
  const last = document.querySelector('#contact')!.getBoundingClientRect();
  const half = innerHeight / 2;
  if (last.top < half) return { ...QUIET, wind: 0.35, birds: 0.9 };
  if (crops.top < half) {
    const wind = { motes: 0.45, fog: 0.35, petals: 0.45, dust: 0.7, fluff: 0.9 }[journey.air];
    return { ...QUIET, wind, birds: journey.air === 'fog' ? 0.25 : 0.7 };
  }
  if (journey.harvest > 0.02) return { ...QUIET, wind: 0.4, birds: 0.6 * (1 - journey.harvest), crickets: journey.harvest ** 2 * 0.8 };
  if (journey.sprout > 0.02) return { ...QUIET, deep: 0.9, wind: 0.08 };
  if (journey.fall > 0.02) return { ...QUIET, wind: 0.5, birds: 0.25, seeds: Math.sin(Math.min(1, journey.fall * 1.05) * Math.PI) ** 2 };
  return { ...QUIET, wind: 0.4, birds: 0.9 };
}

function build() {
  const ctx = new AudioContext();
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);

  const noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

  const out = {} as Record<Voice, GainNode>;
  for (const voice of Object.keys(QUIET) as Voice[]) {
    out[voice] = ctx.createGain();
    out[voice].gain.value = 0;
    out[voice].connect(master);
  }
  const hiss = (type: BiquadFilterType, frequency: number, q: number, level: number, to: GainNode) => {
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    source.buffer = noise;
    source.loop = true;
    filter.type = type;
    filter.frequency.value = frequency;
    filter.Q.value = q;
    gain.gain.value = level;
    source.connect(filter).connect(gain).connect(to);
    source.start();
    return { filter, gain };
  };
  const sway = (speed: number, amount: number, target: AudioParam) => {
    const wave = ctx.createOscillator();
    const gain = ctx.createGain();
    wave.frequency.value = speed;
    gain.gain.value = amount;
    wave.connect(gain).connect(target);
    wave.start();
  };
  const wind = hiss('lowpass', 420, 0.4, 0.22, out.wind);
  sway(0.07, 190, wind.filter.frequency);
  sway(0.11, 0.09, wind.gain.gain);
  const deep = hiss('lowpass', 110, 0.8, 0.5, out.deep);
  sway(0.09, 0.2, deep.gain.gain);
  const cricket = hiss('bandpass', 4300, 34, 0.5, out.crickets);
  sway(17, 0.45, cricket.gain.gain);

  const whistle = () => {
    const pan = ctx.createStereoPanner();
    pan.pan.value = Math.random() * 1.6 - 0.8;
    pan.connect(out.birds);
    const base = 2300 + Math.random() * 1700;
    const notes = 2 + Math.floor(Math.random() * 4);
    for (let i = 0; i < notes; i++) {
      const at = ctx.currentTime + 0.05 + i * (0.13 + Math.random() * 0.05);
      const wave = ctx.createOscillator();
      const gain = ctx.createGain();
      wave.frequency.setValueAtTime(base * (0.92 + Math.random() * 0.2), at);
      wave.frequency.exponentialRampToValueAtTime(base * (1.05 + Math.random() * 0.3), at + 0.09);
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.045, at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.11);
      wave.connect(gain).connect(pan);
      wave.start(at);
      wave.stop(at + 0.13);
    }
  };
  const seed = () => {
    const at = ctx.currentTime + Math.random() * 0.12;
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    source.buffer = noise;
    filter.type = 'bandpass';
    filter.frequency.value = 900 + Math.random() * 2400;
    filter.Q.value = 5;
    gain.gain.setValueAtTime(0.1 + Math.random() * 0.25, at);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.045);
    source.connect(filter).connect(gain).connect(out.seeds);
    source.start(at, Math.random() * 3, 0.06);
  };

  let nextBird = 0;
  const tick = () => {
    if (ctx.state !== 'running') return;
    const levels = mix();
    for (const voice of Object.keys(levels) as Voice[]) out[voice].gain.setTargetAtTime(levels[voice], ctx.currentTime, 0.6);
    if (levels.birds > 0.1 && ctx.currentTime > nextBird) {
      whistle();
      nextBird = ctx.currentTime + 1.2 + Math.random() * 4;
    }
    if (levels.seeds > 0.05) for (let i = 0; i < 1 + levels.seeds * 3; i++) seed();
  };
  setInterval(tick, 120);
  return { ctx, master };
}

export function startSound() {
  const button = document.querySelector<HTMLButtonElement>('#sound')!;
  let engine: ReturnType<typeof build> | undefined;
  let on = false;

  const label = () => button.setAttribute('aria-label', text[on ? 'soundOff' : 'soundOn'][getLang()]);
  onLang(label);
  button.addEventListener('click', () => {
    on = !on;
    button.classList.toggle('playing', on);
    label();
    if (on) engine ??= build();
    if (!engine) return;
    if (on) void engine.ctx.resume();
    engine.master.gain.setTargetAtTime(on ? 0.8 : 0, engine.ctx.currentTime, on ? 0.5 : 0.12);
  });
  // Quiet while another tab is open.
  document.addEventListener('visibilitychange', () => {
    if (engine && on) void (document.hidden ? engine.ctx.suspend() : engine.ctx.resume());
  });
}
