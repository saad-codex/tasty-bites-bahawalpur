// components/ui/StatusBadge.tsx
import { OrderStatus } from '@/types/database';
import { Clock, CheckCircle, XCircle } from 'lucide-react';

interface StatusBadgeProps {
  status: OrderStatus;
  size?: 'sm' | 'md';
}

export default function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const config = {
    pending: {
      label: 'Pending',
      icon: Clock,
      className: 'badge-pending',
    },
    confirmed: {
      label: 'Confirmed',
      icon: CheckCircle,
      className: 'badge-confirmed',
    },
    cancelled: {
      label: 'Cancelled',
      icon: XCircle,
      className: 'badge-cancelled',
    },
  };

  const { label, icon: Icon, className } = config[status];

  return (
    <span className={`inline-flex items-center gap-1 ${className} ${size === 'sm' ? 'text-xs px-2 py-0.5' : ''}`}>
      <Icon className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
      {label}
    </span>
  );
}
