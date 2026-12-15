import { useState } from "react";
import { Download, ExternalLink, Puzzle, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

export function EpicExtension() {
  const { lang } = useI18n();
  const ar = lang === "ar";
  const [downloading, setDownloading] = useState(false);

  async function download() {
    setDownloading(true);
    try {
      const response = await fetch("/gamehunter-epic-assistant.zip");
      if (!response.ok) throw new Error(`Download failed: ${response.status}`);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "gamehunter-epic-assistant.zip";
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Download failed");
    } finally {
      setDownloading(false);
    }
  }

  return <section className="mb-6 overflow-hidden rounded-2xl border bg-card shadow-glow">
    <div className="grid gap-6 p-5 md:grid-cols-[1fr_auto] md:items-center md:p-6">
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-brand"><Puzzle className="size-4 text-primary" />EPIC GAMES · CHROME / EDGE / BRAVE</div>
        <h2 className="mt-2 font-display text-2xl font-semibold">{ar ? "مساعد المطالبة داخل المتصفح" : "Browser claim assistant"}</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">{ar ? "يفتح مسار المطالبة بجلستك الحالية ويكمل خطواته بعد ضغطك ابدأ. ليست واجهة Epic رسمية، ولا يعمل من الخادم أو عند إغلاق المتصفح." : "Uses your existing session to complete the claim flow after you press Start. It is not an official Epic API and does not run from the server or while the browser is closed."}</p>
      </div>
      <div className="flex flex-col gap-2 md:min-w-56">
        <Button className="bg-brand" disabled={downloading} onClick={download}><Download />{downloading ? (ar ? "جارٍ التنزيل…" : "Downloading…") : (ar ? "نزّل إضافة Epic" : "Download Epic extension")}</Button>
        <Button asChild variant="outline"><a href="https://store.epicgames.com/en-US/free-games" target="_blank" rel="noopener noreferrer"><ExternalLink />{ar ? "افتح ألعاب Epic المجانية" : "Open Epic free games"}</a></Button>
      </div>
    </div>
    <div className="grid gap-5 border-t bg-secondary/30 p-5 md:grid-cols-2 md:p-6">
      <div>
        <h3 className="font-semibold">{ar ? "التثبيت في دقيقة" : "Install in a minute"}</h3>
        <ol className="mt-3 list-decimal space-y-2 ps-5 text-sm text-muted-foreground">
          <li>{ar ? "فك ضغط الملف بعد تنزيله." : "Unzip the downloaded file."}</li>
          <li>{ar ? "افتح chrome://extensions وفعّل وضع المطوّر." : "Open chrome://extensions and enable Developer mode."}</li>
          <li>{ar ? "اختر Load unpacked ثم مجلد الإضافة الذي يحتوي manifest.json." : "Choose Load unpacked and select the extension folder containing manifest.json."}</li>
          <li>{ar ? "سجّل دخولك إلى Epic، افتح صفحة اللعبة المجانية، ثم اضغط ابدأ المطالبة الآمنة." : "Sign in to Epic, open the free game page, then press Start safe claim."}</li>
        </ol>
      </div>
      <div className="rounded-xl border bg-background/50 p-4">
        <h3 className="flex items-center gap-2 font-semibold"><ShieldCheck className="size-5 text-success" />{ar ? "حدود أمان صارمة" : "Strict safety limits"}</h3>
        <ul className="mt-3 list-disc space-y-2 ps-5 text-sm text-muted-foreground">
          <li>{ar ? "يعيد فحص الإجمالي قبل كل زر تأكيد، ولا يضغطه إلا إذا كان صفرًا واضحًا." : "Re-checks the total before every confirmation button and proceeds only at an explicit zero."}</li>
          <li>{ar ? "يتوقف عند CAPTCHA أو التحقق الثنائي أو قيود المنطقة ولا يتجاوزها." : "Pauses for CAPTCHA, 2FA, and region restrictions without bypassing them."}</li>
          <li>{ar ? "لا يقرأ كلمة المرور أو الجلسة، ولا يرسل نتائجه إلى التطبيق؛ سجّل الملكية في مكتبتك بعد نجاح Epic." : "Does not read passwords or sessions and does not sync results; record ownership in your library after Epic confirms."}</li>
        </ul>
      </div>
    </div>
  </section>;
}
