import { NextResponse } from "next/server";
import { isRestockBox, joinRestock } from "@/lib/shopify/restock";
import { EMAIL } from "../join/shopify";

/**
 * The sold-out mystery box's form: { email, box: "him" | "her" }. The answer
 * only says whether the email was saved, never whether the store knew it.
 */
export async function POST(req: Request) {
  let body: { email?: unknown; box?: unknown } | null;
  try {
    body = (await req.json()) as { email?: unknown; box?: unknown } | null;
  } catch {
    return NextResponse.json({ ok: false, reason: "invalid_body" }, { status: 400 });
  }
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  if (email.length > 254 || !EMAIL.test(email)) return NextResponse.json({ ok: false, reason: "invalid_email" }, { status: 400 });
  if (!isRestockBox(body?.box)) return NextResponse.json({ ok: false, reason: "invalid_box" }, { status: 400 });

  const result = await joinRestock(email, body.box);
  if (!result.ok) console.error("[restock] The email was not saved:", result.reason);
  return NextResponse.json(result.ok ? result : { ok: false, reason: "not_saved" }, { status: result.ok ? 200 : 502 });
}
