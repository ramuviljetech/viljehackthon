const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const { createBrandAgent } = require('../agents/BrandAgent');

// Get brand proposals (for a specific requirement)
router.post('/proposals', async (req, res) => {
  try {
    const { brandId, brandName, requirements } = req.body;

    const agent = createBrandAgent(brandId || 'default', brandName || 'Default Brand');
    const proposals = await agent.generateProposals(requirements);

    res.json({ proposals });
  } catch (error) {
    console.error('Error getting brand proposals:', error);
    res.status(500).json({ error: error.message });
  }
});

// Seed products (for demo/testing)
router.post('/seed', async (req, res) => {
  try {
    // Clear existing products first
    await Product.deleteMany({});

    // Import comprehensive product data
    const comprehensiveProducts = require('./brands-seed-data');
    const products = comprehensiveProducts;

    // Ensure all products have inStock: true
    const productsWithStock = products.map(p => ({
      ...p,
      inStock: true
    }));

    await Product.insertMany(productsWithStock);

    res.json({ message: `Seeded ${products.length} products with sample images` });
  } catch (error) {
    console.error('Error seeding products:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get products
router.get('/products', async (req, res) => {
  try {
    const { category, brandId, minPrice, maxPrice, colors, sustainability } = req.query;
    
    const query = { inStock: true };
    if (category) query.category = category;
    if (brandId) query.brandId = brandId;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    
    // Filter by colors if provided
    if (colors) {
      const colorArray = Array.isArray(colors) ? colors : colors.split(',');
      query.colors = { $in: colorArray.map(c => c.trim().toLowerCase()) };
    }
    
    // Filter by sustainability if provided
    if (sustainability === 'high') {
      query['attributes.sustainability'] = 'high';
    }

    const products = await Product.find(query).limit(50);
    res.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get products by parent criteria (for child preference selection)
router.get('/products/by-parent-criteria', async (req, res) => {
  try {
    const { familyId, parentId } = req.query;
    
    // Fetch family to get preferences
    const Family = require('../models/Family');
    let family;
    
    if (familyId) {
      if (require('mongoose').Types.ObjectId.isValid(familyId)) {
        family = await Family.findById(familyId);
      } else {
        family = await Family.findOne({ parentId: familyId });
      }
    } else if (parentId) {
      family = await Family.findOne({ parentId: parentId });
    }
    
    if (!family) {
      return res.status(404).json({ error: 'Family not found' });
    }
    
    const preferences = family.preferences || {};
    const budget = preferences.budget || 2500;
    
    // Budget filter (per item, assuming 6 items max, but be more flexible)
    const maxPricePerItem = (budget / 6) * 1.5; // Allow 50% buffer for flexibility
    
    // Try multiple query strategies with fallback
    let products = [];
    
    // Strategy 1: Strict match (budget + colors + sustainability)
    let query = {}; // Start with empty query - don't filter by inStock initially
    
    query.price = { $lte: maxPricePerItem };
    
    if (preferences.colorPreferences && preferences.colorPreferences.length > 0) {
      // More flexible color matching
      const colorPrefs = preferences.colorPreferences.map(c => c.toLowerCase().trim());
      query.colors = { $in: colorPrefs };
    }
    
    if (preferences.materialPreferences && preferences.materialPreferences.includes('sustainable')) {
      query['attributes.sustainability'] = { $in: ['high', 'medium'] }; // Include medium too
    }
    
    products = await Product.find(query).limit(20).sort({ price: 1 });
    
    // Strategy 2: If no products, try without color filter
    if (products.length === 0 && preferences.colorPreferences && preferences.colorPreferences.length > 0) {
      query = { 
        price: { $lte: maxPricePerItem }
      };
      if (preferences.materialPreferences && preferences.materialPreferences.includes('sustainable')) {
        query['attributes.sustainability'] = { $in: ['high', 'medium'] };
      }
      products = await Product.find(query).limit(20).sort({ price: 1 });
    }
    
    // Strategy 3: If still no products, try without sustainability filter
    if (products.length === 0) {
      query = { 
        price: { $lte: maxPricePerItem }
      };
      if (preferences.colorPreferences && preferences.colorPreferences.length > 0) {
        const colorPrefs = preferences.colorPreferences.map(c => c.toLowerCase().trim());
        query.colors = { $in: colorPrefs };
      }
      products = await Product.find(query).limit(20).sort({ price: 1 });
    }
    
    // Strategy 4: If still no products, just use budget filter
    if (products.length === 0) {
      query = { 
        price: { $lte: maxPricePerItem }
      };
      products = await Product.find(query).limit(20).sort({ price: 1 });
    }
    
    // Strategy 5: Last resort - get any products (check if products exist)
    if (products.length === 0) {
      const totalProducts = await Product.countDocuments({});
      if (totalProducts === 0) {
        return res.status(404).json({ 
          error: 'No products found in database. Please seed products first.',
          needsSeeding: true
        });
      }
      // Get any products within a reasonable budget
      query = { 
        price: { $lte: 1500 } // Reasonable default
      };
      products = await Product.find(query).limit(20).sort({ price: 1 });
    }
    
    res.json(products);
  } catch (error) {
    console.error('Error fetching products by parent criteria:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

