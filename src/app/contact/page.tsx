import type { Metadata } from "next";
import { ContactPage } from "@/components/TextPage";
import { contact } from "@/lib/content";

export const metadata: Metadata = { title: "Contact us" };

export default function Contact() {
  return <ContactPage socials={contact.socials} />;
}
