'use client';
import { useEffect, useState, useRef } from 'react';
import { LogOut, Smartphone, UserRound } from 'lucide-react';
import {
  customerApi,
  type Customer,
  type CustomerSession,
} from '@/lib/api/customer';
import { KababLoader } from '@/components/shared/kabab-loader';

export function useCustomer() {
  const [session, setSession] = useState<CustomerSession | null>(null);
  const [failed, setFailed] = useState(false);
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true;
    customerApi
      .me()
      .then((value) => {
        if (active) setSession(value);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [reload]);
  function retry() {
    setFailed(false);
    setSession(null);
    setReload((n) => n + 1);
  }
  return { session, setSession, failed, retry };
}

export function CustomerLogin({
  onSuccess,
}: {
  onSuccess: (customer: Customer) => void;
}) {
  const [mobile, setMobile] = useState('');
  const [code, setCode] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const [sent, setSent] = useState(false);
  const [remaining, setRemaining] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (remaining <= 0) return;
    const timer = setTimeout(() => setRemaining((n) => n - 1), 1000);
    return () => clearTimeout(timer);
  }, [remaining]);
  useEffect(() => {
    if (sent) input.current?.focus();
  }, [sent]);
  async function submit(verify: boolean) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      if (verify) onSuccess((await customerApi.verify(mobile, code)).customer);
      else {
        const result = await customerApi.request(mobile);
        setCode('');
        setSent(true);
        setRemaining(result.retryAfter);
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'اتصال برقرار نشد');
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      className="customer-login"
      onSubmit={(e) => {
        e.preventDefault();
        void submit(sent);
      }}
    >
      <div className="account-person">
        <Smartphone aria-hidden="true" />
        <div>
          <h2>{sent ? 'تأیید شماره موبایل' : 'ورود یا ساخت حساب'}</h2>
          {sent ? (
            <small>
              کد پنج‌رقمی به <bdi dir="ltr">{mobile}</bdi> ارسال شد و دو دقیقه
              اعتبار دارد
            </small>
          ) : (
            <small>با اولین تأیید شماره، حساب شما ساخته می‌شود</small>
          )}
        </div>
      </div>
      <label htmlFor="customer-entry">
        {sent ? 'کد تأیید' : 'شماره موبایل'}
      </label>
      <div className="customer-entry">
        <input
          key={sent ? 'code' : 'mobile'}
          id="customer-entry"
          dir="ltr"
          required
          type={sent ? 'text' : 'tel'}
          inputMode={sent ? 'numeric' : 'tel'}
          autoComplete={sent ? 'one-time-code' : 'tel'}
          ref={input}
          placeholder={sent ? '– – – – –' : '09xxxxxxxxx'}
          minLength={sent ? 5 : 10}
          maxLength={sent ? 5 : 24}
          value={sent ? code : mobile}
          onChange={(e) =>
            sent ? setCode(e.target.value) : setMobile(e.target.value)
          }
          readOnly={busy}
        />
        <button type="submit" disabled={busy} className="primary-button">
          {busy ? (
            <KababLoader variant="inline" label="لطفاً صبر کنید" />
          ) : sent ? (
            'تأیید و ورود'
          ) : (
            'دریافت کد پیامکی'
          )}
        </button>
      </div>
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      {sent && (
        <div className="customer-resend">
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setSent(false);
              setError('');
              setCode('');
            }}
          >
            ویرایش شماره
          </button>
          <button
            type="button"
            disabled={busy || remaining > 0}
            onClick={() => void submit(false)}
          >
            {remaining
              ? 'ارسال دوباره تا ' +
                remaining.toLocaleString('fa-IR') +
                ' ثانیه'
              : 'ارسال دوباره کد'}
          </button>
        </div>
      )}
    </form>
  );
}

export function CustomerAccount() {
  const { session, setSession, failed, retry } = useCustomer();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (failed)
    return (
      <button type="button" onClick={retry}>
        دریافت حساب ناموفق بود، تلاش دوباره
      </button>
    );
  if (!session) return <KababLoader label="در حال بررسی حساب" />;
  if (!session.customer && session.loginEnabled)
    return (
      <CustomerLogin
        onSuccess={(customer) => setSession({ ...session, customer })}
      />
    );
  async function logout() {
    setBusy(true);
    try {
      await customerApi.logout();
      retry();
    } catch {
      setError('خروج انجام نشد، دوباره تلاش کنید');
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="account-person">
        <UserRound aria-hidden="true" />
        <div>
          <strong>
            {session.customer
              ? session.customer.name || 'حساب شما'
              : 'مهمان خانه کباب'}
          </strong>
          {session.customer ? (
            <small dir="ltr">{session.customer.mobile}</small>
          ) : (
            <small>
              تا فعال شدن ورود پیامکی، می‌توانید مهمان سفارش دهید و سفارش‌ها را در
              همین مرورگر پیگیری کنید
            </small>
          )}
        </div>
        {session.customer && (
          <button
            className="customer-logout"
            type="button"
            disabled={busy}
            onClick={() => void logout()}
          >
            <LogOut /> خروج
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="field-error">
          {error}
        </p>
      )}
    </>
  );
}
