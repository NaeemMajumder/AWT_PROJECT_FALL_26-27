import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SellerApplyForm } from "@/components/forms/apply-forms";
import { ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { getSellerProfile, requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Become a seller" };

export default async function ApplySellerPage() {
  const user = await requireUser();
  const profile = await getSellerProfile();
  if (profile?.status === "approved") redirect("/seller");

  return (
    <div className="shell pt-6">
      <div className="mx-auto max-w-2xl">
        <h1 className="page-title">Become a seller</h1>
        {profile?.status === "pending" ? (
          <Notice tone="wait" className="mt-6" title="We are checking your application" action={<ButtonLink href="/account/pets/new" size="sm" look="outline">Give a pet for adoption meanwhile</ButtonLink>}>
            You applied as {profile.shop_name}. The answer comes in your notifications.
          </Notice>
        ) : (
          <>
            <p className="mt-2 text-[17px]">After a short check you can sell pets, add products and start auctions. You keep buying with the same account.</p>
            {profile?.status === "rejected" && (
              <Notice tone="bad" className="mt-6" title="Your last application was not approved">
                {profile.reject_reason && <>The reason: {profile.reject_reason}. </>}Fix it and send the form again.
              </Notice>
            )}
            {user.role === "admin" ? (
              <Notice className="mt-6">You are logged in as the admin. Use a normal account to apply.</Notice>
            ) : (
              <div className="mt-8">
                <SellerApplyForm shopName={profile?.shop_name} type={profile?.seller_type} />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
