"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { register } from "@/lib/actions/auth";
import { registerSchema } from "@/lib/schemas";
import { useServerForm } from "./use-server-form";

export function RegisterForm({ next }: { next: string | null }) {
  const router = useRouter();
  const { form, submit, busy, error } = useServerForm(
    registerSchema,
    { name: "", email: "", phone: "", password: "", confirm: "" },
    register,
    (_, message) => {
      toast.success(message);
      router.replace(next ?? "/");
      router.refresh();
    },
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <Field id="name" label="Your name" error={error("name")}>
        <Input id="name" autoComplete="name" error={error("name")} {...form.register("name")} />
      </Field>
      <Field id="email" label="Email" error={error("email")}>
        <Input id="email" type="email" autoComplete="email" inputMode="email" error={error("email")} {...form.register("email")} />
      </Field>
      <Field id="phone" label="Phone" hint="We call this number to confirm deliveries. Like 01712345678." error={error("phone")}>
        <Input id="phone" type="tel" autoComplete="tel" inputMode="tel" error={error("phone")} {...form.register("phone")} />
      </Field>
      <Field id="password" label="Password" hint="At least 6 characters" error={error("password")}>
        <PasswordInput id="password" autoComplete="new-password" error={error("password")} {...form.register("password")} />
      </Field>
      <Field id="confirm" label="Type the password again" error={error("confirm")}>
        <PasswordInput id="confirm" autoComplete="new-password" error={error("confirm")} {...form.register("confirm")} />
      </Field>
      <Button type="submit" size="lg" className="w-full" busy={busy} busyText="Creating your account">
        Create account
      </Button>
    </form>
  );
}
