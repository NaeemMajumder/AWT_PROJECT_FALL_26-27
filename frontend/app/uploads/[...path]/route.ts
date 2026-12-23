import { API_URL } from "@/lib/api";
import { getUser } from "@/lib/session";

/**
 * Photos are saved on the API server, which only lets its own pages show them.
 * This passes them through our address, so the same link works after hosting too.
 */
export async function GET(_request: Request, { params }: RouteContext<"/uploads/[...path]">) {
  const { path } = await params;
  if (path.some((part) => part === ".." || part.includes("\\"))) return new Response(null, { status: 400 });

  // Sellers send their NID or trade licence. Only the admin may open those.
  const secret = path[0] === "documents";
  if (secret && (await getUser())?.role !== "admin") return new Response(null, { status: 404 });

  const upstream = await fetch(`${API_URL}/uploads/${path.map(encodeURIComponent).join("/")}`, {
    cache: "no-store",
  }).catch(() => null);

  const type = upstream?.headers.get("content-type") ?? "";
  if (!upstream?.ok || !/^(image\/(jpeg|png|webp)|application\/pdf)/.test(type)) {
    return new Response(null, { status: 404 });
  }

  return new Response(upstream.body, {
    headers: {
      "Content-Type": type,
      "Cache-Control": secret ? "private, no-store" : "public, max-age=604800, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
