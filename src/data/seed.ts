import { Order, Product, StoreSettings } from '../types/store';
import deskLampImg from '../assets/images/product_desk_lamp_1798273906740.jpg';
import mugSetImg from '../assets/images/product_stoneware_mug_set_1798273906442.jpg';
import canvasToteImg from '../assets/images/product_canvas_tote_1798273908217.jpg';
import pouroverImg from '../assets/images/product_pourover_carafe_1798273908168.jpg';
import merinoThrowImg from '../assets/images/product_merino_throw_1798273908807.jpg';
import deskClockImg from '../assets/images/product_steel_desk_clock_1798273903843.jpg';

export const BUNDLED_IMAGE_MAP: Record<string, string> = {
  'preset:desk-lamp': deskLampImg,
  'preset:mug-set': mugSetImg,
  'preset:canvas-tote': canvasToteImg,
  'preset:pourover': pouroverImg,
  'preset:merino-throw': merinoThrowImg,
  'preset:desk-clock': deskClockImg,
  '/src/assets/images/product_desk_lamp_1798273906740.jpg': deskLampImg,
  '/src/assets/images/product_stoneware_mug_set_1798273906442.jpg': mugSetImg,
  '/src/assets/images/product_canvas_tote_1798273908217.jpg': canvasToteImg,
  '/src/assets/images/product_pourover_carafe_1798273908168.jpg': pouroverImg,
  '/src/assets/images/product_merino_throw_1798273908807.jpg': merinoThrowImg,
  '/src/assets/images/product_steel_desk_clock_1798273903843.jpg': deskClockImg,
};

export function toStoredImageKey(src: string): string {
  const match = Object.entries(BUNDLED_IMAGE_MAP).find(
    ([key, val]) => key.startsWith('preset:') && val === src
  );
  return match ? match[0] : src;
}

export const PRODUCT_CATEGORIES = [
  'Lighting',
  'Tableware',
  'Carry',
  'Living',
  'Desk',
] as const;

export const STUDIO_IMAGE_PRESETS = [
  {
    label: 'Desk Lamp',
    url: deskLampImg,
  },
  {
    label: 'Stoneware Mugs',
    url: mugSetImg,
  },
  {
    label: 'Canvas Tote',
    url: canvasToteImg,
  },
  {
    label: 'Pour-Over Carafe',
    url: pouroverImg,
  },
  {
    label: 'Merino Throw',
    url: merinoThrowImg,
  },
  {
    label: 'Desk Clock',
    url: deskClockImg,
  },
] as const;

