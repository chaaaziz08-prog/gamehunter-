import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { ArrowRight, ExternalLink, Check, Library, CalendarDays, BadgeCheck, Hash } from "lucide-react";
import { gameQuery } from "@/lib/queries";
import { recordOwnership } from "@/lib/actions";
import { Empty, PageHeader, Pill, RouteError, RouteNotFound, storeNames } from "@/components/gh/ui";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/game/$id")({
  head: ({ loaderData }) => {
    const image = loaderData?.cover_url?.startsWith("https://") ? loaderData.cover_url : null;
    return { meta: [{ title: `${loaderData?.title ?? "تفاصيل اللعبة"} — GameHunter AI` }, { name: "description", content: loaderData?.description?.slice(0, 180) || "تفاصيل اللعبة والعروض وحالة التحقق." }, { property: "og:title", content: `${loaderData?.title ?? "Game details"} — GameHunter AI` }, { property: "og:description", content: loaderData?.description?.slice(0, 180) || "Game offers and verification details." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: image ? "summary_large_image" : "summary" }, ...(image ? [{ property: "og:image", content: image }, { name: "twitter:image", content: image }] : [])] };
  },
  loader: async ({ context, params }) => {
    const game = await context.queryClient.ensureQueryData(gameQuery(params.id));
    if (!game) throw notFound();
    return game;
  },
  errorComponent: RouteError, notFoundComponent: RouteNotFound, component: GameDetails,
});
function GameDetails() {
  const { id } = Route.useParams();
  const { t, ts, fmt, lang } = useI18n();
  const { data: game } = useSuspenseQuery(gameQuery(id));
  const [busy, setBusy] = useState(false);
  const qc = useQueryClient();
  if (!game) return <Empty text="Not found / غير موجود" />;
  async function mark(kind: "claimed" | "already_owned", offerId: string | null, storeId: string) {
    setBusy(true);
    try { await recordOwnership({ gameId: game!.id, offerId, title: game!.title, storeId, kind }); toast.success(t("saved")); await Promise.all([qc.invalidateQueries({ queryKey: ["library"] }), qc.invalidateQueries({ queryKey: ["queue"] }), qc.invalidateQueries({ queryKey: ["history"] })]); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Error"); }
    finally { setBusy(false); }
  }
  const firstOffer = game.offers[0];
  return <div className="mx-auto max-w-5xl"><Link to="/discover" className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowRight className="size-4 rtl:rotate-0 ltr:rotate-180" />{t("back")}</Link>
    <div className="overflow-hidden rounded-3xl border bg-card shadow-glow"><div className="relative aspect-[16/7] bg-muted">{game.cover_url && <img src={game.cover_url} alt={game.title} className="size-full object-cover" />}<div className="absolute inset-0 bg-linear-to-t from-card via-card/20 to-transparent" /></div><div className="relative -mt-12 p-5 md:p-7"><div className="flex flex-wrap items-center gap-2"><Pill k="ok">{storeNames[game.store_id]}</Pill>{game.genre && <Pill k="unknown">{game.genre}</Pill>}</div><h1 className="mt-3 font-display text-3xl font-bold md:text-4xl">{game.title}</h1><p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">{game.description || (lang === "ar" ? "لا يوجد وصف متاح من المصدر." : "No description is available from the source.")}</p><div className="mt-5 flex flex-wrap gap-2">{game.store_url && <Button asChild className="bg-brand"><a href={game.store_url} target="_blank" rel="noopener noreferrer"><ExternalLink />{t("openStore")}</a></Button>}<Button variant="secondary" disabled={busy} onClick={() => mark("claimed", firstOffer?.id ?? null, game.store_id)}><Check />{t("markClaimed")}</Button><Button variant="outline" disabled={busy} onClick={() => mark("already_owned", firstOffer?.id ?? null, game.store_id)}><Library />{t("markOwned")}</Button></div><p className="mt-2 text-xs text-muted-foreground">{t("selfReported")}</p></div></div>
    <div className="mt-5 grid gap-3 sm:grid-cols-3"><div className="rounded-xl border bg-card p-4"><Hash className="mb-2 size-4 text-primary" /><p className="text-xs text-muted-foreground">External ID</p><p className="mt-1 break-all text-sm" dir="ltr">{game.external_id}</p></div><div className="rounded-xl border bg-card p-4"><CalendarDays className="mb-2 size-4 text-primary" /><p className="text-xs text-muted-foreground">{t("releaseDate")}</p><p className="mt-1 text-sm">{game.release_date ? fmt(game.release_date) : "—"}</p></div><div className="rounded-xl border bg-card p-4"><BadgeCheck className="mb-2 size-4 text-primary" /><p className="text-xs text-muted-foreground">{t("updated")}</p><p className="mt-1 text-sm">{fmt(game.updated_at)}</p></div></div>
    <PageHeader title={t("offers")} sub={lang === "ar" ? "السعر الصفري وحده لا يعني أن اللعبة مجانية للاحتفاظ." : "A zero price alone never means free to keep."} />
    <div className="space-y-3">{game.offers.length ? game.offers.map((o) => <div key={o.id} className="rounded-2xl border bg-card p-5"><div className="flex flex-wrap gap-2"><Pill k={o.verification_status}>{t(o.verification_status as "verified")}</Pill><Pill k={o.offer_type}>{t(o.offer_type as "unknown")}</Pill>{!o.is_active && <Pill k="failed">{ts("expired")}</Pill>}</div><div className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4"><div><p className="text-xs text-muted-foreground">{t("worth")}</p><p dir="ltr">{o.original_price ?? "—"} {o.currency ?? ""}</p></div><div><p className="text-xs text-muted-foreground">{t("expires")}</p><p>{fmt(o.ends_at)}</p></div><div><p className="text-xs text-muted-foreground">{t("dataSource")}</p><p>{o.verification_source ?? "—"}</p></div><div><p className="text-xs text-muted-foreground">{t("updated")}</p><p>{fmt(o.last_checked_at)}</p></div></div></div>) : <Empty />}</div>
  </div>;
}
