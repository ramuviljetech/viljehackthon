const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  brandId: {
    type: String,
    required: true
  },
  brandName: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['jacket', 'pants', 'boots', 'gloves', 'hat', 'baseLayer', 'shoes', 'shirt'],
    required: true
  },
  description: String,
  price: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'SEK'
  },
  sizes: [String],
  colors: [String],
  images: [String],
  attributes: {
    warmth: {
      type: Number,
      min: 1,
      max: 5
    },
    waterproof: {
      type: Number,
      min: 1,
      max: 5
    },
    sustainability: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium'
    },
    material: String
  },
  inStock: {
    type: Boolean,
    default: true
  },
  loyaltyRewards: {
    points: Number,
    perks: [String]
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for vector search (in production, use proper vector DB)
productSchema.index({ name: 'text', description: 'text' });

module.exports = mongoose.model('Product', productSchema);

