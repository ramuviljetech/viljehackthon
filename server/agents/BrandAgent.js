const Product = require('../models/Product');
const { createOpenAIClient, getModelName } = require('../utils/openaiClient');

class BrandAgent {
  constructor(brandId, brandName) {
    this.brandId = brandId;
    this.brandName = brandName;
    this.openai = createOpenAIClient();
    this.modelName = getModelName();
  }

  async generateProposals(requirements) {
    const {
      child,
      familyPreferences,
      neededItems,
      predictedSizes,
      budget
    } = requirements;

    // Search for products matching requirements
    const proposals = [];
    
    for (const item of neededItems) {
      const products = await Product.find({
        brandId: this.brandId,
        category: item.category,
        inStock: { $ne: false },
        'attributes.warmth': { $gte: item.minWarmth || 1 },
        'attributes.waterproof': { $gte: item.minWaterproof || 1 }
      })
      .select('name brandId brandName category price sizes colors images attributes')
      .limit(10); // Increased limit to get more options

      // Ensure prices are numbers and filter by budget and preferences
      const productsWithPrices = products.map(p => {
        const productObj = p.toObject ? p.toObject() : p;
        return {
          ...productObj,
          price: Number(productObj.price) || 0
        };
      });

      // First, filter by price (more lenient)
      let filteredProducts = productsWithPrices.filter(p => {
        const maxPricePerItem = (budget / neededItems.length) * 1.5; // More lenient: 50% over per item
        return p.price > 0 && p.price <= maxPricePerItem;
      });
      
      // If no products after price filter, be even more lenient
      if (filteredProducts.length === 0 && productsWithPrices.length > 0) {
        filteredProducts = productsWithPrices.filter(p => p.price > 0);
      }
      
      // Then filter by color and sustainability (optional)
      if (familyPreferences.colorPreferences?.length || familyPreferences.materialPreferences?.includes('sustainable')) {
        filteredProducts = filteredProducts.filter(p => {
          const colorOk = !familyPreferences.colorPreferences?.length || 
            p.colors?.some(c => familyPreferences.colorPreferences.includes(c));
          const sustainabilityOk = !familyPreferences.materialPreferences?.includes('sustainable') ||
            p.attributes?.sustainability === 'high';
          return colorOk && sustainabilityOk;
        });
      }
      
      // If still no products, remove color/sustainability filters
      if (filteredProducts.length === 0 && productsWithPrices.length > 0) {
        filteredProducts = productsWithPrices.filter(p => p.price > 0);
      }
      
      // Last resort: get any products with prices for this category
      if (filteredProducts.length === 0) {
        const fallbackProducts = await Product.find({
          brandId: this.brandId,
          category: item.category,
          inStock: { $ne: false },
          price: { $gt: 0 } // Only products with prices
        })
        .select('name brandId brandName category price sizes colors images attributes')
        .limit(5);
        
        if (fallbackProducts.length > 0) {
          filteredProducts = fallbackProducts.map(p => {
            const productObj = p.toObject ? p.toObject() : p;
            return {
              ...productObj,
              price: Number(productObj.price) || 0
            };
          }).filter(p => p.price > 0);
        }
      }

      if (filteredProducts.length > 0) {
        proposals.push({
          category: item.category,
          products: filteredProducts,
          recommendedSize: predictedSizes[item.category]
        });
      } else {
        console.error(`No products found for category ${item.category} in brand ${this.brandName} even with fallback query`);
      }
    }

    // Check if we have proposals for all needed items
    if (proposals.length === 0) {
      console.warn(`No products found for brand ${this.brandName} (${this.brandId})`);
      return [];
    }
    
    if (proposals.length < neededItems.length) {
      console.warn(`Only found products for ${proposals.length} out of ${neededItems.length} categories for ${this.brandName}`);
    }

    // Generate outfit bundles
    return this.createOutfitBundles(proposals, budget, child, familyPreferences);
  }

