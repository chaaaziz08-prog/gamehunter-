import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { ExternalLink, Unplug } from "lucide-react";
import { accountsQuery, integrationLogsQuery, storesQuery } from "@/lib/queries";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader, Pill, RouteError, RouteNotFound, storeNames } from "@/components/gh/ui";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { EpicExtension } from "@/components/gh/EpicExtension";

const officialUrls: Record<string, string> = { epic: "https://store.epicgames.com/", steam: "https://store.steampowered.com/", gog: "https://www.gog.com/", amazon: "https://gaming.amazon.com/", ubisoft: "https://ubisoftconnect.com/", itch: "https://itch.io/" };
export const Route = createFileRoute("/_authenticated/stores")({
  head: () => ({ meta: [{ title: "اتصالات المتاجر — GameHunter AI" }, { name: "description", content: "حالة مصادر الاكتشاف وقدرات الاتصال والمطالبة لكل متجر." }, { property: "og:title", content: "Store Connections — GameHunter AI" }, { property: "og:description", content: "Transparent store integration and capability status." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  loader: ({ context }) => Promise.all([
    context.queryClient.ensureQueryData(storesQuery),
    context.queryClient.ensureQueryData(accountsQuery),
    context.queryClient.ensureQueryData(integrationLogsQuery),
  ]),
  errorComponent: RouteError, notFoundComponent: RouteNotFound, component: StoresPage,
});
function StoresPage() {
  const { t, ts, fmt, lang } = useI18n();
  const { data: stores } = useSuspenseQuery(storesQuery);
  const { data: accounts } = useSuspenseQuery(accountsQuery);
  const { data: logs } = useSuspenseQuery(integrationLogsQuery);
  const [busy, setBusy] = useState<string | null>(null);
  const qc = useQueryClient();
  async function disconnect(id: string) {
    setBusy(id);
    const { error } = await supabase.from("connected_accounts").update({ status: "disconnected", external_username: null, external_user_id: null }).eq("id", id);
    setBusy(null);
    if (error) toast.error(error.message); else { toast.success(t("saved")); await qc.invalidateQueries({ queryKey: ["accounts"] }); }
  }
  return <div><PageHeader title={t("stores")} sub={lang === "ar" ? "لا نطلب كلمات مرور المتاجر. الاتصال غير متاح ما لم يوجد تفويض رسمي مدعوم." : "We never ask for store passwords. Connection is unavailable without a supported official authorization flow."} />
    <EpicExtension />
    <div className="grid gap-4 lg:grid-cols-2">{stores.map((s) => { const account = accounts.find((a) => a.store_id === s.id && a.status === "connected"); return <section key={s.id} className="rounded-2xl border bg-card p-5"><div className="flex items-start justify-between gap-3"><div><h2 className="font-display text-xl font-semibold">{storeNames[s.id] ?? s.name}</h2><p className="mt-1 text-xs text-muted-foreground">{s.data_source ?? t("unsupported")}</p></div><Pill k={account ? "ok" : "unsupported"}>{account ? account.external_username ?? "Connected" : t("notConnected")}</Pill></div><div className="mt-5 grid grid-cols-3 gap-2 text-center text-xs"><div className="rounded-xl bg-secondary/50 p-3"><p className="text-muted-foreground">{t("discover")}</p><p className="mt-1 font-semibold">{s.discovery_supported ? t("discoveryOk") : t("unsupported")}</p></div><div className="rounded-xl bg-secondary/50 p-3"><p className="text-muted-foreground">{t("autoClaim")}</p><p className="mt-1 font-semibold">{s.claim_supported ? ts("verified") : t("unsupported")}</p></div><div className="rounded-xl bg-secondary/50 p-3"><p className="text-muted-foreground">{t("ownershipCheck")}</p><p className="mt-1 font-semibold">{s.ownership_check_supported ? ts("verified") : t("unsupported")}</p></div></div>{s.notes && <p className="mt-4 text-xs leading-relaxed text-muted-foreground">{s.notes}</p>}{s.last_error && <p className="mt-3 rounded-lg bg-destructive/10 p-2 text-xs text-destructive">{s.last_error}</p>}<div className="mt-5 flex items-center justify-between gap-2"><span className="text-[11px] text-muted-foreground">{s.last_health_at ? fmt(s.last_health_at) : t("never")}</span><div className="flex gap-2">{account && <Button size="sm" variant="outline" disabled={busy === account.id} onClick={() => disconnect(account.id)}><Unplug />{t("disconnect")}</Button>}<Button asChild size="sm" variant="secondary"><a href={officialUrls[s.id]} target="_blank" rel="noopener noreferrer"><ExternalLink />{t("openStore")}</a></Button></div></div></section>; })}</div>
    <section className="mt-6 rounded-2xl border bg-card p-5"><h2 className="mb-4 font-display text-lg font-semibold">{lang === "ar" ? "آخر سجلات التكامل" : "Recent integration logs"}</h2>{logs.length ? <div className="space-y-2">{logs.map((l) => <div key={l.id} className="flex flex-wrap items-center gap-2 rounded-lg bg-secondary/40 p-3 text-xs"><Pill k={l.level}>{l.level}</Pill><span className="font-semibold">{storeNames[l.store_id]}</span><span className="text-muted-foreground">{l.message}</span><time className="ms-auto text-muted-foreground">{fmt(l.created_at)}</time></div>)}</div> : <p className="text-sm text-muted-foreground">{t("empty")}</p>}</section>
  </div>;
}
