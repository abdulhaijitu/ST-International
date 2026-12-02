import Link from "next/link";
import { dashboard, requireAdmin } from "@/lib/admin";
import { can } from "@/lib/roles";
import { taka } from "@/lib/i18n";
import { anyChannel } from "@/lib/notify";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const me = await requireAdmin();
  const { denied } = await searchParams;
  const d = dashboard();
  const orders = can(me.role, "orders.view"), leads = can(me.role, "leads.view"), products = can(me.role, "products.view");
  return (
    <>
      <h1>Dashboard</h1>
      {denied && <p className="msg err" role="alert">Your role does not allow that. Ask an owner if you need access.</p>}
      {can(me.role, "alerts.manage") && !anyChannel() && <p className="msg err" role="alert">No alert channel is set up, so you will not be told when an order arrives. <Link href="/admin/alerts">Set it up</Link></p>}
      <div className="cards">
        {orders && <Link href="/admin/orders?status=new" className={`card ${d.newOrders ? "hot" : ""}`}><small>New orders</small><b>{d.newOrders}</b></Link>}
        {leads && <Link href="/admin/quotes" className={`card ${d.newQuotes ? "hot" : ""}`}><small>New quote requests</small><b>{d.newQuotes}</b></Link>}
        {leads && <Link href="/admin/messages" className={`card ${d.newMessages ? "hot" : ""}`}><small>New messages</small><b>{d.newMessages}</b></Link>}
        {orders && <div className="card"><small>Confirmed sales</small><b>{taka(d.revenue)}</b></div>}
      </div>
      {orders && <h2>Recent orders</h2>}
      {!orders ? null : d.recent.length === 0 ? <p className="muted">No orders yet.</p> : (
        <table className="t"><thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead><tbody>
          {d.recent.map((o) => <tr key={o.id}><td><Link href={`/admin/orders/${o.id}`}>{o.order_no}</Link></td><td>{o.name}</td><td>{taka(o.subtotal)}</td><td><span className={`pill ${o.status}`}>{o.status}</span></td></tr>)}
        </tbody></table>
      )}
      {products && <h2>Low stock (3 or fewer)</h2>}
      {!products ? null : d.lowStock.length === 0 ? <p className="muted">Nothing is running low.</p> : (
        <table className="t"><thead><tr><th>SKU</th><th>Product</th><th>Stock</th></tr></thead><tbody>
          {d.lowStock.map((p) => <tr key={p.sku}><td>{p.sku}</td><td><Link href={`/admin/products/${p.slug}`}>{p.name}</Link></td><td>{p.stock}</td></tr>)}
        </tbody></table>
      )}
      <p className="muted" style={{ marginTop: 18 }}>Times are shown in UTC (Bangladesh is 6 hours ahead).</p>
    </>
  );
}
