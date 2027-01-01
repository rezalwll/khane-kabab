import type { Metadata } from 'next';
import { OrdersContent } from '@/components/order/orders-content';
export const metadata: Metadata = { title: 'سفارش‌های من | خانه کباب طهران' };
export default function OrdersPage() {
  return (
    <main className="inner-page simple-page">
      <div className="container narrow-page">
        <div className="simple-heading">
          <span>پیگیری سفارش</span>
          <h1>سفارش‌های من</h1>
          <p>سفارش‌هایی که با این مرورگر ثبت کرده‌اید</p>
        </div>
        <OrdersContent />
      </div>
    </main>
  );
}
