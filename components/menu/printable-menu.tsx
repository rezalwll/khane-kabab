'use client';
import { KababLoader } from '@/components/shared/kabab-loader';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, Phone } from 'lucide-react';
import { getDisplayMenu } from '@/lib/api/menu';
import { formatPrice } from '@/lib/format-price';
import { restaurant } from '@/data/restaurant';
import { PrintMenuButton } from './print-menu-button';

export function PrintableMenu() {
  const [catalog, setCatalog] =
    useState<Awaited<ReturnType<typeof getDisplayMenu>>>();
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    getDisplayMenu()
      .then((data) => {
        if (active) setCatalog(data);
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, []);
  if (error)
    return (
      <div className="no-results">
        <h1>دریافت منو ممکن نشد</h1>
        <button onClick={() => window.location.reload()}>تلاش مجدد</button>
      </div>
    );
  if (!catalog) return <KababLoader label="در حال آماده‌سازی منوی چاپی" />;
  return (
    <>
      <header className="paper-heading">
        <img src="/brand/tehran.png" alt="" width="68" height="68" />
        <div>
          <h1>منوی خانه کباب طهران</h1>
          <p>قیمت‌ها به تومان است و انواع کباب به‌صورت خوراک سرو می‌شود</p>
        </div>
        <Link href="/menu">
          <ArrowRight />
          سفارش آنلاین
        </Link>
        <PrintMenuButton />
      </header>
      <nav className="category-tabs" aria-label="بخش‌های منو">
        {catalog.categories.map((group) => (
          <a key={group.id} href={'#' + group.slug}>
            {group.name}
          </a>
        ))}
      </nav>
      <div className="paper-columns">
        {catalog.categories.map((group) => (
          <section key={group.id} id={group.slug}>
            <h2>{group.name}</h2>
            <ul>
              {group.products.map((item) => (
                <li key={item.id}>
                  <Link href={'/menu/' + item.slug}>
                    {item.title}
                    {item.optionGroups
                      .filter((group) => group.isRequired)
                      .map((group) => (
                        <small className="paper-choices" key={group.id}>
                          {group.options
                            .map((option) => option.name)
                            .join('، ')}
                        </small>
                      ))}
                  </Link>
                  <span>
                    {item.priceToman
                      ? formatPrice(item.priceToman).replace(' تومان', '')
                      : 'استعلام تلفنی'}
                  </span>
                  {!item.isAvailable && item.priceToman > 0 && (
                    <small>ناموجود</small>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <a className="paper-call" href={restaurant.phoneHref}>
        <Phone size={18} /> سفارش تلفنی {restaurant.phoneLabel}
      </a>
    </>
  );
}
