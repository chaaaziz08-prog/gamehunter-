import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { z } from "zod";
import { libraryQuery } from "@/lib/queries";
import { Empty, PageHeader, Pill, RouteError, RouteNotFound, storeNames } from "@/components/gh/ui";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useI18n } from "@/lib/i18n";

const searchSchema = z.object({ q: z.string().optional(), store: z.string().optional(), status: z.string().optional(), genre: z.string().optional(), type: z.string().optional(), sort: z.enum(["updated", "title", "release"]).optional() });
export const Route = createFileRoute("/_authenticated/library")({
  validateSearch: searchSchema,
  head: () => ({ meta: [{ title: "مكتبتي — GameHunter AI" }, { name: "description", content: "مكتبة ألعابك مع الملكية المؤكدة ذاتياً وخيارات التصفية." }, { property: "og:title", content: "My Library — GameHunter AI" }, { property: "og:description", content: "Filter and review your personal game collection." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(libraryQuery),
  errorComponent: RouteError, notFoundComponent: RouteNotFound, component: LibraryPage,
});
function LibraryPage() {
  const { t, ts, fmt, lang } = useI18n();
  const { data } = useSuspenseQuery(libraryQuery);
  const search = Route.useSearch();
  const navigate = useNavigate();
  const set = (patch: Record<string, string | undefined>) => navigate({ to: "/library", search: (prev) => ({ ...prev, ...patch }), replace: true });
  const genres = [...new Set(data.map((l) => l.games?.genre).filter((g): g is string => !!g))];
  const rows = data.filter((l) => {
    const g = l.games;
    const types = g?.offers.map((o) => o.offer_type) ?? [];
    return (!search.q || g?.title.toLowerCase().includes(search.q.toLowerCase())) && (!search.store || g?.store_id === search.store) && (!search.status || l.status === search.status) && (!search.genre || g?.genre === search.genre) && (!search.type || types.includes(search.type));
  }).sort((a, b) => search.sort === "title" ? (a.games?.title ?? "").localeCompare(b.games?.title ?? "") : search.sort === "release" ? (b.games?.release_date ?? "").localeCompare(a.games?.release_date ?? "") : b.updated_at.localeCompare(a.updated_at));
  return <div><PageHeader title={t("library")} sub={lang === "ar" ? `${data.length} لعبة. علامة الملكية الذاتية ليست تحققاً من المتجر.` : `${data.length} games. Self-reported ownership is not store verification.`} />
    <div className="mb-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-6">
      <Input className="lg:col-span-2" value={search.q ?? ""} onChange={(e) => set({ q: e.target.value || undefined })} placeholder={t("search")} />
      <Select value={search.store ?? "all"} onValueChange={(v) => set({ store: v === "all" ? undefined : v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">{t("allStores")}</SelectItem>{Object.entries(storeNames).map(([id, n]) => <SelectItem key={id} value={id}>{n}</SelectItem>)}</SelectContent></Select>
      <Select value={search.status ?? "all"} onValueChange={(v) => set({ status: v === "all" ? undefined : v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">{t("allStatuses")}</SelectItem>{["claimed", "already_owned", "failed", "expired", "free_to_play"].map((s) => <SelectItem key={s} value={s}>{ts(s)}</SelectItem>)}</SelectContent></Select>
      <Select value={search.type ?? "all"} onValueChange={(v) => set({ type: v === "all" ? undefined : v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">{t("allTypes")}</SelectItem>{["permanent_free", "temporary_free_to_keep", "free_to_play"].map((s) => <SelectItem key={s} value={s}>{t(s as "unknown")}</SelectItem>)}</SelectContent></Select>
      <Select value={search.sort ?? "updated"} onValueChange={(v) => set({ sort: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="updated">{t("updated")}</SelectItem><SelectItem value="title">{t("title")}</SelectItem><SelectItem value="release">{t("releaseDate")}</SelectItem></SelectContent></Select>
    </div>
    {rows.length ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{rows.map((l) => <Link to="/game/$id" params={{ id: l.game_id }} key={l.id} className="flex overflow-hidden rounded-2xl border bg-card transition hover:border-primary/40">{l.games?.cover_url ? <img src={l.games.cover_url} alt="" className="h-auto w-32 object-cover" /> : null}<div className="min-w-0 flex-1 p-3"><h3 className="truncate font-semibold">{l.games?.title}</h3><p className="mt-1 text-xs text-muted-foreground">{storeNames[l.games?.store_id ?? ""]} · {l.games?.genre ?? "—"}</p><div className="mt-3 flex flex-wrap gap-1"><Pill k={l.status}>{ts(l.status)}</Pill>{!l.ownership_verified && <Pill k="source_reported">{t("selfReported")}</Pill>}</div><p className="mt-3 text-[11px] text-muted-foreground">{fmt(l.updated_at)}</p></div></Link>)}</div> : <Empty />}
  </div>;
}
