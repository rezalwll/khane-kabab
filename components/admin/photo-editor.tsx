'use client';
import { useState, useRef, useEffect } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { adminApi } from '@/lib/api/admin';
import { safeImageUrl } from '@/lib/menu-adapter';
import { KababLoader } from '@/components/shared/kabab-loader';

type Props = {
  urls: string[];
  onChange: (urls: string[]) => void;
  setUploading: (busy: boolean) => void;
  disabled: boolean;
};
export function PhotoEditor({ urls, onChange, setUploading, disabled }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [link, setLink] = useState('');
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      setUploading(false);
    };
  }, [setUploading]);
  async function upload(file: File, replace: boolean) {
    if (busy || disabled) return;
    if (file.size > 8 * 1024 * 1024) {
      setError('حجم تصویر باید حداکثر ۸ مگابایت باشد');
      return;
    }
    setError('');
    setBusy(true);
    setUploading(true);
    try {
      const { url } = await adminApi.uploadPhoto(file);
      if (mounted.current)
        onChange(replace ? [url, ...urls.slice(1)] : [...urls, url]);
    } catch (reason) {
      if (mounted.current)
        setError(
          reason instanceof Error ? reason.message : 'بارگذاری عکس انجام نشد',
        );
    } finally {
      if (mounted.current) {
        setBusy(false);
        setUploading(false);
      }
    }
  }
  function addLink() {
    const url = link.trim();
    if (!/^(https?:\/\/|\/(?!\/))\S+$/i.test(url) || urls.includes(url)) {
      setError('یک آدرس معتبر و غیرتکراری وارد کنید');
      return;
    }
    onChange([...urls, url]);
    setLink('');
    setError('');
  }
  return (
    <fieldset className="wide photo-editor" disabled={disabled || busy}>
      <legend>تصاویر غذا</legend>
      <small>
        حداکثر ۱۲ عکس JPG، PNG یا WebP، هر کدام تا ۸ مگابایت
        <br />
        برای اعمال
        تغییرات، محصول را ذخیره کنید
      </small>
      <div className="photo-list">
        {urls.map((url, index) => (
          <div key={url}>
            <img
              src={safeImageUrl(url)}
              alt={'عکس ' + (index + 1).toLocaleString('fa-IR')}
            />
            <button
              type="button"
              disabled={index === 0}
              onClick={() => onChange([url, ...urls.filter((u) => u !== url)])}
            >
              {index === 0 ? 'عکس اصلی' : 'انتخاب اصلی'}
            </button>
            <button
              aria-label={'حذف عکس ' + (index + 1)}
              type="button"
              onClick={() => onChange(urls.filter((u) => u !== url))}
            >
              <Trash2 size={17} />
            </button>
          </div>
        ))}
      </div>
      <div className="photo-actions">
        {busy ? (
          <KababLoader variant="inline" label="در حال بارگذاری عکس" />
        ) : (
          <>
            <PhotoPicker
              label={urls.length ? 'تعویض عکس اصلی' : 'انتخاب عکس از دستگاه'}
              select={(file) => void upload(file, true)}
            />
            {urls.length > 0 && urls.length < 12 && (
              <PhotoPicker
                label="افزودن به گالری"
                select={(file) => void upload(file, false)}
              />
            )}
          </>
        )}
      </div>
      {urls.length < 12 && (
        <details>
          <summary>افزودن با لینک</summary>
          <div>
            <input
              dir="ltr"
              maxLength={1000}
              value={link}
              placeholder="https://…"
              aria-label="آدرس تصویر"
              onChange={(e) => setLink(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addLink();
                }
              }}
            />
            <button type="button" onClick={addLink}>
              افزودن
            </button>
          </div>
        </details>
      )}
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  );
}

function PhotoPicker({
  label,
  select,
}: {
  label: string;
  select: (file: File) => void;
}) {
  return (
    <label>
      <ImagePlus size={18} />
      {label}
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) select(file);
        }}
      />
    </label>
  );
}
