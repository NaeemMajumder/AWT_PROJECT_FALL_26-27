import { NextResponse, type NextRequest } from "next/server";
import { TOKEN_COOKIE } from "@/lib/api";

/** A page can not delete cookies while it renders, so it sends people here first */
export function GET(request: NextRequest) {
  const reason = request.nextUrl.searchParams.get("reason") === "blocked" ? "blocked" : "ended";
  const response = NextResponse.redirect(new URL(`/login?session=${reason}`, request.url));
  response.cookies.delete(TOKEN_COOKIE);
  return response;
}
