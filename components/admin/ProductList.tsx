// components/admin/ProductList.tsx
'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { toggleProductStatus, deleteProduct } from '@/lib/actions/products';
import { Product } from '@/types/database';
import ProductForm from './ProductForm';
import { Edit2, Trash2, Eye, EyeOff, X, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

interface ProductListProps {
  products: Product[];
}

export default function ProductList({ products }: ProductListProps) {
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const router = useRouter();

  const handleToggle = async (product: Product) => {
    setTogglingId(product.id);
    try {
      await toggleProductStatus(product.id, product.is_active);
      toast.success(product.is_active ? 'Product hidden from menu' : 'Product visible on menu');
      router.refresh();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this product? This cannot be undone.')) return;
    setDeletingId(id);
    try {
      await deleteProduct(id);
      toast.success('Product deleted');
      router.refresh();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  if (products.length === 0) {
    return (
      <div className="text-center py-16 text-dark-400">
        <div className="text-5xl mb-4">🍽️</div>
        <p className="font-medium text-dark-600">No products yet</p>
        <p className="text-sm mt-1">Add your first deal using the form above.</p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3">
        {products.map((product) => (
          <div
            key={product.id}
            className={`flex items-center gap-4 p-4 rounded-2xl border transition-all duration-200 ${
              product.is_active
                ? 'bg-white border-dark-100 shadow-sm'
                : 'bg-dark-50 border-dark-100 opacity-70'
            }`}
          >
            {/* Image */}
            <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-dark-100 shrink-0">
              {product.image_url ? (
                <Image src={product.image_url} alt={product.title} fill className="object-cover" />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-2xl">🍽️</div>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-dark-900 truncate">{product.title}</h3>
                <span
                  className={`shrink-0 text-xs font-medium px-2 py-0.5 rounded-full ${
                    product.is_active
                      ? 'bg-green-100 text-green-700'
                      : 'bg-dark-100 text-dark-500'
                  }`}
                >
                  {product.is_active ? 'Active' : 'Hidden'}
                </span>
              </div>
              {product.description && (
                <p className="text-sm text-dark-500 truncate mt-0.5">{product.description}</p>
              )}
              <p className="text-brand-600 font-bold text-sm mt-1">${product.price.toFixed(2)}</p>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => handleToggle(product)}
                disabled={togglingId === product.id}
                className="p-2 rounded-lg hover:bg-dark-100 text-dark-500 hover:text-dark-900 transition-colors"
                title={product.is_active ? 'Hide from menu' : 'Show on menu'}
              >
                {togglingId === product.id ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : product.is_active ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
              <button
                onClick={() => setEditingProduct(product)}
                className="p-2 rounded-lg hover:bg-brand-50 text-dark-500 hover:text-brand-600 transition-colors"
                title="Edit product"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDelete(product.id)}
                disabled={deletingId === product.id}
                className="p-2 rounded-lg hover:bg-red-50 text-dark-500 hover:text-red-600 transition-colors"
                title="Delete product"
              >
                {deletingId === product.id ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto animate-slide-up">
            <div className="sticky top-0 bg-white px-6 pt-6 pb-4 border-b border-dark-100 flex items-center justify-between">
              <h2
                className="text-xl font-bold text-dark-900"
                style={{ fontFamily: 'Playfair Display, serif' }}
              >
                Edit Product
              </h2>
              <button
                onClick={() => setEditingProduct(null)}
                className="p-2 hover:bg-dark-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              <ProductForm
                product={editingProduct}
                onSuccess={() => setEditingProduct(null)}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
