import { useState } from "react";
import { Link, Outlet, getRouteApi, useNavigate, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, Compass, Gift, Library, ListChecks, History, Store, Bot, Bell, Settings2, ShieldCheck, Menu, X, LogOut, Languages, UserRound } from "lucide-react";
import { Logo } from "./Logo";
import { Button } from "@/components/ui/button";
import { useI18n, type Key } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";

const rootApi = getRouteApi("__root__");
const items: { to: string; key: Key; icon: typeof LayoutDashboard }[] = [
  { to: "/dashboard", key: "dashboard", icon: LayoutDashboard },
  { to: "/discover", key: "discover", icon: Compass },
  { to: "/offers", key: "offers", icon: Gift },
  { to: "/library", key: "library", icon: Library },
  { to: "/queue", key: "queue", icon: ListChecks },
  { to: "/history", key: "history", icon: History },
  { to: "/stores", key: "stores", icon: Store },
  { to: "/assistant", key: "assistant", icon: Bot },
  { to: "/notifications", key: "notifications", icon: Bell },
  { to: "/automation", key: "automation", icon: Settings2 },
  { to: "/security", key: "security", icon: ShieldCheck },
];
const mobile = items.slice(0, 4);

export function AppShell() {
  const { t, lang, setLang } = useI18n();
  const [more, setMore] = useState(false);
  const { queryClient } = rootApi.useRouteContext();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }
  const nav = (compact = false) => items.map(({ to, key, icon: Icon }) => (
    <Link key={to} to={to} onClick={() => setMore(false)} activeOptions={{ exact: false }}
      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground transition hover:bg-secondary hover:text-foreground ${compact ? "flex-col gap-1 px-1 py-1 text-[10px]" : ""}`}
      activeProps={{ className: "bg-primary/15 text-primary" }}>
      <Icon className={compact ? "size-5" : "size-4"} /><span>{t(key)}</span>
    </Link>
  ));
  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 start-0 z-30 hidden w-64 flex-col border-e bg-sidebar p-4 md:flex">
        <Link to="/dashboard" className="mb-6 block px-2 py-2"><Logo /></Link>
        <nav className="flex-1 space-y-1 overflow-y-auto">{nav()}</nav>
        <Link to="/onboarding" className="mb-2 flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-muted-foreground hover:bg-secondary"><UserRound className="size-4" />{lang === "ar" ? "الملف والبدء" : "Profile & onboarding"}</Link>
        <Button variant="ghost" className="justify-start text-muted-foreground" onClick={signOut}><LogOut className="size-4" />{t("signOut")}</Button>
      </aside>
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b bg-background/90 px-4 backdrop-blur md:ms-64 md:px-8">
        <div className="md:hidden"><Logo /></div>
        <div className="hidden text-sm text-muted-foreground md:block">Africa/Algiers · {lang === "ar" ? "التوقيت المحلي" : "Local time"}</div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" aria-label="Language" onClick={() => setLang(lang === "ar" ? "en" : "ar")}><Languages className="size-5" /></Button>
          <Button asChild variant="ghost" size="icon" aria-label={t("notifications")}><Link to="/notifications"><Bell className="size-5" /></Link></Button>
          <Button variant="ghost" size="icon" className="md:hidden" aria-label={t("signOut")} onClick={signOut}><LogOut className="size-5" /></Button>
        </div>
      </header>
      <main className="mx-auto max-w-7xl p-4 pb-24 md:ms-64 md:p-8 md:pb-8"><Outlet /></main>
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t bg-sidebar/95 px-2 pb-[env(safe-area-inset-bottom)] pt-2 backdrop-blur md:hidden">
        {mobile.map(({ to, key, icon: Icon }) => <Link key={to} to={to} className="flex flex-col items-center gap-1 rounded-lg py-1 text-[10px] text-muted-foreground" activeProps={{ className: "text-primary" }}><Icon className="size-5" />{t(key)}</Link>)}
        <button onClick={() => setMore(true)} className="flex flex-col items-center gap-1 py-1 text-[10px] text-muted-foreground"><Menu className="size-5" />{t("more")}</button>
      </nav>
      {more && <div className="fixed inset-0 z-50 bg-background/60 backdrop-blur-sm md:hidden" onClick={() => setMore(false)}>
        <div className="absolute inset-x-0 bottom-0 max-h-[80vh] overflow-y-auto rounded-t-3xl border-t bg-popover p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]" onClick={(e) => e.stopPropagation()}>
          <div className="mb-4 flex items-center justify-between"><h2 className="font-display text-lg font-bold">{t("more")}</h2><Button size="icon" variant="ghost" onClick={() => setMore(false)}><X /></Button></div>
          <div className="grid grid-cols-2 gap-2">{items.slice(4).map(({ to, key, icon: Icon }) => <Link key={to} to={to} onClick={() => setMore(false)} className={`flex items-center gap-2 rounded-xl p-3 text-sm ${pathname === to ? "bg-primary/15 text-primary" : "bg-secondary text-muted-foreground"}`}><Icon className="size-4" />{t(key)}</Link>)}</div>
        </div>
      </div>}
    </div>
  );
}
