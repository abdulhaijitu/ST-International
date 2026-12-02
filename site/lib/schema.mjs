// Opens the SQLite file, creates missing tables and upgrades older files. Plain JS so both the website
// and the scripts (import, reports) share exactly one definition of the schema.
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";

const TABLES = `
CREATE TABLE IF NOT EXISTS categories (slug TEXT PRIMARY KEY, en TEXT NOT NULL, bn TEXT NOT NULL, hint TEXT NOT NULL DEFAULT '', sort INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS products (
  slug TEXT PRIMARY KEY, name TEXT NOT NULL, brand TEXT, model TEXT, sku TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL REFERENCES categories(slug), price INTEGER CHECK (price IS NULL OR price >= 0),
  compare_price INTEGER,
  -- stock NULL means "not tracked": the order is accepted and availability is confirmed by phone
  stock INTEGER CHECK (stock IS NULL OR stock >= 0),
  summary TEXT NOT NULL DEFAULT '', description TEXT NOT NULL DEFAULT '', specs TEXT NOT NULL DEFAULT '[]',
  featured INTEGER NOT NULL DEFAULT 0, image_url TEXT, active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE INDEX IF NOT EXISTS idx_products_cat ON products(category);
CREATE TABLE IF NOT EXISTS notifications (id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL, channel TEXT NOT NULL, ok INTEGER NOT NULL, error TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS slug_redirects (old_slug TEXT PRIMARY KEY, slug TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS quotes (id INTEGER PRIMARY KEY AUTOINCREMENT, item TEXT NOT NULL, org TEXT NOT NULL, phone TEXT NOT NULL, email TEXT, note TEXT, lang TEXT, status TEXT NOT NULL DEFAULT 'new', created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT, message TEXT NOT NULL, lang TEXT, status TEXT NOT NULL DEFAULT 'new', created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT, order_no TEXT NOT NULL UNIQUE, name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT,
  address TEXT NOT NULL, district TEXT NOT NULL, note TEXT, subtotal INTEGER NOT NULL, payment TEXT NOT NULL DEFAULT 'cod',
  status TEXT NOT NULL DEFAULT 'new', lang TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS order_items (id INTEGER PRIMARY KEY AUTOINCREMENT, order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE, slug TEXT NOT NULL, name TEXT NOT NULL, sku TEXT NOT NULL, unit INTEGER NOT NULL, qty INTEGER NOT NULL CHECK (qty > 0));
CREATE TABLE IF NOT EXISTS admin_users (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL UNIQUE, pass_hash TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS admin_sessions (token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE, expires_at TEXT NOT NULL);
`;

// Older files have products.stock NOT NULL and no description/featured/image_url columns. SQLite cannot
// change a column in place, so the table is rebuilt once, inside a transaction.
function upgradeProducts(db) {
  const cols = db.prepare("PRAGMA table_info(products)").all();
  if (cols.some((c) => c.name === "description")) return;
  db.exec("PRAGMA foreign_keys = OFF; BEGIN IMMEDIATE;");
  try {
    db.exec("ALTER TABLE products RENAME TO products_old");
    db.exec(TABLES); // recreates products (and skips tables that exist)
    db.exec(`INSERT INTO products (slug,name,brand,model,sku,category,price,compare_price,stock,summary,specs,active,created_at)
             SELECT slug,name,brand,model,sku,category,price,compare_price,stock,summary,specs,active,created_at FROM products_old`);
    db.exec("DROP TABLE products_old; COMMIT;");
  } catch (e) {
    db.exec("ROLLBACK;");
    throw e;
  } finally {
    db.exec("PRAGMA foreign_keys = ON;");
  }
}

// Adds columns that newer versions need. Safe to run every start and from several processes at once.
function addColumns(db, table, cols) {
  const have = new Set(db.prepare(`PRAGMA table_info(${table})`).all().map((c) => c.name));
  for (const [name, def] of cols) {
    if (have.has(name)) continue;
    try { db.exec(`ALTER TABLE ${table} ADD COLUMN ${name} ${def}`); }
    catch (e) { if (!String(e.message).includes("duplicate column")) throw e; }
  }
}

export function openDatabase(file) {
  mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec("PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON;");
  const hasProducts = db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='products'").get();
  if (hasProducts) upgradeProducts(db);
  db.exec(TABLES);
  // staff roles (existing logins become owners, as they had full access before)
  addColumns(db, "admin_users", [["name", "TEXT NOT NULL DEFAULT ''"], ["role", "TEXT NOT NULL DEFAULT 'owner'"], ["active", "INTEGER NOT NULL DEFAULT 1"]]);
  // who entered an order or quote: 'web' = the customer on the site, 'admin' = staff in the panel
  addColumns(db, "orders", [["source", "TEXT NOT NULL DEFAULT 'web'"], ["created_by", "TEXT"]]);
  addColumns(db, "quotes", [["source", "TEXT NOT NULL DEFAULT 'web'"], ["created_by", "TEXT"]]);
  return db;
}
