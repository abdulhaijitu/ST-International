import Link from "next/link";
import { notFound } from "next/navigation";
import { adminCategories, adminProduct, requirePerm } from "@/lib/admin";
import ProductForm from "@/components/ProductForm";

export default async function EditProduct({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePerm("products.manage");
  const { slug } = await params;
  const sp = await searchParams;
  const p = adminProduct(slug);
  if (!p) notFound();
  return (
    <>
      <p><Link href="/admin/products">← Products</Link></p>
      <h1>{p.name}</h1>
      {sp.saved && <p className="msg ok" role="status">Saved. The website updates within a minute.</p>}
      {sp.error && <p className="msg err" role="alert">{sp.error}</p>}
      <ProductForm p={p} cats={adminCategories()} />
      <p className="muted">Web address stays <code>/product/{p.slug}</code> even if you rename the product, so search results and links keep working.</p>
    </>
  );
}
