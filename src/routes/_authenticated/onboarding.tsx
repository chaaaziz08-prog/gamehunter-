import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Check, Radar, ShieldCheck, Bot } from "lucide-react";
import { profileQuery, settingsQuery } from "@/lib/queries";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader, RouteError, RouteNotFound } from "@/components/gh/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useI18n, type Key } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/onboarding")({
  head: () => ({ meta: [{ title: "إعداد الحساب — GameHunter AI" }, { name: "description", content: "اختر اللغة ووضع الأتمتة وابدأ اكتشاف الألعاب بأمان." }, { property: "og:title", content: "Onboarding — GameHunter AI" }, { property: "og:description", content: "Set up your safe game-discovery preferences." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  loader: ({ context }) => Promise.all([
    context.queryClient.ensureQueryData(profileQuery),
    context.queryClient.ensureQueryData(settingsQuery),
  ]),
  errorComponent: RouteError, notFoundComponent: RouteNotFound, component: Onboarding,
});
function Onboarding() {
  const { t, lang, setLang } = useI18n();
  const { data: profile } = useSuspenseQuery(profileQuery);
  const { data: saved } = useSuspenseQuery(settingsQuery);
  const [name, setName] = useState(profile?.display_name ?? "");
  const [language, setLanguage] = useState(profile?.language ?? lang);
  const [mode, setMode] = useState(saved?.mode ?? "AUTO");
  const [busy, setBusy] = useState(false);
  const qc = useQueryClient();
  const navigate = useNavigate();
  async function finish() {
    setBusy(true);
    const { data: u } = await supabase.auth.getUser();
    if (u.user) {
      const now = new Date().toISOString();
      const [p, s] = await Promise.all([
        supabase.from("profiles").upsert({ id: u.user.id, display_name: name.trim() || null, language, timezone: "Africa/Algiers", onboarded: true, updated_at: now }),
        supabase.from("automation_settings").upsert({ user_id: u.user.id, mode, updated_at: now }),
      ]);
      if (p.error || s.error) toast.error(p.error?.message ?? s.error?.message); else { setLang(language === "en" ? "en" : "ar"); await qc.invalidateQueries(); await navigate({ to: "/dashboard" }); }
    }
    setBusy(false);
  }
  return <div className="mx-auto max-w-3xl"><PageHeader title={t("onboarding")} sub={lang === "ar" ? "ثلاث خطوات، ويمكنك تغييرها لاحقاً." : "Three steps; you can change them later."} />
    <div className="mb-6 grid gap-3 sm:grid-cols-3">{[[Radar, lang === "ar" ? "اكتشاف حقيقي" : "Real discovery"], [ShieldCheck, lang === "ar" ? "لا شراء ولا تجاوز" : "No buying or bypass"], [Bot, lang === "ar" ? "أنت صاحب القرار" : "You stay in control"]].map(([Icon, text]) => { const I = Icon as typeof Radar; return <div key={text as string} className="flex items-center gap-2 rounded-xl border bg-card p-3 text-sm"><I className="size-5 text-accent" />{text as string}</div>; })}</div>
    <section className="space-y-6 rounded-2xl border bg-card p-5 md:p-7"><div><Label htmlFor="name">{t("displayName")}</Label><Input id="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} /></div><div><Label>{t("language")}</Label><div className="mt-2 flex gap-2"><Button variant={language === "ar" ? "default" : "outline"} onClick={() => setLanguage("ar")}>العربية</Button><Button variant={language === "en" ? "default" : "outline"} onClick={() => setLanguage("en")}>English</Button></div></div><div><Label>{t("mode")}</Label><div className="mt-2 grid gap-2 md:grid-cols-3">{(["AUTO", "APPROVAL", "MONITOR"] as const).map((m) => <button key={m} onClick={() => setMode(m)} className={`rounded-xl border p-3 text-start ${mode === m ? "border-primary bg-primary/10" : "bg-secondary/40"}`}><span className="flex items-center gap-2 font-display font-bold">{mode === m && <Check className="size-4" />}{m}</span><span className="mt-1 block text-[11px] text-muted-foreground">{t(`mode${m}` as Key)}</span></button>)}</div></div><div className="rounded-xl bg-warning/10 p-3 text-xs text-warning">{t("noAutoClaim")}</div><Button className="w-full bg-brand" size="lg" onClick={finish} disabled={busy}>{t("finish")}</Button></section>
  </div>;
}
