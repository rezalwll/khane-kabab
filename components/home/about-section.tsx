import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export function AboutSection() {
  return (
    <section id="about" className="kh-story">
      <div className="kh-wrap kh-split">
        <img
          className="kh-plate"
          src="/images/home/chicken.webp"
          alt="جوجه کباب زعفرانی با برنج و زرشک"
          width="1100"
          height="1100"
          loading="lazy"
        />
        <div className="kh-copy">
          <span className="kh-label">داستان ما</span>
          <h2>از عطر زعفران تا بوی زغال</h2>
          <p>
            در خانه کباب طهران، گوشت کوبیده را هر روز تازه چرخ می‌کنیم، کمی پیاز
            و نمک به آن می‌زنیم و با دست به سیخ می‌کشیم
          </p>
          <p>
            جوجه‌ها هم در زعفران
            دم‌کرده مزه می‌گیرند تا وقتی روی منقل می‌روند، عطرشان تمام آشپزخانه را
            پر کند
          </p>
          <Link className="kh-button" href="/menu/full">
            مشاهده منوی کامل <ArrowLeft size={20} />
          </Link>
        </div>
      </div>
      <img
        className="kh-basil"
        src="/images/home/basil.webp"
        alt=""
        width="510"
        height="510"
        loading="lazy"
      />
    </section>
  );
}
