import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck, Radar, Bot, Ban } from "lucide-react";
import { Logo } from "@/components/gh/Logo";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "GameHunter AI — Free PC Game Collector" },
      { name: "description", content: "Discover, verify and track free PC games across Epic, Steam, GOG and itch.io." },
      { property: "og:title", content: "GameHunter AI — Free PC Game Collector" },
      { property: "og:description", content: "Discover, verify and track free PC games across Epic, Steam, GOG and itch.io." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

function Landing() {
  const { t, lang, setLang } = useI18n();
  const features = lang === "ar"
    ? [[Radar, "اكتشاف متعدد المتاجر", "فحص يومي لـ Epic وSteam وGOG وitch.io وUbisoft."], [ShieldCheck, "تحقق قبل أي إجراء", "لا تُصنّف لعبة مجانية لمجرد أن سعرها صفر."], [Bot, "مساعد ذكي", "يجيب من بياناتك الحقيقية فقط."], [Ban, "لا شراء أبداً", "لا وسائل دفع، ولا تجاوز لـ CAPTCHA أو التحقق الثنائي."]]
    : [[Radar, "Multi-store discovery", "Daily scans of Epic, Steam, GOG, itch.io and Ubisoft."], [ShieldCheck, "Verified before action", "A $0 price alone never counts as free."], [Bot, "AI assistant", "Answers from your real data only."], [Ban, "Never buys", "No payment methods, no CAPTCHA or 2FA bypass."]];
  return (
    <div className="min-h-screen bg-hero">
      <header className="mx-auto flex max-w-6xl items-center justify-between p-5">
        <Logo />
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => setLang(lang === "ar" ? "en" : "ar")}>{lang === "ar" ? "English" : "العربية"}</Button>
          <Button asChild size="sm" variant="secondary"><Link to="/auth">{t("signIn")}</Link></Button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 pb-20 pt-12 md:pt-24">
        <p className="mb-4 inline-flex rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">{t("tagline")}</p>
        <h1 className="max-w-3xl font-display text-4xl font-bold leading-tight md:text-6xl">
          {lang === "ar" ? <>لا تفوّت أي لعبة <span className="text-brand">مجانية</span> مرة أخرى</> : <>Never miss a <span className="text-brand">free</span> game again</>}
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-muted-foreground">{t("heroDesc")}</p>
        <Button asChild size="lg" className="mt-8 bg-brand shadow-glow"><Link to="/auth">{t("getStarted")}</Link></Button>
        <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(([Icon, title, desc]) => {
            const I = Icon as typeof Radar;
            return (
              <div key={title as string} className="rounded-2xl border bg-card/70 p-5 backdrop-blur-sm">
                <I className="mb-3 size-7 text-accent" />
                <h3 className="font-semibold">{title as string}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{desc as string}</p>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
