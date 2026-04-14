// components/ui/Navbar.tsx
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { signOut } from '@/lib/actions/auth';
import { useAuth } from '@/hooks/useAuth';
import { ShoppingBag, User, LogOut, Menu, X, ChefHat, ClipboardList } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { profile, loading, isAdmin, isAuthenticated } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    toast.success('Signed out successfully');
    router.push('/');
  };

  return (
    <nav className="sticky top-0 z-50 bg-[#faf8f5]/90 backdrop-blur-md border-b border-[#e8ddd2]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 bg-brand-600 rounded-xl flex items-center justify-center shadow-sm group-hover:bg-brand-700 transition-colors">
              <ChefHat className="w-5 h-5 text-white" />
            </div>
            <span
              className="text-xl font-bold text-dark-950"
              style={{ fontFamily: 'Playfair Display, serif' }}
            >
              Tasty  Bites
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden sm:flex items-center gap-3">
            {!loading && (
              <>
                {isAuthenticated ? (
                  <>
                    {isAdmin && (
                      <>
                        <Link
                          href="/admin"
                          className="flex items-center gap-1.5 text-sm font-medium text-dark-600 hover:text-brand-600 transition-colors px-3 py-2 rounded-lg hover:bg-brand-50"
                        >
                          <ChefHat className="w-4 h-4" />
                          Products
                        </Link>
                        <Link
                          href="/admin/orders"
                          className="flex items-center gap-1.5 text-sm font-medium text-dark-600 hover:text-brand-600 transition-colors px-3 py-2 rounded-lg hover:bg-brand-50"
                        >
                          <ClipboardList className="w-4 h-4" />
                          Orders
                        </Link>
                      </>
                    )}
                    {!isAdmin && (
                      <Link
                        href="/orders"
                        className="flex items-center gap-1.5 text-sm font-medium text-dark-600 hover:text-brand-600 transition-colors px-3 py-2 rounded-lg hover:bg-brand-50"
                      >
                        <ShoppingBag className="w-4 h-4" />
                        My Orders
                      </Link>
                    )}
                    <div className="flex items-center gap-2 pl-2 border-l border-dark-200">
                      <div className="w-8 h-8 bg-brand-100 rounded-full flex items-center justify-center">
                        <User className="w-4 h-4 text-brand-700" />
                      </div>
                      <span className="text-sm font-medium text-dark-700 max-w-[120px] truncate">
                        {profile?.name ?? profile?.email ?? profile?.phone ?? 'User'}
                      </span>
                      <button
                        onClick={handleSignOut}
                        className="flex items-center gap-1 text-sm text-dark-500 hover:text-red-600 transition-colors ml-1 p-1.5 rounded-lg hover:bg-red-50"
                        title="Sign out"
                      >
                        <LogOut className="w-4 h-4" />
                      </button>
                    </div>
                  </>
                ) : (
                  <Link href="/login" className="btn-primary text-sm !py-2 !px-5">
                    Sign In
                  </Link>
                )}
              </>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button
            className="sm:hidden p-2 rounded-lg hover:bg-dark-100 transition-colors"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="sm:hidden py-4 border-t border-dark-100 space-y-1 animate-fade-in">
            {isAuthenticated ? (
              <>
                <div className="px-3 py-2 text-sm text-dark-500">
                  Signed in as{' '}
                  <span className="font-medium text-dark-800">
                    {profile?.name ?? profile?.email ?? profile?.phone}
                  </span>
                </div>
                {isAdmin && (
                  <>
                    <Link href="/admin" className="block px-3 py-2 text-sm font-medium hover:bg-dark-100 rounded-lg" onClick={() => setMenuOpen(false)}>Products</Link>
                    <Link href="/admin/orders" className="block px-3 py-2 text-sm font-medium hover:bg-dark-100 rounded-lg" onClick={() => setMenuOpen(false)}>Orders</Link>
                  </>
                )}
                {!isAdmin && (
                  <Link href="/orders" className="block px-3 py-2 text-sm font-medium hover:bg-dark-100 rounded-lg" onClick={() => setMenuOpen(false)}>My Orders</Link>
                )}
                <button onClick={handleSignOut} className="w-full text-left px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg">Sign Out</button>
              </>
            ) : (
              <Link href="/login" className="block px-3 py-2 text-sm font-medium text-brand-600" onClick={() => setMenuOpen(false)}>Sign In</Link>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
