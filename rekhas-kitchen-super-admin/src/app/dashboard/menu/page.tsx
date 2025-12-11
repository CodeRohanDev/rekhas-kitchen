'use client';

import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Search, UtensilsCrossed, X, FolderPlus } from 'lucide-react';
import { getMenuItems, getCategories, getOutlets, addMenuItem, updateMenuItem, deleteMenuItem, addCategory } from '@/lib/services';
import type { MenuItem, MenuCategory, Outlet } from '@/types';

export default function MenuPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [outlets, setOutlets] = useState<Outlet[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedOutlet, setSelectedOutlet] = useState<string>('');
  const [showModal, setShowModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: 0,
    categoryId: '',
    veg: true,
    preparationTimeMinutes: 15,
    isAvailable: true,
  });

  const [categoryForm, setCategoryForm] = useState({ name: '', outletId: '' });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [itemsData, categoriesData, outletsData] = await Promise.all([
        getMenuItems(),
        getCategories(),
        getOutlets(),
      ]);
      setItems(itemsData);
      setCategories(categoriesData);
      setOutlets(outletsData);
      if (outletsData.length > 0 && !selectedOutlet) {
        setSelectedOutlet(outletsData[0].id);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredItems = items.filter(item => {
    const matchesCategory = !selectedCategory || item.categoryId === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesOutlet = !selectedOutlet || item.outletId === selectedOutlet;
    return matchesCategory && matchesSearch && matchesOutlet;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOutlet) {
      alert('Please select an outlet first');
      return;
    }
    setSaving(true);
    try {
      const itemData = {
        ...formData,
        outletId: selectedOutlet,
        tags: [],
        stats: { rating: 0, ratingCount: 0, orderedCount: 0 },
      };
      if (editingItem) {
        await updateMenuItem(editingItem.id, itemData);
      } else {
        await addMenuItem(itemData as Omit<MenuItem, 'id'>);
      }
      await loadData();
      closeModal();
    } catch (error) {
      console.error('Error saving item:', error);
      alert('Failed to save item');
    } finally {
      setSaving(false);
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryForm.outletId) {
      alert('Please select an outlet');
      return;
    }
    setSaving(true);
    try {
      await addCategory({
        name: categoryForm.name,
        outletId: categoryForm.outletId,
        isActive: true,
        sortOrder: categories.length,
      });
      await loadData();
      setShowCategoryModal(false);
      setCategoryForm({ name: '', outletId: '' });
    } catch (error) {
      console.error('Error adding category:', error);
      alert('Failed to add category');
    } finally {
      setSaving(false);
    }
  };

  const toggleAvailability = async (item: MenuItem) => {
    try {
      await updateMenuItem(item.id, { isAvailable: !item.isAvailable });
      await loadData();
    } catch (error) {
      console.error('Error updating item:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this item?')) return;
    try {
      await deleteMenuItem(id);
      await loadData();
    } catch (error) {
      console.error('Error deleting item:', error);
    }
  };

  const handleEdit = (item: MenuItem) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      description: item.description || '',
      price: item.price,
      categoryId: item.categoryId,
      veg: item.veg,
      preparationTimeMinutes: item.preparationTimeMinutes || 15,
      isAvailable: item.isAvailable,
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingItem(null);
    setFormData({
      name: '',
      description: '',
      price: 0,
      categoryId: '',
      veg: true,
      preparationTimeMinutes: 15,
      isAvailable: true,
    });
  };

  const getCategoryName = (categoryId: string) => {
    return categories.find(c => c.id === categoryId)?.name || 'Uncategorized';
  };

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-stone-800">Menu Management</h1>
          <p className="text-stone-500 mt-1">Manage categories and menu items</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setShowCategoryModal(true)}
            className="flex items-center gap-2 bg-white border border-amber-300 text-amber-700 px-4 py-2.5 rounded-xl hover:bg-amber-50 transition-all font-medium"
          >
            <FolderPlus size={20} />
            Add Category
          </button>
          <button 
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white px-5 py-2.5 rounded-xl hover:from-amber-600 hover:to-orange-600 transition-all shadow-lg shadow-amber-200 font-medium"
          >
            <Plus size={20} />
            Add Item
          </button>
        </div>
      </div>

      {/* Outlet Selector */}
      {outlets.length > 0 && (
        <div className="mb-6">
          <select
            value={selectedOutlet}
            onChange={(e) => setSelectedOutlet(e.target.value)}
            className="px-4 py-2.5 border border-amber-200 rounded-xl bg-white focus:ring-2 focus:ring-amber-200"
          >
            {outlets.map(outlet => (
              <option key={outlet.id} value={outlet.id}>{outlet.name}</option>
            ))}
          </select>
        </div>
      )}

      {/* Categories */}
      <div className="flex gap-3 mb-6 overflow-x-auto pb-2">
        <button
          onClick={() => setSelectedCategory(null)}
          className={`px-5 py-2.5 rounded-xl whitespace-nowrap transition-all font-medium ${
            !selectedCategory 
              ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-200' 
              : 'bg-white text-stone-600 hover:bg-amber-50 border border-amber-200'
          }`}
        >
          All Items ({items.filter(i => !selectedOutlet || i.outletId === selectedOutlet).length})
        </button>
        {categories.filter(c => !selectedOutlet || c.outletId === selectedOutlet).map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-5 py-2.5 rounded-xl whitespace-nowrap transition-all font-medium ${
              selectedCategory === cat.id 
                ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-200' 
                : 'bg-white text-stone-600 hover:bg-amber-50 border border-amber-200'
            }`}
          >
            {cat.name} ({items.filter(i => i.categoryId === cat.id).length})
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={20} />
        <input
          type="text"
          placeholder="Search menu items..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-12 pr-4 py-3 border border-amber-200 rounded-xl bg-white focus:ring-2 focus:ring-amber-200 focus:border-amber-400"
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-4 border-amber-200 border-t-amber-500 rounded-full animate-spin" />
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="bg-gradient-to-br from-[#FFFBF7] to-amber-50 rounded-2xl p-12 border border-amber-200 text-center">
          <UtensilsCrossed size={64} className="mx-auto text-amber-300 mb-4" />
          <h3 className="text-xl font-semibold text-stone-700 mb-2">No menu items yet</h3>
          <p className="text-stone-500 mb-6">Add your first menu item to get started</p>
          <button 
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white px-6 py-3 rounded-xl font-medium"
          >
            <Plus size={20} />
            Add Your First Item
          </button>
        </div>
      ) : (
        <div className="bg-gradient-to-br from-[#FFFBF7] to-amber-50 rounded-2xl shadow-sm border border-amber-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-amber-100 to-orange-100">
              <tr className="text-left text-sm text-stone-600">
                <th className="px-6 py-4 font-semibold">Item</th>
                <th className="px-6 py-4 font-semibold">Category</th>
                <th className="px-6 py-4 font-semibold">Price</th>
                <th className="px-6 py-4 font-semibold">Type</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item) => (
                <tr key={item.id} className="border-t border-amber-100 hover:bg-white/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-amber-100 to-orange-100 rounded-lg flex items-center justify-center">
                        <UtensilsCrossed size={18} className="text-amber-600" />
                      </div>
                      <div>
                        <span className="font-medium text-stone-800">{item.name}</span>
                        {item.description && <p className="text-xs text-stone-500 truncate max-w-[200px]">{item.description}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-stone-500">{getCategoryName(item.categoryId)}</td>
                  <td className="px-6 py-4 font-semibold text-stone-800">₹{item.price}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${item.veg ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                      {item.veg ? 'Veg' : 'Non-Veg'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => toggleAvailability(item)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        item.isAvailable 
                          ? 'bg-emerald-100 text-emerald-700 border border-emerald-200 hover:bg-emerald-200' 
                          : 'bg-rose-100 text-rose-700 border border-rose-200 hover:bg-rose-200'
                      }`}
                    >
                      {item.isAvailable ? 'Available' : 'Unavailable'}
                    </button>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-1">
                      <button onClick={() => handleEdit(item)} className="p-2 text-stone-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all">
                        <Edit size={18} />
                      </button>
                      <button onClick={() => handleDelete(item.id)} className="p-2 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all">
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

      {/* Add/Edit Item Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gradient-to-br from-[#FFFBF7] to-amber-50 rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl border border-amber-200 animate-fade-in">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-stone-800">{editingItem ? 'Edit Item' : 'Add Menu Item'}</h2>
              <button onClick={closeModal} className="p-2 hover:bg-stone-100 rounded-lg"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">Item Name *</label>
                <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full border border-amber-200 rounded-xl px-4 py-2.5 bg-white/80 focus:bg-white" />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">Category *</label>
                <select required value={formData.categoryId} onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })} className="w-full border border-amber-200 rounded-xl px-4 py-2.5 bg-white/80 focus:bg-white">
                  <option value="">Select Category</option>
                  {categories.filter(c => !selectedOutlet || c.outletId === selectedOutlet).map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">Description</label>
                <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="w-full border border-amber-200 rounded-xl px-4 py-2.5 bg-white/80 focus:bg-white" rows={2} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">Price (₹) *</label>
                  <input type="number" required min="0" value={formData.price} onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })} className="w-full border border-amber-200 rounded-xl px-4 py-2.5 bg-white/80 focus:bg-white" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">Type</label>
                  <select value={formData.veg ? 'veg' : 'nonveg'} onChange={(e) => setFormData({ ...formData, veg: e.target.value === 'veg' })} className="w-full border border-amber-200 rounded-xl px-4 py-2.5 bg-white/80 focus:bg-white">
                    <option value="veg">Vegetarian</option>
                    <option value="nonveg">Non-Vegetarian</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">Prep Time (minutes)</label>
                <input type="number" min="1" value={formData.preparationTimeMinutes} onChange={(e) => setFormData({ ...formData, preparationTimeMinutes: Number(e.target.value) })} className="w-full border border-amber-200 rounded-xl px-4 py-2.5 bg-white/80 focus:bg-white" />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={closeModal} className="flex-1 px-4 py-2.5 border border-stone-300 rounded-xl hover:bg-stone-50 font-medium text-stone-600">Cancel</button>
                <button type="submit" disabled={saving} className="flex-1 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl hover:from-amber-600 hover:to-orange-600 font-medium shadow-lg shadow-amber-200 disabled:opacity-50">
                  {saving ? 'Saving...' : (editingItem ? 'Update' : 'Add Item')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Category Modal */}
      {showCategoryModal && (
        <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gradient-to-br from-[#FFFBF7] to-amber-50 rounded-2xl p-6 w-full max-w-sm shadow-2xl border border-amber-200 animate-fade-in">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-stone-800">Add Category</h2>
              <button onClick={() => setShowCategoryModal(false)} className="p-2 hover:bg-stone-100 rounded-lg"><X size={20} /></button>
            </div>
            <form onSubmit={handleAddCategory} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">Category Name *</label>
                <input type="text" required value={categoryForm.name} onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })} className="w-full border border-amber-200 rounded-xl px-4 py-2.5 bg-white/80 focus:bg-white" placeholder="e.g., Starters, Main Course" />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">Outlet *</label>
                <select required value={categoryForm.outletId} onChange={(e) => setCategoryForm({ ...categoryForm, outletId: e.target.value })} className="w-full border border-amber-200 rounded-xl px-4 py-2.5 bg-white/80 focus:bg-white">
                  <option value="">Select Outlet</option>
                  {outlets.map(outlet => (
                    <option key={outlet.id} value={outlet.id}>{outlet.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowCategoryModal(false)} className="flex-1 px-4 py-2.5 border border-stone-300 rounded-xl hover:bg-stone-50 font-medium text-stone-600">Cancel</button>
                <button type="submit" disabled={saving} className="flex-1 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl font-medium disabled:opacity-50">
                  {saving ? 'Adding...' : 'Add Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
