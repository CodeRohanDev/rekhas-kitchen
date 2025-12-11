'use client';

import { LucideIcon, Plus } from 'lucide-react';
import Button from './Button';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function EmptyState({ icon: Icon, title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="bg-gradient-to-br from-[#FFFBF7] to-amber-50 rounded-2xl p-12 border border-amber-200 text-center flex flex-col items-center">
      <Icon size={64} className="text-amber-300 mb-4" />
      <h3 className="text-xl font-semibold text-stone-700 mb-2">{title}</h3>
      <p className="text-stone-500 mb-6">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} icon={Plus} size="lg">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
