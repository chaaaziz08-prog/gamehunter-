import { supabase } from "@/integrations/supabase/client";

async function uid() {
  const { data } = await supabase.auth.getUser();
  if (!data.user) throw new Error("Not signed in");
  return data.user.id;
}

/** The user confirms they claimed or own a game. Stored as self-reported, never as store-verified. */
export async function recordOwnership(p: { gameId: string; offerId: string | null; title: string; storeId: string; kind: "claimed" | "already_owned" }) {
  const user_id = await uid();
  const now = new Date().toISOString();
  const { error } = await supabase.from("user_library").upsert({ user_id, game_id: p.gameId, status: p.kind, ownership_verified: false, notes: "self_reported", updated_at: now }, { onConflict: "user_id,game_id" });
  if (error) throw error;
  if (p.offerId) {
    await supabase.from("claim_queue").update({ status: p.kind, last_error: null, updated_at: now }).eq("offer_id", p.offerId);
  }
  await supabase.from("claim_history").insert({ user_id, offer_id: p.offerId, game_title: p.title, store_id: p.storeId, status: p.kind === "claimed" ? "claimed_self_reported" : "already_owned", message: "Confirmed by user; not verified with the store." });
}

export async function dismissQueueItem(id: string) {
  const { error } = await supabase.from("claim_queue").update({ status: "dismissed", updated_at: new Date().toISOString() }).eq("id", id);
  if (error) throw error;
}
