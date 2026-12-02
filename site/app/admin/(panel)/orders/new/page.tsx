import Link from "next/link";
import { ORDER_STATUSES, requirePerm } from "@/lib/admin";
import { PAYMENTS } from "@/lib/admin-manual";
import OrderForm from "@/components/OrderForm";

export default async function NewOrder() {
  await requirePerm("orders.manage");
  return (
    <>
      <p><Link href="/admin/orders">← Orders</Link></p>
      <h1>New order</h1>
      <p className="muted">For orders taken by phone, WhatsApp or at the office. No alert is sent for orders you add here.</p>
      <OrderForm payments={Object.entries(PAYMENTS)} statuses={ORDER_STATUSES.filter((s) => s !== "cancelled")} />
    </>
  );
}
