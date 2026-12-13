import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const offersQuery = queryOptions({
  queryKey: ["offers"],
  queryFn: async () => {
    const { data, error } = await supabase.from("offers")
      .select("*, games(id, title, description, cover_url, store_url, genre, release_date)")
      .order("created_at", { ascending: false }).limit(500);
    if (error) throw error;
    return data;
  },
});
export type OfferRow = Awaited<ReturnType<NonNullable<typeof offersQuery.queryFn>>>[number];

export const storesQuery = queryOptions({
  queryKey: ["stores"],
  queryFn: async () => { const { data, error } = await supabase.from("stores").select("*").order("name"); if (error) throw error; return data; },
});
export const accountsQuery = queryOptions({
  queryKey: ["accounts"],
  queryFn: async () => { const { data, error } = await supabase.from("connected_accounts").select("*"); if (error) throw error; return data; },
});
export const libraryQuery = queryOptions({
  queryKey: ["library"],
  queryFn: async () => { const { data, error } = await supabase.from("user_library").select("*, games(id, title, cover_url, store_id, store_url, genre, release_date, offers(offer_type, verification_status, is_active))").order("updated_at", { ascending: false }); if (error) throw error; return data; },
});
export const queueQuery = queryOptions({
  queryKey: ["queue"],
  queryFn: async () => { const { data, error } = await supabase.from("claim_queue").select("*, offers(id, store_id, ends_at, original_price, currency, game_id, games(id, title, cover_url, store_url))").order("created_at", { ascending: false }); if (error) throw error; return data; },
});
export const historyQuery = queryOptions({
  queryKey: ["history"],
  queryFn: async () => { const { data, error } = await supabase.from("claim_history").select("*").order("created_at", { ascending: false }).limit(200); if (error) throw error; return data; },
});
export const notificationsQuery = queryOptions({
  queryKey: ["notifications"],
  queryFn: async () => { const { data, error } = await supabase.from("notifications").select("*").order("created_at", { ascending: false }).limit(100); if (error) throw error; return data; },
});
export const settingsQuery = queryOptions({
  queryKey: ["settings"],
  queryFn: async () => { const { data, error } = await supabase.from("automation_settings").select("*").maybeSingle(); if (error) throw error; return data; },
});
export const lastScanQuery = queryOptions({
  queryKey: ["lastScan"],
  queryFn: async () => { const { data, error } = await supabase.from("scan_jobs").select("*").order("started_at", { ascending: false }).limit(1); if (error) throw error; return data[0] ?? null; },
});
export const profileQuery = queryOptions({
  queryKey: ["profile"],
  queryFn: async () => { const { data, error } = await supabase.from("profiles").select("*").maybeSingle(); if (error) throw error; return data; },
});
export const integrationLogsQuery = queryOptions({
  queryKey: ["integrationLogs"],
  queryFn: async () => { const { data, error } = await supabase.from("integration_logs").select("*").order("created_at", { ascending: false }).limit(30); if (error) throw error; return data; },
});
export function gameQuery(id: string) {
  return queryOptions({
    queryKey: ["game", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("games").select("*, offers(*)").eq("id", id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}
