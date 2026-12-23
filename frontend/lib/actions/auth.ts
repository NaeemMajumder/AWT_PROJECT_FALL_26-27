"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { api, TOKEN_COOKIE } from "@/lib/api";
import { loginSchema, registerSchema } from "@/lib/schemas";
import { invalid, run, type Result } from "@/lib/actions/result";
import type { Role } from "@/types/api";

interface LoginAnswer {
  access_token: string;
  expires_in: number;
  user: { id: string; name: string; email: string; role: Role };
}

async function signIn(email: string, password: string) {
  const answer = await api<LoginAnswer>("/auth/login", { method: "POST", body: { email, password } });
  (await cookies()).set(TOKEN_COOKIE, answer.access_token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https"),
    path: "/",
    expires: new Date(answer.expires_in),
  });
  revalidatePath("/", "layout");
  return answer.user;
}

export async function login(input: unknown): Promise<Result<{ role: Role }>> {
  const form = loginSchema.safeParse(input);
  if (!form.success) return invalid(form.error);
  const result = await run(async () => {
    const user = await signIn(form.data.email, form.data.password);
    return { message: `Welcome back, ${user.name.split(" ")[0]}`, data: { role: user.role } };
  });
  if (!result.ok && result.status === 401) return { ...result, error: "That email and password do not match. Check both and try again." };
  if (!result.ok && result.status === 403) return { ...result, error: "This account has been blocked by the admin." };
  return result;
}

export async function register(input: unknown): Promise<Result<{ role: Role }>> {
  const form = registerSchema.safeParse(input);
  if (!form.success) return invalid(form.error);
  const { name, email, phone, password } = form.data;
  const result = await run(async () => {
    await api("/auth/register", { method: "POST", body: { name, email, phone, password } });
    const user = await signIn(email, password);
    return { message: "Your account is ready", data: { role: user.role } };
  });
  if (!result.ok && result.status === 409) {
    return { ...result, fields: { email: "This email already has an account. Log in instead." } };
  }
  return result;
}

export async function logout() {
  (await cookies()).delete(TOKEN_COOKIE);
  revalidatePath("/", "layout");
  redirect("/");
}
