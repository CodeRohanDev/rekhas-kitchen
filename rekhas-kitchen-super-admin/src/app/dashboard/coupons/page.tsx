'use client';

import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Tag, Percent, Gift, X } from 'lucide-react';
import { getCoupons, addCoupon, updateCoupon, deleteCoupon } from '@/lib/services';
import type { Coupon } from '@/types';

export default function CouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    code: '',
    type: 'percentage' as 'percentage' | 'fixed',
    value: 0,
    maxDiscount: 0,
    minOrder: 0,
    expiry: '',
    isActive: true,
  });

  useEffect(() => {
    loadCoupons();
  }, []);

  const loadCoupons = async () => {
    try {
      const data = await getCoupons();
      setCoupons(data);
    } catch (error) {
      console.error('Error loading coupons:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const couponData = {
        ...formData,
        code: formData.code.toUpperCase(),
        maxDiscount: formData.type === 'percentage' ? formData.maxDiscount : undefined,
        usageCount: 0,
      };
      if (editingCoupon) {
        await updateCoupon(editingCoupon.id, couponData);
      } else {
        await addCoupon(couponData as Omit<Coupon, 'id'>);
      }
      await loadCoupons();
      closeModal();
    } catch (error) {
      console.error('Error saving coupon:', error);
      alert('Failed to save coupon');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this coupon?')) return;
    try {
      await deleteCoupon(id);
      await loadCoupons();
    } catch (error) {
      console.error('Error deleting coupon:', error);
      alert('Failed to delete coupon');
    }
  };

  const handleEdit = (coupon: Coupon) => {
    setEditingCoupon(coupon);
    setFormData({
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
      maxDiscount: coupon.maxDiscount || 0,
      minOrder: coupon.minOrder,
      expiry: coupon.expiry,
      isActive: coupon.isActive,
    });
    setShowModal(true);
  };

  const toggleActive = async (coupon: Coupon) => {
    try {
      await updateCoupon(coupon.id, { isActive: !coupon.isActive });
      await loadCoupons();
    } catch (error) {
      console.error('Error updating coupon:', error);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingCoupon(null);
    setFormData({
      code: '',
      type: 'percentage',
      value: 0,
      maxDiscount: 0,
      minOrder: 0,
      expiry: '',
      isActive: true,
    });
  };

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-stone-800">Coupons</h1>
          <p className="text-stone-500 mt-1">Manage discount coupons ({coupons.length} total)</p>
        </div>
        <button 
          onClick={() => setShowModal(true)} 
          className="flex items-center gap-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white px-5 py-2.5 rounded-xl hover:from-amber-600 hover:to-orange-600 transition-all shadow-lg shadow-amber-200 font-medium"
        >
          <Plus size={20} />
          Create Coupon
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-4 border-amber-200 border-t-amber-500 rounded-full animate-spin" />
        </div>
      ) : coupons.length === 0 ? (
        <div className="bg-gradient-to-br from-[#FFFBF7] to-amber-50 rounded-2xl p-12 border border-amber-200 text-center">
          <Tag size={64} className="mx-auto text-amber-300 mb-4" />
          <h3 className="text-xl font-semibold text-stone-700 mb-2">No coupons yet</h3>
          <p className="text-stone-500 mb-6">Create your first coupon to offer discounts</p>
          <button 
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white px-6 py-3 rounded-xl font-medium"
          >
            <Plus size={20} />
            Create Your First Coupon
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {coupons.map((coupon) => (
            <div key={coupon.id} className="bg-gradient-to-br from-[#FFFBF7] to-amber-50 rounded-2xl shadow-sm border border-amber-200 overflow-hidden hover:shadow-md hover:border-amber-300 transition-all">
              {/* Coupon Header */}
              <div className="bg-gradient-to-r from-amber-400 to-orange-500 p-4 relative overflow-hidden">
                <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 rounded-full" />
                <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-white/10 rounded-full" />
                <div className="relative flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                      {coupon.type === 'percentage' ? <Percent className="text-white" size={20} /> : <Gift className="text-white" size={20} />}
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-white">{coupon.code}</h3>
                      <p className="text-white/80 text-sm">
                        {coupon.type === 'percentage' ? `${coupon.value}% off` : `₹${coupon.value} off`}
                        {coupon.maxDiscount && ` (max ₹${coupon.maxDiscount})`}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => toggleActive(coupon)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      coupon.isActive 
                        ? 'bg-white text-emerald-600' 
                        : 'bg-white/20 text-white border border-white/30'
                    }`}
                  >
                    {coupon.isActive ? 'Active' : 'Inactive'}
                  </button>
                </div>
              </div>
              
              {/* Coupon Details */}
              <div className="p-5 space-y-3">
                <div className="flex justify-between items-center p-2.5 bg-white/60 rounded-xl">
                  <span className="text-stone-500 text-sm">Min Order</span>
                  <span className="font-semibold text-stone-700">₹{coupon.minOrder}</span>
                </div>
                <div className="flex justify-between items-center p-2.5 bg-white/60 rounded-xl">
                  <span className="text-stone-500 text-sm">Expiry</span>
                  <span className="font-medium text-stone-700">{coupon.expiry || 'No expiry'}</span>
                </div>
                <div className="flex justify-between items-center p-2.5 bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl border border-amber-200">
                  <span className="text-stone-500 text-sm">Used</span>
                  <span className="font-bold text-amber-600">{coupon.usageCount || 0} times</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 p-4 pt-0">
                <button 
                  onClick={() => handleEdit(coupon)}
                  className="flex-1 px-3 py-2.5 text-sm border border-amber-200 rounded-xl hover:bg-amber-50 flex items-center justify-center gap-2 font-medium text-stone-600 transition-all"
                >
                  <Edit size={14} /> Edit
                </button>
                <button 
                  onClick={() => handleDelete(coupon.id)}
                  className="flex-1 px-3 py-2.5 text-sm border border-rose-200 text-rose-600 rounded-xl hover:bg-rose-50 flex items-center justify-center gap-2 font-medium transition-all"
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Coupon Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gradient-to-br from-[#FFFBF7] to-amber-50 rounded-2xl p-6 w-full max-w-md shadow-2xl border border-amber-200 animate-fade-in">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-stone-800">{editingCoupon ? 'Edit Coupon' : 'Create Coupon'}</h2>
              <button onClick={closeModal} className="p-2 hover:bg-stone-100 rounded-lg"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">Coupon Code *</label>
                <input type="text" required value={formData.code} onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })} className="w-full border border-amber-200 rounded-xl px-4 py-2.5 bg-white/80 focus:bg-white uppercase" placeholder="e.g., SAVE20" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">Type *</label>
                  <select required value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value as 'percentage' | 'fixed' })} className="w-full border border-amber-200 rounded-xl px-4 py-2.5 bg-white/80 focus:bg-white">
                    <option value="percentage">Percentage</option>
                    <option value="fixed">Fixed Amount</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">Value *</label>
                  <input type="number" required min="1" value={formData.value} onChange={(e) => setFormData({ ...formData, value: Number(e.target.value) })} className="w-full border border-amber-200 rounded-xl px-4 py-2.5 bg-white/80 focus:bg-white" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">Min Order (₹) *</label>
                  <input type="number" required min="0" value={formData.minOrder} onChange={(e) => setFormData({ ...formData, minOrder: Number(e.target.value) })} className="w-full border border-amber-200 rounded-xl px-4 py-2.5 bg-white/80 focus:bg-white" />
                </div>
                {formData.type === 'percentage' && (
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-2">Max Discount (₹)</label>
                    <input type="number" min="0" value={formData.maxDiscount} onChange={(e) => setFormData({ ...formData, maxDiscount: Number(e.target.value) })} className="w-full border border-amber-200 rounded-xl px-4 py-2.5 bg-white/80 focus:bg-white" placeholder="Optional" />
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">Expiry Date</label>
                <input type="date" value={formData.expiry} onChange={(e) => setFormData({ ...formData, expiry: e.target.value })} className="w-full border border-amber-200 rounded-xl px-4 py-2.5 bg-white/80 focus:bg-white" />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={closeModal} className="flex-1 px-4 py-2.5 border border-stone-300 rounded-xl hover:bg-stone-50 font-medium text-stone-600">Cancel</button>
                <button type="submit" disabled={saving} className="flex-1 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl hover:from-amber-600 hover:to-orange-600 font-medium shadow-lg shadow-amber-200 disabled:opacity-50">
                  {saving ? 'Saving...' : (editingCoupon ? 'Update' : 'Create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
