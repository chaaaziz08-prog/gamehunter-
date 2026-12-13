import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "ar" | "en";

const dict = {
  appName: { ar: "GameHunter AI", en: "GameHunter AI" },
  tagline: { ar: "وكيلك الذكي لجمع ألعاب PC المجانية", en: "Your AI agent for free PC games" },
  heroDesc: { ar: "يكتشف العروض المجانية في Epic وSteam وGOG وitch.io، يتحقق منها، ويتابع مكتبتك — دون شراء أي شيء أبداً.", en: "Discovers free offers on Epic, Steam, GOG and itch.io, verifies them and tracks your library — never buying anything." },
  getStarted: { ar: "ابدأ الآن", en: "Get started" },
  signIn: { ar: "تسجيل الدخول", en: "Sign in" },
  signUp: { ar: "إنشاء حساب", en: "Create account" },
  signOut: { ar: "تسجيل الخروج", en: "Sign out" },
  email: { ar: "البريد الإلكتروني", en: "Email" },
  password: { ar: "كلمة المرور", en: "Password" },
  google: { ar: "المتابعة باستخدام Google", en: "Continue with Google" },
  checkEmail: { ar: "تحقق من بريدك لتأكيد الحساب.", en: "Check your email to confirm your account." },
  noAccount: { ar: "ليس لديك حساب؟", en: "No account?" },
  haveAccount: { ar: "لديك حساب؟", en: "Have an account?" },
  dashboard: { ar: "الرئيسية", en: "Dashboard" },
  discover: { ar: "الاكتشافات", en: "Discoveries" },
  offers: { ar: "مجانية للاحتفاظ", en: "Free to keep" },
  library: { ar: "مكتبتي", en: "My Library" },
  queue: { ar: "قائمة المطالبة", en: "Claim Queue" },
  history: { ar: "سجل المطالبات", en: "Claim History" },
  stores: { ar: "المتاجر", en: "Stores" },
  assistant: { ar: "المساعد", en: "Assistant" },
  notifications: { ar: "الإشعارات", en: "Notifications" },
  automation: { ar: "الأتمتة", en: "Automation" },
  security: { ar: "الأمان", en: "Security" },
  more: { ar: "المزيد", en: "More" },
  welcome: { ar: "مرحباً بعودتك", en: "Welcome back" },
  totalGames: { ar: "الألعاب المكتشفة", en: "Discovered games" },
  verifiedFree: { ar: "مجانية موثّقة", en: "Verified free" },
  claimed: { ar: "تمت المطالبة", en: "Claimed" },
  pending: { ar: "قيد الانتظار", en: "Pending" },
  newOffers: { ar: "عروض جديدة (24س)", en: "New offers (24h)" },
  lastScan: { ar: "آخر فحص", en: "Last scan" },
  nextScan: { ar: "الفحص التالي", en: "Next scan" },
  scanNow: { ar: "افحص الآن", en: "Scan now" },
  scanning: { ar: "جارٍ الفحص…", en: "Scanning…" },
  never: { ar: "لم يتم بعد", en: "Never" },
  storeStatus: { ar: "حالة المتاجر", en: "Store status" },
  search: { ar: "ابحث عن لعبة…", en: "Search games…" },
  allStores: { ar: "كل المتاجر", en: "All stores" },
  allTypes: { ar: "كل الأنواع", en: "All types" },
  empty: { ar: "لا يوجد شيء هنا بعد.", en: "Nothing here yet." },
  emptyScan: { ar: "شغّل فحصاً لاكتشاف العروض.", en: "Run a scan to discover offers." },
  openStore: { ar: "افتح صفحة المتجر", en: "Open store page" },
  markClaimed: { ar: "طالبت بها بنفسي", en: "I claimed it" },
  markOwned: { ar: "أملكها مسبقاً", en: "Already own it" },
  addToQueue: { ar: "أضف للقائمة", en: "Add to queue" },
  approve: { ar: "موافقة", en: "Approve" },
  dismiss: { ar: "تجاهل", en: "Dismiss" },
  expires: { ar: "ينتهي", en: "Ends" },
  worth: { ar: "القيمة", en: "Worth" },
  verified: { ar: "موثّق", en: "Verified" },
  source_reported: { ar: "مصدر خارجي", en: "Third-party report" },
  unverified: { ar: "غير موثّق", en: "Unverified" },
  permanent_free: { ar: "مجانية دائماً", en: "Permanently free" },
  temporary_free_to_keep: { ar: "مجانية للاحتفاظ مؤقتاً", en: "Temporary free-to-keep" },
  free_to_play: { ar: "مجانية للعب", en: "Free-to-play" },
  subscription: { ar: "باشتراك فقط", en: "Subscription only" },
  unknown: { ar: "غير معروف", en: "Unknown" },
  notConnected: { ar: "غير متصل", en: "Not connected" },
  unsupported: { ar: "غير مدعوم", en: "Unsupported" },
  discoveryOk: { ar: "الاكتشاف يعمل", en: "Discovery working" },
  discoveryErr: { ar: "خطأ في الاكتشاف", en: "Discovery error" },
  autoClaim: { ar: "المطالبة التلقائية", en: "Auto-claim" },
  ownershipCheck: { ar: "التحقق من الملكية", en: "Ownership check" },
  dataSource: { ar: "مصدر البيانات", en: "Data source" },
  mode: { ar: "وضع الأتمتة", en: "Automation mode" },
  modeAUTO: { ar: "تلقائي: يضيف العروض الموثّقة إلى القائمة ويطالب بها عند دعم المتجر", en: "AUTO: queue verified offers and claim where the store supports it" },
  modeAPPROVAL: { ar: "موافقة: يطلب تأكيدك لكل لعبة", en: "APPROVAL: ask before each game" },
  modeMONITOR: { ar: "مراقبة: اكتشاف فقط بدون مطالبة", en: "MONITOR: discover only" },
  frequency: { ar: "تكرار الفحص", en: "Scan frequency" },
  daily: { ar: "يومياً", en: "Daily" },
  notifPrefs: { ar: "تفضيلات الإشعارات", en: "Notification preferences" },
  notify_new: { ar: "ألعاب جديدة مجانية للاحتفاظ", en: "New free-to-keep games" },
  notify_claimed: { ar: "ألعاب تمت المطالبة بها", en: "Claimed games" },
  notify_expiring: { ar: "عروض تنتهي قريباً", en: "Offers expiring soon" },
  notify_failed: { ar: "مطالبات فاشلة", en: "Failed claims" },
  notify_auth: { ar: "انتهاء الجلسات والتحقق المطلوب", en: "Expired sessions & verification needed" },
  enabledStores: { ar: "المتاجر المفعّلة", en: "Enabled stores" },
  saved: { ar: "تم الحفظ", en: "Saved" },
  markAllRead: { ar: "تعليم الكل كمقروء", en: "Mark all read" },
  ask: { ar: "اسأل GameHunter AI…", en: "Ask GameHunter AI…" },
  send: { ar: "إرسال", en: "Send" },
  language: { ar: "اللغة", en: "Language" },
  status: { ar: "الحالة", en: "Status" },
  allStatuses: { ar: "كل الحالات", en: "All statuses" },
  back: { ar: "رجوع", en: "Back" },
  selfReported: { ar: "مؤكَّد من قبلك (غير موثّق من المتجر)", en: "Confirmed by you (not store-verified)" },
  save: { ar: "حفظ", en: "Save" },
  cancel: { ar: "إلغاء", en: "Cancel" },
  disconnect: { ar: "قطع الاتصال", en: "Disconnect" },
  noAutoClaim: { ar: "لا يوجد حالياً أي متجر يدعم المطالبة التلقائية الرسمية. افتح صفحة المتجر وطالب باللعبة بنفسك.", en: "No store currently supports an official automatic claim. Open the store page and claim it yourself." },
  verifiedOnly: { ar: "العروض الموثّقة فقط يمكنها دخول قائمة المطالبة.", en: "Only verified offers can enter the claim queue." },
  assistantHint: { ar: "يجيب من عروضك ومكتبتك الحقيقية، ولا ينفذ مطالبات أو شراء.", en: "Answers from your real offers and library; it cannot claim or buy games." },
  allGenres: { ar: "كل الأنواع", en: "All genres" },
  title: { ar: "الاسم", en: "Title" },
  updated: { ar: "آخر تحديث", en: "Recently updated" },
  releaseDate: { ar: "تاريخ الإصدار", en: "Release date" },
  displayName: { ar: "الاسم المعروض", en: "Display name" },
  onboarding: { ar: "إعداد حسابك", en: "Set up your account" },
  finish: { ar: "إنهاء والانتقال للوحة", en: "Finish and open dashboard" },
} as const;

