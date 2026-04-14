// app/admin/page.tsx
import { getProducts } from '@/lib/actions/products';
import ProductForm from '@/components/admin/ProductForm';
import ProductList from '@/components/admin/ProductList';
import { Plus, Package } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminProductsPage() {
  const products = await getProducts();

  const activeCount = products.filter((p) => p.is_active).length;
  const inactiveCount = products.length - activeCount;

  return (
    <div className="p-6 lg:p-10 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <p className="text-brand-600 text-sm font-semibold uppercase tracking-widest mb-1">
          Management
        </p>
        <h1
          className="text-3xl font-bold text-dark-950"
          style={{ fontFamily: 'Playfair Display, serif' }}
        >
          Products & Deals
        </h1>
        <p className="text-dark-500 mt-1">
          {activeCount} active · {inactiveCount} hidden · {products.length} total
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Add product form */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-sm border border-dark-100 p-6 sticky top-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-9 h-9 bg-brand-100 rounded-xl flex items-center justify-center">
                <Plus className="w-5 h-5 text-brand-600" />
              </div>
              <h2
                className="text-lg font-bold text-dark-900"
                style={{ fontFamily: 'Playfair Display, serif' }}
              >
                New Product
              </h2>
            </div>
            <ProductForm />
          </div>
        </div>

        {/* Product list */}
        <div className="lg:col-span-3">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 bg-dark-100 rounded-xl flex items-center justify-center">
              <Package className="w-5 h-5 text-dark-600" />
            </div>
            <h2
              className="text-lg font-bold text-dark-900"
              style={{ fontFamily: 'Playfair Display, serif' }}
            >
              All Products
            </h2>
          </div>
          <ProductList products={products} />
        </div>
      </div>
    </div>
  );
}
