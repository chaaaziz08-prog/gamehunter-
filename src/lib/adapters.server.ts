// Store discovery adapters. Each returns only data read from a real public source.
export type OfferType = "permanent_free" | "temporary_free_to_keep" | "free_to_play" | "subscription" | "unknown";
export type Verification = "verified" | "source_reported" | "unverified";

export interface DiscoveredOffer {
  storeId: string;
  externalId: string;
  title: string;
  description: string | null;
  coverUrl: string | null;
  storeUrl: string | null;
  originalPrice: number | null;
  currentPrice: number | null;
  currency: string | null;
  startsAt: string | null;
  endsAt: string | null;
  offerType: OfferType;
  verification: Verification;
  verificationSource: string;
}

export interface StoreAdapter {
  storeId: string;
  discover(): Promise<DiscoveredOffer[]>;
  /** Automatic claiming. No store here offers an official claim API, so all report unsupported. */
  claimSupported: boolean;
}

function parseWorth(w: unknown): number | null {
  if (typeof w !== "string") return null;
  const n = Number.parseFloat(w.replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? n : null;
}

function parseGpDate(d: unknown): string | null {
  if (typeof d !== "string" || d === "N/A" || !d) return null;
  const t = new Date(d.replace(" ", "T") + "Z");
  return Number.isNaN(t.getTime()) ? null : t.toISOString();
}

interface GpItem {
  id: number; title: string; worth?: string; image?: string; thumbnail?: string; description?: string;
  open_giveaway_url?: string; published_date?: string; end_date?: string; type?: string;
}

function gamerPowerAdapter(storeId: string, platform: string): StoreAdapter {
  return {
    storeId,
    claimSupported: false,
    async discover() {
      const res = await fetch(`https://www.gamerpower.com/api/giveaways?platform=${platform}&type=game`);
      if (!res.ok) throw new Error(`GamerPower HTTP ${res.status}`);
      const json: unknown = await res.json();
      if (!Array.isArray(json)) return []; // {status:0} means no active giveaways
      return (json as GpItem[]).map((g) => ({
        storeId,
        externalId: `gp-${g.id}`,
        title: g.title.replace(/\s*\((Steam|Epic Games|itchio|GOG|Ubisoft)\)\s*/i, " ").replace(/\s*(Key\s*)?Giveaway\s*$/i, "").trim(),
        description: g.description ?? null,
        coverUrl: g.image ?? g.thumbnail ?? null,
        storeUrl: g.open_giveaway_url ?? null,
        originalPrice: parseWorth(g.worth),
        currentPrice: 0,
        currency: "USD",
        startsAt: parseGpDate(g.published_date),
        endsAt: parseGpDate(g.end_date),
        // Third-party report: never treated as verified, so never auto-queued.
        offerType: "unknown" as OfferType,
        verification: "source_reported" as Verification,
        verificationSource: "gamerpower.com",
      }));
    },
  };
}

interface EpicPromo { startDate: string; endDate: string; discountSetting?: { discountPercentage?: number } }
interface EpicEl {
  id: string; title: string; description?: string; productSlug?: string | null;
  keyImages?: { type: string; url: string }[];
  catalogNs?: { mappings?: { pageSlug: string }[] | null };
  offerMappings?: { pageSlug: string }[] | null;
  price?: { totalPrice?: { originalPrice?: number; discountPrice?: number; currencyCode?: string; fmtPrice?: { decimal?: number } } };
  promotions?: { promotionalOffers?: { promotionalOffers?: EpicPromo[] }[] } | null;
}

export const epicAdapter: StoreAdapter = {
  storeId: "epic",
  claimSupported: false,
  async discover() {
    const res = await fetch("https://store-site-backend-static-ipv4.ak.epicgames.com/freeGamesPromotions?locale=en-US&country=DZ&allowCountries=DZ");
    if (!res.ok) throw new Error(`Epic HTTP ${res.status}`);
    const json = (await res.json()) as { data?: { Catalog?: { searchStore?: { elements?: EpicEl[] } } } };
    const els = json.data?.Catalog?.searchStore?.elements ?? [];
    const out: DiscoveredOffer[] = [];
    const now = Date.now();
    for (const el of els) {
      const promo = el.promotions?.promotionalOffers?.[0]?.promotionalOffers?.[0];
      const price = el.price?.totalPrice;
      if (!promo || !price) continue;
      const active = new Date(promo.startDate).getTime() <= now && new Date(promo.endDate).getTime() > now;
      // Verified free-to-keep only when Epic itself reports a 100% discount on a paid item during an active promotion.
      const isFree = promo.discountSetting?.discountPercentage === 0 && (price.discountPrice ?? 1) === 0 && (price.originalPrice ?? 0) > 0;
      if (!active || !isFree) continue;
      const slug = el.catalogNs?.mappings?.[0]?.pageSlug ?? el.offerMappings?.[0]?.pageSlug ?? el.productSlug ?? null;
      const img = el.keyImages?.find((k) => k.type === "OfferImageWide") ?? el.keyImages?.find((k) => k.type === "Thumbnail") ?? el.keyImages?.[0];
      out.push({
        storeId: "epic",
        externalId: el.id,
        title: el.title,
        description: el.description ?? null,
        coverUrl: img?.url ?? null,
        storeUrl: slug ? `https://store.epicgames.com/p/${slug}` : "https://store.epicgames.com/free-games",
        originalPrice: (price.originalPrice ?? 0) / 100,
        currentPrice: 0,
        currency: price.currencyCode ?? "USD",
        startsAt: promo.startDate,
        endsAt: promo.endDate,
        offerType: "temporary_free_to_keep",
        verification: "verified",
        verificationSource: "Epic freeGamesPromotions",
      });
    }
    return out;
  },
};

export const adapters: StoreAdapter[] = [
  epicAdapter,
  gamerPowerAdapter("steam", "steam"),
  gamerPowerAdapter("gog", "gog"),
  gamerPowerAdapter("ubisoft", "ubisoft"),
  gamerPowerAdapter("itch", "itchio"),
];
