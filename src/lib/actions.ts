import { supabase } from "@/integrations/supabase/client";

export async function dismissQueueItem(id: string) {
  const { error } = await supabase.from("claim_queue").update({ status: "dismissed", updated_at: new Date().toISOString() }).eq("id", id);
  if (error) throw error;
}
