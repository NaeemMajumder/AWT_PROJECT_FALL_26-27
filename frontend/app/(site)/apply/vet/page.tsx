import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { VetApplyForm } from "@/components/forms/apply-forms";
import { Notice } from "@/components/ui/notice";
import { getVetProfile, requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Join as a vet" };

export default async function ApplyVetPage() {
  const user = await requireUser();
  const profile = await getVetProfile();
  if (profile?.status === "approved") redirect("/vet");

  return (
    <div className="shell pt-6">
      <div className="mx-auto max-w-2xl">
        <h1 className="page-title">Join as a vet</h1>
        {profile?.status === "pending" ? (
          <Notice tone="wait" className="mt-6" title="We are checking your registration">
            Number {profile.registration_no}. The answer comes in your notifications, and your schedule opens right after.
          </Notice>
        ) : (
          <>
            <p className="mt-2 text-[17px]">Pet owners from all 64 districts can book you. You set your hours and fee, and they pay you directly.</p>
            {profile?.status === "rejected" && (
              <Notice tone="bad" className="mt-6" title="Your last application was not approved">
                {profile.reject_reason && <>The reason: {profile.reject_reason}. </>}Fix it and send the form again.
              </Notice>
            )}
            {user.role === "admin" ? (
              <Notice className="mt-6">You are logged in as the admin. Use a normal account to apply.</Notice>
            ) : (
              <div className="mt-8">
                <VetApplyForm
                  old={
                    profile
                      ? {
                          registration_no: profile.registration_no,
                          specialisation: profile.specialisation,
                          district: profile.district,
                          upazila: profile.upazila,
                          chamber_address: profile.chamber_address,
                          fee: String(Number(profile.fee)),
                          modes: profile.modes,
                        }
                      : undefined
                  }
                />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
