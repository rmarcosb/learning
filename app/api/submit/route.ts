import { NextRequest, NextResponse } from "next/server";
import { kv } from "@vercel/kv";

const PRICE_OPTIONS = [849, 879, 899, 929, 949, 979, 999];
const COLOR_OPTIONS = [4, 5, 6, 7, 8];

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { precio, colores, volumen } = body ?? {};

    if (!PRICE_OPTIONS.includes(precio)) {
      return NextResponse.json({ error: "invalid precio" }, { status: 400 });
    }
    if (!COLOR_OPTIONS.includes(colores)) {
      return NextResponse.json({ error: "invalid colores" }, { status: 400 });
    }
    if (typeof volumen !== "number" || !Number.isInteger(volumen) || volumen < 0) {
      return NextResponse.json({ error: "invalid volumen" }, { status: 400 });
    }

    const record = {
      precio,
      colores,
      volumen,
      ts: new Date().toISOString(),
    };

    await kv.rpush("encuesta:responses", JSON.stringify(record));
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: "server error" }, { status: 500 });
  }
}
