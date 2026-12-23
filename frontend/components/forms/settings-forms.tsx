"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { PasswordInput } from "@/components/ui/password-input";
import { changePassword, saveProfile } from "@/lib/actions/profile";
import { passwordSchema, profileSchema } from "@/lib/schemas";
import { useServerForm } from "./use-server-form";

export function ProfileForm({ name, phone, email }: { name: string; phone: string; email: string }) {
  const router = useRouter();
  const { form, submit, busy, error, problem } = useServerForm(profileSchema, { name, phone }, saveProfile, (_, message, filled) => {
    toast.success(message);
    filled.reset(filled.getValues());
    router.refresh();
  });
  return (
    <form onSubmit={submit} noValidate className="max-w-md space-y-5">
      {problem && !error("name") && !error("phone") && <Notice tone="bad">{problem}</Notice>}
      <Field id="name" label="Name" error={error("name")}>
        <Input id="name" autoComplete="name" error={error("name")} {...form.register("name")} />
      </Field>
      <Field id="phone" label="Phone" hint="We call this number about deliveries. A pet owner sees it only after you both agree." error={error("phone")}>
        <Input id="phone" type="tel" inputMode="tel" autoComplete="tel" error={error("phone")} {...form.register("phone")} />
      </Field>
      <Field id="email" label="Email" hint="You log in with this. It can not be changed.">
        <Input id="email" value={email} disabled className="!bg-wash !text-muted" />
      </Field>
      <Button type="submit" busy={busy} busyText="Saving" disabled={!form.formState.isDirty}>
        {form.formState.isDirty ? "Save changes" : "Nothing changed yet"}
      </Button>
    </form>
  );
}

export function PasswordForm() {
  const { form, submit, busy, error, problem } = useServerForm(passwordSchema, { old_password: "", new_password: "", confirm: "" }, changePassword, (_, message, filled) => {
    toast.success(message);
    filled.reset();
  });
  return (
    <form onSubmit={submit} noValidate className="max-w-md space-y-5">
      {problem && !error("old_password") && !error("new_password") && !error("confirm") && <Notice tone="bad">{problem}</Notice>}
      <Field id="old_password" label="Current password" error={error("old_password")}>
        <PasswordInput id="old_password" autoComplete="current-password" error={error("old_password")} {...form.register("old_password")} />
      </Field>
      <Field id="new_password" label="New password" hint="At least 6 characters" error={error("new_password")}>
        <PasswordInput id="new_password" autoComplete="new-password" error={error("new_password")} {...form.register("new_password")} />
      </Field>
      <Field id="confirm" label="Type the new password again" error={error("confirm")}>
        <PasswordInput id="confirm" autoComplete="new-password" error={error("confirm")} {...form.register("confirm")} />
      </Field>
      <Button type="submit" busy={busy} busyText="Changing">
        Change password
      </Button>
    </form>
  );
}
