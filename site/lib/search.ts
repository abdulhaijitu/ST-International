// Product search: ranks products against whatever the visitor typed.
// It looks at the name, model, SKU, brand, category (English and Bangla), summary, specifications and
// description; ignores case, punctuation and spacing ("az 86031" finds "AZ-86031"); and forgives small
// typing mistakes ("microscpe"). If no product has every word, products with some of the words are returned.
import type { Category, Product } from "./data";

const norm = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^\p{L}\p{N}\p{M}]+/gu, " ").trim();

// Edit distance, giving up early once it is certain to exceed `max`.
function within(a: string, b: string, max: number): boolean {
  if (Math.abs(a.length - b.length) > max) return false;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (cur[j] < best) best = cur[j];
    }
    if (best > max) return false;
    prev = cur;
  }
  return prev[b.length] <= max;
}

type Field = { text: string; words: string[]; compact: string; weight: number; fuzzy: boolean };
const field = (raw: string | undefined, weight: number, fuzzy = false): Field | null => {
  const text = norm(raw ?? "");
  return text ? { text, words: text.split(" "), compact: text.replace(/ /g, ""), weight, fuzzy } : null;
};

function tokenScore(token: string, f: Field): number {
  const numeric = /^d+$/.test(token);
  // numbers count for less than words: "autoclave 50" is about autoclaves first
  if (f.words.includes(token)) return f.weight * (numeric ? 1 : 3);
  // a bare number must be a whole word ("50" is not "500"), unless it is long enough to be part of a model number
  if (numeric) return token.length >= 3 && f.compact.includes(token) ? f.weight * 0.8 : 0;
  if (f.words.some((w) => w.startsWith(token))) return f.weight * 2;
  if (token.length >= 2 && (f.text.includes(token) || f.compact.includes(token))) return f.weight * 1.5;
  if (f.fuzzy && token.length >= 4) {
    const max = token.length >= 8 ? 2 : 1;
    // also compare with the start of longer words, so a typo in a half-typed word still matches
    if (f.words.some((w) => w.length >= 3 && (within(token, w, max) || (w.length > token.length && within(token, w.slice(0, token.length), max))))) return f.weight * 0.8;
  }
  return 0;
}

export function rankProducts(products: Product[], categories: Category[], query: string): Product[] {
  const q = norm(query.slice(0, 80));
  if (!q) return products;
  const tokens = [...new Set(q.split(" "))].slice(0, 8);
  const catName = new Map(categories.map((c) => [c.slug, `${c.en} ${c.bn}`]));

  const scored = products.map((p, order) => {
    const fields = [
      field(p.name, 10, true), field(p.model, 9, true), field(p.sku, 8), field(p.brand, 7, true),
      field(catName.get(p.category), 5, true), field(p.summary, 3),
      field(p.specs.map((s) => s.join(" ")).join(" "), 2), field(p.description, 1),
    ].filter((f): f is Field => f !== null);
    let matched = 0, score = 0, primary = false;
    for (const tok of tokens) {
      const best = Math.max(0, ...fields.map((f) => tokenScore(tok, f)));
      if (best > 0) { matched++; score += best; }
      // "primary" = found in the name, model, SKU, brand or category, not only in the long text
      if (fields.some((f) => f.weight >= 5 && tokenScore(tok, f) > 0)) primary = true;
    }
    const name = fields[0];
    if (name && tokens.length > 1 && name.text.includes(q)) score += 30; // the exact phrase in the name
    if (p.featured) score += 0.5;
    return { p, matched, score, order, primary };
  }).filter((x) => x.matched > 0);

  // Best score first. A product that has every word gets a bonus, but a strong hit in the name still
  // beats a product that merely mentions all the words in its description. Weak matches are dropped
  // when much better ones exist, so "balance" does not list everything that mentions a balance.
  for (const x of scored) if (x.matched === tokens.length) x.score += 4 * tokens.length;
  scored.sort((a, b) => b.score - a.score || a.order - b.order);
  // if some products have a word in their name or model, ones that only mention it in passing are left out
  const pool = scored.some((x) => x.primary) ? scored.filter((x) => x.primary) : scored;
  const floor = (pool[0]?.score ?? 0) * 0.5;
  return pool.filter((x) => x.score >= floor).map((x) => x.p);
}

export function matchCategories(categories: Category[], query: string): Category[] {
  const tokens = norm(query).split(" ").filter((t) => t.length >= 2);
  if (!tokens.length) return [];
  return categories.filter((c) => {
    const f = field(`${c.en} ${c.bn}`, 1, true)!;
    return tokens.every((t) => tokenScore(t, f) > 0);
  });
}
