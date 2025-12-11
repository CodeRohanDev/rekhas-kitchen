All modules follow version control:
moduleName_v1 / moduleName_v2 / ...


//----------------------------------------------------------------------------------------------------//


1. USERS – CUSTOMER (user_customer_v1)

users_customer_v1/{userId}
  name
  phone
  email
  profileImage
  fcmToken
  createdAt
  lastLogin
  lastOrderAt              // For inactive user cleanup
  defaultAddressId

  // Security & Fraud Prevention
  accountStatus: "active" | "blocked" | "suspended"
  isBlocked: false
  lastPasswordChange
  deviceInfo: {
    deviceId,
    platform,
    appVersion
  }

  // Wallet
  walletBalance            // ₹ amount
  walletTransactionsCount  // For performance
  loyaltyPoints            // optional

  // Loyalty System
  totalOrdersCompleted
  loyaltyEligibleOrders    // resets after every 10
  loyaltyRewardsClaimed    // count

  // Referral System
  referralCode
  referredBy
  successfulReferrals
  referralRewardsClaimed

  addresses: [
    {
      addressId,
      label,
      fullAddress,
      lat,
      lng,
      landmark
    }
  ]

  stats: {
    totalOrders,
    cancelledOrders,
    avgRating
  }

  version: 1

// INDEXES:
// - phone (for login lookup)
// - accountStatus (for filtering blocked users)
// - lastOrderAt (for inactive user queries)


//----------------------------------------------------------------------------------------------------//


2. WALLET TRANSACTIONS

wallet_transactions_v1/{txnId}
  userId
  type: "credit" | "debit"
  source: "loyalty" | "referral" | "refund" | "manual" | "order_payment"
  amount
  balanceAfter
  note
  orderId               // optional reference
  createdAt
  version: 1

// INDEXES:
// - userId + createdAt (composite, for user transaction history)
// - orderId (for order-related lookups)


//----------------------------------------------------------------------------------------------------//


3. LOYALTY PROGRAM LOGIC

loyalty_events_v1/{eventId}
  userId
  rewardAmount
  ordersRequired: 10
  currentOrderCount   // at the time
  description: "Reward for completing 10 orders"
  creditedAt
  orderIdTrigger
  version: 1


//----------------------------------------------------------------------------------------------------//


4. REFERRAL PROGRAM

referrals_v1/{referralId}
  referrerId
  referredUserId
  status: "pending" | "completed" | "rewarded"
  orderIdTrigger        // ID of order placed by referred user
  referredUserOrdered   // boolean
  createdAt
  rewardGivenAt
  version: 1


//----------------------------------------------------------------------------------------------------//


5. DELIVERY USERS

users_delivery_v1/{deliveryId}
  name
  phone
  isOnline
  vehicleType
  vehicleNumber
  outletId
  assignedOrderId
  assignedAt               // Timestamp when order was assigned
  totalDeliveries
  rating
  fcmToken
  createdAt
  version: 1


//----------------------------------------------------------------------------------------------------//


6. STAFF USERS

users_staff_v1/{staffId}
  name
  phone
  role: "manager" | "chef" | "packer"
  outletId
  permissions: {
    manageOrders,
    updateStatus,
    manageInventory
  }
  fcmToken
  createdAt
  version: 1


//----------------------------------------------------------------------------------------------------//


7. ADMIN USERS

users_admin_v1/{adminId}
  name
  phone
  role: "owner" | "superadmin"
  permissions: {
    manageOutlets,
    manageStaff,
    viewAnalytics,
    fullAccess
  }
  createdAt
  version: 1


//----------------------------------------------------------------------------------------------------//


8. OUTLETS

outlets_v1/{outletId}
  name
  address
  lat
  lng
  city
  pincode
  status
  isAcceptingOrders        // For temporary closures (power cut, staff shortage, etc.)
  openTime
  closeTime
  deliveryRadiusKm
  gstNumber
  imageUrl

  stats: {
    totalOrders,
    revenue,
    ratings
  }

  version: 1


//----------------------------------------------------------------------------------------------------//


9. MENU

menu_categories_v1/{categoryId}
  outletId
  name
  isActive
  sortOrder
  version: 1



menu_items_v1/{itemId}
  outletId
  categoryId
  name
  description
  price
  oldPrice
  imageUrl
  veg
  tags:[]
  isAvailable
  preparationTimeMinutes   // Estimated prep time
  inventoryCount           // null = unlimited, 0 = out of stock

  stats: {
    rating,
    ratingCount,
    orderedCount
  }

  version: 1

