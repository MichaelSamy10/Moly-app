export type Lang = "en" | "ar";

export const T = {
  en: {
    searchPh: "Search by name or category", all: "All", candles: "Candles", perfumes: "Perfumes",
    anyPrice: "Any price", u30: "Under $30", m30: "$30 – $50", o50: "$50 and up", priceLabel: "Price range",
    sortName: "Name A–Z", sortAsc: "Price: low to high", sortDesc: "Price: high to low", sortLabel: "Sort products",
    clearAll: "Clear all", emptyMsg: "No products match your search", clearFilters: "Clear filters",
    back: "← Back to all products", size: "Size", notes: "Scent notes",
    navHome: "Home", navAbout: "About", navContact: "Contact us",
    contactIntro: "Follow along and message us on any of these channels.",
    langBtn: "العربية", themeDark: "Dark mode", themeLight: "Light mode", rights: "All rights reserved",
    order: "Order now", candle: "Candle", perfume: "Perfume", shot: "product shot",
    priceOnRequest: "Price on request", comingSoon: "Coming soon",
    notFoundTitle: "Page not found", notFoundMsg: "The page you are looking for does not exist.", goHome: "Go to home",
    count: (n: number) => (n === 1 ? "1 product" : `${n} products`),
    orderMsg: (n: string, sz: string, pr: string, u: string) => `Hello, I'd like to order: ${n} (${sz}, ${pr})\n${u}`,
  },
  ar: {
    searchPh: "ابحث بالاسم أو الفئة", all: "الكل", candles: "الشموع", perfumes: "العطور",
    anyPrice: "أي سعر", u30: "أقل من 30$", m30: "30 – 50$", o50: "50$ فأكثر", priceLabel: "نطاق السعر",
    sortName: "الاسم أ–ي", sortAsc: "السعر: من الأقل", sortDesc: "السعر: من الأعلى", sortLabel: "ترتيب المنتجات",
    clearAll: "مسح الكل", emptyMsg: "لا توجد منتجات تطابق بحثك", clearFilters: "مسح الفلاتر",
    back: "جميع المنتجات →", size: "الحجم", notes: "نوتات العطر",
    navHome: "الرئيسية", navAbout: "من نحن", navContact: "تواصل معنا",
    contactIntro: "تابعنا وراسلنا عبر أي من هذه القنوات.",
    langBtn: "English", themeDark: "الوضع الداكن", themeLight: "الوضع الفاتح", rights: "جميع الحقوق محفوظة",
    order: "اطلب الان", candle: "شمعة", perfume: "عطر", shot: "صورة المنتج",
    priceOnRequest: "السعر عند الطلب", comingSoon: "قريباً",
    notFoundTitle: "الصفحة غير موجودة", notFoundMsg: "الصفحة التي تبحث عنها غير موجودة.", goHome: "الذهاب للرئيسية",
    count: (n: number) => (n === 1 ? "منتج واحد" : `${n} منتجات`),
    orderMsg: (n: string, sz: string, pr: string, u: string) => `مرحباً، أود طلب: ${n} (${sz}، ${pr})\n${u}`,
  },
} as const;

export const pick = (lang: Lang, en: string, ar: string) => (lang === "ar" && ar ? ar : en);
