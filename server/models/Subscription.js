const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  familyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Family',
    required: true
  },
  childId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Child',
    required: true
  },
  type: {
    type: String,
    enum: ['winter_gear', 'back_to_school', 'sports_kit', 'work_wardrobe', 'vacation'],
    required: true
  },
  targetDate: {
    type: Date,
    required: true
  },
  items: [{
    category: {
      type: String,
      enum: ['jacket', 'pants', 'boots', 'gloves', 'hat', 'baseLayer', 'shoes', 'shirt', 'pants']
    },
    required: Boolean,
    notes: String
  }],
  rules: {
    autoOrder: {
      type: Boolean,
      default: false
    },
    maxBudget: Number,
    requiresApproval: {
      type: Boolean,
      default: true
    }
  },
  status: {
    type: String,
    enum: ['active', 'pending_trigger', 'proposal_sent', 'order_placed', 'fulfilled', 'cancelled'],
    default: 'active'
  },
  lastTriggered: Date,
  nextTriggerDate: Date,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Subscription', subscriptionSchema);

