'use client';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Heart, ShoppingCart, ListChecks, Phone } from 'lucide-react';
import { restaurant } from '@/data/restaurant';
import { fallbackImage } from '@/lib/menu-adapter';
import { formatPrice } from '@/lib/format-price';
import { useCart } from '@/stores/cart-store';
import { useFavorites } from '@/stores/favorites-store';
import { useToastStore } from '@/stores/toast-store';
import type { Food } from '@/types/food';

export function FoodCard({ food }: { food: Food }) {
  const router = useRouter();
  const inquiry = !food.available && !food.price;
  const needsChoice = food.optionGroups?.some(
    (group) => group.isRequired || group.minSelect > 0,
  );
  const action = needsChoice ? 'انتخاب گزینه‌ها' : 'افزودن به سبد';
  const addItem = useCart((state) => state.addItem);
  const toggleFavorite = useFavorites((state) => state.toggleFavorite);
  const favorite = useFavorites((state) => state.ids.includes(food.id));
  const showToast = useToastStore((state) => state.show);
  const addFood = () => {
    if (needsChoice) {
      router.push('/menu/' + food.slug);
      return;
    }
    addItem(food);
  };
  const toggle = () => {
    toggleFavorite(food.id);
    showToast(favorite ? 'از علاقه‌مندی‌ها حذف شد' : 'به علاقه‌مندی‌ها اضافه شد');
  };
  return (
    <article
      className={
        food.available || inquiry ? 'food-card' : 'food-card unavailable'
      }
    >
      <div className="food-media">
        {food.image !== fallbackImage && (
          <Link
            href={`/menu/${food.slug}`}
            className="food-image"
            aria-label={`مشاهده ${food.title}`}
          >
            <img
              src={food.image}
              alt={food.title}
              loading="lazy"
              decoding="async"
            />
            {!food.available && !inquiry && <b>فعلاً ناموجود</b>}
          </Link>
        )}
        <button
          type="button"
          className={`favorite ${favorite ? 'active' : ''}`}
          aria-label={`${favorite ? 'حذف از' : 'افزودن به'} علاقه‌مندی‌ها: ${food.title}`}
          aria-pressed={favorite}
          onClick={toggle}
        >
          <Heart />
        </button>
      </div>
      <div className="food-info">
        <Link href={`/menu/${food.slug}`}>
          <h3>{food.title}</h3>
        </Link>
        <p>
          {food.shortDescription !== food.title
            ? food.shortDescription
            : food.category}
        </p>
        {inquiry ? (
          <a
            href={restaurant.phoneHref}
            className="inquiry-call"
            aria-label={'استعلام قیمت ' + food.title}
          >
            <Phone size={18} />
            استعلام قیمت و سفارش تلفنی
          </a>
        ) : (
          <div>
            <strong>{formatPrice(food.price)}</strong>
            <button
              type="button"
              disabled={!food.available}
              onClick={addFood}
              aria-label={
                needsChoice
                  ? 'انتخاب گزینه‌های ' + food.title
                  : `افزودن ${food.title} به سبد`
              }
            >
              {needsChoice ? (
                <ListChecks size={18} />
              ) : (
                <ShoppingCart size={18} />
              )}{' '}
              {food.available ? action : 'ناموجود'}
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
