import type { Air } from '../data/crops';

/** The four story scenes share one pinned stage. Lengths are counted in screen heights. */
export const SUNRISE_LENGTH = 3.0;
export const FALL_START = 2.85;
export const FALL_LENGTH = 5.0;
export const SPROUT_START = 7.75;
export const SPROUT_LENGTH = 3.6;
export const HARVEST_START = 11.25;
export const HARVEST_LENGTH = 3.35;
// The harvest runs to the end of the stage: .dawn in main.css is HARVEST_START + HARVEST_LENGTH + 1 screens high.

/** How far each scene has come, 0 to 1, and what is in the air of the crop season in front. */
export const journey = { fall: 0, sprout: 0, harvest: 0, air: 'motes' as Air };
