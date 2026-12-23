/**
 * A video as single pictures, so scrolling can play it forwards and backwards. The files stay compressed in memory,
 * and only the few frames around the current one are unpacked.
 */
export function openFilm(folder: string, total: number, small: boolean) {
  const files: (Blob | undefined)[] = [];
  const open = new Map<number, ImageBitmap | 'opening'>();
  let centre = 0;
  const ahead = small ? 4 : 7; // unpacked pictures are large, so a phone keeps fewer of them

  const load = async (i: number) => {
    const name = `${small ? 's' : ''}${String(i).padStart(2, '0')}`;
    const response = await fetch(`${import.meta.env.BASE_URL}images/${folder}/${name}.webp`);
    if (response.ok) files[i] = await response.blob();
  };
  // Every eighth frame first, so it can already move while the rest arrives.
  const order = Array.from({ length: total }, (_, i) => i).sort((a, b) => Number(a % 8 !== 0) - Number(b % 8 !== 0) || a - b);
  const next = async () => {
    for (let i = order.shift(); i !== undefined; i = order.shift()) await load(i).catch(() => undefined);
  };
  for (let i = 0; i < 6; i++) void next();

  const unpack = async (i: number) => {
    open.set(i, 'opening');
    try {
      open.set(i, await createImageBitmap(files[i]!));
    } catch {
      open.delete(i);
    }
  };

  /** The unpacked frame closest to the wanted one. */
  return (wanted: number): [number, ImageBitmap] | undefined => {
    centre = Math.round(wanted);
    for (let i = Math.max(0, centre - (small ? 2 : 5)); i <= Math.min(total - 1, centre + ahead); i++) {
      if (files[i] && !open.has(i)) void unpack(i);
    }
    let best: [number, ImageBitmap] | undefined;
    for (const [i, frame] of open) {
      if (frame === 'opening') continue;
      if (Math.abs(i - centre) > ahead + 3) {
        open.delete(i);
        setTimeout(() => frame.close(), 500); // a scene may still be drawing it
        continue;
      }
      if (!best || Math.abs(i - centre) < Math.abs(best[0] - centre)) best = [i, frame];
    }
    return best;
  };
}
