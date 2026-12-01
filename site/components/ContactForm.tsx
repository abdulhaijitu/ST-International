"use client";
import { FormEvent, useState } from "react";
import { Lang, t } from "@/lib/i18n";

export default function ContactForm({ lang }: { lang: Lang }) {
  const [state, setState] = useState<"idle" | "sending" | "ok" | "err" | "missing">("idle");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
    if (!d.name?.trim() || !d.phone?.trim() || !d.message?.trim()) return setState("missing");
    setState("sending");
    try {
      const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...d, lang }) });
      if (!r.ok) throw new Error();
      form.reset();
      setState("ok");
    } catch { setState("err"); }
  }

  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor="c-name">{t(lang, "fName")} *</label>
      <input id="c-name" name="name" required autoComplete="name" />
      <label htmlFor="c-phone">{t(lang, "fPhone")} *</label>
      <input id="c-phone" name="phone" inputMode="tel" placeholder="01XXXXXXXXX" required autoComplete="tel" />
      <label htmlFor="c-email">{t(lang, "fEmail")}</label>
      <input id="c-email" name="email" type="email" autoComplete="email" />
      <label htmlFor="c-msg">{t(lang, "fMsg")} *</label>
      <textarea id="c-msg" name="message" rows={5} required />
      <button className="btn g" type="submit" disabled={state === "sending"}>{state === "sending" ? t(lang, "sending") : t(lang, "send").replace(/quote request|কোটেশন/, lang === "en" ? "message" : "বার্তা")}</button>
      <div role="status" aria-live="polite" style={{ marginTop: 10, fontSize: 14, color: state === "ok" ? "var(--green)" : "var(--red)" }}>
        {state === "ok" && t(lang, "msgSent")}
        {state === "err" && t(lang, "sendErr")}
        {state === "missing" && t(lang, "required")}
      </div>
    </form>
  );
}
