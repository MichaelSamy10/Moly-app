"use client";

// Small form pieces shared by the dashboard's editors.
import { useState } from "react";
import { uploadPhoto } from "@/app/admin/content-actions";
import { button, input, linkButton } from "./ui";

export function Field({ label, value, onChange, rtl, type = "text", hint, multiline }: {
  label: string; value: string; onChange: (v: string) => void; rtl?: boolean; type?: string; hint?: string; multiline?: boolean;
}) {
  const props = {
    value,
    dir: rtl ? ("rtl" as const) : ("ltr" as const),
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value),
  };
  return (
    <label className="flex w-full flex-col gap-1.5 text-sm font-semibold">
      {label}
      {multiline ? (
        <textarea {...props} rows={5} className="w-full rounded-[20px] border border-field bg-input px-5 py-3 text-base font-normal text-ink" />
      ) : (
        <input {...props} type={type} className={`${input} font-normal`} />
      )}
      {hint && <span className="font-normal text-muted">{hint}</span>}
    </label>
  );
}

export function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-base">
      <input type="checkbox" className="h-5 w-5" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

// Shrinks a photo in the browser (longest side 1600px) so uploads are small and fast.
async function shrink(file: File): Promise<File> {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
  const make = (type: string) => new Promise<Blob | null>((done) => canvas.toBlob(done, type, 0.85));
  let blob = await make("image/webp");
  // Safari cannot write WebP: keep PNG (see-through logos) or use JPEG.
  if (blob?.type !== "image/webp") blob = await make(file.type === "image/png" ? "image/png" : "image/jpeg");
  if (!blob) throw new Error("no image");
  return new File([blob], "photo", { type: blob.type });
}

// One or many photos: thumbnails, move earlier, remove, and add from the phone.
export function Photos({ label, value, onChange, multiple, hint }: {
  label: string; value: string[]; onChange: (v: string[]) => void; multiple?: boolean; hint?: string;
}) {
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  const add = async (files: File[]) => {
    setError("");
    const added: string[] = [];
    for (const [i, file] of files.entries()) {
      setBusy(`Uploading ${i + 1} of ${files.length}…`);
      try {
        const form = new FormData();
        form.set("file", await shrink(file));
        const result = await uploadPhoto(form);
        if (result.url) added.push(result.url);
        else setError(result.error ?? "Upload failed.");
      } catch {
        setError("This photo could not be read or uploaded. Try a JPG or PNG.");
      }
    }
    if (added.length) onChange(multiple ? [...value, ...added] : [added[0]]);
    setBusy("");
  };

  return (
    <div className="flex flex-col items-start gap-2 text-sm font-semibold">
      {label}
      {hint && <span className="font-normal text-muted">{hint}</span>}
      <div className="flex flex-wrap gap-3">
        {value.map((src, i) => (
          <div key={src + i} className="flex w-24 flex-col items-center gap-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={`Photo ${i + 1}`} className="h-24 w-24 rounded-2xl border border-line object-cover" />
            <div className="flex gap-1">
              {multiple && i > 0 && (
                <button type="button" aria-label="Move earlier" className={linkButton}
                  onClick={() => onChange(value.map((v, j) => (j === i - 1 ? value[i] : j === i ? value[i - 1] : v)))}>
                  ←
                </button>
              )}
              <button type="button" aria-label="Remove photo" className={linkButton} onClick={() => onChange(value.filter((_, j) => j !== i))}>
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>
      <label className={linkButton}>
        {busy || (multiple ? "Add photos" : value.length ? "Change photo" : "Add photo")}
        <input type="file" accept="image/*" multiple={multiple} disabled={!!busy} className="sr-only"
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            e.target.value = "";
            if (files.length) add(files);
          }} />
      </label>
      {error && <p role="alert" className="m-0 font-normal text-sale">{error}</p>}
    </div>
  );
}

// A list of blocks (sizes, scents, links…) that can be added, moved up and removed.
export function List<T>({ title, items, onChange, empty, add, children }: {
  title: string; items: T[]; onChange: (v: T[]) => void; empty: T; add: string;
  children: (item: T, set: (patch: Partial<T>) => void) => React.ReactNode;
}) {
  return (
    <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
      <legend className="mb-2 p-0 text-lg font-semibold">{title}</legend>
      {items.map((item, i) => (
        <div key={i} className="flex flex-col gap-3 rounded-[20px] border border-line p-4">
          {children(item, (patch) => onChange(items.map((v, j) => (j === i ? { ...v, ...patch } : v))))}
          <div className="flex gap-2">
            {i > 0 && (
              <button type="button" className={linkButton}
                onClick={() => onChange(items.map((v, j) => (j === i - 1 ? items[i] : j === i ? items[i - 1] : v)))}>
                Move up
              </button>
            )}
            <button type="button" className={linkButton} onClick={() => onChange(items.filter((_, j) => j !== i))}>
              Remove
            </button>
          </div>
        </div>
      ))}
      <button type="button" className={`${linkButton} self-start`} onClick={() => onChange([...items, { ...empty }])}>
        {add}
      </button>
    </fieldset>
  );
}

// Save button with its message. `run` returns an error to show, or nothing.
export function useSave() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ error?: string; ok?: string }>({});
  const save = async (run: () => Promise<{ error?: string }>, done?: () => void) => {
    setBusy(true);
    setMessage({});
    try {
      const { error } = await run();
      if (error) setMessage({ error });
      else {
        setMessage({ ok: "Saved. The website is updated." });
        done?.();
      }
    } catch {
      setMessage({ error: "It could not be saved. Check your internet and try again." });
    }
    setBusy(false);
  };
  const bar = (
    <div className="flex flex-col items-start gap-2">
      <button type="submit" disabled={busy} className={button}>
        {busy ? "Saving…" : "Save"}
      </button>
      {message.error && <p role="alert" className="m-0 text-sale">{message.error}</p>}
      {message.ok && <p role="status" className="m-0 font-semibold text-accent">{message.ok}</p>}
    </div>
  );
  return { save, bar };
}
