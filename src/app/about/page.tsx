import type { Metadata } from "next";
import { AboutPage } from "@/components/TextPage";
import { getContent } from "@/lib/store";

export const metadata: Metadata = { title: "About" };

export default async function About() {
  const { about } = await getContent();
  return <AboutPage body={about.body} bodyAr={about.bodyAr} />;
}
