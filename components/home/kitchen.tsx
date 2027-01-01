'use client';
import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';

const photos = [
  ['terrace', 'حیاط خانه کباب طهران'],
  ['table', 'یک میز برای دورهمی'],
  ['wraps', 'لقمه‌های کباب با نان داغ'],
  ['koobideh', 'کوبیده با گوجه و فلفل کبابی'],
  ['chicken', 'جوجه زعفرانی و چلو'],
  ['bone-in', 'جوجه با استخوان'],
  ['chenjeh', 'کباب روی نان تنوری'],
  ['saffron', 'جوجه کباب و ریحان تازه'],
];

export function Kitchen() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const [photo, caption] = photos[index];
  const move = (offset: number) =>
    setIndex((value) => (value + offset + photos.length) % photos.length);
  return (
    <section className="kh-kitchen kh-wrap kh-block">
      <span className="kh-label">گالری عکس</span>
      <h2>از حیاط خانه کباب تا سرِ میز</h2>
      <div className="kh-grid">
        {photos.slice(0, 3).map(([name, title], i) => (
          <figure key={name}>
            <button
              type="button"
              onClick={() => {
                setIndex(i);
                dialog.current?.showModal();
              }}
            >
              <img
                src={`/images/tehran/${name}.webp`}
                alt={title}
                width="864"
                height="1080"
                loading="lazy"
              />
              <Maximize2 size={20} />
            </button>
            <figcaption>{title}</figcaption>
          </figure>
        ))}
      </div>
      <dialog className="photo-viewer" ref={dialog} aria-label="عکس‌های رستوران">
        <button
          type="button"
          aria-label="بستن عکس"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
        <img
          src={`/images/tehran/${photo}.webp`}
          alt={caption}
          loading="lazy"
        />
        <div>
          <button type="button" aria-label="عکس قبلی" onClick={() => move(-1)}>
            <ChevronRight />
          </button>
          <span aria-live="polite">{caption}</span>
          <button type="button" aria-label="عکس بعدی" onClick={() => move(1)}>
            <ChevronLeft />
          </button>
        </div>
      </dialog>
    </section>
  );
}
