const cron = require('node-cron');
const Subscription = require('../models/Subscription');
const { triggerSubscription } = require('./subscriptionTrigger');

class Scheduler {
  initialize() {
    // Check for subscriptions that need triggering every day at 9 AM
    cron.schedule('0 9 * * *', async () => {
      console.log('Running daily subscription check...');
      await this.checkSubscriptions();
    });

    console.log('Scheduler initialized');
  }

  async checkSubscriptions() {
    try {
      const now = new Date();
      const fourWeeksInMs = 4 * 7 * 24 * 60 * 60 * 1000;
      
      // Calculate the window: subscriptions that are 4 weeks before their target date
      // We want to trigger when: targetDate - 4 weeks <= now <= targetDate
      const fourWeeksBefore = new Date(now.getTime() + fourWeeksInMs);
      const oneWeekAfter = new Date(now.getTime() + fourWeeksInMs + 7 * 24 * 60 * 60 * 1000);

      // Find subscriptions that should be triggered (4 weeks before target date)
      const subscriptions = await Subscription.find({
        status: 'active',
        targetDate: {
          $gte: fourWeeksBefore, // Target date is at least 4 weeks away
          $lte: oneWeekAfter     // But not more than 5 weeks away (1 week window)
        },
        $or: [
          { lastTriggered: { $exists: false } },
          { lastTriggered: { $lt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) } } // Not triggered in last week
        ]
      }).populate('familyId childId');

      console.log(`Found ${subscriptions.length} subscriptions to check (target dates between ${fourWeeksBefore.toISOString()} and ${oneWeekAfter.toISOString()})`);

      for (const subscription of subscriptions) {
        try {
          await triggerSubscription(subscription._id);
        } catch (error) {
          console.error(`Error triggering subscription ${subscription._id}:`, error);
        }
      }
    } catch (error) {
      console.error('Error in subscription check:', error);
    }
  }
}

module.exports = new Scheduler();

