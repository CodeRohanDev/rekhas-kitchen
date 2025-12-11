'use client';

import { useState, useEffect } from 'react';
import { Plus, Star, Bike, Phone, X, Truck } from 'lucide-react';
import { getDeliveryPartners, getOutlets, addDeliveryPartner, updateDeliveryPartner, deleteDeliveryPartner } from '@/lib/services';
import type { DeliveryPartner, Outlet } from '@/types';

export default function DeliveryPage() {
  const [partners, setPartners] = useState<DeliveryPartner[]>([]);
  const [outlets, setOutlets] = useState<Outlet[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    vehicleType: 'Bike',
    vehicleNumber: '',
    outletId: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [partnersData, outletsData] = await Promise.all([getDeliveryPartners(), getOutlets()]);
      setPartners(partnersData);
      setOutlets(outletsData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.outletId) {
      alert('Please select an outlet');
      return;
    }
    setSaving(true);
    try {
      await addDeliveryPartner({
        ...formData,
        isOnline: false,
        totalDeliveries: 0,
        rating: 0,
      } as Omit<DeliveryPartner, 'id'>);
      await loadData();
      closeModal();
    } catch (error) {
      console.error('Error adding partner:', error);
      alert('Failed to add delivery partner');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to remove this delivery partner?')) return;
    try {
      await deleteDeliveryPartner(id);
      await loadData();
    } catch (error) {
      console.error('Error deleting partner:', error);
      alert('Failed to remove delivery partner');
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setFormData({
      name: '',
      phone: '',
      vehicleType: 'Bike',
      vehicleNumber: '',
      outletId: '',
    });
  };

  const getOutletName = (outletId: string) => {
    return outlets.find(o => o.id === outletId)?.name || 'Unknown';
  };

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-stone-800">Delivery Partners</h1>
          <p className="text-stone-500 mt-1">Manage delivery partners ({partners.length} total, {partners.filter(p => p.isOnline).length} online)</p>
        </div>
        <button 
          onClick={() => setShowModal(true)} 
          className="flex items-center gap-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white px-5 py-2.5 rounded-xl hover:from-amber-600 hover:to-orange-600 transition-all shadow-lg shadow-amber-200 font-medium"
        >
          <Plus size={20} />
          Add Partner
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-4 border-amber-200 border-t-amber-500 rounded-full animate-spin" />
        </div>
      ) : partners.length === 0 ? (
        <div className="bg-gradient-to-br from-[#FFFBF7] to-amber-50 rounded-2xl p-12 border border-amber-200 text-center">
          <Truck size={64} className="mx-auto text-amber-300 mb-4" />
          <h3 className="text-xl font-semibold text-stone-700 mb-2">No delivery partners yet</h3>
          <p className="text-stone-500 mb-6">Add your first delivery partner to get started</p>
          <button 
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white px-6 py-3 rounded-xl font-medium"
          >
            <Plus size={20} />
            Add Your First Partner
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {partners.map((partner) => (
            <div key={partner.id} className="bg-gradient-to-br from-[#FFFBF7] to-amber-50 rounded-2xl p-6 shadow-sm border border-amber-200 hover:shadow-md hover:border-amber-300 transition-all">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 bg-gradient-to-br from-sky-400 to-blue-500 rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-lg">
                    {partner.name?.charAt(0) || '?'}
                  </div>
                  <div>
                    <h3 className="font-semibold text-stone-800">{partner.name}</h3>
                    <div className="flex items-center gap-1 text-stone-500 text-sm">
                      <Phone size={12} />
                      {partner.phone}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`w-3 h-3 rounded-full ${partner.isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-stone-300'}`} />
                  <span className={`text-xs font-medium ${partner.isOnline ? 'text-emerald-600' : 'text-stone-500'}`}>
                    {partner.isOnline ? 'Online' : 'Offline'}
                  </span>
                </div>
              </div>
              
              <div className="space-y-3 text-sm">
                <div className="flex justify-between items-center p-2.5 bg-white/60 rounded-xl">
                  <span className="text-stone-500 flex items-center gap-2">
                    <Bike size={14} /> Vehicle
                  </span>
                  <span className="font-medium text-stone-700">{partner.vehicleType} - {partner.vehicleNumber}</span>
                </div>
                <div className="flex justify-between items-center p-2.5 bg-white/60 rounded-xl">
                  <span className="text-stone-500">Outlet</span>
                  <span className="font-medium text-stone-700">{getOutletName(partner.outletId)}</span>
                </div>
                <div className="flex justify-between items-center p-2.5 bg-white/60 rounded-xl">
                  <span className="text-stone-500">Deliveries</span>
                  <span className="font-semibold text-amber-600">{partner.totalDeliveries || 0}</span>
                </div>
                <div className="flex justify-between items-center p-2.5 bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl border border-amber-200">
                  <span className="text-stone-500">Rating</span>
                  <span className="flex items-center gap-1 font-semibold text-amber-600">
                    <Star size={14} className="text-amber-500 fill-amber-500" />
                    {partner.rating?.toFixed(1) || '0.0'}
                  </span>
                </div>
              </div>

              <button
                onClick={() => handleDelete(partner.id)}
                className="w-full mt-4 px-4 py-2 text-sm border border-rose-200 text-rose-600 rounded-xl hover:bg-rose-50 font-medium transition-all"
              >
                Remove Partner
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add Partner Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gradient-to-br from-[#FFFBF7] to-amber-50 rounded-2xl p-6 w-full max-w-md shadow-2xl border border-amber-200 animate-fade-in">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-stone-800">Add Delivery Partner</h2>
              <button onClick={closeModal} className="p-2 hover:bg-stone-100 rounded-lg"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">Name *</label>
                <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full border border-amber-200 rounded-xl px-4 py-2.5 bg-white/80 focus:bg-white" />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">Phone *</label>
                <input type="tel" required value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="w-full border border-amber-200 rounded-xl px-4 py-2.5 bg-white/80 focus:bg-white" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">Vehicle Type</label>
                  <select value={formData.vehicleType} onChange={(e) => setFormData({ ...formData, vehicleType: e.target.value })} className="w-full border border-amber-200 rounded-xl px-4 py-2.5 bg-white/80 focus:bg-white">
                    <option>Bike</option>
                    <option>Scooter</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">Vehicle No *</label>
                  <input type="text" required value={formData.vehicleNumber} onChange={(e) => setFormData({ ...formData, vehicleNumber: e.target.value })} className="w-full border border-amber-200 rounded-xl px-4 py-2.5 bg-white/80 focus:bg-white" placeholder="KA01AB1234" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">Outlet *</label>
                <select required value={formData.outletId} onChange={(e) => setFormData({ ...formData, outletId: e.target.value })} className="w-full border border-amber-200 rounded-xl px-4 py-2.5 bg-white/80 focus:bg-white">
                  <option value="">Select Outlet</option>
                  {outlets.map(outlet => (
                    <option key={outlet.id} value={outlet.id}>{outlet.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={closeModal} className="flex-1 px-4 py-2.5 border border-stone-300 rounded-xl hover:bg-stone-50 font-medium text-stone-600">Cancel</button>
                <button type="submit" disabled={saving} className="flex-1 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl hover:from-amber-600 hover:to-orange-600 font-medium shadow-lg shadow-amber-200 disabled:opacity-50">
                  {saving ? 'Adding...' : 'Add Partner'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