// INDEXES:
// - outletId + categoryId (composite, for menu listing)
// - outletId + isAvailable (for available items query)


//----------------------------------------------------------------------------------------------------//


10. ORDERS

orders_v1/{orderId}
  userId
  outletId
  outletName               // Denormalized for performance
  deliveryId
  staffId
  payment: {
    method: "cod" | "razorpay" | "wallet",
    status: "pending" | "completed" | "failed" | "refunded",
    transactionId,
    razorpayOrderId,       // For Razorpay integration
    razorpayPaymentId
  }
  status: "pending" | "confirmed" | "preparing" | "ready" | "picked_up" | "delivered" | "cancelled"
  createdAt
  updatedAt
  deliveryOTP
  expectedDeliveryTime
  preparationTime          // Estimated time in minutes
  actualDeliveryTime       // Actual timestamp when delivered
  cancellationReason       // Reference to order_cancellations_v1
  cancellationRefId

  breakdown: {
    subtotal,
    deliveryFee,
    gst,
    discount,
    walletUsed,
    total
  }

  deliveryAddress: {
    lat, lng, fullAddress
  }

  items: [
    { itemId, name, qty, price, customizations }
  ]

  version: 1

// INDEXES:
// - userId + createdAt (composite, for user order history)
// - outletId + status (for outlet order management)
// - status + createdAt (for active orders dashboard)
// - deliveryId (for delivery partner orders)



Timeline:

orders_v1/{orderId}/timeline_v1/{logId}
  status
  message
  time
  version: 1


//----------------------------------------------------------------------------------------------------//


11. COUPONS

coupons_v1/{couponId}
  code
  type
  value
  maxDiscount
  minOrder
  expiry
  isActive
  allowedUsers[]
  version: 1


//----------------------------------------------------------------------------------------------------//


12. REVIEWS

reviews_v1/{reviewId}
  userId
  orderId
  outletId
  rating
  comment
  images[]
  createdAt
  version: 1


//----------------------------------------------------------------------------------------------------//


13. CONFIG

config_v1/general
  appVersion
  maintenance
  forceUpdate
  supportContact


//----------------------------------------------------------------------------------------------------//


14. REALTIME DATABASE — DELIVERY LIVE LOCATION
(Not versioned — location format rarely changes)

delivery_locations/{deliveryId}
  lat
  lng
  lastUpdated
  orderId
  isOnline


//----------------------------------------------------------------------------------------------------//


15. STORAGE (Version Controlled)

/v1/users/{id}/profile.jpg
/v1/outlets/{id}/banner.jpg
/v1/menu/items/{itemId}.jpg
/v1/reviews/{reviewId}/img.jpg


//----------------------------------------------------------------------------------------------------//


16. Cart System

cart_v1/{userId}
  items: [
    { itemId, qty, price, name, customizations }
  ]
  couponApplied
  outletId
  updatedAt
  expiresAt                // Auto-delete after 24 hours


//----------------------------------------------------------------------------------------------------//


17. Order Cancellation Reasons (User + Restaurant + Delivery)

order_cancellations_v1/{orderId}
  cancelledBy: "user" | "restaurant" | "delivery"
  reason
  time
  refundProcessed: true/false


//----------------------------------------------------------------------------------------------------//


18. Delivery Agent Earnings

delivery_earnings_v1/{entryId}
  deliveryId
  orderId
  amount
  date
  status: "pending" | "paid"


//----------------------------------------------------------------------------------------------------//


19. Search Index (for fast menu search)

search_index_v1/{itemId}
  itemNameTokens: ["paneer", "tikka", "masala"]
  outletId


//----------------------------------------------------------------------------------------------------//


20. Delivery Zone Rules

delivery_zones_v1/{outletId}/{zoneId}
  radiusKm
  baseFee
  perKmFee
  minimumOrder


//----------------------------------------------------------------------------------------------------//


21. Refunds Management (Wallet)

refunds_v1/{refundId}
  userId
  orderId
  amount
  source: "wallet" | "gateway"
  status
  createdAt


//----------------------------------------------------------------------------------------------------//


22. Notifications Log (User + Manager + Delivery)

notifications_log_v1/{id}
  userId
  title
  body
  sentAt
  type


//----------------------------------------------------------------------------------------------------//


