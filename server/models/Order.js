const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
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
  subscriptionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subscription'
  },
  items: [{
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    category: String,
    name: String, // Product name for display
    brandName: String, // Brand name for display
    size: String,
    quantity: {
      type: Number,
      default: 1
    },
    price: Number,
    image: String, // Product image URL
    images: [String], // Product images array
    colors: [String], // Product colors
    exchanged: {
      type: Boolean,
      default: false
    },
    exchangeReason: String,
    exchangeDate: Date
  }],
  totalPrice: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'SEK'
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'ordered', 'shipped', 'delivered', 'returned', 'cancelled'],
    default: 'pending'
  },
  deliveredAt: Date,
  selectedBundle: String, // ID of the outfit bundle chosen by child
  brandProposals: [{
    brandId: String,
    brandName: String,
    bundleId: String,
    name: String,
    totalPrice: Number,
    colors: [String],
    attributes: {
      totalWarmth: Number,
      totalWaterproof: Number,
      sustainability: String
    },
    items: [{
      productId: mongoose.Schema.Types.ObjectId,
      category: String,
      name: String,
      brandName: String,
      size: String,
      price: Number,
      image: String,
      images: [String],
      colors: [String],
      attributes: mongoose.Schema.Types.Mixed
    }]
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Order', orderSchema);

