"use client";

import type { Social } from "@/lib/content";
import { pick } from "@/lib/i18n";
import { useApp } from "./Providers";
import { SocialIcon } from "./SocialIcon";

const h1 = "m-0 font-serif text-[clamp(36px,6vw,56px)] font-semibold leading-[1.05]";

export function AboutPage({ title, titleAr, body, bodyAr }: { title: string; titleAr: string; body: string; bodyAr: string }) {
  const { lang } = useApp();
  const paras = pick(lang, body, bodyAr).split(/\n\s*\n/).filter(Boolean);
  return (
    <main className="mx-auto max-w-[720px] px-6 pb-20 pt-14">
      <h1 className={`${h1} mb-6`}>{pick(lang, title, titleAr)}</h1>
      {paras.map((para, i) => (
        <p key={i} className="mb-[18px] mt-0 text-lg leading-[1.7]">{para}</p>
      ))}
    </main>
  );
}

export function ContactPage({
  title, titleAr, intro, introAr, socials,
}: { title: string; titleAr: string; intro: string; introAr: string; socials: Social[] }) {
  const { lang } = useApp();
  return (
    <main className="mx-auto max-w-[720px] px-6 pb-20 pt-14">
      <h1 className={`${h1} mb-4`}>{pick(lang, title, titleAr)}</h1>
      <p className="mb-8 mt-0 text-lg leading-[1.7] text-muted">{pick(lang, intro, introAr)}</p>
      <div className="flex flex-col gap-3">
        {socials.map((s) => (
          <a
            key={s.platform + s.url}
            href={s.messageUrl || s.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[60px] items-center justify-between gap-4 rounded-[20px] bg-surface px-[22px] text-ink no-underline hover:bg-line hover:text-ink"
          >
            <span className="inline-flex items-center gap-3.5 text-lg font-semibold">
              <span className="inline-flex w-7 justify-center text-[22px] text-accent">
                <SocialIcon platform={s.platform} />
              </span>
              {s.platform}
            </span>
            <span className="text-sm text-accent">{pick(lang, s.handle, s.handleAr)}</span>
          </a>
        ))}
      </div>
    </main>
  );
}
