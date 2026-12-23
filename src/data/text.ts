export type Lang = 'en' | 'bn';
export type Text = Record<Lang, string>;

/** All words on the page. English is the main language. */
export const text = {
  brand: { en: 'Mousumi Seed', bn: 'মৌসুমি সীড' },
  slogan: { en: 'A new dawn in every seed.', bn: 'প্রতিটি বীজে নতুন ভোর' },
  cue: { en: 'Scroll to bring up the sun', bn: 'স্ক্রল করুন, সূর্য উঠবে' },
  line: { en: 'Every harvest starts with one good seed.', bn: 'প্রতিটি ফসলের শুরু একটি ভালো বীজ থেকে।' },
  fallOne: { en: 'First, the seed.', bn: 'আগে বীজ।' },
  fallTwo: { en: 'Then, the soil.', bn: 'তারপর মাটি।' },
  sproutOne: { en: 'Down,\nthe roots.', bn: 'নিচে শিকড়।' },
  sproutTwo: { en: 'Up,\nthe light.', bn: 'উপরে আলো।' },
  harvest: { en: 'Then,\nthe harvest.', bn: 'তারপর\nফসল।' },
  navCrops: { en: 'Crops', bn: 'ফসল' },
  navContact: { en: 'Contact', bn: 'যোগাযোগ' },
  wordsOne: { en: 'Choose for the season.', bn: 'ঋতু বুঝে বীজ নিন।' },
  wordsTwo: { en: 'Keep the seed dry.', bn: 'বীজ শুকনো রাখুন।' },
  wordsThree: { en: 'Sow on time.', bn: 'সময়মতো বুনুন।' },
  sample: { en: 'Sample data', bn: 'নমুনা তথ্য' },
  ask: { en: 'Ask for a seed', bn: 'বীজের কথা জানান' },
  previous: { en: 'Previous crop', bn: 'আগের ফসল' },
  next: { en: 'Next crop', bn: 'পরের ফসল' },
  soundOn: { en: 'Turn sound on', bn: 'শব্দ চালু করুন' },
  soundOff: { en: 'Turn sound off', bn: 'শব্দ বন্ধ করুন' },
  finale: { en: 'A new dawn in every seed.', bn: 'প্রতিটি বীজে নতুন ভোর।' },
  whatsapp: { en: 'WhatsApp', bn: 'হোয়াটসঅ্যাপ' },
  email: { en: 'Email', bn: 'ইমেইল' },
  sampleContact: { en: 'Sample contact details', bn: 'নমুনা যোগাযোগ' },
  footer: {
    en: 'Mousumi Seed is a portfolio project. Crop figures on this site are sample data.',
    bn: 'মৌসুমি সীড একটি পোর্টফোলিও প্রজেক্ট। এই সাইটে ফসলের সব তথ্য নমুনা।',
  },
  dawn: { en: 'Dawn', bn: 'ভোর' },
  seed: { en: 'Seed', bn: 'বীজ' },
  roots: { en: 'Roots', bn: 'শিকড়' },
  harvestDot: { en: 'Harvest', bn: 'ফসল তোলা' },
} satisfies Record<string, Text>;

export type TextKey = keyof typeof text;
