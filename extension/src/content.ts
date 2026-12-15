import { evaluateZeroPriceCheckout, findButtonByText, renderedText } from "./safety";

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const BUY_SELECTOR = '[data-testid="purchase-cta-button"], button[class*="_sidebarBuyButton_"]';
const CONFIRMATION = /thanks for your order|it['’]s all yours|has been added to your library/i;
let running = false;
let currentStatus = "idle";
let ownedAtStart = 0;

function status(next: string) {
  currentStatus = next;
  chrome.runtime.sendMessage({ type: "GH_EPIC_PROGRESS", status: next }).catch(() => undefined);
}
function roots(): Document[] {
  const frames = Array.from(document.querySelectorAll("iframe")).flatMap((frame) => {
    try { return frame.contentDocument ? [frame.contentDocument] : []; } catch { return []; }
  });
  return [document, ...frames];
}
function buyButton(label: string): HTMLButtonElement | null {
  return Array.from(document.querySelectorAll<HTMLButtonElement>(BUY_SELECTOR))
    .find((button) => (button.textContent ?? "").trim().toLowerCase() === label && !button.disabled) ?? null;
}
function ownedCount(): number {
  return Array.from(document.querySelectorAll<HTMLButtonElement>(BUY_SELECTOR))
    .filter((button) => (button.textContent ?? "").trim().toLowerCase() === "in library").length;
}
function captchaVisible(): boolean {
  return roots().some((root) => Array.from(root.querySelectorAll<HTMLIFrameElement>('iframe[src*="hcaptcha.com"], iframe[src*="recaptcha"]'))
    .some((frame) => {
      const rect = frame.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 && frame.ownerDocument.defaultView?.getComputedStyle(frame).visibility !== "hidden";
    }));
}
function securityGate(): boolean {
  return /^just a moment/i.test(document.title) || Boolean(document.querySelector("#challenge-form, #challenge-running, .cf_challenge_container, section[data-testid='content-gate']"));
}
function purchaseConfirmed(): boolean {
  if (roots().some((root) => CONFIRMATION.test(renderedText(root)))) return true;
  if (roots().some((root) => root.querySelector("#launcher-onboard-install-prompt-title, #launcher-onboard-rewards-intro-title, #launcher-onboard-install-retry-title"))) return true;
  return ownedCount() > ownedAtStart;
}
function click(button: HTMLButtonElement) {
  button.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
  button.dispatchEvent(new MouseEvent("mouseup", { bubbles: true, cancelable: true }));
  button.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
}
async function finish(result: "claimed" | "owned" | "price" | "captcha" | "failed") {
  status(result);
  await chrome.runtime.sendMessage({ type: "GH_EPIC_RESULT", status: result, title: document.title }).catch(() => undefined);
  return { status: result };
}
async function claim() {
  if (running) return { status: currentStatus };
  running = true;
  status("working");
  try {
    const startDeadline = Date.now() + 60_000;
    let get: HTMLButtonElement | null = null;
    while (Date.now() < startDeadline) {
      if (securityGate()) { status("captcha"); await wait(1000); continue; }
      if (buyButton("in library")) return finish("owned");
      get = buyButton("get");
      if (get) break;
      await wait(500);
    }
    if (!get) return finish(securityGate() ? "captcha" : "failed");
    ownedAtStart = ownedCount();
    click(get);
    status("working");

    const clicked = new Set<string>();
    let deadline = Date.now() + 120_000;
    while (Date.now() < deadline) {
      if (purchaseConfirmed()) return finish("claimed");
      if (captchaVisible() || securityGate()) { status("captcha"); deadline = Date.now() + 600_000; await wait(1000); continue; }

      const documents = roots();
      const deviceContinue = documents.map((root) => findButtonByText(root, ["continue"])).find(Boolean);
      const deviceWarning = documents.some((root) => /device not supported|not compatible/i.test(renderedText(root)));
      if (deviceContinue && deviceWarning) { click(deviceContinue); await wait(800); continue; }

      const consent = documents.map((root) => findButtonByText(root, ["i accept"])).find(Boolean);
      if (consent && !clicked.has("i accept")) {
        // This consent can be part of order completion, so it gets the same fresh zero-price gate.
        const gate = evaluateZeroPriceCheckout(documents);
        if (gate.reason === "nonzero_total" || gate.reason === "ambiguous_total") return finish("price");
        if (!gate.ok) { status("working"); await wait(500); continue; }
        clicked.add("i accept");
        click(consent);
        await wait(1000);
        continue;
      }

      const confirm = documents.map((root) => findButtonByText(root, ["add to library", "place order"])).find(Boolean);
      if (confirm) {
        const label = (confirm.textContent ?? "").trim().toLowerCase();
        if (clicked.has(label)) { await wait(500); continue; }
        // Mandatory fresh check at the last possible moment. Fail closed: no visible exact zero, no click.
        const gate = evaluateZeroPriceCheckout(documents);
        if (gate.reason === "nonzero_total" || gate.reason === "ambiguous_total") return finish("price");
        if (!gate.ok) { status("working"); await wait(500); continue; }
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
  if (message?.type === "GH_EPIC_STATUS") { sendResponse({ status: currentStatus }); return false; }
  if (message?.type !== "GH_EPIC_START") return false;
  void claim().then(sendResponse);
  return true;
});
