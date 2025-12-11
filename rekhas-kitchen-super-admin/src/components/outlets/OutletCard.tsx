'use client';

import { Edit, Trash2, MapPin, Clock, Store } from 'lucide-react';
import { Card, CardHeader, CardFooter, Badge } from '@/components/ui';
import type { Outlet } from '@/types';

interface OutletCardProps {
  outlet: Outlet;
  onEdit: (outlet: Outlet) => void;
  onDelete: (id: string) => void;
  onToggleAccepting: (outlet: Outlet) => void;
  onToggleStatus: (outlet: Outlet) => void;
}

export default function OutletCard({ outlet, onEdit, onDelete, onToggleAccepting, onToggleStatus }: OutletCardProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start gap-4">
          <div className="p-3 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl shadow-lg">
            <Store className="text-white" size={24} />
          </div>
          <div>
            <h3 className="font-semibold text-lg text-stone-800">{outlet.name}</h3>
            <div className="flex items-center gap-1 text-stone-500 text-sm mt-1">
              <MapPin size={14} />
              {outlet.address}
            </div>
            {outlet.city && (
              <p className="text-stone-400 text-xs mt-0.5">{outlet.city} - {outlet.pincode}</p>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => onEdit(outlet)} className="p-2 text-stone-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all">
            <Edit size={18} />
          </button>
          <button onClick={() => onDelete(outlet.id)} className="p-2 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all">
            <Trash2 size={18} />
          </button>
        </div>
      </CardHeader>

      {/* Stats */}
      {outlet.stats && (
        <div className="grid grid-cols-3 gap-2 mb-4 p-3 bg-white/60 rounded-xl">
          <div className="text-center">
            <p className="text-xs text-stone-500">Orders</p>
            <p className="font-semibold text-stone-800">{outlet.stats.totalOrders || 0}</p>
          </div>
          <div className="text-center border-x border-amber-200">
            <p className="text-xs text-stone-500">Revenue</p>
            <p className="font-semibold text-emerald-600">₹{(outlet.stats.revenue || 0).toLocaleString()}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-stone-500">Rating</p>
            <p className="font-semibold text-amber-600">{outlet.stats.ratings || 0} ⭐</p>
          </div>
        </div>
      )}

      <CardFooter className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-stone-500 text-sm bg-white/60 px-3 py-1.5 rounded-lg">
            <Clock size={14} />
            {outlet.openTime} - {outlet.closeTime}
          </div>
          <span className="text-xs text-stone-400 bg-white/60 px-2 py-1 rounded">
            {outlet.deliveryRadiusKm || 5} km radius
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge 
            variant={outlet.status === 'active' ? 'success' : 'default'}
            onClick={() => onToggleStatus(outlet)}
          >
            {outlet.status || 'active'}
          </Badge>
          <Badge 
            variant={outlet.isAcceptingOrders ? 'info' : 'danger'}
            onClick={() => onToggleAccepting(outlet)}
          >
            {outlet.isAcceptingOrders ? 'Accepting Orders' : 'Not Accepting'}
          </Badge>
        </div>
      </CardFooter>
    </Card>
  );
}
