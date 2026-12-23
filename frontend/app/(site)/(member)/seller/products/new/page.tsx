import type { Metadata } from "next";
import { Heading } from "@/components/account/heading";
import { NewProductForm } from "@/components/forms/product-form";
import { getSpecies } from "@/lib/catalog";
import { requireSeller } from "@/lib/session";

export const metadata: Metadata = { title: "Add a product" };

export default async function NewProductPage() {
  await requireSeller();
  const species = await getSpecies();
  return (
    <>
      <Heading title="Add a product" note="It goes live as soon as you save it." />
      <NewProductForm kinds={species.map((kind) => kind.name)} />
    </>
  );
}
