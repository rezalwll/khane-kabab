'use client';
import { KababLoader } from '@/components/shared/kabab-loader';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { getMenu, getProduct } from '@/lib/api/menu';
import { apiProductToFood } from '@/lib/menu-adapter';
import type { Food } from '@/types/food';
import { FoodCard } from '@/components/menu/food-card';
import { ProductGallery } from './product-gallery';
import { ProductOrder } from './product-order';

export function ProductPageContent({ slug }: { slug: string }) {
  const [food, setFood] = useState<Food | null>(null);
  const [related, setRelated] = useState<Food[]>([]);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true;
    Promise.all([getProduct(slug), getMenu()])
      .then(([product, menu]) => {
        if (!active) return;
        setError('');
        const category =
          menu.categories.find((group) =>
            group.products.some((item) => item.id === product.id),
          )?.name ?? 'منو';
        setFood(apiProductToFood(product, category));
        setRelated(
          menu.categories
            .flatMap((group) =>
              group.products.map((item) => apiProductToFood(item, group.name)),
            )
            .filter((item) => item.id !== product.id && item.available)
            .sort(
              (a, b) =>
                Number(b.category === category) -
                  Number(a.category === category) ||
                Number(b.featured) - Number(a.featured),
            )
            .slice(0, 3),
        );
      })
      .catch(() => active && setError('ارتباط با سامانه سفارش برقرار نیست'));
    return () => {
      active = false;
    };
  }, [slug, reload]);
  if (error)
    return (
      <main className="inner-page">
        <div className="container no-results">
          <h2>اطلاعات غذا دریافت نشد</h2>
          <p>{error}</p>
          <button type="button" onClick={() => setReload((value) => value + 1)}>
            تلاش مجدد
          </button>
        </div>
      </main>
    );
  if (!food || food.slug !== slug)
    return (
      <main className="inner-page">
        <KababLoader variant="page" label="در حال دریافت جزئیات غذا" />
      </main>
    );
  return (
    <main className="inner-page">
      <div className="container product-page">
        <nav className="breadcrumbs" aria-label="مسیر صفحه">
          <Link href="/">خانه</Link>
          <ChevronLeft />
          <Link href="/menu">منو</Link>
          <ChevronLeft />
          <span>{food.title}</span>
        </nav>
        <div className="product-grid" key={food.id}>
          <ProductGallery food={food} />
          <ProductOrder food={food} />
        </div>
        {related.length > 0 && (
          <section className="related">
            <div className="section-heading">
              <div>
                <span>پیشنهاد ما</span>
                <h2>شاید دوست داشته باشید</h2>
              </div>
            </div>
            <div className="food-grid">
              {related.map((item) => (
                <FoodCard key={item.id} food={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
