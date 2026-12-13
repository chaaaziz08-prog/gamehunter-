import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { Radar, Gamepad2, BadgeCheck, CheckCircle2, Clock3, Sparkles, ArrowLeft } from "lucide-react";
import { offersQuery, storesQuery, libraryQuery, queueQuery, lastScanQuery } from "@/lib/queries";
import { nextDailyScan } from "@/lib/schedule";
import { triggerScan } from "@/lib/gh.functions";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { PageHeader, Pill, storeNames, Empty, RouteError, RouteNotFound } from "@/components/gh/ui";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "لوحة التحكم — GameHunter AI" }, { name: "description", content: "إحصاءات العروض والمكتبة وحالة المتاجر والفحص اليومي." }, { property: "og:title", content: "GameHunter AI Dashboard" }, { property: "og:description", content: "Live free-game discovery and collection status." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  loader: ({ context }) => Promise.all([
    context.queryClient.ensureQueryData(offersQuery),
    context.queryClient.ensureQueryData(storesQuery),
    context.queryClient.ensureQueryData(libraryQuery),
    context.queryClient.ensureQueryData(queueQuery),
    context.queryClient.ensureQueryData(lastScanQuery),
  ]),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: Dashboard,
});

function Dashboard() {
  const { t, ts, fmt, lang } = useI18n();
  const { data: offers } = useSuspenseQuery(offersQuery);
  const { data: stores } = useSuspenseQuery(storesQuery);
  const { data: library } = useSuspenseQuery(libraryQuery);
  const { data: queue } = useSuspenseQuery(queueQuery);
  const { data: lastScan } = useSuspenseQuery(lastScanQuery);
  const [busy, setBusy] = useState(false);
  const scan = useServerFn(triggerScan);
  const qc = useQueryClient();
  const verified = offers.filter((o) => o.is_active && o.verification_status === "verified" && ["permanent_free", "temporary_free_to_keep"].includes(o.offer_type));
  const claimed = library.filter((l) => l.status === "claimed").length;
  const pending = queue.filter((q) => !["claimed", "already_owned", "dismissed", "failed"].includes(q.status)).length;
  const fresh = offers.filter((o) => Date.now() - new Date(o.created_at).getTime() < 86_400_000).length;
  async function run() {
    setBusy(true);
    try {
      const r = await scan();
      if (!r.ok) throw new Error(r.error === "scan_running" ? (lang === "ar" ? "هناك فحص جارٍ بالفعل" : "A scan is already running") : "Scan failed");
      toast.success(lang === "ar" ? `اكتمل الفحص: ${r.gamesFound} عرض، ${r.newOffers} جديد` : `Scan complete: ${r.gamesFound} offers, ${r.newOffers} new`);
      await qc.invalidateQueries();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Scan failed"); }
    finally { setBusy(false); }
  }
  const stats = [
    [t("totalGames"), offers.length, Gamepad2], [t("verifiedFree"), verified.length, BadgeCheck],
    [t("claimed"), claimed, CheckCircle2], [t("pending"), pending, Clock3], [t("newOffers"), fresh, Sparkles],
  ] as const;
  return <div>
    <PageHeader title={t("welcome")} sub={lang === "ar" ? "هذا ما وجده صيّادك عبر المتاجر." : "Here's what your hunter found across your stores."} action={<Button onClick={run} disabled={busy} className="bg-brand"><Radar className={busy ? "animate-spin" : ""} />{busy ? t("scanning") : t("scanNow")}</Button>} />
    {(busy || lastScan?.status === "running") && <div className="relative mb-5 h-1 overflow-hidden rounded-full bg-secondary"><div className="absolute inset-y-0 w-1/2 animate-scan bg-brand" /></div>}
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
      {stats.map(([label, value, Icon]) => <div key={label} className="rounded-2xl border bg-card p-4"><Icon className="mb-3 size-5 text-primary" /><p className="font-display text-3xl font-bold">{value}</p><p className="mt-1 text-xs text-muted-foreground">{label}</p></div>)}
    </div>
    <div className="mt-6 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
      <section className="rounded-2xl border bg-card p-5">
        <div className="mb-5 flex items-center justify-between"><h2 className="font-display text-lg font-semibold">{t("storeStatus")}</h2><Link to="/stores" className="text-xs text-accent hover:underline">{t("stores")}</Link></div>
        <div className="grid gap-3 sm:grid-cols-2">{stores.map((s) => <div key={s.id} className="flex items-center justify-between rounded-xl bg-secondary/50 p-3"><div><p className="font-medium">{storeNames[s.id] ?? s.name}</p><p className="mt-1 text-[11px] text-muted-foreground">{s.discovery_supported ? (s.status === "ok" ? t("discoveryOk") : s.status === "error" ? t("discoveryErr") : t("never")) : t("unsupported")}</p></div><Pill k={s.discovery_supported ? s.status : "unsupported"}>{s.discovery_supported ? ts(s.status) : t("unsupported")}</Pill></div>)}</div>
      </section>
      <section className="rounded-2xl border bg-card p-5">
        <h2 className="mb-5 font-display text-lg font-semibold">{lang === "ar" ? "الفحص المجدول" : "Scheduled scan"}</h2>
        <div className="space-y-4 text-sm"><div><p className="text-muted-foreground">{t("lastScan")}</p><p className="mt-1 font-medium">{lastScan ? fmt(lastScan.started_at) : t("never")}</p>{lastScan && <div className="mt-2"><Pill k={lastScan.status}>{ts(lastScan.status)}</Pill></div>}</div><div className="border-t pt-4"><p className="text-muted-foreground">{t("nextScan")}</p><p className="mt-1 font-medium">{fmt(nextDailyScan().toISOString())}</p><p className="mt-1 text-xs text-muted-foreground">06:00 Africa/Algiers</p></div></div>
      </section>
    </div>
    <section className="mt-6"><div className="mb-3 flex items-center justify-between"><h2 className="font-display text-lg font-semibold">{t("offers")}</h2><Link to="/offers" className="flex items-center gap-1 text-xs text-accent">{lang === "ar" ? "عرض الكل" : "View all"}<ArrowLeft className="size-3 rtl:rotate-0 ltr:rotate-180" /></Link></div>{verified.length === 0 ? <Empty text={t("emptyScan")} /> : <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{verified.slice(0, 3).map((o) => <Link to="/game/$id" params={{ id: o.game_id }} key={o.id} className="flex items-center gap-3 rounded-2xl border bg-card p-3 hover:border-primary/40">{o.games?.cover_url && <img src={o.games.cover_url} alt="" className="h-16 w-24 rounded-lg object-cover" />}<div className="min-w-0"><p className="truncate font-medium">{o.games?.title}</p><p className="mt-1 text-xs text-muted-foreground">{storeNames[o.store_id]} · {o.ends_at ? fmt(o.ends_at) : "—"}</p></div></Link>)}</div>}</section>
  </div>;
}
