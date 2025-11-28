const mongoose = require('mongoose');

const childSchema = new mongoose.Schema({
  familyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Family',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  age: {
    type: Number,
    required: true
  },
  currentSizes: {
    jacket: String,
    pants: String,
    boots: String,
    gloves: String,
    hat: String,
    baseLayer: String
  },
  measurements: {
    height: Number,
    weight: Number,
    lastUpdated: Date
  },
  stylePreferences: {
    likedStyles: [String], // URLs or IDs of style examples they swiped right on
    dislikedStyles: [String],
    likedProducts: [String], // Product IDs they liked
    dislikedProducts: [String], // Product IDs they disliked
    colorPreferences: [String],
    brandPreferences: [String]
  },
  growthPattern: {
    growthRate: {
      type: String,
      enum: ['slow', 'average', 'fast'],
      default: 'average'
    },
    lastSizeUpdate: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Child', childSchema);

