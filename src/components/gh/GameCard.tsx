import { Link } from "@tanstack/react-router";
import { Clock, ExternalLink } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import type { OfferRow } from "@/lib/queries";
import { Pill, storeNames } from "./ui";

export function GameCard({ o }: { o: OfferRow }) {
  const { t, fmt } = useI18n();
  const g = o.games;
  if (!g) return null;
  return (
    <div className="group overflow-hidden rounded-2xl border bg-card transition hover:-translate-y-0.5 hover:shadow-glow">
      <Link to="/game/$id" params={{ id: g.id }} className="block">
        <div className="relative aspect-[16/9] overflow-hidden bg-muted">
          {g.cover_url && <img src={g.cover_url} alt={g.title} loading="lazy" className="size-full object-cover transition duration-500 group-hover:scale-105" />}
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-card to-transparent" />
          <span className="absolute start-2 top-2 rounded-md bg-background/80 px-2 py-0.5 text-[11px] font-bold backdrop-blur-sm" dir="ltr">{storeNames[o.store_id] ?? o.store_id}</span>
        </div>
      </Link>
      <div className="space-y-2 p-3">
        <Link to="/game/$id" params={{ id: g.id }} className="block truncate font-semibold hover:text-primary">{g.title}</Link>
        <div className="flex flex-wrap gap-1.5">
          <Pill k={o.verification_status}>{t(o.verification_status as "verified")}</Pill>
          <Pill k={o.offer_type}>{t(o.offer_type as "unknown")}</Pill>
        </div>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><Clock className="size-3" />{o.ends_at ? fmt(o.ends_at) : "—"}</span>
          {o.original_price ? <span dir="ltr" className="line-through">{o.original_price} {o.currency}</span> : null}
        </div>
        {g.store_url && <a href={g.store_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-accent hover:underline"><ExternalLink className="size-3" />{t("openStore")}</a>}
      </div>
    </div>
  );
}
