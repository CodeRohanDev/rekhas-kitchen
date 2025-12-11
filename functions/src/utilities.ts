import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();

const CART_EXPIRY_HOURS = 24; // Carts expire after 24 hours

/**
 * Scheduled function to cleanup expired carts
 * Runs every hour
 */
export const cleanupExpiredCarts = functions.pubsub
  .schedule('every 1 hours')
  .onRun(async (_context: functions.EventContext) => {
    const expiryTime = new Date();
    expiryTime.setHours(expiryTime.getHours() - CART_EXPIRY_HOURS);

    try {
      const expiredCartsSnapshot = await db
        .collection('carts_v1')
        .where('updatedAt', '<', expiryTime.toISOString())
        .limit(500) // Process in batches
        .get();

      if (expiredCartsSnapshot.empty) {
        console.log('No expired carts to cleanup');
        return null;
      }

      const batch = db.batch();
      let count = 0;

      expiredCartsSnapshot.forEach((doc: admin.firestore.QueryDocumentSnapshot) => {
        batch.delete(doc.ref);
        count++;
      });

      await batch.commit();
      console.log(`Cleaned up ${count} expired carts`);

      return null;
    } catch (error) {
      console.error('Error in cleanupExpiredCarts:', error);
      return null;
    }
  });

/**
 * Update search index for menu items
 * Creates searchable keywords from item names
 */
export const updateSearchIndex = functions.firestore
  .document('menu_items_v1/{itemId}')
  .onWrite(async (change: functions.Change<functions.firestore.DocumentSnapshot>, context: functions.EventContext) => {
    const itemId = context.params.itemId;

    // Handle deletion
    if (!change.after.exists) {
      console.log(`Menu item ${itemId} deleted, no index update needed`);
      return;
    }

    const data = change.after.data();
    if (!data) return;

    try {
      // Generate search keywords from name
      const name = (data.name || '').toLowerCase();
      const description = (data.description || '').toLowerCase();
      const category = (data.category || '').toLowerCase();

      // Create keyword array for search
      const keywords: string[] = [];

      // Add full words
      const words = `${name} ${description} ${category}`.split(/\s+/);
      words.forEach((word) => {
        if (word.length > 2) {
          keywords.push(word);
        }
      });

      // Add prefixes for autocomplete
      const nameWords = name.split(/\s+/);
      nameWords.forEach((word: string) => {
        for (let i = 1; i <= word.length; i++) {
          keywords.push(word.substring(0, i));
        }
      });

      // Remove duplicates
      const uniqueKeywords = [...new Set(keywords)];

      // Update document with search keywords
      await change.after.ref.update({
        searchKeywords: uniqueKeywords,
        searchUpdatedAt: new Date().toISOString(),
      });

      console.log(`Updated search index for menu item ${itemId} with ${uniqueKeywords.length} keywords`);
    } catch (error) {
      console.error('Error in updateSearchIndex:', error);
    }
  });

/**
 * Fraud detection - Flag suspicious orders
 */
export const detectFraudulentOrders = functions.firestore
  .document('orders_v1/{orderId}')
  .onCreate(async (snap: functions.firestore.DocumentSnapshot, context: functions.EventContext) => {
    const order = snap.data();
    const orderId = context.params.orderId;

    if (!order) return;

    const flags: string[] = [];

    try {
      const userId = order.userId;
      const userRef = db.collection('users_customer_v1').doc(userId);
      const userDoc = await userRef.get();
      const userData = userDoc.data();

      // Check 1: New account with high-value order
      if (userData) {
        const accountAge = Date.now() - new Date(userData.createdAt).getTime();
        const accountAgeDays = accountAge / (1000 * 60 * 60 * 24);
        
        if (accountAgeDays < 1 && order.breakdown.total > 2000) {
          flags.push('new_account_high_value');
        }
      }

      // Check 2: Multiple orders in short time
      const recentOrdersSnapshot = await db
        .collection('orders_v1')
        .where('userId', '==', userId)
        .where('createdAt', '>', new Date(Date.now() - 3600000).toISOString()) // Last hour
        .get();

      if (recentOrdersSnapshot.size > 5) {
        flags.push('multiple_orders_short_time');
      }

      // Check 3: Unusual delivery distance
      if (order.deliveryDistance && order.deliveryDistance > 15) {
        flags.push('unusual_delivery_distance');
      }

      // Check 4: Large wallet usage on new account
      if (userData) {
        const accountAge = Date.now() - new Date(userData.createdAt).getTime();
        const accountAgeDays = accountAge / (1000 * 60 * 60 * 24);
        
        if (accountAgeDays < 7 && order.payment?.walletUsed > 500) {
          flags.push('new_account_wallet_abuse');
        }
      }

      // If any flags, mark order for review
      if (flags.length > 0) {
        await snap.ref.update({
          fraudFlags: flags,
          requiresReview: true,
          flaggedAt: new Date().toISOString(),
        });

        // Log fraud event
        await db.collection('fraud_logs_v1').add({
          orderId,
          userId,
          flags,
          orderTotal: order.breakdown.total,
          createdAt: new Date().toISOString(),
        });

        console.log(`Order ${orderId} flagged for review: ${flags.join(', ')}`);
      }
    } catch (error) {
      console.error('Error in detectFraudulentOrders:', error);
    }
  });

/**
 * Daily stats aggregation
 * Runs at midnight
 */
export const aggregateDailyStats = functions.pubsub
  .schedule('0 0 * * *')
  .timeZone('Asia/Kolkata')
  .onRun(async (_context: functions.EventContext) => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const dateStr = yesterday.toISOString().split('T')[0];

    try {
      // Get all outlets
      const outletsSnapshot = await db.collection('outlets_v1').get();

      for (const outletDoc of outletsSnapshot.docs) {
        const outletId = outletDoc.id;

        // Get orders for this outlet from yesterday
        const startOfDay = new Date(dateStr);
        const endOfDay = new Date(dateStr);
        endOfDay.setDate(endOfDay.getDate() + 1);

        const ordersSnapshot = await db
          .collection('orders_v1')
          .where('outletId', '==', outletId)
          .where('createdAt', '>=', startOfDay.toISOString())
          .where('createdAt', '<', endOfDay.toISOString())
          .get();

        let totalOrders = 0;
        let totalRevenue = 0;
        let deliveredOrders = 0;
        let cancelledOrders = 0;

        ordersSnapshot.forEach((doc: admin.firestore.QueryDocumentSnapshot) => {
          const order = doc.data();
          totalOrders++;
          
          if (order.status === 'delivered') {
            deliveredOrders++;
            totalRevenue += order.breakdown.total;
          } else if (order.status === 'cancelled') {
            cancelledOrders++;
          }
        });

        // Save daily stats
        await db.collection('daily_stats_v1').doc(`${outletId}_${dateStr}`).set({
          outletId,
          date: dateStr,
          totalOrders,
          deliveredOrders,
          cancelledOrders,
          totalRevenue,
          avgOrderValue: deliveredOrders > 0 ? totalRevenue / deliveredOrders : 0,
          createdAt: new Date().toISOString(),
        });
      }

      console.log(`Daily stats aggregated for ${dateStr}`);
      return null;
    } catch (error) {
      console.error('Error in aggregateDailyStats:', error);
      return null;
    }
  });
