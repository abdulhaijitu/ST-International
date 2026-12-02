import Link from "next/link";
import { LEAD_STATUSES, requirePerm } from "@/lib/admin";
import { manualQuoteAction } from "@/lib/admin-actions";

export default async function NewQuote({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requirePerm("leads.manage");
  const { error } = await searchParams;
  return (
    <>
      <p><Link href="/admin/quotes">← Quote requests</Link></p>
      <h1>New quote request</h1>
      <p className="muted">For requests that came by phone, WhatsApp, email or a visit. No alert is sent for requests you add here.</p>
      {error && <p className="msg err" role="alert">{error}</p>}
      <form action={manualQuoteAction} className="box">
        <label htmlFor="item">What they need *</label><input id="item" name="item" required maxLength={500} placeholder="e.g. Digital autoclave 50 L, 2 pcs" />
        <div className="grid2">
          <div>
            <label htmlFor="org">Customer or institution *</label><input id="org" name="org" required maxLength={200} />
            <label htmlFor="phone">Phone *</label><input id="phone" name="phone" required inputMode="tel" maxLength={40} />
          </div>
          <div>
            <label htmlFor="email">Email</label><input id="email" name="email" type="email" maxLength={200} />
            <label htmlFor="status">Status</label><select id="status" name="status" defaultValue="new">{LEAD_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
          </div>
        </div>
        <label htmlFor="note">Details</label><textarea id="note" name="note" maxLength={3000} />
        <p><button type="submit">Save quote request</button></p>
      </form>
    </>
  );
}
