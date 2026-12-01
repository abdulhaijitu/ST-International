// Creates or resets an admin login.
//   PowerShell:  $env:ADMIN_PASSWORD = "a long password"; node scripts/admin-user.mjs you@example.com
// The password is read from the ADMIN_PASSWORD variable so it never appears in the command history of
// the script or in files. Minimum 10 characters.
import { DatabaseSync } from "node:sqlite";
import { randomBytes, scryptSync } from "node:crypto";
import { mkdirSync } from "node:fs";
import path from "node:path";

const email = (process.argv[2] || "").trim().toLowerCase();
const pw = process.env.ADMIN_PASSWORD || "";
if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { console.error("Give an email: node scripts/admin-user.mjs you@example.com"); process.exit(1); }
if (pw.length < 10) { console.error("Set ADMIN_PASSWORD (at least 10 characters) first."); process.exit(1); }

const file = process.env.DATABASE_PATH || path.join(process.cwd(), "data", "st.db");
mkdirSync(path.dirname(file), { recursive: true });
const db = new DatabaseSync(file);
db.exec("PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON;");
db.exec(`CREATE TABLE IF NOT EXISTS admin_users (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL UNIQUE, pass_hash TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS admin_sessions (token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE, expires_at TEXT NOT NULL);`);

const salt = randomBytes(16);
const hash = `scrypt$${salt.toString("hex")}$${scryptSync(pw, salt, 64).toString("hex")}`;
const had = db.prepare("SELECT id FROM admin_users WHERE email = ?").get(email);
if (had) {
  db.prepare("UPDATE admin_users SET pass_hash = ? WHERE email = ?").run(hash, email);
  db.prepare("DELETE FROM admin_sessions WHERE user_id = ?").run(had.id); // sign out everywhere
  console.log("Password updated for", email);
} else {
  db.prepare("INSERT INTO admin_users (email, pass_hash) VALUES (?, ?)").run(email, hash);
  console.log("Admin created:", email);
}
