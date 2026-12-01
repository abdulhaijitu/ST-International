"use client";
import { FormEvent, useState } from "react";
import { Lang, t } from "@/lib/i18n";

export default function QuoteForm({ lang, item = "", compact = false }: { lang: Lang; item?: string; compact?: boolean }) {
  const [state, setState] = useState<"idle" | "sending" | "ok" | "err" | "missing">("idle");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
    if (!d.item?.trim() || !d.org?.trim() || !d.phone?.trim()) return setState("missing");
    setState("sending");
    try {
      const r = await fetch("/api/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...d, lang }) });
      if (!r.ok) throw new Error();
      form.reset();
      setState("ok");
    } catch { setState("err"); }
  }

  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor="q-item">{t(lang, "fItem")} *</label>
      <input id="q-item" name="item" defaultValue={item} required />
      <label htmlFor="q-org">{t(lang, "fOrg")} *</label>
      <input id="q-org" name="org" required autoComplete="organization" />
      <label htmlFor="q-phone">{t(lang, "fPhone")} *</label>
      <input id="q-phone" name="phone" inputMode="tel" placeholder="01XXXXXXXXX" required autoComplete="tel" />
      {!compact && <>
        <label htmlFor="q-email">{t(lang, "fEmail")}</label>
        <input id="q-email" name="email" type="email" autoComplete="email" />
        <label htmlFor="q-note">{t(lang, "fNote")}</label>
        <textarea id="q-note" name="note" rows={4} />
      </>}
      <button className="btn g" type="submit" disabled={state === "sending"}>{state === "sending" ? t(lang, "sending") : t(lang, "send")}</button>
      <div role="status" aria-live="polite" style={{ marginTop: 10, fontSize: 14, color: state === "ok" ? "var(--green)" : "var(--red)" }}>
        {state === "ok" && t(lang, "sent")}
        {state === "err" && t(lang, "sendErr")}
        {state === "missing" && t(lang, "required")}
      </div>
    </form>
  );
}
