// Content that changes rarely, so it is written here and not in the admin dashboard.
import type { ContactLink, Social } from "./content";

export const aboutTitle = { en: "About Moly", ar: "عن Moly" };

// The buttons on the Contact page.
export const contactLinks: ContactLink[] = [
  {
    platform: "Facebook",
    platformAr: "فيسبوك",
    handle: "@moly",
    handleAr: "@moly",
    messageUrl: "https://m.me/moly",
  },
  {
    platform: "Instagram",
    platformAr: "إنستجرام",
    handle: "@moly_by_tina",
    handleAr: "@moly_by_tina",
    messageUrl: "https://ig.me/m/moly_by_tina",
  },
  {
    platform: "WhatsApp",
    platformAr: "واتساب",
    handle: "Message us",
    handleAr: "راسلنا",
    messageUrl: "https://wa.me/201200108244",
  },
];

// The round icons in the footer.
export const footerLinks: Social[] = [
  {
    platform: "Facebook",
    platformAr: "فيسبوك",
    handle: "@moly",
    handleAr: "@moly",
    url: "https://www.facebook.com/share/1CTHHeCY1B/",
  },
  {
    platform: "Instagram",
    platformAr: "إنستجرام",
    handle: "@moly",
    handleAr: "@moly",
    url: "https://www.instagram.com/moly_by_tina?jplx=MTR0OXM5ZHlyZ2JtNQ==",
  },
  {
    platform: "TikTok",
    platformAr: "تيك توك",
    handle: "@moly",
    handleAr: "@moly",
    url: "https://www.tiktok.com/@moly_by_tina?_r=1&_t=ZS-96W2HQ4qz5t&fbclid=IwY2xjawWEBsNleHRuA2FlbQIxMABicmlkETF2UXdoNEs2WDFRbVBZb09pc3J0YwZhcHBfaWQQMjIyMDM5MTc4ODIwMDg5MgABHoiPjZvkdBeexJQO9NsW5w0wonb8VKerbO0NgK2RX6sZGr721fo5qkYwwpmc_aem_YWdncwC8AzV-qcPzPwNV48Ms0eeu&brid=YWdncwEcFTRYw9eyUT80d_8ndkxZ",
  },
];
