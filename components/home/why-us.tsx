import { CookingPot, HandPlatter, Bike } from 'lucide-react';

const services = [
  [
    HandPlatter,
    'انتخاب غذا',
    'کباب دلخواهتان را با مخلفات و نوشیدنی به سبد اضافه کنید.',
  ],
  [
    CookingPot,
    'پخت تازه',
    'بعد از ثبت سفارش، کباب را روی منقل می‌گذاریم و برنج را می‌کشیم.',
  ],
  [
    Bike,
    'تحویل سفارش',
    'غذا را با پیک بگیرید یا حضوری از رستوران تحویل بگیرید.',
  ],
] as const;

export function WhyUs() {
  return (
    <section className="kh-services kh-wrap kh-block">
      <span className="kh-label">خدمات ما</span>
      <h2>از سفارش تا تحویل</h2>
      <div className="kh-grid">
        {services.map(([Icon, title, description]) => (
          <article key={title}>
            <Icon aria-hidden="true" />
            <h3>{title}</h3>
            <p>{description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
