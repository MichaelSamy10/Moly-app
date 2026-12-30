"use client";

import { useState } from "react";
import { saveScents, setScentProducts } from "@/app/admin/content-actions";
import type { ScentGender } from "@/lib/content";
import { scentKey, type LibraryScent } from "@/lib/scents";
import { Check, Field, useSave } from "./fields";
import { button, input, linkButton } from "./ui";

type Row = LibraryScent & { was: string };
type Save = (next: Row[]) => Promise<boolean>;

const groups = [
  { gender: "women", title: "Women", other: "men" },
  { gender: "men", title: "Men", other: "women" },
  { gender: "", title: "Everyone", other: "women" },
] as const;

// Two lists. Every change (add, rename, move, remove) is saved straight away.
export function ScentsForm({ scents, used }: { scents: LibraryScent[]; used: Record<string, number> }) {
  const [list, setList] = useState<Row[]>(() => scents.map((s) => ({ ...s, was: scentKey(s) })));
  const [counts, setCounts] = useState(used);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ error?: string; ok?: string }>({});

  const save: Save = async (next) => {
    setBusy(true);
    setMessage({});
    let error: string | undefined;
    try {
      ({ error } = await saveScents(next));
    } catch {
      error = "It could not be saved. Check your internet and try again.";
    }
    setBusy(false);
    if (error) {
      setMessage({ error });
      return false;
    }
    setCounts((old) => Object.fromEntries(next.map((s) => [scentKey(s), old[s.was] ?? 0])));
    setList(next.map((s) => ({ ...s, en: s.en.trim(), ar: s.ar.trim(), was: scentKey(s) })));
    setMessage({ ok: "Saved. The website is updated." });
    return true;
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Stays in view, so the result shows wherever you are in the list. */}
      <p role="status" className={`sticky top-2 z-1 m-0 rounded-full bg-surface px-4 py-2 text-sm font-semibold empty:hidden ${message.error ? "text-sale" : "text-accent"}`}>
        {busy ? "Saving…" : message.error || message.ok}
      </p>
      {groups.map(({ gender, title, other }) => {
        const rows = list.filter((s) => s.gender === gender);
        // "Everyone" only shows if a scent was made without a group.
        if (!gender && !rows.length) return null;
        return (
          <section key={gender} className="flex flex-col gap-2">
            <h2 className="m-0 text-lg font-semibold">
              {title} ({rows.length})
            </h2>
            {gender && <AddScent title={title} busy={busy} onAdd={(en, ar) => save([...list, { was: "", en, ar, gender }])} />}
            {rows.map((s) => (
              <ScentRow key={s.was} scent={s} count={counts[s.was] ?? 0} busy={busy} other={other}
                onSave={(patch) => save(list.map((x) => (x === s ? { ...x, ...patch } : x)))}
                onRemove={() => {
                  const uses = counts[s.was] ?? 0;
                  if (window.confirm(uses ? `Remove ${s.en}? It is also taken off ${uses} products.` : `Remove ${s.en}?`))
                    save(list.filter((x) => x !== s));
                }} />
            ))}
          </section>
        );
      })}
    </div>
  );
}

function AddScent({ title, busy, onAdd }: { title: string; busy: boolean; onAdd: (en: string, ar: string) => Promise<boolean> }) {
  const [en, setEn] = useState("");
  const [ar, setAr] = useState("");
  return (
    <form
      className="flex flex-col gap-2 rounded-[20px] border border-line p-3"
      onSubmit={async (e) => {
        e.preventDefault();
        if (en.trim() && (await onAdd(en, ar))) {
          setEn("");
          setAr("");
        }
      }}
    >
      <div className="flex gap-2">
        <input aria-label={`New scent for ${title}`} placeholder="New scent name" value={en} onChange={(e) => setEn(e.target.value)} className={input} />
        <button type="submit" disabled={busy || !en.trim()} className={`${button} flex-none`}>Add</button>
      </div>
      <input aria-label={`Arabic name of the new scent for ${title}`} placeholder="Arabic name (optional)" dir="rtl" value={ar} onChange={(e) => setAr(e.target.value)} className={input} />
    </form>
  );
}

function ScentRow({ scent, count, busy, other, onSave, onRemove }: {
  scent: Row; count: number; busy: boolean; other: ScentGender; onSave: (patch: Partial<Row>) => Promise<boolean>; onRemove: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [en, setEn] = useState(scent.en);
  const [ar, setAr] = useState(scent.ar);
  return (
    <div data-scent={scent.en} className="flex flex-col gap-3 rounded-[20px] bg-surface px-4 py-2">
      <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)}
        className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 border-0 bg-transparent p-0 text-left text-base text-ink">
        <span className="font-semibold">{scent.en}</span>
        <span className="flex-none text-sm text-muted">{count} {count === 1 ? "product" : "products"} {open ? "▴" : "▾"}</span>
      </button>
      {open && (
        <form className="flex flex-col gap-3 pb-2" onSubmit={async (e) => { e.preventDefault(); if (await onSave({ en, ar })) setOpen(false); }}>
          <Field label="Name (English)" value={en} onChange={setEn} />
          <Field label="Name (Arabic)" value={ar} onChange={setAr} rtl />
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={busy} className={linkButton}>Save name</button>
            <a href={`/admin/scents/products?scent=${encodeURIComponent(scent.was)}`} className={linkButton}>Add to products</a>
            <button type="button" disabled={busy} className={linkButton} onClick={() => onSave({ gender: other })}>
              Move to {other === "men" ? "Men" : "Women"}
            </button>
            <button type="button" disabled={busy} className={linkButton} onClick={onRemove}>Remove</button>
          </div>
        </form>
      )}
    </div>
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
