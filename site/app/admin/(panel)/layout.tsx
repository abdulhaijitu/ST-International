import Link from "next/link";
import type { ReactNode } from "react";
import { dashboard, requireAdmin } from "@/lib/admin";
import { logoutAction } from "@/lib/admin-actions";
import { can, roleLabel } from "@/lib/roles";

export const dynamic = "force-dynamic";

export default async function Panel({ children }: { children: ReactNode }) {
  const me = await requireAdmin();
  const d = dashboard();
  const badge = (n: number) => (n > 0 ? ` (${n})` : "");
  const may = (p: Parameters<typeof can>[1]) => can(me.role, p);
  return (
    <div className="shell">
      <nav className="side" aria-label="Admin">
        <b>ST Admin</b>
        <Link href="/admin">Dashboard</Link>
        {may("orders.view") && <Link href="/admin/orders">Orders{badge(d.newOrders)}</Link>}
        {may("leads.view") && <Link href="/admin/quotes">Quotes{badge(d.newQuotes)}</Link>}
        {may("leads.view") && <Link href="/admin/messages">Messages{badge(d.newMessages)}</Link>}
        {may("products.view") && <Link href="/admin/products">Products</Link>}
        {may("alerts.manage") && <Link href="/admin/alerts">Alerts</Link>}
        {may("users.manage") && <Link href="/admin/users">Users &amp; roles</Link>}
        <Link href="/en" target="_blank">View website ↗</Link>
        <div className="who">{me.name || me.email}<br />{roleLabel(me.role)}</div>
        <form action={logoutAction}><button className="link" type="submit">Sign out</button></form>
      </nav>
      <main className="main">{children}</main>
    </div>
  );
}
