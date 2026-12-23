# Mousumi Seed

A cinematic scrolling website for a seed brand, set in rural Bangladesh. Scrolling brings up the sun over a misty field, then the camera walks between the crops, a hand lets the seed fall, it sprouts underground and ripens into night. At the end a turning ring of crops brings up the season of whichever crop stands in front.

This is a portfolio project. Crop figures are sample data.

**Built with** TypeScript, Vite, GSAP ScrollTrigger, Lenis and Three.js for the falling 3D seeds, and hand-written WebGL2 shaders (moving mist, sunrise light, swaying plants with depth and lens blur, birds, pollen).

- English and Bangla, with a language button
- Separate pictures and framing for phones and desktops
- Six crops and "More seeds" in a ring to drag, click or steer with the arrow keys, each with its own season and air
- Optional sound made in the browser with Web Audio, off until asked for
- Still pictures when WebGL is not available, and no idle motion when the visitor prefers reduced motion

## Run it

Needs [Node.js](https://nodejs.org) 22.12 or newer.

```bash
npm install
npm run dev
```

`npm run build` writes the finished site to `dist`.

## Where things are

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

## নতুন ফসল যোগ করা

1. পেছন কাটা (transparent) গাছের ছবি `public/images/seasons` ফোল্ডারে রাখুন, যেমন `plant-potato.webp` আর ফোনের জন্য `plant-potato-small.webp`।
2. `src/data/crops.ts` খুলুন।
3. যেকোনো ফসলের পুরো `{ ... }` অংশ কপি করে "More seeds" অংশের আগে পেস্ট করুন।
4. `id`, নাম, ঋতু, ছবি আর তথ্য বদলে দিন। `plant: 'potato'` লিখলেই ছবিটা আসবে, `sky` হলো পেছনের ঋতুর ছবি।
5. আসল তথ্য হলে `sample: false` লিখুন, "নমুনা তথ্য" লেখাটা উঠে যাবে।
6. ভোরের দৃশ্যেও গাছটা দেখাতে চাইলে `src/data/field.ts`-এ একটা লাইন যোগ করুন। এর ছবি থাকে `public/images/crops`-এ, `potato.webp` আর `potato-small.webp`।

## Pictures

The field, season, crop, hands and soil pictures, and the videos of the opening hands, the growing seed and the evening field, were made with an AI image tool and edited for this site.
