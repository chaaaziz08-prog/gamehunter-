import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { adapters, type DiscoveredOffer } from "./adapters.server";
import { isClaimEligible, isExpiringSoon } from "./scan-rules";

type Admin = SupabaseClient<Database>;

export async function runScan(admin: Admin, trigger: string, userId: string | null) {
  const { data: job, error: jobErr } = await admin.from("scan_jobs").insert({ trigger, triggered_by: userId }).select("id").single();
  if (jobErr || !job) throw new Error("Could not start scan");
  let total = 0;
  const newOfferIds: string[] = [];

  for (const ad of adapters) {
    try {
      const items = await ad.discover();
      // Skip Epic duplicates already reported officially.
      for (const it of items) {
        const id = await upsertOffer(admin, it);
        if (id) newOfferIds.push(id);
      }
      total += items.length;
      await admin.from("scan_results").insert({ scan_job_id: job.id, store_id: ad.storeId, status: "ok", items: items.length });
      await admin.from("integration_logs").insert({ store_id: ad.storeId, scan_job_id: job.id, message: `Discovered ${items.length} offers` });
      await admin.from("stores").update({ status: "ok", last_health_at: new Date().toISOString(), last_error: null }).eq("id", ad.storeId);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Unknown error";
      console.error(`[scan] ${ad.storeId}`, e);
      await admin.from("scan_results").insert({ scan_job_id: job.id, store_id: ad.storeId, status: "error", error: msg });
      await admin.from("integration_logs").insert({ store_id: ad.storeId, scan_job_id: job.id, level: "error", message: msg });
      await admin.from("stores").update({ status: "error", last_health_at: new Date().toISOString(), last_error: msg }).eq("id", ad.storeId);
    }
  }

  // Expire ended offers.
  await admin.from("offers").update({ is_active: false }).lt("ends_at", new Date().toISOString()).eq("is_active", true);

  await processUsers(admin, newOfferIds);
  await processExpiring(admin);
  await admin.from("scan_jobs").update({ status: "done", finished_at: new Date().toISOString(), games_found: total, new_offers: newOfferIds.length }).eq("id", job.id);
  return { jobId: job.id, gamesFound: total, newOffers: newOfferIds.length };
}

/** Returns the offer id when the offer is new. */
async function upsertOffer(admin: Admin, it: DiscoveredOffer): Promise<string | null> {
  const { data: game } = await admin.from("games").upsert({
    store_id: it.storeId, external_id: it.externalId, title: it.title, description: it.description,
    cover_url: it.coverUrl, store_url: it.storeUrl, updated_at: new Date().toISOString(),
  }, { onConflict: "store_id,external_id" }).select("id").single();
  if (!game) return null;
  const { data: existing } = await admin.from("offers").select("id").eq("game_id", game.id).eq("offer_type", it.offerType).maybeSingle();
  const row = {
    game_id: game.id, store_id: it.storeId, offer_type: it.offerType, verification_status: it.verification,
    verification_source: it.verificationSource, original_price: it.originalPrice, current_price: it.currentPrice,
    currency: it.currency, starts_at: it.startsAt, ends_at: it.endsAt, is_active: true, last_checked_at: new Date().toISOString(),
  };
  if (existing) { await admin.from("offers").update(row).eq("id", existing.id); return null; }
  const { data: ins } = await admin.from("offers").insert(row).select("id").single();
  return ins?.id ?? null;
}

/**
 * Per-user automation. Only verified free-to-keep offers enter the queue. No store adapter
 * supports automatic claiming, so AUTO marks items "unsupported" and asks the user to claim
 * on the store page; nothing is ever reported claimed without the user's confirmation.
 */
export async function processUsers(admin: Admin, newOfferIds: string[]) {
  if (newOfferIds.length === 0) return;
  const { data: offers } = await admin.from("offers").select("id, store_id, verification_status, offer_type, games(title)").in("id", newOfferIds);
  const { data: settings } = await admin.from("automation_settings").select("*");
  for (const s of settings ?? []) {
    for (const o of offers ?? []) {
      if (!s.enabled_stores.includes(o.store_id)) continue;
      const title = o.games?.title ?? "";
      const eligible = isClaimEligible(o);
      if (eligible && s.mode !== "MONITOR") {
        const { data: owned } = await admin.from("user_library").select("id").eq("user_id", s.user_id).eq("game_id", (await gameIdOf(admin, o.id)) ?? "").maybeSingle();
        const status = owned ? "already_owned" : s.mode === "APPROVAL" ? "approval_required" : "unsupported";
        await admin.from("claim_queue").upsert({ user_id: s.user_id, offer_id: o.id, status, last_error: status === "unsupported" ? "Store has no official claim API — claim manually on the store page." : null }, { onConflict: "user_id,offer_id", ignoreDuplicates: true });
      }
      if (s.notify_new && o.verification_status === "verified") {
        await admin.from("notifications").insert({ user_id: s.user_id, kind: "new_offer", title, body: o.store_id, link: `/offers` });
      }
    }
  }
}

/** Notify once per user and offer when an official free-to-keep offer ends within 24 hours. */
async function processExpiring(admin: Admin, now = new Date()) {
  const [{ data: offers }, { data: settings }] = await Promise.all([
    admin.from("offers").select("id, game_id, store_id, ends_at, offer_type, verification_status, games(title)").eq("is_active", true).eq("verification_status", "verified").not("ends_at", "is", null),
    admin.from("automation_settings").select("user_id, enabled_stores, notify_expiring").eq("notify_expiring", true),
  ]);
  for (const s of settings ?? []) {
    for (const o of offers ?? []) {
      if (!s.enabled_stores.includes(o.store_id) || !isClaimEligible(o) || !isExpiringSoon(o.ends_at, now)) continue;
      const link = `/game/${o.game_id}`;
      const { data: existing } = await admin.from("notifications").select("id").eq("user_id", s.user_id).eq("kind", "expiring").eq("link", link).maybeSingle();
      if (existing) continue;
      await admin.from("notifications").insert({
        user_id: s.user_id,
        kind: "expiring",
        title: o.games?.title ?? "Offer expiring soon",
        body: `${o.store_id} · ${o.ends_at}`,
        link,
      });
    }
  }
}

async function gameIdOf(admin: Admin, offerId: string) {
  const { data } = await admin.from("offers").select("game_id").eq("id", offerId).single();
  return data?.game_id ?? null;
}
