// src/safety.ts
var TOTAL_SELECTOR = [
  '[data-testid*="order-total" i]',
  '[data-testid*="total-price" i]',
  '[class*="order-total" i]',
  '[class*="orderTotal"]',
  '[class*="total-price" i]'
].join(", ");
function extractMoneyValues(text) {
  const values = [];
  const currencyFirst = /(?:US\$|USD|EUR|GBP|DZD|[$€£])\s*(\d+(?:[ ,]\d{3})*(?:[.,]\d{1,2})?)/gi;
  const currencyLast = /(\d+(?:[ ,]\d{3})*(?:[.,]\d{1,2})?)\s*(?:US\$|USD|EUR|GBP|DZD|[$€£])/gi;
  for (const match of text.matchAll(currencyFirst)) {
    const value = parseAmount(match[1]);
    if (value !== null)
      values.push(value);
  }
  for (const match of text.matchAll(currencyLast)) {
    const value = parseAmount(match[1]);
    if (value !== null)
      values.push(value);
  }
  return values;
}
function parseAmount(raw) {
  if (!raw)
    return null;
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
function evaluateZeroPriceCheckout(roots) {
  let sawZero = false;
  const allValues = [];
  for (const root of roots) {
    const totals = findTotals(root);
    for (const total of totals) {
      const text = normalizedText(total);
      const values = extractMoneyValues(text);
      allValues.push(...values);
      if (values.length !== 1)
        return { ok: false, reason: "ambiguous_total", values: allValues };
      if ((values[0] ?? 0) !== 0)
        return { ok: false, reason: "nonzero_total", values: allValues };
      sawZero = true;
    }
  }
  return sawZero ? { ok: true, reason: "zero_total", values: allValues } : { ok: false, reason: "missing_total", values: allValues };
}
function findTotals(root) {
  const explicit = Array.from(root.querySelectorAll(TOTAL_SELECTOR));
  const labelled = Array.from(root.querySelectorAll("*")).filter((element) => {
    const ownText = Array.from(element.childNodes).filter((node) => node.nodeType === 3).map((node) => node.textContent ?? "").join(" ").trim();
    return /^(?:order\s+)?total\s*[:：]?$/i.test(ownText);
  }).map((element) => element.parentElement).filter((element) => element !== null);
  const candidates = [...new Set(explicit.length ? explicit : labelled)];
  return candidates.filter((element, index) => isRendered(element) && !candidates.some((other, otherIndex) => otherIndex !== index && element.contains(other)));
}
function isRendered(element) {
  if (element.hidden || element.closest("[hidden], [aria-hidden='true']"))
    return false;
  const style = element.style;
  return style.display !== "none" && style.visibility !== "hidden";
}
function normalizedText(element) {
  return (element.textContent ?? "").replace(/\s+/g, " ").trim();
}
function findButtonByText(root, labels) {
  const wanted = new Set(labels.map((label) => label.toLowerCase()));
  return Array.from(root.querySelectorAll("button")).find((button) => {
    const label = (button.textContent ?? "").replace(/\s+/g, " ").trim().toLowerCase();
    return wanted.has(label) && !button.disabled && !button.hidden;
  }) ?? null;
}
function renderedText(doc) {
  const clone = doc.body?.cloneNode(true);
  clone?.querySelectorAll("script, style, noscript").forEach((element) => element.remove());
  return clone?.textContent ?? "";
}

// src/content.ts
var wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
var BUY_SELECTOR = '[data-testid="purchase-cta-button"], button[class*="_sidebarBuyButton_"]';
var CONFIRMATION = /thanks for your order|it['’]s all yours|has been added to your library/i;
var running = false;
var currentStatus = "idle";
var ownedAtStart = 0;
function status(next) {
  currentStatus = next;
  chrome.runtime.sendMessage({ type: "GH_EPIC_PROGRESS", status: next }).catch(() => {
    return;
  });
}
function roots() {
  const frames = Array.from(document.querySelectorAll("iframe")).flatMap((frame) => {
    try {
      return frame.contentDocument ? [frame.contentDocument] : [];
    } catch {
      return [];
    }
  });
  return [document, ...frames];
}
function buyButton(label) {
  return Array.from(document.querySelectorAll(BUY_SELECTOR)).find((button) => (button.textContent ?? "").trim().toLowerCase() === label && !button.disabled) ?? null;
}
function ownedCount() {
  return Array.from(document.querySelectorAll(BUY_SELECTOR)).filter((button) => (button.textContent ?? "").trim().toLowerCase() === "in library").length;
}
function captchaVisible() {
  return roots().some((root) => Array.from(root.querySelectorAll('iframe[src*="hcaptcha.com"], iframe[src*="recaptcha"]')).some((frame) => {
    const rect = frame.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0 && frame.ownerDocument.defaultView?.getComputedStyle(frame).visibility !== "hidden";
  }));
}
function securityGate() {
  return /^just a moment/i.test(document.title) || Boolean(document.querySelector("#challenge-form, #challenge-running, .cf_challenge_container, section[data-testid='content-gate']"));
}
function purchaseConfirmed() {
  if (roots().some((root) => CONFIRMATION.test(renderedText(root))))
    return true;
  if (roots().some((root) => root.querySelector("#launcher-onboard-install-prompt-title, #launcher-onboard-rewards-intro-title, #launcher-onboard-install-retry-title")))
    return true;
  return ownedCount() > ownedAtStart;
}
function click(button) {
  button.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
  button.dispatchEvent(new MouseEvent("mouseup", { bubbles: true, cancelable: true }));
  button.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
}
async function finish(result) {
  status(result);
  await chrome.runtime.sendMessage({ type: "GH_EPIC_RESULT", status: result, title: document.title }).catch(() => {
    return;
  });
  return { status: result };
}
async function claim() {
  if (running)
    return { status: currentStatus };
  running = true;
  status("working");
  try {
    const startDeadline = Date.now() + 60000;
    let get = null;
    while (Date.now() < startDeadline) {
      if (securityGate()) {
        status("captcha");
        await wait(1000);
        continue;
      }
      if (buyButton("in library"))
        return finish("owned");
      get = buyButton("get");
      if (get)
        break;
      await wait(500);
    }
    if (!get)
      return finish(securityGate() ? "captcha" : "failed");
    ownedAtStart = ownedCount();
    click(get);
    status("working");
    const clicked = new Set;
    let deadline = Date.now() + 120000;
    while (Date.now() < deadline) {
      if (purchaseConfirmed())
        return finish("claimed");
      if (captchaVisible() || securityGate()) {
        status("captcha");
        deadline = Date.now() + 600000;
        await wait(1000);
        continue;
      }
      const documents = roots();
      const deviceContinue = documents.map((root) => findButtonByText(root, ["continue"])).find(Boolean);
      const deviceWarning = documents.some((root) => /device not supported|not compatible/i.test(renderedText(root)));
      if (deviceContinue && deviceWarning) {
        click(deviceContinue);
        await wait(800);
        continue;
      }
      const consent = documents.map((root) => findButtonByText(root, ["i accept"])).find(Boolean);
      if (consent && !clicked.has("i accept")) {
        const gate = evaluateZeroPriceCheckout(documents);
        if (gate.reason === "nonzero_total" || gate.reason === "ambiguous_total")
          return finish("price");
        if (!gate.ok) {
          status("working");
          await wait(500);
          continue;
        }
        clicked.add("i accept");
        click(consent);
        await wait(1000);
        continue;
      }
      const confirm = documents.map((root) => findButtonByText(root, ["add to library", "place order"])).find(Boolean);
      if (confirm) {
        const label = (confirm.textContent ?? "").trim().toLowerCase();
        if (clicked.has(label)) {
          await wait(500);
          continue;
        }
        const gate = evaluateZeroPriceCheckout(documents);
        if (gate.reason === "nonzero_total" || gate.reason === "ambiguous_total")
          return finish("price");
        if (!gate.ok) {
          status("working");
          await wait(500);
          continue;
        }
        clicked.add(label);
        click(confirm);
        await wait(1200);
        continue;
      }
      await wait(400);
    }
    return finish(captchaVisible() || securityGate() ? "captcha" : "failed");
  } catch {
    return finish("failed");
  } finally {
    running = false;
  }
}
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "GH_EPIC_STATUS") {
    sendResponse({ status: currentStatus });
    return false;
  }
  if (message?.type !== "GH_EPIC_START")
    return false;
  claim().then(sendResponse);
  return true;
});
