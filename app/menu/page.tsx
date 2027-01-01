import type { Metadata } from 'next';
import Link from 'next/link';
import { BookOpen } from 'lucide-react';
import { MenuBrowser } from '@/components/menu/menu-browser';
export const metadata: Metadata = { title: 'منوی خانه کباب طهران' };
export default function MenuPage() {
  return (
    <main className="inner-page">
      <section className="menu-intro kh-wrap">
        <div>
          <span className="kh-label">خانه کباب طهران</span>
          <h1>امروز چی میل دارید؟</h1>
          <Link href="/menu/full">
            <BookOpen size={20} /> منوی کامل و چاپی
          </Link>
        </div>
        <div className="menu-plates">
          <img
            src="/images/tehran/koobideh.webp"
            alt="کوبیده روی نان با گوجه کبابی"
            fetchPriority="high"
          />
          <img src="/images/tehran/chicken.webp" alt="جوجه زعفرانی" />
        </div>
      </section>
      <section className="container menu-section">
        <MenuBrowser />
      </section>
    </main>
  );
}
