import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();

interface WalletTransactionData {
  userId: string;
  amount: number;
  source?: string;
  note?: string;
  orderId?: string;
}

interface RefundData {
  orderId: string;
  userId: string;
  amount: number;
  reason?: string;
}

/**
 * Credit wallet - Add money to user's wallet
 */
export const creditWallet = functions.https.onCall(
  async (data: WalletTransactionData, _context: functions.https.CallableContext) => {
    const { userId, amount, source, note, orderId } = data;

    if (!userId || !amount || amount <= 0) {
      throw new functions.https.HttpsError('invalid-argument', 'Invalid parameters');
    }

    try {
      const userRef = db.collection('users_customer_v1').doc(userId);
      const userDoc = await userRef.get();

      if (!userDoc.exists) {
        throw new functions.https.HttpsError('not-found', 'User not found');
      }

      const currentBalance = userDoc.data()?.walletBalance || 0;
      const newBalance = currentBalance + amount;

      // Create transaction record
      const txnRef = db.collection('wallet_transactions_v1').doc();
      
      const batch = db.batch();
      
      batch.update(userRef, {
        walletBalance: newBalance,
        walletTransactionsCount: admin.firestore.FieldValue.increment(1),
      });

      batch.set(txnRef, {
        userId,
        type: 'credit',
        source: source || 'manual',
        amount,
        balanceAfter: newBalance,
        note: note || '',
        orderId: orderId || null,
        createdAt: new Date().toISOString(),
        version: 1,
      });

      await batch.commit();

      return { success: true, newBalance, transactionId: txnRef.id };
    } catch (error) {
      console.error('Error in creditWallet:', error);
      throw new functions.https.HttpsError('internal', 'Failed to credit wallet');
    }
  }
);

/**
 * Debit wallet - Deduct money from user's wallet
 */
export const debitWallet = functions.https.onCall(
  async (data: WalletTransactionData, _context: functions.https.CallableContext) => {
    const { userId, amount, source, note, orderId } = data;

    if (!userId || !amount || amount <= 0) {
      throw new functions.https.HttpsError('invalid-argument', 'Invalid parameters');
    }

    try {
      const userRef = db.collection('users_customer_v1').doc(userId);
      const userDoc = await userRef.get();

      if (!userDoc.exists) {
        throw new functions.https.HttpsError('not-found', 'User not found');
      }

      const currentBalance = userDoc.data()?.walletBalance || 0;

      if (currentBalance < amount) {
        throw new functions.https.HttpsError('failed-precondition', 'Insufficient balance');
      }

      const newBalance = currentBalance - amount;

      // Create transaction record
      const txnRef = db.collection('wallet_transactions_v1').doc();
      
      const batch = db.batch();
      
      batch.update(userRef, {
        walletBalance: newBalance,
        walletTransactionsCount: admin.firestore.FieldValue.increment(1),
      });

      batch.set(txnRef, {
        userId,
        type: 'debit',
        source: source || 'order_payment',
        amount,
        balanceAfter: newBalance,
        note: note || '',
        orderId: orderId || null,
        createdAt: new Date().toISOString(),
        version: 1,
      });

      await batch.commit();

      return { success: true, newBalance, transactionId: txnRef.id };
    } catch (error) {
      console.error('Error in debitWallet:', error);
      throw new functions.https.HttpsError('internal', 'Failed to debit wallet');
    }
  }
);

/**
 * Process refund - Credit refund amount to wallet
 */
export const processRefund = functions.https.onCall(
  async (data: RefundData, _context: functions.https.CallableContext) => {
    const { orderId, userId, amount, reason } = data;

    if (!orderId || !userId || !amount) {
      throw new functions.https.HttpsError('invalid-argument', 'Invalid parameters');
    }

    try {
      // Update order status
      await db.collection('orders_v1').doc(orderId).update({
        'payment.status': 'refunded',
        cancellationReason: reason || 'Refund processed',
        updatedAt: new Date().toISOString(),
      });

      // Credit wallet
      const userRef = db.collection('users_customer_v1').doc(userId);
      const userDoc = await userRef.get();
      const currentBalance = userDoc.data()?.walletBalance || 0;
      const newBalance = currentBalance + amount;

      const txnRef = db.collection('wallet_transactions_v1').doc();
      
      const batch = db.batch();
      
      batch.update(userRef, {
        walletBalance: newBalance,
        walletTransactionsCount: admin.firestore.FieldValue.increment(1),
      });

      batch.set(txnRef, {
        userId,
        type: 'credit',
        source: 'refund',
        amount,
        balanceAfter: newBalance,
        note: `Refund for order ${orderId}`,
        orderId,
        createdAt: new Date().toISOString(),
        version: 1,
      });

      await batch.commit();

      return { success: true, newBalance };
    } catch (error) {
      console.error('Error in processRefund:', error);
      throw new functions.https.HttpsError('internal', 'Failed to process refund');
    }
  }
);

/**
 * Get wallet balance and recent transactions
 */
export const getWalletDetails = functions.https.onCall(
  async (data: { userId: string }, _context: functions.https.CallableContext) => {
    const { userId } = data;

    if (!userId) {
      throw new functions.https.HttpsError('invalid-argument', 'User ID required');
    }

    try {
      const userDoc = await db.collection('users_customer_v1').doc(userId).get();

      if (!userDoc.exists) {
        throw new functions.https.HttpsError('not-found', 'User not found');
      }

      const balance = userDoc.data()?.walletBalance || 0;

      // Get recent transactions
      const transactionsSnapshot = await db
        .collection('wallet_transactions_v1')
        .where('userId', '==', userId)
        .orderBy('createdAt', 'desc')
        .limit(20)
        .get();

      const transactions = transactionsSnapshot.docs.map((doc: admin.firestore.QueryDocumentSnapshot) => ({
        id: doc.id,
        ...doc.data(),
      }));

      return {
        success: true,
        balance,
        transactions,
      };
    } catch (error) {
      console.error('Error in getWalletDetails:', error);
      throw new functions.https.HttpsError('internal', 'Failed to get wallet details');
    }
  }
);
