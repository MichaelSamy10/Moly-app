import type { Metadata } from "next";
import { ContactPage } from "@/components/TextPage";
import { site } from "@/lib/content";

export const metadata: Metadata = { title: "Contact us" };

export default function Contact() {
  return (
    <ContactPage
      title={site.contactTitle}
      titleAr={site.contactTitleAr}
      intro={site.contactIntro}
      introAr={site.contactIntroAr}
      socials={site.socials}
    />
  );
}
