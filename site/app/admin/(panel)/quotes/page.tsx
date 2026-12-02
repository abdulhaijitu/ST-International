import Link from "next/link";
import { LEAD_STATUSES, listQuotes, requirePerm } from "@/lib/admin";
import { leadStatusAction } from "@/lib/admin-actions";
import { can } from "@/lib/roles";

export default async function Quotes({ searchParams }: { searchParams: Promise<{ added?: string }> }) {
  const me = await requirePerm("leads.view");
  const { added } = await searchParams;
  const manage = can(me.role, "leads.manage");
  const rows = listQuotes();
  return (
    <>
      <h1>Quote requests</h1>
      {added && <p className="msg ok" role="status">Quote request added.</p>}
      {manage && <div className="bar"><Link href="/admin/quotes/new" className="btn">+ New quote request</Link></div>}
      {rows.length === 0 ? <p className="muted">No quote requests yet.</p> : (
        <table className="t"><thead><tr><th>Date (UTC)</th><th>What they need</th><th>From</th><th>Contact</th><th>Status</th></tr></thead><tbody>
          {rows.map((q) => (
            <tr key={q.id}>
              <td>{q.created_at}{q.source === "admin" && <div className="muted">added by staff{q.created_by ? `: ${q.created_by}` : ""}</div>}</td>
              <td>{q.item}{q.note && <div className="muted" style={{ whiteSpace: "pre-wrap" }}>{q.note}</div>}</td>
              <td>{q.org}</td>
              <td><a href={`tel:${q.phone}`}>{q.phone}</a>{q.email && <div><a href={`mailto:${q.email}`}>{q.email}</a></div>}</td>
              <td>
                {!manage ? <span className={`pill ${q.status}`}>{q.status}</span> : (
                  <form action={leadStatusAction} className="row">
                    <input type="hidden" name="table" value="quotes" /><input type="hidden" name="id" value={q.id} />
                    <select name="status" defaultValue={q.status} aria-label="Status">{LEAD_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
                    <button type="submit" className="ghost">Save</button>
                  </form>
                )}
              </td>
            </tr>
          ))}
        </tbody></table>
      )}
    </>
  );
}
