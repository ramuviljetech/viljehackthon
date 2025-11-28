// Comprehensive seed data for all product types, colors, and brands
// This file contains all product data to be imported into the seed endpoint

const comprehensiveProducts = [
  // ========== H&M KIDS ==========
  {
    brandId: 'hm-kids',
    brandName: 'H&M Kids',
    name: 'Warm Winter Jacket',
    category: 'jacket',
    description: 'Insulated winter jacket with water-resistant finish. Perfect for cold weather adventures.',
    price: 799,
    sizes: ['110', '116', '122', '128', '134', '140'],
    colors: ['red', 'navy', 'black', 'pink', 'blue', 'yellow'],
    images: [
      'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=600&h=600&fit=crop&q=80',
      'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&h=600&fit=crop&q=80'
    ],
    attributes: {
      warmth: 5,
      waterproof: 4,
      sustainability: 'high',
      material: 'Recycled polyester, down insulation'
    },
    loyaltyRewards: {
      points: 80,
      perks: ['Free returns', 'Member discounts']
    }
  },
  {
    brandId: 'hm-kids',
    brandName: 'H&M Kids',
    name: 'Waterproof Winter Pants',
    category: 'pants',
    description: 'Durable waterproof pants with reinforced knees. Built to last through winter play.',
    price: 549,
    sizes: ['110', '116', '122', '128', '134', '140'],
    colors: ['black', 'navy', 'gray', 'blue', 'green'],
    images: [
      'https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=600&h=600&fit=crop&q=80',
      'https://images.unsplash.com/photo-1552902865-b72c031ac5ea?w=600&h=600&fit=crop&q=80'
    ],
    attributes: {
      warmth: 4,
      waterproof: 5,
      sustainability: 'high',
      material: 'Recycled polyester'
    },
    loyaltyRewards: {
      points: 55,
      perks: []
    }
  },
  {
    brandId: 'hm-kids',
    brandName: 'H&M Kids',
    name: 'Winter Boots',
    category: 'boots',
    description: 'Waterproof winter boots with warm lining. Perfect for snow and slush.',
    price: 649,
    sizes: ['28', '30', '32', '34', '36'],
    colors: ['black', 'navy', 'red', 'blue', 'brown'],
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&h=600&fit=crop&q=80',
      'https://images.unsplash.com/photo-1608256246200-53e6092ffdbe?w=600&h=600&fit=crop&q=80'
    ],
    attributes: {
      warmth: 4,
      waterproof: 5,
      sustainability: 'medium',
      material: 'Synthetic leather, rubber sole'
    },
    loyaltyRewards: {
      points: 65,
      perks: []
    }
  },
  {
    brandId: 'hm-kids',
    brandName: 'H&M Kids',
    name: 'Warm Gloves',
    category: 'gloves',
    description: 'Soft and warm gloves with touchscreen fingertips.',
    price: 179,
    sizes: ['S', 'M', 'L'],
    colors: ['black', 'navy', 'red', 'pink', 'blue', 'yellow'],
    images: [
      'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=600&h=600&fit=crop&q=80',
      'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=600&h=600&fit=crop&q=80'
    ],
    attributes: {
      warmth: 4,
      waterproof: 3,
      sustainability: 'medium',
      material: 'Acrylic, polyester'
    },
    loyaltyRewards: {
      points: 18,
      perks: []
    }
  },
  {
    brandId: 'hm-kids',
    brandName: 'H&M Kids',
    name: 'Knit Beanie',
    category: 'hat',
    description: 'Soft and warm beanie in fun colors. Keeps little heads cozy.',
    price: 129,
    sizes: ['S', 'M', 'L'],
    colors: ['black', 'navy', 'red', 'pink', 'yellow', 'blue', 'green', 'purple'],
    images: [
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&h=600&fit=crop&q=80',
      'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600&h=600&fit=crop&q=80'
    ],
    attributes: {
      warmth: 4,
      waterproof: 2,
      sustainability: 'medium',
      material: 'Acrylic'
    },
    loyaltyRewards: {
      points: 13,
      perks: []
    }
  },
  {
    brandId: 'hm-kids',
    brandName: 'H&M Kids',
    name: 'Thermal Base Layer',
    category: 'baseLayer',
    description: 'Moisture-wicking thermal underwear. Keeps kids warm and dry.',
    price: 249,
    sizes: ['110', '116', '122', '128', '134', '140'],
    colors: ['white', 'black', 'navy', 'gray'],
    images: [
      'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&h=600&fit=crop&q=80',
      'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=600&h=600&fit=crop&q=80'
    ],
    attributes: {
      warmth: 4,
      waterproof: 2,
      sustainability: 'high',
      material: 'Merino wool blend'
    },
    loyaltyRewards: {
      points: 25,
      perks: []
    }
  },

  // ========== ZARA KIDS ==========
  {
    brandId: 'zara-kids',
    brandName: 'Zara Kids',
    name: 'Puffer Winter Jacket',
    category: 'jacket',
    description: 'Lightweight puffer jacket with high collar. Stylish and warm.',
    price: 899,
    sizes: ['110', '116', '122', '128', '134', '140'],
    colors: ['pink', 'purple', 'navy', 'black', 'red', 'blue'],
    images: [
      'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=600&h=600&fit=crop&q=80',
      'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=600&h=600&fit=crop&q=80'
    ],
    attributes: {
      warmth: 5,
      waterproof: 4,
      sustainability: 'medium',
      material: 'Polyester, synthetic down'
    },
    loyaltyRewards: {
      points: 90,
      perks: ['Free shipping over 500 SEK', 'Style consultations']
    }
  },
  {
    brandId: 'zara-kids',
    brandName: 'Zara Kids',
    name: 'Ski Pants',
    category: 'pants',
    description: 'Waterproof ski pants with adjustable waist. Perfect for winter sports.',
    price: 699,
    sizes: ['110', '116', '122', '128', '134', '140'],
    colors: ['black', 'navy', 'gray', 'blue'],
    images: [
      'https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=600&h=600&fit=crop&q=80',
      'https://images.unsplash.com/photo-1552902865-b72c031ac5ea?w=600&h=600&fit=crop&q=80'
    ],
    attributes: {
      warmth: 4,
      waterproof: 5,
      sustainability: 'medium',
      material: 'Polyester, waterproof membrane'
    },
    loyaltyRewards: {
      points: 70,
      perks: []
    }
  },
  {
    brandId: 'zara-kids',
    brandName: 'Zara Kids',
    name: 'Fashion Winter Boots',
    category: 'boots',
    description: 'Stylish winter boots with faux fur lining. Warm and trendy.',
    price: 799,
    sizes: ['28', '30', '32', '34', '36'],
    colors: ['black', 'brown', 'pink', 'navy', 'red'],
    images: [
      'https://images.unsplash.com/photo-1608256246200-53e6092ffdbe?w=600&h=600&fit=crop&q=80',
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&h=600&fit=crop&q=80'
    ],
    attributes: {
      warmth: 5,
      waterproof: 4,
      sustainability: 'medium',
      material: 'Synthetic leather, faux fur'
    },
    loyaltyRewards: {
      points: 80,
      perks: ['Free shoe care kit']
    }
  },
  {
    brandId: 'zara-kids',
    brandName: 'Zara Kids',
    name: 'Designer Gloves',
    category: 'gloves',
    description: 'Fashion-forward gloves with touchscreen capability.',
    price: 199,
    sizes: ['S', 'M', 'L'],
    colors: ['black', 'pink', 'purple', 'red', 'navy'],
    images: [
      'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=600&h=600&fit=crop&q=80',
      'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=600&h=600&fit=crop&q=80'
    ],
    attributes: {
      warmth: 4,
      waterproof: 3,
      sustainability: 'medium',
      material: 'Wool blend, leather accents'
    },
    loyaltyRewards: {
      points: 20,
      perks: []
    }
  },
  {
    brandId: 'zara-kids',
    brandName: 'Zara Kids',
    name: 'Trendy Beanie',
    category: 'hat',
    description: 'Modern beanie with pom-pom. Fun and warm.',
    price: 149,
    sizes: ['S', 'M', 'L'],
    colors: ['pink', 'purple', 'navy', 'black', 'red', 'yellow'],
    images: [
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&h=600&fit=crop&q=80',
      'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600&h=600&fit=crop&q=80'
    ],
    attributes: {
      warmth: 4,
      waterproof: 2,
      sustainability: 'medium',
      material: 'Acrylic, wool blend'
    },
    loyaltyRewards: {
      points: 15,
      perks: []
    }
  },
  {
    brandId: 'zara-kids',
    brandName: 'Zara Kids',
    name: 'Thermal Underwear Set',
    category: 'baseLayer',
    description: 'Comfortable thermal set. Perfect base layer for cold days.',
    price: 299,
    sizes: ['110', '116', '122', '128', '134', '140'],
    colors: ['white', 'black', 'navy', 'gray'],
    images: [
      'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&h=600&fit=crop&q=80',
      'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=600&h=600&fit=crop&q=80'
    ],
    attributes: {
      warmth: 4,
      waterproof: 2,
      sustainability: 'medium',
      material: 'Polyester, spandex'
    },
    loyaltyRewards: {
      points: 30,
      perks: []
    }
  },

  // ========== DECATHLON ==========
  {
    brandId: 'decathlon',
    brandName: 'Decathlon',
    name: 'Kids Winter Jacket',
    category: 'jacket',
    description: 'Affordable and functional winter jacket. Great value for money.',
    price: 599,
    sizes: ['110', '116', '122', '128', '134', '140'],
    colors: ['blue', 'red', 'green', 'yellow', 'orange', 'navy'],
    images: [
      'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=600&h=600&fit=crop&q=80',
      'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&h=600&fit=crop&q=80'
    ],
    attributes: {
      warmth: 4,
      waterproof: 4,
      sustainability: 'medium',
      material: 'Polyester'
    },
    loyaltyRewards: {
      points: 60,
      perks: ['Sports equipment discounts']
    }
  },
  {
    brandId: 'decathlon',
    brandName: 'Decathlon',
    name: 'Active Winter Pants',
    category: 'pants',
    description: 'Flexible and durable pants for active kids.',
    price: 449,
    sizes: ['110', '116', '122', '128', '134', '140'],
    colors: ['black', 'blue', 'red', 'green', 'navy'],
    images: [
      'https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=600&h=600&fit=crop&q=80',
      'https://images.unsplash.com/photo-1552902865-b72c031ac5ea?w=600&h=600&fit=crop&q=80'
    ],
    attributes: {
      warmth: 4,
      waterproof: 4,
      sustainability: 'medium',
      material: 'Polyester, stretch fabric'
    },
    loyaltyRewards: {
      points: 45,
      perks: []
    }
  },
  {
    brandId: 'decathlon',
    brandName: 'Decathlon',
    name: 'Waterproof Winter Boots',
    category: 'boots',
    description: 'Durable waterproof boots. Perfect for active kids.',
    price: 499,
    sizes: ['28', '30', '32', '34', '36'],
    colors: ['black', 'blue', 'red', 'green', 'navy'],
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&h=600&fit=crop&q=80',
      'https://images.unsplash.com/photo-1608256246200-53e6092ffdbe?w=600&h=600&fit=crop&q=80'
    ],
    attributes: {
      warmth: 4,
      waterproof: 5,
      sustainability: 'medium',
      material: 'Synthetic, rubber sole'
    },
    loyaltyRewards: {
      points: 50,
      perks: []
    }
  },
  {
    brandId: 'decathlon',
    brandName: 'Decathlon',
    name: 'Winter Gloves',
    category: 'gloves',
    description: 'Warm and flexible gloves. Great for outdoor activities.',
    price: 149,
    sizes: ['S', 'M', 'L'],
    colors: ['black', 'blue', 'red', 'green', 'yellow'],
    images: [
      'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=600&h=600&fit=crop&q=80',
      'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=600&h=600&fit=crop&q=80'
    ],
    attributes: {
      warmth: 4,
      waterproof: 3,
      sustainability: 'medium',
      material: 'Polyester, fleece lining'
    },
    loyaltyRewards: {
      points: 15,
      perks: []
    }
  },
  {
    brandId: 'decathlon',
    brandName: 'Decathlon',
    name: 'Sport Beanie',
    category: 'hat',
    description: 'Comfortable beanie for active winter sports.',
    price: 99,
    sizes: ['S', 'M', 'L'],
    colors: ['black', 'blue', 'red', 'green', 'yellow', 'orange'],
    images: [
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&h=600&fit=crop&q=80',
      'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600&h=600&fit=crop&q=80'
    ],
    attributes: {
      warmth: 4,
      waterproof: 2,
      sustainability: 'medium',
      material: 'Acrylic, polyester'
    },
    loyaltyRewards: {
      points: 10,
      perks: []
    }
  },
  {
    brandId: 'decathlon',
    brandName: 'Decathlon',
    name: 'Thermal Base Layer',
    category: 'baseLayer',
    description: 'Moisture-wicking base layer for active kids.',
    price: 199,
    sizes: ['110', '116', '122', '128', '134', '140'],
    colors: ['white', 'black', 'navy', 'gray'],
    images: [
      'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&h=600&fit=crop&q=80',
      'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=600&h=600&fit=crop&q=80'
    ],
    attributes: {
      warmth: 4,
      waterproof: 2,
      sustainability: 'medium',
      material: 'Polyester, merino blend'
    },
    loyaltyRewards: {
      points: 20,
      perks: []
    }
  },

  // ========== PATAGONIA ==========
  {
    brandId: 'patagonia',
    brandName: 'Patagonia',
    name: 'Sustainable Winter Jacket',
    category: 'jacket',
    description: 'Eco-friendly winter jacket made from recycled materials. Built to last.',
    price: 1299,
    sizes: ['110', '116', '122', '128', '134', '140'],
    colors: ['blue', 'green', 'gray', 'navy', 'black'],
    images: [
      'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=600&h=600&fit=crop&q=80',
      'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&h=600&fit=crop&q=80'
    ],
    attributes: {
      warmth: 5,
      waterproof: 5,
      sustainability: 'high',
      material: '100% recycled polyester, PFC-free'
    },
    loyaltyRewards: {
      points: 130,
      perks: ['Free repairs for life', 'Carbon offset included', 'Worn Wear program']
    }
  },
  {
    brandId: 'patagonia',
    brandName: 'Patagonia',
    name: 'Eco Winter Pants',
    category: 'pants',
    description: 'Sustainable waterproof pants. Durable and environmentally conscious.',
    price: 899,
    sizes: ['110', '116', '122', '128', '134', '140'],
    colors: ['black', 'navy', 'gray', 'blue', 'green'],
    images: [
      'https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=600&h=600&fit=crop&q=80',
      'https://images.unsplash.com/photo-1552902865-b72c031ac5ea?w=600&h=600&fit=crop&q=80'
    ],
    attributes: {
      warmth: 4,
      waterproof: 5,
      sustainability: 'high',
      material: 'Recycled nylon, PFC-free DWR'
    },
    loyaltyRewards: {
      points: 90,
      perks: ['Free repairs', 'Worn Wear program']
    }
  },
  {
    brandId: 'patagonia',
    brandName: 'Patagonia',
    name: 'Eco Winter Boots',
    category: 'boots',
    description: 'Sustainable waterproof boots with recycled materials.',
    price: 999,
    sizes: ['28', '30', '32', '34', '36'],
    colors: ['black', 'brown', 'navy', 'gray'],
    images: [
      'https://images.unsplash.com/photo-1608256246200-53e6092ffdbe?w=600&h=600&fit=crop&q=80',
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&h=600&fit=crop&q=80'
    ],
    attributes: {
      warmth: 5,
      waterproof: 5,
      sustainability: 'high',
      material: 'Recycled materials, PFC-free'
    },
    loyaltyRewards: {
      points: 100,
      perks: ['Free repairs', 'Worn Wear program']
    }
  },
  {
    brandId: 'patagonia',
    brandName: 'Patagonia',
    name: 'Organic Gloves',
    category: 'gloves',
    description: 'Warm gloves made from organic materials.',
    price: 249,
    sizes: ['S', 'M', 'L'],
    colors: ['black', 'navy', 'gray', 'blue', 'green'],
    images: [
      'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=600&h=600&fit=crop&q=80',
      'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=600&h=600&fit=crop&q=80'
    ],
    attributes: {
      warmth: 4,
      waterproof: 3,
      sustainability: 'high',
      material: 'Organic wool, recycled polyester'
    },
    loyaltyRewards: {
      points: 25,
      perks: ['Free repairs']
    }
  },
  {
    brandId: 'patagonia',
    brandName: 'Patagonia',
    name: 'Organic Beanie',
    category: 'hat',
    description: 'Sustainable beanie made from organic materials.',
    price: 179,
    sizes: ['S', 'M', 'L'],
    colors: ['black', 'navy', 'gray', 'blue', 'green'],
    images: [
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&h=600&fit=crop&q=80',
      'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600&h=600&fit=crop&q=80'
    ],
    attributes: {
      warmth: 4,
      waterproof: 2,
      sustainability: 'high',
      material: 'Organic wool, recycled materials'
    },
    loyaltyRewards: {
      points: 18,
      perks: []
    }
  },
  {
    brandId: 'patagonia',
    brandName: 'Patagonia',
    name: 'Merino Base Layer',
    category: 'baseLayer',
    description: 'Sustainable merino wool base layer. Natural and warm.',
    price: 399,
    sizes: ['110', '116', '122', '128', '134', '140'],
    colors: ['white', 'black', 'navy', 'gray'],
    images: [
      'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&h=600&fit=crop&q=80',
      'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=600&h=600&fit=crop&q=80'
    ],
    attributes: {
      warmth: 5,
      waterproof: 2,
      sustainability: 'high',
      material: '100% merino wool'
    },
    loyaltyRewards: {
      points: 40,
      perks: ['Free repairs']
    }
  },

  // ========== KAPPAHL ==========
  {
    brandId: 'kappahl',
    brandName: 'KappAhl',
    name: 'Kids Winter Jacket',
    category: 'jacket',
    description: 'Warm and cozy winter jacket. Swedish quality and design.',
    price: 699,
    sizes: ['110', '116', '122', '128', '134', '140'],
    colors: ['red', 'blue', 'pink', 'navy', 'black', 'yellow'],
    images: [
      'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=600&h=600&fit=crop&q=80',
      'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=600&h=600&fit=crop&q=80'
    ],
    attributes: {
      warmth: 4,
      waterproof: 4,
      sustainability: 'high',
      material: 'Recycled polyester'
    },
    loyaltyRewards: {
      points: 70,
      perks: ['Member discounts', 'Free returns']
    }
  },
  {
    brandId: 'kappahl',
    brandName: 'KappAhl',
    name: 'Winter Pants',
    category: 'pants',
    description: 'Comfortable winter pants. Perfect for Swedish winters.',
    price: 549,
    sizes: ['110', '116', '122', '128', '134', '140'],
    colors: ['black', 'navy', 'gray', 'blue'],
    images: [
      'https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=600&h=600&fit=crop&q=80',
      'https://images.unsplash.com/photo-1552902865-b72c031ac5ea?w=600&h=600&fit=crop&q=80'
    ],
    attributes: {
      warmth: 4,
      waterproof: 4,
      sustainability: 'high',
      material: 'Recycled polyester'
    },
    loyaltyRewards: {
      points: 55,
      perks: []
    }
  },
  {
    brandId: 'kappahl',
    brandName: 'KappAhl',
    name: 'Winter Boots',
    category: 'boots',
    description: 'Comfortable winter boots with good grip. Perfect for Swedish winters.',
    price: 599,
    sizes: ['28', '30', '32', '34', '36'],
    colors: ['black', 'brown', 'navy', 'gray'],
    images: [
      'https://images.unsplash.com/photo-1608256246200-53e6092ffdbe?w=600&h=600&fit=crop&q=80',
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&h=600&fit=crop&q=80'
    ],
    attributes: {
      warmth: 4,
      waterproof: 4,
      sustainability: 'medium',
      material: 'Synthetic leather'
    },
    loyaltyRewards: {
      points: 60,
      perks: []
    }
  },
  {
    brandId: 'kappahl',
    brandName: 'KappAhl',
    name: 'Warm Gloves',
    category: 'gloves',
    description: 'Cozy gloves for cold Swedish winters.',
    price: 159,
    sizes: ['S', 'M', 'L'],
    colors: ['black', 'navy', 'red', 'pink', 'blue'],
    images: [
      'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=600&h=600&fit=crop&q=80',
      'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=600&h=600&fit=crop&q=80'
    ],
    attributes: {
      warmth: 4,
      waterproof: 3,
      sustainability: 'high',
      material: 'Wool blend, recycled materials'
    },
    loyaltyRewards: {
      points: 16,
      perks: []
    }
  },
  {
    brandId: 'kappahl',
    brandName: 'KappAhl',
    name: 'Warm Beanie',
    category: 'hat',
    description: 'Soft and warm beanie. Scandinavian style.',
    price: 119,
    sizes: ['S', 'M', 'L'],
    colors: ['gray', 'navy', 'red', 'pink', 'blue', 'yellow', 'green'],
    images: [
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&h=600&fit=crop&q=80',
      'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600&h=600&fit=crop&q=80'
    ],
    attributes: {
      warmth: 4,
      waterproof: 2,
      sustainability: 'high',
      material: 'Organic cotton'
    },
    loyaltyRewards: {
      points: 12,
      perks: []
    }
  },
  {
    brandId: 'kappahl',
    brandName: 'KappAhl',
    name: 'Thermal Base Layer',
    category: 'baseLayer',
    description: 'Warm base layer for cold weather.',
    price: 229,
    sizes: ['110', '116', '122', '128', '134', '140'],
    colors: ['white', 'black', 'navy', 'gray'],
    images: [
      'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&h=600&fit=crop&q=80',
      'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=600&h=600&fit=crop&q=80'
    ],
    attributes: {
      warmth: 4,
      waterproof: 2,
      sustainability: 'high',
      material: 'Organic cotton, merino blend'
    },
    loyaltyRewards: {
      points: 23,
      perks: []
    }
  }
];

module.exports = comprehensiveProducts;

