import Link from 'next/link';
export function Logo() {
  return (
    <Link href="/" className="kh-wordmark">
      <img src="/brand/tehran.png" width={64} height={64} alt="" />
      خانه کباب طهران
    </Link>
  );
}
