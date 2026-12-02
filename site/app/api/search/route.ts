import { NextResponse } from "next/server";
import { allCategories, allProducts } from "@/lib/data";
import { isLang } from "@/lib/i18n";
import { matchCategories, rankProducts } from "@/lib/search";

export const dynamic = "force-dynamic";

// Suggestions for the header search box. When nothing matches, popular products are sent instead
// (fallback: true), so the visitor always has something to pick.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").trim().slice(0, 80);
  const langParam = url.searchParams.get("lang") ?? "en";
  const lang = isLang(langParam) ? langParam : "en";
  if (q.length < 2) return NextResponse.json({ products: [], categories: [], fallback: false });

  const [products, categories] = await Promise.all([allProducts(), allCategories()]);
  let found = rankProducts(products, categories, q);
  const fallback = found.length === 0;
  if (fallback) found = [...products.filter((p) => p.featured), ...products.filter((p) => !p.featured)];
  const catName = new Map(categories.map((c) => [c.slug, c[lang]]));

  return NextResponse.json({
    fallback,
    total: fallback ? 0 : found.length,
    categories: matchCategories(categories, q).slice(0, 2).map((c) => ({ slug: c.slug, name: c[lang] })),
    products: found.slice(0, 6).map((p) => ({ slug: p.slug, name: p.name, model: p.model ?? "", cat: catName.get(p.category) ?? "", price: p.price, imageUrl: p.imageUrl ?? "" })),
  }, { headers: { "Cache-Control": "public, max-age=60" } });
}
