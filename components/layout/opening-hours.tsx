'use client';

import { Clock3 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { restaurant } from '@/data/restaurant';
import { getRestaurant, type ApiRestaurant } from '@/lib/api/restaurant';

const days = [
  'یکشنبه',
  'دوشنبه',
  'سه‌شنبه',
  'چهارشنبه',
  'پنجشنبه',
  'جمعه',
  'شنبه',
];
function time(value: string) {
  return value
    .slice(0, 5)
    .replace(/:00$/, '')
    .replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
}
function interval(day: ApiRestaurant['openingHours'][number]) {
  return day.isClosed || !day.openTime || !day.closeTime
    ? 'تعطیل'
    : 'از ' + time(day.openTime) + ' تا ' + time(day.closeTime);
}

export function OpeningHours() {
  const [hours, setHours] = useState<ApiRestaurant['openingHours']>([]);
  useEffect(() => {
    let active = true;
    getRestaurant()
      .then(({ restaurant }) => {
        if (active && restaurant) setHours(restaurant.openingHours);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  const ranges = hours.map(interval);
  const uniform = hours.length === 7 && new Set(ranges).size === 1;
  return (
    <div className="branch-hours">
      <Clock3 size={17} aria-hidden="true" />
      {!hours.length || uniform ? (
        <div>
          <strong>ساعت کاری</strong>{' '}
          <span>
            {uniform ? 'هر روز ' + ranges[0] : restaurant.openingHoursLabel}
          </span>
        </div>
      ) : (
        <details>
          <summary>ساعت کاری هفته</summary>
          <ul>
            {[...hours]
              .sort((a, b) => ((a.dayOfWeek + 1) % 7) - ((b.dayOfWeek + 1) % 7))
              .map((day) => (
                <li key={day.dayOfWeek}>
                  <span>{days[day.dayOfWeek]}</span>
                  <span>{interval(day)}</span>
                </li>
              ))}
          </ul>
        </details>
      )}
    </div>
  );
}
