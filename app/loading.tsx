import { KababLoader } from '@/components/shared/kabab-loader';

export default function Loading() {
  return (
    <main className="inner-page">
      <KababLoader variant="page" label="در حال بارگذاری خانه کباب" />
    </main>
  );
}
