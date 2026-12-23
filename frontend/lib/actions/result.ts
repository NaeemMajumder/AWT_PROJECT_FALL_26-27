import type { z } from "zod";
import { ApiError } from "@/lib/api";

export type Result<T = undefined> =
  | { ok: true; message: string; data: T }
  | { ok: false; error: string; fields?: Record<string, string>; status?: number };

/** Runs an action and gives back a message instead of throwing, so forms keep what was typed */
export async function run<T>(work: () => Promise<{ message: string; data: T }>): Promise<Result<T>> {
  try {
    return { ok: true, ...(await work()) };
  } catch (error) {
    if (error instanceof ApiError) {
      const text = error.status === 401 ? "You have been logged out. Log in and try again." : error.message;
      return { ok: false, error: text, status: error.status };
    }
    throw error;
  }
}

export function invalid(error: z.ZodError): Result<never> {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    fields[key] ??= issue.message;
  }
  return { ok: false, error: "Check the marked fields and try again.", fields };
}
