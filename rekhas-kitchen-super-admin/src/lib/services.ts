import { db } from './firebase';
import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  Timestamp,
  serverTimestamp,
} from 'firebase/firestore';
import type { Outlet, MenuItem, MenuCategory, Order, User, Staff, DeliveryPartner, Coupon } from '@/types';

// Collection names
const COLLECTIONS = {
  outlets: 'outlets_v1',
  menuItems: 'menu_items_v1',
  menuCategories: 'menu_categories_v1',
  orders: 'orders_v1',
  customers: 'users_customer_v1',
  staff: 'users_staff_v1',
  delivery: 'users_delivery_v1',
  coupons: 'coupons_v1',
};

// ============ OUTLETS ============
export const getOutlets = async (): Promise<Outlet[]> => {
  const snapshot = await getDocs(collection(db, COLLECTIONS.outlets));
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Outlet));
};

export const addOutlet = async (outlet: Omit<Outlet, 'id'>): Promise<string> => {
  const docRef = await addDoc(collection(db, COLLECTIONS.outlets), {
    ...outlet,
    createdAt: serverTimestamp(),
    stats: { totalOrders: 0, revenue: 0, ratings: 0 },
  });
  return docRef.id;
};

export const updateOutlet = async (id: string, data: Partial<Outlet>): Promise<void> => {
  await updateDoc(doc(db, COLLECTIONS.outlets, id), { ...data, updatedAt: serverTimestamp() });
};

export const deleteOutlet = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, COLLECTIONS.outlets, id));
};

// ============ MENU CATEGORIES ============
export const getCategories = async (outletId?: string): Promise<MenuCategory[]> => {
  let q = query(collection(db, COLLECTIONS.menuCategories), orderBy('sortOrder'));
  if (outletId) {
    q = query(collection(db, COLLECTIONS.menuCategories), where('outletId', '==', outletId), orderBy('sortOrder'));
  }
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MenuCategory));
};

export const addCategory = async (category: Omit<MenuCategory, 'id'>): Promise<string> => {
  const docRef = await addDoc(collection(db, COLLECTIONS.menuCategories), {
    ...category,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
};

export const updateCategory = async (id: string, data: Partial<MenuCategory>): Promise<void> => {
  await updateDoc(doc(db, COLLECTIONS.menuCategories, id), data);
};

export const deleteCategory = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, COLLECTIONS.menuCategories, id));
};

// ============ MENU ITEMS ============
export const getMenuItems = async (outletId?: string): Promise<MenuItem[]> => {
  let q = query(collection(db, COLLECTIONS.menuItems));
  if (outletId) {
    q = query(collection(db, COLLECTIONS.menuItems), where('outletId', '==', outletId));
  }
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MenuItem));
};

export const addMenuItem = async (item: Omit<MenuItem, 'id'>): Promise<string> => {
  const docRef = await addDoc(collection(db, COLLECTIONS.menuItems), {
    ...item,
    createdAt: serverTimestamp(),
    stats: { rating: 0, ratingCount: 0, orderedCount: 0 },
  });
  return docRef.id;
};

export const updateMenuItem = async (id: string, data: Partial<MenuItem>): Promise<void> => {
  await updateDoc(doc(db, COLLECTIONS.menuItems, id), { ...data, updatedAt: serverTimestamp() });
};

export const deleteMenuItem = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, COLLECTIONS.menuItems, id));
};

// ============ ORDERS ============
export const getOrders = async (limitCount = 50): Promise<Order[]> => {
  const q = query(collection(db, COLLECTIONS.orders), orderBy('createdAt', 'desc'), limit(limitCount));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
};

export const subscribeToOrders = (callback: (orders: Order[]) => void, limitCount = 50) => {
  const q = query(collection(db, COLLECTIONS.orders), orderBy('createdAt', 'desc'), limit(limitCount));
  return onSnapshot(q, (snapshot) => {
    const orders = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
    callback(orders);
  });
};

export const updateOrderStatus = async (id: string, status: string): Promise<void> => {
  await updateDoc(doc(db, COLLECTIONS.orders, id), { status, updatedAt: serverTimestamp() });
};

// ============ CUSTOMERS ============
export const getCustomers = async (): Promise<User[]> => {
  const snapshot = await getDocs(collection(db, COLLECTIONS.customers));
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
};

export const updateCustomer = async (id: string, data: Partial<User>): Promise<void> => {
  await updateDoc(doc(db, COLLECTIONS.customers, id), data);
};

export const blockCustomer = async (id: string, blocked: boolean): Promise<void> => {
  await updateDoc(doc(db, COLLECTIONS.customers, id), { isBlocked: blocked, accountStatus: blocked ? 'blocked' : 'active' });
};

