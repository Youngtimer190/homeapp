import { useState } from 'react';
import { CalendarDays, Home, KeyRound, Sparkles } from 'lucide-react';
import { useAuth } from '../lib/AuthContext';
import { isSupabaseConfigured } from '../lib/supabase';

interface Props {
  onSuccess: () => void;
  onDemoMode: () => void;
}

export default function AuthScreen({ onSuccess, onDemoMode }: Props) {
  const { signIn, signUp, resetPassword } = useAuth();
  const [mode, setMode] = useState<'login' | 'register' | 'reset'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [error, setError] = useState('');
  const [needsConfirmation, setNeedsConfirmation] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const switchMode = (m: 'login' | 'register' | 'reset') => {
    setMode(m);
    setError('');
    setNeedsConfirmation(false);
    setResetSent(false);
    setEmail('');
    setPassword('');
    setPasswordConfirm('');
  };

  const translateError = (msg: string) => {
    if (msg.includes('Invalid login credentials')) return 'Nieprawidłowy e-mail lub hasło.';
    if (msg.includes('Email not confirmed')) return 'Potwierdź adres e-mail przed zalogowaniem.';
    if (msg.includes('already registered') || msg.includes('User already registered')) return 'Konto z tym adresem e-mail już istnieje.';
    if (msg.includes('Password should be')) return 'Hasło musi mieć co najmniej 6 znaków.';
    if (msg.includes('Unable to validate')) return 'Nieprawidłowy adres e-mail.';
    if (msg.includes('Email rate limit') || msg.includes('over_email_send_rate_limit')) return 'Zbyt wiele prób. Poczekaj chwilę i spróbuj ponownie.';
    return msg;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNeedsConfirmation(false);

    if (mode === 'reset') {
      if (!email) { setError('Podaj adres e-mail.'); return; }
      setLoading(true);
      const { error } = await resetPassword(email);
      setLoading(false);
      if (error) setError(translateError(error));
      else setResetSent(true);
      return;
    }

    if (!email || !password) { setError('Wypełnij wszystkie pola.'); return; }
    if (mode === 'register') {
      if (password !== passwordConfirm) { setError('Hasła nie są identyczne.'); return; }
      if (password.length < 6) { setError('Hasło musi mieć co najmniej 6 znaków.'); return; }
    }

    setLoading(true);

    if (mode === 'login') {
      const { error } = await signIn(email, password);
      if (error) { setError(translateError(error)); setLoading(false); }
      else onSuccess();
    } else {
      const { error, needsConfirmation: confirm } = await signUp(email, password);
      if (error) { setError(translateError(error)); setLoading(false); }
      else if (confirm) { setNeedsConfirmation(true); setLoading(false); }
      else onSuccess();
    }
  };

  // Email confirmation screen
  if (needsConfirmation) {
    return (
      <div
        className="min-h-dvh bg-white flex items-center justify-center p-4"
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)', paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div className="w-full max-w-md text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-2xl shadow-lg mb-6">
            <span className="text-4xl">📧</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Sprawdź swoją skrzynkę</h2>
          <p className="text-gray-500 mb-2">Wysłaliśmy link aktywacyjny na adres:</p>
          <p className="text-indigo-600 font-semibold text-lg mb-6">{email}</p>
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 mb-6 text-left space-y-3">
            <p className="text-sm text-gray-600 font-semibold">Co dalej?</p>
            {[
              'Otwórz e-mail od Dom Manager',
              'Kliknij link „Potwierdź konto"',
              'Zostaniesz automatycznie zalogowany',
            ].map((step, i) => (
              <div key={i} className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">{i + 1}</span>
                <p className="text-sm text-gray-600">{step}</p>
              </div>
            ))}
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-6 text-xs text-amber-700">
            Nie widzisz e-maila? Sprawdź folder <strong>SPAM</strong> lub poczekaj kilka minut.
          </div>
          <button onClick={() => switchMode('login')} className="text-sm text-indigo-600 font-semibold hover:underline">
            ← Wróć do logowania
          </button>
        </div>
      </div>
    );
  }

  // Reset password sent screen
  if (resetSent) {
    return (
      <div
        className="min-h-dvh bg-white flex items-center justify-center p-4"
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)', paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div className="w-full max-w-md text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-2xl shadow-lg mb-6">
            <span className="text-4xl">🔑</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Sprawdź swoją skrzynkę</h2>
          <p className="text-gray-500 mb-2">Wysłaliśmy link do resetowania hasła na adres:</p>
          <p className="text-indigo-600 font-semibold text-lg mb-6">{email}</p>
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 mb-6 text-left space-y-3">
            <p className="text-sm text-gray-600 font-semibold">Co dalej?</p>
            {[
              'Otwórz e-mail od Dom Manager',
              'Kliknij link „Zresetuj hasło"',
              'Ustaw nowe hasło i zaloguj się',
            ].map((step, i) => (
              <div key={i} className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">{i + 1}</span>
                <p className="text-sm text-gray-600">{step}</p>
              </div>
            ))}
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-6 text-xs text-amber-700">
            Nie widzisz e-maila? Sprawdź folder <strong>SPAM</strong> lub poczekaj kilka minut.
          </div>
          <button onClick={() => switchMode('login')} className="text-sm text-indigo-600 font-semibold hover:underline">
            ← Wróć do logowania
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-dvh flex flex-col items-center relative"
      style={{
        background: '#ffffff',
        paddingTop: 'env(safe-area-inset-top, 0px)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      {/* Duże białe łuki — usunięte, tło jest białe */}

      {/* Premium glass-morph — miękkie, rozmyte świetlne obłoki w palecie niebiesko-fioletowej */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute rounded-full"
          style={{
            width: 420, height: 420, top: -140, left: -120,
            background: 'radial-gradient(circle at 35% 35%, rgba(147,197,253,0.45) 0%, rgba(147,197,253,0.18) 45%, rgba(147,197,253,0) 70%)',
            filter: 'blur(60px)',
          }}
        />
        <div
          className="absolute rounded-full"
          style={{
            width: 380, height: 380, top: 220, right: -140,
            background: 'radial-gradient(circle at 60% 40%, rgba(196,181,253,0.38) 0%, rgba(196,181,253,0.15) 45%, rgba(196,181,253,0) 70%)',
            filter: 'blur(70px)',
          }}
        />
        <div
          className="absolute rounded-full"
          style={{
            width: 340, height: 340, bottom: -110, left: '15%',
            background: 'radial-gradient(circle at 50% 50%, rgba(125,211,252,0.35) 0%, rgba(125,211,252,0.12) 50%, rgba(125,211,252,0) 72%)',
            filter: 'blur(80px)',
          }}
        />
        {/* subtelna siatka szklana — bardzo delikatne pionowe pasy światła */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(105deg, rgba(255,255,255,0) 30%, rgba(255,255,255,0.35) 45%, rgba(255,255,255,0) 60%), radial-gradient(120% 90% at 50% 0%, rgba(219,234,254,0.25) 0%, rgba(219,234,254,0) 55%)',
          }}
        />
      </div>

      <div className="w-full max-w-[520px] px-4 pt-[38px] pb-10" style={{ zoom: 0.9, transform: 'translateX(1px)' }}>

        {/* Logo */}
        <div className="text-center mb-[44px]">
          <div
            className="inline-flex items-center justify-center w-[80px] h-[80px] rounded-[24px] mb-4"
            style={{
              background: 'linear-gradient(135deg, #4f8ef7 0%, #5a7bff 55%, #7f9dfb 100%)',
              boxShadow: '0 12px 28px rgba(80,120,245,0.35)',
            }}
          >
            <Home className="w-10 h-10 text-white" strokeWidth={2.2} />
          </div>
          <h1 className="mt-[8px] text-[24px] font-bold text-slate-900 leading-tight">Dom Manager</h1>
          <p className="text-[16px] text-slate-600 mt-1.5">Zarządzaj swoim domem w jednym miejscu</p>
        </div>

        {isSupabaseConfigured ? (
          <div
            className="relative bg-white rounded-[24px] overflow-hidden border border-[#e4e9f2]"
            style={{
              boxShadow:
                '0 24px 60px rgba(30,41,80,0.14), 0 8px 20px rgba(30,41,80,0.06), 0 2px 6px rgba(30,41,80,0.04)',
            }}
          >

            {/* Tabs — szklane segmenty; ukryj przy reset */}
            {mode !== 'reset' && (
              <div className="mx-5 mt-5 mb-0">
              <div className="flex gap-2">
                {(['login', 'register'] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => switchMode(m)}
                    className={`flex-1 h-[52px] flex items-center justify-center gap-2.5 text-[15px] font-semibold rounded-full transition-all border ${
                      mode === m
                        ? 'text-slate-800 border-white/90'
                        : 'text-slate-600 border-white/50 hover:border-[#cfe3f7]'
                    }`}
                    style={
                      mode === m
                        ? {
                            backgroundImage: 'linear-gradient(180deg, rgba(255,255,255,0.95) 0%, rgba(240,249,255,0.85) 60%, rgba(226,240,253,0.9) 100%)',
                            backdropFilter: 'blur(6px)',
                            boxShadow: '0 5px 16px rgba(100,150,230,0.22), inset 0 1.5px 0 rgba(255,255,255,1)',
                          }
                        : {
                            backgroundImage: 'linear-gradient(160deg, #f2f9ff 0%, #e9f4fd 100%)',
                            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.8), 0 2px 6px rgba(110,150,220,0.08)',
                          }
                    }
                  >
                    {m === 'login'
                      ? <KeyRound className="w-[18px] h-[18px]" />
                      : <Sparkles className="w-[18px] h-[18px]" />}
                    {m === 'login' ? 'Logowanie' : 'Rejestracja'}
                  </button>
                ))}
              </div>
              </div>
            )}

            {/* Reset header */}
            {mode === 'reset' && (
              <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100">
                <button
                  onClick={() => switchMode('login')}
                  className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition flex-shrink-0"
                >
                  ←
                </button>
                <span className="text-sm font-semibold text-gray-700">🔒 Resetowanie hasła</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className={`px-8 pt-4 ${mode === 'reset' ? 'pb-8' : 'pb-0'} space-y-3`}>

              {mode === 'register' && (
                <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 text-center">
                  <p className="text-sm font-bold text-indigo-700 mb-1 text-center">🏠 Nowe konto = nowa rodzina</p>
                  <p className="text-xs text-indigo-600">
                    Każde konto otrzymuje prywatną przestrzeń dla rodziny z synchronizacją między urządzeniami.
                  </p>
                </div>
              )}

              {mode === 'reset' && (
                <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-center">
                  <p className="text-sm font-bold text-blue-700 mb-1 text-center">📧 Jak to działa?</p>
                  <p className="text-xs text-blue-600">
                    Podaj swój adres e-mail, a wyślemy Ci link do ustawienia nowego hasła.
                  </p>
                </div>
              )}

              <div>
                <label className="block text-[13px] font-bold text-slate-900 mb-2">Adres e-mail</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="twoj@email.pl"
                  autoComplete={mode === 'login' ? 'email' : 'new-email'}
                  aria-label="twoj@email.pl"
                  className="w-full h-[50px] px-5 rounded-xl border border-[#d8dce6] bg-white text-[16px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#9db9f2] focus:border-transparent transition"
                />
              </div>

              {mode !== 'reset' && (
                <div>
                  <label className="block text-[13px] font-bold text-slate-900 mb-2">Hasło</label>
                  <input
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Minimum 6 znaków"
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    aria-label="Minimum 6 znaków"
                    className="w-full h-[50px] px-5 rounded-xl border border-[#d8dce6] bg-white text-[16px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#9db9f2] focus:border-transparent transition"
                  />
                </div>
              )}

              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Powtórz hasło</label>
                  <input
                    type="password"
                    value={passwordConfirm}
                    onChange={e => setPasswordConfirm(e.target.value)}
                    placeholder="Powtórz hasło"
                    autoComplete="new-password"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-transparent transition"
                  />
                </div>
              )}

              {/* Link "Nie pamiętasz hasła?" — tylko w trybie logowania */}
              {mode === 'login' && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => switchMode('reset')}
                    className="text-[14px] text-[#2b70d1] font-medium hover:underline transition"
                  >
                    Nie pamiętasz hasła?
                  </button>
                </div>
              )}

              {error && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-100 rounded-xl p-3">
                  <span className="text-red-500 flex-shrink-0">⚠️</span>
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full h-[54px] flex items-center justify-center gap-2.5 rounded-xl text-white text-[17px] font-bold transition disabled:opacity-60 disabled:cursor-not-allowed [text-rendering:optimizeLegibility] [WebkitFontSmoothing:antialiased] [fontVariantLigatures:none] "
                style={{
                  background: 'linear-gradient(95deg, #2b63d0 0%, #3573e4 55%, #3d80ee 100%)',
                  boxShadow: '0 4px 14px rgba(51,119,230,0.25)',
                }}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                    {mode === 'login' ? 'Logowanie...' : mode === 'register' ? 'Rejestracja...' : 'Wysyłanie...'}
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2.5">
                    {mode === 'login' ? <KeyRound className="w-[18px] h-[18px]" strokeWidth={2.2} /> : null}
                    {mode === 'login' ? 'Zaloguj się' : mode === 'register' ? 'Zarejestruj się' : 'Wyślij link resetujący'}
                  </span>
                )}
              </button>
            </form>

            {mode !== 'reset' && (
              <div className="px-8 pb-7 pt-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex-1 h-px bg-[#e4e8ef]" />
                  <span className="text-[13px] text-slate-500 font-medium">lub</span>
                  <div className="flex-1 h-px bg-[#e4e8ef]" />
                </div>
                <button
                  onClick={onDemoMode}
                  style={{ boxShadow: '0 2px 10px rgba(30,41,80,0.08)' }}
                  className="w-full h-[52px] rounded-xl border border-[#e1e6ee] bg-white text-[16px] font-semibold text-[#334155] hover:bg-slate-50 transition flex items-center justify-center gap-2.5"
                >
                  <CalendarDays className="w-[18px] h-[18px] text-slate-800" />
                  Wypróbuj bez konta (tryb demo)
                </button>
                <p className="text-center text-[13px] text-[#90a1b9] mt-3.5">Dane zapisywane lokalnie w przeglądarce</p>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 text-center">
            <div className="w-16 h-16 bg-amber-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">💾</span>
            </div>
            <h2 className="text-lg font-bold text-gray-900 mb-2">Tryb demonstracyjny</h2>
            <p className="text-sm text-gray-500 mb-6">
              Aplikacja działa lokalnie w przeglądarce. Aby włączyć synchronizację i konta, skonfiguruj Supabase.
            </p>
            <button
              onClick={onDemoMode}
              className="w-full py-3 bg-gradient-to-r from-indigo-500 to-violet-600 text-white rounded-xl font-semibold hover:from-indigo-600 hover:to-violet-700 transition shadow-md flex items-center justify-center gap-2"
            >
              <span>🚀</span> Uruchom aplikację
            </button>
            <div className="mt-6 grid grid-cols-3 gap-3">
              {[['💰','Budżet'],['✅','Zadania'],['🛒','Zakupy'],['🍽️','Posiłki'],['🚗','Pojazdy'],['🐾','Zwierzęta']].map(([icon, label]) => (
                <div key={label} className="bg-gray-50 rounded-xl p-3 text-center">
                  <div className="text-xl mb-1">{icon}</div>
                  <div className="text-xs text-gray-500 font-medium">{label}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
