import { requirePerm } from "@/lib/admin";
import { userCreateAction, userPasswordAction, userUpdateAction } from "@/lib/admin-actions";
import { MIN_PASSWORD, listUsers } from "@/lib/admin-users";
import { PERMS, ROLES, ROLE_KEYS, type Perm } from "@/lib/roles";
import PasswordInput from "@/components/PasswordInput";

const OK: Record<string, string> = { added: "Login added.", saved: "Saved.", password: "Password changed. That person has been signed out everywhere." };

export default async function Users({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const me = await requirePerm("users.manage");
  const sp = await searchParams;
  const users = listUsers();
  const perms = Object.keys(PERMS) as Perm[];
  return (
    <>
      <h1>Users &amp; roles</h1>
      {sp.ok && OK[sp.ok] && <p className="msg ok" role="status">{OK[sp.ok]}</p>}
      {sp.error && <p className="msg err" role="alert">{sp.error}</p>}

      <h2>Staff logins</h2>
      <table className="t"><thead><tr><th>Email</th><th>Name</th><th>Role</th><th>Can sign in</th><th /><th>New password</th></tr></thead><tbody>
        {users.map((u) => (
          <tr key={u.id}>
            <td>{u.email}{u.id === me.id && <div className="muted">you</div>}</td>
            <td><input form={`u${u.id}`} name="name" defaultValue={u.name} aria-label={`Name for ${u.email}`} maxLength={120} /></td>
            <td><select form={`u${u.id}`} name="role" defaultValue={u.role} aria-label={`Role for ${u.email}`}>{ROLE_KEYS.map((r) => <option key={r} value={r}>{ROLES[r].label}</option>)}</select></td>
            <td><input form={`u${u.id}`} type="checkbox" name="active" defaultChecked={!!u.active} aria-label={`${u.email} can sign in`} /></td>
            <td><form id={`u${u.id}`} action={userUpdateAction}><input type="hidden" name="id" value={u.id} /><button type="submit" className="ghost">Save</button></form></td>
            <td>
              <form action={userPasswordAction} className="row">
                <input type="hidden" name="id" value={u.id} />
                <PasswordInput name="password" minLength={MIN_PASSWORD} required autoComplete="new-password" aria-label={`New password for ${u.email}`} placeholder={`${MIN_PASSWORD}+ characters`} />
                <button type="submit" className="ghost">Set</button>
              </form>
            </td>
          </tr>
        ))}
      </tbody></table>

      <h2>Add a login</h2>
      <form action={userCreateAction} className="box">
        <div className="grid2">
          <div>
            <label htmlFor="email">Email *</label><input id="email" name="email" type="email" required autoComplete="off" />
            <label htmlFor="name">Name</label><input id="name" name="name" maxLength={120} />
          </div>
          <div>
            <label htmlFor="role">Role *</label><select id="role" name="role" defaultValue="sales">{ROLE_KEYS.map((r) => <option key={r} value={r}>{ROLES[r].label}</option>)}</select>
            <label htmlFor="password">Password * (at least {MIN_PASSWORD} characters)</label><PasswordInput id="password" name="password" minLength={MIN_PASSWORD} required autoComplete="new-password" />
          </div>
        </div>
        <p><button type="submit">Add login</button></p>
        <p className="muted">Give the password to that person privately. They cannot change it themselves yet, so set a new one here when needed.</p>
      </form>

      <h2>What each role can do</h2>
      <table className="t"><thead><tr><th>Permission</th>{ROLE_KEYS.map((r) => <th key={r}>{ROLES[r].label}</th>)}</tr></thead><tbody>
        {perms.map((p) => <tr key={p}><td>{PERMS[p]}</td>{ROLE_KEYS.map((r) => <td key={r}>{(ROLES[r].perms as readonly Perm[]).includes(p) ? "✓" : <span className="muted">–</span>}</td>)}</tr>)}
      </tbody></table>
      <ul className="muted">{ROLE_KEYS.map((r) => <li key={r}><b>{ROLES[r].label}:</b> {ROLES[r].about}</li>)}</ul>
    </>
  );
}
