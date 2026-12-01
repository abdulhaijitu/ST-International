import path from "node:path";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";

const root = path.dirname(fileURLToPath(import.meta.url));

// Old category address -> new category (written by scripts/import-products.mjs)
function categoryMap() {
  try { return JSON.parse(readFileSync(path.join(root, "data", "category-redirects.json"), "utf8")); } catch { return {}; }
}

/** @type {import('next').NextConfig} */
export default {
  reactStrictMode: true,
  serverExternalPackages: ["nodemailer"],
  webpack(config) {
    config.resolve.alias["@"] = root;
    return config;
  },
  // The old site had no language in its addresses. These permanent (308) redirects send every old link
  // to its new English page, so links, bookmarks and Google rankings keep working. Query strings are kept.
  async redirects() {
    const perm = (source, destination) => ({ source, destination, permanent: true });
    const cats = Object.entries(categoryMap()).map(([old, cat]) => perm(`/category/${old}`, `/en/products?cat=${cat}`));
    return [
      { source: "/", destination: "/en", permanent: false },
      perm("/product/:slug", "/en/product/:slug"),
      perm("/products", "/en/products"),
      perm("/categories", "/en/products"),
      ...cats,
      perm("/category/:slug", "/en/products"), // old categories we have no mapping for
      perm("/request-quote", "/en/request-quote"),
      perm("/about", "/en/about"),
      perm("/contact", "/en/contact"),
      perm("/cart", "/en/cart"),
      perm("/checkout", "/en/checkout"),
      perm("/privacy-policy", "/en/privacy-policy"),
      perm("/terms-conditions", "/en/terms-conditions"),
      perm("/refund-policy", "/en/refund-policy"),
      perm("/wishlist", "/en"),
      perm("/account", "/en"),
    ];
  },
};
