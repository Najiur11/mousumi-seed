<p align="center">
  <img src="docs/preview.webp" width="100%" alt="Scrolling through the site: sunrise over a field, hands dropping seed, roots growing, the harvest at night, then a turning ring of crops" />
</p>

<h1 align="center">Mousumi Seed</h1>

<p align="center">
  A cinematic scrolling website for a seed brand, set in rural Bangladesh.<br />
  <strong>One scroll takes you from sunrise to harvest, in English and Bangla.</strong>
</p>

<!-- After publishing, put your address here and remove the arrows around this line:
<p align="center"><a href="https://YOUR-ADDRESS.vercel.app"><strong>Open the live site</strong></a></p>
-->

<p align="center">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white" />
  <img alt="Three.js" src="https://img.shields.io/badge/Three.js-000000?logo=threedotjs&logoColor=white" />
  <img alt="WebGL2" src="https://img.shields.io/badge/WebGL2-990000?logo=webgl&logoColor=white" />
  <img alt="GSAP" src="https://img.shields.io/badge/GSAP-0AE448?logo=gsap&logoColor=black" />
</p>

> This is a portfolio project. Mousumi Seed is not a real shop, and the crop figures are sample data.

## The journey

| Dawn | The seed |
|---|---|
| <img src="docs/dawn.jpg" alt="Sunrise over a misty field with tomato, mustard, rice and chilli in front" /> | <img src="docs/hands.jpg" alt="Two hands opening and letting maize seeds fall" /> |
| The sun rises as you scroll, and the camera walks between the plants. | Hands open, and 3D kernels fall all the way down to the soil. |

| Roots and shoot | Harvest |
|---|---|
| <img src="docs/roots.jpg" alt="A seedling with green leaves above and white roots below the ground" /> | <img src="docs/harvest.jpg" alt="Ripe maize under a starry sky" /> |
| Under the ground, roots go down and a shoot reaches the light. | The field ripens and evening turns into night. |

| Every crop brings its season | |
|---|---|
| <img src="docs/crops-winter.jpg" alt="Mustard in front of a foggy winter field" /> | <img src="docs/crops-spring.jpg" alt="Maize in front of a spring landscape with red flowers" /> |
| Mustard brings winter fog. | Maize brings spring and falling petals. |

### On a phone

<img src="docs/phone.jpg" alt="Four phone screens: the title, the hands, the roots and rice" />

## What it does

- **One continuous shot.** Four scenes share a single pinned stage, so there are no cuts between them.
- **A turning ring of crops.** Drag it, click a plant or use the arrow keys. The background, the weather and the facts change with the crop in front.
- **Two languages.** Switch between English and Bangla at any point in the scroll.
- **Made for phones too.** Phones get their own pictures and framing instead of a cropped desktop view.
- **Adapts to the device.** The site watches how long frames take and draws fewer pixels when a device cannot keep up.
- **Sound without audio files.** Wind, birds, falling seeds and crickets are made in the browser. Silent until you ask for it.
- **Considerate.** It respects the reduced motion setting, and shows still pictures when WebGL is not available.

## How it works

| Part | Technique |
|---|---|
| Sunrise, mist, birds and swaying plants | WebGL2 shaders |
| Falling seeds | Three.js with instanced 3D kernels |
| Opening hands, growing roots, nightfall | Image sequences drawn on canvas, moved by the scroll |
| Timing of every scene | GSAP ScrollTrigger |
| Smooth wheel scrolling | Lenis |
| Fog, petals, dust and kash fluff | 2D canvas particles |
| Sound | Web Audio API |

Image sequences load only as you get near them and are removed from memory again after they have passed.

## Run it

Needs [Node.js](https://nodejs.org) 22.12 or newer.

```bash
git clone https://github.com/Najiur11/mousumi-seed.git
cd mousumi-seed
npm install
npm run dev
```

`npm run build` writes the finished site to `dist`, and `npm run preview` shows it.

## Where things are

<details>
<summary>Which file to open for what</summary>

| To change | Open |
|---|---|
| Words, English and Bangla | `src/data/text.ts` |
| Crops and their seasons | `src/data/crops.ts` |
| WhatsApp number and email | `src/data/contact.ts` |
| Turning ring of crops | `src/scenes/seasons.ts`, `src/lib/air.ts` |
| Big lines after the harvest | `src/scenes/words.ts` |
| Last screen | `src/scenes/finale.ts` |
| Sound | `src/lib/sound.ts` |
| Marks at the side | `src/scenes/chapters.ts` |
| Where plants stand in the scene | `src/data/field.ts` |
| Sunrise timing and movement | `src/scenes/sunrise.ts` |
| Mist, light and birds | `src/scenes/sunrise.shaders.ts` |
| Plant sway, depth and pollen | `src/lib/garden.ts` |
| Length of each scene | `src/scenes/journey.ts` |
| Growing field and nightfall | `src/scenes/harvest.ts` |
| Roots and shoot underground | `src/scenes/sprout.ts` |
| Falling seeds | `src/scenes/fall.ts`, `src/scenes/seeds.ts` |
| Shape of the maize kernel | `src/lib/kernel.ts` |
| Colours and type | `src/styles/main.css` |
| Pictures | `public/images` |

</details>

## Adding a crop

1. Put a cut-out picture of the plant with a transparent background in `public/images/seasons`, for example `plant-potato.webp`, and a smaller `plant-potato-small.webp` for phones.
2. Open `src/data/crops.ts`.
3. Copy one whole `{ ... }` block and paste it before the "More seeds" block.
4. Change the `id`, names, season and facts. `plant: 'potato'` picks the picture, and `sky` picks the season behind it.
5. Set `sample: false` when the figures are real, and the "Sample data" label goes away.
6. To show the plant in the sunrise scene too, add a line to `src/data/field.ts`. Its pictures are `potato.webp` and `potato-small.webp` in `public/images/crops`.

## Pictures

The field, season, crop, hands and soil pictures, and the videos of the opening hands, the growing seed and the evening field, were made with an AI image tool and edited for this site.

## Author

**Md Najiur Rahman Pramanick Rana**, Dhaka, Bangladesh

[GitHub](https://github.com/Najiur11) · [LinkedIn](https://www.linkedin.com/in/md-najiur-rahman-pramanick-rana-50a0393a4/)
