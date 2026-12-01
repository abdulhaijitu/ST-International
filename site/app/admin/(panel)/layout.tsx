import Link from "next/link";
import type { ReactNode } from "react";
import { dashboard, requireAdmin } from "@/lib/admin";
import { logoutAction } from "@/lib/admin-actions";

export const dynamic = "force-dynamic";

export default async function Panel({ children }: { children: ReactNode }) {
  const me = await requireAdmin();
  const d = dashboard();
  const badge = (n: number) => (n > 0 ? ` (${n})` : "");
  return (
    <div className="shell">
      <nav className="side" aria-label="Admin">
        <b>ST Admin</b>
        <Link href="/admin">Dashboard</Link>
        <Link href="/admin/orders">Orders{badge(d.newOrders)}</Link>
        <Link href="/admin/quotes">Quotes{badge(d.newQuotes)}</Link>
        <Link href="/admin/messages">Messages{badge(d.newMessages)}</Link>
        <Link href="/admin/products">Products</Link>
        <Link href="/admin/alerts">Alerts</Link>
        <Link href="/en" target="_blank">View website ↗</Link>
        <div className="who">{me.email}</div>
        <form action={logoutAction}><button className="link" type="submit">Sign out</button></form>
      </nav>
      <main className="main">{children}</main>
    </div>
  );
}
