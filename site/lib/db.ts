import type { DatabaseSync } from "node:sqlite";
import path from "node:path";
import { openDatabase } from "./schema.mjs";
import seedProducts from "@/data/products.json";
import seedCategories from "@/data/categories.json";

// SQLite (built into Node 22+). One file, no server to run. Set DATABASE_PATH to put it on a
// persistent disk in production. Not suitable for serverless hosts with no durable disk; for those,
// keep this file's exports and swap the implementation for Postgres. The schema lives in schema.mjs.
const g = globalThis as unknown as { __stdb?: DatabaseSync };

function open(): DatabaseSync {
  const db = openDatabase(process.env.DATABASE_PATH || path.join(process.cwd(), "data", "st.db"));
  // categories are kept in step with data/categories.json (new ones are added, existing ones untouched)
  const c = db.prepare("INSERT OR IGNORE INTO categories (slug,en,bn,hint,sort) VALUES (?,?,?,?,?)");
  seedCategories.forEach((x, i) => c.run(x.slug, x.en, x.bn, x.hint, i));
  seed(db);
  return db;
}

// Fills an empty database with the sample products. INSERT OR IGNORE keeps it safe if two processes start at once.
function seed(db: DatabaseSync) {
  const n = (db.prepare("SELECT COUNT(*) AS n FROM products").get() as { n: number }).n;
  if (n > 0) return;
  const p = db.prepare("INSERT OR IGNORE INTO products (slug,name,brand,model,sku,category,price,compare_price,stock,summary,specs) VALUES (?,?,?,?,?,?,?,?,?,?,?)");
  for (const x of seedProducts as any[]) p.run(x.slug, x.name, x.brand ?? null, x.model ?? null, x.sku, x.category, x.price ?? null, x.comparePrice ?? null, x.stock, x.summary ?? "", JSON.stringify(x.specs ?? []));
}

export const db = (): DatabaseSync => (g.__stdb ??= open());

// Runs fn inside one write transaction (all or nothing; other writers wait).
export function tx<T>(fn: (d: DatabaseSync) => T): T {
  const d = db();
  d.exec("BEGIN IMMEDIATE");
  try { const r = fn(d); d.exec("COMMIT"); return r; } catch (e) { d.exec("ROLLBACK"); throw e; }
}
