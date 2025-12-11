import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();

const REFERRAL_REWARD_AMOUNT = 500; // ₹500 reward
const REFERRALS_FOR_REWARD = 5; // After 5 successful referrals

/**
 * Validate referral code and link referrer to new user
 */
export const validateReferralCode = functions.https.onCall(
  async (data: { referralCode: string; newUserId: string }, _context: functions.https.CallableContext) => {
    const { referralCode, newUserId } = data;

    if (!referralCode || !newUserId) {
      throw new functions.https.HttpsError('invalid-argument', 'Referral code and new user ID required');
    }

    try {
      // Find user with this referral code
      const referrerSnapshot = await db
        .collection('users_customer_v1')
        .where('referralCode', '==', referralCode.toUpperCase())
        .limit(1)
        .get();

      if (referrerSnapshot.empty) {
        return { success: false, message: 'Invalid referral code' };
      }

      const referrerDoc = referrerSnapshot.docs[0];
      const referrerId = referrerDoc.id;

      // Prevent self-referral
      if (referrerId === newUserId) {
        return { success: false, message: 'Cannot use your own referral code' };
      }

      // Check if new user already has a referrer
      const newUserDoc = await db.collection('users_customer_v1').doc(newUserId).get();
      if (newUserDoc.data()?.referredBy) {
        return { success: false, message: 'Referral code already applied' };
      }

      // Link referral
      const batch = db.batch();

      // Update new user with referrer info
      batch.update(db.collection('users_customer_v1').doc(newUserId), {
        referredBy: referrerId,
        referralCodeUsed: referralCode.toUpperCase(),
        referralAppliedAt: new Date().toISOString(),
      });

      // Create referral record
      const referralRef = db.collection('referrals_v1').doc();
      batch.set(referralRef, {
        referrerId,
        referredUserId: newUserId,
        referralCode: referralCode.toUpperCase(),
        status: 'pending', // Will become 'completed' after first order
        createdAt: new Date().toISOString(),
        version: 1,
      });

      await batch.commit();

      return {
        success: true,
        message: 'Referral code applied successfully!',
        referrerId,
      };
    } catch (error) {
      console.error('Error in validateReferralCode:', error);
      throw new functions.https.HttpsError('internal', 'Failed to validate referral code');
    }
  }
);

/**
 * Process referral reward when referred user completes first order
 */
export const processReferralReward = functions.firestore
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
      // Check if this user was referred and has pending referral
      const referralSnapshot = await db
        .collection('referrals_v1')
        .where('referredUserId', '==', userId)
        .where('status', '==', 'pending')
        .limit(1)
        .get();

      if (referralSnapshot.empty) {
        return; // No pending referral for this user
      }

      const referralDoc = referralSnapshot.docs[0];
      const referralData = referralDoc.data();
      const referrerId = referralData.referrerId;

      // Mark referral as completed
      await referralDoc.ref.update({
        status: 'completed',
        completedOrderId: orderId,
        completedAt: new Date().toISOString(),
      });

      // Update referrer's successful referral count
      const referrerRef = db.collection('users_customer_v1').doc(referrerId);
      const referrerDoc = await referrerRef.get();

      if (!referrerDoc.exists) {
        console.error(`Referrer ${referrerId} not found`);
        return;
      }

      const referrerData = referrerDoc.data()!;
      const newReferralCount = (referrerData.successfulReferrals || 0) + 1;
      const referralRewardsEarned = referrerData.referralRewardsEarned || 0;

      // Check if referrer qualifies for reward
      const expectedRewards = Math.floor(newReferralCount / REFERRALS_FOR_REWARD);
      const shouldReward = expectedRewards > referralRewardsEarned;

      const batch = db.batch();

      if (shouldReward) {
        // Award referral bonus
        const currentBalance = referrerData.walletBalance || 0;
        const newBalance = currentBalance + REFERRAL_REWARD_AMOUNT;

        batch.update(referrerRef, {
          successfulReferrals: newReferralCount,
          walletBalance: newBalance,
          referralRewardsEarned: expectedRewards,
          lastReferralRewardAt: new Date().toISOString(),
        });

        // Create wallet transaction
        const txnRef = db.collection('wallet_transactions_v1').doc();
        batch.set(txnRef, {
          userId: referrerId,
          type: 'credit',
          source: 'referral_reward',
          amount: REFERRAL_REWARD_AMOUNT,
          balanceAfter: newBalance,
          note: `Referral reward for ${newReferralCount} successful referrals`,
          createdAt: new Date().toISOString(),
          version: 1,
        });

        // Log referral event
        const eventRef = db.collection('referral_events_v1').doc();
        batch.set(eventRef, {
          referrerId,
          referredUserId: userId,
          type: 'reward_earned',
          successfulReferrals: newReferralCount,
          rewardAmount: REFERRAL_REWARD_AMOUNT,
          rewardNumber: expectedRewards,
          createdAt: new Date().toISOString(),
        });

        console.log(`Referral reward of ₹${REFERRAL_REWARD_AMOUNT} credited to user ${referrerId}`);
      } else {
        // Just update referral count
        batch.update(referrerRef, {
          successfulReferrals: newReferralCount,
        });
      }

      await batch.commit();
      console.log(`Referral completed: ${referrerId} referred ${userId}. Total referrals: ${newReferralCount}`);
    } catch (error) {
      console.error('Error in processReferralReward:', error);
    }
  });

/**
 * Generate unique referral code for new user
 */
export const generateReferralCode = functions.https.onCall(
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

      // Check if user already has a referral code
      if (userDoc.data()?.referralCode) {
        return {
          success: true,
          referralCode: userDoc.data()?.referralCode,
          message: 'Referral code already exists',
        };
      }

      // Generate unique code
      const generateCode = (): string => {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let code = 'RK'; // Prefix for Rekha's Kitchen
        for (let i = 0; i < 6; i++) {
          code += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return code;
      };

      let referralCode = generateCode();
      let attempts = 0;
      const maxAttempts = 10;

      // Ensure uniqueness
      while (attempts < maxAttempts) {
        const existing = await db
          .collection('users_customer_v1')
          .where('referralCode', '==', referralCode)
          .limit(1)
          .get();

        if (existing.empty) break;
        referralCode = generateCode();
        attempts++;
      }

      if (attempts >= maxAttempts) {
        throw new functions.https.HttpsError('internal', 'Failed to generate unique code');
      }

      // Save referral code
      await userRef.update({
        referralCode,
        referralCodeCreatedAt: new Date().toISOString(),
      });

      return {
        success: true,
        referralCode,
        message: 'Referral code generated successfully',
      };
    } catch (error) {
      console.error('Error in generateReferralCode:', error);
      throw new functions.https.HttpsError('internal', 'Failed to generate referral code');
    }
  }
);
