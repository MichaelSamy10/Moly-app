"use client";

import { useState } from "react";
import { saveCategories } from "@/app/admin/content-actions";
import type { Category } from "@/lib/content";
import { Field, List, useSave } from "./fields";

export function CategoriesForm({ categories }: { categories: Category[] }) {
  const [list, setList] = useState(categories);
  const { save, bar } = useSave();
  return (
    <form className="flex flex-col gap-5" onSubmit={(e) => { e.preventDefault(); save(() => saveCategories(list)); }}>
      <List title="Categories (in button order)" items={list} onChange={setList} add="Add category" empty={{ slug: "", label: "", labelAr: "" }}>
        {(c, change) => (
          <>
            <Field label="Name (English)" value={c.label} onChange={(label) => change({ label })} />
            <Field label="Name (Arabic)" value={c.labelAr} onChange={(labelAr) => change({ labelAr })} rtl />
          </>
        )}
      </List>
      {bar}
    </form>
  );
}
