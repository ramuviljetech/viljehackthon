const express = require('express');
const router = express.Router();
const Order = require('../models/Order');

// Create order
router.post('/', async (req, res) => {
  try {
    const { familyId, childId, subscriptionId, items, totalPrice, selectedBundle, brandProposals } = req.body;

    const order = new Order({
      familyId,
      childId,
      subscriptionId,
      items: items || [],
      totalPrice,
      selectedBundle,
      brandProposals: brandProposals || [],
      status: 'pending'
    });

    await order.save();

    res.json(order);
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get orders by subscription
router.get('/by-subscription/:subscriptionId', async (req, res) => {
  try {
    const orders = await Order.find({ subscriptionId: req.params.subscriptionId })
      .populate('familyId')
      .populate('childId')
      .populate('subscriptionId')
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get all orders for a family
router.get('/family/:familyId', async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const Family = require('../models/Family');
    
    // Find family first (could be ObjectId or parentId)
    let family;
    if (mongoose.Types.ObjectId.isValid(req.params.familyId)) {
      family = await Family.findById(req.params.familyId);
    } else {
      family = await Family.findOne({ parentId: req.params.familyId });
    }

    if (!family) {
      return res.status(404).json({ error: 'Family not found' });
    }

    const orders = await Order.find({ 
      familyId: family._id
    })
      .populate('childId', 'name age')
      .populate('subscriptionId', 'type targetDate')
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get pending orders for a family
router.get('/pending/:familyId', async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const Family = require('../models/Family');
    
    // Find family first (could be ObjectId or parentId)
    let family;
    if (mongoose.Types.ObjectId.isValid(req.params.familyId)) {
      family = await Family.findById(req.params.familyId);
    } else {
      family = await Family.findOne({ parentId: req.params.familyId });
    }

    if (!family) {
      return res.status(404).json({ error: 'Family not found' });
    }

    const orders = await Order.find({ 
      familyId: family._id,
      status: 'pending'
    })
      .populate('childId', 'name age')
      .populate('subscriptionId', 'type targetDate')
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    console.error('Error fetching pending orders:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get order
router.get('/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('familyId')
      .populate('childId')
      .populate('subscriptionId')
      .populate('items.productId');

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json(order);
  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({ error: error.message });
  }
});

// Child selects bundle
router.post('/:id/select-bundle', async (req, res) => {
  try {
    const { bundleId } = req.body;
    
    const order = await Order.findById(req.params.id)
      .populate('subscriptionId');
    
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Find the selected bundle
    const selectedBundle = order.brandProposals.find(p => p.bundleId === bundleId);
    
    if (!selectedBundle) {
      return res.status(400).json({ error: 'Bundle not found in proposals' });
    }

    // Update order with selected bundle
    order.selectedBundle = bundleId;
    // Preserve all item details from the selected bundle
    order.items = selectedBundle.items.map(item => ({
      productId: item.productId,
      category: item.category,
      name: item.name, // Preserve name
      brandName: item.brandName, // Preserve brand name
      size: item.size,
      quantity: 1,
      price: Number(item.price) || 0, // Ensure price is a number
      image: item.image || item.images?.[0] || '', // Preserve image
      images: item.images || (item.image ? [item.image] : []), // Preserve images array
      colors: item.colors || [] // Preserve colors
    }));
    order.totalPrice = Number(selectedBundle.totalPrice) || 0;
    
    // Check subscription rules for auto-order
    const subscription = order.subscriptionId;
    if (subscription) {
      const rules = subscription.rules || {};
      const family = await require('../models/Family').findById(order.familyId);
      const budget = family?.preferences?.budget || Infinity;
      
      // Auto-order if:
      // 1. autoOrder is enabled AND
      // 2. Total price is within maxBudget (if set) or family budget AND
      // 3. requiresApproval is false
      const withinBudget = order.totalPrice <= (rules.maxBudget || budget);
      const canAutoOrder = rules.autoOrder && withinBudget && !rules.requiresApproval;
      
      if (canAutoOrder) {
        order.status = 'approved';
        // Auto-approve and mark as ordered
        order.status = 'ordered';
        subscription.status = 'order_placed';
        subscription.lastOrderDate = new Date();
        await subscription.save();
      } else {
        order.status = 'pending'; // Needs parent approval
      }
    } else {
      order.status = 'pending';
    }

    await order.save();

    res.json({
      order,
      requiresApproval: order.status === 'pending',
      message: order.status === 'ordered' 
        ? 'Order automatically placed!' 
        : 'Bundle selected. Waiting for parent approval.'
    });
  } catch (error) {
    console.error('Error selecting bundle:', error);
    res.status(500).json({ error: error.message });
  }
});

// Parent approves/denies order
router.post('/:id/approve', async (req, res) => {
  try {
    const { approved } = req.body;
    
    const order = await Order.findById(req.params.id)
      .populate('subscriptionId')
      .populate('childId');
    
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const Subscription = require('../models/Subscription');

    if (approved) {
      order.status = 'ordered';
      
      // Update subscription status to 'order_placed'
      if (order.subscriptionId) {
        const subscription = await Subscription.findById(order.subscriptionId);
        if (subscription) {
          subscription.status = 'order_placed';
          subscription.lastOrderDate = new Date();
          await subscription.save();
        }
      }
      
      // Update loyalty rewards if bundle has rewards
      if (order.selectedBundle) {
        const selectedBundleData = order.brandProposals.find(p => p.bundleId === order.selectedBundle);
        if (selectedBundleData?.loyaltyRewards) {
          const Family = require('../models/Family');
          const family = await Family.findById(order.familyId);
          if (family) {
            family.loyaltyRewards = family.loyaltyRewards || { totalPoints: 0, perks: [] };
            family.loyaltyRewards.totalPoints += selectedBundleData.loyaltyRewards.points || 0;
            family.loyaltyRewards.perks = [
              ...new Set([...family.loyaltyRewards.perks, ...(selectedBundleData.loyaltyRewards.perks || [])])
            ];
            family.loyaltyRewards.lastUpdated = new Date();
            await family.save();
          }
        }
      }
      
      // In production, here you would integrate with payment and fulfillment systems
    } else {
      order.status = 'cancelled';
      
      // Update subscription status back to 'active' so it can be triggered again
      if (order.subscriptionId) {
        const subscription = await Subscription.findById(order.subscriptionId);
        if (subscription) {
          subscription.status = 'active';
          await subscription.save();
        }
      }
    }

    await order.save();

    res.json(order);
  } catch (error) {
    console.error('Error approving order:', error);
    res.status(500).json({ error: error.message });
  }
});

// Mark order as delivered and handle subscription recurrence
router.post('/:id/delivered', async (req, res) => {
  try {
    const { actualSizes } = req.body; // Optional: actual sizes when delivered
    
    const order = await Order.findById(req.params.id)
      .populate('subscriptionId')
      .populate('childId')
      .populate('familyId');
    
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (order.status !== 'ordered' && order.status !== 'shipped') {
      return res.status(400).json({ error: 'Order must be ordered or shipped before marking as delivered' });
    }

    order.status = 'delivered';
    order.deliveredAt = new Date();
    await order.save();

    // Update growth pattern if actual sizes provided
    if (actualSizes && order.childId) {
      const sizePredictor = require('../services/sizePredictor');
      await sizePredictor.updateGrowthPattern(order.childId._id || order.childId, actualSizes);
    }

    // Handle subscription recurrence (create next year's subscription)
    const Subscription = require('../models/Subscription');
    if (order.subscriptionId) {
      const subscription = await Subscription.findById(order.subscriptionId);
      if (subscription && subscription.type === 'winter_gear') {
        // Create next year's subscription
        const nextYear = new Date(subscription.targetDate);
        nextYear.setFullYear(nextYear.getFullYear() + 1);
        
        const nextTriggerDate = new Date(nextYear.getTime() - 4 * 7 * 24 * 60 * 60 * 1000);
        
        const nextSubscription = new Subscription({
          familyId: subscription.familyId,
          childId: subscription.childId,
          type: subscription.type,
          targetDate: nextYear,
          items: subscription.items,
          rules: subscription.rules,
          nextTriggerDate,
          status: 'active'
        });
        
        await nextSubscription.save();
        
        // Add to family
        const Family = require('../models/Family');
        const family = await Family.findById(subscription.familyId);
        if (family) {
          family.subscriptions.push(nextSubscription._id);
          await family.save();
        }
        
        // Mark current subscription as fulfilled
        subscription.status = 'fulfilled';
        await subscription.save();
        
        return res.json({
          order,
          nextSubscription,
          message: 'Order delivered and next year subscription created'
        });
      }
    }

    res.json(order);
  } catch (error) {
    console.error('Error marking order as delivered:', error);
    res.status(500).json({ error: error.message });
  }
});

// Exchange item (for items that don't fit)
router.post('/:id/exchange', async (req, res) => {
  try {
    const { itemIndex, newSize, reason } = req.body;
    
    const order = await Order.findById(req.params.id)
      .populate('childId');
    
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (!order.items || itemIndex >= order.items.length) {
      return res.status(400).json({ error: 'Invalid item index' });
    }

    const item = order.items[itemIndex];
    const oldSize = item.size;
    
    // Update item size
    item.size = newSize;
    item.exchanged = true;
    item.exchangeReason = reason || 'Size mismatch';
    item.exchangeDate = new Date();
    
    order.updatedAt = new Date();
    await order.save();

    // Learn from the exchange - update size prediction
    if (order.childId && oldSize && newSize) {
      const sizePredictor = require('../services/sizePredictor');
      const actualSizes = {};
      actualSizes[item.category || 'unknown'] = newSize;
      
      // Get current sizes from child
      const Child = require('../models/Child');
      const child = await Child.findById(order.childId._id || order.childId);
      if (child) {
        const currentSizes = child.currentSizes || {};
        currentSizes[item.category || 'unknown'] = newSize;
        await sizePredictor.updateGrowthPattern(child._id, currentSizes);
      }
    }

    res.json({
      order,
      message: `Item exchanged from size ${oldSize} to ${newSize}`
    });
  } catch (error) {
    console.error('Error exchanging item:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update order status (for returns, exchanges, etc.)
router.put('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    
    const order = await Order.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    order.status = status;
    order.updatedAt = new Date();
    await order.save();

    res.json(order);
  } catch (error) {
    console.error('Error updating order status:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

