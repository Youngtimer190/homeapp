-- Codzienny digest poranny (push o 8:00 Europe/Warsaw) — planer cron + znaczniki wysyłki.
-- Wymagania: Edge Function `daily-digest` wdrożona oraz klucz service_role w Vault:
--   select vault.create_secret('<SERVICE_ROLE_KEY>', 'service_role_key');
-- (raz, po wdrożeniu; klucz nigdy nie trafia do repo).

create extension if not exists pg_cron with schema extensions;
create extension if not exists pg_net with schema extensions;

-- Znaczniki: kto już dostał dzisiejszego digesta (idempotencja — cron może odpalić się ponownie).
create table if not exists public.daily_digest_sent (
  user_id uuid primary key references auth.users (id) on delete cascade,
  sent_on date not null default current_date
);

alter table public.daily_digest_sent enable row level security;

create policy daily_digest_sent_select_own on public.daily_digest_sent
  for select using (auth.uid() = user_id);

-- 8:00 czasu polskiego przez cały rok:
--   czerwiec–październik (CEST, UTC+2): 06:00 UTC
--   listopad–maj (CET, UTC+1):          07:00 UTC
-- Zakresy miesięcy w cron bez zawijania przez granicę roku (11-5 byłoby nielegalne).

do $$
begin
  perform cron.schedule('daily-digest-cest', '0 6 * 6-10 *', $fn$
    select net.http_post(
      url := 'https://setdkaqucmttyqgagykv.supabase.co/functions/v1/daily-digest',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'service_role_key')
      ),
      body := '{}'::jsonb,
      timeout_milliseconds := 30000
    );
  $fn$);
exception when others then
  raise notice 'daily-digest-cest not scheduled: %', sqlerrm;
end $$;

do $$
begin
  perform cron.schedule('daily-digest-cet-winter', '0 7 * 1-5 *', $fn$
    select net.http_post(
      url := 'https://setdkaqucmttyqgagykv.supabase.co/functions/v1/daily-digest',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'service_role_key')
      ),
      body := '{}'::jsonb,
      timeout_milliseconds := 30000
    );
  $fn$);
exception when others then
  raise notice 'daily-digest-cet-winter not scheduled: %', sqlerrm;
end $$;

do $$
begin
  perform cron.schedule('daily-digest-cet-late', '0 7 * 11-12 *', $fn$
    select net.http_post(
      url := 'https://setdkaqucmttyqgagykv.supabase.co/functions/v1/daily-digest',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'service_role_key')
      ),
      body := '{}'::jsonb,
      timeout_milliseconds := 30000
    );
  $fn$);
exception when others then
  raise notice 'daily-digest-cet-late not scheduled: %', sqlerrm;
end $$;

-- Cleanup (gdyby kiedyś było needed):
--   select cron.unschedule('daily-digest-cest');
--   select cron.unschedule('daily-digest-cet-winter');
--   select cron.unschedule('daily-digest-cet-late');
