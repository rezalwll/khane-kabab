import type { Metadata } from 'next';
import './globals.css';
import './home.css';
import './catalog.css';
import './orders.css';
import './loader.css';
import { SiteChrome } from '@/components/layout/site-chrome';
import { StoreHydrator } from '@/components/shared/store-hydrator';
import { ToastRegion } from '@/components/shared/toast-region';
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  icons: {
    icon: '/brand/tehran.png',
    shortcut: '/brand/tehran.png',
    apple: '/brand/tehran.png',
  },
  title: 'خانه کباب طهران | سفارش آنلاین کباب و غذای ایرانی',
  description:
    'سفارش آنلاین انواع چلوکباب، جوجه کباب و غذاهای اصیل ایرانی از خانه کباب طهران',
  openGraph: {
    title: 'خانه کباب طهران',
    description: 'طعم اصیل ایران، در کنار شما',
    locale: 'fa_IR',
    type: 'website',
    images: ['/images/tehran/table.webp'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'خانه کباب طهران',
    description: 'طعم اصیل ایران، در کنار شما',
    images: ['/images/tehran/table.webp'],
  },
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl">
      <body>
        <StoreHydrator />
        <SiteChrome>{children}</SiteChrome>
        <ToastRegion />
      </body>
    </html>
  );
}
