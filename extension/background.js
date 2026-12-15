// src/background.ts
chrome.runtime.onMessage.addListener((message, sender) => {
  if (message?.type !== "GH_EPIC_RESULT")
    return;
  const safeTitle = String(message.title ?? "Epic game").replace(/\s+/g, " ").slice(0, 160);
  const allowed = new Set(["claimed", "owned", "price", "captcha", "failed"]);
  const entry = {
    status: allowed.has(message.status) ? message.status : "failed",
    title: safeTitle,
    path: typeof sender.tab?.url === "string" ? new URL(sender.tab.url).pathname : "",
    at: new Date().toISOString()
  };
  chrome.storage.local.get({ activity: [] }).then((stored) => {
    const activity = [entry, ...stored.activity].slice(0, 20);
    return chrome.storage.local.set({ activity });
  });
});
