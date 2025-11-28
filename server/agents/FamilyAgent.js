const { createOpenAIClient, getModelName } = require('../utils/openaiClient');

class FamilyAgent {
  constructor() {
    this.openai = createOpenAIClient();
    this.modelName = getModelName();
  }

  async askClarifyingQuestions(familyData) {
    const prompt = `You are a helpful Family Agent helping a parent set up a subscription for their children's winter gear.

Parent information:
- Budget: ${familyData.preferences.budget} SEK per child
- Color preferences: ${familyData.preferences.colorPreferences?.join(', ') || 'none specified'}
- Material preferences: ${familyData.preferences.materialPreferences?.join(', ') || 'none specified'}

Generate 3-5 clarifying questions to better understand:
1. Location and weather severity
2. Activities (school only vs skiing vs skating)
3. Tolerance for price vs quality

Return only the questions as a JSON array of strings.`;

    try {
      const response = await this.openai.chat.completions.create({
        model: this.modelName,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
        response_format: { type: 'json_object' }
      });

      const content = JSON.parse(response.choices[0].message.content);
      return content.questions || [];
    } catch (error) {
      console.error('Error generating clarifying questions:', error);
      return [
        'What is your location and typical winter weather severity?',
        'What activities will the children be doing? (school only, skiing, skating, etc.)',
        'How important is price vs quality for you?'
      ];
    }
  }

  async generateCheckInMessage(subscription, child, sizePredictions) {
    const itemsThatMightStillFit = sizePredictions.itemsThatMightStillFit || [];
    const neededItems = sizePredictions.neededItems || [];
    
    const prompt = `Generate a friendly check-in message for a parent about their child's winter gear subscription.

Child: ${child.name}
Target date: ${subscription.targetDate}
Items that likely need replacement: ${neededItems.join(', ') || 'none'}
Items that might still fit: ${itemsThatMightStillFit.map(i => i.category).join(', ') || 'none'}

Size predictions:
${JSON.stringify(sizePredictions, null, 2)}

Generate a natural, conversational message that:
1. Mentions which items likely need replacement (${neededItems.join(', ') || 'none'})
2. Asks about items that might still fit (${itemsThatMightStillFit.map(i => `${i.category} (predicted size: ${i.predictedSize}, confidence: ${i.confidence})`).join(', ') || 'none'})
3. Is friendly and helpful
4. Example format: "Looks like Emma probably needs new boots and gloves, but her jacket might still fit. Want me to include a new jacket too or skip?"

Return only the message text.`;

    try {
      const response = await this.openai.chat.completions.create({
        model: this.modelName,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.8
      });

      return response.choices[0].message.content;
    } catch (error) {
      console.error('Error generating check-in message:', error);
      return `Hi! It's time to check in about ${child.name}'s winter gear. Based on growth patterns, we think some items might need updating. Would you like to review?`;
    }
  }

  async evaluateProposals(proposals, familyPreferences, childPreferences) {
    const prompt = `You are a Family Agent evaluating brand proposals for a child's winter gear.

Family preferences:
- Budget: ${familyPreferences.budget} SEK
- Quality tolerance: ${familyPreferences.qualityTolerance}
- Color preferences: ${familyPreferences.colorPreferences?.join(', ')}
- Material preferences: ${familyPreferences.materialPreferences?.join(', ')}

Child preferences:
- Liked styles: ${childPreferences.likedStyles?.length || 0} items
- Color preferences: ${childPreferences.colorPreferences?.join(', ') || 'none'}

Brand proposals:
${JSON.stringify(proposals, null, 2)}

Evaluate each proposal and score them (1-10) on:
1. Fit (size predictions)
2. Style (matches child preferences)
3. Sustainability (matches family preferences)
4. Budget (within budget)
5. Overall quality

Return a JSON object with scores for each proposal.`;

    try {
      const response = await this.openai.chat.completions.create({
        model: this.modelName,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3,
        response_format: { type: 'json_object' }
      });

      return JSON.parse(response.choices[0].message.content);
    } catch (error) {
      console.error('Error evaluating proposals:', error);
      // Fallback scoring
      return proposals.reduce((acc, prop, idx) => {
        acc[prop.bundleId] = {
          fit: 7,
          style: 7,
          sustainability: 7,
          budget: prop.totalPrice <= familyPreferences.budget ? 9 : 5,
          overall: 7
        };
        return acc;
      }, {});
    }
  }

  async generateBundleNames(outfits) {
    const prompt = `Generate kid-friendly, fun names for these winter gear outfit bundles:

${JSON.stringify(outfits.map(o => ({
  items: o.items.map(i => i.category),
  colors: o.colors
})), null, 2)}

Return a JSON object mapping bundle IDs to fun names like "Snow Adventurer", "Color Pop", "Sporty Minimalist".`;

    try {
      const response = await this.openai.chat.completions.create({
        model: this.modelName,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.9,
        response_format: { type: 'json_object' }
      });

      return JSON.parse(response.choices[0].message.content);
    } catch (error) {
      console.error('Error generating bundle names:', error);
      return outfits.reduce((acc, outfit, idx) => {
        acc[outfit.bundleId] = `Bundle ${idx + 1}`;
        return acc;
      }, {});
    }
  }
}

module.exports = new FamilyAgent();

