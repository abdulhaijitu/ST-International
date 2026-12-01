import Link from "next/link";
import { dashboard } from "@/lib/admin";
import { taka } from "@/lib/i18n";
import { anyChannel } from "@/lib/notify";

export default function Dashboard() {
  const d = dashboard();
  return (
    <>
      <h1>Dashboard</h1>
      {!anyChannel() && <p className="msg err" role="alert">No alert channel is set up, so you will not be told when an order arrives. <Link href="/admin/alerts">Set it up</Link></p>}
      <div className="cards">
        <Link href="/admin/orders?status=new" className={`card ${d.newOrders ? "hot" : ""}`}><small>New orders</small><b>{d.newOrders}</b></Link>
        <Link href="/admin/quotes" className={`card ${d.newQuotes ? "hot" : ""}`}><small>New quote requests</small><b>{d.newQuotes}</b></Link>
        <Link href="/admin/messages" className={`card ${d.newMessages ? "hot" : ""}`}><small>New messages</small><b>{d.newMessages}</b></Link>
        <div className="card"><small>Confirmed sales</small><b>{taka(d.revenue)}</b></div>
      </div>
      <h2>Recent orders</h2>
      {d.recent.length === 0 ? <p className="muted">No orders yet.</p> : (
        <table className="t"><thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead><tbody>
          {d.recent.map((o) => <tr key={o.id}><td><Link href={`/admin/orders/${o.id}`}>{o.order_no}</Link></td><td>{o.name}</td><td>{taka(o.subtotal)}</td><td><span className={`pill ${o.status}`}>{o.status}</span></td></tr>)}
        </tbody></table>
      )}
      <h2>Low stock (3 or fewer)</h2>
      {d.lowStock.length === 0 ? <p className="muted">Nothing is running low.</p> : (
        <table className="t"><thead><tr><th>SKU</th><th>Product</th><th>Stock</th></tr></thead><tbody>
          {d.lowStock.map((p) => <tr key={p.sku}><td>{p.sku}</td><td><Link href={`/admin/products/${p.slug}`}>{p.name}</Link></td><td>{p.stock}</td></tr>)}
        </tbody></table>
      )}
      <p className="muted" style={{ marginTop: 18 }}>Times are shown in UTC (Bangladesh is 6 hours ahead).</p>
    </>
  );
}
