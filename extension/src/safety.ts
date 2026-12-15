export type PriceGateReason = "zero_total" | "missing_total" | "nonzero_total" | "ambiguous_total";
export type PriceGate = { ok: boolean; reason: PriceGateReason; values: number[] };

const TOTAL_SELECTOR = [
  '[data-testid*="order-total" i]',
  '[data-testid*="total-price" i]',
  '[class*="order-total" i]',
  '[class*="orderTotal"]',
  '[class*="total-price" i]',
].join(", ");

/** Parse displayed money into major units. Words such as "free" are never accepted as a price. */
export function extractMoneyValues(text: string): number[] {
  const values: number[] = [];
  const currencyFirst = /(?:US\$|USD|EUR|GBP|DZD|[$€£])\s*(\d+(?:[ ,]\d{3})*(?:[.,]\d{1,2})?)/gi;
  const currencyLast = /(\d+(?:[ ,]\d{3})*(?:[.,]\d{1,2})?)\s*(?:US\$|USD|EUR|GBP|DZD|[$€£])/gi;
  for (const match of text.matchAll(currencyFirst)) {
    const value = parseAmount(match[1]);
    if (value !== null) values.push(value);
  }
  for (const match of text.matchAll(currencyLast)) {
    const value = parseAmount(match[1]);
    if (value !== null) values.push(value);
  }
  return values;
}

function parseAmount(raw: string | undefined): number | null {
  if (!raw) return null;
  let value = raw.replace(/[ ]/g, "");
  const comma = value.lastIndexOf(",");
  const dot = value.lastIndexOf(".");
  if (comma >= 0 && dot >= 0) {
    const decimal = comma > dot ? "," : ".";
    const grouping = decimal === "," ? "." : ",";
    value = value.split(grouping).join("").replace(decimal, ".");
  } else if (comma >= 0) {
    value = /,\d{1,2}$/.test(value) ? value.replace(",", ".") : value.split(",").join("");
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

/**
 * Fail closed unless a visible checkout total contains exactly one monetary value and it is zero.
 * This must be re-run immediately before every Add to library / Place Order activation.
 */
export function evaluateZeroPriceCheckout(roots: readonly ParentNode[]): PriceGate {
  let sawZero = false;
  const allValues: number[] = [];
  for (const root of roots) {
    const totals = findTotals(root);
    for (const total of totals) {
      const text = normalizedText(total);
      const values = extractMoneyValues(text);
      allValues.push(...values);
      if (values.length !== 1) return { ok: false, reason: "ambiguous_total", values: allValues };
      if ((values[0] ?? 0) !== 0) return { ok: false, reason: "nonzero_total", values: allValues };
      sawZero = true;
    }
  }
  return sawZero
    ? { ok: true, reason: "zero_total", values: allValues }
    : { ok: false, reason: "missing_total", values: allValues };
}

function findTotals(root: ParentNode): HTMLElement[] {
  const explicit = Array.from(root.querySelectorAll<HTMLElement>(TOTAL_SELECTOR));
  const labelled = Array.from(root.querySelectorAll<HTMLElement>("*"))
    .filter((element) => {
      const ownText = Array.from(element.childNodes)
        .filter((node) => node.nodeType === 3)
        .map((node) => node.textContent ?? "")
        .join(" ")
        .trim();
      return /^(?:order\s+)?total\s*[:：]?$/i.test(ownText);
    })
    .map((element) => element.parentElement)
    .filter((element): element is HTMLElement => element !== null);
  const candidates = [...new Set(explicit.length ? explicit : labelled)];
  // Nested price wrappers describe the same total; inspect only the innermost one.
  return candidates.filter((element, index) => isRendered(element) && !candidates.some((other, otherIndex) => otherIndex !== index && element.contains(other)));
}

function isRendered(element: HTMLElement): boolean {
  if (element.hidden || element.closest("[hidden], [aria-hidden='true']")) return false;
  const style = element.style;
  return style.display !== "none" && style.visibility !== "hidden";
}

function normalizedText(element: HTMLElement): string {
  return (element.textContent ?? "").replace(/\s+/g, " ").trim();
}

export function findButtonByText(root: ParentNode, labels: readonly string[]): HTMLButtonElement | null {
  const wanted = new Set(labels.map((label) => label.toLowerCase()));
  return Array.from(root.querySelectorAll("button")).find((button) => {
    const label = (button.textContent ?? "").replace(/\s+/g, " ").trim().toLowerCase();
    return wanted.has(label) && !button.disabled && !button.hidden;
  }) ?? null;
}

export function renderedText(doc: Document): string {
  const clone = doc.body?.cloneNode(true) as HTMLElement | undefined;
  clone?.querySelectorAll("script, style, noscript").forEach((element) => element.remove());
  return clone?.textContent ?? "";
}
