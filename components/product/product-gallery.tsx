'use client';
import { useState } from 'react';
import type { Food } from '@/types/food';
export function ProductGallery({ food }: { food: Food }) {
  const [active, setActive] = useState(0);
  return (
    <div className="product-gallery">
      <div className="main-photo">
        <img
          key={food.gallery[active]}
          src={food.gallery[active]}
          alt={food.title + '، تصویر ' + (active + 1).toLocaleString('fa-IR')}
          fetchPriority="high"
        />
      </div>
      {/^\/images\/(home|menu)\//.test(food.gallery[active]) && (
        <small className="photo-credit">تصویر نمونه غذا</small>
      )}
      {food.gallery.length > 1 && (
        <div
          className="thumbs"
          role="group"
          aria-label={`تصاویر ${food.title}`}
        >
          {food.gallery.map((image, index) => (
            <button
              type="button"
              key={`${image}-${index}`}
              className={index === active ? 'active' : ''}
              onClick={() => setActive(index)}
              aria-label={`نمایش تصویر ${(index + 1).toLocaleString('fa-IR')} از ${food.title}`}
              aria-pressed={index === active}
            >
              <img src={image} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
