'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Bell, BellOff, X } from 'lucide-react';
import { useAdminAuth } from './admin-auth';
import { ApiClientError } from '@/lib/api/client';
import { adminApi } from '@/lib/api/admin';

const preference = 'kk-admin-order-alert-muted';
function ding(audio: AudioContext) {
  for (const [frequency, offset] of [
    [880, 0],
    [1320, 0.13],
  ]) {
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    const start = audio.currentTime + offset;
    tone.frequency.value = frequency;
    volume.gain.setValueAtTime(0, start);
    volume.gain.linearRampToValueAtTime(0.17, start + 0.012);
    volume.gain.exponentialRampToValueAtTime(0.0001, start + 0.78);
    tone.connect(volume).connect(audio.destination);
    tone.start(start);
    tone.stop(start + 0.8);
  }
}
export function OrderAlerts() {
  const { refresh } = useAdminAuth();
  const [muted, setMuted] = useState(
    () =>
      typeof window !== 'undefined' && localStorage.getItem(preference) === '1',
  );
  const [ready, setReady] = useState(false);
  const [pending, setPending] = useState(0);
  const [offline, setOffline] = useState(false);
  const toggleButton = useRef<HTMLButtonElement>(null);
  const sound = useRef<AudioContext | null>(null);
  const silent = useRef(muted);
  function enable() {
    if (!window.AudioContext) return;
    const audio = (sound.current ??= new AudioContext());
    audio.onstatechange = () => setReady(audio.state === 'running');
    if (audio.state === 'running') setReady(true);
    else void audio.resume().catch(() => setReady(false));
    return audio;
  }
  useEffect(() => {
    let active = true;
    let previous: Set<string> | undefined;
    let timer: ReturnType<typeof setTimeout>;
    let checking = false;
    function unlock(event?: Event) {
      if (
        event?.target instanceof Node &&
        toggleButton.current?.contains(event.target)
      )
        return;
      if (!silent.current && sound.current?.state !== 'running') enable();
    }
    async function check() {
      if (checking) return;
      checking = true;
      clearTimeout(timer);
      try {
        const { ids } = await adminApi.recentOrders();
        if (!active) return;
        setOffline(false);
        const count = previous
          ? ids.filter((id) => !previous!.has(id)).length
          : 0;
        previous = new Set(ids);
        if (count) {
          setPending((n) => n + count);
          window.dispatchEvent(new Event('kk:new-order'));
          if (!silent.current && sound.current?.state === 'running')
            ding(sound.current);
        }
      } catch (error) {
        if (active && error instanceof ApiClientError && error.status === 401)
          void refresh();
        else if (active) setOffline(true);
      } finally {
        checking = false;
        if (active) timer = setTimeout(check, 5000);
      }
    }
    if (navigator.userActivation?.hasBeenActive) unlock();
    void check();
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    document.addEventListener('visibilitychange', check);
    return () => {
      active = false;
      clearTimeout(timer);
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      document.removeEventListener('visibilitychange', check);
      if (sound.current) {
        sound.current.onstatechange = null;
        void sound.current.close();
        sound.current = null;
      }
    };
  }, [refresh]);
  function toggle() {
    const next = !muted && ready;
    silent.current = next;
    setMuted(next);
    localStorage.setItem(preference, next ? '1' : '0');
    if (!next) {
      const audio = enable();
      if (audio) ding(audio);
    }
  }
  return (
    <div className="admin-alerts">
      <button
        ref={toggleButton}
        type="button"
        className="admin-logout"
        onClick={toggle}
        aria-pressed={!muted && ready}
        title="صدای سفارش جدید"
      >
        {muted ? <BellOff /> : <Bell />}
        {muted ? 'صدا خاموش' : ready ? 'صدا روشن' : 'فعال‌سازی صدا'}
      </button>
      {offline && <small role="status">اتصال اعلان‌ها قطع است</small>}
      {pending > 0 && (
        <div className="order-arrival" role="status">
          <Link href="/admin/orders" onClick={() => setPending(0)}>
            {pending.toLocaleString('fa-IR')} سفارش جدید · مشاهده سفارش‌ها
          </Link>
          <button
            onClick={() => setPending(0)}
            type="button"
            aria-label="بستن اعلان"
          >
            <X size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
