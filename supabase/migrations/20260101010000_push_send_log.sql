-- Dziennik prób wysyłki Web Push — diagnostyka dostarczenia powiadomień.
-- Wiersze zapisuje wyłącznie Edge Function (service_role); użytkownik widzi tylko własne wpisy.

create table if not exists public.push_send_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  endpoint text not null,
  result text not null check (result in ('sent', 'error', 'no_subscriptions')),
  error text,
  created_at timestamptz not null default now()
);

alter table public.push_send_log enable row level security;

create policy push_send_log_select_own
  on public.push_send_log for select
  using (auth.uid() = user_id);

create index if not exists push_send_log_user_created_idx
  on public.push_send_log (user_id, created_at desc);
