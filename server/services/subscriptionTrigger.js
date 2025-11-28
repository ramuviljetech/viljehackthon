const Subscription = require('../models/Subscription');
const Child = require('../models/Child');
const Family = require('../models/Family');
const sizePredictor = require('./sizePredictor');
const outfitGenerator = require('./outfitGenerator');
const familyAgent = require('../agents/FamilyAgent');
const { createBrandAgent } = require('../agents/BrandAgent');
const Order = require('../models/Order');

async function triggerSubscription(subscriptionId) {
  const subscription = await Subscription.findById(subscriptionId)
    .populate('familyId')
    .populate('childId');

  if (!subscription) {
    throw new Error('Subscription not found');
  }

  const family = subscription.familyId;
  const child = subscription.childId;

  // Predict sizes
  const sizePredictions = sizePredictor.predictSizes(child, subscription);

  // Separate items into needed vs might still fit
  const neededItems = [];
  const itemsThatMightStillFit = [];
  
  subscription.items.forEach(item => {
    if (sizePredictions[item.category + '_stillFits']) {
      itemsThatMightStillFit.push({
        ...item,
        predictedSize: sizePredictions[item.category],
        confidence: sizePredictions[item.category + '_confidence'] || 'low'
      });
    } else if (item.required !== false) {
      neededItems.push(item);
    }
  });

  // Generate check-in message with information about items that might still fit
  const checkInMessage = await familyAgent.generateCheckInMessage(
    subscription,
    child,
    {
      ...sizePredictions,
      itemsThatMightStillFit: itemsThatMightStillFit.map(item => ({
        category: item.category,
        predictedSize: item.predictedSize,
        confidence: item.confidence
      })),
      neededItems: neededItems.map(item => item.category)
    }
  );

  // Generate outfit proposals
  const requirements = {
    neededItems: neededItems.map(item => ({
      category: item.category,
      minWarmth: 3, // Default minimum warmth
      minWaterproof: 3 // Default minimum waterproof
    })),
    childPreferences: child.stylePreferences || {},
    familyPreferences: family.preferences,
    budget: family.preferences.budget,
    predictedSizes: sizePredictions
  };

  // Get proposals from multiple brands (simulated)
  const brandAgents = [
    createBrandAgent('hm-kids', 'H&M Kids'),
    createBrandAgent('zara-kids', 'Zara Kids'),
    createBrandAgent('decathlon', 'Decathlon'),
    createBrandAgent('patagonia', 'Patagonia'),
    createBrandAgent('kappahl', 'KappAhl')
  ];

  const allProposals = [];
  for (const agent of brandAgents) {
    try {
      const proposals = await agent.generateProposals(requirements);
      allProposals.push(...proposals);
    } catch (error) {
      console.error(`Error getting proposals from ${agent.brandName}:`, error);
    }
  }

  // Also use outfit generator for additional options
  const generatedOutfits = await outfitGenerator.generateOutfits(requirements);
  allProposals.push(...generatedOutfits);

  // Evaluate proposals
  const evaluations = await familyAgent.evaluateProposals(
    allProposals,
    family.preferences,
    child.stylePreferences || {}
  );

  // Filter out invalid bundles (no items or no price) and select top 3-5
  const validProposals = allProposals.filter(bundle => {
    const hasItems = bundle.items && bundle.items.length > 0;
    const hasPrice = bundle.totalPrice && bundle.totalPrice > 0;
    if (!hasItems || !hasPrice) {
      console.warn(`Filtering out invalid bundle: ${bundle.bundleId}, items: ${bundle.items?.length || 0}, price: ${bundle.totalPrice || 0}`);
    }
    return hasItems && hasPrice;
  });

  // Select top 3-5 bundles for kid selection
  const topBundles = validProposals
    .map(prop => ({
      ...prop,
      score: evaluations[prop.bundleId]?.overall || 5
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  if (topBundles.length === 0) {
    console.error('No valid bundles found! All proposals were invalid.');
    throw new Error('No valid outfit bundles could be generated. Please check product availability and try again.');
  }

  // Generate kid-friendly bundle names
  const bundleNames = await familyAgent.generateBundleNames(topBundles);
  topBundles.forEach(bundle => {
    bundle.name = bundleNames[bundle.bundleId] || bundle.bundleId;
  });

  // Update subscription status
  subscription.status = 'proposal_sent';
  subscription.lastTriggered = new Date();
  await subscription.save();

  // Filter out invalid bundles before creating order
  const validBundles = topBundles.filter(bundle => {
    const items = (bundle.items || []).filter(item => item && item.productId);
    const totalPrice = Number(bundle.totalPrice) || 0;
    const isValid = items.length > 0 && totalPrice > 0;
    
    if (!isValid) {
      console.error(`Filtering out invalid bundle: ${bundle.bundleId}`, {
        itemsCount: items.length,
        totalPrice: totalPrice,
        bundleItems: bundle.items?.length || 0
      });
    }
    
    return isValid;
  });

  if (validBundles.length === 0) {
    throw new Error('No valid bundles could be generated. Please ensure products are seeded in the database and match the subscription requirements.');
  }

  // Create order with proposals (pending child selection)
  const order = new Order({
    familyId: family._id,
    childId: child._id,
    subscriptionId: subscription._id,
    status: 'pending',
    brandProposals: validBundles.map(bundle => {
      // Ensure totalPrice is a number and validate
      const totalPrice = Number(bundle.totalPrice) || 0;
      const items = (bundle.items || []).filter(item => item && item.productId && Number(item.price) > 0);
      
      // Double-check validation
      if (items.length === 0 || totalPrice === 0) {
        console.error(`CRITICAL: Invalid bundle passed validation: ${bundle.bundleId}`, {
          itemsCount: items.length,
          totalPrice: totalPrice,
          rawItems: bundle.items?.map(i => ({ name: i.name, price: i.price, productId: i.productId }))
        });
      }
      
      return {
        brandId: bundle.brandId || 'mixed',
        brandName: bundle.brandName || 'Mixed Brands',
        bundleId: bundle.bundleId,
        name: bundle.name || `Bundle ${bundle.bundleId}`,
        totalPrice: totalPrice,
        items: items.map(item => ({
          productId: item.productId,
          category: item.category,
          name: item.name || item.category || 'Unknown Item',
          brandName: item.brandName || bundle.brandName || 'Unknown Brand',
          size: item.size || 'N/A',
          price: Number(item.price) || 0,
          image: item.image || item.images?.[0] || '',
          images: item.images || (item.image ? [item.image] : []),
          colors: item.colors || [],
          attributes: item.attributes || {}
        })),
        colors: bundle.colors || [],
        attributes: bundle.attributes || {},
        loyaltyRewards: bundle.loyaltyRewards || {
          points: 0,
          perks: []
        }
      };
    }),
    totalPrice: 0 // Will be set when child selects
  });

  await order.save();

  return {
    checkInMessage,
    sizePredictions,
    bundles: topBundles,
    orderId: order._id,
    itemsThatMightStillFit: itemsThatMightStillFit,
    neededItems: neededItems.map(item => item.category)
  };
}

module.exports = { triggerSubscription };

