// Edge Function: codzienny digest poranny — push o 8:00 (Europe/Warsaw, harmonogram w migracji
// cron) dla każdego użytkownika z aktywną subskrypcją Web Push.
// Treść = te same reguły „najpilniejsze" co sekcja Powiadomienia w dashboardzie
// (wspólny moduł src/lib/digest.ts + src/lib/rowMappers.ts, bundle'owane przez esbuild przy deploy).
//
// Wdrożenie:  supabase functions deploy daily-digest
// Wywołanie:  wyłącznie pg_cron -> pg_net z nagłówkiem Authorization: Bearer <service_role_key>
//             (klucz trzymany w Vault, nie w SQL tej funkcji).

import webpush from "npm:web-push@3";
import { createClient } from "npm:@supabase/supabase-js@2";
import { buildDigestAlerts } from "../../../src/lib/digest.ts";
import {
  txFromRow, taskFromRow, vehicleFromRow, petFromRow, memberFromRow,
} from "../../../src/lib/rowMappers.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: { "Access-Control-Allow-Origin": "*" } });
  }

  // Autoryzacja: tylko pg_cron z kluczem service_role.
  // Klient tworzony jest z tokena WYWOŁUJĄCEGO: service_role omija RLS, więc jedno zapytanie
  // sprawdza uprawnienia i jednocześnie jest klientem do dalszej pracy — funkcja nie zależy
  // od zmiennej env SUPABASE_SERVICE_ROLE_KEY (która mogła nie zostać wstrzyknięta).
  const authHeader = req.headers.get("Authorization") ?? "";
  const db = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: authHeader } }, auth: { persistSession: false } },
  );
  const unauthorized = () =>
    new Response(JSON.stringify({ ok: false, error: "unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  try {
    const { error: probeErr } = await db.from("push_subscriptions").select("id").limit(1);
    if (probeErr) return unauthorized();
  } catch {
    return unauthorized();
  }

  try {

    webpush.setVapidDetails(
      Deno.env.get("VAPID_SUBJECT") ?? "https://homeapp-two.vercel.app",
      Deno.env.get("VAPID_PUBLIC_KEY")!,
      Deno.env.get("VAPID_PRIVATE_KEY")!,
    );

    // 1. Użytkownicy z subskrypcjami, którzy nie dostali już dzisiejszego digesta.
    const { data: subs, error: subsErr } = await db
      .from("push_subscriptions")
      .select("id, user_id, endpoint, p256dh, auth")
      .range(0, 4999);
    if (subsErr) throw new Error(`push_subscriptions: ${subsErr.message}`);

    const userIds = [...new Set((subs ?? []).map(s => s.user_id))];

    const { data: alreadySent, error: sentErr } = await db
      .from("daily_digest_sent")
      .select("user_id")
      .eq("sent_on", new Date().toISOString().slice(0, 10));
    if (sentErr) throw new Error(`daily_digest_sent: ${sentErr.message}`);
    const sentToday = new Set((alreadySent ?? []).map(r => r.user_id as string));

    const pending = userIds.filter(u => !sentToday.has(u));
    let delivered = 0;
    let skipped = 0;

    for (const userId of pending) {
      // 2. Dane użytkownika (te same reguły co w dashboardzie).
      const [txRes, taskRes, vehRes, petRes, memRes] = await Promise.all([
        db.from("transactions").select("*").eq("user_id", userId).range(0, 4999),
        db.from("tasks").select("*").eq("user_id", userId).range(0, 4999),
        db.from("vehicles").select("*").eq("user_id", userId).range(0, 4999),
        db.from("pets").select("*").eq("user_id", userId).range(0, 4999),
        db.from("members").select("*").eq("user_id", userId).range(0, 4999),
      ]);
      for (const res of [txRes, taskRes, vehRes, petRes, memRes]) {
        if (res.error) throw new Error(res.error.message);
      }

      const alerts = buildDigestAlerts({
        transactions: (txRes.data ?? []).map(txFromRow),
        tasks: (taskRes.data ?? []).map(taskFromRow),
        vehicles: (vehRes.data ?? []).map(vehicleFromRow),
        pets: (petRes.data ?? []).map(petFromRow),
        members: (memRes.data ?? []).map(memberFromRow),
      });

      // Brak pilnych spraw — nieśimy pusha, ale oznaczamy użytkownika jako obsłużony.
      if (alerts.length === 0) {
        await db.from("daily_digest_sent").upsert(
          { user_id: userId, sent_on: new Date().toISOString().slice(0, 10) },
          { onConflict: "user_id", ignoreDuplicates: true },
        );
        skipped++;
        continue;
      }

      const top = alerts.slice(0, 3);
      const rest = alerts.length - top.length;
      const body = top.map(a => a.message).join(" • ") + (rest > 0 ? ` (+${rest} więcej)` : "");

      const userSubs = (subs ?? []).filter(s => s.user_id === userId);
      let userDelivered = 0;
      for (const sub of userSubs) {
        try {
          await webpush.sendNotification(
            { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
            JSON.stringify({ title: "Dzień dobry ☀️", body, url: "/" }),
          );
          userDelivered++;
          await db.from("push_send_log").insert({
            user_id: userId, endpoint: sub.endpoint, result: "sent", error: null,
          });
        } catch (err) {
          const status = (err as { statusCode?: number }).statusCode;
          await db.from("push_send_log").insert({
            user_id: userId, endpoint: sub.endpoint, result: "error",
            error: `${status ?? "?"}: ${String(err).slice(0, 200)}`,
          });
          if (status === 404 || status === 410) {
            await db.from("push_subscriptions").delete().eq("id", sub.id);
          }
        }
      }

      if (userDelivered > 0) {
        await db.from("daily_digest_sent").upsert(
          { user_id: userId, sent_on: new Date().toISOString().slice(0, 10) },
          { onConflict: "user_id", ignoreDuplicates: true },
        );
        delivered++;
      }
    }

    return new Response(JSON.stringify({ ok: true, delivered, skipped, pending: pending.length }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("daily-digest error:", err);
    return new Response(JSON.stringify({ ok: false, error: String(err) }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
});
