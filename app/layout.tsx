// app/layout.tsx
import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from 'react-hot-toast';

export const metadata: Metadata = {
  title: 'Tasty  Bites — Restaurant Deals',
  description: 'Discover incredible deals at Tasty  Bites. Fresh food, great prices, delivered to your door.',
  keywords: 'restaurant, food deals, order online, delivery',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              fontFamily: 'DM Sans, sans-serif',
              borderRadius: '12px',
              border: '1px solid #e8ddd2',
              background: '#faf8f5',
              color: '#1c1612',
              boxShadow: '0 4px 24px rgba(28,22,18,0.12)',
            },
            success: {
              iconTheme: { primary: '#ea580c', secondary: '#fff' },
            },
          }}
        />
      </body>
    </html>
  );
}
