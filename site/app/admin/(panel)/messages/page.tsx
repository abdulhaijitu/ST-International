import { LEAD_STATUSES, listMessages, requirePerm } from "@/lib/admin";
import { can } from "@/lib/roles";
import { leadStatusAction } from "@/lib/admin-actions";

export default async function Messages() {
  const me = await requirePerm("leads.view");
  const manage = can(me.role, "leads.manage");
  const rows = listMessages();
  return (
    <>
      <h1>Messages</h1>
      {rows.length === 0 ? <p className="muted">No messages yet.</p> : (
        <table className="t"><thead><tr><th>Date (UTC)</th><th>From</th><th>Message</th><th>Status</th></tr></thead><tbody>
          {rows.map((m) => (
            <tr key={m.id}>
              <td>{m.created_at}</td>
              <td>{m.name}<div><a href={`tel:${m.phone}`}>{m.phone}</a></div>{m.email && <div><a href={`mailto:${m.email}`}>{m.email}</a></div>}</td>
              <td style={{ whiteSpace: "pre-wrap" }}>{m.message}</td>
              <td>
                {!manage ? <span className={`pill ${m.status}`}>{m.status}</span> :
                <form action={leadStatusAction} className="row">
                  <input type="hidden" name="table" value="messages" /><input type="hidden" name="id" value={m.id} />
                  <select name="status" defaultValue={m.status} aria-label="Status">{LEAD_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
                  <button type="submit" className="ghost">Save</button>
                </form>}
              </td>
            </tr>
          ))}
        </tbody></table>
      )}
    </>
  );
}
