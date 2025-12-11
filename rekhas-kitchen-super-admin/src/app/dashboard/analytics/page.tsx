'use client';

import { useState, useEffect } from 'react';
import { TrendingUp, ShoppingCart, IndianRupee, Users, Star, ArrowUpRight, Award, BarChart3 } from 'lucide-react';
import { getDashboardStats, getWeeklyStats, getTopSellingItems, getCustomers } from '@/lib/services';

interface WeeklyData {
  day: string;
  orders: number;
  revenue: number;
}

interface TopItem {
  name: string;
  orders: number;
  revenue: number;
}

export default function AnalyticsPage() {
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    totalCustomers: 0,
    todayOrders: 0,
    todayRevenue: 0,
  });
  const [weeklyData, setWeeklyData] = useState<WeeklyData[]>([]);
  const [topItems, setTopItems] = useState<TopItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const [statsData, weekly, items] = await Promise.all([
        getDashboardStats(),
        getWeeklyStats(),
        getTopSellingItems(5),
      ]);
      setStats(statsData);
      setWeeklyData(weekly);
      setTopItems(items);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const maxRevenue = Math.max(...weeklyData.map(d => d.revenue), 1);
  const weeklyTotalOrders = weeklyData.reduce((sum, d) => sum + d.orders, 0);
  const weeklyTotalRevenue = weeklyData.reduce((sum, d) => sum + d.revenue, 0);

  if (loading) {
    return (
      <div className="animate-fade-in flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-amber-200 border-t-amber-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-stone-800">Analytics</h1>
        <p className="text-stone-500 mt-1">Business insights and reports</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-6 border border-amber-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-stone-500 font-medium">This Week Orders</p>
              <p className="text-3xl font-bold text-stone-800 mt-1">{weeklyTotalOrders}</p>
              {stats.totalOrders > 0 && (
                <p className="text-sm text-emerald-600 flex items-center gap-1 mt-2 font-medium">
                  <TrendingUp size={14} /> {stats.totalOrders} total
                </p>
              )}
            </div>
            <div className="p-4 bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl shadow-lg">
              <ShoppingCart className="text-white" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl p-6 border border-emerald-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-stone-500 font-medium">This Week Revenue</p>
              <p className="text-3xl font-bold text-stone-800 mt-1">₹{weeklyTotalRevenue.toLocaleString()}</p>
              {stats.totalRevenue > 0 && (
                <p className="text-sm text-emerald-600 flex items-center gap-1 mt-2 font-medium">
                  <TrendingUp size={14} /> ₹{stats.totalRevenue.toLocaleString()} total
                </p>
              )}
            </div>
            <div className="p-4 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-2xl shadow-lg">
              <IndianRupee className="text-white" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-sky-50 to-blue-50 rounded-2xl p-6 border border-sky-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-stone-500 font-medium">Total Customers</p>
              <p className="text-3xl font-bold text-stone-800 mt-1">{stats.totalCustomers}</p>
              <p className="text-sm text-stone-500 mt-2">Registered users</p>
            </div>
            <div className="p-4 bg-gradient-to-br from-sky-400 to-blue-500 rounded-2xl shadow-lg">
              <Users className="text-white" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-2xl p-6 border border-amber-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-stone-500 font-medium">Today&apos;s Orders</p>
              <p className="text-3xl font-bold text-stone-800 mt-1">{stats.todayOrders}</p>
              <p className="text-sm text-emerald-600 mt-2 font-medium">₹{stats.todayRevenue.toLocaleString()}</p>
            </div>
            <div className="p-4 bg-gradient-to-br from-amber-400 to-yellow-500 rounded-2xl shadow-lg">
              <Star className="text-white" size={24} />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Sales Chart */}
        <div className="bg-gradient-to-br from-[#FFFBF7] to-amber-50 rounded-2xl p-6 shadow-sm border border-amber-200">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-stone-800 text-lg">Weekly Revenue</h3>
          </div>
          
          {weeklyTotalRevenue === 0 ? (
            <div className="flex flex-col items-center justify-center h-52 text-stone-400">
              <BarChart3 size={48} className="mb-3" />
              <p>No revenue data yet</p>
              <p className="text-sm">Data will appear as orders come in</p>
            </div>
          ) : (
            <div className="flex items-end justify-between h-52 gap-3 px-2">
              {weeklyData.map((day) => (
                <div key={day.day} className="flex-1 flex flex-col items-center group">
                  <div className="relative w-full">
                    <div 
                      className="w-full bg-gradient-to-t from-amber-500 to-orange-400 rounded-t-xl transition-all group-hover:from-amber-600 group-hover:to-orange-500 shadow-sm"
                      style={{ height: `${Math.max((day.revenue / maxRevenue) * 180, 4)}px` }}
                    />
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-stone-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                      ₹{day.revenue.toLocaleString()}
                    </div>
                  </div>
                  <p className="text-xs text-stone-500 mt-3 font-medium">{day.day}</p>
                  <p className="text-xs font-semibold text-stone-700">
                    {day.revenue >= 1000 ? `₹${(day.revenue / 1000).toFixed(1)}k` : `₹${day.revenue}`}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top Selling Items */}
        <div className="bg-gradient-to-br from-[#FFFBF7] to-amber-50 rounded-2xl p-6 shadow-sm border border-amber-200">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-stone-800 text-lg">Top Selling Items</h3>
          </div>
          
          {topItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-52 text-stone-400">
              <Award size={48} className="mb-3" />
              <p>No sales data yet</p>
              <p className="text-sm">Top items will appear as orders come in</p>
            </div>
          ) : (
            <div className="space-y-4">
              {topItems.map((item, index) => (
                <div key={item.name} className="flex items-center gap-4 p-3 bg-white/60 rounded-xl hover:bg-white/80 transition-colors">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold shadow-lg ${
                    index === 0 ? 'bg-gradient-to-br from-amber-400 to-orange-500' :
                    index === 1 ? 'bg-gradient-to-br from-stone-400 to-stone-500' :
                    index === 2 ? 'bg-gradient-to-br from-amber-600 to-amber-700' :
                    'bg-gradient-to-br from-stone-300 to-stone-400'
                  }`}>
                    {index === 0 ? <Award size={18} /> : index + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-stone-800">{item.name}</p>
                    <p className="text-sm text-stone-500">{item.orders} orders</p>
                  </div>
                  <p className="font-bold text-emerald-600">₹{item.revenue.toLocaleString()}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
