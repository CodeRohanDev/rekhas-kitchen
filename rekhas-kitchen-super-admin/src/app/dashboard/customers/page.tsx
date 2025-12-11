'use client';

import { useState, useEffect } from 'react';
import { Search, Ban, CheckCircle, Eye, Users } from 'lucide-react';
import { getCustomers, blockCustomer } from '@/lib/services';
import type { User } from '@/types';

export default function CustomersPage() {
  const [customers, setCustomers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedCustomer, setSelectedCustomer] = useState<User | null>(null);

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    try {
      const data = await getCustomers();
      setCustomers(data);
    } catch (error) {
      console.error('Error loading customers:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleBlock = async (customer: User) => {
    const action = customer.isBlocked ? 'unblock' : 'block';
    if (!confirm(`Are you sure you want to ${action} this customer?`)) return;
    
    try {
      await blockCustomer(customer.id, !customer.isBlocked);
      await loadCustomers();
    } catch (error) {
      console.error('Error updating customer:', error);
      alert('Failed to update customer');
    }
  };

  const filteredCustomers = customers.filter(c =>
    c.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.phone?.includes(searchQuery) ||
    c.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatDate = (timestamp: string | { toDate: () => Date }) => {
    if (!timestamp) return 'N/A';
    const date = typeof timestamp === 'string' ? new Date(timestamp) : timestamp.toDate();
    return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-stone-800">Customers</h1>
        <p className="text-stone-500 mt-1">Manage customer accounts ({customers.length} total)</p>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={20} />
        <input
          type="text"
          placeholder="Search by name, phone, or email..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-12 pr-4 py-3 border border-amber-200 rounded-xl bg-white focus:ring-2 focus:ring-amber-200 focus:border-amber-400"
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-4 border-amber-200 border-t-amber-500 rounded-full animate-spin" />
        </div>
      ) : filteredCustomers.length === 0 ? (
        <div className="bg-gradient-to-br from-[#FFFBF7] to-amber-50 rounded-2xl p-12 border border-amber-200 text-center">
          <Users size={64} className="mx-auto text-amber-300 mb-4" />
          <h3 className="text-xl font-semibold text-stone-700 mb-2">No customers yet</h3>
          <p className="text-stone-500">Customers will appear here when they sign up</p>
        </div>
      ) : (
        <div className="bg-gradient-to-br from-[#FFFBF7] to-amber-50 rounded-2xl shadow-sm border border-amber-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-amber-100 to-orange-100">
              <tr className="text-left text-sm text-stone-600">
                <th className="px-6 py-4 font-semibold">Customer</th>
                <th className="px-6 py-4 font-semibold">Contact</th>
                <th className="px-6 py-4 font-semibold">Orders</th>
                <th className="px-6 py-4 font-semibold">Wallet</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Joined</th>
                <th className="px-6 py-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.map((customer) => (
                <tr key={customer.id} className="border-t border-amber-100 hover:bg-white/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center text-white font-semibold">
                        {customer.name?.charAt(0) || '?'}
                      </div>
                      <span className="font-medium text-stone-800">{customer.name || 'Unknown'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-stone-800">{customer.phone || 'N/A'}</p>
                    <p className="text-sm text-stone-500">{customer.email || 'No email'}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-1 bg-amber-100 text-amber-700 rounded-lg text-sm font-medium">
                      {customer.totalOrdersCompleted || 0} orders
                    </span>
                  </td>
                  <td className="px-6 py-4 font-semibold text-emerald-600">₹{customer.walletBalance || 0}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                      customer.isBlocked 
                        ? 'bg-rose-100 text-rose-700 border border-rose-200' 
                        : 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                    }`}>
                      {customer.isBlocked ? 'Blocked' : 'Active'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-stone-500">{formatDate(customer.createdAt)}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-1">
                      <button 
                        onClick={() => setSelectedCustomer(customer)}
                        className="p-2 text-stone-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all"
                      >
                        <Eye size={18} />
                      </button>
                      <button 
                        onClick={() => toggleBlock(customer)}
                        className={`p-2 rounded-lg transition-all ${
                          customer.isBlocked 
                            ? 'text-stone-400 hover:text-emerald-600 hover:bg-emerald-50' 
                            : 'text-stone-400 hover:text-rose-600 hover:bg-rose-50'
                        }`}
                      >
                        {customer.isBlocked ? <CheckCircle size={18} /> : <Ban size={18} />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Customer Details Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gradient-to-br from-[#FFFBF7] to-amber-50 rounded-2xl p-6 w-full max-w-md shadow-2xl border border-amber-200 animate-fade-in">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-stone-800">Customer Details</h2>
              <button onClick={() => setSelectedCustomer(null)} className="p-2 hover:bg-stone-100 rounded-lg">✕</button>
            </div>
            
            <div className="text-center mb-6">
              <div className="w-20 h-20 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center text-white font-bold text-2xl mx-auto mb-3">
                {selectedCustomer.name?.charAt(0) || '?'}
              </div>
              <h3 className="text-xl font-semibold text-stone-800">{selectedCustomer.name || 'Unknown'}</h3>
              <p className="text-stone-500">{selectedCustomer.email || 'No email'}</p>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between p-3 bg-white/60 rounded-xl">
                <span className="text-stone-500">Phone</span>
                <span className="font-medium">{selectedCustomer.phone || 'N/A'}</span>
              </div>
              <div className="flex justify-between p-3 bg-white/60 rounded-xl">
                <span className="text-stone-500">Total Orders</span>
                <span className="font-medium">{selectedCustomer.totalOrdersCompleted || 0}</span>
              </div>
              <div className="flex justify-between p-3 bg-white/60 rounded-xl">
                <span className="text-stone-500">Wallet Balance</span>
                <span className="font-semibold text-emerald-600">₹{selectedCustomer.walletBalance || 0}</span>
              </div>
              <div className="flex justify-between p-3 bg-white/60 rounded-xl">
                <span className="text-stone-500">Joined</span>
                <span className="font-medium">{formatDate(selectedCustomer.createdAt)}</span>
              </div>
              <div className="flex justify-between p-3 bg-white/60 rounded-xl">
                <span className="text-stone-500">Status</span>
                <span className={`px-2 py-1 rounded text-xs font-medium ${selectedCustomer.isBlocked ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>
                  {selectedCustomer.isBlocked ? 'Blocked' : 'Active'}
                </span>
              </div>
            </div>

            <button 
              onClick={() => setSelectedCustomer(null)}
              className="w-full mt-6 px-4 py-2.5 border border-stone-300 rounded-xl hover:bg-stone-50 font-medium text-stone-600"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
