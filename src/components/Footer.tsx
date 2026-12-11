"use client";

import type { Social } from "@/lib/content";
import { pick } from "@/lib/i18n";
import { useApp } from "./Providers";
import { SocialIcon } from "./SocialIcon";

export function Footer({ socials, year }: { socials: Social[]; year: number }) {
  const { lang, t } = useApp();
  return (
    <footer className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-line px-8 py-6 text-center text-sm text-muted max-md:px-5">
      <p className="m-0">
        © {year} Moly by Tina - {t.rights}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        {socials.map((s) => (
          <a
            key={s.platform + s.url}
            href={s.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={pick(lang, s.platform, s.platformAr)}
            title={pick(lang, s.platform, s.platformAr)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line text-xl no-underline"
          >
            <SocialIcon platform={s.platform} colored />
          </a>
        ))}
      </div>
    </footer>
  );
}