// ============ STAFF ============
export const getStaff = async (): Promise<Staff[]> => {
  const snapshot = await getDocs(collection(db, COLLECTIONS.staff));
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Staff));
};

export const addStaff = async (staff: Omit<Staff, 'id'>): Promise<string> => {
  const docRef = await addDoc(collection(db, COLLECTIONS.staff), {
    ...staff,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
};

export const updateStaff = async (id: string, data: Partial<Staff>): Promise<void> => {
  await updateDoc(doc(db, COLLECTIONS.staff, id), data);
};

export const deleteStaff = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, COLLECTIONS.staff, id));
};

// ============ DELIVERY PARTNERS ============
export const getDeliveryPartners = async (): Promise<DeliveryPartner[]> => {
  const snapshot = await getDocs(collection(db, COLLECTIONS.delivery));
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as DeliveryPartner));
};

export const addDeliveryPartner = async (partner: Omit<DeliveryPartner, 'id'>): Promise<string> => {
  const docRef = await addDoc(collection(db, COLLECTIONS.delivery), {
    ...partner,
    createdAt: serverTimestamp(),
    totalDeliveries: 0,
    rating: 0,
  });
  return docRef.id;
};

export const updateDeliveryPartner = async (id: string, data: Partial<DeliveryPartner>): Promise<void> => {
  await updateDoc(doc(db, COLLECTIONS.delivery, id), data);
};

export const deleteDeliveryPartner = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, COLLECTIONS.delivery, id));
};

// ============ COUPONS ============
export const getCoupons = async (): Promise<Coupon[]> => {
  const snapshot = await getDocs(collection(db, COLLECTIONS.coupons));
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Coupon));
};

export const addCoupon = async (coupon: Omit<Coupon, 'id'>): Promise<string> => {
  const docRef = await addDoc(collection(db, COLLECTIONS.coupons), {
    ...coupon,
    createdAt: serverTimestamp(),
    usageCount: 0,
  });
  return docRef.id;
};

export const updateCoupon = async (id: string, data: Partial<Coupon>): Promise<void> => {
  await updateDoc(doc(db, COLLECTIONS.coupons, id), data);
};

export const deleteCoupon = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, COLLECTIONS.coupons, id));
};

// ============ DASHBOARD STATS ============
export const getDashboardStats = async () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [ordersSnap, customersSnap, deliverySnap] = await Promise.all([
    getDocs(collection(db, COLLECTIONS.orders)),
    getDocs(collection(db, COLLECTIONS.customers)),
    getDocs(query(collection(db, COLLECTIONS.delivery), where('isOnline', '==', true))),
  ]);

  const orders = ordersSnap.docs.map(d => d.data());
  const todayOrders = orders.filter(o => {
    const orderDate = o.createdAt?.toDate?.() || new Date(o.createdAt);
    return orderDate >= today;
  });

  return {
    totalOrders: orders.length,
    totalRevenue: orders.reduce((sum, o) => sum + (o.breakdown?.total || 0), 0),
    totalCustomers: customersSnap.size,
    activeDeliveryPartners: deliverySnap.size,
    todayOrders: todayOrders.length,
    todayRevenue: todayOrders.reduce((sum, o) => sum + (o.breakdown?.total || 0), 0),
    pendingOrders: orders.filter(o => o.status === 'pending' || o.status === 'confirmed').length,
  };
};

// ============ ANALYTICS ============
export const getWeeklyStats = async () => {
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);

  const ordersSnap = await getDocs(collection(db, COLLECTIONS.orders));
  const orders = ordersSnap.docs.map(d => d.data());

  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const weeklyData = days.map(day => ({ day, orders: 0, revenue: 0 }));

  orders.forEach(order => {
    const orderDate = order.createdAt?.toDate?.() || new Date(order.createdAt);
    if (orderDate >= weekAgo) {
      const dayIndex = orderDate.getDay();
      weeklyData[dayIndex].orders++;
      weeklyData[dayIndex].revenue += order.breakdown?.total || 0;
    }
  });

  return weeklyData;
};

export const getTopSellingItems = async (limitCount = 5) => {
  const itemsSnap = await getDocs(collection(db, COLLECTIONS.menuItems));
  const items = itemsSnap.docs.map(d => ({ id: d.id, ...d.data() })) as MenuItem[];
  
  return items
    .sort((a, b) => (b.stats?.orderedCount || 0) - (a.stats?.orderedCount || 0))
    .slice(0, limitCount)
    .map(item => ({
      name: item.name,
      orders: item.stats?.orderedCount || 0,
      revenue: (item.stats?.orderedCount || 0) * item.price,
    }));
};
