// app/orders/page.tsx
import { redirect } from 'next/navigation';
import Image from 'next/image';
import Navbar from '@/components/ui/Navbar';
import StatusBadge from '@/components/ui/StatusBadge';
import { createClient } from '@/lib/supabase/server';
import { getUserOrders } from '@/lib/actions/orders';
import { ShoppingBag, MapPin, Calendar } from 'lucide-react';

export default async function OrdersPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const orders = await getUserOrders();

  return (
    <div className="min-h-screen bg-[#faf8f5]">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <div className="mb-8">
          <p className="text-brand-600 text-sm font-semibold uppercase tracking-widest mb-1">
            Your Account
          </p>
          <h1
            className="text-3xl font-bold text-dark-950"
            style={{ fontFamily: 'Playfair Display, serif' }}
          >
            Order History
          </h1>
          <p className="text-dark-500 mt-1">{orders.length} total order{orders.length !== 1 ? 's' : ''}</p>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-dark-100 shadow-sm">
            <div className="text-6xl mb-4">🛍️</div>
            <h3
              className="text-xl font-bold text-dark-800 mb-2"
              style={{ fontFamily: 'Playfair Display, serif' }}
            >
              No orders yet
            </h3>
            <p className="text-dark-500 mb-6">Start exploring our amazing deals!</p>
            <a
              href="/"
              className="inline-flex items-center gap-2 btn-primary"
            >
              <ShoppingBag className="w-4 h-4" />
              Browse Deals
            </a>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order, i) => {
              const product = order.product as any;
              return (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl border border-dark-100 shadow-sm p-5 animate-slide-up"
                  style={{ animationDelay: `${i * 50}ms`, animationFillMode: 'both' }}
                >
                  <div className="flex items-start gap-4">
                    {/* Product image */}
                    <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-dark-100 shrink-0">
                      {product?.image_url ? (
                        <Image src={product.image_url} alt={product.title} fill className="object-cover" />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center text-2xl">🍽️</div>
                      )}
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 flex-wrap mb-2">
                        <h3 className="font-semibold text-dark-900">
                          {product?.title ?? 'Unknown Product'}
                        </h3>
                        <StatusBadge status={order.status} />
                      </div>

                      <p className="text-brand-600 font-bold text-sm mb-2">
                        ${product?.price?.toFixed(2)}
                      </p>

                      <div className="space-y-1">
                        {order.location && (
                          <div className="flex items-start gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-dark-400 mt-0.5 shrink-0" />
                            <span className="text-xs text-dark-500 line-clamp-1">{order.location}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-dark-400" />
                          <span className="text-xs text-dark-400">
                            {new Date(order.created_at).toLocaleString('en-US', {
                              dateStyle: 'medium',
                              timeStyle: 'short',
                            })}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
