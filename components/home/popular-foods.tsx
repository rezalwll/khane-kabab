'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { FoodCard } from '@/components/menu/food-card';
import { getMenu } from '@/lib/api/menu';
import { apiProductToFood } from '@/lib/menu-adapter';
import type { Food } from '@/types/food';

const dishes = [
  'chelo-kabab-koobideh',
  'juje-zaferani',
  'zereshk-morgh',
  'soltani',
  'koobideh-wrap',
  'lamb',
];

export function PopularFoods() {
  const [foods, setFoods] = useState<Food[] | null>(null);
  const [error, setError] = useState(false);
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true;
    getMenu()
      .then((menu) => {
        if (!active) return;
        const featured = menu.categories.flatMap((group) =>
          group.products
            .filter((product) => product.isFeatured)
            .map((product) => apiProductToFood(product, group.name)),
        );
        const rank = (food: Food) =>
          dishes.includes(food.slug)
            ? dishes.indexOf(food.slug)
            : dishes.length;
        setFoods(featured.sort((a, b) => rank(a) - rank(b)).slice(0, 6));
      })
      .catch(() => active && setError(true));
    return () => {
      active = false;
    };
  }, [reload]);
  if (foods?.length === 0) return null;
  return (
    <section className="kh-foods kh-wrap kh-block">
      <span className="kh-label">منوی غذا</span>
      <h2>پیشنهادهای خانه کباب</h2>
      {foods ? (
        <div className="kh-grid">
          {foods.map((food) => (
            <FoodCard key={food.id} food={food} />
          ))}
        </div>
      ) : (
        <div className="api-inline-state" role="status">
          <p>
            {error
              ? 'ارتباط با سامانه سفارش برقرار نیست.'
              : 'در حال دریافت پیشنهادها…'}
          </p>
          {error && (
            <button
              type="button"
              onClick={() => {
                setError(false);
                setReload((value) => value + 1);
              }}
            >
              تلاش مجدد
            </button>
          )}
        </div>
      )}
      <Link href="/menu" className="kh-button">
        همه غذاها <ArrowLeft size={20} />
      </Link>
    </section>
  );
}
