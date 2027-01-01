'use client';
import { usePathname } from 'next/navigation';
import { CartDrawer } from '@/components/cart/cart-drawer';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith('/admin')) return children;
  return (
    <div className="storefront">
      <Header />
      {children}
      <Footer />
      <CartDrawer />
    </div>
  );
}
