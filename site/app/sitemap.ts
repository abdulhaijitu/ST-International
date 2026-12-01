import type { MetadataRoute } from "next";
import { allCategories, allProducts, SITE } from "@/lib/data";
import { LANGS } from "@/lib/i18n";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [cats, prods] = await Promise.all([allCategories(), allProducts()]);
  const pair = (p: string) => ({ languages: Object.fromEntries(LANGS.map((l) => [l, `${SITE}/${l}${p}`])) });
  const paths = ["", "/products", "/request-quote", "/about", "/contact", "/privacy-policy", "/terms-conditions", "/refund-policy", ...cats.map((c) => `/products?cat=${c.slug}`), ...prods.map((p) => `/product/${p.slug}`)];
  return LANGS.flatMap((l) => paths.map((p) => ({ url: `${SITE}/${l}${p}`, alternates: pair(p) })));
}
