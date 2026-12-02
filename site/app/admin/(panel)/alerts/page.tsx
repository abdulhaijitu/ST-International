import { channels, recentNotifications } from "@/lib/notify";
import { testAlertAction } from "@/lib/admin-actions";
import { requirePerm } from "@/lib/admin";

export default async function Alerts({ searchParams }: { searchParams: Promise<{ sent?: string }> }) {
  await requirePerm("alerts.manage");
  const { sent } = await searchParams;
  const ch = channels();
  const rows = recentNotifications(30);
  const list: [string, boolean, string][] = [
    ["Telegram", ch.telegram, "ALERT_TELEGRAM_BOT_TOKEN and ALERT_TELEGRAM_CHAT_ID"],
    ["Email", ch.email, "ALERT_SMTP_URL, ALERT_EMAIL_FROM and ALERT_EMAIL_TO"],
    ["Webhook (for WhatsApp services, Zapier, Make)", ch.webhook, "ALERT_WEBHOOK_URL"],
  ];
  const any = list.some((l) => l[1]);
  return (
    <>
      <h1>Order alerts</h1>
      <p className="muted">When a new order, quote request or message arrives, a short message is sent to every channel below that is set up. Secrets are kept in the server settings file (.env.local) and are never shown here.</p>
      {sent && <p className="msg ok" role="status">Test alert sent. Check your phone or inbox, and the log below for any error.</p>}
      <table className="t"><thead><tr><th>Channel</th><th>Status</th><th>Settings it needs</th></tr></thead><tbody>
        {list.map(([name, on, need]) => <tr key={name}><td>{name}</td><td><span className={`pill ${on ? "" : "off"}`}>{on ? "set up" : "not set up"}</span></td><td className="muted">{need}</td></tr>)}
      </tbody></table>
      <form action={testAlertAction} style={{ margin: "16px 0" }}>
        <button type="submit" disabled={!any}>Send a test alert</button>
        {!any && <span className="muted"> Set up at least one channel first (see the steps in site/.env.example).</span>}
      </form>
      <h2>Recent alerts</h2>
      {rows.length === 0 ? <p className="muted">Nothing sent yet.</p> : (
        <table className="t"><thead><tr><th>Time (UTC)</th><th>About</th><th>Channel</th><th>Result</th></tr></thead><tbody>
          {rows.map((r) => <tr key={r.id}><td>{r.created_at}</td><td>{r.kind}</td><td>{r.channel}</td><td>{r.ok ? <span className="pill">sent</span> : <><span className="pill cancelled">failed</span> <span className="muted">{r.error}</span></>}</td></tr>)}
        </tbody></table>
      )}
    </>
  );
}
