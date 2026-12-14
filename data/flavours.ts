export type SpiceLevel = 0 | 1 | 2 | 3;

export type Flavour = {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  /** Path under /public. Empty string → the built-in SVG placeholder is drawn. */
  packetImage: string;
  /** Path under /public. Empty string → the built-in SVG placeholder is drawn. */
  chipImage: string;
  colors: {
    bgFrom: string; // outer ring colour
    bgTo: string; // inner glow colour
    ring: string; // ring stroke/highlight
    accent: string; // buttons, counter, highlights
    text: string; // title colour
    seasoning: string; // dots on the placeholder chip art
  };
  price: number; // BDT
  weight: string;
  spiceLevel: SpiceLevel;
  ingredients: string[];
  /** Major allergens used as ingredients (e.g. Milk). Missing or empty = none. */
  allergens?: string[];
  inStock: boolean;
  bestseller?: boolean;
};

const BASE = ['Potatoes', 'Sunflower oil'];

export const flavours: Flavour[] = [
  {
    id: '1',
    slug: 'classic-salted',
    name: 'CLASSIC SALTED',
    shortName: 'Classic',
    tagline: 'Golden, thin and perfectly salted. The one that started it all.',
    description:
      'Thin-sliced potatoes fried until golden and finished with a light pinch of sea salt. Nothing to hide behind, just a clean, loud crunch.',
    packetImage: '',
    chipImage: '',
    colors: {
      bgFrom: '#E39B00',
      bgTo: '#FFE36E',
      ring: '#FFF3B0',
      accent: '#C8102E',
      text: '#FFFFFF',
      seasoning: '#FFFFFF',
    },
    price: 30,
    weight: '52g',
    spiceLevel: 0,
    ingredients: [...BASE, 'Sea salt'],
    inStock: true,
    bestseller: true,
  },
  {
    id: '2',
    slug: 'cheddar-sour-cream',
    name: 'CHEDDAR & SOUR CREAM',
    shortName: 'Cheddar',
    tagline: 'Sharp aged cheddar meets cool, tangy sour cream.',
    description:
      'A double layer of seasoning: sharp cheddar first, then a cool sour cream and chive finish that keeps you reaching back into the bag.',
    packetImage: '',
    chipImage: '',
    colors: {
      bgFrom: '#4A1A8C',
      bgTo: '#FF8A1F',
      ring: '#FFB45C',
      accent: '#FF8A1F',
      text: '#FFFFFF',
      seasoning: '#FFF4D6',
    },
    price: 35,
    weight: '52g',
    spiceLevel: 0,
    ingredients: [...BASE, 'Cheddar cheese powder', 'Sour cream powder', 'Onion', 'Chives'],
    allergens: ['Milk'],
    inStock: true,
    bestseller: true,
  },
  {
    id: '3',
    slug: 'masala-magic',
    name: 'MASALA MAGIC',
    shortName: 'Masala',
    tagline: 'A warm desi spice blend with a little bit of magic in every bite.',
    description:
      'Toasted cumin, coriander and garam masala with a pinch of black salt. Warm and savoury with a gentle heat that builds as you go.',
    packetImage: '',
    chipImage: '',
    colors: {
      bgFrom: '#0A6B62',
      bgTo: '#3FD99A',
      ring: '#B4F5D6',
      accent: '#FFC233',
      text: '#FFFFFF',
      seasoning: '#B5401F',
    },
    price: 30,
    weight: '52g',
    spiceLevel: 2,
    ingredients: [...BASE, 'Garam masala', 'Cumin', 'Coriander', 'Red chilli', 'Black salt'],
    inStock: true,
    bestseller: true,
  },
  {
    id: '4',
    slug: 'spicy-tomato',
    name: 'SPICY TOMATO',
    shortName: 'Tomato',
    tagline: 'Sun-ripe tomato tang with a slow, building heat.',
    description:
      'Sweet, sun-ripened tomato up front, then paprika and chilli creep in. Tangy, a little smoky, and hotter than it first lets on.',
    packetImage: '',
    chipImage: '',
    colors: {
      bgFrom: '#7A0B0B',
      bgTo: '#E8392F',
      ring: '#FF9A8A',
      accent: '#FFD23F',
      text: '#FFFFFF',
      seasoning: '#B3120F',
    },
    price: 35,
    weight: '52g',
    spiceLevel: 2,
    ingredients: [...BASE, 'Tomato powder', 'Paprika', 'Chilli', 'Garlic', 'Sugar'],
    inStock: true,
  },
  {
    id: '5',
    slug: 'chilli-lime',
    name: 'CHILLI LIME',
    shortName: 'Chilli Lime',
    tagline: 'Zesty lime first, fiery chilli right after. Wake-up call in a bag.',
    description:
      'A sharp squeeze of lime followed by green chilli heat. Our hottest bag, built for people who like their snacks to fight back.',
    packetImage: '',
    chipImage: '',
    colors: {
      bgFrom: '#3B7A1E',
      bgTo: '#C8F536',
      ring: '#EEFFA6',
      accent: '#FF3B2F',
      text: '#FFFFFF',
      seasoning: '#D7261E',
    },
    price: 35,
    weight: '52g',
    spiceLevel: 3,
    ingredients: [...BASE, 'Lime powder', 'Green chilli', 'Citric acid', 'Salt'],
    inStock: true,
  },
  {
    id: '6',
    slug: 'smoky-bbq',
    name: 'SMOKY BBQ',
    shortName: 'BBQ',
    tagline: 'Slow-smoked, sticky-sweet and made for sharing.',
    description:
      'Smoked paprika and brown sugar give a sticky, campfire sweetness. A bigger 60g bag, because this one never lasts.',
    packetImage: '',
    chipImage: '',
    colors: {
      bgFrom: '#3D200E',
      bgTo: '#D9842C',
      ring: '#F5BC66',
      accent: '#FF6A1A',
      text: '#FFFFFF',
      seasoning: '#7A2E0E',
    },
    price: 40,
    weight: '60g',
    spiceLevel: 1,
    ingredients: [...BASE, 'Smoked paprika', 'Brown sugar', 'Onion', 'Garlic', 'Smoke flavour'],
    inStock: true,
  },
  {
    id: '7',
    slug: 'sweet-chilli',
    name: 'SWEET CHILLI',
    shortName: 'Sweet Chilli',
    tagline: 'Sweet up front, a cheeky kick at the end.',
    description:
      'Sweet chilli sauce in chip form: sugar and garlic first, then a friendly kick of red chilli at the finish.',
    packetImage: '',
    chipImage: '',
    colors: {
      bgFrom: '#8C0F58',
      bgTo: '#FF5EA4',
      ring: '#FFB6D4',
      accent: '#FFE14D',
      text: '#FFFFFF',
      seasoning: '#C4122F',
    },
    price: 35,
    weight: '52g',
    spiceLevel: 1,
    ingredients: [...BASE, 'Sugar', 'Red chilli', 'Garlic', 'Vinegar powder'],
    inStock: true,
  },
];

export const getFlavour = (slug: string) => flavours.find((f) => f.slug === slug);
