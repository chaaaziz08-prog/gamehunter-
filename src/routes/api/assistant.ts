import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import { streamResponse, GatewayError } from "@lovable.dev/ai-gateway";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";

const Body = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(4000) })).max(30),
  lang: z.enum(["ar", "en"]),
});

export const Route = createFileRoute("/api/assistant")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const token = /^Bearer (.+)$/.exec(request.headers.get("authorization") ?? "")?.[1];
        if (!token) return new Response("Unauthorized", { status: 401 });
        const url = process.env["SUPABASE_URL"]!;
        const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
        const sb = createClient<Database>(url, key, { global: { headers: { Authorization: `Bearer ${token}` } }, auth: { persistSession: false } });
        const { data: u } = await sb.auth.getUser(token);
        if (!u.user) return new Response("Unauthorized", { status: 401 });
        const parsed = Body.safeParse(await request.json());
        if (!parsed.success) return new Response("Bad request", { status: 400 });

        const [offers, lib, queue, stores, settings, scans] = await Promise.all([
          sb.from("offers").select("offer_type, verification_status, original_price, currency, ends_at, store_id, games(title, store_url)").eq("is_active", true).limit(80),
          sb.from("user_library").select("status, ownership_verified, games(title, store_id)").limit(100),
          sb.from("claim_queue").select("status, last_error, offers(store_id, games(title))").limit(50),
          sb.from("stores").select("id, name, discovery_supported, claim_supported, status, notes"),
          sb.from("automation_settings").select("mode, scan_frequency").maybeSingle(),
          sb.from("scan_jobs").select("started_at, status, games_found").order("started_at", { ascending: false }).limit(1),
        ]);
        const ctx = { now: new Date().toISOString(), timezone: "Africa/Algiers", offers: offers.data, library: lib.data, claim_queue: queue.data, stores: stores.data, settings: settings.data, last_scan: scans.data?.[0] ?? null };

        const instructions = `You are GameHunter AI, a personal free-PC-game assistant. Reply in ${parsed.data.lang === "ar" ? "Arabic" : "English"}, concise, with markdown lists.
STRICT RULES: Use ONLY the JSON data below. Never invent games, prices, ownership, or claims. If data is missing, say so. "source_reported" offers come from a third-party aggregator and are NOT verified. No store currently supports automatic claiming (claim_supported=false), so you cannot claim games: tell the user to open the store page and claim it themselves, then mark it claimed in the Claim Queue. You cannot start scans or change settings; point the user to the Dashboard "Scan now" button or Automation Settings. Never suggest purchasing or bypassing CAPTCHA/2FA.
DATA:
${JSON.stringify(ctx)}`;

        try {
          const stream = await streamResponse({
            model: "openai/gpt-6-astra",
            instructions,
            input: parsed.data.messages.map((m) => ({ role: m.role, content: m.content })),
          });
          const enc = new TextEncoder();
          const body = new ReadableStream({
            async start(controller) {
              try {
                for await (const ev of stream) {
                  if (ev.type === "response.output_text.delta") controller.enqueue(enc.encode(ev.delta));
                }
              } catch (e) {
                console.error("[assistant] stream", e);
                controller.enqueue(enc.encode("\n\n⚠️"));
              }
              controller.close();
            },
          });
          return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
        } catch (e) {
          console.error("[assistant]", e);
          const status = e instanceof GatewayError && e.httpStatus ? e.httpStatus : 500;
          return new Response(status === 402 ? "credits" : status === 429 ? "rate_limited" : "error", { status });
        }
      },
    },
  },
});
