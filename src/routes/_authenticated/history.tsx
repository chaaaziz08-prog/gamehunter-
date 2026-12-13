import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { historyQuery } from "@/lib/queries";
import { Empty, PageHeader, Pill, RouteError, RouteNotFound, storeNames } from "@/components/gh/ui";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/history")({
  head: () => ({ meta: [{ title: "سجل المطالبات — GameHunter AI" }, { name: "description", content: "سجل واقعي لعمليات المطالبة وتأكيدات الملكية الذاتية." }, { property: "og:title", content: "Claim History — GameHunter AI" }, { property: "og:description", content: "A transparent record of claim activity." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(historyQuery),
  errorComponent: RouteError, notFoundComponent: RouteNotFound, component: HistoryPage,
});
function HistoryPage() {
  const { t, ts, fmt, lang } = useI18n();
  const { data } = useSuspenseQuery(historyQuery);
  return <div><PageHeader title={t("history")} sub={lang === "ar" ? "كل عملية مسجلة، ولا تظهر أي ملكية كموثقة إلا بعد تحقق رسمي." : "Every operation is recorded; ownership is only verified through an official check."} />
    {data.length ? <div className="overflow-hidden rounded-2xl border bg-card"><div className="hidden grid-cols-[1fr_130px_160px_180px] gap-4 border-b bg-secondary/40 p-4 text-xs font-semibold text-muted-foreground md:grid"><span>{t("title")}</span><span>{t("stores")}</span><span>{t("status")}</span><span>{t("updated")}</span></div>{data.map((h) => <div key={h.id} className="grid gap-2 border-b p-4 last:border-0 md:grid-cols-[1fr_130px_160px_180px] md:items-center md:gap-4"><div><p className="font-medium">{h.game_title}</p>{h.message && <p className="mt-1 text-xs text-muted-foreground">{h.message}</p>}</div><span className="text-sm text-muted-foreground">{storeNames[h.store_id] ?? h.store_id}</span><div><Pill k={h.status}>{ts(h.status)}</Pill></div><time className="text-xs text-muted-foreground">{fmt(h.created_at)}</time></div>)}</div> : <Empty />}
  </div>;
}
