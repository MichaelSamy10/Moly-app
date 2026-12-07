import type { Metadata } from "next";
import { ContactPage } from "@/components/TextPage";
import { contact, site } from "@/lib/content";

export const metadata: Metadata = { title: "Contact us" };

export default function Contact() {
  return (
    <ContactPage
      title={contact.title}
      titleAr={contact.titleAr}
      intro={contact.intro}
      introAr={contact.introAr}
      socials={site.socials}
    />
  );
}
