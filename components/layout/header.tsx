'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Heart, Menu, ShoppingBag, UserRound, X } from 'lucide-react';
import { Logo } from '@/components/shared/logo';
import { useCart } from '@/stores/cart-store';
export function Header() {
  const pathname = usePathname();
  const count = useCart((state) =>
    state.items.reduce((sum, item) => sum + item.quantity, 0),
  );
  const openCart = useCart((state) => state.setDrawerOpen);
  const [expanded, setExpanded] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const navigation = useRef<HTMLElement>(null);
  const closeMenu = () => setExpanded(false);
  useEffect(() => {
    if (!expanded) return;
    navigation.current?.querySelector('a')?.focus();
    const dismiss = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeMenu();
        toggle.current?.focus();
      }
    };
    const closeOutside = (event: Event) => {
      if (
        event.target instanceof Node &&
        !navigation.current?.contains(event.target) &&
        !toggle.current?.contains(event.target)
      )
        closeMenu();
    };
    const desktop = window.matchMedia('(min-width:721px)');
    document.addEventListener('keydown', dismiss);
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    desktop.addEventListener('change', closeMenu);
    return () => {
      document.removeEventListener('keydown', dismiss);
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
      desktop.removeEventListener('change', closeMenu);
    };
  }, [expanded]);
  return (
    <header className="kh-header kh-wrap">
      <Logo />
      <nav
        id="home-links"
        className={expanded ? 'is-expanded' : ''}
        aria-label="منوی اصلی"
        ref={navigation}
      >
        <Link
          href="/"
          aria-current={pathname === '/' ? 'page' : undefined}
          onClick={closeMenu}
        >
          خانه
        </Link>
        <Link
          href="/menu"
          aria-current={pathname.startsWith('/menu') ? 'page' : undefined}
          onClick={closeMenu}
        >
          منوی غذا
        </Link>
        <Link href="/#about" onClick={closeMenu}>
          داستان ما
        </Link>
        <Link href="/#contact" onClick={closeMenu}>
          تماس با ما
        </Link>
        <Link className="mobile-only" href="/favorites" onClick={closeMenu}>
          علاقه‌مندی‌ها
        </Link>
        <Link className="mobile-only" href="/orders" onClick={closeMenu}>
          سفارش‌های من
        </Link>
      </nav>
      <div className="kh-actions">
        <Link
          className="kh-favorites"
          href="/favorites"
          aria-label="علاقه‌مندی‌ها"
        >
          <Heart size={22} />
        </Link>
        <Link href="/account" aria-label="حساب کاربری">
          <UserRound size={23} />
        </Link>
        <button
          type="button"
          className="kh-bag"
          onClick={() => {
            setExpanded(false);
            openCart(true);
          }}
          aria-label={`سبد خرید، ${count.toLocaleString('fa-IR')} قلم`}
        >
          <ShoppingBag size={23} />
          <span>سبد خرید</span>
          {count > 0 && <b>{count.toLocaleString('fa-IR')}</b>}
        </button>
        <button
          type="button"
          className="kh-toggle"
          ref={toggle}
          aria-label="منوی اصلی"
          aria-controls="home-links"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
