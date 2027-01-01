import type { Metadata } from 'next';
import { PrintableMenu } from '@/components/menu/printable-menu';
export const metadata: Metadata = { title: 'منوی کامل | خانه کباب طهران' };
export default function FullMenuPage() {
  return (
    <main className="paper-menu-page container">
      <PrintableMenu />
    </main>
  );
}
