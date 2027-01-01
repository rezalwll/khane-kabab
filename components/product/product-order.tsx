'use client';
import { useMemo, useState } from 'react';
import { Check, Minus, Plus, ShoppingBag } from 'lucide-react';
import { restaurant } from '@/data/restaurant';
import { formatPrice } from '@/lib/format-price';
import { useCart } from '@/stores/cart-store';
import type { Addon, Food } from '@/types/food';

export function ProductOrder({ food }: { food: Food }) {
  const [quantity, setQuantity] = useState(1);
  const [selected, setSelected] = useState<Addon[]>([]);
  const [note, setNote] = useState('');
  const [selectionError, setSelectionError] = useState('');
  const addItem = useCart((state) => state.addItem);
  const total = useMemo(
    () =>
      (food.price + selected.reduce((sum, addon) => sum + addon.price, 0)) *
      quantity,
    [food.price, selected, quantity],
  );
  const toggle = (addon: Addon) => {
    setSelectionError('');
    setSelected((current) => {
      const group = food.optionGroups?.find(
        (value) => value.id === addon.groupId,
      );
      if (current.some((value) => value.id === addon.id))
        return current.filter((value) => value.id !== addon.id);
      if (group?.selectionType === 'single')
        return [
          ...current.filter((value) => value.groupId !== group.id),
          addon,
        ];
      const inGroup = current.filter(
        (value) => value.groupId === group?.id,
      ).length;
      if (
        group?.maxSelect !== null &&
        group?.maxSelect !== undefined &&
        inGroup >= group.maxSelect
      )
        return current;
      return [...current, addon];
    });
  };
  const add = () => {
    if (!food.available) return;
    const invalid = food.optionGroups?.find(
      (group) =>
        selected.filter((value) => value.groupId === group.id).length <
        Math.max(group.minSelect, group.isRequired ? 1 : 0),
    );
    if (invalid) {
      document
        .getElementById('food-options')
        ?.scrollIntoView({ block: 'center' });
      setSelectionError(
        `از بخش «${invalid.name}» حداقل ${Math.max(invalid.minSelect, 1).toLocaleString('fa-IR')} مورد انتخاب کنید`,
      );
      return;
    }
    setSelectionError('');
    addItem(food, quantity, selected, note);
  };
  if (!food.price && !food.available)
    return (
      <div className="product-info">
        <span className="product-badge">{food.category}</span>
        <h1>{food.title}</h1>
        {food.fullDescription !== food.title && <p>{food.fullDescription}</p>}
        <p>برای قیمت روز و سفارش با رستوران تماس بگیرید</p>
        <a href={restaurant.phoneHref} className="primary-button">
          تماس با خانه کباب
        </a>
      </div>
    );
  const [main, ...extras] = food.fullDescription.split('\n');
  const hasRequired = food.optionGroups?.some(
    (group) => group.isRequired || group.minSelect > 0,
  );
  return (
    <div className="product-info">
      <span className="product-badge">{food.tags[0] ?? food.category}</span>
      <h1>{food.title}</h1>
      <p>
        {main}
        {extras.length > 0 && (
          <span className="serving-details">{extras.join(' ')}</span>
        )}
      </p>
      <strong className="product-price">{formatPrice(food.price)}</strong>
      <hr />
      <div className="product-row">
        <div>
          <h2>تعداد</h2>
          <small>حداقل یک عدد</small>
        </div>
        <div className="qty large" aria-label="انتخاب تعداد">
          <button
            type="button"
            onClick={() => setQuantity((value) => Math.max(1, value - 1))}
            disabled={quantity === 1}
            aria-label="کم کردن تعداد"
          >
            <Minus />
          </button>
          <output aria-live="polite">{quantity.toLocaleString('fa-IR')}</output>
          <button
            type="button"
            onClick={() => setQuantity((value) => value + 1)}
            disabled={quantity >= 20}
            aria-label="زیاد کردن تعداد"
          >
            <Plus />
          </button>
        </div>
      </div>
      {(food.optionGroups?.length ?? 0) > 0 && (
        <>
          <hr />
          <fieldset className="addons" id="food-options">
            <legend>{hasRequired ? 'انتخاب شما' : 'کنار غذا'}</legend>
            {food.optionGroups?.map((group) => (
              <div key={group.id}>
                <p>
                  <strong>
                    {group.name.replace(/^افزودنی‌های انواع /, 'افزودنی‌های ')}
                  </strong>
                  {group.isRequired ? ' — الزامی' : ' — اختیاری'}
                </p>
                <div>
                  {group.options.map((addon) => {
                    const checked = selected.some(
                      (value) => value.id === addon.id,
                    );
                    return (
                      <label
                        key={addon.id}
                        className={checked ? 'checked' : ''}
                      >
                        <input
                          type={
                            group.selectionType === 'single'
                              ? 'radio'
                              : 'checkbox'
                          }
                          name={`option-${group.id}`}
                          checked={checked}
                          onChange={() => toggle(addon)}
                        />
                        <i aria-hidden="true">{checked && <Check />}</i>
                        <span>{addon.title}</span>
                        {addon.price > 0 && (
                          <strong>+ {formatPrice(addon.price)}</strong>
                        )}
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
            {selectionError && (
              <p className="field-error" role="alert">
                {selectionError}
              </p>
            )}
          </fieldset>
        </>
      )}
      <label className="chef-note">
        <span>
          توضیحات برای آشپزخانه <small>(اختیاری)</small>
        </span>
        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          maxLength={160}
          placeholder={hasRequired ? 'توضیحات سفارش' : 'مثلاً برنج کم‌روغن باشد'}
        />
      </label>
      <button
        type="button"
        className="primary-button add-main"
        onClick={add}
        disabled={!food.available}
      >
        <ShoppingBag />
        {food.available ? 'افزودن به سبد' : 'فعلاً ناموجود'}
        <strong>{formatPrice(total)}</strong>
      </button>
      <div className="mobile-product-cta">
        <span>
          <small>مبلغ این انتخاب</small>
          <strong>{formatPrice(total)}</strong>
        </span>
        <button type="button" onClick={add} disabled={!food.available}>
          <ShoppingBag />
          {food.available ? 'افزودن' : 'ناموجود'}
        </button>
      </div>
    </div>
  );
}
