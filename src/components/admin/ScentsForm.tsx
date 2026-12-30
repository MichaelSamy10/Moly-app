"use client";

import { useState } from "react";
import { saveScents, setScentProducts } from "@/app/admin/content-actions";
import type { ScentGender } from "@/lib/content";
import { scentKey, type LibraryScent } from "@/lib/scents";
import { Check, Field, List, useSave } from "./fields";
import { input, linkButton } from "./ui";

type Row = LibraryScent & { was: string };

export function ScentsForm({ scents, used }: { scents: LibraryScent[]; used: Record<string, number> }) {
  const [list, setList] = useState<Row[]>(() => scents.map((s) => ({ ...s, was: scentKey(s) })));
  const { save, bar } = useSave();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const kept = new Set(list.map((s) => s.was));
    const lost = scents.filter((s) => !kept.has(scentKey(s)) && used[scentKey(s)]);
    if (lost.length && !window.confirm(`This also takes ${lost.map((s) => s.en).join(", ")} off the products using it. Continue?`)) return;
    save(() => saveScents(list), () => window.location.reload());
  };

  return (
    <form className="flex flex-col gap-5" onSubmit={submit}>
      <p className="m-0 text-muted">Add each scent once, then tick it in the products. Press Save before using “Add to products”.</p>
      <List title={`${list.length} scents`} items={list} onChange={setList} add="Add scent" empty={{ was: "", en: "", ar: "", gender: "" as ScentGender }}>
        {(s, change) => (
          <>
            <Field label="Scent (English)" value={s.en} onChange={(en) => change({ en })} />
            <Field label="Scent (Arabic)" value={s.ar} onChange={(ar) => change({ ar })} rtl />
            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              For
              <select value={s.gender} onChange={(e) => change({ gender: e.target.value as ScentGender })} className={`${input} font-normal`}>
                <option value="">Everyone (plain list)</option>
                <option value="women">Women</option>
                <option value="men">Men</option>
              </select>
            </label>
            {s.was && (
              <a href={`/admin/scents/products?scent=${encodeURIComponent(s.was)}`} className={`${linkButton} self-start`}>
                Add to products ({used[s.was] ?? 0})
              </a>
            )}
          </>
        )}
      </List>
      {bar}
    </form>
  );
}

export function ScentProducts({ scent, products }: {
  scent: string; products: { slug: string; name: string; group: string; has: boolean }[];
}) {
  const [chosen, setChosen] = useState(() => new Set(products.filter((p) => p.has).map((p) => p.slug)));
  const { save, bar } = useSave();
  const toggle = (slugs: string[], on: boolean) =>
    setChosen((cur) => {
      const next = new Set(cur);
      for (const slug of slugs) if (on) next.add(slug); else next.delete(slug);
      return next;
    });
  return (
    <form className="flex flex-col gap-5" onSubmit={(e) => { e.preventDefault(); save(() => setScentProducts(scent, [...chosen])); }}>
      {[...new Set(products.map((p) => p.group))].map((group) => {
        const list = products.filter((p) => p.group === group);
        const all = list.every((p) => chosen.has(p.slug));
        return (
          <fieldset key={group} className="m-0 flex flex-col rounded-[20px] border border-line p-4">
            <legend className="px-1 text-lg font-semibold">{group}</legend>
            <button type="button" className={`${linkButton} self-start`} onClick={() => toggle(list.map((p) => p.slug), !all)}>
              {all ? "Untick all" : "Tick all"}
            </button>
            {list.map((p) => (
              <Check key={p.slug} label={p.name} checked={chosen.has(p.slug)} onChange={(v) => toggle([p.slug], v)} />
            ))}
          </fieldset>
        );
      })}
      {bar}
    </form>
  );
}
