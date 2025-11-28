const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Child = require('../models/Child');
const Family = require('../models/Family');

// Add child to family
router.post('/', async (req, res) => {
  try {
    const { familyId, parentId, name, age, currentSizes, measurements } = req.body;

    // Validate required fields
    if (!name || !age) {
      return res.status(400).json({ error: 'Name and age are required fields.' });
    }

    // Find family by either familyId (ObjectId) or parentId (string)
    let family;
    if (familyId && mongoose.Types.ObjectId.isValid(familyId)) {
      // If familyId is a valid ObjectId, use it directly
      family = await Family.findById(familyId);
    } else if (parentId) {
      // If parentId is provided, look up family by parentId
      family = await Family.findOne({ parentId });
    } else if (familyId) {
      // Try to find by parentId if familyId looks like a string ID
      family = await Family.findOne({ parentId: familyId });
    }

    if (!family) {
      return res.status(404).json({ 
        error: 'Family not found. Please provide a valid familyId or parentId.',
        received: { familyId, parentId }
      });
    }

    // Create child with validated data
    const child = new Child({
      familyId: family._id, // Use the actual ObjectId from the found family
      name: name.trim(),
      age: Number(age),
      currentSizes: currentSizes || {},
      measurements: measurements || {},
      stylePreferences: {
        likedStyles: [],
        dislikedStyles: [],
        colorPreferences: [],
        brandPreferences: []
      },
      growthPattern: {
        growthRate: 'average',
        lastSizeUpdate: new Date()
      }
    });

    // Validate child before saving
    const validationError = child.validateSync();
    if (validationError) {
      return res.status(400).json({ 
        error: 'Validation error', 
        details: validationError.errors 
      });
    }

    // Save child
    await child.save();

    // Add child to family
    if (!family.children.includes(child._id)) {
      family.children.push(child._id);
      await family.save();
    }

    res.status(201).json(child);
  } catch (error) {
    console.error('Error creating child:', error);
    
    // Provide more detailed error information
    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        error: 'Validation error', 
        details: error.errors 
      });
    }
    
    res.status(500).json({ 
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Get child profile
router.get('/:id', async (req, res) => {
  try {
    const child = await Child.findById(req.params.id).populate('familyId');

    if (!child) {
      return res.status(404).json({ error: 'Child not found' });
    }

    res.json(child);
  } catch (error) {
    console.error('Error fetching child:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update child style preferences (swipe/like training)
router.post('/:id/preferences', async (req, res) => {
  try {
    const { 
      likedStyles, 
      dislikedStyles, 
      likedProducts, 
      dislikedProducts,
      colorPreferences, 
      brandPreferences 
    } = req.body;
    
    const child = await Child.findById(req.params.id);
    
    if (!child) {
      return res.status(404).json({ error: 'Child not found' });
    }

    // Initialize stylePreferences if it doesn't exist
    if (!child.stylePreferences) {
      child.stylePreferences = {};
    }

    if (likedStyles) {
      child.stylePreferences.likedStyles = [
        ...(child.stylePreferences.likedStyles || []),
        ...likedStyles
      ];
    }

    if (dislikedStyles) {
      child.stylePreferences.dislikedStyles = [
        ...(child.stylePreferences.dislikedStyles || []),
        ...dislikedStyles
      ];
    }

    if (likedProducts) {
      child.stylePreferences.likedProducts = [
        ...(child.stylePreferences.likedProducts || []),
        ...likedProducts
      ];
    }

    if (dislikedProducts) {
      child.stylePreferences.dislikedProducts = [
        ...(child.stylePreferences.dislikedProducts || []),
        ...dislikedProducts
      ];
    }

    if (colorPreferences) {
      // Merge with existing preferences, remove duplicates
      const existing = child.stylePreferences.colorPreferences || [];
      child.stylePreferences.colorPreferences = [...new Set([...existing, ...colorPreferences])];
    }

    if (brandPreferences) {
      // Merge with existing preferences, remove duplicates
      const existing = child.stylePreferences.brandPreferences || [];
      child.stylePreferences.brandPreferences = [...new Set([...existing, ...brandPreferences])];
    }

    await child.save();

    res.json(child);
  } catch (error) {
    console.error('Error updating child preferences:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update child sizes (after order/return)
router.put('/:id/sizes', async (req, res) => {
  try {
    const { sizes } = req.body;
    
    const child = await Child.findById(req.params.id);
    
    if (!child) {
      return res.status(404).json({ error: 'Child not found' });
    }

    child.currentSizes = { ...child.currentSizes, ...sizes };
    
    // Update growth pattern
    const sizePredictor = require('../services/sizePredictor');
    await sizePredictor.updateGrowthPattern(child._id, child.currentSizes);

    await child.save();

    res.json(child);
  } catch (error) {
    console.error('Error updating child sizes:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

