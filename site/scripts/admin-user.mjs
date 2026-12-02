// Creates or resets an OWNER login for the admin panel (other staff are added inside the panel,
// under "Users & roles").
//   PowerShell:  $env:ADMIN_PASSWORD = "a long password"; node scripts/admin-user.mjs you@example.com
// The password is read from the ADMIN_PASSWORD variable so it never appears in the command history of
// the script or in files. Minimum 10 characters.
import { randomBytes, scryptSync } from "node:crypto";
import path from "node:path";
import { openDatabase } from "../lib/schema.mjs";

const email = (process.argv[2] || "").trim().toLowerCase();
const pw = process.env.ADMIN_PASSWORD || "";
if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { console.error("Give an email: node scripts/admin-user.mjs you@example.com"); process.exit(1); }
if (pw.length < 10) { console.error("Set ADMIN_PASSWORD (at least 10 characters) first."); process.exit(1); }

const db = openDatabase(process.env.DATABASE_PATH || path.join(process.cwd(), "data", "st.db"));
const salt = randomBytes(16);
const hash = `scrypt$${salt.toString("hex")}$${scryptSync(pw, salt, 64).toString("hex")}`;
const had = db.prepare("SELECT id FROM admin_users WHERE email = ?").get(email);
if (had) {
  db.prepare("UPDATE admin_users SET pass_hash = ?, role = 'owner', active = 1 WHERE email = ?").run(hash, email);
  db.prepare("DELETE FROM admin_sessions WHERE user_id = ?").run(had.id); // sign out everywhere
  console.log("Password updated (owner):", email);
} else {
  db.prepare("INSERT INTO admin_users (email, pass_hash, role, active) VALUES (?, ?, 'owner', 1)").run(email, hash);
  console.log("Owner login created:", email);
}
