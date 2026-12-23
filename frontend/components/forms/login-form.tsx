"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { PasswordInput } from "@/components/ui/password-input";
import { login } from "@/lib/actions/auth";
import { loginSchema } from "@/lib/schemas";
import { useServerForm } from "./use-server-form";

export function LoginForm({ next }: { next: string | null }) {
  const router = useRouter();
  const { form, submit, busy, error, problem } = useServerForm(loginSchema, { email: "", password: "" }, login, ({ role }) => {
    router.replace(next ?? (role === "admin" ? "/admin" : "/"));
    router.refresh();
  });

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {problem && <Notice tone="bad">{problem}</Notice>}
      <Field id="email" label="Email" error={error("email")}>
        <Input id="email" type="email" autoComplete="email" inputMode="email" error={error("email")} {...form.register("email")} />
      </Field>
      <Field id="password" label="Password" error={error("password")}>
        <PasswordInput id="password" autoComplete="current-password" error={error("password")} {...form.register("password")} />
      </Field>
      <Button type="submit" size="lg" className="w-full" busy={busy} busyText="Logging in">
        Log in
      </Button>
    </form>
  );
}
