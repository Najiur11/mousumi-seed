/**
 * Where each plant stands in the sunrise scene.
 *
 * image  file name in public/images/crops, without ".webp"
 * x      centre of the plant, 0 = left edge of the screen, 1 = right edge
 * top    height of its highest point, 0 = top of the screen, 1 = bottom
 * width  size, 1 = as wide as the screen
 * depth  distance from the visitor: 3 is far, 1.5 is close
 * grow   when it rises out of the field, 0 = already there, 0.4 = later in the scroll
 */
export interface Plant { image: string; x: number; top: number; width: number; depth: number; grow: number }

export const field: { wide: Plant[]; tall: Plant[] } = {
  wide: [
    { image: 'maize', x: 0.1, top: 0.36, width: 0.46, depth: 3.1, grow: 0 },
    { image: 'maize-low', x: 0.96, top: 0.45, width: 0.42, depth: 3.3, grow: 0 },
    { image: 'mustard', x: 0.4, top: 0.53, width: 0.44, depth: 2.6, grow: 0 },
    { image: 'rice', x: 0.72, top: 0.62, width: 0.5, depth: 2.3, grow: 0 },
    { image: 'eggplant', x: 0.5, top: 0.71, width: 0.46, depth: 1.95, grow: 0.12 },
    { image: 'tomato', x: 0.17, top: 0.54, width: 0.42, depth: 1.75, grow: 0.07 },
    { image: 'chilli', x: 0.9, top: 0.55, width: 0.4, depth: 1.6, grow: 0.17 },
  ],
  tall: [
    { image: 'maize', x: 0.12, top: 0.49, width: 1.1, depth: 3.1, grow: 0 },
    { image: 'mustard', x: 0.74, top: 0.57, width: 1.05, depth: 2.6, grow: 0 },
    { image: 'rice', x: 0.5, top: 0.69, width: 1.3, depth: 2.3, grow: 0 },
    { image: 'tomato', x: 0.1, top: 0.69, width: 0.95, depth: 1.85, grow: 0.08 },
    { image: 'chilli', x: 0.95, top: 0.66, width: 0.95, depth: 1.7, grow: 0.15 },
    { image: 'eggplant', x: 0.48, top: 0.84, width: 1.15, depth: 1.55, grow: 0.2 },
  ],
};
