import type { Metadata } from "next";
import { ContactPage } from "@/components/TextPage";

export const metadata: Metadata = { title: "Contact us" };

export default function Contact() {
  return <ContactPage />;
}
