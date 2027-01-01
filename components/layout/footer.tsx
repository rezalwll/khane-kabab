import Link from 'next/link';
import { Logo } from '@/components/shared/logo';
import { restaurant } from '@/data/restaurant';
export function Footer() {
  return (
    <footer id="footer" className="kh-footer">
      <div className="kh-wrap">
        <div>
          <Logo />
          <a className="kh-phone" href={restaurant.phoneHref} dir="ltr">
            ۰۲۱۲۲۳۱۳۳۱۱
          </a>
        </div>
        <div>
          <h3>سفارش غذا</h3>
          <Link href="/menu">منوی غذا</Link>
          <Link href="/menu/full">منوی چاپی</Link>
          <Link href="/cart">سبد خرید</Link>
        </div>
        <div>
          <h3>حساب من</h3>
          <Link href="/orders">پیگیری سفارش</Link>
          <Link href="/favorites">علاقه‌مندی‌ها</Link>
          <Link href="/account">حساب کاربری</Link>
        </div>
        <div>
          <h3>خانه کباب</h3>
          <Link href="/#about">داستان ما</Link>
          <Link href="/#contact">تماس با ما</Link>
          <a
            href={restaurant.instagramHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            اینستاگرام
          </a>
        </div>
      </div>
      <small>© ۱۴۰۵ خانه کباب طهران</small>
    </footer>
  );
}
