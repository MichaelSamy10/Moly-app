"use client";

import type { Scent } from "@/lib/content";
import { scentKey, type LibraryScent } from "@/lib/scents";
import { Check } from "./fields";
import { linkButton } from "./ui";

const groups = [
  { gender: "women", title: "For women" },
  { gender: "men", title: "For men" },
  { gender: "", title: "Everyone" },
] as const;

// Tick the scents this product has. Ticked scents keep their order; new ones go last.
export function ScentPicker({ library, value, onChange }: { library: LibraryScent[]; value: Scent[]; onChange: (v: Scent[]) => void }) {
  const chosen = new Map(value.map((s) => [scentKey(s), s]));
  // Anything on the product that is not in the list still shows, so it can be unticked.
  const all = [...library, ...value.filter((s) => !library.some((l) => scentKey(l) === scentKey(s)))];
  const add = (list: LibraryScent[]) =>
    onChange([...value, ...list.filter((l) => !chosen.has(scentKey(l))).map(({ en, ar, gender }) => ({ en, ar, gender, soldOut: false }))]);
  const remove = (key: string) => onChange(value.filter((s) => scentKey(s) !== key));

  return (
    <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
      <legend className="mb-2 p-0 text-lg font-semibold">Scents</legend>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={linkButton} onClick={() => add(all)}>All</button>
        <button type="button" className={linkButton} onClick={() => add(all.filter((s) => s.gender === "women"))}>All women</button>
        <button type="button" className={linkButton} onClick={() => add(all.filter((s) => s.gender === "men"))}>All men</button>
        <button type="button" className={linkButton} onClick={() => onChange([])}>None</button>
      </div>
      <p className="m-0 text-sm text-muted">{value.length} chosen. New scents are added on the Scents page.</p>
      {groups.map(({ gender, title }) => {
        const list = all.filter((s) => s.gender === gender);
        if (!list.length) return null;
        return (
          <div key={gender} className="flex flex-col rounded-[20px] border border-line p-4">
            <span className="text-sm font-semibold text-muted">{title}</span>
            {list.map((s) => {
              const key = scentKey(s);
              const on = chosen.get(key);
              return (
                <div key={key} className="flex flex-wrap items-center justify-between gap-x-4">
                  <Check label={s.en || s.ar} checked={!!on} onChange={(v) => (v ? add([s]) : remove(key))} />
                  {on && (
                    <Check label="Sold out" checked={on.soldOut}
                      onChange={(soldOut) => onChange(value.map((x) => (scentKey(x) === key ? { ...x, soldOut } : x)))} />
                  )}
                </div>
              );
            })}
          </div>
        );
      })}
    </fieldset>
  );
}