  async createOutfitBundles(proposals, budget, child, familyPreferences) {
    const bundles = [];
    
    if (proposals.length === 0) {
      console.warn(`No proposals available for ${this.brandName} to create bundles`);
      return [];
    }
    
    // Create 3-5 different outfit combinations
    const numBundles = Math.min(5, proposals.length); // Don't create more bundles than we have categories
    for (let i = 0; i < numBundles; i++) {
      const bundle = {
        bundleId: `${this.brandId}-bundle-${Date.now()}-${i}`,
        brandId: this.brandId,
        brandName: this.brandName,
        items: [],
        totalPrice: 0,
        colors: [],
        attributes: {
          totalWarmth: 0,
          totalWaterproof: 0,
          sustainability: 'medium'
        },
        loyaltyRewards: {
          points: 0,
          perks: []
        }
      };

      // Select one product from each category
      for (const proposal of proposals) {
        if (proposal.products && proposal.products.length > 0) {
          const productIndex = i % proposal.products.length;
          const product = proposal.products[productIndex];
          
          if (!product || !product._id) {
            console.warn(`Invalid product in proposal for category ${proposal.category}`);
            continue;
          }
          
          const productPrice = Number(product.price) || 0;
          
          if (productPrice === 0) {
            console.warn(`Product ${product.name} (${product._id}) has no price! Skipping.`);
            continue; // Skip products without prices
          }
          
          const size = proposal.recommendedSize || (product.sizes && product.sizes[0]) || 'N/A';
          
          bundle.items.push({
            productId: product._id,
            category: proposal.category,
            name: product.name,
            brandName: product.brandName || this.brandName,
            size: size,
            price: productPrice,
            image: product.images?.[0] || '',
            images: product.images || [],
            colors: product.colors || []
          });
          
          bundle.totalPrice += productPrice;
          if (product.colors) {
            bundle.colors.push(...product.colors);
          }
          if (product.attributes) {
            bundle.attributes.totalWarmth += product.attributes.warmth || 0;
            bundle.attributes.totalWaterproof += product.attributes.waterproof || 0;
            
            if (product.attributes.sustainability === 'high') {
              bundle.attributes.sustainability = 'high';
            }
          }
          
          if (product.loyaltyRewards) {
            bundle.loyaltyRewards.points += product.loyaltyRewards.points || 0;
            if (product.loyaltyRewards.perks) {
              bundle.loyaltyRewards.perks.push(...product.loyaltyRewards.perks);
            }
          }
        } else {
          console.warn(`No products found for category ${proposal.category} in ${this.brandName}`);
        }
      }

      // Calculate loyalty rewards based on bundle value
      const rewardPoints = Math.floor(bundle.totalPrice / 10); // 1 point per 10 SEK
      bundle.loyaltyRewards = {
        points: rewardPoints,
        perks: []
      };
      
      // Add perks for higher value bundles
      if (bundle.totalPrice >= budget * 0.8) {
        bundle.loyaltyRewards.perks.push('Free shipping');
      }
      if (bundle.totalPrice >= budget * 0.9) {
        bundle.loyaltyRewards.perks.push('Free repairs for 1 year');
      }
      if (bundle.attributes?.sustainability === 'high') {
        bundle.loyaltyRewards.perks.push('Eco-bonus points');
      }
      
      // Only include bundles that have items and are within budget
      if (bundle.items.length > 0 && bundle.totalPrice > 0 && bundle.totalPrice <= budget * 1.1) {
        bundles.push(bundle);
      } else {
        console.warn(`Skipping empty or invalid bundle: ${bundle.bundleId}, items: ${bundle.items.length}, price: ${bundle.totalPrice}`);
      }
    }

    return bundles;
  }

  async enhanceProposalDescription(bundle) {
    const prompt = `Create a compelling, kid-friendly description for this winter gear bundle:

${JSON.stringify({
  items: bundle.items.map(i => i.name),
  colors: bundle.colors,
  totalPrice: bundle.totalPrice,
  warmth: bundle.attributes.totalWarmth,
  waterproof: bundle.attributes.totalWaterproof
}, null, 2)}

Make it fun, exciting, and appealing to children. Keep it under 100 words.`;

    try {
      const response = await this.openai.chat.completions.create({
        model: this.modelName,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.9
      });

      return response.choices[0].message.content;
    } catch (error) {
      console.error('Error enhancing proposal:', error);
      return `A complete winter gear set with everything you need!`;
    }
  }
}

// Factory function to create brand agents
function createBrandAgent(brandId, brandName) {
  return new BrandAgent(brandId, brandName);
}

module.exports = { BrandAgent, createBrandAgent };

