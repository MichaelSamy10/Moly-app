"use client";

import { useState } from "react";
import { saveAbout, saveContact, saveSite } from "@/app/admin/content-actions";
import type { ContactContent, Site, TextPageContent } from "@/lib/content";
import { Field, List, Photos, useSave } from "./fields";

const form = "flex flex-col gap-5";

export function SiteForm({ site }: { site: Site }) {
  const [s, setS] = useState<Site>(site);
  const set = (patch: Partial<Site>) => setS((cur) => ({ ...cur, ...patch }));
  const { save, bar } = useSave();
  return (
    <form className={form} onSubmit={(e) => { e.preventDefault(); save(() => saveSite(s)); }}>
      <Field label="Site name" value={s.siteName} onChange={(siteName) => set({ siteName })} />
      <Photos label="Logo" value={s.logo ? [s.logo] : []} onChange={(v) => set({ logo: v[0] ?? "" })} />
      <Photos label="Home title image" value={s.catalogTitleImage ? [s.catalogTitleImage] : []} onChange={(v) => set({ catalogTitleImage: v[0] ?? "" })} />
      <Field label="WhatsApp number (with country code)" value={s.whatsappNumber} onChange={(whatsappNumber) => set({ whatsappNumber })} />
      <Field label="Currency (e.g. EGP or $)" value={s.currency} onChange={(currency) => set({ currency })} />
      <Field label="Website address" value={s.siteUrl} onChange={(siteUrl) => set({ siteUrl })} />
      <Field label="Google Analytics Measurement ID" value={s.googleAnalyticsId ?? ""} onChange={(googleAnalyticsId) => set({ googleAnalyticsId })} />
      <Field label="Google Search Console verification code" value={s.googleVerification ?? ""} onChange={(googleVerification) => set({ googleVerification })} />
      <List title="Footer icons" items={s.socials} onChange={(socials) => set({ socials })} add="Add icon" empty={{ platform: "", platformAr: "", handle: "", handleAr: "", url: "" }}>
        {(c, change) => (
          <>
            <Field label="Platform (Facebook, Instagram, TikTok, WhatsApp…)" value={c.platform} onChange={(platform) => change({ platform })} />
            <Field label="Platform (Arabic)" value={c.platformAr} onChange={(platformAr) => change({ platformAr })} rtl />
            <Field label="Handle (English)" value={c.handle} onChange={(handle) => change({ handle })} />
            <Field label="Handle (Arabic)" value={c.handleAr} onChange={(handleAr) => change({ handleAr })} rtl />
            <Field label="Profile link" value={c.url} onChange={(url) => change({ url })} />
          </>
        )}
      </List>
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
      <Field label="Title (English)" value={a.title} onChange={(title) => set({ title })} />
      <Field label="Title (Arabic)" value={a.titleAr} onChange={(titleAr) => set({ titleAr })} rtl />
      <Field label="Text (English)" multiline value={a.body} onChange={(body) => set({ body })} hint="A blank line starts a new paragraph." />
      <Field label="Text (Arabic)" multiline rtl value={a.bodyAr} onChange={(bodyAr) => set({ bodyAr })} />
      {bar}
    </form>
  );
}

export function ContactForm({ contact }: { contact: ContactContent }) {
  const [list, setList] = useState(contact.socials);
  const { save, bar } = useSave();
  return (
    <form className={form} onSubmit={(e) => { e.preventDefault(); save(() => saveContact({ socials: list })); }}>
      <List title="Contact buttons" items={list} onChange={setList} add="Add button" empty={{ platform: "", platformAr: "", handle: "", handleAr: "", messageUrl: "" }}>
        {(c, change) => (
          <>
            <Field label="Platform (Facebook, Instagram, WhatsApp…)" value={c.platform} onChange={(platform) => change({ platform })} />
            <Field label="Platform (Arabic)" value={c.platformAr} onChange={(platformAr) => change({ platformAr })} rtl />
            <Field label="Handle (English)" value={c.handle} onChange={(handle) => change({ handle })} />
            <Field label="Handle (Arabic)" value={c.handleAr} onChange={(handleAr) => change({ handleAr })} rtl />
            <Field label="Message link" value={c.messageUrl} onChange={(messageUrl) => change({ messageUrl })} />
          </>
        )}
      </List>
      {bar}
    </form>
  );
}
