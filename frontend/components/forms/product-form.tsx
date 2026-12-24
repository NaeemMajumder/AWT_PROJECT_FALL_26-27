"use client";

import { useRouter } from "next/navigation";
import { useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, Input, MoneyInput, Select, Textarea } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { PhotoPicker } from "@/components/ui/photo-picker";
import { createProduct, updateProduct } from "@/lib/actions/seller";
import { PRODUCT_CATEGORIES } from "@/lib/constants";
import { productSchema, productUpdateSchema } from "@/lib/schemas";
import type { Product } from "@/types/api";
import { usePhotos } from "./use-photos";
import { useServerForm } from "./use-server-form";
import { VideoField } from "./video-field";

export function NewProductForm({ kinds }: { kinds: string[] }) {
  const router = useRouter();
  const photos = usePhotos();
  const { form, submit, busy, error, problem } = useServerForm(
    productSchema,
    { name: "", category: "", for_species: "", description: "", price: "", stock: "", video_url: "" },
    async (values) => {
      const result = await createProduct(values, photos.files);
      if (!result.ok) photos.setError(result.fields?.photo);
      return result;
    },
    (_, message) => {
      toast.success(message);
      router.push("/seller/products");
    },
  );
  const link = useWatch({ control: form.control, name: "video_url" });

  return (
    <form onSubmit={submit} noValidate className="max-w-2xl space-y-6">
      {problem && !Object.keys(form.formState.errors).some((key) => key !== "root") && <Notice tone="bad">{problem}</Notice>}
      <div>
        <h2 className="mb-1.5 font-semibold text-ink">
          Photos <span className="font-normal text-muted">(optional)</span>
        </h2>
        <PhotoPicker id="photos" {...photos.picker} />
      </div>
      <VideoField link={link} error={error("video_url")} {...form.register("video_url")} />
      <Field id="name" label="Product name" hint="Say what it is and the size, like “Cat food, tuna, 1.5 kg”" error={error("name")}>
        <Input id="name" maxLength={100} error={error("name")} {...form.register("name")} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="category" label="Category" error={error("category")}>
          <Select id="category" error={error("category")} {...form.register("category")}>
            <option value="">Choose</option>
            {PRODUCT_CATEGORIES.map((category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field id="for_species" label="For which pet?">
          <Select id="for_species" {...form.register("for_species")}>
            <option value="">All pets</option>
            {kinds.map((kind) => (
              <option key={kind}>{kind}</option>
            ))}
          </Select>
        </Field>
        <Field id="price" label="Price" error={error("price")}>
          <MoneyInput id="price" error={error("price")} {...form.register("price")} />
        </Field>
        <Field id="stock" label="How many do you have?" error={error("stock")}>
          <Input id="stock" inputMode="numeric" autoComplete="off" error={error("stock")} {...form.register("stock")} />
        </Field>
      </div>
      <Field id="description" label="Description" optional hint="Size, ingredients, how to use it" error={error("description")}>
        <Textarea id="description" rows={5} maxLength={1000} error={error("description")} {...form.register("description")} />
      </Field>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" size="lg" busy={busy || photos.loading} busyText={photos.loading ? "Getting the photos ready" : "Adding"}>
          Add to my shop
        </Button>
        <ButtonLink href="/seller/products" look="plain" size="lg">
          Cancel
        </ButtonLink>
      </div>
    </form>
  );
}

export function EditProductForm({ product }: { product: Product }) {
  const router = useRouter();
  const { form, submit, busy, error, problem } = useServerForm(
    productUpdateSchema,
    { name: product.name, description: product.description ?? "", price: String(Number(product.price)), stock: String(product.stock) },
    (values) => updateProduct(product.id, values),
    (_, message) => {
      toast.success(message);
      router.push("/seller/products");
    },
  );

  return (
    <form onSubmit={submit} noValidate className="max-w-2xl space-y-6">
      {problem && !Object.keys(form.formState.errors).some((key) => key !== "root") && <Notice tone="bad">{problem}</Notice>}
      <Field id="name" label="Product name" error={error("name")}>
        <Input id="name" maxLength={100} error={error("name")} {...form.register("name")} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="price" label="Price" error={error("price")}>
          <MoneyInput id="price" error={error("price")} {...form.register("price")} />
        </Field>
        <Field id="stock" label="How many do you have?" hint="Write 0 when it is gone" error={error("stock")}>
          <Input id="stock" inputMode="numeric" autoComplete="off" error={error("stock")} {...form.register("stock")} />
        </Field>
      </div>
      <Field id="description" label="Description" optional error={error("description")}>
        <Textarea id="description" rows={5} maxLength={1000} error={error("description")} {...form.register("description")} />
      </Field>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" size="lg" busy={busy} busyText="Saving">
          Save changes
        </Button>
        <ButtonLink href="/seller/products" look="plain" size="lg">
          Cancel
        </ButtonLink>
      </div>
    </form>
  );
}
