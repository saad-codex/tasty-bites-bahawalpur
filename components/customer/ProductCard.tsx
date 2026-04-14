// components/customer/ProductCard.tsx
'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ShoppingBag, MapPin, Loader2 } from 'lucide-react';
import { createOrder } from '@/lib/actions/orders';
import { Product } from '@/types/database';
import toast from 'react-hot-toast';

interface ProductCardProps {
  product: Product;
  isAuthenticated: boolean;
}

export default function ProductCard({ product, isAuthenticated }: ProductCardProps) {
  const [ordering, setOrdering] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [locationText, setLocationText] = useState('');
  const [gettingLocation, setGettingLocation] = useState(false);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const router = useRouter();

  const handleOrderNow = () => {
    if (!isAuthenticated) {
      toast.error('Please sign in to place an order');
      router.push('/login');
      return;
    }
    setShowConfirm(true);
  };

  const getLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation not supported by your browser');
      return;
    }
    setGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        setCoords({ lat, lng });
        // Reverse geocode using a public API
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
          );
          const data = await res.json();
          setLocationText(data.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`);
        } catch {
          setLocationText(`${lat.toFixed(4)}, ${lng.toFixed(4)}`);
        }
        setGettingLocation(false);
      },
      (err) => {
        toast.error('Could not get your location. Please enter it manually.');
        setGettingLocation(false);
      }
    );
  };

  const handleConfirmOrder = async () => {
    if (!locationText.trim()) {
      toast.error('Please add your delivery location');
      return;
    }
    setOrdering(true);
    try {
      await createOrder({
        product_id: product.id,
        location: locationText,
        lat: coords?.lat,
        lng: coords?.lng,
      });
      toast.success('Order placed successfully! 🎉');
      setShowConfirm(false);
      setLocationText('');
      setCoords(null);
      router.push('/orders');
    } catch (err: any) {
      toast.error(err.message || 'Failed to place order');
    } finally {
      setOrdering(false);
    }
  };

  return (
    <>
      <div className="bg-white rounded-2xl overflow-hidden border border-dark-100 shadow-sm card-hover group">
        {/* Image */}
        <div className="relative h-52 overflow-hidden bg-dark-100">
          {product.image_url ? (
            <Image
              src={product.image_url}
              alt={product.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-brand-100 to-brand-200">
              <span className="text-5xl">🍽️</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
        </div>

        {/* Content */}
        <div className="p-5">
          <h3
            className="text-lg font-semibold text-dark-900 mb-1 line-clamp-1"
            style={{ fontFamily: 'Playfair Display, serif' }}
          >
            {product.title}
          </h3>
          {product.description && (
            <p className="text-sm text-dark-500 line-clamp-2 mb-4 leading-relaxed">
              {product.description}
            </p>
          )}
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs text-dark-400 uppercase tracking-wide font-medium">Price</span>
              <p className="text-2xl font-bold text-brand-600">
                ${product.price.toFixed(2)}
              </p>
            </div>
            <button
              onClick={handleOrderNow}
              className="flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-all duration-200 active:scale-95 shadow-sm hover:shadow-md"
            >
              <ShoppingBag className="w-4 h-4" />
              Order Now
            </button>
          </div>
        </div>
      </div>

      {/* Order Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 animate-slide-up">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 bg-brand-100 rounded-xl flex items-center justify-center">
                <ShoppingBag className="w-5 h-5 text-brand-600" />
              </div>
              <div>
                <h3 className="font-semibold text-dark-900" style={{ fontFamily: 'Playfair Display, serif' }}>
                  Confirm Order
                </h3>
                <p className="text-sm text-dark-500">{product.title}</p>
              </div>
            </div>

            <div className="bg-dark-50 rounded-xl p-4 mb-5">
              <div className="flex justify-between text-sm">
                <span className="text-dark-600">Item</span>
                <span className="font-medium text-dark-900">{product.title}</span>
              </div>
              <div className="flex justify-between text-sm mt-2 pt-2 border-t border-dark-200">
                <span className="text-dark-600">Total</span>
                <span className="font-bold text-brand-600 text-lg">${product.price.toFixed(2)}</span>
              </div>
            </div>

            <div className="mb-5">
              <label className="block text-sm font-medium text-dark-700 mb-2">
                Delivery Location *
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={locationText}
                  onChange={(e) => setLocationText(e.target.value)}
                  placeholder="Enter your delivery address..."
                  className="input-field flex-1"
                />
                <button
                  type="button"
                  onClick={getLocation}
                  disabled={gettingLocation}
                  className="flex items-center gap-1.5 px-3 py-2.5 border border-dark-200 rounded-xl text-sm text-dark-600 hover:bg-dark-50 transition-colors whitespace-nowrap"
                  title="Use my location"
                >
                  {gettingLocation ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <MapPin className="w-4 h-4 text-brand-600" />
                  )}
                  <span className="hidden sm:inline">My Location</span>
                </button>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => { setShowConfirm(false); setLocationText(''); setCoords(null); }}
                className="btn-secondary flex-1"
                disabled={ordering}
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmOrder}
                disabled={ordering || !locationText.trim()}
                className="btn-primary flex-1 flex items-center justify-center gap-2"
              >
                {ordering ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Placing...
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    Place Order
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
