import { NextResponse } from "next/server";

const LARAVEL_URL = process.env.NEXT_PUBLIC_API_URL || "https://api.toolblip.com";

export const dynamic = "force-dynamic";

async function proxy(method: "GET" | "POST") {
  try {
    const laravelRes = await fetch(`${LARAVEL_URL}/api/site/views`, {
      method,
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    const data = await laravelRes.json();
    return NextResponse.json(data, {
      status: laravelRes.status,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json(
      { message: "Unable to load site views." },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }
}

export async function GET() {
  return proxy("GET");
}

export async function POST() {
  return proxy("POST");
}
