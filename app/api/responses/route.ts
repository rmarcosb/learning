import { NextRequest, NextResponse } from "next/server";
import { kv } from "@vercel/kv";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Record = {
  precio: number;
  colores: number;
  volumen: number;
  ts: string;
};

export async function GET(req: NextRequest) {
  const auth = req.headers.get("authorization") ?? "";
  const token = auth.replace(/^Bearer\s+/i, "");
  const expected = process.env.ADMIN_PASSWORD;

  if (!expected || token !== expected) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const raw = (await kv.lrange("encuesta:responses", 0, -1)) as unknown[];
  const responses: Record[] = raw.map((item) => {
    if (typeof item === "string") return JSON.parse(item) as Record;
    return item as Record;
  });

  return NextResponse.json({ responses });
}
