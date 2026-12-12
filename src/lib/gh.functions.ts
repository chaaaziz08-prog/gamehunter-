import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const triggerScan = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { runScan } = await import("./scan.server");
    // Prevent overlapping scans.
    const { data: running } = await supabaseAdmin.from("scan_jobs").select("id").eq("status", "running").gt("started_at", new Date(Date.now() - 5 * 60_000).toISOString()).limit(1);
    if (running && running.length > 0) return { ok: false as const, error: "scan_running" };
    const r = await runScan(supabaseAdmin, "manual", context.userId);
    return { ok: true as const, ...r };
  });

/** Queue a verified offer for the current user (approval / retry). Never claims on the store. */
export const queueOffer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ offerId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const sb = context.supabase;
    const { data: offer } = await sb.from("offers").select("id, verification_status, offer_type, game_id").eq("id", data.offerId).single();
    if (!offer) return { ok: false as const, error: "not_found" };
    if (offer.verification_status !== "verified") return { ok: false as const, error: "not_verified" };
    const { data: owned } = await sb.from("user_library").select("id").eq("game_id", offer.game_id).maybeSingle();
    const status = owned ? "already_owned" : "unsupported";
    await sb.from("claim_queue").upsert({ user_id: context.userId, offer_id: offer.id, status, last_error: status === "unsupported" ? "Store has no official claim API — claim manually on the store page." : null, updated_at: new Date().toISOString() }, { onConflict: "user_id,offer_id" });
    return { ok: true as const, status };
  });
