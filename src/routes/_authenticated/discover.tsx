import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { z } from "zod";
import { offersQuery } from "@/lib/queries";
import { GameCard } from "@/components/gh/GameCard";
import { Empty, PageHeader, RouteError, RouteNotFound, storeNames } from "@/components/gh/ui";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useI18n } from "@/lib/i18n";

const searchSchema = z.object({ q: z.string().optional(), store: z.string().optional(), type: z.string().optional() });
export const Route = createFileRoute("/_authenticated/discover")({
  validateSearch: searchSchema,
  head: () => ({ meta: [{ title: "اكتشاف الألعاب — GameHunter AI" }, { name: "description", content: "ابحث وصفِّ عروض الألعاب المجانية المكتشفة من المتاجر." }, { property: "og:title", content: "Game Discoveries — GameHunter AI" }, { property: "og:description", content: "Search real free-game discoveries by store and offer type." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(offersQuery),
  errorComponent: RouteError, notFoundComponent: RouteNotFound, component: Discover,
});
function Discover() {
  const { t, lang } = useI18n();
  const { data } = useSuspenseQuery(offersQuery);
  const search = Route.useSearch();
  const navigate = useNavigate();
  const set = (patch: Record<string, string | undefined>) => navigate({ to: "/discover", search: (prev) => ({ ...prev, ...patch }), replace: true });
  const filtered = data.filter((o) => (!search.q || o.games?.title.toLowerCase().includes(search.q.toLowerCase())) && (!search.store || o.store_id === search.store) && (!search.type || o.offer_type === search.type));
  return <div>
    <PageHeader title={t("discover")} sub={lang === "ar" ? `${data.length} عرض من مصادر حقيقية، مع حالة التحقق لكل عرض.` : `${data.length} offers from real sources, each with its verification status.`} />
    <div className="mb-5 grid gap-2 sm:grid-cols-[1fr_180px_220px]">
      <Input value={search.q ?? ""} onChange={(e) => set({ q: e.target.value || undefined })} placeholder={t("search")} aria-label={t("search")} />
      <Select value={search.store ?? "all"} onValueChange={(v) => set({ store: v === "all" ? undefined : v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">{t("allStores")}</SelectItem>{Object.entries(storeNames).map(([id, name]) => <SelectItem key={id} value={id}>{name}</SelectItem>)}</SelectContent></Select>
      <Select value={search.type ?? "all"} onValueChange={(v) => set({ type: v === "all" ? undefined : v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">{t("allTypes")}</SelectItem>{["permanent_free", "temporary_free_to_keep", "free_to_play", "subscription", "unknown"].map((k) => <SelectItem key={k} value={k}>{t(k as "unknown")}</SelectItem>)}</SelectContent></Select>
    </div>
    {filtered.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{filtered.map((o) => <GameCard key={o.id} o={o} />)}</div> : <Empty text={data.length ? t("empty") : t("emptyScan")} />}
  </div>;
}
