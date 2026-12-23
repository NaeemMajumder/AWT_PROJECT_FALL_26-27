import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/forms/login-form";
import { Notice } from "@/components/ui/notice";
import { safeNext } from "@/lib/next-path";
import { getUser } from "@/lib/session";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const query = await searchParams;
  const next = safeNext(query.next);
  if (await getUser()) redirect(next ?? "/account");

  return (
    <>
      <h1 className="page-title">Log in</h1>
      <p className="mt-2 text-body">
        New here?{" "}
        <Link href={next ? `/register?next=${encodeURIComponent(next)}` : "/register"} className="text-link">
          Create an account
        </Link>
      </p>
      <div className="mt-7 space-y-5">
        {query.session === "ended" && <Notice tone="wait">You were logged out. Log in again to go on.</Notice>}
        {query.session === "blocked" && <Notice tone="bad">This account has been blocked by the admin.</Notice>}
        {next && !query.session && <Notice>Log in first, then we take you back to where you were.</Notice>}
        <LoginForm next={next} />
      </div>
    </>
  );
}
