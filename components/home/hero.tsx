import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export function Hero() {
  return (
    <section className="kh-hero">
      <div className="kh-wrap kh-split">
        <div className="kh-copy">
          <h1>
            طعم اصیل چلوکباب
            <br />
            روی سفره‌ی شما
          </h1>
          <p>
            کباب را بعد از سفارش شما روی آتش می‌گذاریم و با برنج ایرانی، کره و
            گوجه‌ی کبابی، داغ و تازه به دستتان می‌رسانیم.
          </p>
          <Link className="kh-button" href="/menu">
            سفارش آنلاین <ArrowLeft size={21} />
          </Link>
        </div>
        <img
          className="kh-plate"
          src="/images/home/koobideh.webp"
          alt="چلوکباب کوبیده با برنج زعفرانی، کره و گوجه کبابی"
          width="1100"
          height="1100"
          fetchPriority="high"
        />
      </div>
      <img
        className="kh-basil"
        src="/images/home/basil.webp"
        alt=""
        width="510"
        height="510"
      />
    </section>
  );
}
