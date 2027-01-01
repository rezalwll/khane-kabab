'use client';
import { useEffect, useState } from 'react';
import { Bike, MapPin, PhoneCall } from 'lucide-react';
import { restaurant } from '@/data/restaurant';
import { getRestaurant, type ApiRestaurant } from '@/lib/api/restaurant';
export function RestaurantInfo() {
  const [info, setInfo] = useState<ApiRestaurant | null>(null);
  useEffect(() => {
    let active = true;
    getRestaurant()
      .then((result) => {
        if (active) setInfo(result.restaurant);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  const phone = info?.phone?.trim();
  const phoneHref =
    phone && !restaurant.phoneHref.endsWith(phone)
      ? `tel:${phone}`
      : restaurant.phoneHref;
  const delivery = info?.deliveryEnabled ?? true;
  return (
    <section className="kh-info" id="contact" aria-label="اطلاعات رستوران">
      <div>
        <Bike />
        <strong>
          {delivery
            ? 'ارسال با پیک'
            : info?.pickupEnabled
              ? 'دریافت حضوری'
              : 'سفارش غیرفعال'}
        </strong>
        <span>تحویل سفارش</span>
      </div>
      <div>
        <MapPin />
        <strong>{info?.city || restaurant.locationLabel}</strong>
        <span>موقعیت رستوران</span>
      </div>
      <a href={phoneHref}>
        <PhoneCall />
        <strong dir="ltr">
          {phone?.replace(/\d/g, (digit) =>
            Number(digit).toLocaleString('fa-IR'),
          ) || restaurant.phoneLabel}
        </strong>
        <span>تماس با ما</span>
      </a>
    </section>
  );
}
