import { LEAD_STATUSES, listQuotes } from "@/lib/admin";
import { leadStatusAction } from "@/lib/admin-actions";

export default function Quotes() {
  const rows = listQuotes();
  return (
    <>
      <h1>Quote requests</h1>
      {rows.length === 0 ? <p className="muted">No quote requests yet.</p> : (
        <table className="t"><thead><tr><th>Date (UTC)</th><th>What they need</th><th>From</th><th>Contact</th><th>Status</th></tr></thead><tbody>
          {rows.map((q) => (
            <tr key={q.id}>
              <td>{q.created_at}</td>
              <td>{q.item}{q.note && <div className="muted">{q.note}</div>}</td>
              <td>{q.org}</td>
              <td><a href={`tel:${q.phone}`}>{q.phone}</a>{q.email && <div><a href={`mailto:${q.email}`}>{q.email}</a></div>}</td>
              <td>
                <form action={leadStatusAction} className="row">
                  <input type="hidden" name="table" value="quotes" /><input type="hidden" name="id" value={q.id} />
                  <select name="status" defaultValue={q.status} aria-label="Status">{LEAD_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
                  <button type="submit" className="ghost">Save</button>
                </form>
              </td>
            </tr>
          ))}
        </tbody></table>
      )}
    </>
  );
}
