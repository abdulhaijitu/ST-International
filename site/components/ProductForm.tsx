import { productAction } from "@/lib/admin-actions";
import type { AdminProduct } from "@/lib/admin";

export default function ProductForm({ p, cats }: { p?: AdminProduct; cats: { slug: string; en: string }[] }) {
  const specs = p ? (JSON.parse(p.specs || "[]") as string[][]).map(([k, v]) => `${k}: ${v}`).join("\n") : "";
  return (
    <form action={productAction} className="box">
      {p && <input type="hidden" name="slug" value={p.slug} />}
      <div className="grid2">
        <div>
          <label htmlFor="name">Name *</label><input id="name" name="name" defaultValue={p?.name} required />
          <label htmlFor="brand">Brand</label><input id="brand" name="brand" defaultValue={p?.brand ?? ""} />
          <label htmlFor="model">Model</label><input id="model" name="model" defaultValue={p?.model ?? ""} />
          <label htmlFor="sku">SKU * (must be unique)</label><input id="sku" name="sku" defaultValue={p?.sku} required />
          <label htmlFor="category">Category *</label>
          <select id="category" name="category" defaultValue={p?.category} required>{cats.map((c) => <option key={c.slug} value={c.slug}>{c.en}</option>)}</select>
        </div>
        <div>
          <label htmlFor="price">Price (৳). Leave empty for “quote only”</label><input id="price" name="price" inputMode="numeric" defaultValue={p?.price ?? ""} />
          <label htmlFor="comparePrice">Old price (৳), shown crossed out</label><input id="comparePrice" name="comparePrice" inputMode="numeric" defaultValue={p?.compare_price ?? ""} />
          <label htmlFor="stock">Stock. Leave empty if you do not count it (customers are told availability is confirmed by phone)</label><input id="stock" name="stock" inputMode="numeric" defaultValue={p ? (p.stock ?? "") : ""} />
          <label><input type="checkbox" name="active" defaultChecked={p ? !!p.active : true} /> Show on the website</label>
          <label><input type="checkbox" name="featured" defaultChecked={p ? !!p.featured : false} /> Feature on the home page</label>
        </div>
      </div>
      <label htmlFor="imageUrl">Photo link (https://…). Leave empty for no photo</label><input id="imageUrl" name="imageUrl" type="url" defaultValue={p?.image_url ?? ""} placeholder="https://" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {p?.image_url && <p><img className="thumb big" src={p.image_url} alt="Current photo" referrerPolicy="no-referrer" /></p>}
      <label htmlFor="summary">Short description</label><textarea id="summary" name="summary" defaultValue={p?.summary} />
      <label htmlFor="description">Description (plain text, a blank line starts a new paragraph)</label><textarea id="description" name="description" style={{ minHeight: 160 }} defaultValue={p?.description} />
      <label htmlFor="specs">Specifications, one per line as “Name: value”</label><textarea id="specs" name="specs" style={{ minHeight: 130 }} defaultValue={specs} />
      <p><button type="submit">{p ? "Save changes" : "Create product"}</button></p>
    </form>
  );
}
