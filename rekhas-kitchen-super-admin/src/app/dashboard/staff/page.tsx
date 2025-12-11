'use client';

import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, X, UserCircle } from 'lucide-react';
import { getStaff, getOutlets, addStaff, updateStaff, deleteStaff } from '@/lib/services';
import type { Staff, Outlet } from '@/types';

const roleColors: Record<string, string> = {
  manager: 'bg-violet-100 text-violet-700 border border-violet-200',
  chef: 'bg-orange-100 text-orange-700 border border-orange-200',
  packer: 'bg-sky-100 text-sky-700 border border-sky-200',
};

const roleGradients: Record<string, string> = {
  manager: 'from-violet-400 to-purple-500',
  chef: 'from-orange-400 to-amber-500',
  packer: 'from-sky-400 to-blue-500',
};

export default function StaffPage() {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [outlets, setOutlets] = useState<Outlet[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    role: 'chef',
    outletId: '',
    isActive: true,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [staffData, outletsData] = await Promise.all([getStaff(), getOutlets()]);
      setStaff(staffData);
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
      if (editingStaff) {
        await updateStaff(editingStaff.id, formData);
      } else {
        await addStaff(formData as Omit<Staff, 'id'>);
      }
      await loadData();
      closeModal();
    } catch (error) {
      console.error('Error saving staff:', error);
      alert('Failed to save staff member');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this staff member?')) return;
    try {
      await deleteStaff(id);
      await loadData();
    } catch (error) {
      console.error('Error deleting staff:', error);
      alert('Failed to delete staff member');
    }
  };

  const handleEdit = (member: Staff) => {
    setEditingStaff(member);
    setFormData({
      name: member.name,
      phone: member.phone,
      email: member.email,
      role: member.role,
      outletId: member.outletId,
      isActive: member.isActive,
    });
    setShowModal(true);
  };

  const toggleActive = async (member: Staff) => {
    try {
      await updateStaff(member.id, { isActive: !member.isActive });
      await loadData();
    } catch (error) {
      console.error('Error updating staff:', error);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingStaff(null);
    setFormData({
      name: '',
      phone: '',
      email: '',
      role: 'chef',
      outletId: '',
      isActive: true,
    });
  };

  const getOutletName = (outletId: string) => {
    return outlets.find(o => o.id === outletId)?.name || 'Unknown';
  };

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-stone-800">Staff Management</h1>
          <p className="text-stone-500 mt-1">Manage restaurant staff members ({staff.length} total)</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white px-5 py-2.5 rounded-xl hover:from-amber-600 hover:to-orange-600 transition-all shadow-lg shadow-amber-200 font-medium"
        >
          <Plus size={20} />
          Add Staff
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-4 border-amber-200 border-t-amber-500 rounded-full animate-spin" />
        </div>
      ) : staff.length === 0 ? (
        <div className="bg-gradient-to-br from-[#FFFBF7] to-amber-50 rounded-2xl p-12 border border-amber-200 text-center">
          <UserCircle size={64} className="mx-auto text-amber-300 mb-4" />
          <h3 className="text-xl font-semibold text-stone-700 mb-2">No staff members yet</h3>
          <p className="text-stone-500 mb-6">Add your first staff member to get started</p>
          <button 
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white px-6 py-3 rounded-xl font-medium"
          >
            <Plus size={20} />
            Add Your First Staff
          </button>
        </div>
      ) : (
        <div className="bg-gradient-to-br from-[#FFFBF7] to-amber-50 rounded-2xl shadow-sm border border-amber-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-amber-100 to-orange-100">
              <tr className="text-left text-sm text-stone-600">
                <th className="px-6 py-4 font-semibold">Name</th>
                <th className="px-6 py-4 font-semibold">Contact</th>
                <th className="px-6 py-4 font-semibold">Role</th>
                <th className="px-6 py-4 font-semibold">Outlet</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {staff.map((member) => (
                <tr key={member.id} className="border-t border-amber-100 hover:bg-white/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 bg-gradient-to-br ${roleGradients[member.role] || 'from-stone-400 to-stone-500'} rounded-full flex items-center justify-center text-white font-semibold shadow-lg`}>
                        {member.name?.charAt(0) || '?'}
                      </div>
                      <span className="font-medium text-stone-800">{member.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-stone-800">{member.phone}</p>
                    <p className="text-sm text-stone-500">{member.email}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize ${roleColors[member.role] || 'bg-stone-100 text-stone-600'}`}>
                      {member.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-stone-600">{getOutletName(member.outletId)}</td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => toggleActive(member)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all ${
                        member.isActive 
                          ? 'bg-emerald-100 text-emerald-700 border border-emerald-200 hover:bg-emerald-200' 
                          : 'bg-stone-100 text-stone-600 border border-stone-200 hover:bg-stone-200'
                      }`}
                    >
                      {member.isActive ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-1">
                      <button onClick={() => handleEdit(member)} className="p-2 text-stone-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all">
                        <Edit size={18} />
                      </button>
                      <button onClick={() => handleDelete(member.id)} className="p-2 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Staff Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gradient-to-br from-[#FFFBF7] to-amber-50 rounded-2xl p-6 w-full max-w-md shadow-2xl border border-amber-200 animate-fade-in">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-stone-800">{editingStaff ? 'Edit Staff' : 'Add Staff Member'}</h2>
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
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">Email *</label>
                <input type="email" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="w-full border border-amber-200 rounded-xl px-4 py-2.5 bg-white/80 focus:bg-white" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">Role *</label>
                  <select required value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })} className="w-full border border-amber-200 rounded-xl px-4 py-2.5 bg-white/80 focus:bg-white">
                    <option value="manager">Manager</option>
                    <option value="chef">Chef</option>
                    <option value="packer">Packer</option>
                  </select>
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
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={closeModal} className="flex-1 px-4 py-2.5 border border-stone-300 rounded-xl hover:bg-stone-50 font-medium text-stone-600">Cancel</button>
                <button type="submit" disabled={saving} className="flex-1 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl hover:from-amber-600 hover:to-orange-600 font-medium shadow-lg shadow-amber-200 disabled:opacity-50">
                  {saving ? 'Saving...' : (editingStaff ? 'Update' : 'Add Staff')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
