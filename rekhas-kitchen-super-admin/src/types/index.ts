// Based on Database_Schema.md - All types follow version control

// ============ OUTLETS (outlets_v1) ============
export interface Outlet {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  city: string;
  pincode: string;
  status: 'active' | 'inactive';
  isAcceptingOrders: boolean; // For temporary closures (power cut, staff shortage, etc.)
  openTime: string;
  closeTime: string;
  deliveryRadiusKm: number;
  gstNumber?: string;
  imageUrl?: string;
  stats: {
    totalOrders: number;
    revenue: number;
    ratings: number;
  };
  version?: number;
}

// ============ MENU CATEGORIES (menu_categories_v1) ============
export interface MenuCategory {
  id: string;
  outletId: string;
  name: string;
  isActive: boolean;
  sortOrder: number;
  version?: number;
}

// ============ MENU ITEMS (menu_items_v1) ============
export interface MenuItem {
  id: string;
  outletId: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  oldPrice?: number;
  imageUrl?: string;
  veg: boolean;
  tags: string[];
  isAvailable: boolean;
  preparationTimeMinutes: number;
  inventoryCount?: number | null; // null = unlimited, 0 = out of stock
  stats: {
    rating: number;
    ratingCount: number;
    orderedCount: number;
  };
  version?: number;
}

// ============ ORDERS (orders_v1) ============
export interface Order {
  id: string;
  userId: string;
  outletId: string;
  outletName: string; // Denormalized for performance
  deliveryId?: string;
  staffId?: string;
  payment: {
    method: 'cod' | 'razorpay' | 'wallet';
    status: 'pending' | 'completed' | 'failed' | 'refunded';
    transactionId?: string;
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
  };
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'picked_up' | 'delivered' | 'cancelled';
  createdAt: string;
  updatedAt?: string;
  deliveryOTP?: string;
  expectedDeliveryTime?: string;
  preparationTime?: number; // Estimated time in minutes
  actualDeliveryTime?: string;
  cancellationReason?: string;
  cancellationRefId?: string;
  breakdown: {
    subtotal: number;
    deliveryFee: number;
    gst: number;
    discount: number;
    walletUsed?: number;
    total: number;
  };
  deliveryAddress: {
    lat: number;
    lng: number;
    fullAddress: string;
  };
  items: OrderItem[];
  version?: number;
}

export interface OrderItem {
  itemId: string;
  name: string;
  qty: number;
  price: number;
  customizations?: ItemCustomization[];
}

export interface ItemCustomization {
  name: string;
  option: string;
  priceModifier: number;
}

// ============ CUSTOMERS (users_customer_v1) ============
export interface User {
  id: string;
  name: string;
  phone: string;
  email?: string;
  profileImage?: string;
  fcmToken?: string;
  createdAt: string;
  lastLogin?: string;
  lastOrderAt?: string;
  defaultAddressId?: string;
  
  // Security & Fraud Prevention
  accountStatus: 'active' | 'blocked' | 'suspended';
  isBlocked: boolean;
  lastPasswordChange?: string;
  deviceInfo?: {
    deviceId: string;
    platform: string;
    appVersion: string;
  };
  
  // Wallet
  walletBalance: number;
  walletTransactionsCount?: number;
  loyaltyPoints?: number;
  
  // Loyalty System
  totalOrdersCompleted: number;
  loyaltyEligibleOrders?: number; // resets after every 10
  loyaltyRewardsClaimed?: number;
  
  // Referral System
  referralCode?: string;
  referredBy?: string;
  successfulReferrals?: number;
  referralRewardsClaimed?: number;
  
  addresses?: UserAddress[];
  
  stats?: {
    totalOrders: number;
    cancelledOrders: number;
    avgRating: number;
  };
  
  version?: number;
}

export interface UserAddress {
  addressId: string;
  label: string;
  fullAddress: string;
  lat: number;
  lng: number;
  landmark?: string;
}

// ============ STAFF (users_staff_v1) ============
export interface Staff {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: 'manager' | 'chef' | 'packer';
  outletId: string;
  isActive: boolean;
  permissions?: {
    manageOrders: boolean;
    updateStatus: boolean;
    manageInventory: boolean;
  };
  fcmToken?: string;
  createdAt: string;
  version?: number;
}

// ============ DELIVERY PARTNERS (users_delivery_v1) ============
export interface DeliveryPartner {
  id: string;
  name: string;
  phone: string;
  isOnline: boolean;
  vehicleType: string;
  vehicleNumber: string;
  outletId: string;
  assignedOrderId?: string;
  assignedAt?: string;
  totalDeliveries: number;
  rating: number;
  fcmToken?: string;
  createdAt: string;
  version?: number;
}

// ============ COUPONS (coupons_v1) ============
export interface Coupon {
  id: string;
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  maxDiscount?: number;
  minOrder: number;
  expiry: string;
  isActive: boolean;
  allowedUsers?: string[];
  usageCount: number;
  version?: number;
}

// ============ WALLET TRANSACTIONS (wallet_transactions_v1) ============
export interface WalletTransaction {
  id: string;
  userId: string;
  type: 'credit' | 'debit';
  source: 'loyalty' | 'referral' | 'refund' | 'manual' | 'order_payment';
  amount: number;
  balanceAfter: number;
  note?: string;
  orderId?: string;
  createdAt: string;
  version?: number;
}

// ============ REVIEWS (reviews_v1) ============
export interface Review {
  id: string;
  userId: string;
  orderId: string;
  outletId: string;
  rating: number;
  comment?: string;
  images?: string[];
  createdAt: string;
  version?: number;
}

// ============ DASHBOARD STATS ============
export interface DashboardStats {
  totalOrders: number;
  totalRevenue: number;
  totalCustomers: number;
  activeDeliveryPartners: number;
  todayOrders: number;
  todayRevenue: number;
  pendingOrders: number;
}

// ============ ADMIN USERS (users_admin_v1) ============
export interface AdminUser {
  id: string;
  name: string;
  phone: string;
  role: 'owner' | 'superadmin';
  permissions: {
    manageOutlets: boolean;
    manageStaff: boolean;
    viewAnalytics: boolean;
    fullAccess: boolean;
  };
  createdAt: string;
  version?: number;
}

// ============ ITEM CUSTOMIZATIONS (item_customizations_v1) ============
export interface ItemCustomizationOption {
  optionId: string;
  label: string;
  priceModifier: number;
  isAvailable: boolean;
}

export interface ItemCustomizationGroup {
  id: string;
  itemId: string;
  name: string; // "Spice Level" | "Extra Toppings" | "Size"
  type: 'single' | 'multiple';
  required: boolean;
  options: ItemCustomizationOption[];
  version?: number;
}

// ============ DELIVERY ZONES (delivery_zones_v1) ============
export interface DeliveryZone {
  id: string;
  outletId: string;
  radiusKm: number;
  baseFee: number;
  perKmFee: number;
  minimumOrder: number;
}

// ============ SUPPORT TICKETS (support_tickets_v1) ============
export interface SupportTicket {
  id: string;
  userId: string;
  category: string;
  message: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  createdAt: string;
  updatedAt?: string;
}

// ============ HOMEPAGE BANNERS (homepage_banners_v1) ============
export interface HomepageBanner {
  id: string;
  imageUrl: string;
  redirectType: 'item' | 'category' | 'outlet' | 'external';
  redirectId?: string;
  isActive: boolean;
  sortOrder: number;
}
