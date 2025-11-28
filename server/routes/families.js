const express = require('express');
const router = express.Router();
const Family = require('../models/Family');
const familyAgent = require('../agents/FamilyAgent');

// Create family profile
router.post('/', async (req, res) => {
  try {
    const { parentId, parentName, email, preferences } = req.body;

    // Check if family already exists
    let family = await Family.findOne({ parentId });
    
    if (family) {
      // Update existing family
      family.preferences = { ...family.preferences, ...preferences };
      family.updatedAt = new Date();
      await family.save();
    } else {
      // Create new family
      family = new Family({
        parentId,
        parentName,
        email,
        preferences
      });
      await family.save();
    }

    // Generate clarifying questions
    const questions = await familyAgent.askClarifyingQuestions(family);

    res.json({
      family,
      clarifyingQuestions: questions
    });
  } catch (error) {
    console.error('Error creating family:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get family by parentId
router.get('/by-parent/:parentId', async (req, res) => {
  try {
    const family = await Family.findOne({ parentId: req.params.parentId })
      .populate('children')
      .populate('subscriptions');

    if (!family) {
      return res.status(404).json({ error: 'Family not found' });
    }

    res.json(family);
  } catch (error) {
    console.error('Error fetching family:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get family profile
router.get('/:id', async (req, res) => {
  try {
    const mongoose = require('mongoose');
    let family;
    
    // Try to find by ObjectId first
    if (mongoose.Types.ObjectId.isValid(req.params.id)) {
      family = await Family.findById(req.params.id)
        .populate('children')
        .populate({
          path: 'subscriptions',
          populate: { path: 'childId', select: 'name age' }
        });
    }
    
    // If not found, try to find by parentId
    if (!family) {
      family = await Family.findOne({ parentId: req.params.id })
        .populate('children')
        .populate({
          path: 'subscriptions',
          populate: { path: 'childId', select: 'name age' }
        });
    }

    if (!family) {
      return res.status(404).json({ error: 'Family not found' });
    }

    res.json(family);
  } catch (error) {
    console.error('Error fetching family:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update family preferences
router.put('/:id/preferences', async (req, res) => {
  try {
    const family = await Family.findById(req.params.id);
    
    if (!family) {
      return res.status(404).json({ error: 'Family not found' });
    }

    family.preferences = { ...family.preferences, ...req.body };
    family.updatedAt = new Date();
    await family.save();

    res.json(family);
  } catch (error) {
    console.error('Error updating preferences:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get loyalty rewards
router.get('/:id/loyalty', async (req, res) => {
  try {
    const mongoose = require('mongoose');
    let family;
    
    if (mongoose.Types.ObjectId.isValid(req.params.id)) {
      family = await Family.findById(req.params.id);
    } else {
      family = await Family.findOne({ parentId: req.params.id });
    }
    
    if (!family) {
      return res.status(404).json({ error: 'Family not found' });
    }

    res.json({
      loyaltyRewards: family.loyaltyRewards || { totalPoints: 0, perks: [], lastUpdated: null }
    });
  } catch (error) {
    console.error('Error fetching loyalty rewards:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

