import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { toast } from "sonner";
import { notificationsQuery } from "@/lib/queries";
import { supabase } from "@/integrations/supabase/client";
import { Empty, PageHeader, RouteError, RouteNotFound } from "@/components/gh/ui";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/notifications")({
  head: () => ({ meta: [{ title: "الإشعارات — GameHunter AI" }, { name: "description", content: "إشعارات العروض الجديدة والمطالبات والتنبيهات المطلوبة." }, { property: "og:title", content: "Notifications — GameHunter AI" }, { property: "og:description", content: "Your offer, claim and verification notifications." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(notificationsQuery),
  errorComponent: RouteError, notFoundComponent: RouteNotFound, component: NotificationsPage,
});
function NotificationsPage() {
  const { t, fmt } = useI18n();
  const { data } = useSuspenseQuery({ ...notificationsQuery, refetchInterval: 30_000 });
  const [busy, setBusy] = useState(false);
  const qc = useQueryClient();
  async function readAll() {
    setBusy(true);
    const { error } = await supabase.from("notifications").update({ read: true }).eq("read", false);
    setBusy(false);
    if (error) toast.error(error.message); else await qc.invalidateQueries({ queryKey: ["notifications"] });
  }
  return <div><PageHeader title={t("notifications")} action={<Button variant="outline" onClick={readAll} disabled={busy || !data.some((n) => !n.read)}><CheckCheck />{t("markAllRead")}</Button>} />
    {data.length ? <div className="space-y-2">{data.map((n) => { const body = <div className={`flex gap-3 rounded-2xl border p-4 ${n.read ? "bg-card/50" : "border-primary/30 bg-primary/5"}`}><span className={`mt-1 rounded-full p-2 ${n.read ? "bg-secondary text-muted-foreground" : "bg-primary/15 text-primary"}`}><Bell className="size-4" /></span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="font-semibold">{n.title}</h2>{!n.read && <span className="size-2 rounded-full bg-primary" />}</div>{n.body && <p className="mt-1 text-sm text-muted-foreground">{n.body}</p>}<time className="mt-2 block text-[11px] text-muted-foreground">{fmt(n.created_at)}</time></div></div>; return n.link?.startsWith("/") ? <Link key={n.id} to={n.link}>{body}</Link> : <div key={n.id}>{body}</div>; })}</div> : <Empty />}
  </div>;
}