export const DEFAULT_SETTINGS: StoreSettings = {
  storeName: 'Kanso Goods',
  currencySymbol: '$',
  freeShippingThreshold: 120,
  flatShippingFee: 10,
  contactEmail: 'hello@kansogoods.example',
  bannerText: 'Free standard shipping on orders over $120. Cash on Delivery available.',
  showBanner: true,
  categories: [...PRODUCT_CATEGORIES],
  heroEyebrow: 'Winter Collection · Everyday Home Goods',
  heroTitle: 'Quiet, durable objects for daily living.',
  heroSubtitle:
    'Thoughtfully made lighting, stoneware, textiles, and carry essentials designed to outlast trends and earn their place on your desk or table.',
  heroButtonText: 'Shop Collection',
  collectionTitle: 'Featured Collection',
  storyTitle: 'Built for fewer, better things in everyday spaces.',
  storyBody:
    'We partner with small workshops to bring honest materials—brushed aluminum, high-fired stoneware, waxed cotton canvas, and extra-fine merino wool—directly to your doorstep without retail markups or seasonal noise. Every piece is made to handle daily use and age quietly over time.',
};

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'cantilever-desk-lamp',
    sku: 'KG-LMP-01',
    name: 'Cantilever Task Lamp',
    category: 'Lighting',
    price: 148,
    compareAtPrice: 175,
    stock: 14,
    badge: 'Best Seller',
    shortDescription: 'Brushed steel column with warm dimmable LED bar.',
    description:
      'Machined from solid anodized aluminum and brushed stainless steel, this task lamp casts a balanced, flicker-free pool of warm light across desks and reading tables. The pivoting head adjusts silently with a single hand.',
    image: deskLampImg,
    variants: ['Matte Black / Steel', 'Brushed Silver', 'Graphite'],
    specs: [
      { label: 'Dimensions', value: '42 cm H × 16 cm base' },
      { label: 'Color Temp', value: '2700K – 4000K dimmable' },
      { label: 'Cord Length', value: '2.0 m braided fabric' },
      { label: 'Warranty', value: '2-year limited warranty' },
    ],
    featured: true,
  },
  {
    id: 'stoneware-mug-pair',
    sku: 'KG-TBL-02',
    name: 'Kiln Stoneware Mug Pair',
    category: 'Tableware',
    price: 44,
    stock: 28,
    shortDescription: 'Stackable set of two wheel-thrown ceramic mugs.',
    description:
      'Fired twice for a speckled matte exterior and smooth satin interior glaze. The wide flat base stacks cleanly in small cupboards, while the unglazed stoneware foot stays cool on wood surfaces.',
    image: mugSetImg,
    variants: ['Slate & Chalk', 'All Chalk', 'All Slate Blue'],
    specs: [
      { label: 'Capacity', value: '320 ml each (set of 2)' },
      { label: 'Material', value: 'High-fired stoneware clay' },
      { label: 'Care', value: 'Dishwasher & microwave safe' },
      { label: 'Weight', value: '295 g per mug' },
    ],
    featured: true,
  },
  {
    id: 'waxed-canvas-tote',
    sku: 'KG-CRY-03',
    name: 'Heavyweight Waxed Tote',
    category: 'Carry',
    price: 86,
    stock: 19,
    badge: 'Limited Run',
    shortDescription: 'Water-resistant 18 oz canvas with bridle leather straps.',
    description:
      'Built for daily commutes and weekend market runs, our upright tote stands open on its own for easy packing. Finished with hand-riveted full-grain leather straps, a reinforced double bottom, and an interior zip sleeve for a 15-inch laptop.',
    image: canvasToteImg,
    variants: ['Charcoal', 'Slate Navy', 'Storm Gray'],
    specs: [
      { label: 'Dimensions', value: '42 W × 35 H × 14 D cm' },
      { label: 'Fabric', value: '18 oz dry-waxed cotton canvas' },
      { label: 'Handle Drop', value: '26 cm shoulder carry' },
      { label: 'Interior', value: 'Padded laptop & key pocket' },
    ],
    featured: true,
  },
  {
    id: 'borosilicate-pourover-set',
    sku: 'KG-TBL-04',
    name: 'Pour-Over Carafe Set',
    category: 'Tableware',
    price: 68,
    stock: 11,
    shortDescription: 'Heat-safe glass server with ribbed ceramic dripper.',
    description:
      'Designed for crisp, clean manual brews every morning. The ribbed matte obsidian cone regulates airflow for even extraction, pairing seamlessly with a marked 600 ml borosilicate glass carafe.',
    image: pouroverImg,
    variants: ['Obsidian / Clear Glass', 'Chalk / Clear Glass'],
    specs: [
      { label: 'Volume', value: '600 ml server (2–4 cups)' },
      { label: 'Filter Fit', value: 'Standard 02 cone papers' },
      { label: 'Materials', value: 'Borosilicate glass & porcelain' },
      { label: 'Care', value: 'Dishwasher safe' },
    ],
    featured: true,
  },
  {
    id: 'merino-weave-throw',
    sku: 'KG-LIV-05',
    name: 'Merino Basketweave Throw',
    category: 'Living',
    price: 118,
    compareAtPrice: 140,
    stock: 9,
    shortDescription: 'Breathable two-tone merino blanket with hand-knotted fringe.',
    description:
      'Loomed from extra-fine mulesing-free merino wool in an airy basketweave that keeps warmth without bulk. Equally suited draped across a sofa arm or layered at the foot of the bed.',
    image: merinoThrowImg,
    variants: ['Charcoal / Mist', 'Oat / Fog', 'Deep Navy / Ash'],
    specs: [
      { label: 'Dimensions', value: '140 × 200 cm incl. fringe' },
      { label: 'Composition', value: '100% extra-fine merino wool' },
      { label: 'Weight', value: '640 g' },
      { label: 'Care', value: 'Cold gentle wash or dry clean' },
    ],
    featured: true,
  },
  {
    id: 'silent-desk-clock',
    sku: 'KG-DSK-06',
    name: 'Silent Aluminum Desk Clock',
    category: 'Desk',
    price: 62,
    stock: 22,
    badge: 'New Arrival',
    shortDescription: 'Sweep-quartz tabletop clock in brushed aluminum.',
    description:
      'A quiet counterweight to glowing screens. CNC-turned from solid aluminum with a deep matte dial, applied baton indices, and a completely silent continuous sweep movement powered by one AA battery.',
    image: deskClockImg,
    variants: ['Silver / Obsidian Dial', 'Matte Black / Slate Dial'],
    specs: [
      { label: 'Diameter', value: '11.5 cm × 4.8 cm depth' },
      { label: 'Movement', value: 'Silent continuous quartz sweep' },
      { label: 'Case', value: 'CNC brushed aluminum' },
      { label: 'Power', value: '1 × AA battery (included)' },
    ],
    featured: true,
  },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'KG-1041',
    createdAt: '2026-12-22T14:20:00.000Z',
    status: 'Delivered',
    paymentMethod: 'cod',
    subtotal: 192,
    shipping: 0,
    total: 192,
    items: [
      {
        productId: 'cantilever-desk-lamp',
        name: 'Cantilever Task Lamp',
        variant: 'Matte Black / Steel',
        price: 148,
        quantity: 1,
        image: deskLampImg,
      },
      {
        productId: 'stoneware-mug-pair',
        name: 'Kiln Stoneware Mug Pair',
        variant: 'Slate & Chalk',
        price: 44,
        quantity: 1,
        image: mugSetImg,
      },
    ],
    customer: {
      fullName: 'Nadia Rahman',
      email: 'nadia.r@example.com',
      phone: '+1 555 210 4890',
      address: '412 Mercer Avenue, Apt 3B',
      city: 'Portland',
      postalCode: '97205',
    },
  },
];
