import { NextResponse, after } from "next/server";
import { saveMessage } from "@/lib/data";
import { alertMessage } from "@/lib/notify";

export async function POST(req: Request) {
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return NextResponse.json({ error: "bad json" }, { status: 400 }); }
  const s = (k: string, max: number) => String(b[k] ?? "").trim().slice(0, max);
  const rec = { name: s("name", 200), phone: s("phone", 40), email: s("email", 200), message: s("message", 3000), lang: s("lang", 2) };
  if (!rec.name || !rec.message || !/^[+\d][\d\s-]{6,}$/.test(rec.phone)) return NextResponse.json({ error: "invalid" }, { status: 422 });
  await saveMessage(rec);
  after(() => alertMessage(rec));
  return NextResponse.json({ ok: true });
}
