"use client";

import { useApp } from "@/components/Providers";

// Light / dark switch. It shares the saved choice with the public site's button.
export function ThemeButton() {
  const { theme, toggleTheme } = useApp();
  const label = theme === "dark" ? "Light mode" : "Dark mode";
  return (
    <button type="button" onClick={toggleTheme} aria-label={label} title={label}
      className="inline-flex h-11 w-11 flex-none cursor-pointer items-center justify-center rounded-full border border-accent bg-transparent p-0 text-lg leading-none text-accent">
      {theme === "dark" ? "☀" : "☾"}
    </button>
  );
}
