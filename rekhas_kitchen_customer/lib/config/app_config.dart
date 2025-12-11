class AppConfig {
  // App Info
  static const String appName = "Rekha's Kitchen";
  static const String appVersion = "1.0.0";
  
  // Google Maps API Key
  static const String googleMapsApiKey = "AIzaSyDao7MoiTCUA_q6DKvCBIA8TLuGKDnCBBk";
  
  // Firebase Collections (Version 1)
  static const String usersCollection = "users_customer_v1";
  static const String ordersCollection = "orders_v1";
  static const String outletsCollection = "outlets_v1";
  static const String menuCategoriesCollection = "menu_categories_v1";
  static const String menuItemsCollection = "menu_items_v1";
  static const String cartCollection = "cart_v1";
  static const String walletTransactionsCollection = "wallet_transactions_v1";
  static const String couponsCollection = "coupons_v1";
  static const String reviewsCollection = "reviews_v1";
  static const String notificationPreferencesCollection = "user_notification_preferences_v1";
  
  // Loyalty & Referral
  static const int loyaltyOrdersRequired = 10;
  static const double loyaltyRewardAmount = 500.0;
  static const int referralOrdersRequired = 5;
  static const double referralRewardAmount = 500.0;
  
  // Order Status
  static const String orderStatusPending = "pending";
  static const String orderStatusConfirmed = "confirmed";
  static const String orderStatusPreparing = "preparing";
  static const String orderStatusReady = "ready";
  static const String orderStatusPickedUp = "picked_up";
  static const String orderStatusDelivered = "delivered";
  static const String orderStatusCancelled = "cancelled";
  
  // Payment Methods
  static const String paymentMethodCOD = "cod";
  static const String paymentMethodRazorpay = "razorpay";
  static const String paymentMethodWallet = "wallet";
  
  // Razorpay (for future)
  static const String razorpayKeyId = ""; // Add when ready
  static const String razorpayKeySecret = ""; // Add when ready
}
