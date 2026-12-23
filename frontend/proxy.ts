import { NextResponse, type NextRequest } from "next/server";

const TOKEN_COOKIE = "pb_token";

/**
 * A quick look before the page loads: no login cookie means no private page.
 * The pages and the API check the role again, this only saves a wasted load.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get(TOKEN_COOKIE)?.value;
  const payload = token ? readPayload(token) : null;
  const loggedIn = !!payload && payload.exp * 1000 > Date.now();

  if (!loggedIn) {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", pathname + search);
    return NextResponse.redirect(login);
  }

  if (pathname.startsWith("/admin") && !payload.roles.includes("admin")) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

/** Reads the token without checking the signature. The API does the real check. */
function readPayload(token: string): { exp: number; roles: string[] } | null {
  try {
    const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8"));
    return { exp: Number(payload.exp) || 0, roles: Array.isArray(payload.roles) ? payload.roles : [] };
  } catch {
    return null;
  }
}

export const config = {
  matcher: [
    "/cart/:path*",
    "/checkout/:path*",
    "/account/:path*",
    "/apply/:path*",
    "/seller/:path*",
    "/vet/:path*",
    "/admin/:path*",
  ],
};
