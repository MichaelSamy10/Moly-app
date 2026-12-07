import type { Metadata } from "next";
import { AboutPage } from "@/components/TextPage";
import { about } from "@/lib/content";

export const metadata: Metadata = { title: "About" };

export default function About() {
  return <AboutPage title={about.title} titleAr={about.titleAr} body={about.body} bodyAr={about.bodyAr} />;
}
