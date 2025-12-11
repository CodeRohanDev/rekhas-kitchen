'use client';

import { useState, useEffect } from 'react';
import { Plus, Store } from 'lucide-react';
import { getOutlets, addOutlet, updateOutlet, deleteOutlet } from '@/lib/services';
import { Modal, Button, PageHeader, EmptyState, PageLoader } from '@/components/ui';
import OutletCard from '@/components/outlets/OutletCard';
import OutletForm, { 
  OutletFormData, 
  initialOutletFormData, 
  outletToFormData, 
  formDataToOutlet 
} from '@/components/outlets/OutletForm';
import type { Outlet } from '@/types';

export default function OutletsPage() {
  const [outlets, setOutlets] = useState<Outlet[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingOutlet, setEditingOutlet] = useState<Outlet | null>(null);
  const [formData, setFormData] = useState<OutletFormData>(initialOutletFormData);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadOutlets();
  }, []);

  const loadOutlets = async () => {
    try {
      const data = await getOutlets();
      setOutlets(data);
    } catch (error) {
      console.error('Error loading outlets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const outletData = formDataToOutlet(formData);
      if (editingOutlet) {
        await updateOutlet(editingOutlet.id, outletData);
      } else {
        await addOutlet(outletData);
      }
      await loadOutlets();
      closeModal();
    } catch (error) {
      console.error('Error saving outlet:', error);
      alert('Failed to save outlet');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this outlet?')) return;
    try {
      await deleteOutlet(id);
      await loadOutlets();
    } catch (error) {
      console.error('Error deleting outlet:', error);
      alert('Failed to delete outlet');
    }
  };

  const handleEdit = (outlet: Outlet) => {
    setEditingOutlet(outlet);
    setFormData(outletToFormData(outlet));
    setShowModal(true);
  };

  const handleToggleAccepting = async (outlet: Outlet) => {
    try {
      await updateOutlet(outlet.id, { isAcceptingOrders: !outlet.isAcceptingOrders });
      await loadOutlets();
    } catch (error) {
      console.error('Error updating outlet:', error);
    }
  };

  const handleToggleStatus = async (outlet: Outlet) => {
    try {
      const newStatus = outlet.status === 'active' ? 'inactive' : 'active';
      await updateOutlet(outlet.id, { status: newStatus });
      await loadOutlets();
    } catch (error) {
      console.error('Error updating outlet:', error);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingOutlet(null);
    setFormData(initialOutletFormData);
  };

  if (loading) return <PageLoader />;

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Outlets"
        description="Manage your restaurant outlets"
        actions={
          <Button onClick={() => setShowModal(true)} icon={Plus}>
            Add Outlet
          </Button>
        }
      />

      {outlets.length === 0 ? (
        <EmptyState
          icon={Store}
          title="No outlets yet"
          description="Add your first outlet to get started"
          actionLabel="Add Your First Outlet"
          onAction={() => setShowModal(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {outlets.map((outlet) => (
            <OutletCard
              key={outlet.id}
              outlet={outlet}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onToggleAccepting={handleToggleAccepting}
              onToggleStatus={handleToggleStatus}
            />
          ))}
        </div>
      )}

      <Modal
        isOpen={showModal}
        onClose={closeModal}
        title={editingOutlet ? 'Edit Outlet' : 'Add New Outlet'}
        maxWidth="lg"
      >
        <OutletForm
          formData={formData}
          onChange={setFormData}
          onSubmit={handleSubmit}
          onCancel={closeModal}
          isEditing={!!editingOutlet}
          saving={saving}
        />
      </Modal>
    </div>
  );
}
