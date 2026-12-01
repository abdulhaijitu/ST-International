import Link from "next/link";
import { adminProducts } from "@/lib/admin";
import { taka } from "@/lib/i18n";

export default async function Products({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const rows = adminProducts(q);
  return (
    <>
      <h1>Products</h1>
      <form className="bar" action="/admin/products">
        <input name="q" defaultValue={q} placeholder="Search name, SKU, brand, model" aria-label="Search products" />
        <button type="submit" className="ghost">Search</button>
        <Link href="/admin/products/new" className="btn">+ New product</Link>
      </form>
      <table className="t"><thead><tr><th>SKU</th><th>Name</th><th>Price</th><th>Stock</th><th>Shown on site</th></tr></thead><tbody>
        {rows.map((p) => (
          <tr key={p.slug}>
            <td>{p.sku}</td>
            <td><Link href={`/admin/products/${p.slug}`}>{p.name}</Link>{p.brand && <div className="muted">{p.brand}{p.model ? ` · ${p.model}` : ""}</div>}</td>
            <td>{p.price == null ? <span className="muted">quote only</span> : taka(p.price)}</td>
            <td>{p.stock == null ? <span className="muted">not counted</span> : p.stock}</td>
            <td><span className={`pill ${p.active ? "" : "off"}`}>{p.active ? "yes" : "hidden"}</span></td>
          </tr>
        ))}
      </tbody></table>
      {rows.length === 0 && <p className="muted">No products match.</p>}
    </>
  );
}
