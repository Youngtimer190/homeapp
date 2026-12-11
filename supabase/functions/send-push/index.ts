// Edge Function: wysyła powiadomienia Web Push do wszystkich subskrypcji zalogowanego użytkownika.
// Wdrożenie:  supabase functions deploy send-push
// Sekrety:    supabase secrets set VAPID_PUBLIC_KEY=... VAPID_PRIVATE_KEY=... [VAPID_SUBJECT=mailto:...]

import webpush from "npm:web-push@3";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info, x-supabase-api-version",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const authHeader = req.headers.get("Authorization") ?? "";
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false } },
    );

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response("unauthorized", { status: 401, headers: corsHeaders });
    }

    const { title, body, url } = await req.json();

    webpush.setVapidDetails(
      // UWAGA: Apple odrzuca subject z domeny nierealną (np. .local) — 403 BadJwtToken.
      Deno.env.get("VAPID_SUBJECT") ?? "https://homeapp-two.vercel.app",
      Deno.env.get("VAPID_PUBLIC_KEY")!,
      Deno.env.get("VAPID_PRIVATE_KEY")!,
    );

    const { data: subs, error } = await supabase
      .from("push_subscriptions")
      .select("id, endpoint, p256dh, auth")
      .eq("user_id", user.id);
    if (error) {
      return new Response(error.message, { status: 500, headers: corsHeaders });
    }

    const payload = JSON.stringify({
      title: title ?? "Dom Manager",
      body: body ?? "",
      url: url ?? "/",
    });

    let sent = 0;
    const logAttempt = (endpoint: string, result: string, error?: string) => {
      admin
        .from("push_send_log")
        .insert({ user_id: user.id, endpoint, result, error: error ?? null })
        .then(({ error: logErr }) => {
          if (logErr) console.error("push_send_log insert failed:", logErr);
        });
    };

    if (!subs || subs.length === 0) {
      logAttempt("-", "no_subscriptions");
    }
    for (const sub of subs ?? []) {
      try {
        await webpush.sendNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
          payload,
        );
        sent++;
        logAttempt(sub.endpoint, "sent");
      } catch (err) {
        const status = (err as { statusCode?: number }).statusCode;
        logAttempt(sub.endpoint, "error", `${status ?? "?"}: ${String(err).slice(0, 200)}`);
        if (status === 404 || status === 410) {
          // Subskrypcja wygasła albo anulowana — sprzątamy wiersz.
          await supabase.from("push_subscriptions").delete().eq("id", sub.id);
        } else {
          console.error("send-push failed:", sub.endpoint, err);
        }
      }
    }

    return new Response(JSON.stringify({ ok: true, sent }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("send-push error:", err);
    return new Response(JSON.stringify({ ok: false, error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
