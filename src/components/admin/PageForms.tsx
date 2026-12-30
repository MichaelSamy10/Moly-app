"use client";

import { useState } from "react";
import { saveAbout, saveSite } from "@/app/admin/content-actions";
import type { Site, TextPageContent } from "@/lib/content";
import { Field, Photos, useSave } from "./fields";

const form = "flex flex-col gap-5";

export function SiteForm({ site }: { site: Site }) {
  const [s, setS] = useState<Site>(site);
  const set = (patch: Partial<Site>) => setS((cur) => ({ ...cur, ...patch }));
  const { save, bar } = useSave();
  return (
    <form className={form} onSubmit={(e) => { e.preventDefault(); save(() => saveSite(s)); }}>
      <Field label="Discount on everything (%)" type="number" value={s.discount ?? ""} onChange={(discount) => set({ discount })}
        hint="e.g. 20. Products with their own sale stay as they are. Empty or 0: no discount. Your prices are not changed." />
      <Field label="Site name" value={s.siteName} onChange={(siteName) => set({ siteName })} />
      <Photos label="Logo" value={s.logo ? [s.logo] : []} onChange={(v) => set({ logo: v[0] ?? "" })} />
      <Photos label="Home title image" value={s.catalogTitleImage ? [s.catalogTitleImage] : []} onChange={(v) => set({ catalogTitleImage: v[0] ?? "" })} />
      <Field label="WhatsApp number (with country code)" value={s.whatsappNumber} onChange={(whatsappNumber) => set({ whatsappNumber })} />
      <Field label="Currency (e.g. EGP or $)" value={s.currency} onChange={(currency) => set({ currency })} />
      <Field label="Website address" value={s.siteUrl} onChange={(siteUrl) => set({ siteUrl })} />
      <Field label="Google Analytics Measurement ID" value={s.googleAnalyticsId ?? ""} onChange={(googleAnalyticsId) => set({ googleAnalyticsId })} />
      <Field label="Google Search Console verification code" value={s.googleVerification ?? ""} onChange={(googleVerification) => set({ googleVerification })} />
      {bar}
    </form>
  );
}

export function AboutForm({ about }: { about: TextPageContent }) {
  const [a, setA] = useState(about);
  const set = (patch: Partial<TextPageContent>) => setA((cur) => ({ ...cur, ...patch }));
  const { save, bar } = useSave();
  return (
    <form className={form} onSubmit={(e) => { e.preventDefault(); save(() => saveAbout(a)); }}>
      <Field label="Text (English)" multiline value={a.body} onChange={(body) => set({ body })} hint="A blank line starts a new paragraph." />
      <Field label="Text (Arabic)" multiline rtl value={a.bodyAr} onChange={(bodyAr) => set({ bodyAr })} />
      {bar}
    </form>
  );
}
