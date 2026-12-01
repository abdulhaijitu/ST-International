"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { notify } from "./notify";
import { logout, login, requireAdmin, saveProduct, setLeadStatus, setOrderStatus } from "./admin";

const str = (f: FormData, k: string) => String(f.get(k) ?? "");

export async function loginAction(f: FormData) {
  const h = await headers();
  const key = `${str(f, "email").trim().toLowerCase()}|${h.get("x-forwarded-for") ?? "local"}`;
  const r = await login(str(f, "email"), str(f, "password"), key);
  if (r === "ok") redirect("/admin");
  redirect(`/admin/login?e=${r === "locked" ? 2 : 1}`);
}
export async function logoutAction() { await logout(); redirect("/admin/login"); }

export async function orderStatusAction(f: FormData) {
  await requireAdmin();
  const id = Number(str(f, "id"));
  const r = setOrderStatus(id, str(f, "status"));
  revalidatePath("/", "layout"); // stock may have changed
  redirect(`/admin/orders/${id}${r === "ok" ? "?saved=1" : "?error=closed"}`);
}
export async function leadStatusAction(f: FormData) {
  await requireAdmin();
  const table = str(f, "table") === "messages" ? "messages" : "quotes";
  setLeadStatus(table, Number(str(f, "id")), str(f, "status"));
  redirect(`/admin/${table}`);
}
export async function productAction(f: FormData) {
  await requireAdmin();
  const slug = str(f, "slug") || undefined;
  const r = saveProduct({
    name: str(f, "name"), brand: str(f, "brand"), model: str(f, "model"), sku: str(f, "sku"), category: str(f, "category"),
    price: str(f, "price"), comparePrice: str(f, "comparePrice"), stock: str(f, "stock"), summary: str(f, "summary"), description: str(f, "description"), specs: str(f, "specs"), active: f.get("active") === "on", featured: f.get("featured") === "on",
  }, slug);
  if (!r.ok) redirect(`/admin/products/${slug ?? "new"}?error=${encodeURIComponent(r.error)}`);
  revalidatePath("/", "layout");
  redirect(`/admin/products/${r.slug}?saved=1`);
}

export async function testAlertAction() {
  await requireAdmin();
  await notify("test", "✅ Test alert from ST International", ["If you can read this, new orders will reach you here."], "/admin");
  redirect("/admin/alerts?sent=1");
}
