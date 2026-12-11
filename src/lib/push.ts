import { supabase, isSupabaseConfigured } from './supabase';

export const VAPID_PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY || '';

export type PushStatus = 'unsupported' | 'idle' | 'subscribed' | 'denied';

export function pushSupported(): boolean {
  return (
    isSupabaseConfigured &&
    VAPID_PUBLIC_KEY !== '' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  );
}

function arrayBufferToBase64url(buf: ArrayBuffer): string {
  return btoa(String.fromCharCode(...new Uint8Array(buf)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

/** Czy subskrypcja została utworzona z bieżącym kluczem VAPID (po rotacji klucza stary sub skucia). */
function subscriptionMatchesVapidKey(sub: PushSubscription, vapidPublicKey: string): boolean {
  try {
    const current = sub.options.applicationServerKey;
    if (!current) return false;
    return arrayBufferToBase64url(current as ArrayBuffer) === vapidPublicKey;
  } catch {
    return false;
  }
}

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = window.atob(base64);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

async function getRegistration(): Promise<ServiceWorkerRegistration | null> {
  if (!('serviceWorker' in navigator)) return null;
  return navigator.serviceWorker.register('/sw.js');
}

/** Czyta aktualny stan: czy przeglądarka ma już subskrypcję i zgodę na powiadomienia. */
export async function readPushStatus(): Promise<PushStatus> {
  if (!pushSupported()) return 'unsupported';
  if (Notification.permission === 'denied') return 'denied';
  try {
    const reg = await navigator.serviceWorker.getRegistration('/sw.js');
    const sub = reg ? await reg.pushManager.getSubscription() : null;
    if (sub) return 'subscribed';
    return 'idle';
  } catch {
    return 'idle';
  }
}

/** Prosi o zgodę (musi być w reakcji na gest użytkownika — iOS tego wymaga) i zapisuje subskrypcję w bazie. */
export async function subscribeToPush(userId: string): Promise<{ ok: boolean; reason?: string }> {
  if (!pushSupported()) return { ok: false, reason: 'unsupported' };
  if (Notification.permission === 'denied') return { ok: false, reason: 'denied' };
  if (Notification.permission !== 'granted') {
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') return { ok: false, reason: 'denied' };
  }
  try {
    const reg = await getRegistration();
    if (!reg) return { ok: false, reason: 'unsupported' };
    let sub = await reg.pushManager.getSubscription();
    if (sub && !subscriptionMatchesVapidKey(sub, VAPID_PUBLIC_KEY)) {
      // Klucz VAPID się zmienił — stary subskrypcja jest bezużyteczna, przełącz na nową.
      await sub.unsubscribe();
      sub = null;
    }
    if (!sub) {
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
      });
    }
    const json = sub.toJSON();
    const { error } = await supabase.from('push_subscriptions').upsert(
      {
        user_id: userId,
        endpoint: sub.endpoint,
        p256dh: json.keys?.p256dh ?? '',
        auth: json.keys?.auth ?? '',
      },
      { onConflict: 'endpoint' }
    );
    if (error) return { ok: false, reason: error.message };
    return { ok: true };
  } catch (e) {
    return { ok: false, reason: e instanceof Error ? e.message : String(e) };
  }
}

/** Wyłącza subskrypcję na urządzeniu i usuwa wiersz z bazy (best effort: najpierw serwer, potem urządzenie). */
export async function unsubscribeFromPush(userId: string): Promise<boolean> {
  try {
    const reg = await navigator.serviceWorker?.getRegistration('/sw.js');
    const sub = reg ? await reg.pushManager.getSubscription() : null;
    if (sub) {
      await supabase
        .from('push_subscriptions')
        .delete()
        .eq('endpoint', sub.endpoint)
        .eq('user_id', userId);
      await sub.unsubscribe();
    }
    return true;
  } catch {
    return false;
  }
}

/** Wysyła powiadomienie testowe do wszystkich subskrypcji zalogowanego użytkownika (przez Edge Function send-push). */
export async function sendTestPush(body = 'Test powiadomienia — działa!'): Promise<{ ok: boolean; sent?: number; error?: string }> {
  const { data, error } = await supabase.functions.invoke('send-push', {
    body: { title: 'Dom Manager', body, url: '/' },
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true, sent: (data as { sent?: number })?.sent ?? 0 };
}
