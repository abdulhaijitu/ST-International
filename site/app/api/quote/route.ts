import { NextResponse, after } from "next/server";
import { saveQuote } from "@/lib/data";
import { alertQuote } from "@/lib/notify";

export async function POST(req: Request) {
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return NextResponse.json({ error: "bad json" }, { status: 400 }); }
  const s = (k: string, max: number) => String(b[k] ?? "").trim().slice(0, max);
  const rec = { item: s("item", 300), org: s("org", 200), phone: s("phone", 40), email: s("email", 200), note: s("note", 2000), lang: s("lang", 2) };
  if (!rec.item || !rec.org || !/^[+\d][\d\s-]{6,}$/.test(rec.phone)) return NextResponse.json({ error: "invalid" }, { status: 422 });
  await saveQuote(rec);
  after(() => alertQuote(rec));
  return NextResponse.json({ ok: true });
}
