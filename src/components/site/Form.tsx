"use client";

import Link from "next/link";
import { useState } from "react";
import { store } from "@/lib/config";

export type Field =
  | { name: string; label: string; type?: "text" | "email" | "tel" | "date" | "number"; required?: boolean; placeholder?: string; half?: boolean }
  | { name: string; label: string; type: "select"; options: string[]; required?: boolean; half?: boolean }
  | { name: string; label: string; type: "choice"; options: { value: string; hint?: string }[] }
  | { name: string; label: string; type: "textarea"; required?: boolean; placeholder?: string };

// Generic site form. name / email / message map to the inbox's standard fields;
// everything else is sent as labelled extra fields.
export default function Form({
  form,
  fields,
  submitLabel,
  initial = {},
  tags,
  note = true,
}: {
  form: string;
  fields: Field[];
  submitLabel: string;
  initial?: Record<string, string>;
  tags?: string;
  note?: boolean;
}) {
  const [values, setValues] = useState<Record<string, string>>(initial);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [err, setErr] = useState("");
  const set = (k: string, v: string) => setValues((o) => ({ ...o, [k]: v }));

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setState("sending");
    setErr("");
    const { name = "", email = "", message = "", website = "", ...rest } = values;
    try {
      const r = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ form, name, email, message, website, tags, fields: rest }),
      });
      const j = await r.json().catch(() => ({}));
      if (j.ok) setState("sent");
      else { setErr(j.error || "Something went wrong."); setState("error"); }
    } catch {
      setErr("Something went wrong.");
      setState("error");
    }
  };

  if (state === "sent") {
    return (
      <div className="panel text-center">
        <p className="pop-in text-5xl">🏁</p>
        <h3 className="mt-3 font-display text-4xl uppercase">Got it, thanks!</h3>
        <p className="mt-2 text-white/65">We reply within one business day. Have artwork? Email it to <a className="text-accent underline" href={`mailto:${store.contact.email}`}>{store.contact.email}</a>.</p>
      </div>
    );
  }

  const mailto = `mailto:${store.contact.email}?subject=${encodeURIComponent(form)}&body=${encodeURIComponent(
    Object.entries(values).filter(([k, v]) => v && k !== "website").map(([k, v]) => `${k}: ${v}`).join("\n"),
  )}`;

  return (
    <form onSubmit={submit} className="panel grid gap-4 sm:grid-cols-2">
      {fields.map((f) => {
        const full = !("half" in f && f.half);
        const cls = full ? "sm:col-span-2" : "";
        const label = <span className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-white/55">{f.label}</span>;
        if (f.type === "textarea")
          return (
            <label key={f.name} className={cls}>{label}
              <textarea required={f.required} rows={5} value={values[f.name] ?? ""} placeholder={f.placeholder} onChange={(e) => set(f.name, e.target.value)} className="field w-full" />
            </label>
          );
        if (f.type === "select")
          return (
            <label key={f.name} className={cls}>{label}
              <select required={f.required} value={values[f.name] ?? ""} onChange={(e) => set(f.name, e.target.value)} className="field w-full">
                <option value="">Choose…</option>
                {f.options.map((o) => <option key={o}>{o}</option>)}
              </select>
            </label>
          );
        if (f.type === "choice")
          return (
            <fieldset key={f.name} className="sm:col-span-2">
              <legend className="mb-2 text-xs font-semibold uppercase tracking-widest text-white/55">{f.label}</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {f.options.map((o) => (
                  <button type="button" key={o.value} onClick={() => set(f.name, o.value)} className={`rounded-2xl border p-4 text-left transition ${values[f.name] === o.value ? "border-accent bg-accent/[0.07]" : "border-white/10 hover:border-white/30"}`}>
                    <span className="block font-semibold">{o.value}</span>
                    {o.hint && <span className="block text-sm text-white/50">{o.hint}</span>}
                  </button>
                ))}
              </div>
            </fieldset>
          );
        return (
          <label key={f.name} className={cls}>{label}
            <input type={f.type ?? "text"} required={f.required} value={values[f.name] ?? ""} placeholder={"placeholder" in f ? f.placeholder : undefined} onChange={(e) => set(f.name, e.target.value)} className="field w-full" />
          </label>
        );
      })}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" value={values.website ?? ""} onChange={(e) => set("website", e.target.value)} />
      {note && <p className="text-xs text-white/45 sm:col-span-2">Have artwork? Send the form, then email it to {store.contact.email}, or upload it in the <Link href="/customize" className="text-accent underline">design studio</Link>.</p>}
      {state === "error" && (
        <div className="rounded-2xl bg-red-500/15 p-4 text-sm text-red-100 sm:col-span-2">
          {err} You can still reach us directly: <a className="underline" href={mailto}>email {store.contact.email}</a> or call <a className="underline" href={store.contact.phoneHref}>{store.contact.phone}</a>.
        </div>
      )}
      <button disabled={state === "sending"} className="btn-primary justify-center text-base disabled:opacity-60 sm:col-span-2">
        {state === "sending" ? "Sending…" : submitLabel}
      </button>
    </form>
  );
}
