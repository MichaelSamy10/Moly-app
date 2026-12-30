export type Lang = "en" | "ar";

// What goes into the WhatsApp order message (see orderMsg below). Empty parts are left out.
export type OrderInfo = {
  name: string;
  category: string;
  size: string;
  women: string[];
  men: string[];
  other: string[];
  price: string;
  // Price before sale, shown crossed out after the price; empty when not on sale.
  priceBefore: string;
  url: string;
};

// Joins the message lines. A missing detail is false and is left out; "" is a blank line
// between sections.
const orderLines = (lines: (string | false)[]) =>
  lines.filter((l): l is string => l !== false).join("\n");

export const T = {
  en: {
    searchPh: "Search by name or category",
    all: "All",
    candles: "Candles",
    perfumes: "Perfumes",
    sortName: "Name A–Z",
    sortAsc: "Price: low to high",
    sortDesc: "Price: high to low",
    sortLabel: "Sort products",
    clearAll: "Clear all",
    emptyMsg: "No products match your search",
    clearFilters: "Clear filters",
    back: "← Back to all products",
    size: "Size",
    scent: "Scent",
    scentWomen: "For women",
    scentMen: "For men",
    notes: "Scent notes",
    navHome: "Home",
    navAbout: "About",
    navContact: "Contact us",
    contactIntro: "Follow along and message us on any of these channels.",
    langBtn: "العربية",
    themeDark: "Dark mode",
    themeLight: "Light mode",
    rights: "All rights reserved",
    order: "Order now",
    candle: "Candle",
    perfume: "Perfume",
    shot: "product shot",
    priceOnRequest: "Price on request",
    comingSoon: "Coming soon",
    newBadge: "New",
    saleBadge: "Sale",
    priceBeforeLabel: "Price before sale",
    soldOut: "Sold out",
    prevImage: "Previous image",
    nextImage: "Next image",
    showImage: (n: number) => `Show image ${n}`,
    notFoundTitle: "Page not found",
    notFoundMsg: "The page you are looking for does not exist.",
    goHome: "Go to home",
    newest: "Newest first",
    oldest: "Oldest first",
    oneCol: "One product per row",
    twoCols: "Two products per row",
    count: (n: number) => (n === 1 ? "1 product" : `${n} products`),
    orderMsg: (o: OrderInfo) =>
      orderLines([
        "Hello Moly 👋",
        "I'd like to order:",
        "",
        `🛍️ *${o.name}*`,
        !!o.category && `🏷️ Category: ${o.category}`,
        !!o.size && `📏 Size: ${o.size}`,
        o.women.length > 0 && `🌸 Women's scents: ${o.women.join(", ")}`,
        o.men.length > 0 && `🌿 Men's scents: ${o.men.join(", ")}`,
        o.other.length > 0 && `🌸 Scent: ${o.other.join(", ")}`,
        !!o.price && `💰 Price: ${o.price}${o.priceBefore ? ` (instead of ~${o.priceBefore}~)` : ""}`,
        "",
        `🔗 ${o.url}`,
        "",
        "Thank you! 💜",
      ]),
  },
  ar: {
    searchPh: "ابحث بالاسم أو الفئة",
    all: "الكل",
    candles: "الشموع",
    perfumes: "العطور",
    anyPrice: "أي سعر",
    u30: "أقل من 30$",
    m30: "30 – 50$",
    o50: "50$ فأكثر",
    priceLabel: "نطاق السعر",
    sortName: "الاسم أ–ي",
    sortAsc: "السعر: من الأقل",
    sortDesc: "السعر: من الأعلى",
    sortLabel: "ترتيب المنتجات",
    clearAll: "مسح الكل",
    emptyMsg: "لا توجد منتجات تطابق بحثك",
    clearFilters: "مسح الفلاتر",
    back: "→ الرجوع لجميع المنتجات",
    size: "الحجم",
    scent: "الرائحة",
    scentWomen: "للنساء",
    scentMen: "للرجال",
    notes: "ملاحظات للعطر",
    navHome: "الرئيسية",
    navAbout: "من نحن",
    navContact: "تواصل معنا",
    contactIntro: "تابعنا وراسلنا عبر أي من هذه القنوات.",
    langBtn: "English",
    themeDark: "الوضع الداكن",
    themeLight: "الوضع الفاتح",
    rights: "جميع الحقوق محفوظة",
    order: "اطلب الان",
    candle: "شمعة",
    perfume: "عطر",
    shot: "صورة المنتج",
    priceOnRequest: "السعر عند الطلب",
    comingSoon: "قريباً",
    newBadge: "جديد",
    saleBadge: "خصم",
    priceBeforeLabel: "السعر قبل الخصم",
    soldOut: "نفدت الكمية",
    prevImage: "الصورة السابقة",
    nextImage: "الصورة التالية",
    showImage: (n: number) => `عرض الصورة ${n}`,
    notFoundTitle: "الصفحة غير موجودة",
    notFoundMsg: "الصفحة التي تبحث عنها غير موجودة.",
    goHome: "الذهاب للرئيسية",
    newest: "الأحدث أولاً",
    oldest: "الأقدم أولاً",
    oneCol: "منتج واحد في كل صف",
    twoCols: "منتجان في كل صف",
    count: (n: number) => (n === 1 ? "منتج واحد" : `${n} منتجات`),
    orderMsg: (o: OrderInfo) =>
      orderLines([
        "مرحباً Moly 👋",
        "أود طلب:",
        "",
        `🛍️ *${o.name}*`,
        !!o.category && `🏷️ الفئة: ${o.category}`,
        !!o.size && `📏 الحجم: ${o.size}`,
        o.women.length > 0 && `🌸 روائح للنساء: ${o.women.join("، ")}`,
        o.men.length > 0 && `🌿 روائح للرجال: ${o.men.join("، ")}`,
        o.other.length > 0 && `🌸 الرائحة: ${o.other.join("، ")}`,
        !!o.price && `💰 السعر: ${o.price}${o.priceBefore ? ` (بدلاً من ~${o.priceBefore}~)` : ""}`,
        "",
        `🔗 ${o.url}`,
        "",
        "شكراً لكم! 💜",
      ]),
  },
} as const;

export const pick = (lang: Lang, en: string, ar: string) =>
  lang === "ar" && ar ? ar : en;
