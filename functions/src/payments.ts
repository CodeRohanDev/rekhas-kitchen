import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();

interface RazorpayPayment {
  id: string;
  amount: number;
  notes?: { orderId?: string };
  error_code?: string;
  error_description?: string;
}

interface RazorpayRefund {
  id: string;
  amount: number;
  notes?: { orderId?: string };
}

/**
 * Razorpay webhook handler
 * Handles payment success/failure events
 */
export const razorpayWebhook = functions.https.onRequest(
  async (req: functions.https.Request, res: functions.Response) => {
    if (req.method !== 'POST') {
      res.status(405).send('Method Not Allowed');
      return;
    }

    try {
      const event = req.body;
      const eventType = event.event;

      console.log(`Razorpay webhook received: ${eventType}`);

      switch (eventType) {
        case 'payment.captured':
          await handlePaymentCaptured(event.payload.payment.entity);
          break;
        case 'payment.failed':
          await handlePaymentFailed(event.payload.payment.entity);
          break;
        case 'refund.processed':
          await handleRefundProcessed(event.payload.refund.entity);
          break;
        default:
          console.log(`Unhandled event type: ${eventType}`);
      }

      res.status(200).json({ received: true });
    } catch (error) {
      console.error('Error processing webhook:', error);
      res.status(500).json({ error: 'Webhook processing failed' });
    }
  }
);

