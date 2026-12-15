import { describe, expect, it } from "vitest";
import { evaluateZeroPriceCheckout, extractMoneyValues, renderedText } from "../../extension/src/safety";

function page(body: string): Document {
  const doc = document.implementation.createHTMLDocument();
  doc.body.innerHTML = body;
  return doc;
}

describe("Epic zero-price checkout gate", () => {
  it("allows a single explicit $0.00 order total", () => {
    const doc = page('<div data-testid="order-total">Total <span>$0.00</span></div><button>Place Order</button>');
    expect(evaluateZeroPriceCheckout([doc])).toEqual({ ok: true, reason: "zero_total", values: [0] });
  });

  it("understands comma-decimal zero totals", () => {
    expect(extractMoneyValues("Total 0,00 €")).toEqual([0]);
    const doc = page('<div><span>Total</span><strong>0,00 €</strong></div>');
    expect(evaluateZeroPriceCheckout([doc]).ok).toBe(true);
  });

  it("blocks Place Order when the total is $14.99", () => {
    const doc = page('<div data-testid="order-total">Total $14.99</div><button>Place Order</button>');
    expect(evaluateZeroPriceCheckout([doc])).toEqual({ ok: false, reason: "nonzero_total", values: [14.99] });
  });

  it("blocks when no readable total is shown", () => {
    const doc = page('<div>Free for a limited time</div><button>Add to library</button>');
    expect(evaluateZeroPriceCheckout([doc]).reason).toBe("missing_total");
  });

  it("blocks an ambiguous total containing both zero and a nonzero amount", () => {
    const doc = page('<div data-testid="order-total">Total $0.00 + $9.99</div>');
    expect(evaluateZeroPriceCheckout([doc]).reason).toBe("ambiguous_total");
  });

  it("blocks a nonzero total in any checkout frame", () => {
    const top = page('<div data-testid="order-total">Total $0.00</div>');
    const frame = page('<div data-testid="order-total">Total $2.00</div>');
    expect(evaluateZeroPriceCheckout([top, frame]).reason).toBe("nonzero_total");
  });

  it("ignores hidden totals and confirmation words embedded in scripts", () => {
    const hidden = page('<div hidden data-testid="order-total">Total $0.00</div>');
    expect(evaluateZeroPriceCheckout([hidden]).reason).toBe("missing_total");
    const scripted = page('<script>{"message":"Thanks for your order"}</script><p>Loading</p>');
    expect(renderedText(scripted)).toBe("Loading");
  });
});
