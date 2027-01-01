import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ChevronLeft,
  Heart,
  ShoppingBag,
  PackageCheck,
  UserRound,
} from 'lucide-react';
export const metadata: Metadata = { title: 'حساب من | خانه کباب طهران' };

const links = [
  ['/orders', PackageCheck, 'سفارش‌های من', 'وضعیت سفارش‌ها و جزئیات تحویل'],
  ['/favorites', Heart, 'علاقه‌مندی‌ها', 'غذاهایی که برای بعد نگه داشته‌اید'],
  ['/cart', ShoppingBag, 'سبد خرید', 'بررسی و تکمیل سفارش'],
] as const;
export default function AccountPage() {
  return (
    <main className="inner-page simple-page">
      <div className="container narrow-page">
        <div className="simple-heading">
          <span>خانه کباب طهران</span>
          <h1>حساب من</h1>
        </div>
        <section className="account-card">
          <div className="account-person">
            <UserRound />
            <div>
              <strong>مهمان خانه کباب</strong>
              <small>
                سفارش‌ها و علاقه‌مندی‌های شما در همین مرورگر ذخیره می‌شوند.
              </small>
            </div>
          </div>
          <nav aria-label="گزینه‌های حساب">
            {links.map(([href, Icon, label, note]) => (
              <Link key={href} href={href}>
                <Icon />
                <span>
                  <strong>{label}</strong>
                  <small>{note}</small>
                </span>
                <ChevronLeft />
              </Link>
            ))}
          </nav>
        </section>
      </div>
    </main>
  );
}
