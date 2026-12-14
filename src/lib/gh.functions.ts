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
    const [{ data: owned }, { data: settings }] = await Promise.all([
      sb.from("user_library").select("id").eq("game_id", offer.game_id).maybeSingle(),
      sb.from("automation_settings").select("mode").maybeSingle(),
    ]);
    const status = owned ? "already_owned" : settings?.mode === "APPROVAL" ? "approval_required" : "unsupported";
    await sb.from("claim_queue").upsert({ user_id: context.userId, offer_id: offer.id, status, last_error: status === "unsupported" ? "Store has no official claim API — claim manually on the store page." : null, updated_at: new Date().toISOString() }, { onConflict: "user_id,offer_id" });
    return { ok: true as const, status };
  });

/** Record user-confirmed ownership. The store never verifies this action. */
export const recordOwnership = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({
    gameId: z.string().uuid(),
    offerId: z.string().uuid().nullable(),
    title: z.string().min(1).max(300),
    storeId: z.string().min(1).max(50),
    kind: z.enum(["claimed", "already_owned"]),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const sb = context.supabase;
    const { data: game, error: gameError } = await sb.from("games").select("id, title, store_id").eq("id", data.gameId).single();
    if (gameError || !game) throw new Error("Game not found");
    if (data.offerId) {
      const { data: offer, error: offerError } = await sb.from("offers").select("id, game_id").eq("id", data.offerId).single();
      if (offerError || !offer || offer.game_id !== game.id) throw new Error("Offer does not match this game");
    }
    const now = new Date().toISOString();
    const message = "Confirmed by user; not verified with the store.";
    const { error: libraryError } = await sb.from("user_library").upsert({
      user_id: context.userId,
      game_id: game.id,
      status: data.kind,
      ownership_verified: false,
      notes: "self_reported",
      updated_at: now,
    }, { onConflict: "user_id,game_id" });
    if (libraryError) throw libraryError;
    if (data.offerId) {
      const { error: queueError } = await sb.from("claim_queue").update({ status: data.kind, last_error: null, updated_at: now }).eq("user_id", context.userId).eq("offer_id", data.offerId);
      if (queueError) throw queueError;
    }
    const { error: historyError } = await sb.from("claim_history").insert({
      user_id: context.userId,
      offer_id: data.offerId,
      game_title: game.title,
      store_id: game.store_id,
      status: data.kind === "claimed" ? "claimed_self_reported" : "already_owned",
      message,
    });
    if (historyError) throw historyError;
    if (data.kind === "claimed") {
      const { data: settings, error: settingsError } = await sb.from("automation_settings").select("notify_claimed").maybeSingle();
      if (settingsError) throw settingsError;
      if (settings?.notify_claimed) {
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { error: notificationError } = await supabaseAdmin.from("notifications").insert({
          user_id: context.userId,
          kind: "claim_self_reported",
          title: game.title,
          body: message,
          link: `/game/${game.id}`,
        });
        if (notificationError) throw notificationError;
      }
    }
    return { ok: true as const };
  });
