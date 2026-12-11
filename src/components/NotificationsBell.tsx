import { useCallback, useEffect, useState } from 'react';
import { Bell, BellOff, Loader2 } from 'lucide-react';
import { useAuth } from '../lib/AuthContext';
import {
  pushSupported,
  readPushStatus,
  subscribeToPush,
  unsubscribeFromPush,
  sendTestPush,
  type PushStatus,
} from '../lib/push';

/** Dzwonek w nagłówku: włącz/wyłącz powiadomienia push + wyślij test. Renderowany tylko w trybie Supabase. */
export default function NotificationsBell() {
  const { user } = useAuth();
  const [status, setStatus] = useState<PushStatus>('unsupported');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!user || !pushSupported()) {
      setStatus(pushSupported() ? 'idle' : 'unsupported');
      return;
    }
    setStatus(await readPushStatus());
  }, [user]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  if (!pushSupported() || !user) return null;

  const handleToggle = async () => {
    setBusy(true);
    setMessage(null);
    try {
      if (status === 'subscribed') {
        const ok = await unsubscribeFromPush(user.id);
        if (ok) {
          setStatus('idle');
          setMessage('Powiadomienia wyłączone.');
        } else {
          setMessage('Nie udało się wyłączyć powiadomień.');
        }
      } else {
        const res = await subscribeToPush(user.id);
        if (res.ok) {
          setStatus('subscribed');
          setMessage('Zgoda zapisana — możesz teraz dostawać powiadomienia.');
          void sendTestPush('To działa — Dom Manager może wysyłać Ci powiadomienia.');
        } else if (res.reason === 'denied') {
          setStatus('denied');
          setMessage('Przeglądarka zablokowała powiadomienia — odblokuj je w ustawieniach witryny.');
        } else {
          setMessage(`Nie udało się włączyć: ${res.reason ?? 'nieznany błąd'}`);
        }
      }
    } finally {
      setBusy(false);
      void refresh();
    }
  };

  const handleTest = async () => {
    setBusy(true);
    setMessage(null);
    try {
      const res = await sendTestPush();
      if (res.ok) {
        setMessage(res.sent === 1 ? 'Wysłano 1 powiadomienie testowe.' : `Wysłano powiadomienia do ${res.sent} urządzeń.`);
      } else {
        setMessage(`Błąd wysyłania: ${res.error ?? 'nieznany'}`);
      }
    } finally {
      setBusy(false);
    }
  };

  const active = status === 'subscribed';
  const denied = status === 'denied';

  return (
    <div className="flex items-center gap-1.5">
      <button
        onClick={() => void handleToggle()}
        disabled={busy}
        title={denied ? 'Powiadomienia zablokowane w przeglądarce' : active ? 'Wyłącz powiadomienia' : 'Włącz powiadomienia'}
        className={`flex items-center justify-center w-8 h-8 rounded-lg transition ${
          active
            ? 'bg-green-50 text-green-600 hover:bg-green-100'
            : denied
              ? 'bg-red-50 text-red-400'
              : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
        }`}
      >
        {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : active ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
      </button>
      {active && (
        <button
          onClick={() => void handleTest()}
          disabled={busy}
          title="Wyślij powiadomienie testowe"
          className="px-2.5 py-1.5 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-lg text-xs font-semibold transition"
        >
          Test
        </button>
      )}
      {message && (
        <span className="text-xs text-gray-500 hidden md:inline max-w-[180px] truncate" role="status">
          {message}
        </span>
      )}
    </div>
  );
}
