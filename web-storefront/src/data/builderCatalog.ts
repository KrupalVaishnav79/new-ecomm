import type { Product } from '@/types';

export type BuilderCategoryKey =
  | 'cpu'
  | 'motherboard'
  | 'gpu'
  | 'ram'
  | 'psu'
  | 'cooler'
  | 'storage'
  | 'peripherals';

export type BuilderCategoryConfig = {
  key: BuilderCategoryKey;
  title: string;
  hint: string;
  matchCategories: string[];
};

export const BUILDER_CATEGORIES: BuilderCategoryConfig[] = [
  {
    key: 'cpu',
    title: 'Processors (CPU)',
    hint: 'Select a compatible Processors (CPU)',
    matchCategories: ['Processor', 'Processors', 'CPU'],
  },
  {
    key: 'motherboard',
    title: 'Motherboards',
    hint: 'Select a compatible Motherboards',
    matchCategories: ['Motherboard', 'Motherboards'],
  },
  {
    key: 'gpu',
    title: 'Graphics Cards (GPU)',
    hint: 'Select a compatible Graphics Cards (GPU)',
    matchCategories: ['GPU', 'Graphics Card', 'Graphics Cards'],
  },
  {
    key: 'ram',
    title: 'RAM',
    hint: 'Select a compatible RAM',
    matchCategories: ['RAM', 'Memory'],
  },
  {
    key: 'psu',
    title: 'Power Supplies (PSU)',
    hint: 'Select a compatible Power Supplies (PSU)',
    matchCategories: ['PSU', 'Power Supply', 'Power Supplies'],
  },
  {
    key: 'cooler',
    title: 'CPU Coolers',
    hint: 'Select a compatible CPU Coolers',
    matchCategories: ['CPU Cooler', 'CPU Coolers', 'Cooler'],
  },
  {
    key: 'storage',
    title: 'Storage',
    hint: 'Select a compatible Storage',
    matchCategories: ['Storage', 'SSD', 'HDD', 'NVMe'],
  },
  {
    key: 'peripherals',
    title: 'Peripherals',
    hint: 'Select a compatible Peripherals',
    matchCategories: ['Peripherals', 'Monitor', 'Case', 'Accessories'],
  },
];

export function detectSocket(name: string): string | null {
  const n = name.toUpperCase();
  if (/(9950X|9900X|9800X3D|9700X|9600X|7950X|7900X|7800X3D|7700X|7600X|7500F|8500G|8600G|8700G|B650|B850|X670|X870|A620|AM5)/.test(n)) {
    return 'AM5';
  }
  if (/(5950X|5900X|5800X|5700X|5600X|5600|5500|3600|B450|B550|X570|A520|AM4)/.test(n)) {
    return 'AM4';
  }
  if (/(285K|265K|245K|225|250K|270K|Z890|B860|H810|LGA1851)/.test(n)) {
    return 'LGA1851';
  }
  if (/(14900|14700|14600|14400|13900|13700|13600|13400|12900|12700|12400|12100|Z790|B760|H610|Z690|B660|LGA1700)/.test(n)) {
    return 'LGA1700';
  }
  return null;
}

export function detectDdrType(name: string): 'DDR4' | 'DDR5' | null {
  const n = name.toUpperCase();
  if (/DDR5/.test(n)) return 'DDR5';
  if (/DDR4/.test(n)) return 'DDR4';
  const socket = detectSocket(n);
  if (socket === 'AM5' || socket === 'LGA1851') return 'DDR5';
  if (socket === 'AM4') return 'DDR4';
  return null;
}

