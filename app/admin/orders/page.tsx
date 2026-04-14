// app/admin/orders/page.tsx
import { getOrders } from '@/lib/actions/orders';
import OrdersTable from '@/components/admin/OrdersTable';
import { ClipboardList, Wifi } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminOrdersPage() {
  const orders = await getOrders();

  return (
    <div className="p-6 lg:p-10 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <p className="text-brand-600 text-sm font-semibold uppercase tracking-widest mb-1">
            Management
          </p>
          <h1
            className="text-3xl font-bold text-dark-950"
            style={{ fontFamily: 'Playfair Display, serif' }}
          >
            Orders
          </h1>
          <p className="text-dark-500 mt-1">
            Updates in real-time as customers place orders.
          </p>
        </div>
        {/* Live indicator */}
        <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-full px-3 py-1.5 mt-1">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
          </span>
          <span className="text-xs font-semibold text-green-700">Live</span>
        </div>
      </div>

      <OrdersTable initialOrders={orders} />
    </div>
  );
}
