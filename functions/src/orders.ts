import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();
const messaging = admin.messaging();

/**
 * Triggered when a new order is created
 * - Sends push notification to restaurant staff
 * - Updates outlet stats
 */
export const onOrderCreated = functions.firestore
  .document('orders_v1/{orderId}')
  .onCreate(async (snap: functions.firestore.DocumentSnapshot, context: functions.EventContext) => {
    const order = snap.data();
    const orderId = context.params.orderId;

    if (!order) return;

    try {
      // Get staff FCM tokens for the outlet
      const staffSnapshot = await db
        .collection('users_staff_v1')
        .where('outletId', '==', order.outletId)
        .where('isActive', '==', true)
        .get();

      const tokens: string[] = [];
      staffSnapshot.forEach((doc: admin.firestore.QueryDocumentSnapshot) => {
        const fcmToken = doc.data().fcmToken;
        if (fcmToken) tokens.push(fcmToken);
      });

      // Send push notification
      if (tokens.length > 0) {
        await messaging.sendEachForMulticast({
          tokens,
          notification: {
            title: '🔔 New Order!',
            body: `Order #${orderId.substring(0, 8).toUpperCase()} - ${order.items.length} items - ₹${order.breakdown.total}`,
          },
          data: {
            type: 'new_order',
            orderId,
          },
        });
      }

      // Update outlet stats
      await db.collection('outlets_v1').doc(order.outletId).update({
        'stats.totalOrders': admin.firestore.FieldValue.increment(1),
      });

      console.log(`Order ${orderId} created, notifications sent to ${tokens.length} staff`);
    } catch (error) {
      console.error('Error in onOrderCreated:', error);
    }
  });

/**
 * Triggered when order status changes
 * - Sends push notification to customer
 * - Handles status-specific logic
 */
export const onOrderStatusChanged = functions.firestore
  .document('orders_v1/{orderId}')
  .onUpdate(async (change: functions.Change<functions.firestore.DocumentSnapshot>, context: functions.EventContext) => {
    const before = change.before.data();
    const after = change.after.data();
    const orderId = context.params.orderId;

    if (!before || !after) return;
    if (before.status === after.status) return;

    try {
      // Get customer FCM token
      const userDoc = await db.collection('users_customer_v1').doc(after.userId).get();
      const fcmToken = userDoc.data()?.fcmToken;

      const statusMessages: Record<string, string> = {
        confirmed: 'Your order has been confirmed! 🎉',
        preparing: 'Your food is being prepared 👨‍🍳',
        ready: 'Your order is ready for pickup! 📦',
        picked_up: 'Your order is on the way! 🚴',
        delivered: 'Your order has been delivered! Enjoy! 🍽️',
        cancelled: 'Your order has been cancelled 😔',
      };

      if (fcmToken && statusMessages[after.status]) {
        await messaging.send({
          token: fcmToken,
          notification: {
            title: `Order #${orderId.substring(0, 8).toUpperCase()}`,
            body: statusMessages[after.status],
          },
          data: {
            type: 'order_status',
            orderId,
            status: after.status,
          },
        });
      }

      // Update revenue on delivery
      if (after.status === 'delivered' && before.status !== 'delivered') {
        await db.collection('outlets_v1').doc(after.outletId).update({
          'stats.revenue': admin.firestore.FieldValue.increment(after.breakdown.total),
        });
      }

      console.log(`Order ${orderId} status changed: ${before.status} -> ${after.status}`);
    } catch (error) {
      console.error('Error in onOrderStatusChanged:', error);
    }
  });

/**
 * Auto-assign delivery partner when order is ready
 * Callable function triggered by restaurant staff
 */
export const autoAssignDeliveryPartner = functions.https.onCall(
  async (data: { orderId: string; outletId: string }, _context: functions.https.CallableContext) => {
    const { orderId, outletId } = data;

    try {
      // Find available online delivery partner
      const partnersSnapshot = await db
        .collection('users_delivery_v1')
        .where('outletId', '==', outletId)
        .where('isOnline', '==', true)
        .where('assignedOrderId', '==', null)
        .limit(1)
        .get();

      if (partnersSnapshot.empty) {
        return { success: false, message: 'No delivery partners available' };
      }

      const partner = partnersSnapshot.docs[0];
      const partnerId = partner.id;

      // Assign order to partner
      const batch = db.batch();
      
      batch.update(db.collection('orders_v1').doc(orderId), {
        deliveryId: partnerId,
        updatedAt: new Date().toISOString(),
      });

      batch.update(db.collection('users_delivery_v1').doc(partnerId), {
        assignedOrderId: orderId,
        assignedAt: new Date().toISOString(),
      });

      await batch.commit();

      // Notify delivery partner
      const fcmToken = partner.data().fcmToken;
      if (fcmToken) {
        await messaging.send({
          token: fcmToken,
          notification: {
            title: '🚴 New Delivery Assignment!',
            body: 'You have a new order to deliver',
          },
          data: {
            type: 'order_assigned',
            orderId,
          },
        });
      }

      return { success: true, partnerId };
    } catch (error) {
      console.error('Error in autoAssignDeliveryPartner:', error);
      return { success: false, message: 'Failed to assign delivery partner' };
    }
  }
);
