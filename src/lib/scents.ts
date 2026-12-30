// The scent list kept in the dashboard. Products hold their own copy of each scent they
// use (with its own "sold out"); renaming or removing a scent updates those copies.
import type { Scent, ScentGender } from "./content";

export type LibraryScent = { en: string; ar: string; gender: ScentGender };

// Two scents are the same when the name (any capitals) and the women/men group match.
export const scentKey = (s: LibraryScent) => `${(s.en || s.ar).trim().toLowerCase()}|${s.gender}`;

// Spellings fixed when the list is first made from the products.
const fixName = (name: string) => name.replace(/straweberry/i, "Strawberry").replace(/^[a-z]/, (c) => c.toUpperCase());
const capitals = (name: string) => (name.match(/(^|\s)[A-Z]/g) ?? []).length;

// The first list: every scent the products already use, each once, with the
// best-capitalised spelling.
export function buildLibrary(products: { scents: Scent[] }[]): LibraryScent[] {
  const found = new Map<string, LibraryScent>();
  for (const { en, ar, gender } of products.flatMap((p) => p.scents)) {
    const s = { en: fixName(en), ar, gender };
    const old = found.get(scentKey(s));
    if (!old) found.set(scentKey(s), s);
    else found.set(scentKey(s), { ...old, en: capitals(s.en) > capitals(old.en) ? s.en : old.en, ar: old.ar || s.ar });
  }
  return [...found.values()].sort((a, b) => a.gender.localeCompare(b.gender) || (a.en || a.ar).localeCompare(b.en || b.ar));
}

// A product's scents rewritten: `change` returns the new scent, or null to remove it.
// A scent that ends up listed twice is kept once.
export function mapScents(scents: Scent[], change: (s: Scent) => Scent | null): Scent[] {
  const seen = new Set<string>();
  return scents.flatMap((s) => {
    const next = change(s);
    if (!next || seen.has(scentKey(next))) return [];
    seen.add(scentKey(next));
    return [next];
  });
}

export const spelledLike = (library: LibraryScent[]) => {
  const byKey = new Map(library.map((l) => [scentKey(l), l]));
  return (s: Scent): Scent => {
    const l = byKey.get(scentKey({ ...s, en: fixName(s.en) }));
    return l ? { ...s, en: l.en, ar: l.ar || s.ar } : s;
  };
};
