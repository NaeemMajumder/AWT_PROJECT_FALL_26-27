import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/forms/register-form";
import { safeNext } from "@/lib/next-path";
import { getUser } from "@/lib/session";

export const metadata: Metadata = { title: "Create an account" };

export default async function RegisterPage({ searchParams }: PageProps<"/register">) {
  const next = safeNext((await searchParams).next);
  if (await getUser()) redirect(next ?? "/account");

  return (
    <>
      <h1 className="page-title">Create an account</h1>
      <p className="mt-2 text-body">
        Already have one?{" "}
        <Link href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"} className="text-link">
          Log in
        </Link>
      </p>
      <div className="mt-7">
        <RegisterForm next={next} />
      </div>
    </>
  );
}
