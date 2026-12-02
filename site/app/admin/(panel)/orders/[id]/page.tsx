import Link from "next/link";
import { notFound } from "next/navigation";
import { ORDER_STATUSES, getOrder, requirePerm } from "@/lib/admin";
import { paymentLabel } from "@/lib/admin-manual";
import { can } from "@/lib/roles";
import { orderStatusAction } from "@/lib/admin-actions";
import { taka } from "@/lib/i18n";

export default async function OrderPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> }) {
  const me = await requirePerm("orders.view");
  const { id } = await params;
  const sp = await searchParams;
  const r = getOrder(Number(id));
  if (!r) notFound();
  const { o, items } = r;
  const closed = o.status === "cancelled";
  return (
    <>
      <p><Link href="/admin/orders">← Orders</Link></p>
      <h1>{o.order_no} <span className={`pill ${o.status}`}>{o.status}</span></h1>
      {sp.saved && <p className="msg ok" role="status">Saved.</p>}
      {sp.error && <p className="msg err" role="alert">A cancelled order cannot be reopened. Ask the customer to place a new order.</p>}
      <div className="grid2">
        <div className="box">
          <h2 style={{ marginTop: 0 }}>Customer</h2>
          <p><b>{o.name}</b><br /><a href={`tel:${o.phone}`}>{o.phone}</a>{o.email && <><br /><a href={`mailto:${o.email}`}>{o.email}</a></>}</p>
          <p>{o.address}<br />{o.district}</p>
          {o.note && <p className="muted">Note: {o.note}</p>}
          <p className="muted">Placed {o.created_at} UTC · Payment: {paymentLabel(o.payment)}{o.source === "admin" && <><br />Added in the admin panel{o.created_by ? ` by ${o.created_by}` : ""}</>}</p>
        </div>
        <div className="box">
          <h2 style={{ marginTop: 0 }}>Status</h2>
          {closed ? <p className="muted">This order is cancelled and its stock was returned.</p> : !can(me.role, "orders.manage") ? <p className="muted">Your role can view orders but not change them.</p> : (
            <form action={orderStatusAction}>
              <input type="hidden" name="id" value={o.id} />
              <label htmlFor="status">Change status</label>
              <div className="row">
                <select id="status" name="status" defaultValue={o.status}>{ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
                <button type="submit">Save</button>
              </div>
              <p className="muted">Choosing “cancelled” puts the items back into stock.</p>
            </form>
          )}
        </div>
      </div>
      <h2>Items</h2>
      <table className="t"><thead><tr><th>Product</th><th>SKU</th><th>Unit</th><th>Qty</th><th>Line</th></tr></thead><tbody>
        {items.map((i) => <tr key={i.sku}><td><Link href={`/admin/products/${i.slug}`}>{i.name}</Link></td><td>{i.sku}</td><td>{taka(i.unit)}</td><td>{i.qty}</td><td>{taka(i.unit * i.qty)}</td></tr>)}
        <tr><td colSpan={4} style={{ textAlign: "right" }}><b>Subtotal</b></td><td><b>{taka(o.subtotal)}</b></td></tr>
      </tbody></table>
      <p className="muted">Delivery charge and VAT are agreed by phone and are not in the subtotal.</p>
    </>
  );
}
