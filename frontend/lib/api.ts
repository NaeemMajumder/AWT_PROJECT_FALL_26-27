import "server-only";
import { cookies } from "next/headers";
import { redirect, unstable_rethrow } from "next/navigation";

export const API_URL = (process.env.API_URL || "http://localhost:5000").replace(/\/$/, "");
export const TOKEN_COOKIE = "pb_token";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

interface Options {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  /** Send the login token with the request */
  auth?: boolean;
}

export async function getToken() {
  return (await cookies()).get(TOKEN_COOKIE)?.value;
}

/** Calls the NestJS API and turns every failure into an ApiError */
export async function api<T>(path: string, options: Options = {}): Promise<T> {
  const { method = "GET", body, auth = false } = options;
  const headers: Record<string, string> = {};

  if (auth) {
    const token = await getToken();
    if (!token) throw new ApiError(401, "Please log in first");
    headers.Authorization = `Bearer ${token}`;
  }

  const isForm = body instanceof FormData;
  if (body !== undefined && !isForm) headers["Content-Type"] = "application/json";

  let response: Response;
  try {
    response = await fetch(API_URL + path, {
      method,
      headers,
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
      // Stock, bids and pets change all the time, so an old answer is never shown
      cache: "no-store",
    });
  } catch (error) {
    // Next.js stops a build-time render this way. That is not a network problem.
    unstable_rethrow(error);
    throw new ApiError(503, "Pet Bazaar is not responding right now. Check your internet and try again.");
  }

  const text = await response.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!response.ok) throw new ApiError(response.status, readMessage(data, response.status));
  return data as T;
}

/** Same as api(), but sends the person to login when the session is over. For pages. */
export async function apiAsUser<T>(path: string, options: Omit<Options, "auth"> = {}): Promise<T> {
  try {
    return await api<T>(path, { ...options, auth: true });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect("/session-ended");
    throw error;
  }
}

/** Returns null when the API says 404 */
export async function orNull<T>(promise: Promise<T>): Promise<T | null> {
  try {
    return await promise;
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 400)) return null;
    throw error;
  }
}

function readMessage(data: unknown, status: number) {
  if (data && typeof data === "object" && "message" in data) {
    const message = (data as { message: unknown }).message;
    if (Array.isArray(message)) return sentence(String(message[0]));
    // Nest answers "Internal server error" when something breaks inside
    if (typeof message === "string" && status < 500) return sentence(message);
  }
  return "Something went wrong on our side. Please try again.";
}

function sentence(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
