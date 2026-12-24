import type { Metadata } from "next";
import { Heading } from "@/components/account/heading";
import { PetForm } from "@/components/forms/pet-form";
import { getSpecies } from "@/lib/catalog";
import { todayInDhaka } from "@/lib/format";
import { getSellerProfile } from "@/lib/session";

export const metadata: Metadata = { title: "List a pet" };

export default async function NewPetPage() {
  const [species, seller] = await Promise.all([getSpecies(), getSellerProfile()]);
  return (
    <>
      <Heading title="List a pet" note="It takes about three minutes. Have a few photos ready." />
      <PetForm species={species} canSell={seller?.status === "approved"} today={todayInDhaka()} />
    </>
  );
}
