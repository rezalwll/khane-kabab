'use client';
import { KababLoader } from '@/components/shared/kabab-loader';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import { FoodCard } from '@/components/menu/food-card';
import { getMenu } from '@/lib/api/menu';
import { apiProductToFood } from '@/lib/menu-adapter';
import type { Food } from '@/types/food';
import { useOrderStore } from '@/stores/order-store';
import { useFavorites } from '@/stores/favorites-store';
export function FavoritesContent() {
  const ids = useFavorites((state) => state.ids);
  const hydrated = useOrderStore((state) => state.hydrated);
  const [foods, setFoods] = useState<Food[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    void getMenu()
      .then((menu) => {
        if (active)
          setFoods(
            menu.categories.flatMap((group) =>
              group.products.map((product) =>
                apiProductToFood(product, group.name),
              ),
            ),
          );
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [retry]);
  if (hydrated && ids.length && failed)
    return (
      <div className="no-results">
        <h2>دریافت علاقه‌مندی‌ها ممکن نشد</h2>
        <button
          type="button"
          onClick={() => {
            setFailed(false);
            setRetry((v) => v + 1);
          }}
        >
          تلاش مجدد
        </button>
      </div>
    );
  if (!hydrated || (ids.length && !foods))
    return <KababLoader label="در حال دریافت علاقه‌مندی‌ها" />;
  const selected = (foods ?? []).filter((food) => ids.includes(food.id));
  return selected.length ? (
    <div className="food-grid">
      {selected.map((food) => (
        <FoodCard key={food.id} food={food} />
      ))}
    </div>
  ) : (
    <div className="empty-cart page-empty">
      <Heart />
      <h2>هنوز غذایی ذخیره نکرده‌اید</h2>
      <p>روی قلب کنار هر غذا بزنید تا اینجا نگه داشته شود</p>
      <Link href="/menu" className="primary-button">
        مشاهده منو
      </Link>
    </div>
  );
}
