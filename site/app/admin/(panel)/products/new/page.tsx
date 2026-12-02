import Link from "next/link";
import { adminCategories, requirePerm } from "@/lib/admin";
import ProductForm from "@/components/ProductForm";

export default async function NewProduct({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requirePerm("products.manage");
  const { error } = await searchParams;
  return (
    <>
      <p><Link href="/admin/products">← Products</Link></p>
      <h1>New product</h1>
      {error && <p className="msg err" role="alert">{error}</p>}
      <ProductForm cats={adminCategories()} />
    </>
  );
}
