'use client';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'default' | 'purple';
  onClick?: () => void;
  className?: string;
}

const variantClasses = {
  success: 'bg-emerald-100 text-emerald-700 border border-emerald-200',
  warning: 'bg-amber-100 text-amber-700 border border-amber-200',
  danger: 'bg-rose-100 text-rose-700 border border-rose-200',
  info: 'bg-sky-100 text-sky-700 border border-sky-200',
  purple: 'bg-violet-100 text-violet-700 border border-violet-200',
  default: 'bg-stone-100 text-stone-600 border border-stone-200',
};

export default function Badge({ children, variant = 'default', onClick, className = '' }: BadgeProps) {
  const Component = onClick ? 'button' : 'span';
  
  return (
    <Component
      onClick={onClick}
      className={`
        px-3 py-1.5 rounded-lg text-xs font-medium transition-all
        ${variantClasses[variant]}
        ${onClick ? 'cursor-pointer hover:opacity-80' : ''}
        ${className}
      `}
    >
      {children}
    </Component>
  );
}

// Status badge with predefined colors
export function StatusBadge({ status, onClick }: { status: string; onClick?: () => void }) {
  const statusVariants: Record<string, 'success' | 'warning' | 'danger' | 'info' | 'default' | 'purple'> = {
    active: 'success',
    inactive: 'default',
    pending: 'warning',
    confirmed: 'info',
    preparing: 'warning',
    ready: 'purple',
    picked_up: 'info',
    delivered: 'success',
    cancelled: 'danger',
    blocked: 'danger',
    online: 'success',
    offline: 'default',
  };

  return (
    <Badge variant={statusVariants[status] || 'default'} onClick={onClick}>
      {status.replace('_', ' ')}
    </Badge>
  );
}
