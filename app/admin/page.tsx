'use client';
import { KababLoader } from '@/components/shared/kabab-loader';
import { useCallback, useEffect, useState } from 'react';
import {
  RefreshCw,
  ReceiptText,
  Wallet,
  Clock3,
  ChartNoAxesCombined,
} from 'lucide-react';
import { adminApi, type OrderStatus } from '@/lib/api/admin';
import { formatPrice } from '@/lib/format-price';
type Dashboard = {
  today: {
    orderCount: number;
    orderValueToman: number;
    actionableCount: number;
    averageOrderToman: number;
  };
  statusSummary: { status: OrderStatus; count: number }[];
  recentOrders: {
    id: string;
    publicNumber: string;
    customerName: string;
    status: OrderStatus;
    totalToman: number;
    createdAt: string;
  }[];
};
const labels: Record<OrderStatus, string> = {
  submitted: 'جدید',
  confirmed: 'تاییدشده',
  preparing: 'در حال آماده‌سازی',
  ready: 'آماده',
  dispatched: 'ارسال‌شده',
  delivered: 'تحویل‌شده',
  cancelled: 'لغوشده',
};
export default function AdminPage() {
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const load = useCallback(async (background = false) => {
    if (!background) setLoading(true);
    setError('');
    try {
      setData((await adminApi.dashboard()) as Dashboard);
    } catch {
      setError('داده‌های داشبورد دریافت نشد');
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    const refresh = () => void load(true);
    window.addEventListener('kk:new-order', refresh);
    queueMicrotask(() => void load());
    return () => window.removeEventListener('kk:new-order', refresh);
  }, [load]);
  const cards = data
    ? ([
        [
          'سفارش‌های امروز',
          data.today.orderCount.toLocaleString('fa-IR'),
          ReceiptText,
        ],
        [
          'ارزش سفارش‌های امروز',
          formatPrice(data.today.orderValueToman),
          Wallet,
        ],
        [
          'سفارش‌های نیازمند اقدام',
          data.today.actionableCount.toLocaleString('fa-IR'),
          Clock3,
        ],
        [
          'میانگین مبلغ سفارش',
          formatPrice(data.today.averageOrderToman),
          ChartNoAxesCombined,
        ],
      ] as const)
    : [];
  return (
    <section className="admin-page">
      <div className="admin-title">
        <span>نمای زنده</span>
        <h1>داشبورد</h1>
        <p>خلاصه عملیات امروز به وقت تهران</p>
      </div>
      {loading ? (
        <KababLoader label="در حال دریافت گزارش امروز" />
      ) : error ? (
        <div className="admin-error">
          {error}
          <button onClick={() => void load()}>
            <RefreshCw />
            تلاش مجدد
          </button>
        </div>
      ) : (
        data && (
          <>
            <div className="admin-stat-grid">
              {cards.map(([title, value, Icon]) => (
                <article key={title}>
                  <Icon />
                  <span>{title}</span>
                  <strong>{value}</strong>
                </article>
              ))}
            </div>
            <div className="admin-dashboard-grid">
              <section className="admin-panel">
                <h2>وضعیت سفارش‌ها</h2>
                <div className="status-grid">
                  {data.statusSummary.length ? (
                    data.statusSummary.map((x) => (
                      <div key={x.status}>
                        <span>{labels[x.status]}</span>
                        <strong>{x.count}</strong>
                      </div>
                    ))
                  ) : (
                    <p>امروز سفارشی ثبت نشده است</p>
                  )}
                </div>
              </section>
              <section className="admin-panel">
                <h2>آخرین سفارش‌ها</h2>
                {data.recentOrders.length ? (
                  <div className="admin-list">
                    {data.recentOrders.map((o) => (
                      <div key={o.id}>
                        <span>
                          <b>{o.publicNumber}</b>
                          <small>{o.customerName}</small>
                        </span>
                        <span>
                          {formatPrice(o.totalToman)}
                          <em>{labels[o.status]}</em>
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="admin-empty">
                    <strong>هنوز سفارشی نیست</strong>
                  </div>
                )}
              </section>
            </div>
          </>
        )
      )}
    </section>
  );
}
