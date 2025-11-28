const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Subscription = require('../models/Subscription');
const Family = require('../models/Family');
const { triggerSubscription } = require('../services/subscriptionTrigger');

// Create subscription
router.post('/', async (req, res) => {
  try {
    const { familyId, parentId, childId, type, targetDate, items, rules } = req.body;

    // Validate required fields
    if (!childId) {
      return res.status(400).json({ error: 'childId is required' });
    }
    if (!type) {
      return res.status(400).json({ error: 'type is required' });
    }
    if (!targetDate) {
      return res.status(400).json({ error: 'targetDate is required' });
    }

    // Find family by either familyId (ObjectId) or parentId (string)
    let family;
    if (familyId && mongoose.Types.ObjectId.isValid(familyId)) {
      family = await Family.findById(familyId);
    } else if (parentId) {
      family = await Family.findOne({ parentId });
    } else if (familyId) {
      family = await Family.findOne({ parentId: familyId });
    }

    if (!family) {
      return res.status(404).json({ error: 'Family not found. Please provide a valid familyId or parentId.' });
    }

    // Validate child exists and belongs to family
    const Child = require('../models/Child');
    let child;
    if (mongoose.Types.ObjectId.isValid(childId)) {
      child = await Child.findById(childId);
    } else {
      return res.status(400).json({ error: 'Invalid childId format' });
    }

    if (!child) {
      return res.status(404).json({ error: 'Child not found' });
    }

    if (child.familyId.toString() !== family._id.toString()) {
      return res.status(400).json({ error: 'Child does not belong to this family' });
    }

    // Calculate next trigger date (4 weeks before target)
    const target = new Date(targetDate);
    const nextTriggerDate = new Date(target.getTime() - 4 * 7 * 24 * 60 * 60 * 1000);

    const subscription = new Subscription({
      familyId: family._id, // Use the actual ObjectId from the found family
      childId,
      type,
      targetDate: new Date(targetDate),
      items: items || [],
      rules: rules || {
        autoOrder: false,
        requiresApproval: true
      },
      nextTriggerDate,
      status: 'active'
    });

    await subscription.save();

    // Add to family
    family.subscriptions.push(subscription._id);
    await family.save();

    // Populate child data before returning
    await subscription.populate('childId', 'name age');
    await subscription.populate('familyId', 'parentName email');

    res.json(subscription);
  } catch (error) {
    console.error('Error creating subscription:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get subscription
router.get('/:id', async (req, res) => {
  try {
    const subscription = await Subscription.findById(req.params.id)
      .populate('familyId')
      .populate('childId');

    if (!subscription) {
      return res.status(404).json({ error: 'Subscription not found' });
    }

    res.json(subscription);
  } catch (error) {
    console.error('Error fetching subscription:', error);
    res.status(500).json({ error: error.message });
  }
});

// Trigger subscription manually
router.post('/:id/trigger', async (req, res) => {
  try {
    const subscription = await Subscription.findById(req.params.id);
    
    if (!subscription) {
      return res.status(404).json({ error: 'Subscription not found' });
    }

    const result = await triggerSubscription(subscription._id);

    res.json(result);
  } catch (error) {
    console.error('Error triggering subscription:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update subscription
router.put('/:id', async (req, res) => {
  try {
    const subscription = await Subscription.findById(req.params.id);
    
    if (!subscription) {
      return res.status(404).json({ error: 'Subscription not found' });
    }

    Object.assign(subscription, req.body);
    await subscription.save();

    res.json(subscription);
  } catch (error) {
    console.error('Error updating subscription:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

