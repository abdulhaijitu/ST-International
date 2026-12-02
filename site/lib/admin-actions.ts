"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { notify } from "./notify";
import { logout, login, requirePerm, saveProduct, setLeadStatus, setOrderStatus } from "./admin";
import { addManualQuote, placeManualOrder } from "./admin-manual";
import { createUser, setUserPassword, updateUser } from "./admin-users";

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
  await requirePerm("orders.manage");
  const id = Number(str(f, "id"));
  const r = setOrderStatus(id, str(f, "status"));
  revalidatePath("/", "layout"); // stock may have changed
  redirect(`/admin/orders/${id}${r === "ok" ? "?saved=1" : "?error=closed"}`);
}
export async function leadStatusAction(f: FormData) {
  await requirePerm("leads.manage");
  const table = str(f, "table") === "messages" ? "messages" : "quotes";
  setLeadStatus(table, Number(str(f, "id")), str(f, "status"));
  redirect(`/admin/${table}`);
}
export async function productAction(f: FormData) {
  await requirePerm("products.manage");
  const slug = str(f, "slug") || undefined;
  const r = saveProduct({
    name: str(f, "name"), brand: str(f, "brand"), model: str(f, "model"), sku: str(f, "sku"), category: str(f, "category"),
    price: str(f, "price"), comparePrice: str(f, "comparePrice"), stock: str(f, "stock"), summary: str(f, "summary"), description: str(f, "description"), specs: str(f, "specs"), active: f.get("active") === "on", featured: f.get("featured") === "on", imageUrl: str(f, "imageUrl"),
  }, slug);
  if (!r.ok) redirect(`/admin/products/${slug ?? "new"}?error=${encodeURIComponent(r.error)}`);
  revalidatePath("/", "layout");
  redirect(`/admin/products/${r.slug}?saved=1`);
}

export async function testAlertAction() {
  await requirePerm("alerts.manage");
  await notify("test", "✅ Test alert from ST International", ["If you can read this, new orders will reach you here."], "/admin");
  redirect("/admin/alerts?sent=1");
}

// ---- orders and quotes typed in by staff ----
export async function manualOrderAction(_prev: { error: string } | null, f: FormData): Promise<{ error: string } | null> {
  const me = await requirePerm("orders.manage");
  let raw: unknown;
  try { raw = JSON.parse(str(f, "lines") || "[]"); } catch { raw = []; }
  const lines = (Array.isArray(raw) ? raw : []).slice(0, 51).map((l) => ({ slug: String(l?.slug ?? ""), qty: Number(l?.qty), unit: l?.unit === "" || l?.unit == null ? NaN : Number(l.unit) }));
  const r = placeManualOrder({ name: str(f, "name"), phone: str(f, "phone"), email: str(f, "email"), address: str(f, "address"), district: str(f, "district"), note: str(f, "note"), payment: str(f, "payment"), status: str(f, "status") }, lines, me.email);
  if (!r.ok) return { error: r.error };
  revalidatePath("/", "layout"); // stock changed
  redirect(`/admin/orders/${r.id}?saved=1`);
}
export async function manualQuoteAction(f: FormData) {
  const me = await requirePerm("leads.manage");
  const r = addManualQuote({ item: str(f, "item"), org: str(f, "org"), phone: str(f, "phone"), email: str(f, "email"), note: str(f, "note"), status: str(f, "status") }, me.email);
  redirect(r.ok ? "/admin/quotes?added=1" : `/admin/quotes/new?error=${encodeURIComponent(r.error)}`);
}

// ---- staff logins and roles ----
const usersBack = (r: { ok: true } | { ok: false; error: string }, okMsg: string) => redirect(`/admin/users?${r.ok ? `ok=${okMsg}` : `error=${encodeURIComponent(r.error)}`}`);
export async function userCreateAction(f: FormData) {
  await requirePerm("users.manage");
  usersBack(createUser({ email: str(f, "email"), name: str(f, "name"), role: str(f, "role"), password: str(f, "password") }), "added");
}
export async function userUpdateAction(f: FormData) {
  const me = await requirePerm("users.manage");
  usersBack(updateUser(Number(str(f, "id")), { name: str(f, "name"), role: str(f, "role"), active: f.get("active") === "on" }, me.id), "saved");
}
export async function userPasswordAction(f: FormData) {
  await requirePerm("users.manage");
  usersBack(setUserPassword(Number(str(f, "id")), str(f, "password")), "password");
}
