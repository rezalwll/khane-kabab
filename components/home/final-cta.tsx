import { ArrowLeft } from 'lucide-react';

export function FinalCta() {
  return (
    <section className="kh-search kh-block">
      <h2>امروز چی میل دارید؟</h2>
      <form action="/menu" role="search">
        <input
          type="search"
          name="search"
          aria-label="جستجوی غذا"
          placeholder="نام غذا را بنویسید…"
        />
        <button type="submit" className="kh-button">
          جستجو در منو <ArrowLeft size={18} />
        </button>
      </form>
    </section>
  );
}
