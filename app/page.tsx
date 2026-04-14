// app/page.tsx
import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import Navbar from '@/components/ui/Navbar';
import ProductCard from '@/components/customer/ProductCard';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { getProducts } from '@/lib/actions/products';
import { ChefHat, Star, Clock, Truck } from 'lucide-react';
import MenuPage from './menu/page';

async function DealsGrid() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let isAuthenticated = false;
  if (user) {
    const { data: profile } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single();
    isAuthenticated = !!profile;
  }

  const products = await getProducts(true);

  if (products.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="text-6xl mb-4">🍽️</div>
        <h3
          className="text-2xl font-bold text-dark-800 mb-2"
          style={{ fontFamily: 'Playfair Display, serif' }}
        >
          No deals available
        </h3>
        <p className="text-dark-500">Check back soon for amazing offers!</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {products.map((product, i) => (
        <div
          key={product.id}
          className="animate-slide-up"
          style={{ animationDelay: `${i * 60}ms`, animationFillMode: 'both' }}
        >
          <ProductCard product={product} isAuthenticated={isAuthenticated} />
        </div>
      ))}
    </div>
  );
}

function DealsGridSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: 6 }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}

export default async function HomePage() {
  const products = await getProducts(true);
  return (
    <div className="min-h-screen bg-[#faf8f5]">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden bg-dark-950 grain-overlay">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-900/40 via-dark-950 to-dark-950" />
        {/* Decorative circles */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand-600/10 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-brand-800/10 rounded-full blur-3xl -translate-x-1/2 translate-y-1/2" />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-28">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-brand-600/20 border border-brand-600/30 rounded-full px-4 py-1.5 mb-6">
              <Star className="w-3.5 h-3.5 text-brand-400 fill-current" />
              <span className="text-brand-300 text-xs font-semibold uppercase tracking-widest">
                Today's Best Deals
              </span>
            </div>
            <h1
              className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-5"
              style={{ fontFamily: 'Playfair Display, serif' }}
            >
              Extraordinary Food,{' '}
              <span className="text-brand-400 italic">Unbeatable</span> Prices
            </h1>
            <p className="text-dark-300 text-lg leading-relaxed mb-8">
              Handcrafted dishes from our kitchen to your door. Fresh ingredients, bold flavors,
              delivered with care.
            </p>
            <div className="flex flex-wrap gap-6 text-sm text-dark-400">
              {[
                { icon: Clock, text: '30–45 min delivery' },
                { icon: Truck, text: 'Free delivery on orders $30+' },
                { icon: ChefHat, text: 'Chef-crafted daily' },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-brand-500" />
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      <MenuPage  products={products}  />

      {/* Deals */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-brand-600 text-sm font-semibold uppercase tracking-widest mb-1">
              Available Now
            </p>
            <h2
              className="text-3xl font-bold text-dark-950"
              style={{ fontFamily: 'Playfair Display, serif' }}
            >
              Today's Deals
            </h2>
          </div>
        </div>

        <Suspense fallback={<DealsGridSkeleton />}>
          <DealsGrid />
        </Suspense>
      </section>

      {/* Footer */}
      <footer className="border-t border-dark-200 mt-8 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-dark-400">
          <div className="flex items-center gap-2">
            <ChefHat className="w-4 h-4 text-brand-600" />
            <span
              className="font-semibold text-dark-700"
              style={{ fontFamily: 'Playfair Display, serif' }}
            >
              Tasty  Bites
            </span>
          </div>
          <p>© {new Date().getFullYear()} Tasty  Bites. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
