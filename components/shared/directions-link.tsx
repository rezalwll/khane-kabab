import { MapPin, Navigation } from 'lucide-react';
import { restaurant } from '@/data/restaurant';

export function DirectionsLink({ city }: { city?: string }) {
  return (
    <a
      className={city ? 'kh-location' : 'kh-directions'}
      href={restaurant.neshanHref}
      target="_blank"
      rel="noopener noreferrer"
    >
      {city ? (
        <>
          <MapPin aria-hidden="true" />
          <strong>
            <span className="kh-city">{city}، </span>
            {restaurant.neighborhood}
          </strong>
        </>
      ) : (
        <Navigation size={17} aria-hidden="true" />
      )}
      <span className="kh-map-label">مسیریابی با نشان</span>
    </a>
  );
}
