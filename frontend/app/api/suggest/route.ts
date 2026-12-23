import type { NextRequest } from "next/server";
import { suggest } from "@/lib/suggest";

export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").slice(0, 60);
  const list = await suggest(q).catch(() => []);
  return Response.json(list, { headers: { "Cache-Control": "private, max-age=15" } });
}
