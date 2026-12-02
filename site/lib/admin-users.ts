import { db, tx } from "./db";
import { hashPassword } from "./admin";
import { isRole } from "./roles";

export type UserRow = { id: number; email: string; name: string; role: string; active: number; created_at: string };
type Result = { ok: true } | { ok: false; error: string };

export const MIN_PASSWORD = 10;
export const listUsers = () => db().prepare("SELECT id,email,name,role,active,created_at FROM admin_users ORDER BY id").all() as UserRow[];

export function createUser(input: { email: string; name: string; role: string; password: string }): Result {
  const email = input.email.trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { ok: false, error: "Enter a valid email address." };
  if (!isRole(input.role)) return { ok: false, error: "Choose a role." };
  if (input.password.length < MIN_PASSWORD) return { ok: false, error: `The password must be at least ${MIN_PASSWORD} characters.` };
  try {
    db().prepare("INSERT INTO admin_users (email,name,role,active,pass_hash) VALUES (?,?,?,1,?)").run(email, input.name.trim().slice(0, 120), input.role, hashPassword(input.password));
    return { ok: true };
  } catch (e) {
    if (String((e as Error).message).includes("UNIQUE")) return { ok: false, error: "That email already has a login." };
    throw e;
  }
}

// The panel must always keep one working owner, and nobody can switch off their own login by mistake.
export function updateUser(id: number, input: { name: string; role: string; active: boolean }, actingId: number): Result {
  if (!isRole(input.role)) return { ok: false, error: "Choose a role." };
  return tx((d) => {
    const u = d.prepare("SELECT id, role, active FROM admin_users WHERE id = ?").get(id) as { id: number; role: string; active: number } | undefined;
    if (!u) return { ok: false, error: "That login no longer exists." } as const;
    if (id === actingId && !input.active) return { ok: false, error: "You cannot switch off your own login." } as const;
    if (id === actingId && input.role !== "owner") return { ok: false, error: "You cannot remove your own owner role. Ask another owner to change it." } as const;
    const losesOwner = u.role === "owner" && u.active === 1 && (input.role !== "owner" || !input.active);
    if (losesOwner) {
      const owners = (d.prepare("SELECT COUNT(*) n FROM admin_users WHERE role = 'owner' AND active = 1").get() as { n: number }).n;
      if (owners <= 1) return { ok: false, error: "This is the only active owner. Make someone else an owner first." } as const;
    }
    d.prepare("UPDATE admin_users SET name = ?, role = ?, active = ? WHERE id = ?").run(input.name.trim().slice(0, 120), input.role, input.active ? 1 : 0, id);
    if (!input.active) d.prepare("DELETE FROM admin_sessions WHERE user_id = ?").run(id); // signed out at once
    return { ok: true } as const;
  });
}

// Setting a new password signs that person out everywhere.
export function setUserPassword(id: number, password: string): Result {
  if (password.length < MIN_PASSWORD) return { ok: false, error: `The password must be at least ${MIN_PASSWORD} characters.` };
  return tx((d) => {
    const r = d.prepare("UPDATE admin_users SET pass_hash = ? WHERE id = ?").run(hashPassword(password), id);
    if (!r.changes) return { ok: false, error: "That login no longer exists." } as const;
    d.prepare("DELETE FROM admin_sessions WHERE user_id = ?").run(id);
    return { ok: true } as const;
  });
}
