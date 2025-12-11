/**
 * Rekha's Kitchen - Cloud Functions
 * 
 * This file exports all cloud functions for the application.
 */

// Order automation
export { onOrderCreated, onOrderStatusChanged, autoAssignDeliveryPartner } from './orders';

// Wallet system
export { creditWallet, debitWallet, processRefund, getWalletDetails } from './wallet';

// Loyalty program
export { checkLoyaltyReward, onOrderDelivered } from './loyalty';

// Referral program
export { validateReferralCode, processReferralReward, generateReferralCode } from './referral';

// Payment & refunds
export { razorpayWebhook, initiateRefund, calculateDeliveryPayout, processDeliveryPayout } from './payments';

// Push notifications
export { sendNotificationToUser, notifyOutletStaff, notifyDeliveryPartners, updateFcmToken } from './notifications';

// Utilities
export { cleanupExpiredCarts, updateSearchIndex, detectFraudulentOrders, aggregateDailyStats } from './utilities';
