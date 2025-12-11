'use client';

import { useState, useEffect } from 'react';
import StatsCard from '@/components/StatsCard';
import { getDashboardStats, subscribeToOrders } from '@/lib/services';
import type { Order } from '@/types';
import { 
  ShoppingCart, 
  IndianRupee, 
  Truck, 
  Clock,
  TrendingUp,
  ArrowUpRight,
  Package
} from 'lucide-react';

const statusColors: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800 border border-amber-200',
  confirmed: 'bg-sky-100 text-sky-800 border border-sky-200',
  preparing: 'bg-orange-100 text-orange-800 border border-orange-200',
  ready: 'bg-violet-100 text-violet-800 border border-violet-200',
  picked_up: 'bg-teal-100 text-teal-800 border border-teal-200',
  delivered: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
  cancelled: 'bg-rose-100 text-rose-800 border border-rose-200',
};

export default function DashboardPage() {
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    totalCustomers: 0,
    activeDeliveryPartners: 0,
    todayOrders: 0,
    todayRevenue: 0,
    pendingOrders: 0,
  });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await getDashboardStats();
        setStats(data);
      } catch (error) {
        console.error('Error loading stats:', error);
      }
    };

    loadStats();

    // Subscribe to real-time orders
    const unsubscribe = subscribeToOrders((orders) => {
      setRecentOrders(orders.slice(0, 5));
      setLoading(false);
    }, 10);

    return () => unsubscribe();
  }, []);

  const formatTime = (timestamp: string | { toDate: () => Date }) => {
    const date = typeof timestamp === 'string' ? new Date(timestamp) : timestamp.toDate();
    const now = new Date();
    const diff = Math.floor((now.getTime() - date.getTime()) / 60000);
    if (diff < 1) return 'Just now';
    if (diff < 60) return `${diff} min ago`;
    if (diff < 1440) return `${Math.floor(diff / 60)} hr ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-stone-800">Dashboard</h1>
        <p className="text-stone-500 mt-1">Welcome back! Here&apos;s what&apos;s happening today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard
          title="Today's Orders"
          value={stats.todayOrders}
          icon={ShoppingCart}
          color="amber"
        />
        <StatsCard
          title="Today's Revenue"
          value={`₹${stats.todayRevenue.toLocaleString()}`}
          icon={IndianRupee}
          color="green"
        />
        <StatsCard
          title="Pending Orders"
          value={stats.pendingOrders}
          icon={Clock}
          color="purple"
        />
        <StatsCard
          title="Active Delivery"
          value={stats.activeDeliveryPartners}
          icon={Truck}
          color="blue"
        />
      </div>

      {/* Overview Stats & Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Total Overview Card */}
        <div className="bg-gradient-to-br from-[#FFFBF7] to-amber-50 rounded-2xl p-6 shadow-sm border border-amber-200">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl">
              <TrendingUp className="text-white" size={20} />
            </div>
            <h3 className="font-semibold text-stone-800 text-lg">Total Overview</h3>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-white/60 rounded-xl">
              <span className="text-stone-500">Total Orders</span>
              <span className="font-bold text-stone-800">{stats.totalOrders.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-white/60 rounded-xl">
              <span className="text-stone-500">Total Revenue</span>
              <span className="font-bold text-emerald-600">₹{stats.totalRevenue.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-white/60 rounded-xl">
              <span className="text-stone-500">Total Customers</span>
              <span className="font-bold text-stone-800">{stats.totalCustomers.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-gradient-to-br from-[#FFFBF7] to-amber-50 rounded-2xl p-6 shadow-sm border border-amber-200 lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-stone-800 text-lg">Recent Orders</h3>
            <a href="/dashboard/orders" className="text-amber-600 hover:text-amber-700 text-sm font-medium flex items-center gap-1">
              View All <ArrowUpRight size={14} />
            </a>
          </div>
          
          {loading ? (
            <div className="flex items-center justify-center h-48">
              <div className="w-8 h-8 border-4 border-amber-200 border-t-amber-500 rounded-full animate-spin" />
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-stone-400">
              <Package size={48} className="mb-3" />
              <p>No orders yet</p>
              <p className="text-sm">Orders will appear here when customers place them</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-sm text-stone-500 border-b border-amber-200">
                    <th className="pb-3 font-medium">Order ID</th>
                    <th className="pb-3 font-medium">Amount</th>
                    <th className="pb-3 font-medium">Status</th>
                    <th className="pb-3 font-medium">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="border-b border-amber-100 last:border-0 hover:bg-white/50 transition-colors">
                      <td className="py-4 font-medium text-stone-800">{order.id.slice(0, 8).toUpperCase()}</td>
                      <td className="py-4 font-semibold text-stone-800">₹{order.breakdown?.total || 0}</td>
                      <td className="py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[order.status] || statusColors.pending}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="py-4 text-stone-500 text-sm">{formatTime(order.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
