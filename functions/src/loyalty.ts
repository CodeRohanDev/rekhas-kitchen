import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();

const LOYALTY_REWARD_AMOUNT = 500; // ₹500 reward
const ORDERS_FOR_REWARD = 10; // After 10 completed orders

/**
 * Check if user qualifies for loyalty reward
 * Called after order delivery
 */
export const checkLoyaltyReward = functions.https.onCall(
  async (data: { userId: string }, _context: functions.https.CallableContext) => {
    const { userId } = data;

    if (!userId) {
      throw new functions.https.HttpsError('invalid-argument', 'User ID required');
    }

    try {
      const userRef = db.collection('users_customer_v1').doc(userId);
      const userDoc = await userRef.get();

      if (!userDoc.exists) {
        throw new functions.https.HttpsError('not-found', 'User not found');
      }

      const userData = userDoc.data()!;
      const completedOrders = userData.completedOrdersCount || 0;
      const loyaltyRewardsEarned = userData.loyaltyRewardsEarned || 0;

      // Check if eligible for new reward
      const expectedRewards = Math.floor(completedOrders / ORDERS_FOR_REWARD);
      
      if (expectedRewards > loyaltyRewardsEarned) {
        // User qualifies for a new reward!
        const currentBalance = userData.walletBalance || 0;
        const newBalance = currentBalance + LOYALTY_REWARD_AMOUNT;

        const batch = db.batch();

        // Update user wallet and loyalty count
        batch.update(userRef, {
          walletBalance: newBalance,
          loyaltyRewardsEarned: expectedRewards,
          lastLoyaltyRewardAt: new Date().toISOString(),
        });

        // Create wallet transaction
        const txnRef = db.collection('wallet_transactions_v1').doc();
        batch.set(txnRef, {
          userId,
          type: 'credit',
          source: 'loyalty_reward',
          amount: LOYALTY_REWARD_AMOUNT,
          balanceAfter: newBalance,
          note: `Loyalty reward for completing ${completedOrders} orders`,
          createdAt: new Date().toISOString(),
          version: 1,
        });

        // Log loyalty event
        const eventRef = db.collection('loyalty_events_v1').doc();
        batch.set(eventRef, {
          userId,
          type: 'reward_earned',
          ordersCompleted: completedOrders,
          rewardAmount: LOYALTY_REWARD_AMOUNT,
          rewardNumber: expectedRewards,
          createdAt: new Date().toISOString(),
        });

        await batch.commit();

        return {
          success: true,
          rewarded: true,
          amount: LOYALTY_REWARD_AMOUNT,
          newBalance,
          message: `Congratulations! You earned ₹${LOYALTY_REWARD_AMOUNT} for completing ${completedOrders} orders!`,
        };
      }

      // Calculate progress to next reward
      const ordersToNextReward = ORDERS_FOR_REWARD - (completedOrders % ORDERS_FOR_REWARD);

      return {
        success: true,
        rewarded: false,
        completedOrders,
        ordersToNextReward,
        message: `Complete ${ordersToNextReward} more orders to earn ₹${LOYALTY_REWARD_AMOUNT}!`,
      };
    } catch (error) {
      console.error('Error in checkLoyaltyReward:', error);
      throw new functions.https.HttpsError('internal', 'Failed to check loyalty reward');
    }
  }
);

/**
 * Triggered when order is delivered
 * Updates completed orders count and checks for loyalty reward
 */
export const onOrderDelivered = functions.firestore
  .document('orders_v1/{orderId}')
  .onUpdate(async (change: functions.Change<functions.firestore.DocumentSnapshot>, context: functions.EventContext) => {
    const before = change.before.data();
    const after = change.after.data();

    if (!before || !after) return;

    // Only process when status changes to 'delivered'
    if (before.status === after.status || after.status !== 'delivered') {
      return;
    }

    const userId = after.userId;
    const orderId = context.params.orderId;

    try {
      const userRef = db.collection('users_customer_v1').doc(userId);
      const userDoc = await userRef.get();

      if (!userDoc.exists) {
        console.error(`User ${userId} not found for order ${orderId}`);
        return;
      }

      const userData = userDoc.data()!;
      const newCompletedCount = (userData.completedOrdersCount || 0) + 1;
      const loyaltyRewardsEarned = userData.loyaltyRewardsEarned || 0;

      // Check if this delivery triggers a loyalty reward
      const expectedRewards = Math.floor(newCompletedCount / ORDERS_FOR_REWARD);
      const shouldReward = expectedRewards > loyaltyRewardsEarned;

      const batch = db.batch();

      if (shouldReward) {
        // Award loyalty bonus
        const currentBalance = userData.walletBalance || 0;
        const newBalance = currentBalance + LOYALTY_REWARD_AMOUNT;

        batch.update(userRef, {
          completedOrdersCount: newCompletedCount,
          walletBalance: newBalance,
          loyaltyRewardsEarned: expectedRewards,
          lastLoyaltyRewardAt: new Date().toISOString(),
        });

        // Create wallet transaction
        const txnRef = db.collection('wallet_transactions_v1').doc();
        batch.set(txnRef, {
          userId,
          type: 'credit',
          source: 'loyalty_reward',
          amount: LOYALTY_REWARD_AMOUNT,
          balanceAfter: newBalance,
          note: `Loyalty reward for completing ${newCompletedCount} orders`,
          orderId,
          createdAt: new Date().toISOString(),
          version: 1,
        });

        // Log loyalty event
        const eventRef = db.collection('loyalty_events_v1').doc();
        batch.set(eventRef, {
          userId,
          type: 'reward_earned',
          ordersCompleted: newCompletedCount,
          rewardAmount: LOYALTY_REWARD_AMOUNT,
          rewardNumber: expectedRewards,
          orderId,
          createdAt: new Date().toISOString(),
        });

        console.log(`Loyalty reward of ₹${LOYALTY_REWARD_AMOUNT} credited to user ${userId}`);
      } else {
        // Just update completed orders count
        batch.update(userRef, {
          completedOrdersCount: newCompletedCount,
        });
      }

      await batch.commit();
      console.log(`Order ${orderId} delivered. User ${userId} now has ${newCompletedCount} completed orders.`);
    } catch (error) {
      console.error('Error in onOrderDelivered:', error);
    }
  });
