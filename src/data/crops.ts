import type { Text } from './text';

/** What drifts through the air in each season. */
export type Air = 'motes' | 'fog' | 'petals' | 'dust' | 'fluff';

export interface Crop {
  id: string;
  name: Text;
  season: Text;
  about: Text;
  /** Picture of the plant: public/images/seasons/plant-….webp and plant-…-small.webp */
  plant: string;
  /** Background: public/images/….webp and …-small.webp */
  sky: string;
  air: Air;
  /** Height of the plant when it stands in front, as a share of the screen. */
  size: number;
  /** true shows the "Sample data" label */
  sample: boolean;
  facts: { label: Text; value: Text }[];
}

const SOWING = { en: 'Sowing', bn: 'বপন' };
const DURATION = { en: 'Duration', bn: 'মেয়াদ' };
const YIELD = { en: 'Yield', bn: 'ফলন' };

/**
 * To add a crop, copy one whole { ... } block, paste it before the last one
 * and change the words and pictures. The ring makes room for it by itself.
 */
export const crops: Crop[] = [
  {
    id: 'rice',
    name: { en: 'Rice', bn: 'ধান' },
    season: { en: 'Late autumn', bn: 'হেমন্ত' },
    about: { en: 'Planted in the rains, golden and heavy by late autumn.', bn: 'বর্ষায় রোপণ, হেমন্তে সোনালি শীষে ভরে ওঠে।' },
    plant: 'rice', sky: 'seasons/hemanta', air: 'motes', size: 0.6, sample: true,
    facts: [
      { label: SOWING, value: { en: 'July', bn: 'জুলাই' } },
      { label: DURATION, value: { en: '140 days', bn: '১৪০ দিন' } },
      { label: YIELD, value: { en: '5 t per hectare', bn: 'হেক্টরে ৫ টন' } },
    ],
  },
  {
    id: 'mustard',
    name: { en: 'Mustard', bn: 'সরিষা' },
    season: { en: 'Winter', bn: 'শীত' },
    about: { en: 'A short winter crop that turns foggy fields yellow.', bn: 'অল্প দিনের ফসল। কুয়াশার মাঠ হলুদ করে দেয়।' },
    plant: 'mustard', sky: 'seasons/winter', air: 'fog', size: 0.64, sample: true,
    facts: [
      { label: SOWING, value: { en: 'October', bn: 'অক্টোবর' } },
      { label: DURATION, value: { en: '85 days', bn: '৮৫ দিন' } },
      { label: YIELD, value: { en: '1.5 t per hectare', bn: 'হেক্টরে ১.৫ টন' } },
    ],
  },
  {
    id: 'tomato',
    name: { en: 'Tomato', bn: 'টমেটো' },
    season: { en: 'Winter sun', bn: 'শীতের রোদ' },
    about: { en: 'Picked ripe through the cool, dry months.', bn: 'শীতের শুকনো মাসগুলোতে পাকা টমেটো তোলা হয়।' },
    plant: 'tomato', sky: 'seasons/winter-sun', air: 'motes', size: 0.7, sample: true,
    facts: [
      { label: SOWING, value: { en: 'October', bn: 'অক্টোবর' } },
      { label: DURATION, value: { en: '110 days', bn: '১১০ দিন' } },
      { label: YIELD, value: { en: '50 t per hectare', bn: 'হেক্টরে ৫০ টন' } },
    ],
  },
  {
    id: 'maize',
    name: { en: 'Maize', bn: 'ভুট্টা' },
    season: { en: 'Spring', bn: 'বসন্ত' },
    about: { en: 'Sown after the rains, harvested when the red trees bloom.', bn: 'বর্ষার পর বোনা হয়, পলাশ ফোটার দিনে ঘরে ওঠে।' },
    plant: 'maize', sky: 'seasons/spring', air: 'petals', size: 0.68, sample: true,
    facts: [
      { label: SOWING, value: { en: 'November', bn: 'নভেম্বর' } },
      { label: DURATION, value: { en: '140 days', bn: '১৪০ দিন' } },
      { label: YIELD, value: { en: '10 t per hectare', bn: 'হেক্টরে ১০ টন' } },
    ],
  },
  {
    id: 'chilli',
    name: { en: 'Chilli', bn: 'মরিচ' },
    season: { en: 'Summer', bn: 'গ্রীষ্ম' },
    about: { en: 'Picked green for the kitchen, or left to turn red in the heat.', bn: 'কাঁচা তোলা যায়, আবার গরমে পাকিয়ে লালও করা যায়।' },
    plant: 'chilli', sky: 'seasons/summer', air: 'dust', size: 0.7, sample: true,
    facts: [
      { label: SOWING, value: { en: 'October', bn: 'অক্টোবর' } },
      { label: DURATION, value: { en: '150 days', bn: '১৫০ দিন' } },
      { label: YIELD, value: { en: '10 t per hectare', bn: 'হেক্টরে ১০ টন' } },
    ],
  },
  {
    id: 'eggplant',
    name: { en: 'Eggplant', bn: 'বেগুন' },
    season: { en: 'Early autumn', bn: 'শরৎ' },
    about: { en: 'Set out while the kash grass is white, fruiting for months.', bn: 'কাশফুলের দিনে লাগানো হয়, মাসের পর মাস ফল দেয়।' },
    plant: 'eggplant', sky: 'seasons/sharat', air: 'fluff', size: 0.54, sample: true,
    facts: [
      { label: SOWING, value: { en: 'September', bn: 'সেপ্টেম্বর' } },
      { label: DURATION, value: { en: '150 days', bn: '১৫০ দিন' } },
      { label: YIELD, value: { en: '35 t per hectare', bn: 'হেক্টরে ৩৫ টন' } },
    ],
  },
  // The last place in the ring is an invitation, not a crop: it has no facts.
  {
    id: 'more',
    name: { en: 'More seeds', bn: 'আরও বীজ' },
    season: { en: 'Next in the field', bn: 'এরপর মাঠে' },
    about: { en: 'Looking for another crop? Tell us what you want to grow.', bn: 'অন্য কোনো ফসল খুঁজছেন? কী ফলাতে চান, জানান।' },
    plant: 'seeds', sky: 'soil', air: 'motes', size: 0.36, sample: false,
    facts: [],
  },
];
