import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Save, Bot, ShieldAlert } from "lucide-react";
import { settingsQuery, storesQuery } from "@/lib/queries";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader, RouteError, RouteNotFound, storeNames } from "@/components/gh/ui";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useI18n, type Key } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/automation")({
  head: () => ({ meta: [{ title: "إعدادات الأتمتة — GameHunter AI" }, { name: "description", content: "وضع الأتمتة والمتاجر المفعلة وتفضيلات الإشعارات." }, { property: "og:title", content: "Automation Settings — GameHunter AI" }, { property: "og:description", content: "Control discovery, claim approvals and notifications." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  loader: ({ context }) => Promise.all([
    context.queryClient.ensureQueryData(settingsQuery),
    context.queryClient.ensureQueryData(storesQuery),
  ]),
  errorComponent: RouteError, notFoundComponent: RouteNotFound, component: AutomationPage,
});
const defaultSettings = { mode: "AUTO", scan_frequency: "daily", enabled_stores: ["epic", "steam", "gog", "ubisoft", "itch"], notify_new: true, notify_claimed: true, notify_expiring: true, notify_failed: true, notify_auth: true };
function AutomationPage() {
  const { t, lang } = useI18n();
  const { data: saved } = useSuspenseQuery(settingsQuery);
  const { data: stores } = useSuspenseQuery(storesQuery);
  const [settings, setSettings] = useState(() => ({ ...defaultSettings, ...(saved ?? {}) }));
  const [busy, setBusy] = useState(false);
  const qc = useQueryClient();
  async function save() {
    setBusy(true);
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) { setBusy(false); return; }
    const { error } = await supabase.from("automation_settings").upsert({ ...settings, user_id: u.user.id, updated_at: new Date().toISOString() });
    setBusy(false);
    if (error) toast.error(error.message); else { toast.success(t("saved")); await qc.invalidateQueries({ queryKey: ["settings"] }); }
  }
  return <div className="mx-auto max-w-4xl"><PageHeader title={t("automation")} sub={lang === "ar" ? "لن تتجاوز أي إعدادات قدرات المتجر أو قواعد الأمان." : "Settings never override store capabilities or security rules."} action={<Button className="bg-brand" onClick={save} disabled={busy}><Save />{t("save")}</Button>} />
    <section className="rounded-2xl border bg-card p-5"><div className="mb-4 flex items-center gap-2"><Bot className="size-5 text-primary" /><h2 className="font-display text-lg font-semibold">{t("mode")}</h2></div><div className="grid gap-3 md:grid-cols-3">{(["AUTO", "APPROVAL", "MONITOR"] as const).map((m) => <button key={m} onClick={() => setSettings((s) => ({ ...s, mode: m }))} className={`rounded-xl border p-4 text-start transition ${settings.mode === m ? "border-primary bg-primary/10" : "bg-secondary/40 hover:border-primary/40"}`}><span className="font-display font-bold">{m}</span><p className="mt-2 text-xs leading-relaxed text-muted-foreground">{t(`mode${m}` as Key)}</p></button>)}</div><div className="mt-4 flex gap-2 rounded-xl bg-warning/10 p-3 text-xs text-warning"><ShieldAlert className="size-5 shrink-0" /><p>{t("noAutoClaim")}</p></div></section>
    <section className="mt-5 rounded-2xl border bg-card p-5"><h2 className="mb-4 font-display text-lg font-semibold">{t("enabledStores")}</h2><div className="grid gap-3 sm:grid-cols-2">{stores.map((store) => <label key={store.id} className={`flex items-center justify-between rounded-xl p-3 ${store.discovery_supported ? "bg-secondary/40" : "bg-secondary/20 opacity-60"}`}><span><span className="block text-sm font-medium">{storeNames[store.id] ?? store.name}</span>{!store.discovery_supported && <span className="text-xs text-muted-foreground">{t("unsupported")}</span>}</span><Switch disabled={!store.discovery_supported} checked={settings.enabled_stores.includes(store.id)} onCheckedChange={(checked) => setSettings((s) => ({ ...s, enabled_stores: checked ? [...new Set([...s.enabled_stores, store.id])] : s.enabled_stores.filter((id) => id !== store.id) }))} /></label>)}</div></section>
    <section className="mt-5 rounded-2xl border bg-card p-5"><h2 className="mb-4 font-display text-lg font-semibold">{t("notifPrefs")}</h2><div className="space-y-2">{(["notify_new", "notify_claimed", "notify_expiring", "notify_failed", "notify_auth"] as const).map((key) => <label key={key} className="flex items-center justify-between rounded-xl bg-secondary/40 p-3 text-sm"><span>{t(key)}</span><Switch checked={settings[key]} onCheckedChange={(checked) => setSettings((s) => ({ ...s, [key]: checked }))} /></label>)}</div></section>
    <section className="mt-5 rounded-2xl border bg-card p-5"><h2 className="font-display text-lg font-semibold">{t("frequency")}</h2><p className="mt-2 text-sm text-muted-foreground">{t("daily")} · 06:00 Africa/Algiers</p></section>
  </div>;
}
