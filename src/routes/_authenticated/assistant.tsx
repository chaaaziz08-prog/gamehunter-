import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Bot, Send, User, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/gh/ui";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/assistant")({
  head: () => ({ meta: [{ title: "مساعد GameHunter AI" }, { name: "description", content: "مساعد محادثة يجيب من عروضك ومكتبتك الحقيقية." }, { property: "og:title", content: "AI Assistant — GameHunter AI" }, { property: "og:description", content: "Ask questions grounded in your actual game data." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: AssistantPage,
});
type Message = { role: "user" | "assistant"; content: string };
function AssistantPage() {
  const { t, lang } = useI18n();
  const [messages, setMessages] = useState<Message[]>([{ role: "assistant", content: lang === "ar" ? "مرحباً! اسألني عن العروض الجديدة، مكتبتك أو حالة المتاجر. لن أخترع ألعاباً أو نتائج مطالبة." : "Hi! Ask about new offers, your library or store status. I won't invent games or claim results." }]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const examples = lang === "ar" ? ["ما العروض الجديدة اليوم؟", "ما الألعاب التي تنتهي قريباً؟", "اعرض الألعاب التي أملكها", "هل يمكنك المطالبة بكل الألعاب؟"] : ["What new offers are there today?", "Which games expire soon?", "Show games I already own", "Can you claim every game?"];
  async function send(text = input) {
    const content = text.trim();
    if (!content || busy) return;
    const next: Message[] = [...messages, { role: "user", content }];
    setMessages(next); setInput(""); setBusy(true);
    try {
      const { data } = await supabase.auth.getSession();
      if (!data.session) throw new Error(lang === "ar" ? "انتهت الجلسة. سجل الدخول مجدداً." : "Your session expired. Sign in again.");
      const res = await fetch("/api/assistant", { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${data.session.access_token}` }, body: JSON.stringify({ messages: next.filter((m) => m.content).slice(-20), lang }) });
      if (!res.ok) throw new Error(res.status === 402 ? (lang === "ar" ? "رصيد الذكاء الاصطناعي غير متاح حالياً." : "AI credits are unavailable right now.") : res.status === 429 ? (lang === "ar" ? "حاول مجدداً بعد قليل." : "Try again shortly.") : (lang === "ar" ? "تعذر على المساعد الإجابة الآن." : "The assistant cannot answer right now."));
      if (!res.body) throw new Error("Empty response");
      setMessages([...next, { role: "assistant", content: "" }]);
      const reader = res.body.getReader(); const decoder = new TextDecoder(); let answer = "";
      while (true) { const { done, value } = await reader.read(); if (done) break; answer += decoder.decode(value, { stream: true }); setMessages([...next, { role: "assistant", content: answer }]); }
      setTimeout(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
    } catch (e) { setMessages([...next, { role: "assistant", content: e instanceof Error ? e.message : "Error" }]); }
    finally { setBusy(false); }
  }
  return <div className="mx-auto flex h-[calc(100vh-10rem)] max-w-4xl flex-col md:h-[calc(100vh-8rem)]"><PageHeader title={t("assistant")} sub={t("assistantHint")} />
    <div className="mb-3 flex gap-2 overflow-x-auto pb-1">{examples.map((q) => <button key={q} onClick={() => send(q)} disabled={busy} className="shrink-0 rounded-full border bg-card px-3 py-1.5 text-xs text-muted-foreground hover:border-primary/40 hover:text-foreground"><Sparkles className="me-1 inline size-3 text-primary" />{q}</button>)}</div>
    <div className="flex-1 space-y-4 overflow-y-auto rounded-2xl border bg-card/40 p-4">{messages.map((m, i) => <div key={i} className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}><span className={`mt-1 flex size-8 shrink-0 items-center justify-center rounded-lg ${m.role === "assistant" ? "bg-primary/15 text-primary" : "bg-accent/15 text-accent"}`}>{m.role === "assistant" ? <Bot className="size-4" /> : <User className="size-4" />}</span><div className={`max-w-[85%] whitespace-pre-wrap rounded-2xl p-3 text-sm leading-7 ${m.role === "assistant" ? "bg-secondary/70" : "bg-primary/15"}`}>{m.content || "…"}</div></div>)}<div ref={endRef} /></div>
    <form className="mt-3 flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); void send(); }}><Textarea value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(); } }} placeholder={t("ask")} rows={1} maxLength={4000} className="max-h-32 min-h-11 resize-none" /><Button type="submit" size="icon" className="size-11 shrink-0 bg-brand" disabled={busy || !input.trim()} aria-label={t("send")}><Send className="size-4 rtl:-scale-x-100" /></Button></form>
  </div>;
}
