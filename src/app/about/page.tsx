import type { Metadata } from "next";
import { AboutPage } from "@/components/TextPage";
import { site } from "@/lib/content";

export const metadata: Metadata = { title: "About" };

export default function About() {
  return <AboutPage title={site.aboutTitle} titleAr={site.aboutTitleAr} body={site.about} bodyAr={site.aboutAr} />;
}
