"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useApp } from "./Providers";
import { Skeleton, markIfCached } from "./Skeleton";

const iconBtn =
  "inline-flex h-11 w-11 items-center justify-center rounded-full border border-accent bg-transparent p-0 text-lg leading-none text-accent cursor-pointer";

export function Header({ siteName, logo }: { siteName: string; logo: string }) {
  const { lang, theme, t, toggleLang, toggleTheme } = useApp();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [logoOk, setLogoOk] = useState(Boolean(logo));
  const [logoLoaded, setLogoLoaded] = useState(false);

  const items = [
    { href: "/", label: t.navHome, on: pathname === "/" || pathname.startsWith("/products") },
    { href: "/about", label: t.navAbout, on: pathname === "/about" },
    { href: "/contact", label: t.navContact, on: pathname === "/contact" },
  ];
  const themeLabel = theme === "dark" ? t.themeLight : t.themeDark;

  return (
    <header className="sticky top-0 z-5 flex flex-wrap items-center justify-between gap-4 border-b border-line bg-bg px-8 py-4 max-md:px-5">
      <Link href="/" aria-label={siteName} className="flex items-center no-underline" onClick={() => setOpen(false)}>
        {logoOk ? (
          <span className="relative block h-14 min-w-[120px]">
            {!logoLoaded && <Skeleton className="absolute inset-0" />}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={markIfCached(setLogoLoaded, () => setLogoOk(false))}
              src={logo}
              alt={siteName}
              className={`block h-14 w-auto transition-opacity duration-300 ${logoLoaded ? "opacity-100" : "opacity-0"}`}
              onLoad={() => setLogoLoaded(true)}
              onError={() => setLogoOk(false)}
            />
          </span>
        ) : (
          <span className="font-serif text-4xl font-bold leading-14 text-ink">{siteName.split(" ")[0]}</span>
        )}
      </Link>

      <div className="flex items-center gap-3 text-[15px] font-medium">
        <nav
          className={
            open
              ? "absolute inset-x-0 top-full z-6 flex flex-col items-stretch gap-1 border-b border-line bg-bg px-5 pb-4 pt-2"
              : "hidden flex-wrap items-center gap-x-5 gap-y-2 md:flex"
          }
        >
          {items.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={n.on ? "page" : undefined}
              onClick={() => setOpen(false)}
              className={`inline-flex min-h-11 items-center border-b-2 px-1 text-[15px] no-underline ${
                n.on ? "border-accent font-semibold text-ink" : "border-transparent font-medium text-accent"
              }`}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <button type="button" onClick={toggleTheme} aria-label={themeLabel} title={themeLabel} className={iconBtn}>
          {theme === "dark" ? "☀" : "☾"}
        </button>
        <button type="button" onClick={toggleLang} aria-label={t.langBtn} title={t.langBtn} className={iconBtn}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={lang === "ar" ? "https://flagcdn.com/w40/gb.png" : "https://flagcdn.com/w40/eg.png"}
            alt=""
            className="h-[18px] w-[26px] rounded-[3px] object-cover"
          />
        </button>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-label="Menu"
          className={`${iconBtn} md:hidden`}
        >
          {open ? "✕" : "☰"}
        </button>
      </div>
    </header>
  );
}
