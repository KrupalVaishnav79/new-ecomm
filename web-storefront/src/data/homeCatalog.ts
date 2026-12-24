import type { Product } from '@/types';

export type HomeSubcategoryConfig = {
  id: string;
  title: string;
  categorySlug: string;
  chips: { label: string; count?: number }[];
  matchFn: (p: Product) => boolean;
};

export type HomePanelConfig = {
  id: 'laptops' | 'components' | 'consoles' | 'desktops' | 'software';
  l1Title: string;
  l1Gradient: string;
  l1Accent: string;
  bannerKicker: string;
  bannerTitleWhite: string;
  bannerTitleAccent: string;
  bannerSubtitle: string;
  bannerCta: string;
  bannerCtaLink: string;
  subcategories: HomeSubcategoryConfig[];
};

export const HOME_PANELS: HomePanelConfig[] = [
  {
    id: 'laptops',
    l1Title: 'LAPTOPS',
    l1Gradient: 'linear-gradient(145deg, #062c43 0%, #0a1929 60%, #071e26 100%)',
    l1Accent: '#00d8ff',
    bannerKicker: 'LAPTOPS',
    bannerTitleWhite: 'POWER ',
    bannerTitleAccent: 'ON THE GO',
    bannerSubtitle: 'Gaming, creator & business laptops — 12-hr tested.',
    bannerCta: 'SHOP LAPTOPS',
    bannerCtaLink: '/category/Laptop',
    subcategories: [
      {
        id: 'macbook',
        title: 'Apple MacBook',
        categorySlug: 'Laptop',
        chips: [{ label: 'Apple MacBook', count: 30 }],
        matchFn: (p) => p.category === 'Laptop' && /macbook|apple/i.test(p.name),
      },
      {
        id: 'gaming-laptops',
        title: 'Gaming, Creator & Editing Laptops',
        categorySlug: 'Laptop',
        chips: [{ label: 'Gaming/Editing Laptops', count: 24 }],
        matchFn: (p) => p.category === 'Laptop' && /tuf|rog|legion|omen|nitro|victus|gaming|rtx/i.test(p.name),
      },
      {
        id: 'office-laptops',
        title: 'Office & Student Laptops',
        categorySlug: 'Laptop',
        chips: [{ label: 'Office / Student Laptops', count: 50 }],
        matchFn: (p) => p.category === 'Laptop' && /thinkpad|latitude|elitebook|probook|ideapad|inspiron|office/i.test(p.name),
      },
    ],
  },
  {
    id: 'components',
    l1Title: 'BUY PC COMPONENTS',
    l1Gradient: 'linear-gradient(145deg, #3b0a2e 0%, #1d0919 55%, #3d0505 100%)',
    l1Accent: '#fe0000',
    bannerKicker: 'PC COMPONENTS',
    bannerTitleWhite: 'BUILD ',
    bannerTitleAccent: 'YOUR BEAST',
    bannerSubtitle: 'Tested pre-owned & new GPUs, CPUs, boards & more — warranty backed.',
    bannerCta: 'SHOP COMPONENTS',
    bannerCtaLink: '/category/all',
    subcategories: [
      {
        id: 'gpu',
        title: 'Graphics Cards (GPU)',
        categorySlug: 'GPU',
        chips: [{ label: 'Nvidia', count: 136 }, { label: 'AMD GPU', count: 44 }],
        matchFn: (p) => p.category === 'GPU',
      },
      {
        id: 'cpu',
        title: 'Processors (CPU)',
        categorySlug: 'Processor',
        chips: [{ label: 'Ryzen', count: 11 }, { label: 'Intel', count: 34 }],
        matchFn: (p) => p.category === 'Processor',
      },
      {
        id: 'motherboard',
        title: 'Motherboards',
        categorySlug: 'Motherboard',
        chips: [{ label: 'Intel Motherboard', count: 6 }, { label: 'AMD Motherboard', count: 7 }],
        matchFn: (p) => p.category === 'Motherboard',
      },
      {
        id: 'ram',
        title: 'RAM',
        categorySlug: 'RAM',
        chips: [{ label: 'PC RAM', count: 16 }],
        matchFn: (p) => p.category === 'RAM',
      },
      {
        id: 'storage',
        title: 'Storage',
        categorySlug: 'Storage',
        chips: [{ label: 'HDD' }, { label: 'SSD', count: 9 }],
        matchFn: (p) => p.category === 'Storage',
      },
      {
        id: 'psu',
        title: 'Power Supplies (PSU)',
        categorySlug: 'PSU',
        chips: [{ label: 'Semi-Modular' }, { label: 'Non-Modular', count: 7 }, { label: 'Fully-Modular', count: 13 }],
        matchFn: (p) => p.category === 'PSU',
      },
    ],
  },
  {
    id: 'consoles',
    l1Title: 'CONSOLE',
    l1Gradient: 'linear-gradient(145deg, #0b1c48 0%, #111328 55%, #42080c 100%)',
    l1Accent: '#fe0000',
    bannerKicker: 'BUY CONSOLES',
    bannerTitleWhite: 'SHOP ',
    bannerTitleAccent: 'BUY CONSOLES',
    bannerSubtitle: 'Browse tested stock with warranty-backed quality.',
    bannerCta: 'SHOP BUY CONSOLES',
    bannerCtaLink: '/category/Peripherals',
    subcategories: [
      {
        id: 'buy-consoles',
        title: 'Buy Consoles',
        categorySlug: 'Peripherals',
        chips: [{ label: 'Buy Consoles', count: 6 }],
        matchFn: (p) => /ps5|ps4|xbox|console|ally|steam deck/i.test(p.name),
      },
    ],
  },
  {
    id: 'desktops',
    l1Title: 'DESKTOP PC',
    l1Gradient: 'linear-gradient(145deg, #270e44 0%, #1a0f29 55%, #452105 100%)',
    l1Accent: '#f97316',
    bannerKicker: 'DESKTOP PCS',
    bannerTitleWhite: 'PRE-BUILT. ',
    bannerTitleAccent: 'PLUG & PLAY.',
    bannerSubtitle: 'Budget esports to 4K extreme rigs — assembled & benched.',
    bannerCta: 'SHOP DESKTOPS',
    bannerCtaLink: '/build-your-pc',
    subcategories: [
      {
        id: 'gaming-pcs',
        title: 'Gaming, Creator & Editing PCs',
        categorySlug: 'Case',
        chips: [{ label: 'Gaming, Creator & Editing PCs', count: 3 }],
        matchFn: (p) => /gaming pc|workstation|desktop pc|rig/i.test(p.name),
      },
      {
        id: 'mini-pcs',
        title: 'Mini PCs',
        categorySlug: 'Case',
        chips: [{ label: 'Other', count: 2 }],
        matchFn: (p) => /mini pc|nuc|ops/i.test(p.name),
      },
    ],
  },
  {
    id: 'software',
    l1Title: 'SOFTWARE',
    l1Gradient: 'linear-gradient(145deg, #06284d 0%, #091b2e 55%, #053838 100%)',
    l1Accent: '#14b8a6',
    bannerKicker: 'SOFTWARE',
    bannerTitleWhite: 'GENUINE ',
    bannerTitleAccent: 'KEYS',
    bannerSubtitle: 'Windows, Office & antivirus — instant delivery.',
    bannerCta: 'SHOP SOFTWARE',
    bannerCtaLink: '/category/Accessories',
    subcategories: [
      {
        id: 'windows',
        title: 'Windows',
        categorySlug: 'Accessories',
        chips: [{ label: 'Other' }],
        matchFn: (p) => /windows 11|windows 10/i.test(p.name),
      },
      {
        id: 'antivirus',
        title: 'Antivirus',
        categorySlug: 'Accessories',
        chips: [{ label: 'Antivirus' }],
        matchFn: (p) => /antivirus|kaspersky|quick heal/i.test(p.name),
      },
    ],
  },
];

