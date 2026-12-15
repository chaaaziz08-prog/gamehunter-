const text = {
  ar: {
    subtitle: "مساعد مطالبة Epic", safetyTitle: "حماية من الشراء",
    safetyText: "لن يضغط تأكيد الطلب إلا عند ظهور إجمالي صفر بوضوح. يتوقف عند CAPTCHA والتحقق الأمني.",
    start: "ابدأ المطالبة الآمنة", open: "افتح ألعاب Epic المجانية", activityTitle: "آخر النتائج",
    privacy: "لا تصل الإضافة إلى كلمة مرورك ولا ترسل الجلسة أو النتائج إلى GameHunter AI.",
    wrongPage: "افتح صفحة لعبة مجانية على Epic أولًا، ثم ابدأ.", working: "جارٍ التحقق من الصفحة…",
    captcha: "أكمل التحقق الأمني في صفحة Epic؛ الإضافة تنتظر ولا تتجاوزه.",
    price: "توقف آمن: لم يظهر إجمالي صفر واضح، لذلك لم يتم تأكيد الطلب.",
    claimed: "أكدت Epic الطلب أو ظهرت اللعبة في المكتبة.", owned: "اللعبة موجودة في مكتبتك مسبقًا.",
    failed: "لم يتأكد نجاح المطالبة. راجع صفحة Epic ومكتبتك.", empty: "لا نتائج بعد."
  },
  en: {
    subtitle: "Epic claim assistant", safetyTitle: "Purchase protection",
    safetyText: "Order confirmation is activated only for a clearly displayed zero total. CAPTCHA and security checks pause the claim.",
    start: "Start safe claim", open: "Open Epic free games", activityTitle: "Recent results",
    privacy: "The extension cannot read your password and never sends your session or results to GameHunter AI.",
    wrongPage: "Open a free game page on Epic first, then start.", working: "Checking the page…",
    captcha: "Complete Epic's security check; the extension waits and never bypasses it.",
    price: "Safe stop: no clear zero total, so the order was not confirmed.",
    claimed: "Epic confirmed the order or the game appeared in your library.", owned: "This game is already in your library.",
    failed: "Claim success was not confirmed. Check Epic and your library.", empty: "No results yet."
  }
};
let lang = "ar";
let activeTab;
const $ = (id) => document.getElementById(id);

function applyLanguage() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  for (const key of ["subtitle", "safetyTitle", "safetyText", "start", "open", "activityTitle", "privacy"]) $(key).textContent = text[lang][key];
  $("language").textContent = lang === "ar" ? "EN" : "ع";
  loadActivity();
}
function status(message) { $("status").textContent = message; }
async function loadActivity() {
  const items = await chrome.storage.local.get({ activity: [] });
  $("activity").replaceChildren();
  for (const item of items.activity.slice(0, 5)) {
    const li = document.createElement("li");
    li.textContent = `${text[lang][item.status] ?? item.status} — ${item.title}`;
    $("activity").append(li);
  }
  if (!items.activity.length) {
    const li = document.createElement("li"); li.textContent = text[lang].empty; $("activity").append(li);
  }
}
async function init() {
  [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const valid = activeTab?.url?.startsWith("https://store.epicgames.com/");
  $("start").disabled = !valid;
  status(valid ? text[lang].working : text[lang].wrongPage);
  if (valid) {
    try { const state = await chrome.tabs.sendMessage(activeTab.id, { type: "GH_EPIC_STATUS" }); status(text[lang][state.status] ?? text[lang].wrongPage); }
    catch { status(text[lang].wrongPage); }
  }
}
$("start").addEventListener("click", async () => {
  if (!activeTab?.id) return;
  $("start").disabled = true; status(text[lang].working);
  try {
    const result = await chrome.tabs.sendMessage(activeTab.id, { type: "GH_EPIC_START" });
    status(text[lang][result.status] ?? text[lang].failed);
    await loadActivity();
  } catch { status(text[lang].failed); }
  finally { $("start").disabled = false; }
});
$("open").addEventListener("click", () => chrome.tabs.create({ url: "https://store.epicgames.com/en-US/free-games" }));
$("language").addEventListener("click", async () => { lang = lang === "ar" ? "en" : "ar"; await chrome.storage.local.set({ language: lang }); applyLanguage(); await init(); });
chrome.runtime.onMessage.addListener((message) => {
  if (message.type === "GH_EPIC_PROGRESS") status(text[lang][message.status] ?? text[lang].working);
});
chrome.storage.local.get({ language: "ar" }).then((stored) => { lang = stored.language; applyLanguage(); return init(); });