export type Key = keyof typeof dict;

const statusDict: Record<string, { ar: string; en: string }> = {
  discovered: { ar: "مكتشفة", en: "Discovered" }, verified: { ar: "موثّقة", en: "Verified" }, queued: { ar: "في القائمة", en: "Queued" },
  claiming: { ar: "جارٍ المطالبة", en: "Claiming" }, claimed: { ar: "تمت المطالبة", en: "Claimed" }, already_owned: { ar: "مملوكة مسبقاً", en: "Already owned" },
  approval_required: { ar: "تتطلب موافقة", en: "Approval required" }, captcha_required: { ar: "تتطلب CAPTCHA", en: "CAPTCHA required" },
  two_factor_required: { ar: "تتطلب تحققاً ثنائياً", en: "2FA required" }, unsupported: { ar: "يدوي — غير مدعوم تلقائياً", en: "Manual — auto-claim unsupported" },
  failed: { ar: "فشلت", en: "Failed" }, dismissed: { ar: "متجاهلة", en: "Dismissed" }, pending: { ar: "قيد الانتظار", en: "Pending" }, expired: { ar: "منتهية", en: "Expired" },
};

interface Ctx { lang: Lang; setLang: (l: Lang) => void; t: (k: Key) => string; ts: (s: string) => string; fmt: (d: string | null) => string }
const I18n = createContext<Ctx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("ar");
  useEffect(() => {
    const s = localStorage.getItem("gh-lang");
    if (s === "en" || s === "ar") setLangState(s);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);
  const setLang = (l: Lang) => { localStorage.setItem("gh-lang", l); setLangState(l); };
  const t = (k: Key) => dict[k][lang];
  const ts = (s: string) => statusDict[s]?.[lang] ?? s;
  const fmt = (d: string | null) => d ? new Intl.DateTimeFormat(lang === "ar" ? "ar-DZ" : "en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Algiers" }).format(new Date(d)) : "—";
  return <I18n.Provider value={{ lang, setLang, t, ts, fmt }}>{children}</I18n.Provider>;
}

export function useI18n() {
  const c = useContext(I18n);
  if (!c) throw new Error("useI18n outside provider");
  return c;
}
