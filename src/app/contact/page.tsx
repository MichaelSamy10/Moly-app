import type { Metadata } from "next";
import { ContactPage } from "@/components/TextPage";
import { getContent } from "@/lib/store";

export const metadata: Metadata = { title: "Contact us" };

export default async function Contact() {
  const { contact } = await getContent();
  return <ContactPage socials={contact.socials} />;
}
