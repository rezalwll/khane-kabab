import { OpeningHours } from './opening-hours';
import { DirectionsLink } from '@/components/shared/directions-link';
import Link from 'next/link';
import { Logo } from '@/components/shared/logo';
import { restaurant } from '@/data/restaurant';
export function Footer() {
  return (
    <footer id="footer" className="kh-footer">
      <div className="kh-footer-body">
        <div className="kh-wrap">
          <div>
            <Logo />
            <div className="branch-address">
              <p>{restaurant.address}</p>
              <OpeningHours />
              <DirectionsLink />
            </div>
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
      </div>
      <div className="rycode-credit" lang="fa" dir="rtl">
        طراحی و توسعه توسط{' '}
        <a href="https://rycode.ir" target="_blank" rel="noopener noreferrer">
          <strong>
            <span>رای</span>کد |{' '}
            <bdi dir="ltr" lang="en">
              <span>RY</span>CODE
            </bdi>
          </strong>
        </a>
      </div>
    </footer>
  );
}
