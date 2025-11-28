const Child = require('../models/Child');

class SizePredictor {
  predictSizes(child, subscription) {
    const predictions = {};
    const currentSizes = child.currentSizes || {};
    const growthRate = child.growthPattern?.growthRate || 'average';
    
    // Calculate time since last size update
    const lastUpdate = child.growthPattern?.lastSizeUpdate || child.createdAt;
    const monthsSinceUpdate = (new Date() - new Date(lastUpdate)) / (1000 * 60 * 60 * 24 * 30);
    
    // Growth multipliers based on growth rate
    const growthMultipliers = {
      slow: 0.5,
      average: 1.0,
      fast: 1.5
    };
    
    const multiplier = growthMultipliers[growthRate] * (monthsSinceUpdate / 12);
    
    // Predict for each item in subscription
    subscription.items.forEach(item => {
      const currentSize = currentSizes[item.category];
      
      if (!currentSize) {
        // No current size, estimate based on age
        predictions[item.category] = this.estimateSizeByAge(child.age, item.category);
        predictions[item.category + '_confidence'] = 'low';
      } else {
        // Predict based on growth
        const sizeChange = this.calculateSizeChange(item.category, multiplier);
        predictions[item.category] = this.incrementSize(currentSize, sizeChange);
        predictions[item.category + '_confidence'] = multiplier > 0.5 ? 'high' : 'medium';
      }
      
      // Flag items that might still fit (more sophisticated logic)
      // If growth is minimal and item was recently purchased, it might still fit
      const monthsSinceLastUpdate = monthsSinceUpdate;
      const categoryGrowthRate = this.calculateSizeChange(item.category, multiplier);
      
      // Items that might still fit:
      // 1. Very slow growth (multiplier < 0.2)
      // 2. Items that grow slowly (hats, gloves) even with average growth
      // 3. Items purchased recently (within last 6 months) with minimal growth
      const slowGrowingCategories = ['hat', 'gloves'];
      const mightStillFit = 
        multiplier < 0.2 || 
        (slowGrowingCategories.includes(item.category) && multiplier < 0.5) ||
        (monthsSinceLastUpdate < 6 && categoryGrowthRate < 0.3);
      
      if (mightStillFit) {
        predictions[item.category + '_stillFits'] = true;
        predictions[item.category + '_confidence'] = 'low'; // Lower confidence when item might still fit
      }
    });
    
    return predictions;
  }

  estimateSizeByAge(age, category) {
    // Rough size estimation by age (European sizes)
    const ageSizeMap = {
      jacket: { 5: '110', 6: '116', 7: '122', 8: '128', 9: '134', 10: '140' },
      pants: { 5: '110', 6: '116', 7: '122', 8: '128', 9: '134', 10: '140' },
      boots: { 5: '28', 6: '30', 7: '32', 8: '34', 9: '36', 10: '38' },
      gloves: { 5: 'S', 6: 'S', 7: 'M', 8: 'M', 9: 'L', 10: 'L' },
      hat: { 5: 'S', 6: 'S', 7: 'M', 8: 'M', 9: 'L', 10: 'L' },
      baseLayer: { 5: '110', 6: '116', 7: '122', 8: '128', 9: '134', 10: '140' }
    };
    
    const map = ageSizeMap[category] || ageSizeMap.jacket;
    const closestAge = Math.round(age);
    return map[closestAge] || map[7] || 'M';
  }

  calculateSizeChange(category, growthMultiplier) {
    // Different categories grow at different rates
    const categoryMultipliers = {
      boots: 1.2, // Feet grow faster
      pants: 1.0,
      jacket: 0.9,
      baseLayer: 1.0,
      gloves: 0.5, // Hands grow slower
      hat: 0.3 // Head grows very slowly
    };
    
    return (categoryMultipliers[category] || 1.0) * growthMultiplier;
  }

  incrementSize(currentSize, sizeChange) {
    // Simple size increment logic
    // In production, use proper size charts
    if (typeof currentSize === 'string' && currentSize.match(/^\d+$/)) {
      // Numeric size (e.g., "110", "116")
      const num = parseInt(currentSize);
      const increment = Math.round(sizeChange);
      return String(num + (increment * 6)); // European sizes increment by 6
    } else if (['S', 'M', 'L', 'XL'].includes(currentSize)) {
      // Letter size
      const sizes = ['S', 'M', 'L', 'XL'];
      const currentIdx = sizes.indexOf(currentSize);
      const newIdx = Math.min(sizes.length - 1, currentIdx + Math.round(sizeChange));
      return sizes[newIdx];
    } else if (currentSize.match(/^\d+$/)) {
      // Shoe size
      const num = parseInt(currentSize);
      return String(num + Math.round(sizeChange * 2));
    }
    
    return currentSize;
  }

  async updateGrowthPattern(childId, actualSizes) {
    const child = await Child.findById(childId);
    if (!child) return;

    const previousSizes = child.currentSizes || {};
    const monthsSinceUpdate = child.growthPattern?.lastSizeUpdate 
      ? (new Date() - new Date(child.growthPattern.lastSizeUpdate)) / (1000 * 60 * 60 * 24 * 30)
      : 12;

    // Calculate growth rate based on size changes
    let totalChange = 0;
    let changes = 0;

    Object.keys(actualSizes).forEach(category => {
      if (previousSizes[category] && actualSizes[category]) {
        const change = this.sizeDifference(previousSizes[category], actualSizes[category]);
        if (change !== null) {
          totalChange += change;
          changes++;
        }
      }
    });

    const avgChange = changes > 0 ? totalChange / changes : 0;
    const annualizedChange = (avgChange / monthsSinceUpdate) * 12;

    // Determine growth rate
    let growthRate = 'average';
    if (annualizedChange > 1.5) growthRate = 'fast';
    else if (annualizedChange < 0.5) growthRate = 'slow';

    // Update child
    child.currentSizes = actualSizes;
    child.growthPattern = {
      growthRate,
      lastSizeUpdate: new Date()
    };

    await child.save();
  }

  sizeDifference(size1, size2) {
    // Calculate numeric difference between sizes
    if (size1.match(/^\d+$/) && size2.match(/^\d+$/)) {
      return parseInt(size2) - parseInt(size1);
    }
    const sizes = ['S', 'M', 'L', 'XL'];
    const idx1 = sizes.indexOf(size1);
    const idx2 = sizes.indexOf(size2);
    if (idx1 >= 0 && idx2 >= 0) {
      return idx2 - idx1;
    }
    return null;
  }
}

module.exports = new SizePredictor();

