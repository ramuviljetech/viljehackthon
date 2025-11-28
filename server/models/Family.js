const mongoose = require('mongoose');

const familySchema = new mongoose.Schema({
  parentId: {
    type: String,
    required: true,
    unique: true
  },
  parentName: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  preferences: {
    budget: {
      type: Number,
      required: true
    },
    colorPreferences: [String],
    materialPreferences: [String],
    qualityTolerance: {
      type: String,
      enum: ['price', 'balanced', 'quality'],
      default: 'balanced'
    },
    location: String,
    weatherSeverity: String,
    activities: [String]
  },
  children: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Child'
  }],
  subscriptions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subscription'
  }],
  loyaltyRewards: {
    totalPoints: {
      type: Number,
      default: 0
    },
    perks: [String],
    lastUpdated: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Family', familySchema);

