'use client';
import { KababLoader } from '@/components/shared/kabab-loader';
import { AdminDialog } from '@/components/admin/admin-dialog';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Edit3, Plus, RefreshCw, X } from 'lucide-react';
import { adminApi } from '@/lib/api/admin';
import { safeImageUrl } from '@/lib/menu-adapter';
import { displayText, productCopy } from '@/lib/display-text';
import { PhotoEditor } from '@/components/admin/photo-editor';
import { formatPrice } from '@/lib/format-price';
type Category = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
};
type Product = {
  id: string;
  categoryId: string;
  slug: string;
  title: string;
  shortDescription: string;
  description: string;
  priceToman: number;
  compareAtPriceToman: number | null;
  isActive: boolean;
  isAvailable: boolean;
  isFeatured: boolean;
  sortOrder: number;
  optionGroupIds: { id: string; sortOrder: number }[];
  images: {
    url: string;
    altText: string;
    sortOrder: number;
    isPrimary: boolean;
  }[];
};
type Option = {
  id: string;
  name: string;
  priceDeltaToman: number;
  sortOrder: number;
  isActive: boolean;
};
type Group = {
  id: string;
  name: string;
  selectionType: 'single' | 'multiple';
  isRequired: boolean;
  minSelect: number;
  maxSelect: number | null;
  sortOrder: number;
  isActive: boolean;
  options: Option[];
};
type Menu = {
  categories: Category[];
  products: Product[];
  optionGroups: Group[];
};
const blankProduct = {
  categoryId: '',
  slug: '',
  title: '',
  shortDescription: '',
  description: '',
  priceToman: 0,
  compareAtPriceToman: null as number | null,
  isActive: true,
  isAvailable: true,
  isFeatured: false,
  sortOrder: 0,
  optionGroupIds: [] as { id: string; sortOrder: number }[],
  images: [] as {
    url: string;
    altText: string;
    sortOrder: number;
    isPrimary: boolean;
  }[],
};
function DailyPrice({
  item,
  onSaved,
}: {
  item: Product;
  onSaved: (price: number) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const price = Number(draft);
  const input = useRef<HTMLInputElement>(null);
  const editing = draft !== null;
  useEffect(() => {
    if (editing) input.current?.focus();
  }, [editing]);
  async function save(event: React.SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    if (!Number.isSafeInteger(price) || price < 1 || price > 1_000_000_000) {
      setError('قیمت را به تومان وارد کنید');
      return;
    }
    if (price === item.priceToman) {
      setDraft(null);
      return;
    }
    setSaving(true);
    setError('');
    try {
      const result = await adminApi.updateProduct<{ product: Product }>(
        item.id,
        { priceToman: price },
      );
      onSaved(result.product.priceToman);
      setDraft(null);
    } catch {
      setError('قیمت ذخیره نشد، دوباره تلاش کنید');
    } finally {
      setSaving(false);
    }
  }
  if (draft === null)
    return (
      <button
        type="button"
        className="daily-price"
        aria-label={
          'ویرایش قیمت ' + item.title + '، ' + formatPrice(item.priceToman)
        }
        onClick={() => {
          setDraft(String(item.priceToman));
          setError('');
        }}
      >
        {formatPrice(item.priceToman)}
        <Edit3 size={14} />
      </button>
    );
  return (
    <form className="daily-price-form" onSubmit={save}>
      <label>
        <input
          aria-label={'قیمت ' + item.title + ' به تومان'}
          inputMode="numeric"
          ref={input}
          dir="ltr"
          value={draft}
          disabled={saving}
          onFocus={(event) => event.currentTarget.select()}
          onKeyDown={(event) => {
            if (event.key === 'Escape' && !saving) setDraft(null);
          }}
          onChange={(event) => {
            const next = event.target.value
              .replace(/[۰-۹٠-٩]/g, (d) => String(d.charCodeAt(0) % 16))
              .replace(/[,٬\s]/g, '');
            if (/^\d{0,10}$/.test(next)) {
              setDraft(next);
              setError('');
            }
          }}
        />
        تومان
      </label>
      <button type="submit" disabled={saving}>
        {saving ? <KababLoader variant="inline" label="ذخیره" /> : 'ذخیره'}
      </button>
      <button
        type="button"
        disabled={saving}
        onClick={() => setDraft(null)}
        aria-label="لغو تغییر قیمت"
      >
        <X size={16} />
      </button>
      {error && <small role="alert">{error}</small>}
    </form>
  );
}

export default function AdminMenu() {
  const [data, setData] = useState<Menu | null>(null);
  const [tab, setTab] = useState<'products' | 'categories' | 'groups'>(
    'products',
  );
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [uploading, setUploading] = useState(false);
  const [editor, setEditor] = useState<MenuEditor | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);
  const [productError, setProductError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [product, setProduct] = useState<
    (typeof blankProduct & { id?: string }) | null
  >(null);
  const load = useCallback(async () => {
    setLoading(true);
    try {
      setData((await adminApi.menu()) as Menu);
    } catch {
      setMessage('داده‌های منو دریافت نشد');
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    queueMicrotask(() => void load());
  }, [load]);
  const products = useMemo(
    () =>
      data?.products.filter(
        (p) =>
          (!search || displayText(p.title).includes(displayText(search))) &&
          (!categoryFilter ||
            (categoryFilter === 'popular'
              ? p.isFeatured
              : p.categoryId === categoryFilter)),
      ) ?? [],
    [data, search, categoryFilter],
  );
  async function toggle(p: Product) {
    if (!p.priceToman && !p.isAvailable) {
      setMessage('ابتدا قیمت غذا را در ویرایش وارد کنید');
      return;
    }
    try {
      await adminApi.toggleAvailability(p.id, !p.isAvailable);
      await load();
    } catch {
      setMessage('تغییر موجودی ممکن نشد');
    }
  }
  async function saveProduct(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!product || savingProduct || uploading) return;
    setProductError('');
    const { id, optionGroupIds, images, ...details } = product;
    // Omit unchanged copy so editing a price or photo preserves the stored text.
    const original = data?.products.find((item) => item.id === id);
    const initial = original && productCopy(original);
    const payload = {
      ...details,
      title: details.title === initial?.title ? undefined : details.title,
      shortDescription:
        details.shortDescription === initial?.shortDescription
          ? undefined
          : details.shortDescription,
      description:
        details.description === initial?.description
          ? undefined
          : details.description,
      slug: details.slug.trim() || 'food-' + crypto.randomUUID().slice(0, 8),
      images: images
        .filter((image) => image.url.trim())
        .map((image, index) => ({
          ...image,
          url: image.url.trim(),
          altText: product.title,
          sortOrder: index,
          isPrimary: index === 0,
        })),
    };
    if (
      payload.images.length > 12 ||
      payload.images.some((image) => image.url.length > 1000)
    ) {
      setProductError('حداکثر ۱۲ تصویر با آدرس‌های حداکثر ۱۰۰۰ حرفی مجاز است');
      return;
    }
    if (
      new Set(payload.images.map((image) => image.url)).size !==
      payload.images.length
    ) {
      setProductError('آدرس‌های تکراری تصویر را حذف کنید');
      return;
    }
    setSavingProduct(true);
    try {
      const result = id
        ? await adminApi.updateProduct<{ product: Product }>(id, payload)
        : await adminApi.createProduct<{ product: Product }>(payload);
      const productId = id ?? result.product.id;
      await adminApi.assignOptionGroups(productId, optionGroupIds);
      setProduct(null);
      setMessage('محصول ذخیره شد');
      await load();
    } catch {
      setProductError(
        'ذخیره محصول ممکن نشد، اطلاعات محصول و آدرس تصاویر را بررسی کنید',
      );
    } finally {
      setSavingProduct(false);
    }
  }

  return (
    <section className="admin-page">
      {editor && (
        <CatalogEditor
          item={editor}
          close={() => setEditor(null)}
          saved={() => {
            setEditor(null);
            setMessage('تغییرات منو ذخیره شد');
            void load();
          }}
        />
      )}
      <div className="admin-title">
        <span>کاتالوگ زنده</span>
        <h1>مدیریت منو</h1>
        <p>برای تغییر قیمت روز، روی مبلغ هر محصول بزنید</p>
      </div>
      <div className="admin-tabs">
        <button
          className={tab === 'products' ? 'active' : ''}
          onClick={() => setTab('products')}
        >
          محصولات
        </button>
        <button
          className={tab === 'categories' ? 'active' : ''}
          onClick={() => setTab('categories')}
        >
          دسته‌ها
        </button>
        <button
          className={tab === 'groups' ? 'active' : ''}
          onClick={() => setTab('groups')}
        >
          گروه‌های افزودنی
        </button>
      </div>
      {message && <div className="admin-notice">{message}</div>}
      {loading ? (
        <KababLoader label="در حال دریافت منو" />
      ) : (
        data &&
        tab === 'products' && (
          <>
            <div className="admin-toolbar">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="جست‌وجوی غذا"
              />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="">همه دسته‌ها</option>
                <option value="popular">پرطرفدارها</option>
                {data.categories
                  .filter((c) => c.isActive)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {displayText(c.name)}
                    </option>
                  ))}
              </select>
              <button onClick={() => void load()}>
                <RefreshCw />
                تازه‌سازی
              </button>
              <button
                className="admin-primary"
                onClick={() =>
                  setProduct({
                    ...blankProduct,
                    categoryId: data.categories[0]?.id ?? '',
                  })
                }
              >
                <Plus />
                محصول
              </button>
            </div>
            <div className="admin-card-list">
              {products.map((p) => (
                <article key={p.id} className="admin-dish">
                  <img
                    loading="lazy"
                    src={safeImageUrl(
                      p.images.find((image) => image.isPrimary)?.url ||
                        p.images[0]?.url,
                    )}
                    alt=""
                    width="58"
                    height="58"
                  />
                  <div>
                    <strong>{displayText(p.title)}</strong>
                    <small>
                      {displayText(
                        data.categories.find((c) => c.id === p.categoryId)
                          ?.name ?? '',
                      )}{' '}
                      · {p.isActive ? 'فعال' : 'غیرفعال'}
                    </small>
                  </div>
                  <DailyPrice
                    item={p}
                    onSaved={(priceToman) => {
                      setData(
                        (current) =>
                          current && {
                            ...current,
                            products: current.products.map((item) =>
                              item.id === p.id ? { ...item, priceToman } : item,
                            ),
                          },
                      );
                      setMessage(
                        'قیمت ' +
                          displayText(p.title) +
                          ' به ' +
                          formatPrice(priceToman) +
                          ' تغییر کرد',
                      );
                    }}
                  />
                  <label>
                    <input
                      type="checkbox"
                      checked={p.isAvailable}
                      onChange={() => void toggle(p)}
                    />
                    موجود
                  </label>
                  <button
                    onClick={() =>
                      setProduct({
                        ...p,
                        ...productCopy(p),
                        optionGroupIds: p.optionGroupIds ?? [],
                      })
                    }
                  >
                    <Edit3 />
                    ویرایش
                  </button>
                </article>
              ))}
            </div>
          </>
        )
      )}
      {data && tab === 'categories' && (
        <section className="admin-panel">
          <div className="panel-heading">
            <h2>دسته‌ها</h2>
            <button
              className="admin-primary"
              onClick={() => setEditor({ kind: 'category' })}
            >
              <Plus />
              دسته
            </button>
          </div>
          <div className="admin-card-list">
            {data.categories.map((c) => (
              <article key={c.id}>
                <div>
                  <strong>{displayText(c.name)}</strong>
                  <small>
                    {c.slug} · ترتیب {c.sortOrder}
                  </small>
                </div>
                <span>{c.isActive ? 'فعال' : 'غیرفعال'}</span>
                <label>
                  <input
                    type="checkbox"
                    checked={c.isActive}
                    onChange={async () => {
                      await adminApi.updateCategory(c.id, {
                        isActive: !c.isActive,
                      });
                      await load();
                    }}
                  />
                  فعال
                </label>
                <button onClick={() => setEditor({ kind: 'category', row: c })}>
                  <Edit3 />
                  ویرایش
                </button>
              </article>
            ))}
          </div>
        </section>
      )}
      {data && tab === 'groups' && (
        <section className="admin-panel">
          <div className="panel-heading">
            <h2>گروه‌های افزودنی</h2>
            <button
              className="admin-primary"
              onClick={() => setEditor({ kind: 'group' })}
            >
              <Plus />
              گروه
            </button>
          </div>
          {data.optionGroups.map((g) => (
            <div className="option-group" key={g.id}>
              <header>
                <span>
                  <strong>
                    {displayText(g.name)}
                    {!g.isActive && ' (غیرفعال)'}
                  </strong>
                  <small>
                    {g.selectionType === 'single' ? 'تک‌انتخابی' : 'چندانتخابی'}{' '}
                    · {g.isRequired ? 'اجباری' : 'اختیاری'}
                  </small>
                </span>
                <button
                  aria-label={'ویرایش گروه ' + g.name}
                  onClick={() => setEditor({ kind: 'group', row: g })}
                >
                  <Edit3 />
                </button>
                <button onClick={() => setEditor({ kind: 'option', group: g })}>
                  <Plus />
                  افزودنی
                </button>
              </header>
              {g.options.map((o) => (
                <div key={o.id}>
                  <span>{displayText(o.name)}</span>
                  <b>{formatPrice(o.priceDeltaToman)}</b>
                  <em>{o.isActive ? 'فعال' : 'غیرفعال'}</em>
                  <button
                    aria-label={'ویرایش ' + o.name}
                    onClick={() =>
                      setEditor({ kind: 'option', group: g, row: o })
                    }
                  >
                    <Edit3 />
                  </button>
                </div>
              ))}
            </div>
          ))}
        </section>
      )}
      {product && data && (
        <AdminDialog
          label={product.id ? 'ویرایش محصول' : 'محصول جدید'}
          onDismiss={() => {
            setProductError('');
            setProduct(null);
          }}
        >
          <form className="admin-modal" onSubmit={saveProduct}>
            <header>
              <h2>{product.id ? 'ویرایش محصول' : 'محصول جدید'}</h2>
              <button
                type="button"
                className="icon-control"
                aria-label="بستن فرم محصول"
                onClick={() => {
                  setProductError('');
                  setProduct(null);
                }}
              >
                <X />
              </button>
            </header>
            <div className="form-grid">
              <label>
                نام
                <input
                  required
                  maxLength={160}
                  value={product.title}
                  onChange={(e) =>
                    setProduct({ ...product, title: e.target.value })
                  }
                />
              </label>
              <label>
                آدرس انگلیسی محصول
                <input
                  dir="ltr"
                  required={!!product.id}
                  maxLength={120}
                  placeholder="ساخت خودکار"
                  pattern="[a-z0-9\-]+"
                  value={product.slug}
                  onChange={(e) =>
                    setProduct({ ...product, slug: e.target.value })
                  }
                />
              </label>
              <label>
                دسته
                <select
                  value={product.categoryId}
                  onChange={(e) =>
                    setProduct({ ...product, categoryId: e.target.value })
                  }
                >
                  {data.categories.map((c) => (
                    <option value={c.id} key={c.id}>
                      {displayText(c.name)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                قیمت تومان
                <input
                  type="number"
                  min={1}
                  required
                  value={product.priceToman}
                  onChange={(e) =>
                    setProduct({
                      ...product,
                      priceToman: Number(e.target.value),
                    })
                  }
                />
              </label>
              <label>
                قیمت قبلی (اختیاری)
                <input
                  type="number"
                  min="0"
                  value={product.compareAtPriceToman ?? ''}
                  onChange={(e) =>
                    setProduct({
                      ...product,
                      compareAtPriceToman:
                        e.target.value === '' ? null : Number(e.target.value),
                    })
                  }
                />
              </label>
              <PhotoEditor
                urls={product.images.map((i) => i.url)}
                disabled={savingProduct}
                setUploading={setUploading}
                onChange={(urls) =>
                  setProduct((p) =>
                    p
                      ? {
                          ...p,
                          images: urls.map((url, index) => ({
                            url,
                            altText: p.title,
                            isPrimary: index === 0,
                            sortOrder: index,
                          })),
                        }
                      : null,
                  )
                }
              />
              <label className="wide">
                توضیح کوتاه
                <input
                  maxLength={500}
                  value={product.shortDescription}
                  onChange={(e) =>
                    setProduct({ ...product, shortDescription: e.target.value })
                  }
                />
              </label>
              <label className="wide">
                توضیحات
                <textarea
                  maxLength={5000}
                  value={product.description}
                  onChange={(e) =>
                    setProduct({ ...product, description: e.target.value })
                  }
                />
              </label>
              <label>
                ترتیب
                <input
                  type="number"
                  value={product.sortOrder}
                  onChange={(e) =>
                    setProduct({
                      ...product,
                      sortOrder: Number(e.target.value),
                    })
                  }
                />
              </label>
              <div className="check-row">
                <label>
                  <input
                    type="checkbox"
                    checked={product.isActive}
                    onChange={(e) =>
                      setProduct({ ...product, isActive: e.target.checked })
                    }
                  />
                  فعال
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={product.isAvailable}
                    onChange={(e) =>
                      setProduct({ ...product, isAvailable: e.target.checked })
                    }
                  />
                  موجود
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={product.isFeatured}
                    onChange={(e) =>
                      setProduct({ ...product, isFeatured: e.target.checked })
                    }
                  />
                  پرطرفدارها
                </label>
              </div>
              <fieldset className="wide">
                <legend>گروه‌های افزودنی</legend>
                {data.optionGroups.map((g, index) => (
                  <label key={g.id}>
                    <input
                      type="checkbox"
                      checked={product.optionGroupIds.some(
                        (x) => x.id === g.id,
                      )}
                      onChange={(e) =>
                        setProduct({
                          ...product,
                          optionGroupIds: e.target.checked
                            ? [
                                ...product.optionGroupIds,
                                { id: g.id, sortOrder: index },
                              ]
                            : product.optionGroupIds.filter(
                                (x) => x.id !== g.id,
                              ),
                        })
                      }
                    />
                    {displayText(g.name)}
                  </label>
                ))}
              </fieldset>
            </div>
            {productError && (
              <p className="admin-form-error" role="alert">
                {productError}
              </p>
            )}
            <footer>
              <button
                type="button"
                onClick={() => {
                  setProductError('');
                  setProduct(null);
                }}
              >
                انصراف
              </button>
              <button
                className="admin-primary"
                disabled={savingProduct || uploading}
              >
                {savingProduct ? (
                  <KababLoader variant="inline" label="در حال ذخیره" />
                ) : (
                  'ذخیره محصول'
                )}
              </button>
            </footer>
          </form>
        </AdminDialog>
      )}
    </section>
  );
}

type MenuEditor =
  | { kind: 'category'; row?: Category }
  | { kind: 'group'; row?: Group }
  | { kind: 'option'; row?: Option; group: Group };

function CatalogEditor({
  item,
  close,
  saved,
}: {
  item: MenuEditor;
  close: () => void;
  saved: () => void;
}) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [single, setSingle] = useState(
    item.kind === 'group' && item.row?.selectionType === 'single',
  );
  const label =
    (item.row ? 'ویرایش ' : 'ساخت ') +
    { category: 'دسته', group: 'گروه افزودنی', option: 'افزودنی' }[item.kind];
  const dismiss = () => {
    if (!busy) close();
  };
  async function submit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const fields = new FormData(e.currentTarget);
    const textField = (key: string) => {
      const value = fields.get(key);
      return typeof value === 'string' ? value.trim() : '';
    };
    const base = {
      name: textField('name'),
      sortOrder: Number(fields.get('sort')),
      isActive: fields.has('active'),
    };
    if (!base.name) {
      setError('نام را وارد کنید');
      return;
    }
    setError('');
    setBusy(true);
    try {
      if (item.kind === 'category') {
        const payload = {
          ...base,
          slug:
            textField('slug') || 'category-' + crypto.randomUUID().slice(0, 8),
          description: textField('description') || null,
        };
        if (item.row) await adminApi.updateCategory(item.row.id, payload);
        else await adminApi.createCategory(payload);
      } else if (item.kind === 'group') {
        const required = fields.has('required');
        const min = single ? Number(required) : Number(fields.get('min'));
        const max = single
          ? 1
          : fields.get('max')
            ? Number(fields.get('max'))
            : null;
        if (max !== null && max < min) {
          setError('حداکثر انتخاب نباید کمتر از حداقل باشد');
          return;
        }
        const payload = {
          ...base,
          selectionType: single ? 'single' : 'multiple',
          isRequired: required || min > 0,
          minSelect: required ? Math.max(1, min) : min,
          maxSelect: max,
        };
        if (item.row) await adminApi.updateOptionGroup(item.row.id, payload);
        else await adminApi.createOptionGroup(payload);
      } else {
        const payload = {
          ...base,
          priceDeltaToman: Number(fields.get('price')),
        };
        if (item.row) await adminApi.updateOption(item.row.id, payload);
        else await adminApi.createOption(item.group.id, payload);
      }
      saved();
    } catch {
      setError('ذخیره انجام نشد، اطلاعات فرم را بررسی کنید');
    } finally {
      setBusy(false);
    }
  }
  return (
    <AdminDialog label={label} onDismiss={dismiss}>
      <form className="admin-modal" onSubmit={submit}>
        <header>
          <h2>{label}</h2>
          <button
            type="button"
            className="icon-control"
            disabled={busy}
            onClick={dismiss}
            aria-label="بستن"
          >
            <X />
          </button>
        </header>
        {item.kind === 'option' && <p>گروه {displayText(item.group.name)}</p>}
        <div className="form-grid">
          <label>
            نام
            <input
              name="name"
              required
              maxLength={item.kind === 'category' ? 120 : 160}
              defaultValue={item.row?.name}
            />
          </label>
          <label>
            ترتیب نمایش
            <input
              name="sort"
              type="number"
              min={-10000}
              max={10000}
              required
              defaultValue={item.row?.sortOrder ?? 0}
            />
          </label>
          {item.kind === 'category' && (
            <>
              <label className="wide">
                آدرس انگلیسی دسته
                <input
                  name="slug"
                  placeholder="ساخت خودکار"
                  required={!!item.row}
                  dir="ltr"
                  pattern="[a-z0-9\-]+"
                  maxLength={120}
                  defaultValue={item.row?.slug}
                />
              </label>
              <label className="wide">
                توضیحات
                <textarea
                  name="description"
                  maxLength={1000}
                  defaultValue={item.row?.description ?? ''}
                />
              </label>
            </>
          )}
          {item.kind === 'option' && (
            <label className="wide">
              مبلغ افزوده به قیمت غذا (تومان)
              <input
                type="number"
                min={0}
                max={1000000000}
                required
                name="price"
                defaultValue={item.row?.priceDeltaToman ?? 0}
              />
            </label>
          )}
          {item.kind === 'group' && (
            <>
              <label className="wide">
                نوع انتخاب
                <select
                  value={single ? 'single' : 'multiple'}
                  onChange={(e) => setSingle(e.target.value === 'single')}
                >
                  <option value="single">تک‌انتخابی</option>
                  <option value="multiple">چندانتخابی</option>
                </select>
              </label>
              {!single && (
                <>
                  <label>
                    حداقل انتخاب
                    <input
                      type="number"
                      min={0}
                      max={50}
                      name="min"
                      defaultValue={item.row?.minSelect ?? 0}
                    />
                  </label>
                  <label>
                    حداکثر انتخاب
                    <input
                      type="number"
                      min={1}
                      max={50}
                      name="max"
                      placeholder="بدون محدودیت"
                      defaultValue={item.row?.maxSelect ?? ''}
                    />
                  </label>
                </>
              )}
            </>
          )}
          <div className="check-row wide">
            <label>
              <input
                type="checkbox"
                name="active"
                defaultChecked={item.row?.isActive ?? true}
              />
              فعال
            </label>
            {item.kind === 'group' && (
              <label>
                <input
                  type="checkbox"
                  name="required"
                  defaultChecked={item.row?.isRequired}
                />
                انتخاب اجباری
              </label>
            )}
          </div>
        </div>
        {error && (
          <p className="admin-error" role="alert">
            {error}
          </p>
        )}
        <footer>
          <button type="button" disabled={busy} onClick={dismiss}>
            انصراف
          </button>
          <button className="admin-primary" disabled={busy}>
            {busy ? (
              <KababLoader variant="inline" label="در حال ذخیره" />
            ) : (
              'ذخیره'
            )}
          </button>
        </footer>
      </form>
    </AdminDialog>
  );
}
