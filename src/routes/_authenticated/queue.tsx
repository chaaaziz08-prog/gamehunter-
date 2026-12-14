import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { ExternalLink, Check, Library, X } from "lucide-react";
import { queueQuery } from "@/lib/queries";
import { dismissQueueItem } from "@/lib/actions";
import { recordOwnership } from "@/lib/gh.functions";
import { Empty, PageHeader, Pill, RouteError, RouteNotFound, storeNames } from "@/components/gh/ui";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/queue")({
  head: () => ({ meta: [{ title: "قائمة المطالبة — GameHunter AI" }, { name: "description", content: "العروض المؤهلة وخطوات المطالبة اليدوية وتأكيد الملكية." }, { property: "og:title", content: "Claim Queue — GameHunter AI" }, { property: "og:description", content: "Review eligible offers and confirm manual claims." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(queueQuery),
  errorComponent: RouteError, notFoundComponent: RouteNotFound, component: QueuePage,
});
function QueuePage() {
  const { t, ts, fmt } = useI18n();
  const { data } = useSuspenseQuery(queueQuery);
  const [busy, setBusy] = useState<string | null>(null);
  const qc = useQueryClient();
  const record = useServerFn(recordOwnership);
  async function action(id: string, fn: () => Promise<unknown>) {
    setBusy(id);
    try { await fn(); await Promise.all([qc.invalidateQueries({ queryKey: ["queue"] }), qc.invalidateQueries({ queryKey: ["library"] }), qc.invalidateQueries({ queryKey: ["history"] }), qc.invalidateQueries({ queryKey: ["notifications"] })]); toast.success(t("saved")); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Error"); }
    finally { setBusy(null); }
  }
  return <div><PageHeader title={t("queue")} sub={t("noAutoClaim")} />
    {data.length ? <div className="space-y-3">{data.map((q) => { const o = q.offers; const g = o?.games; if (!o || !g) return null; return <article key={q.id} className="grid gap-4 rounded-2xl border bg-card p-4 md:grid-cols-[120px_1fr_auto] md:items-center">{g.cover_url && <img src={g.cover_url} alt="" className="h-24 w-full rounded-xl object-cover md:w-30" />}<div><div className="flex flex-wrap items-center gap-2"><h2 className="font-semibold">{g.title}</h2><Pill k={q.status}>{ts(q.status)}</Pill></div><p className="mt-1 text-xs text-muted-foreground">{storeNames[o.store_id]} · {o.ends_at ? `${t("expires")}: ${fmt(o.ends_at)}` : "—"}</p>{q.last_error && <p className="mt-2 text-xs text-warning">{q.last_error}</p>}</div><div className="flex flex-wrap gap-2 md:max-w-52">{g.store_url && <Button asChild size="sm" className="bg-brand"><a href={g.store_url} target="_blank" rel="noopener noreferrer"><ExternalLink />{t("openStore")}</a></Button>}{!["claimed", "already_owned", "dismissed"].includes(q.status) && <><Button size="sm" variant="secondary" disabled={busy === q.id} onClick={() => action(q.id, () => record({ data: { gameId: o.game_id, offerId: o.id, title: g.title, storeId: o.store_id, kind: "claimed" } }))}><Check />{t("markClaimed")}</Button><Button size="sm" variant="outline" disabled={busy === q.id} onClick={() => action(q.id, () => record({ data: { gameId: o.game_id, offerId: o.id, title: g.title, storeId: o.store_id, kind: "already_owned" } }))}><Library />{t("markOwned")}</Button><Button size="sm" variant="ghost" disabled={busy === q.id} onClick={() => action(q.id, () => dismissQueueItem(q.id))}><X />{t("dismiss")}</Button></>}</div></article>; })}</div> : <Empty text={t("verifiedOnly")} />}
  </div>;
}