export const HOME_FALLBACK_PRODUCTS: Product[] = [
  // Laptops - MacBook
  { _id: 'fb-mac-1', name: 'Apple MacBook Pro M1 16GB / 512GB Space Gray (Pre-Owned)', description: '6M Warranty', price: 89999, salePrice: 54999, stock: 5, category: 'Laptop', condition: 'refurbished', images: [], averageRating: 4.9, totalReviews: 21, specifications: [{ name: 'Warranty', value: '6M WARRANTY' }] },
  { _id: 'fb-mac-2', name: 'Apple MacBook Air M2 8GB / 256GB Midnight (Pre-Owned)', description: '6M Warranty', price: 99900, salePrice: 61999, stock: 4, category: 'Laptop', condition: 'refurbished', images: [], averageRating: 4.8, totalReviews: 14, specifications: [{ name: 'Warranty', value: '6M WARRANTY' }] },
  { _id: 'fb-mac-3', name: 'Apple MacBook Pro 16" M1 Pro 16GB / 1TB (Pre-Owned)', description: '6M Warranty', price: 145000, salePrice: 84999, stock: 3, category: 'Laptop', condition: 'refurbished', images: [], averageRating: 4.9, totalReviews: 19, specifications: [{ name: 'Warranty', value: '6M WARRANTY' }] },
  { _id: 'fb-mac-4', name: 'Apple MacBook Air M1 8GB / 256GB Gold (Pre-Owned)', description: '6M Warranty', price: 79900, salePrice: 43999, stock: 6, category: 'Laptop', condition: 'refurbished', images: [], averageRating: 4.8, totalReviews: 32, specifications: [{ name: 'Warranty', value: '6M WARRANTY' }] },
  { _id: 'fb-mac-5', name: 'Apple MacBook Pro M2 16GB / 512GB Silver (Pre-Owned)', description: '6M Warranty', price: 119000, salePrice: 72999, stock: 2, category: 'Laptop', condition: 'refurbished', images: [], averageRating: 4.9, totalReviews: 10, specifications: [{ name: 'Warranty', value: '6M WARRANTY' }] },

  // Laptops - Gaming
  { _id: 'fb-glap-1', name: 'ASUS TUF Gaming F15 i7-12700H RTX 4060 8GB 16GB/512GB', description: '1Y Warranty', price: 104990, salePrice: 68999, stock: 0, category: 'Laptop', condition: 'refurbished', images: [], averageRating: 4.8, totalReviews: 18, specifications: [{ name: 'Warranty', value: '6M WARRANTY' }] },
  { _id: 'fb-glap-2', name: 'Lenovo Legion 5 Pro Ryzen 7 5800H RTX 3070 8GB', description: '6M Warranty', price: 129990, salePrice: 64999, stock: 0, category: 'Laptop', condition: 'refurbished', images: [], averageRating: 4.9, totalReviews: 24, specifications: [{ name: 'Warranty', value: '6M WARRANTY' }] },
  { _id: 'fb-glap-3', name: 'HP Omen 16 Ryzen 7 6800H RTX 3060 6GB 16GB/1TB', description: '6M Warranty', price: 98990, salePrice: 55999, stock: 3, category: 'Laptop', condition: 'refurbished', images: [], averageRating: 4.7, totalReviews: 15, specifications: [{ name: 'Warranty', value: '6M WARRANTY' }] },
  { _id: 'fb-glap-4', name: 'Acer Nitro V i5-13420H RTX 4050 6GB 16GB/512GB', description: '1Y Warranty', price: 79990, salePrice: 51999, stock: 0, category: 'Laptop', condition: 'refurbished', images: [], averageRating: 4.7, totalReviews: 11, specifications: [{ name: 'Warranty', value: '6M WARRANTY' }] },

  // Laptops - Office
  { _id: 'fb-olap-1', name: 'Lenovo ThinkPad T14 Gen 2 Core i5 11th Gen 16GB / 512GB', description: '1Y Warranty', price: 65000, salePrice: 24999, stock: 12, category: 'Laptop', condition: 'refurbished', images: [], averageRating: 4.8, totalReviews: 41, specifications: [{ name: 'Warranty', value: '1Y WARRANTY' }] },
  { _id: 'fb-olap-2', name: 'Dell Latitude 5420 Core i5 11th Gen 16GB / 256GB SSD', description: '1Y Warranty', price: 62000, salePrice: 22999, stock: 10, category: 'Laptop', condition: 'refurbished', images: [], averageRating: 4.8, totalReviews: 37, specifications: [{ name: 'Warranty', value: '1Y WARRANTY' }] },
  { _id: 'fb-olap-3', name: 'HP EliteBook 840 G8 Core i7 11th Gen 16GB / 512GB', description: '1Y Warranty', price: 78000, salePrice: 29999, stock: 8, category: 'Laptop', condition: 'refurbished', images: [], averageRating: 4.9, totalReviews: 29, specifications: [{ name: 'Warranty', value: '1Y WARRANTY' }] },
  { _id: 'fb-olap-4', name: 'Lenovo ThinkPad X1 Carbon Gen 9 i7 16GB / 512GB', description: '1Y Warranty', price: 95000, salePrice: 36999, stock: 6, category: 'Laptop', condition: 'refurbished', images: [], averageRating: 4.9, totalReviews: 22, specifications: [{ name: 'Warranty', value: '1Y WARRANTY' }] },
  { _id: 'fb-olap-5', name: 'Dell Latitude 7420 Carbon Core i7 11th Gen 16GB/512GB', description: '1Y Warranty', price: 82000, salePrice: 31999, stock: 9, category: 'Laptop', condition: 'refurbished', images: [], averageRating: 4.8, totalReviews: 18, specifications: [{ name: 'Warranty', value: '1Y WARRANTY' }] },

  // Consoles
  { _id: 'fb-con-1', name: 'Sony PlayStation 5 Disc Edition 825GB (Pre-Owned)', description: '6M Warranty', price: 54990, salePrice: 39999, stock: 4, category: 'Peripherals', condition: 'refurbished', images: [], averageRating: 4.9, totalReviews: 28, specifications: [{ name: 'Warranty', value: '6M WARRANTY' }] },
  { _id: 'fb-con-2', name: 'Microsoft Xbox Series X 1TB Console (Pre-Owned)', description: '6M Warranty', price: 52990, salePrice: 36999, stock: 3, category: 'Peripherals', condition: 'refurbished', images: [], averageRating: 4.8, totalReviews: 16, specifications: [{ name: 'Warranty', value: '6M WARRANTY' }] },
  { _id: 'fb-con-3', name: 'Sony PlayStation 4 Slim 1TB + 1 Controller (Pre-Owned)', description: '3M Warranty', price: 29990, salePrice: 18999, stock: 5, category: 'Peripherals', condition: 'refurbished', images: [], averageRating: 4.7, totalReviews: 34, specifications: [{ name: 'Warranty', value: '3M WARRANTY' }] },
  { _id: 'fb-con-4', name: 'ASUS ROG Ally Z1 Extreme Handheld Gaming Console', description: '6M Warranty', price: 69990, salePrice: 41999, stock: 2, category: 'Peripherals', condition: 'refurbished', images: [], averageRating: 4.8, totalReviews: 12, specifications: [{ name: 'Warranty', value: '6M WARRANTY' }] },

  // Desktop PCs
  { _id: 'fb-dpc-1', name: 'PrimeX Storm RTX 4060 Gaming PC (Ryzen 5 5600X / 16GB / 1TB)', description: '1Y Warranty', price: 74999, salePrice: 59999, stock: 4, category: 'Case', condition: 'new', images: [], averageRating: 4.9, totalReviews: 19, specifications: [{ name: 'Warranty', value: '1Y WARRANTY' }] },
  { _id: 'fb-dpc-2', name: 'PrimeX Apex RTX 5070 4K Gaming PC (Ryzen 7 9800X3D / 32GB)', description: '1Y Warranty', price: 175000, salePrice: 149999, stock: 2, category: 'Case', condition: 'new', images: [], averageRating: 5.0, totalReviews: 9, specifications: [{ name: 'Warranty', value: '1Y WARRANTY' }] },
  { _id: 'fb-dpc-3', name: 'PrimeX Creator Workstation PC (i7-14700K / RTX 4070 / 32GB)', description: '1Y Warranty', price: 145000, salePrice: 124999, stock: 3, category: 'Case', condition: 'new', images: [], averageRating: 4.9, totalReviews: 13, specifications: [{ name: 'Warranty', value: '1Y WARRANTY' }] },
  { _id: 'fb-mpc-1', name: 'OPS P5AM Mini PC Ryzen 5 5600H 16GB / 512GB NVMe', description: '6M Warranty', price: 34999, salePrice: 23999, stock: 5, category: 'Case', condition: 'refurbished', images: [], averageRating: 4.7, totalReviews: 8, specifications: [{ name: 'Warranty', value: '6M WARRANTY' }] },
  { _id: 'fb-mpc-2', name: 'SkullSaints Mini PC Core i5 12th Gen 16GB / 512GB', description: '6M Warranty', price: 36999, salePrice: 25999, stock: 0, category: 'Case', condition: 'refurbished', images: [], averageRating: 4.6, totalReviews: 5, specifications: [{ name: 'Warranty', value: '6M WARRANTY' }] },
];
