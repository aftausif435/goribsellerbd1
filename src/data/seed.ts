import { Order, Product, StoreSettings } from '../types/store';
import kitsuneImg from '../assets/images/fruit_kitsune_mythical_1798287334609.jpg';
import dragonImg from '../assets/images/fruit_dragon_mythical_1798287334212.jpg';
import leopardImg from '../assets/images/fruit_leopard_mythical_1798287335999.jpg';
import doughImg from '../assets/images/fruit_dough_awakened_1798287336351.jpg';
import buddhaImg from '../assets/images/fruit_buddha_raid_1798287336548.jpg';
import darkbladeImg from '../assets/images/pass_darkblade_gamepass_1798287336459.jpg';

// Legacy imports retained so any existing Firestore records keep rendering cleanly
import deskLampImg from '../assets/images/product_desk_lamp_1798273906740.jpg';
import mugSetImg from '../assets/images/product_stoneware_mug_set_1798273906442.jpg';
import canvasToteImg from '../assets/images/product_canvas_tote_1798273908217.jpg';
import pouroverImg from '../assets/images/product_pourover_carafe_1798273908168.jpg';
import merinoThrowImg from '../assets/images/product_merino_throw_1798273908807.jpg';
import deskClockImg from '../assets/images/product_steel_desk_clock_1798273903843.jpg';

export const BUNDLED_IMAGE_MAP: Record<string, string> = {
  'preset:kitsune': kitsuneImg,
  'preset:dragon': dragonImg,
  'preset:leopard': leopardImg,
  'preset:dough': doughImg,
  'preset:buddha': buddhaImg,
  'preset:darkblade': darkbladeImg,
  '/src/assets/images/fruit_kitsune_mythical_1798287334609.jpg': kitsuneImg,
  '/src/assets/images/fruit_dragon_mythical_1798287334212.jpg': dragonImg,
  '/src/assets/images/fruit_leopard_mythical_1798287335999.jpg': leopardImg,
  '/src/assets/images/fruit_dough_awakened_1798287336351.jpg': doughImg,
  '/src/assets/images/fruit_buddha_raid_1798287336548.jpg': buddhaImg,
  '/src/assets/images/pass_darkblade_gamepass_1798287336459.jpg': darkbladeImg,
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
  'Permanent Fruits',
  'Physical Fruits',
  'Gamepasses',
  'Accounts',
  'Raids & Carry',
] as const;

export const STUDIO_IMAGE_PRESETS = [
  {
    label: 'Kitsune Fruit',
    url: kitsuneImg,
  },
  {
    label: 'Dragon Fruit',
    url: dragonImg,
  },
  {
    label: 'Leopard Fruit',
    url: leopardImg,
  },
  {
    label: 'Dough Fruit',
    url: doughImg,
  },
  {
    label: 'Buddha Fruit',
    url: buddhaImg,
  },
  {
    label: 'Dark Blade Pass',
    url: darkbladeImg,
  },
] as const;

