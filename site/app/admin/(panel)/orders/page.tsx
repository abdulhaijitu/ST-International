import Link from "next/link";
import { ORDER_STATUSES, listOrders } from "@/lib/admin";
import { taka } from "@/lib/i18n";

export default async function Orders({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const rows = listOrders(status);
  return (
    <>
      <h1>Orders</h1>
      <div className="bar">
        <Link href="/admin/orders" className="btn ghost" style={{ background: "#fff" }}>All</Link>
        {ORDER_STATUSES.map((s) => <Link key={s} href={`/admin/orders?status=${s}`} className="btn ghost" style={{ background: status === s ? "#e6f0ec" : "#fff" }}>{s}</Link>)}
      </div>
      {rows.length === 0 ? <p className="muted">No orders.</p> : (
        <table className="t"><thead><tr><th>Order</th><th>Date (UTC)</th><th>Customer</th><th>Phone</th><th>District</th><th>Total</th><th>Status</th></tr></thead><tbody>
          {rows.map((o) => <tr key={o.id}><td><Link href={`/admin/orders/${o.id}`}>{o.order_no}</Link></td><td>{o.created_at}</td><td>{o.name}</td><td>{o.phone}</td><td>{o.district}</td><td>{taka(o.subtotal)}</td><td><span className={`pill ${o.status}`}>{o.status}</span></td></tr>)}
        </tbody></table>
      )}
    </>
  );
}