// Fallback demo catalog used when the MongoDB backend has no products yet
export const FALLBACK_BUILDER_PRODUCTS: Product[] = [
  // CPUs
  {
    _id: 'demo-cpu-1',
    name: 'AMD Ryzen 7 9800X3D Processor',
    description: '8-Core, 16-Thread AM5 Desktop Processor with 3D V-Cache',
    price: 52497,
    stock: 8,
    category: 'Processor',
    condition: 'new',
    images: [],
    averageRating: 4.9,
    totalReviews: 42,
    gstRate: 18,
    specifications: [{ name: 'Socket', value: 'AM5' }, { name: 'Cores', value: '8C / 16T' }],
  },
  {
    _id: 'demo-cpu-2',
    name: 'AMD Ryzen 5 7600X Desktop Processor',
    description: '6-Core, 12-Thread AM5 Zen 4 Processor up to 5.3GHz',
    price: 19931,
    stock: 14,
    category: 'Processor',
    condition: 'new',
    images: [],
    averageRating: 4.8,
    totalReviews: 31,
    gstRate: 18,
    specifications: [{ name: 'Socket', value: 'AM5' }, { name: 'Cores', value: '6C / 12T' }],
  },
  {
    _id: 'demo-cpu-3',
    name: 'AMD Ryzen 5 5600X Desktop Processor',
    description: '6-Core, 12-Thread AM4 Gaming Processor',
    price: 15900,
    stock: 10,
    category: 'Processor',
    condition: 'new',
    images: [],
    averageRating: 4.8,
    totalReviews: 64,
    gstRate: 18,
    specifications: [{ name: 'Socket', value: 'AM4' }],
  },
  {
    _id: 'demo-cpu-4',
    name: 'Intel Core i5-14400F 14th Gen Processor',
    description: '10-Core (6P+4E) LGA1700 Processor',
    price: 18552,
    stock: 12,
    category: 'Processor',
    condition: 'new',
    images: [],
    averageRating: 4.7,
    totalReviews: 25,
    gstRate: 18,
    specifications: [{ name: 'Socket', value: 'LGA1700' }],
  },
  {
    _id: 'demo-cpu-5',
    name: 'Intel Core i7-14700K Desktop Processor',
    description: '20-Core (8P+12E) LGA1700 Unlocked Processor',
    price: 41499,
    stock: 6,
    category: 'Processor',
    condition: 'new',
    images: [],
    averageRating: 4.9,
    totalReviews: 19,
    gstRate: 18,
    specifications: [{ name: 'Socket', value: 'LGA1700' }],
  },
  {
    _id: 'demo-cpu-6',
    name: 'AMD Ryzen 7 5800X (Pre-Owned) 6 Months Warranty',
    description: 'Certified pre-owned AM4 8-Core processor stress-tested',
    price: 13499,
    stock: 4,
    category: 'Processor',
    condition: 'refurbished',
    images: [],
    averageRating: 4.6,
    totalReviews: 11,
    gstRate: 18,
    specifications: [{ name: 'Socket', value: 'AM4' }],
  },

  // Motherboards
  {
    _id: 'demo-mobo-1',
    name: 'MSI B850 Gaming Plus WIFI Motherboard (AM5 / DDR5)',
    description: 'AM5 ATX Motherboard with PCIe 5.0 & Wi-Fi 7',
    price: 21613,
    stock: 7,
    category: 'Motherboard',
    condition: 'new',
    images: [],
    averageRating: 4.8,
    totalReviews: 14,
    gstRate: 18,
  },
  {
    _id: 'demo-mobo-2',
    name: 'Gigabyte B850M FORCE WIFI6E V2 Motherboard (AM5 / DDR5)',
    description: 'Compact AM5 Micro-ATX Motherboard with Wi-Fi 6E',
    price: 12739,
    stock: 11,
    category: 'Motherboard',
    condition: 'new',
    images: [],
    averageRating: 4.7,
    totalReviews: 9,
    gstRate: 18,
  },
  {
    _id: 'demo-mobo-3',
    name: 'MSI B550M PRO-VDH WIFI Motherboard (AM4 / DDR4)',
    description: 'AM4 Micro-ATX Motherboard with Dual M.2 & Wi-Fi',
    price: 10495,
    stock: 15,
    category: 'Motherboard',
    condition: 'new',
    images: [],
    averageRating: 4.8,
    totalReviews: 53,
    gstRate: 18,
  },
  {
    _id: 'demo-mobo-4',
    name: 'MSI PRO B760M-A WIFI DDR5 Motherboard (LGA1700)',
    description: 'LGA1700 Micro-ATX Motherboard supporting 12th/13th/14th Gen Intel',
    price: 15595,
    stock: 9,
    category: 'Motherboard',
    condition: 'new',
    images: [],
    averageRating: 4.7,
    totalReviews: 22,
    gstRate: 18,
  },
  {
    _id: 'demo-mobo-5',
    name: 'MSI PRO B760M-E DDR4 Motherboard (LGA1700)',
    description: 'Budget LGA1700 DDR4 Motherboard',
    price: 8659,
    stock: 16,
    category: 'Motherboard',
    condition: 'new',
    images: [],
    averageRating: 4.6,
    totalReviews: 18,
    gstRate: 18,
  },

  // GPUs
  {
    _id: 'demo-gpu-1',
    name: 'Gigabyte RTX 5070 Eagle OC SFF 12GB GDDR7 Graphics Card',
    description: 'Next-gen 1440p & 4K Ray Tracing GPU',
    price: 68990,
    stock: 5,
    category: 'GPU',
    condition: 'new',
    images: [],
    averageRating: 4.9,
    totalReviews: 16,
    gstRate: 18,
  },
  {
    _id: 'demo-gpu-2',
    name: 'MSI GeForce RTX 4060 Ventus 2X Black 8GB OC',
    description: 'DLSS 3 Frame Generation 1080p/1440p Gaming GPU',
    price: 29499,
    stock: 10,
    category: 'GPU',
    condition: 'new',
    images: [],
    averageRating: 4.8,
    totalReviews: 45,
    gstRate: 18,
  },
  {
    _id: 'demo-gpu-3',
    name: 'ASUS Dual RX 7600 OC Edition 8GB GDDR6',
    description: 'High FPS 1080p Radeon Gaming Graphics Card',
    price: 25990,
    stock: 8,
    category: 'GPU',
    condition: 'new',
    images: [],
    averageRating: 4.7,
    totalReviews: 19,
    gstRate: 18,
  },
  {
    _id: 'demo-gpu-4',
    name: 'ZOTAC Gaming GeForce RTX 3060 Ti 8GB (Pre-Owned) 6 Months Warranty',
    description: 'FurMark & 3DMark verified pre-owned GPU with fresh thermal paste',
    price: 21999,
    stock: 6,
    category: 'GPU',
    condition: 'refurbished',
    images: [],
    averageRating: 4.8,
    totalReviews: 38,
    gstRate: 18,
  },
  {
    _id: 'demo-gpu-5',
    name: 'GALAX GeForce GTX 1660 Super 6GB (Pre-Owned) 6 Months Warranty',
    description: 'Best value 1080p esports graphics card, 100% tested',
    price: 11999,
    stock: 9,
    category: 'GPU',
    condition: 'refurbished',
    images: [],
    averageRating: 4.7,
    totalReviews: 52,
    gstRate: 18,
  },

  // RAM
  {
    _id: 'demo-ram-1',
    name: 'TeamGroup T-Force Delta RGB 32GB (16GBx2) DDR5 6000MHz CL30',
    description: 'Dual-channel high-speed DDR5 EXPO/XMP memory kit',
    price: 11499,
    stock: 15,
    category: 'RAM',
    condition: 'new',
    images: [],
    averageRating: 4.9,
    totalReviews: 29,
    gstRate: 18,
  },
  {
    _id: 'demo-ram-2',
    name: 'Kingston Fury Beast 16GB (16GBx1) DDR5 5200MHz CL40',
    description: 'Single-stick DDR5 upgrade-ready memory module',
    price: 5299,
    stock: 20,
    category: 'RAM',
    condition: 'new',
    images: [],
    averageRating: 4.7,
    totalReviews: 17,
    gstRate: 18,
  },
  {
    _id: 'demo-ram-3',
    name: 'Corsair Vengeance LPX 16GB (16GBx1) DDR4 3200MHz CL16',
    description: 'Low-profile DDR4 high-compatibility gaming RAM',
    price: 3699,
    stock: 25,
    category: 'RAM',
    condition: 'new',
    images: [],
    averageRating: 4.8,
    totalReviews: 88,
    gstRate: 18,
  },

  // PSU
  {
    _id: 'demo-psu-1',
    name: 'MSI MAG A750GL PCIE 5.1 ATX 3.1 750W 80+ Gold Fully Modular',
    description: '750W 80 Plus Gold ATX 3.1 power supply with native 12V-2x6 cable',
    price: 8190,
    stock: 12,
    category: 'PSU',
    condition: 'new',
    images: [],
    averageRating: 4.9,
    totalReviews: 33,
    gstRate: 18,
  },
  {
    _id: 'demo-psu-2',
    name: 'Cooler Master MWE 550 V3 ATX 3.1 80 Plus Bronze',
    description: 'Reliable 550W 80+ Bronze PSU for mid-range builds',
    price: 4069,
    stock: 18,
    category: 'PSU',
    condition: 'new',
    images: [],
    averageRating: 4.7,
    totalReviews: 41,
    gstRate: 18,
  },
  {
    _id: 'demo-psu-3',
    name: 'Antec CSK 650 650W 80 Plus Bronze SMPS (Pre-Owned)',
    description: 'Load-tested 650W power supply with 6 months seller warranty',
    price: 2999,
    stock: 7,
    category: 'PSU',
    condition: 'refurbished',
    images: [],
    averageRating: 4.6,
    totalReviews: 12,
    gstRate: 18,
  },

  // CPU Coolers
  {
    _id: 'demo-cooler-1',
    name: 'DeepCool LE360 V2 360mm ARGB Liquid CPU Cooler',
    description: '360mm AIO liquid cooler for high-TDP Ryzen & Intel CPUs',
    price: 6890,
    stock: 9,
    category: 'CPU Cooler',
    condition: 'new',
    images: [],
    averageRating: 4.8,
    totalReviews: 21,
    gstRate: 18,
  },
  {
    _id: 'demo-cooler-2',
    name: 'Cooler Master Hyper 212 Spectrum V3 ARGB Air Cooler',
    description: 'Classic 4-heatpipe 120mm ARGB tower air cooler',
    price: 2029,
    stock: 22,
    category: 'CPU Cooler',
    condition: 'new',
    images: [],
    averageRating: 4.8,
    totalReviews: 67,
    gstRate: 18,
  },

  // Storage
  {
    _id: 'demo-storage-1',
    name: 'Western Digital Black SN7100 1TB M.2 NVMe Gen4 SSD',
    description: 'Ultra-fast Gen4 NVMe SSD up to 7,250 MB/s read',
    price: 7899,
    stock: 19,
    category: 'Storage',
    condition: 'new',
    images: [],
    averageRating: 4.9,
    totalReviews: 44,
    gstRate: 18,
  },
  {
    _id: 'demo-storage-2',
    name: 'Crucial P310 1TB M.2 NVMe Gen4 7100MB/s Internal SSD',
    description: 'High-speed Gen4 M.2 2280 NVMe SSD',
    price: 6990,
    stock: 14,
    category: 'Storage',
    condition: 'new',
    images: [],
    averageRating: 4.8,
    totalReviews: 27,
    gstRate: 18,
  },
  {
    _id: 'demo-storage-3',
    name: 'Crucial E100 480GB M.2 NVMe Gen4 Internal SSD',
    description: 'Fast NVMe boot drive for budget gaming & office PCs',
    price: 3499,
    stock: 24,
    category: 'Storage',
    condition: 'new',
    images: [],
    averageRating: 4.7,
    totalReviews: 30,
    gstRate: 18,
  },

  // Peripherals
  {
    _id: 'demo-peri-1',
    name: 'Ant Esports MK1400 Gaming Keyboard & Mouse Combo',
    description: 'RGB Backlit Mechanical-feel Keyboard + High-DPI Gaming Mouse',
    price: 1299,
    stock: 30,
    category: 'Peripherals',
    condition: 'new',
    images: [],
    averageRating: 4.6,
    totalReviews: 72,
    gstRate: 18,
  },
  {
    _id: 'demo-peri-2',
    name: 'Logitech G304 Lightspeed Wireless Gaming Mouse (Black)',
    description: 'HERO 12K sensor ultra-lightweight wireless gaming mouse',
    price: 2795,
    stock: 15,
    category: 'Peripherals',
    condition: 'new',
    images: [],
    averageRating: 4.9,
    totalReviews: 110,
    gstRate: 18,
  },
];
