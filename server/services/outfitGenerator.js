const Product = require('../models/Product');

class OutfitGenerator {
  async generateOutfits(requirements) {
    const {
      neededItems,
      childPreferences,
      familyPreferences,
      budget,
      predictedSizes
    } = requirements;

    // Search for products matching preferences
    const categoryProducts = {};
    
    for (const item of neededItems) {
      const query = {
        category: item.category,
        inStock: true
      };

      // Add family preference filters
      if (familyPreferences.colorPreferences?.length) {
        query.colors = { $in: familyPreferences.colorPreferences };
      }

      // Also filter by child color preferences if available
      if (childPreferences?.colorPreferences?.length) {
        // Combine with family preferences or use child preferences
        const allColorPrefs = [
          ...(familyPreferences.colorPreferences || []),
          ...(childPreferences.colorPreferences || [])
        ];
        query.colors = { $in: [...new Set(allColorPrefs)] };
      }

      if (familyPreferences.materialPreferences?.includes('sustainable')) {
        query['attributes.sustainability'] = 'high';
      }

      if (item.minWarmth) {
        query['attributes.warmth'] = { $gte: item.minWarmth };
      }

      if (item.minWaterproof) {
        query['attributes.waterproof'] = { $gte: item.minWaterproof };
      }

      const products = await Product.find(query)
        .limit(20)
        .sort({ price: 1 })
        .select('name brandId brandName category price sizes colors images attributes'); // Explicitly select price field

      // Ensure prices are numbers
      const productsWithPrices = products.map(p => ({
        ...p.toObject(),
        price: Number(p.price) || 0
      }));

      categoryProducts[item.category] = productsWithPrices;
    }

    // Generate outfit bundles
    return this.createBundles(categoryProducts, neededItems, budget, predictedSizes, childPreferences);
  }

  createBundles(categoryProducts, neededItems, budget, predictedSizes, childPreferences) {
    const bundles = [];
    const maxBundles = 5;

    // Generate multiple bundle variations
    for (let i = 0; i < maxBundles; i++) {
      const bundle = {
        bundleId: `bundle-${Date.now()}-${i}`,
        items: [],
        totalPrice: 0,
        colors: [],
        style: this.determineStyle(i, childPreferences),
        attributes: {
          totalWarmth: 0,
          totalWaterproof: 0,
          sustainability: 'medium'
        }
      };

      let bundleValid = true;

      // Select one product from each needed category
      for (const item of neededItems) {
        const products = categoryProducts[item.category] || [];
        
        if (products.length === 0) {
          bundleValid = false;
          break;
        }

        // Select product based on bundle variation and child preferences
        // Prioritize products matching child's color preferences
        let product;
        if (childPreferences?.colorPreferences?.length) {
          const matchingProducts = products.filter(p => 
            p.colors?.some(c => 
              childPreferences.colorPreferences.some(cp => 
                c.toLowerCase().includes(cp.toLowerCase()) || 
                cp.toLowerCase().includes(c.toLowerCase())
              )
            )
          );
          if (matchingProducts.length > 0) {
            product = matchingProducts[i % matchingProducts.length];
          }
        }
        // Fallback to regular selection
        if (!product) {
          product = products[i % products.length];
        }
        const size = predictedSizes[item.category] || product.sizes[0];

        const productPrice = Number(product.price) || 0;
        
        if (productPrice === 0) {
          console.warn(`Product ${product.name} (${product._id}) has no price in outfit generator!`);
        }
        
        bundle.items.push({
          productId: product._id,
          category: item.category,
          name: product.name,
          brandName: product.brandName || 'Unknown Brand',
          size: size,
          price: productPrice,
          image: product.images?.[0] || '',
          images: product.images || [],
          colors: product.colors || [],
          attributes: product.attributes || {}
        });

        bundle.totalPrice += productPrice;
        bundle.colors.push(...(product.colors || []));
        bundle.attributes.totalWarmth += product.attributes?.warmth || 0;
        bundle.attributes.totalWaterproof += product.attributes?.waterproof || 0;

        if (product.attributes?.sustainability === 'high') {
          bundle.attributes.sustainability = 'high';
        }
      }

      // Only include bundles that have items and are within budget
      if (bundleValid && bundle.items.length > 0 && bundle.totalPrice > 0 && bundle.totalPrice <= budget * 1.1) {
        bundles.push(bundle);
      } else {
        console.warn(`Skipping invalid bundle: items=${bundle.items.length}, price=${bundle.totalPrice}, valid=${bundleValid}`);
      }
    }

    // Score and sort bundles
    return this.scoreBundles(bundles, childPreferences, budget);
  }

  determineStyle(variation, childPreferences) {
    const styles = ['adventurous', 'colorful', 'minimalist', 'sporty', 'classic'];
    return styles[variation % styles.length];
  }

  scoreBundles(bundles, childPreferences, budget) {
    return bundles.map(bundle => {
      let score = 0;

      // Style match (based on child's liked styles)
      if (childPreferences.likedStyles?.length) {
        // Simple heuristic: colorful bundles score higher if child likes colors
        if (bundle.colors.length > 2 && childPreferences.colorPreferences?.length) {
          score += 20;
        }
      }

      // Budget score (closer to budget is better, but not over)
      const budgetRatio = bundle.totalPrice / budget;
      if (budgetRatio <= 1.0) {
        score += 30 * (1 - budgetRatio); // Higher score for lower price
      } else if (budgetRatio <= 1.1) {
        score += 10 * (1.1 - budgetRatio); // Lower score if slightly over
      }

      // Quality score (warmth + waterproof)
      score += (bundle.attributes.totalWarmth + bundle.attributes.totalWaterproof) * 5;

      // Sustainability bonus
      if (bundle.attributes.sustainability === 'high') {
        score += 15;
      }

      bundle.score = score;
      return bundle;
    }).sort((a, b) => b.score - a.score);
  }

  ensureCoverage(bundles, neededItems) {
    // Ensure all needed categories are covered in at least one bundle
    const coveredCategories = new Set();
    
    bundles.forEach(bundle => {
      bundle.items.forEach(item => {
        coveredCategories.add(item.category);
      });
    });

    const missingCategories = neededItems
      .map(item => item.category)
      .filter(cat => !coveredCategories.has(cat));

    if (missingCategories.length > 0) {
      console.warn(`Missing categories in bundles: ${missingCategories.join(', ')}`);
    }

    return bundles;
  }
}

module.exports = new OutfitGenerator();

