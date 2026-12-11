-- push_subscriptions: subskrypcje Web Push użytkowników (Web Push API)
-- Jedna wiersz = jedno urządzenie; endpoint jest unikalny (przeglądarka go rotuje).

create table if not exists public."push_subscriptions" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "user_id" uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  "endpoint" text NOT NULL,
  "p256dh" text NOT NULL,
  "auth" text NOT NULL,
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  primary key ("id"),
  unique ("endpoint")
);

alter table public."push_subscriptions" enable row level security;

create policy "push_subscriptions_select_own" on public."push_subscriptions"
  for select using (auth.uid() = user_id);

create policy "push_subscriptions_insert_own" on public."push_subscriptions"
  for insert with check (auth.uid() = user_id);

create policy "push_subscriptions_update_own" on public."push_subscriptions"
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "push_subscriptions_delete_own" on public."push_subscriptions"
  for delete using (auth.uid() = user_id);
