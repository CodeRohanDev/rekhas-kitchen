'use client';

import { useState, useEffect } from 'react';
import { Search, Eye, RefreshCw, ShoppingBag, Package } from 'lucide-react';
import { subscribeToOrders, updateOrderStatus } from '@/lib/services';
import type { Order } from '@/types';

const statusColors: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800 border border-amber-200',
  confirmed: 'bg-sky-100 text-sky-800 border border-sky-200',
  preparing: 'bg-orange-100 text-orange-800 border border-orange-200',
  ready: 'bg-violet-100 text-violet-800 border border-violet-200',
  picked_up: 'bg-teal-100 text-teal-800 border border-teal-200',
  delivered: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
  cancelled: 'bg-rose-100 text-rose-800 border border-rose-200',
};

const statusOptions = ['pending', 'confirmed', 'preparing', 'ready', 'picked_up', 'delivered', 'cancelled'];

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeToOrders((data) => {
      setOrders(data);
      setLoading(false);
    }, 100);

    return () => unsubscribe();
  }, []);

  const filteredOrders = orders.filter(order => {
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    const matchesSearch = order.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      await updateOrderStatus(orderId, newStatus);
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update order status');
    }
  };

  const formatDate = (timestamp: string | { toDate: () => Date }) => {
    const date = typeof timestamp === 'string' ? new Date(timestamp) : timestamp.toDate();
    return date.toLocaleString('en-IN', { 
      day: '2-digit', 
      month: 'short', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-stone-800">Orders</h1>
          <p className="text-stone-500 mt-1">Monitor and manage all orders in real-time</p>
        </div>
        <div className="flex items-center gap-2 text-stone-500">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
          <span className="text-sm">Live updates</span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 mb-6">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={20} />
          <input
            type="text"
            placeholder="Search by order ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 border border-amber-200 rounded-xl bg-white focus:ring-2 focus:ring-amber-200 focus:border-amber-400"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-3 border border-amber-200 rounded-xl bg-white focus:ring-2 focus:ring-amber-200 focus:border-amber-400 font-medium text-stone-600"
        >
          <option value="all">All Status ({orders.length})</option>
          {statusOptions.map(status => (
            <option key={status} value={status}>
              {status.replace('_', ' ')} ({orders.filter(o => o.status === status).length})
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-4 border-amber-200 border-t-amber-500 rounded-full animate-spin" />
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="bg-gradient-to-br from-[#FFFBF7] to-amber-50 rounded-2xl p-12 border border-amber-200 text-center">
          <Package size={64} className="mx-auto text-amber-300 mb-4" />
          <h3 className="text-xl font-semibold text-stone-700 mb-2">No orders yet</h3>
          <p className="text-stone-500">Orders will appear here when customers place them</p>
        </div>
      ) : (
        <div className="bg-gradient-to-br from-[#FFFBF7] to-amber-50 rounded-2xl shadow-sm border border-amber-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-amber-100 to-orange-100">
              <tr className="text-left text-sm text-stone-600">
                <th className="px-6 py-4 font-semibold">Order ID</th>
                <th className="px-6 py-4 font-semibold">Items</th>
                <th className="px-6 py-4 font-semibold">Amount</th>
                <th className="px-6 py-4 font-semibold">Payment</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Time</th>
                <th className="px-6 py-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id} className="border-t border-amber-100 hover:bg-white/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-gradient-to-br from-amber-100 to-orange-100 rounded-lg flex items-center justify-center">
                        <ShoppingBag size={16} className="text-amber-600" />
                      </div>
                      <span className="font-semibold text-stone-800">{order.id.slice(0, 8).toUpperCase()}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-stone-600">{order.items?.length || 0} items</td>
                  <td className="px-6 py-4 font-semibold text-stone-800">₹{order.breakdown?.total || 0}</td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-1 bg-stone-100 text-stone-600 rounded-lg text-sm font-medium">
                      {order.payment?.method || 'COD'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${statusColors[order.status] || statusColors.pending}`}
                    >
                      {statusOptions.map(status => (
                        <option key={status} value={status}>{status.replace('_', ' ')}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-6 py-4 text-sm text-stone-500">{formatDate(order.createdAt)}</td>
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => setSelectedOrder(order)}
                      className="p-2 text-stone-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all"
                    >
                      <Eye size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gradient-to-br from-[#FFFBF7] to-amber-50 rounded-2xl p-6 w-full max-w-lg shadow-2xl border border-amber-200 animate-fade-in max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-stone-800">Order #{selectedOrder.id.slice(0, 8).toUpperCase()}</h2>
              <button onClick={() => setSelectedOrder(null)} className="p-2 hover:bg-stone-100 rounded-lg">✕</button>
            </div>
            
            <div className="space-y-4">
              <div className="p-4 bg-white/60 rounded-xl">
                <h3 className="font-semibold text-stone-700 mb-3">Items</h3>
                {selectedOrder.items?.map((item, i) => (
                  <div key={i} className="flex justify-between py-2 border-b border-amber-100 last:border-0">
                    <span>{item.name} × {item.qty}</span>
                    <span className="font-medium">₹{item.price * item.qty}</span>
                  </div>
                ))}
              </div>

              <div className="p-4 bg-white/60 rounded-xl">
                <h3 className="font-semibold text-stone-700 mb-3">Payment Breakdown</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span>Subtotal</span><span>₹{selectedOrder.breakdown?.subtotal || 0}</span></div>
                  <div className="flex justify-between"><span>Delivery Fee</span><span>₹{selectedOrder.breakdown?.deliveryFee || 0}</span></div>
                  <div className="flex justify-between"><span>GST</span><span>₹{selectedOrder.breakdown?.gst || 0}</span></div>
                  {selectedOrder.breakdown?.discount > 0 && (
                    <div className="flex justify-between text-emerald-600"><span>Discount</span><span>-₹{selectedOrder.breakdown.discount}</span></div>
                  )}
                  <div className="flex justify-between font-bold text-lg pt-2 border-t border-amber-200">
                    <span>Total</span><span>₹{selectedOrder.breakdown?.total || 0}</span>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-white/60 rounded-xl">
                <h3 className="font-semibold text-stone-700 mb-2">Delivery Address</h3>
                <p className="text-stone-600">{selectedOrder.deliveryAddress?.fullAddress || 'N/A'}</p>
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={() => setSelectedOrder(null)}
                  className="flex-1 px-4 py-2.5 border border-stone-300 rounded-xl hover:bg-stone-50 font-medium text-stone-600"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
