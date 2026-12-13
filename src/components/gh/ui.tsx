import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";
import { Gamepad2, Loader2, AlertTriangle } from "lucide-react";
import type { ReactNode } from "react";
import { useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

const tone: Record<string, string> = {
  verified: "bg-success/15 text-success border-success/30",
  claimed: "bg-success/15 text-success border-success/30",
  claimed_self_reported: "bg-success/15 text-success border-success/30",
  already_owned: "bg-accent/15 text-accent border-accent/30",
  source_reported: "bg-warning/15 text-warning border-warning/30",
  approval_required: "bg-warning/15 text-warning border-warning/30",
  unsupported: "bg-muted text-muted-foreground border-border",
  failed: "bg-destructive/15 text-destructive border-destructive/30",
  error: "bg-destructive/15 text-destructive border-destructive/30",
  ok: "bg-success/15 text-success border-success/30",
  running: "bg-accent/15 text-accent border-accent/30",
};

export function Pill({ k, children }: { k: string; children: ReactNode }) {
  return <span className={cn("inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold", tone[k] ?? "bg-primary/15 text-primary border-primary/30")}>{children}</span>;
}

export function PageHeader({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
      <div className="min-w-0">
        <h1 className="font-display text-2xl font-bold md:text-3xl">{title}</h1>
        {sub && <p className="mt-1 text-sm text-muted-foreground">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function Empty({ text }: { text?: string }) {
  const { t } = useI18n();
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed p-10 text-center text-muted-foreground">
      <Gamepad2 className="size-10 opacity-50" />
      <p>{text ?? t("empty")}</p>
    </div>
  );
}
export function Loading() {
  return <div className="flex justify-center p-10"><Loader2 className="size-6 animate-spin text-primary" /></div>;
}
export function ErrorBox({ error }: { error: unknown }) {
  return <div className="flex items-center gap-2 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"><AlertTriangle className="size-4" />{error instanceof Error ? error.message : "Error"}</div>;
}
export function RouteError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  return <div className="mx-auto max-w-lg space-y-4 p-8"><ErrorBox error={error} /><Button onClick={() => { void router.invalidate(); reset(); }}>Try again</Button></div>;
}
export function RouteNotFound() {
  return <Empty text="Not found / غير موجود" />;
}

export const storeNames: Record<string, string> = { epic: "Epic Games", steam: "Steam", gog: "GOG", amazon: "Prime Gaming", ubisoft: "Ubisoft", itch: "itch.io" };
