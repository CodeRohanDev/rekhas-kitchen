import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();
const messaging = admin.messaging();

interface NotificationPayload {
  title: string;
  body: string;
  data?: Record<string, string>;
}

/**
 * Send push notification to a specific user
 */
export const sendNotificationToUser = functions.https.onCall(
  async (
    data: { userId: string; userType: 'customer' | 'staff' | 'delivery'; notification: NotificationPayload },
    _context: functions.https.CallableContext
  ) => {
    const { userId, userType, notification } = data;

    if (!userId || !notification) {
      throw new functions.https.HttpsError('invalid-argument', 'Missing required parameters');
    }

    try {
      const collectionMap = {
        customer: 'users_customer_v1',
        staff: 'users_staff_v1',
        delivery: 'users_delivery_v1',
      };

      const userDoc = await db.collection(collectionMap[userType]).doc(userId).get();
      const fcmToken = userDoc.data()?.fcmToken;

      if (!fcmToken) {
        return { success: false, message: 'User has no FCM token' };
      }

      await messaging.send({
        token: fcmToken,
        notification: {
          title: notification.title,
          body: notification.body,
        },
        data: notification.data || {},
      });

      // Log notification
      await db.collection('notification_logs_v1').add({
        userId,
        userType,
        title: notification.title,
        body: notification.body,
        data: notification.data || {},
        sentAt: new Date().toISOString(),
        status: 'sent',
      });

      return { success: true, message: 'Notification sent' };
    } catch (error) {
      console.error('Error sending notification:', error);
      throw new functions.https.HttpsError('internal', 'Failed to send notification');
    }
  }
);

/**
 * Send notification to all staff of an outlet
 */
export const notifyOutletStaff = functions.https.onCall(
  async (data: { outletId: string; notification: NotificationPayload }, _context: functions.https.CallableContext) => {
    const { outletId, notification } = data;

    if (!outletId || !notification) {
      throw new functions.https.HttpsError('invalid-argument', 'Missing required parameters');
    }

    try {
      const staffSnapshot = await db
        .collection('users_staff_v1')
        .where('outletId', '==', outletId)
        .where('isActive', '==', true)
        .get();

      const tokens: string[] = [];
      staffSnapshot.forEach((doc: admin.firestore.QueryDocumentSnapshot) => {
        const fcmToken = doc.data().fcmToken;
        if (fcmToken) tokens.push(fcmToken);
      });

      if (tokens.length === 0) {
        return { success: false, message: 'No staff with FCM tokens found' };
      }

      const response = await messaging.sendEachForMulticast({
        tokens,
        notification: {
          title: notification.title,
          body: notification.body,
        },
        data: notification.data || {},
      });

      return {
        success: true,
        successCount: response.successCount,
        failureCount: response.failureCount,
      };
    } catch (error) {
      console.error('Error notifying outlet staff:', error);
      throw new functions.https.HttpsError('internal', 'Failed to notify staff');
    }
  }
);

/**
 * Send notification to all online delivery partners of an outlet
 */
export const notifyDeliveryPartners = functions.https.onCall(
  async (data: { outletId: string; notification: NotificationPayload }, _context: functions.https.CallableContext) => {
    const { outletId, notification } = data;

    if (!outletId || !notification) {
      throw new functions.https.HttpsError('invalid-argument', 'Missing required parameters');
    }

    try {
      const partnersSnapshot = await db
        .collection('users_delivery_v1')
        .where('outletId', '==', outletId)
        .where('isOnline', '==', true)
        .get();

      const tokens: string[] = [];
      partnersSnapshot.forEach((doc: admin.firestore.QueryDocumentSnapshot) => {
        const fcmToken = doc.data().fcmToken;
        if (fcmToken) tokens.push(fcmToken);
      });

      if (tokens.length === 0) {
        return { success: false, message: 'No online delivery partners found' };
      }

      const response = await messaging.sendEachForMulticast({
        tokens,
        notification: {
          title: notification.title,
          body: notification.body,
        },
        data: notification.data || {},
      });

      return {
        success: true,
        successCount: response.successCount,
        failureCount: response.failureCount,
      };
    } catch (error) {
      console.error('Error notifying delivery partners:', error);
      throw new functions.https.HttpsError('internal', 'Failed to notify delivery partners');
    }
  }
);

/**
 * Store user's FCM token
 */
export const updateFcmToken = functions.https.onCall(
  async (
    data: { userId: string; userType: 'customer' | 'staff' | 'delivery'; fcmToken: string },
    _context: functions.https.CallableContext
  ) => {
    const { userId, userType, fcmToken } = data;

    if (!userId || !userType || !fcmToken) {
      throw new functions.https.HttpsError('invalid-argument', 'Missing required parameters');
    }

    try {
      const collectionMap = {
        customer: 'users_customer_v1',
        staff: 'users_staff_v1',
        delivery: 'users_delivery_v1',
      };

      await db.collection(collectionMap[userType]).doc(userId).update({
        fcmToken,
        fcmTokenUpdatedAt: new Date().toISOString(),
      });

      return { success: true };
    } catch (error) {
      console.error('Error updating FCM token:', error);
      throw new functions.https.HttpsError('internal', 'Failed to update FCM token');
    }
  }
);
