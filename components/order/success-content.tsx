'use client';
import { DirectionsLink } from '@/components/shared/directions-link';
import { KababLoader } from '@/components/shared/kabab-loader';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, PackageCheck } from 'lucide-react';
import { formatPrice } from '@/lib/format-price';
import { getOrder, type ApiOrderSummary } from '@/lib/api/orders';
import { useGuestOrders } from '@/stores/guest-orders-store';
import { statusLabels } from './order-labels';

export function SuccessContent() {
  const [order, setOrder] = useState<ApiOrderSummary | null>(null);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  const orders = useGuestOrders((state) => state.orders);
  const hydrated = useGuestOrders((state) => state.hydrated);
  useEffect(() => {
    if (!hydrated) return;
    const publicNumber = new URLSearchParams(window.location.search).get(
      'order',
    );
    const access = orders.find((item) => item.publicNumber === publicNumber);
    if (!publicNumber) {
      queueMicrotask(() =>
        setError('دسترسی پیگیری این سفارش در این مرورگر پیدا نشد'),
      );
      return;
    }
    getOrder(publicNumber, access?.trackingToken)
      .then(setOrder)
      .catch(() => setError('ارتباط با سامانه سفارش برقرار نیست'));
  }, [orders, hydrated, reload]);
  if (!hydrated) return <KababLoader label="در حال دریافت سفارش" />;
  if (error)
    return (
      <div className="success-card">
        <PackageCheck className="empty-order-icon" />
        <h1>سفارش قابل نمایش نیست</h1>
        <p>{error}</p>
        <button
          type="button"
          className="primary-button"
          onClick={() => {
            setError('');
            setReload((value) => value + 1);
          }}
        >
          تلاش مجدد
        </button>
        <Link href="/orders" className="ghost-dark">
          سفارش‌های من
        </Link>
      </div>
    );
  if (!order) return <KababLoader label="در حال دریافت سفارش" />;
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
  return (
    <div className="success-card">
      <div className="success-check">
        <Check />
      </div>
      <span>سفارش با موفقیت ثبت شد</span>
      <h1>سفارش شما به رستوران رسید</h1>
      <p>وضعیت جدید سفارش را در صفحه پیگیری ببینید</p>
      {order.fulfillmentType === 'pickup' &&
        order.status !== 'cancelled' &&
        order.status !== 'delivered' && <DirectionsLink />}
      <div className="order-facts order-facts-grid">
        <div>
          <small>شماره سفارش</small>
          <strong dir="ltr">{order.publicNumber}</strong>
        </div>
        <div>
          <small>تعداد اقلام</small>
          <strong>{itemCount.toLocaleString('fa-IR')} قلم</strong>
        </div>
        <div>
          <small>مبلغ نهایی</small>
          <strong>{formatPrice(order.pricing.totalToman)}</strong>
        </div>
        <div>
          <small>وضعیت</small>
          <strong>{statusLabels[order.status]}</strong>
        </div>
      </div>
      <div className="success-actions">
        <Link href={`/orders/${order.publicNumber}`} className="primary-button">
          پیگیری سفارش
        </Link>
        <Link href="/menu" className="ghost-dark">
          مشاهده منو
        </Link>
      </div>
    </div>
  );
}