export const DEFAULT_SETTINGS: StoreSettings = {
  storeName: 'BloxVault BD',
  currencySymbol: '৳',
  freeShippingThreshold: 1500,
  flatShippingFee: 0,
  contactEmail: 'support@bloxvaultbd.example',
  bannerText:
    'In-game trading open now · Fast delivery across Second Sea & Third Sea private servers.',
  showBanner: true,
  categories: [...PRODUCT_CATEGORIES],
  heroEyebrow: 'Roblox Blox Fruits · Verified Stock & Fast Trades',
  heroTitle: 'Mythical fruits, gamepasses, and raid gear.',
  heroSubtitle:
    'Stock up on permanent Kitsune, Dragon, Dough, Leopard, and Dark Blade gamepasses. Place your order in seconds and receive your item directly through safe in-game trading.',
  heroButtonText: 'Browse Fruits',
  collectionTitle: 'Featured Stock',
  storyTitle: 'Safe in-game trades built for Blox Fruits players.',
  storyBody:
    'Every order is tracked from checkout to handoff in Second Sea or Third Sea. Drop your contact info during checkout, receive your instant order receipt, and join our private server to claim your permanent gift, physical fruit trade, or raid carry with zero guesswork.',
};

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'kitsune-mythical-fruit',
    sku: 'BV-FRT-01',
    name: 'Kitsune Fruit',
    category: 'Permanent Fruits',
    price: 2950,
    compareAtPrice: 3400,
    stock: 6,
    badge: 'Best Seller',
    shortDescription: 'Top-tier beast fruit with rapid mobility and blue fox-fire combos.',
    description:
      'Unlock full Kitsune speed, transformation, and high-damage PvP combos. Delivered either as a permanent gift straight to your Roblox account or via direct Second Sea / Third Sea trade.',
    image: kitsuneImg,
    variants: ['Permanent Gift', 'Physical Trade (Sea 2)', 'Physical Trade (Sea 3)'],
    specs: [
      { label: 'Rarity', value: 'Mythical' },
      { label: 'Fruit Type', value: 'Beast' },
      { label: 'Trade Window', value: '10 – 20 mins' },
      { label: 'Delivery', value: 'Private server handoff' },
    ],
    featured: true,
  },
  {
    id: 'dragon-mythical-fruit',
    sku: 'BV-FRT-02',
    name: 'Dragon Fruit',
    category: 'Permanent Fruits',
    price: 3600,
    compareAtPrice: 4100,
    stock: 4,
    badge: 'High Demand',
    shortDescription: 'Heavy AoE mythical beast power built for raids and sea events.',
    description:
      'Dominate Third Sea bosses, Leviathan hunts, and bounty lobbies with Dragon transformation and wide-area flames. Verified stock ready for direct gifting or safe value-matched trading.',
    image: dragonImg,
    variants: ['Permanent Gift', 'Physical Trade (Sea 2)', 'Physical Trade (Sea 3)'],
    specs: [
      { label: 'Rarity', value: 'Mythical' },
      { label: 'Fruit Type', value: 'Beast' },
      { label: 'Trade Window', value: '10 – 25 mins' },
      { label: 'Best For', value: 'PvP & Sea Events' },
    ],
    featured: true,
  },
  {
    id: 'leopard-mythical-fruit',
    sku: 'BV-FRT-03',
    name: 'Leopard Fruit',
    category: 'Physical Fruits',
    price: 890,
    stock: 9,
    shortDescription: 'Fast melee-burst beast fruit prized for bounty hunting and trades.',
    description:
      'One of the highest-velocity transformation fruits in Blox Fruits and a staple currency piece for trading up to perms. Keep trash fruits ready to meet the 40% trade value gap.',
    image: leopardImg,
    variants: ['Physical Trade (Sea 2)', 'Physical Trade (Sea 3)'],
    specs: [
      { label: 'Rarity', value: 'Mythical' },
      { label: 'Fruit Type', value: 'Beast' },
      { label: 'Trade Requirement', value: '40% value filler fruits' },
      { label: 'Delivery', value: 'Direct in-game trade' },
    ],
    featured: true,
  },
  {
    id: 'dough-awakened-fruit',
    sku: 'BV-FRT-04',
    name: 'Dough Fruit + Full Raid',
    category: 'Physical Fruits',
    price: 650,
    compareAtPrice: 780,
    stock: 11,
    badge: 'Combo Pack',
    shortDescription: 'Physical Dough fruit with optional Dough King raid awakening carry.',
    description:
      'Iconic Elemental combo starter famous for stun-lock PvP chains. Choose physical fruit trade alone or bundle with full Dough Raid carry runs to awaken every move.',
    image: doughImg,
    variants: ['Physical Fruit Only', 'Fruit + 1 Raid Carry', 'Fruit + Full V2 Carry'],
    specs: [
      { label: 'Rarity', value: 'Mythical' },
      { label: 'Fruit Type', value: 'Elemental' },
      { label: 'Awakening', value: 'Optional V2 carry' },
      { label: 'Delivery', value: 'Sea 2 / Sea 3 server' },
    ],
    featured: true,
  },
  {
    id: 'buddha-raid-fruit',
    sku: 'BV-RAD-05',
    name: 'Buddha Fruit',
    category: 'Raids & Carry',
    price: 260,
    stock: 18,
    badge: 'Grind King',
    shortDescription: 'Essential farming & raid carry fruit with huge melee hit range.',
    description:
      'The fastest path from level 700 to max level. Huge transformation range makes soloing raids, factory events, and boss grinds effortless for new and returning players.',
    image: buddhaImg,
    variants: ['Physical Trade', 'Fruit + 5 Flame Raids', 'Permanent Gift'],
    specs: [
      { label: 'Rarity', value: 'Legendary' },
      { label: 'Fruit Type', value: 'Beast' },
      { label: 'Best For', value: 'Grinding & Raids' },
      { label: 'Delivery', value: '10 – 15 mins' },
    ],
    featured: true,
  },
  {
    id: 'dark-blade-gamepass',
    sku: 'BV-PAS-06',
    name: 'Dark Blade Gamepass',
    category: 'Gamepasses',
    price: 980,
    compareAtPrice: 1150,
    stock: 8,
    badge: 'Popular',
    shortDescription: 'Permanent mythical sword gamepass delivered directly as a gift.',
    description:
      'Wield the iconic emerald-edged Dark Blade across all three seas with strong sword-main scaling and V2/V3 upgrade paths. Gifted cleanly during a scheduled private server session.',
    image: darkbladeImg,
    variants: ['Direct Gift', 'Trade Offer (Sea 2)', 'Trade Offer (Sea 3)'],
    specs: [
      { label: 'Category', value: 'Permanent Gamepass' },
      { label: 'Robux Value', value: '1,200 Robux' },
      { label: 'Upgradeable', value: 'V2 & Slayer Skin' },
      { label: 'Delivery', value: 'Instant gift queue' },
    ],
    featured: true,
  },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'BV-1041',
    createdAt: '2026-12-22T14:20:00.000Z',
    status: 'Delivered',
    paymentMethod: 'cod',
    subtotal: 1240,
    shipping: 0,
    total: 1240,
    items: [
      {
        productId: 'dark-blade-gamepass',
        name: 'Dark Blade Gamepass',
        variant: 'Direct Gift',
        price: 980,
        quantity: 1,
        image: darkbladeImg,
      },
      {
        productId: 'buddha-raid-fruit',
        name: 'Buddha Fruit',
        variant: 'Physical Trade',
        price: 260,
        quantity: 1,
        image: buddhaImg,
      },
    ],
    customer: {
      fullName: 'Rafiq Hasan',
      email: 'rafiq.blox@example.com',
      phone: '+880 1700 000000',
      address: 'Roblox ID: @RafiqSea3 · Sea 3',
      city: 'Dhaka',
      postalCode: '1205',
    },
  },
];
