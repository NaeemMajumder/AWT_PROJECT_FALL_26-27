import type { Metadata } from "next";
import { LogOut } from "lucide-react";
import { Heading } from "@/components/account/heading";
import { PasswordForm, ProfileForm } from "@/components/forms/settings-forms";
import { Button } from "@/components/ui/button";
import { logout } from "@/lib/actions/auth";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Name and password" };

export default async function SettingsPage() {
  const user = await requireUser();
  return (
    <>
      <Heading title="Name and password" />
      <ProfileForm name={user.name} phone={user.phone ?? ""} email={user.email} />
      <h2 className="section-title mb-5 mt-12 border-t border-line pt-8">Change your password</h2>
      <PasswordForm />
      <form action={logout} className="mt-12 border-t border-line pt-8">
        <Button type="submit" look="outline">
          <LogOut className="size-5" aria-hidden />
          Log out
        </Button>
      </form>
    </>
  );
}