async function handlePaymentCaptured(payment: RazorpayPayment) {
  const orderId = payment.notes?.orderId;
  if (!orderId) {
    console.error('No orderId in payment notes');
    return;
  }

  await db.collection('orders_v1').doc(orderId).update({
    'payment.status': 'paid',
    'payment.razorpayPaymentId': payment.id,
    'payment.paidAt': new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  // Log payment event
  await db.collection('payment_logs_v1').add({
    orderId,
    type: 'payment_captured',
    razorpayPaymentId: payment.id,
    amount: (payment.amount as number) / 100, // Convert paise to rupees
    createdAt: new Date().toISOString(),
  });

  console.log(`Payment captured for order ${orderId}`);
}

async function handlePaymentFailed(payment: RazorpayPayment) {
  const orderId = payment.notes?.orderId;
  if (!orderId) return;

  await db.collection('orders_v1').doc(orderId).update({
    'payment.status': 'failed',
    'payment.failureReason': payment.error_description || 'Payment failed',
    updatedAt: new Date().toISOString(),
  });

  await db.collection('payment_logs_v1').add({
    orderId,
    type: 'payment_failed',
    razorpayPaymentId: payment.id,
    errorCode: payment.error_code,
    errorDescription: payment.error_description,
    createdAt: new Date().toISOString(),
  });

  console.log(`Payment failed for order ${orderId}`);
}

async function handleRefundProcessed(refund: RazorpayRefund) {
  const orderId = refund.notes?.orderId;
  if (!orderId) return;

  await db.collection('orders_v1').doc(orderId).update({
    'payment.refundStatus': 'processed',
    'payment.razorpayRefundId': refund.id,
    'payment.refundedAt': new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  await db.collection('payment_logs_v1').add({
    orderId,
    type: 'refund_processed',
    razorpayRefundId: refund.id,
    amount: refund.amount / 100,
    createdAt: new Date().toISOString(),
  });

  console.log(`Refund processed for order ${orderId}`);
}

/**
 * Initiate refund for an order
 */
export const initiateRefund = functions.https.onCall(
  async (data: { orderId: string; amount?: number; reason?: string }, _context: functions.https.CallableContext) => {
    const { orderId, amount, reason } = data;

    if (!orderId) {
      throw new functions.https.HttpsError('invalid-argument', 'Order ID required');
    }

    try {
      const orderDoc = await db.collection('orders_v1').doc(orderId).get();
      
      if (!orderDoc.exists) {
        throw new functions.https.HttpsError('not-found', 'Order not found');
      }

      const order = orderDoc.data()!;
      const refundAmount = amount || order.breakdown.total;
      const userId = order.userId;

      // For wallet payments, credit back to wallet
      if (order.payment?.method === 'wallet') {
        const userRef = db.collection('users_customer_v1').doc(userId);
        const userDoc = await userRef.get();
        const currentBalance = userDoc.data()?.walletBalance || 0;
        const newBalance = currentBalance + refundAmount;

        const batch = db.batch();

        batch.update(userRef, {
          walletBalance: newBalance,
        });

        batch.update(orderDoc.ref, {
          status: 'cancelled',
          'payment.status': 'refunded',
          'payment.refundAmount': refundAmount,
          'payment.refundReason': reason || 'Order cancelled',
          'payment.refundedAt': new Date().toISOString(),
          cancellationReason: reason || 'Order cancelled',
          updatedAt: new Date().toISOString(),
        });

        const txnRef = db.collection('wallet_transactions_v1').doc();
        batch.set(txnRef, {
          userId,
          type: 'credit',
          source: 'refund',
          amount: refundAmount,
          balanceAfter: newBalance,
          note: `Refund for order ${orderId}`,
          orderId,
          createdAt: new Date().toISOString(),
          version: 1,
        });

        await batch.commit();

        return {
          success: true,
          refundMethod: 'wallet',
          amount: refundAmount,
          newBalance,
        };
      }

      // For online payments, mark for manual refund (Razorpay API integration needed)
      await orderDoc.ref.update({
        status: 'cancelled',
        'payment.refundStatus': 'pending',
        'payment.refundAmount': refundAmount,
        'payment.refundReason': reason || 'Order cancelled',
        'payment.refundInitiatedAt': new Date().toISOString(),
        cancellationReason: reason || 'Order cancelled',
        updatedAt: new Date().toISOString(),
      });

      return {
        success: true,
        refundMethod: 'razorpay',
        amount: refundAmount,
        status: 'pending',
        message: 'Refund initiated, will be processed within 5-7 business days',
      };
    } catch (error) {
      console.error('Error in initiateRefund:', error);
      throw new functions.https.HttpsError('internal', 'Failed to initiate refund');
    }
  }
);

/**
 * Calculate delivery partner payout
 */
export const calculateDeliveryPayout = functions.https.onCall(
  async (data: { deliveryPartnerId: string; startDate: string; endDate: string }, _context: functions.https.CallableContext) => {
    const { deliveryPartnerId, startDate, endDate } = data;

    if (!deliveryPartnerId || !startDate || !endDate) {
      throw new functions.https.HttpsError('invalid-argument', 'Missing required parameters');
    }

    try {
      // Get all delivered orders for this partner in date range
      const ordersSnapshot = await db
        .collection('orders_v1')
        .where('deliveryId', '==', deliveryPartnerId)
        .where('status', '==', 'delivered')
        .where('deliveredAt', '>=', startDate)
        .where('deliveredAt', '<=', endDate)
        .get();

      let totalDeliveries = 0;
      let totalEarnings = 0;
      let totalDistance = 0;
      const deliveryDetails: Array<{orderId: string; amount: number; distance: number; date: string}> = [];

      ordersSnapshot.forEach((doc: admin.firestore.QueryDocumentSnapshot) => {
        const order = doc.data();
        const deliveryFee = order.breakdown?.deliveryFee || 30; // Default ₹30 per delivery
        const distance = order.deliveryDistance || 0;

        totalDeliveries++;
        totalEarnings += deliveryFee;
        totalDistance += distance;

        deliveryDetails.push({
          orderId: doc.id,
          amount: deliveryFee,
          distance,
          date: order.deliveredAt,
        });
      });

      // Create payout record
      const payoutRef = db.collection('delivery_payouts_v1').doc();
      await payoutRef.set({
        deliveryPartnerId,
        startDate,
        endDate,
        totalDeliveries,
        totalEarnings,
        totalDistance,
        status: 'pending',
        createdAt: new Date().toISOString(),
      });

      return {
        success: true,
        payoutId: payoutRef.id,
        totalDeliveries,
        totalEarnings,
        totalDistance,
        avgEarningsPerDelivery: totalDeliveries > 0 ? totalEarnings / totalDeliveries : 0,
        deliveryDetails,
      };
    } catch (error) {
      console.error('Error in calculateDeliveryPayout:', error);
      throw new functions.https.HttpsError('internal', 'Failed to calculate payout');
    }
  }
);

/**
 * Process delivery partner payout
 */
export const processDeliveryPayout = functions.https.onCall(
  async (data: { payoutId: string; transactionId?: string }, _context: functions.https.CallableContext) => {
    const { payoutId, transactionId } = data;

    if (!payoutId) {
      throw new functions.https.HttpsError('invalid-argument', 'Payout ID required');
    }

    try {
      const payoutRef = db.collection('delivery_payouts_v1').doc(payoutId);
      const payoutDoc = await payoutRef.get();

      if (!payoutDoc.exists) {
        throw new functions.https.HttpsError('not-found', 'Payout not found');
      }

      const payout = payoutDoc.data()!;

      if (payout.status === 'completed') {
        throw new functions.https.HttpsError('failed-precondition', 'Payout already processed');
      }

      await payoutRef.update({
        status: 'completed',
        transactionId: transactionId || null,
        processedAt: new Date().toISOString(),
      });

      // Update delivery partner's total earnings
      await db.collection('users_delivery_v1').doc(payout.deliveryPartnerId).update({
        totalEarnings: admin.firestore.FieldValue.increment(payout.totalEarnings),
        lastPayoutAt: new Date().toISOString(),
      });

      return {
        success: true,
        message: 'Payout processed successfully',
        amount: payout.totalEarnings,
      };
    } catch (error) {
      console.error('Error in processDeliveryPayout:', error);
      throw new functions.https.HttpsError('internal', 'Failed to process payout');
    }
  }
);
