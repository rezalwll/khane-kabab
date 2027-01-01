'use client';
import { KababLoader } from '@/components/shared/kabab-loader';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { FoodCard } from '@/components/menu/food-card';
import { getMenu, popularProducts } from '@/lib/api/menu';
import { apiProductToFood } from '@/lib/menu-adapter';
import type { Food } from '@/types/food';

export function PopularFoods() {
  const [foods, setFoods] = useState<Food[] | null>(null);
  const [error, setError] = useState(false);
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true;
    getMenu()
      .then((menu) => {
        if (!active) return;
        setFoods(
          popularProducts(menu)
            .slice(0, 6)
            .map((product) =>
              apiProductToFood(
                product,
                menu.categories.find((group) =>
                  group.products.includes(product),
                )?.name,
              ),
            ),
        );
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
      <h2>پرطرفدارهای خانه کباب</h2>
      {foods ? (
        <div className="kh-grid">
          {foods.map((food) => (
            <FoodCard key={food.id} food={food} />
          ))}
        </div>
      ) : error ? (
        <div className="api-inline-state" role="alert">
          <p>ارتباط با سامانه سفارش برقرار نیست</p>
          <button
            type="button"
            onClick={() => {
              setError(false);
              setReload((value) => value + 1);
            }}
          >
            تلاش مجدد
          </button>
        </div>
      ) : (
        <KababLoader label="در حال دریافت پرطرفدارها" />
      )}
      <Link href="/menu" className="kh-button">
        همه غذاها <ArrowLeft size={20} />
      </Link>
    </section>
  );
}
