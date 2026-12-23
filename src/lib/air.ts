import type { Air } from '../data/crops';
import { sharpness } from './quality';

interface Speck { kind: Air; x: number; y: number; vx: number; vy: number; size: number; turn: number; spin: number; age: number; life: number }

/** One small painted picture per kind, stamped many times. */
function paint(kind: Air) {
  const canvas = document.createElement('canvas');
  const size = kind === 'fog' ? 256 : 64;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;
  ctx.translate(half, half);
  if (kind === 'petals') {
    const fill = ctx.createLinearGradient(-half, 0, half, 0);
    fill.addColorStop(0, '#8e1d10');
    fill.addColorStop(1, '#f0592f');
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(-28, 0);
    ctx.bezierCurveTo(-14, -20, 16, -18, 28, -4);
    ctx.bezierCurveTo(18, 14, -10, 16, -28, 0);
    ctx.fill();
    return canvas;
  }
  const colour = { motes: '255,214,130', fog: '236,240,240', dust: '255,226,176', fluff: '255,255,255' }[kind];
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, half);
  glow.addColorStop(0, `rgba(${colour},1)`);
  glow.addColorStop(kind === 'fog' ? 0.5 : 0.25, `rgba(${colour},.45)`);
  glow.addColorStop(1, `rgba(${colour},0)`);
  ctx.fillStyle = glow;
  ctx.fillRect(-half, -half, size, size);
  if (kind === 'fluff') {
    ctx.strokeStyle = 'rgba(255,255,255,.75)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 26, Math.sin(a) * 26);
      ctx.stroke();
    }
  }
  return canvas;
}

const between = (a: number, b: number) => a + Math.random() * (b - a);
const COUNT: Record<Air, number> = { motes: 46, fog: 9, petals: 24, dust: 60, fluff: 34 };

/** What drifts through the air. Old specks fade away when the season changes, new ones take their place. */
export class AirLayer {
  kind: Air = 'motes';
  private specks: Speck[] = [];
  private stamps = new Map<Air, HTMLCanvasElement>();
  private ctx: CanvasRenderingContext2D;
  private w = 0;
  private h = 0;

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')!;
  }

  resize(w: number, h: number) {
    const ratio = sharpness(w < 700 ? 1 : 1.5);
    this.w = w;
    this.h = h;
    this.canvas.width = w * ratio;
    this.canvas.height = h * ratio;
    this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  private make(kind: Air): Speck {
    const { w, h } = this;
    const speck: Speck = {
      kind, x: between(0, w), y: between(0, h), vx: 0, vy: 0, size: 6,
      turn: between(0, 6.28), spin: 0, age: 0, life: between(5, 11),
    };
    if (kind === 'motes') Object.assign(speck, { vx: between(-6, 14), vy: between(-16, -4), size: between(3, 11) });
    if (kind === 'fog') Object.assign(speck, { y: between(h * 0.3, h * 0.85), vx: between(14, 34), size: between(w * 0.5, w * 0.9) + 200, life: between(9, 16) });
    if (kind === 'petals') Object.assign(speck, { y: between(-h * 0.2, h * 0.7), vx: between(12, 46), vy: between(34, 74), size: between(9, 22), spin: between(-1.6, 1.6) });
    if (kind === 'dust') Object.assign(speck, { vx: between(20, 70), vy: between(-8, 6), size: between(2, 7) });
    if (kind === 'fluff') Object.assign(speck, { vx: between(24, 64), vy: between(-14, 8), size: between(7, 20), spin: between(-0.6, 0.6) });
    return speck;
  }

  draw(delta: number) {
    const { ctx, w, h, kind } = this;
    const same = this.specks.filter((speck) => speck.kind === kind).length;
    if (same < COUNT[kind] * (w < 700 ? 0.6 : 1)) this.specks.push(this.make(kind));
    ctx.clearRect(0, 0, w, h);
    this.specks = this.specks.filter((speck) => speck.age < speck.life);
    for (const s of this.specks) {
      // A speck from another season hurries to its end.
      if (s.kind !== kind) s.age = Math.max(s.age, s.life - 1);
      s.age += delta;
      s.x += s.vx * delta;
      s.y += s.vy * delta + Math.sin(s.age * 1.4 + s.turn) * 9 * delta;
      s.turn += s.spin * delta;
      let stamp = this.stamps.get(s.kind);
      if (!stamp) this.stamps.set(s.kind, stamp = paint(s.kind));
      const fade = Math.max(0, Math.min(1, s.age / 1.2, s.life - s.age));
      ctx.globalAlpha = fade * (s.kind === 'fog' ? 0.2 : s.kind === 'petals' ? 0.95 : 0.8);
      ctx.save();
      ctx.translate(s.x, s.y);
      if (s.kind === 'fog') ctx.scale(1, 0.32);
      else ctx.rotate(s.turn);
      if (s.kind === 'petals') ctx.scale(1, 0.45 + 0.55 * Math.abs(Math.sin(s.age * 1.7 + s.life)));
      ctx.drawImage(stamp, -s.size / 2, -s.size / 2, s.size, s.size);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
}
