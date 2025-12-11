'use client';

import { Input, Textarea, Select, Checkbox } from '@/components/ui';
import Button from '@/components/ui/Button';
import MapPicker from '@/components/ui/MapPicker';
import type { Outlet } from '@/types';

export interface OutletFormData {
  name: string;
  address: string;
  lat: string;
  lng: string;
  city: string;
  pincode: string;
  status: string;
  isAcceptingOrders: boolean;
  openTime: string;
  closeTime: string;
  deliveryRadiusKm: number;
  gstNumber: string;
  imageUrl: string;
}

interface OutletFormProps {
  formData: OutletFormData;
  onChange: (data: OutletFormData) => void;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
  isEditing: boolean;
  saving: boolean;
}

export const initialOutletFormData: OutletFormData = {
  name: '',
  address: '',
  lat: '',
  lng: '',
  city: '',
  pincode: '',
  status: 'active',
  isAcceptingOrders: true,
  openTime: '09:00',
  closeTime: '22:00',
  deliveryRadiusKm: 5,
  gstNumber: '',
  imageUrl: '',
};

export function outletToFormData(outlet: Outlet): OutletFormData {
  return {
    name: outlet.name,
    address: outlet.address,
    lat: outlet.lat?.toString() || '',
    lng: outlet.lng?.toString() || '',
    city: outlet.city || '',
    pincode: outlet.pincode || '',
    status: outlet.status || 'active',
    isAcceptingOrders: outlet.isAcceptingOrders ?? true,
    openTime: outlet.openTime || '09:00',
    closeTime: outlet.closeTime || '22:00',
    deliveryRadiusKm: outlet.deliveryRadiusKm || 5,
    gstNumber: outlet.gstNumber || '',
    imageUrl: outlet.imageUrl || '',
  };
}

export function formDataToOutlet(formData: OutletFormData): Omit<Outlet, 'id'> {
  return {
    name: formData.name,
    address: formData.address,
    lat: parseFloat(formData.lat) || 0,
    lng: parseFloat(formData.lng) || 0,
    city: formData.city,
    pincode: formData.pincode,
    status: formData.status as 'active' | 'inactive',
    isAcceptingOrders: formData.isAcceptingOrders,
    openTime: formData.openTime,
    closeTime: formData.closeTime,
    deliveryRadiusKm: formData.deliveryRadiusKm,
    gstNumber: formData.gstNumber || undefined,
    imageUrl: formData.imageUrl || undefined,
    stats: { totalOrders: 0, revenue: 0, ratings: 0 },
  };
}

export default function OutletForm({ formData, onChange, onSubmit, onCancel, isEditing, saving }: OutletFormProps) {
  const update = (field: keyof OutletFormData, value: string | number | boolean) => {
    onChange({ ...formData, [field]: value });
  };

  const handleLocationChange = (lat: number, lng: number) => {
    onChange({ ...formData, lat: lat.toString(), lng: lng.toString() });
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Input
        label="Outlet Name"
        required
        value={formData.name}
        onChange={(e) => update('name', e.target.value)}
        placeholder="e.g., Rekha's Kitchen - Main Branch"
      />

      <Textarea
        label="Full Address"
        required
        value={formData.address}
        onChange={(e) => update('address', e.target.value)}
        placeholder="Complete street address"
        rows={2}
      />

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="City"
          required
          value={formData.city}
          onChange={(e) => update('city', e.target.value)}
          placeholder="e.g., Bangalore"
        />
        <Input
          label="Pincode"
          required
          value={formData.pincode}
          onChange={(e) => update('pincode', e.target.value)}
          placeholder="e.g., 560001"
        />
      </div>

      {/* Map Picker for Location */}
      <MapPicker
        lat={parseFloat(formData.lat) || 0}
        lng={parseFloat(formData.lng) || 0}
        onLocationChange={handleLocationChange}
        height="250px"
      />

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Open Time"
          type="time"
          value={formData.openTime}
          onChange={(e) => update('openTime', e.target.value)}
        />
        <Input
          label="Close Time"
          type="time"
          value={formData.closeTime}
          onChange={(e) => update('closeTime', e.target.value)}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Delivery Radius (km)"
          type="number"
          min={1}
          value={formData.deliveryRadiusKm}
          onChange={(e) => update('deliveryRadiusKm', Number(e.target.value))}
        />
        <Select
          label="Status"
          value={formData.status}
          onChange={(v) => update('status', v)}
          options={[
            { value: 'active', label: 'Active' },
            { value: 'inactive', label: 'Inactive' },
          ]}
        />
      </div>

      <Input
        label="GST Number"
        value={formData.gstNumber}
        onChange={(e) => update('gstNumber', e.target.value)}
        placeholder="e.g., 29ABCDE1234F1Z5"
      />

      <Input
        label="Image URL"
        type="url"
        value={formData.imageUrl}
        onChange={(e) => update('imageUrl', e.target.value)}
        placeholder="https://..."
      />

      <Checkbox
        id="isAcceptingOrders"
        label="Currently accepting orders"
        hint="Uncheck for temporary closures (power cut, staff shortage, etc.)"
        checked={formData.isAcceptingOrders}
        onChange={(e) => update('isAcceptingOrders', e.target.checked)}
      />

      <div className="flex gap-3 pt-4">
        <Button variant="secondary" onClick={onCancel} fullWidth>
          Cancel
        </Button>
        <Button type="submit" disabled={saving} fullWidth>
          {saving ? 'Saving...' : isEditing ? 'Update Outlet' : 'Add Outlet'}
        </Button>
      </div>
    </form>
  );
}
