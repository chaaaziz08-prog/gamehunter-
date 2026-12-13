import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { ListPlus } from "lucide-react";
import { offersQuery } from "@/lib/queries";
import { queueOffer } from "@/lib/gh.functions";
import { GameCard } from "@/components/gh/GameCard";
import { Empty, PageHeader, RouteError, RouteNotFound } from "@/components/gh/ui";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/offers")({
  head: () => ({ meta: [{ title: "ألعاب مجانية للاحتفاظ — GameHunter AI" }, { name: "description", content: "عروض مجانية للاحتفاظ مع مصدر التحقق وتاريخ الانتهاء." }, { property: "og:title", content: "Free-to-Keep Offers — GameHunter AI" }, { property: "og:description", content: "Track free-to-keep offers and their verification." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(offersQuery),
  errorComponent: RouteError, notFoundComponent: RouteNotFound, component: Offers,
});
function Offers() {
  const { t, lang } = useI18n();
  const { data } = useSuspenseQuery(offersQuery);
  const [busy, setBusy] = useState<string | null>(null);
  const add = useServerFn(queueOffer);
  const qc = useQueryClient();
  const eligible = data.filter((o) => o.is_active && ["permanent_free", "temporary_free_to_keep"].includes(o.offer_type));
  async function queue(id: string) {
    setBusy(id);
    try { const r = await add({ data: { offerId: id } }); if (!r.ok) throw new Error(r.error); toast.success(t("saved")); await qc.invalidateQueries({ queryKey: ["queue"] }); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Error"); }
    finally { setBusy(null); }
  }
  return <div><PageHeader title={t("offers")} sub={t("verifiedOnly")} />
    <div className="mb-5 rounded-xl border border-warning/30 bg-warning/10 p-4 text-sm text-warning">{t("noAutoClaim")}</div>
    {eligible.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{eligible.map((o) => <div key={o.id} className="space-y-2"><GameCard o={o} />{o.verification_status === "verified" ? <Button variant="secondary" className="w-full" disabled={busy === o.id} onClick={() => queue(o.id)}><ListPlus className="size-4" />{t("addToQueue")}</Button> : <p className="text-center text-xs text-muted-foreground">{lang === "ar" ? "للاطلاع فقط — لم يتم التحقق منه رسمياً" : "Read only — not officially verified"}</p>}</div>)}</div> : <Empty text={t("emptyScan")} />}
  </div>;
}
