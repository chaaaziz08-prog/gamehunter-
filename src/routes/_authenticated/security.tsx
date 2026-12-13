import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { ShieldCheck, KeyRound, Lock, LogOut, Save } from "lucide-react";
import { accountsQuery, profileQuery } from "@/lib/queries";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader, RouteError, RouteNotFound } from "@/components/gh/ui";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { useNavigate } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/security")({
  head: () => ({ meta: [{ title: "الأمان والخصوصية — GameHunter AI" }, { name: "description", content: "حماية الجلسة واللغة والمنطقة الزمنية وقواعد بيانات الاعتماد." }, { property: "og:title", content: "Security — GameHunter AI" }, { property: "og:description", content: "Session, credential and privacy controls." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  loader: ({ context }) => Promise.all([
    context.queryClient.ensureQueryData(accountsQuery),
    context.queryClient.ensureQueryData(profileQuery),
  ]),
  errorComponent: RouteError, notFoundComponent: RouteNotFound, component: SecurityPage,
});
function SecurityPage() {
  const { t, lang, setLang } = useI18n();
  const { data: accounts } = useSuspenseQuery(accountsQuery);
  const { data: profile } = useSuspenseQuery(profileQuery);
  const [language, setLanguage] = useState(profile?.language ?? lang);
  const [busy, setBusy] = useState(false);
  const qc = useQueryClient();
  const navigate = useNavigate();
  async function save() {
    setBusy(true);
    const { data: u } = await supabase.auth.getUser();
    if (u.user) {
      const { error } = await supabase.from("profiles").upsert({ id: u.user.id, language, timezone: "Africa/Algiers", updated_at: new Date().toISOString() });
      if (error) toast.error(error.message); else { setLang(language === "en" ? "en" : "ar"); toast.success(t("saved")); await qc.invalidateQueries({ queryKey: ["profile"] }); }
    }
    setBusy(false);
  }
  async function signOutEverywhere() {
    await qc.cancelQueries(); qc.clear();
    await supabase.auth.signOut({ scope: "global" });
    await navigate({ to: "/auth", replace: true });
  }
  const cards = [
    [ShieldCheck, lang === "ar" ? "عزل بياناتك" : "Your data is isolated", lang === "ar" ? "قواعد الوصول تمنع المستخدمين الآخرين من قراءة مكتبتك وقائمتك وإشعاراتك." : "Access rules prevent other users from reading your library, queue and notifications."],
    [KeyRound, lang === "ar" ? "لا كلمات مرور للمتاجر" : "No store passwords", lang === "ar" ? "لا يطلب التطبيق كلمة مرور أي متجر في نموذج عادي، ولا يعرض رموز الجلسات." : "The app never asks for store passwords in ordinary forms or exposes session tokens."],
    [Lock, lang === "ar" ? "لا تجاوز للحماية" : "No protection bypass", lang === "ar" ? "عند CAPTCHA أو التحقق الثنائي يتوقف أي تكامل ويطلب تدخلك الرسمي." : "CAPTCHA or two-factor authentication always requires your official interaction."],
  ] as const;
  return <div className="mx-auto max-w-4xl"><PageHeader title={t("security")} sub={lang === "ar" ? "الأمان وصحة الملكية أهم من سرعة الأتمتة." : "Security and truthful ownership come before automation speed."} />
    <div className="grid gap-4 md:grid-cols-3">{cards.map(([Icon, title, desc]) => <div key={title} className="rounded-2xl border bg-card p-5"><Icon className="mb-3 size-6 text-success" /><h2 className="font-semibold">{title}</h2><p className="mt-2 text-xs leading-relaxed text-muted-foreground">{desc}</p></div>)}</div>
    <section className="mt-5 rounded-2xl border bg-card p-5"><h2 className="font-display text-lg font-semibold">{lang === "ar" ? "اللغة والمنطقة الزمنية" : "Language & timezone"}</h2><div className="mt-4 flex flex-wrap items-end gap-3"><div><label className="mb-2 block text-sm text-muted-foreground">{t("language")}</label><div className="flex rounded-xl bg-secondary p-1"><button onClick={() => setLanguage("ar")} className={`rounded-lg px-5 py-2 text-sm ${language === "ar" ? "bg-primary text-primary-foreground" : ""}`}>العربية</button><button onClick={() => setLanguage("en")} className={`rounded-lg px-5 py-2 text-sm ${language === "en" ? "bg-primary text-primary-foreground" : ""}`}>English</button></div></div><div className="rounded-xl bg-secondary/50 px-4 py-3 text-sm" dir="ltr">Africa/Algiers</div><Button onClick={save} disabled={busy}><Save />{t("save")}</Button></div></section>
    <section className="mt-5 rounded-2xl border bg-card p-5"><div className="flex flex-wrap items-center justify-between gap-4"><div><h2 className="font-display text-lg font-semibold">{lang === "ar" ? "الجلسات والاتصالات" : "Sessions & connections"}</h2><p className="mt-1 text-sm text-muted-foreground">{lang === "ar" ? `${accounts.filter((a) => a.status === "connected").length} اتصالات متاجر نشطة. يمكنك قطعها من صفحة المتاجر.` : `${accounts.filter((a) => a.status === "connected").length} active store connections. Revoke them from the Stores page.`}</p></div><Button variant="destructive" onClick={signOutEverywhere}><LogOut />{lang === "ar" ? "خروج من كل الأجهزة" : "Sign out all devices"}</Button></div></section>
  </div>;
}
