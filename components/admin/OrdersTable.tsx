// components/admin/OrdersTable.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useRealtimeOrders } from '@/hooks/useRealtimeOrders';
import { updateOrderStatus } from '@/lib/actions/orders';
import { Order, OrderStatus } from '@/types/database';
import StatusBadge from '@/components/ui/StatusBadge';
import { MapPin, User, Package, Check, X, Loader2, Search, Filter } from 'lucide-react';
import toast from 'react-hot-toast';

interface OrdersTableProps {
  initialOrders: Order[];
}

export default function OrdersTable({ initialOrders }: OrdersTableProps) {
  const orders = useRealtimeOrders(initialOrders);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<OrderStatus | 'all'>('all');
  const router = useRouter();

  const handleStatus = async (id: string, status: OrderStatus) => {
    setUpdatingId(id);
    try {
      await updateOrderStatus(id, status);
      toast.success(`Order ${status}`);
      router.refresh();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = orders.filter((order) => {
    const matchesStatus = filterStatus === 'all' || order.status === filterStatus;
    const term = search.toLowerCase();
    const matchesSearch =
      !term ||
      (order.user as any)?.name?.toLowerCase().includes(term) ||
      (order.user as any)?.email?.toLowerCase().includes(term) ||
      (order.product as any)?.title?.toLowerCase().includes(term) ||
      order.location?.toLowerCase().includes(term);
    return matchesStatus && matchesSearch;
  });

  const stats = {
    total: orders.length,
    pending: orders.filter((o) => o.status === 'pending').length,
    confirmed: orders.filter((o) => o.status === 'confirmed').length,
    cancelled: orders.filter((o) => o.status === 'cancelled').length,
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Orders', value: stats.total, color: 'text-dark-900', bg: 'bg-dark-50' },
          { label: 'Pending', value: stats.pending, color: 'text-amber-700', bg: 'bg-amber-50' },
          { label: 'Confirmed', value: stats.confirmed, color: 'text-green-700', bg: 'bg-green-50' },
          { label: 'Cancelled', value: stats.cancelled, color: 'text-red-700', bg: 'bg-red-50' },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className={`${bg} rounded-2xl p-4`}>
            <p className="text-xs font-medium text-dark-500 uppercase tracking-wide">{label}</p>
            <p className={`text-3xl font-bold mt-1 ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer, product, location..."
            className="input-field pl-9"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as OrderStatus | 'all')}
            className="input-field pl-9 pr-8 appearance-none cursor-pointer min-w-[160px]"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-dark-400">
          <div className="text-4xl mb-3">📋</div>
          <p className="font-medium text-dark-600">No orders found</p>
          <p className="text-sm mt-1">
            {search || filterStatus !== 'all' ? 'Try adjusting your filters.' : 'Orders will appear here in real-time.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((order) => {
            const user = order.user as any;
            const product = order.product as any;
            const isUpdating = updatingId === order.id;

            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-dark-100 shadow-sm p-5 transition-all duration-200 hover:shadow-md"
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  {/* Product image */}
                  <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-dark-100 shrink-0">
                    {product?.image_url ? (
                      <Image src={product.image_url} alt={product.title} fill className="object-cover" />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-xl">🍽️</div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <Package className="w-3.5 h-3.5 text-dark-400" />
                          <span className="font-semibold text-dark-900 text-sm">
                            {product?.title ?? 'Unknown Product'}
                          </span>
                          <span className="text-brand-600 font-bold text-sm">
                            ${product?.price?.toFixed(2)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <User className="w-3.5 h-3.5 text-dark-400" />
                          <span className="text-sm text-dark-600">
                            {user?.name ?? user?.email ?? user?.phone ?? 'Unknown Customer'}
                          </span>
                          {user?.phone && (
                            <span className="text-xs text-dark-400">· {user.phone}</span>
                          )}
                        </div>
                        {order.location && (
                          <div className="flex items-start gap-2 mt-1">
                            <MapPin className="w-3.5 h-3.5 text-dark-400 mt-0.5 shrink-0" />
                            <span className="text-xs text-dark-500 line-clamp-2">{order.location}</span>
                          </div>
                        )}
                      </div>
                      <StatusBadge status={order.status} />
                    </div>

                    <p className="text-xs text-dark-400">
                      {new Date(order.created_at).toLocaleString('en-US', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </p>
                  </div>

                  {/* Actions */}
                  {order.status === 'pending' && (
                    <div className="flex gap-2 shrink-0">
                      <button
                        onClick={() => handleStatus(order.id, 'confirmed')}
                        disabled={isUpdating}
                        className="flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-semibold px-3 py-2 rounded-lg transition-all active:scale-95"
                      >
                        {isUpdating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                        Confirm
                      </button>
                      <button
                        onClick={() => handleStatus(order.id, 'cancelled')}
                        disabled={isUpdating}
                        className="flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold px-3 py-2 rounded-lg transition-all active:scale-95"
                      >
                        {isUpdating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <X className="w-3.5 h-3.5" />}
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
