"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore } from "react";
import { T, type Lang } from "@/lib/i18n";

type Theme = "light" | "dark";
type Ctx = { lang: Lang; theme: Theme; t: (typeof T)[Lang]; toggleLang: () => void; toggleTheme: () => void };

const AppCtx = createContext<Ctx | null>(null);

export function useApp() {
  const c = useContext(AppCtx);
  if (!c) throw new Error("useApp must be used inside <Providers>");
  return c;
}

// Tiny localStorage-backed store so saved preferences are read without setState-in-effect.
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};
const read = (key: string, fallback: string) => {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
};
const write = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {}
  listeners.forEach((l) => l());
};

export function Providers({ children }: { children: React.ReactNode }) {
  const lang = useSyncExternalStore<Lang>(subscribe, () => (read("moly-lang", "en") === "ar" ? "ar" : "en"), () => "en");
  const theme = useSyncExternalStore<Theme>(subscribe, () => (read("moly-theme", "light") === "dark" ? "dark" : "light"), () => "light");

  useEffect(() => {
    const el = document.documentElement;
    el.lang = lang;
    el.dir = lang === "ar" ? "rtl" : "ltr";
    el.dataset.theme = theme;
  }, [lang, theme]);

  const toggleLang = useCallback(() => write("moly-lang", read("moly-lang", "en") === "ar" ? "en" : "ar"), []);
  const toggleTheme = useCallback(() => write("moly-theme", read("moly-theme", "light") === "dark" ? "light" : "dark"), []);
  const value = useMemo(() => ({ lang, theme, t: T[lang], toggleLang, toggleTheme }), [lang, theme, toggleLang, toggleTheme]);

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}