23. App Feedback + Support Tickets

support_tickets_v1/{ticketId}
  userId
  category
  message
  status
  createdAt
  updatedAt


//----------------------------------------------------------------------------------------------------//


24. Promo Banner System

homepage_banners_v1/{bannerId}
  imageUrl
  redirectType: "item" | "category" | "outlet" | "external"
  redirectId
  isActive
  sortOrder


//----------------------------------------------------------------------------------------------------//


25. Tax Rules (GST computation per item)

itemTaxes_v1/{itemId}
  gstPercentage
  hsnCode


//----------------------------------------------------------------------------------------------------//


26. Delivery Tracking Events (For map screen)

delivery_tracking_v1/{orderId}
  assignedAt
  pickedAt
  arrivedAt
  deliveredAt


//----------------------------------------------------------------------------------------------------//


27. Fraud Protection / Abuse Prevention

fraud_checks_v1/{entryId}
  userId
  issue: "multiple cancellations" | "multiple refunds" | "suspicious_activity"
  ipAddress
  deviceInfo
  flaggedAt
  actionTaken: "warning" | "blocked" | "under_review"


//----------------------------------------------------------------------------------------------------//


28. Restaurant Payout Ledger

restaurant_payouts_v1/{payoutId}
  outletId
  amount
  weekRange
  ordersIncluded:[]
  payoutStatus
  createdAt


//----------------------------------------------------------------------------------------------------//


29. OUTLET OPERATING HOURS EXCEPTIONS

outlet_hours_exceptions_v1/{exceptionId}
  outletId
  date                     // YYYY-MM-DD format
  type: "closed" | "special_hours"
  reason: "holiday" | "maintenance" | "event"
  specialOpenTime          // If type = special_hours
  specialCloseTime
  createdAt
  version: 1


//----------------------------------------------------------------------------------------------------//


30. USER NOTIFICATION PREFERENCES

user_notification_preferences_v1/{userId}
  orderUpdates: true
  promotions: true
  loyaltyRewards: true
  newMenuItems: false
  version: 1


//----------------------------------------------------------------------------------------------------//


31. ITEM CUSTOMIZATIONS / ADDONS

item_customizations_v1/{customizationId}
  itemId
  name: "Spice Level" | "Extra Toppings" | "Size"
  type: "single" | "multiple"
  required: false
  options: [
    {
      optionId,
      label: "Extra Cheese",
      priceModifier: 20,    // ₹ to add/subtract
      isAvailable: true
    }
  ]
  version: 1


//----------------------------------------------------------------------------------------------------//


32. DELIVERY PARTNER AVAILABILITY SCHEDULE

delivery_availability_v1/{deliveryId}/schedule/{dayOfWeek}
  deliveryId
  dayOfWeek: 0-6           // 0 = Sunday, 6 = Saturday
  isAvailable: true
  shifts: [
    {
      startTime: "09:00",
      endTime: "14:00"
    },
    {
      startTime: "18:00",
      endTime: "23:00"
    }
  ]
  version: 1


//----------------------------------------------------------------------------------------------------//


FIRESTORE COMPOSITE INDEXES REQUIRED:

1. orders_v1
   - userId (ASC) + createdAt (DESC)
   - outletId (ASC) + status (ASC)
   - status (ASC) + createdAt (DESC)

2. wallet_transactions_v1
   - userId (ASC) + createdAt (DESC)

3. menu_items_v1
   - outletId (ASC) + categoryId (ASC)
   - outletId (ASC) + isAvailable (ASC)

4. reviews_v1
   - outletId (ASC) + createdAt (DESC)


//----------------------------------------------------------------------------------------------------//


FIRESTORE SECURITY RULES CONSIDERATIONS:

- Users can only read/write their own cart, wallet, addresses
- Orders readable by: user, outlet staff, delivery partner, admin
- Menu items: read-only for customers, write for staff/admin
- Delivery location: writable by delivery partner only
- Admin collections: admin-only access
- Fraud checks: admin-only


//----------------------------------------------------------------------------------------------------//


RAZORPAY INTEGRATION NOTES (For Future):

When implementing Razorpay:
1. Create razorpay_orders_v1 collection to store order_id before payment
2. Add webhook endpoint to handle payment success/failure
3. Store razorpay_payment_id and razorpay_signature in orders_v1
4. Implement refund flow using Razorpay Refunds API
5. Add payment_attempts tracking for failed transactions


