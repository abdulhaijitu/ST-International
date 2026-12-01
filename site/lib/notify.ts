import nodemailer from "nodemailer";
import { db } from "./db";
import { SITE } from "./data";

// Owner alerts. Each channel is switched on by environment variables (see .env.example).
// A failing channel never blocks or breaks an order: the attempt is written to the `notifications`
// table so the admin can see what was sent and what failed.
export type AlertKind = "order" | "quote" | "message" | "test";

const env = (k: string) => (process.env[k] ?? "").trim();
const TELEGRAM_BASE = () => env("ALERT_TELEGRAM_API_BASE") || "https://api.telegram.org";

export function channels() {
  return {
    telegram: !!(env("ALERT_TELEGRAM_BOT_TOKEN") && env("ALERT_TELEGRAM_CHAT_ID")),
    email: !!(env("ALERT_SMTP_URL") && env("ALERT_EMAIL_FROM") && env("ALERT_EMAIL_TO")),
    webhook: !!env("ALERT_WEBHOOK_URL"),
  };
}
export const anyChannel = () => Object.values(channels()).some(Boolean);

// remove anything secret-looking before an error text is stored or shown
const clean = (msg: string) =>
  msg.replace(/bot[0-9]+:[A-Za-z0-9_-]+/g, "bot***").replace(/(smtps?:\/\/)[^@\s]+@/gi, "$1***@").replace(/https?:\/\/[^\s]*(token|key|secret)[^\s]*/gi, "[url hidden]").slice(0, 300);

const log = (kind: string, channel: string, ok: boolean, error = "") =>
  db().prepare("INSERT INTO notifications (kind, channel, ok, error) VALUES (?,?,?,?)").run(kind, channel, ok ? 1 : 0, error);

// Stops a flood (for example someone spamming the public forms) from flooding the owner's phone too.
const THROTTLE = 20; // alerts of one kind per 10 minutes
function throttled(kind: string) {
  // alerts sent in the last 10 minutes = the busiest single channel's count (each alert goes to every channel once)
  const n = (db().prepare("SELECT COALESCE(MAX(c), 0) n FROM (SELECT COUNT(*) c FROM notifications WHERE kind = ? AND ok = 1 AND created_at > datetime('now','-10 minutes') GROUP BY channel)").get(kind) as { n: number }).n;
  return n >= THROTTLE;
}

async function withTimeout<T>(p: (signal: AbortSignal) => Promise<T>, ms = 8000): Promise<T> {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms);
  try { return await p(c.signal); } finally { clearTimeout(t); }
}

export async function notify(kind: AlertKind, title: string, lines: string[], path?: string) {
  try {
    const ch = channels();
    if (!Object.values(ch).some(Boolean)) return;
    if (kind !== "test" && throttled(kind)) { log(kind, "all", false, "throttled: too many alerts in 10 minutes"); return; }
    const link = path ? `${SITE}${path}` : "";
    const text = [title, ...lines, link].filter(Boolean).join("\n");

    const jobs: Promise<void>[] = [];
    if (ch.telegram) jobs.push((async () => {
      try {
        await withTimeout(async (signal) => {
          const r = await fetch(`${TELEGRAM_BASE()}/bot${env("ALERT_TELEGRAM_BOT_TOKEN")}/sendMessage`, {
            method: "POST", headers: { "Content-Type": "application/json" }, signal,
            body: JSON.stringify({ chat_id: env("ALERT_TELEGRAM_CHAT_ID"), text, disable_web_page_preview: true }),
          });
          if (!r.ok) throw new Error(`Telegram answered ${r.status}`);
        });
        log(kind, "telegram", true);
      } catch (e) { log(kind, "telegram", false, clean((e as Error).message)); }
    })());
    if (ch.webhook) jobs.push((async () => {
      try {
        await withTimeout(async (signal) => {
          const r = await fetch(env("ALERT_WEBHOOK_URL"), { method: "POST", headers: { "Content-Type": "application/json" }, signal, body: JSON.stringify({ kind, title, text, link, at: new Date().toISOString() }) });
          if (!r.ok) throw new Error(`Webhook answered ${r.status}`);
        });
        log(kind, "webhook", true);
      } catch (e) { log(kind, "webhook", false, clean((e as Error).message)); }
    })());
    if (ch.email) jobs.push((async () => {
      try {
        const tr = nodemailer.createTransport(env("ALERT_SMTP_URL"));
        await Promise.race([
          tr.sendMail({ from: env("ALERT_EMAIL_FROM"), to: env("ALERT_EMAIL_TO"), subject: `[ST International] ${title}`, text }),
          new Promise((_, rej) => setTimeout(() => rej(new Error("Email timed out")), 10000)),
        ]);
        log(kind, "email", true);
      } catch (e) { log(kind, "email", false, clean((e as Error).message)); }
    })());
    await Promise.all(jobs);
  } catch { /* alerts must never break the request */ }
}

// ---------- ready-made messages ----------
const taka = (n: number) => "৳" + n.toLocaleString("en-US");

export async function alertOrder(orderNo: string) {
  const o = db().prepare("SELECT id, name, phone, district, subtotal FROM orders WHERE order_no = ?").get(orderNo) as { id: number; name: string; phone: string; district: string; subtotal: number } | undefined;
  if (!o) return;
  const items = db().prepare("SELECT name, qty FROM order_items WHERE order_id = ?").all(o.id) as { name: string; qty: number }[];
  await notify("order", `🛒 New order ${orderNo}`, [
    `${taka(o.subtotal)} · cash on delivery`,
    `${o.name} · ${o.phone} · ${o.district}`,
    items.map((i) => `• ${i.name} × ${i.qty}`).join("\n"),
    "Call to confirm and agree the delivery charge.",
  ], `/admin/orders/${o.id}`);
}
export async function alertQuote(q: { item: string; org: string; phone: string }) {
  await notify("quote", "📄 New quote request", [`${q.item}`, `${q.org} · ${q.phone}`], "/admin/quotes");
}
export async function alertMessage(m: { name: string; phone: string; message: string }) {
  await notify("message", "✉️ New message", [`${m.name} · ${m.phone}`, m.message.slice(0, 300)], "/admin/messages");
}

export function recentNotifications(limit = 30) {
  return db().prepare("SELECT id, kind, channel, ok, error, created_at FROM notifications ORDER BY id DESC LIMIT ?").all(limit) as { id: number; kind: string; channel: string; ok: number; error: string; created_at: string }[];
}
