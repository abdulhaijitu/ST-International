// Prints what customers sent. Usage: node scripts/report.mjs [orders|quotes|messages|stock]
import { DatabaseSync } from "node:sqlite";
import path from "node:path";
const db = new DatabaseSync(process.env.DATABASE_PATH || path.join(process.cwd(), "data", "st.db"), { readOnly: true });
const what = process.argv[2] || "orders";
const q = {
  orders: "SELECT o.order_no, o.created_at, o.status, o.name, o.phone, o.district, o.subtotal, (SELECT group_concat(name || ' x' || qty, '; ') FROM order_items WHERE order_id = o.id) AS items FROM orders o ORDER BY o.id DESC LIMIT 50",
  quotes: "SELECT id, created_at, status, item, org, phone FROM quotes ORDER BY id DESC LIMIT 50",
  messages: "SELECT id, created_at, status, name, phone, substr(message,1,80) AS message FROM messages ORDER BY id DESC LIMIT 50",
  stock: "SELECT sku, name, stock FROM products WHERE stock IS NOT NULL ORDER BY stock ASC LIMIT 50",
}[what];
if (!q) { console.error("Use: orders | quotes | messages | stock"); process.exit(1); }
console.table(db.prepare(q).all());
