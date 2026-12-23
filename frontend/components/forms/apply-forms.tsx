"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Choice } from "@/components/ui/choice";
import { Field, FieldError, Input, MoneyInput, Select } from "@/components/ui/field";
import { FileDrop } from "@/components/ui/file-drop";
import { Notice } from "@/components/ui/notice";
import { applyAsSeller, applyAsVet } from "@/lib/actions/seller";
import { DISTRICTS } from "@/lib/constants";
import { sellerApplySchema, vetApplySchema } from "@/lib/schemas";
import { useServerForm } from "./use-server-form";

export function SellerApplyForm({ shopName, type }: { shopName?: string; type?: "individual" | "shop" }) {
  const router = useRouter();
  const [paper, setPaper] = useState<File | null>(null);
  const [paperError, setPaperError] = useState<string>();
  const { form, submit, busy, error, problem } = useServerForm(
    sellerApplySchema,
    { shop_name: shopName ?? "", seller_type: type ?? "individual" },
    async (values) => {
      const result = await applyAsSeller(values, paper);
      if (!result.ok) setPaperError(result.fields?.photo);
      return result;
    },
    (_, message) => {
      toast.success(message);
      router.refresh();
      window.scrollTo({ top: 0 });
    },
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-7">
      {problem && !error("shop_name") && <Notice tone="bad">{problem}</Notice>}
      <fieldset>
        <legend className="mb-2 font-semibold text-ink">How do you sell?</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <Choice title="As a person" note="You breed or sell a few pets yourself" value="individual" {...form.register("seller_type")} />
          <Choice title="As a shop" note="You have a pet shop or a kennel" value="shop" {...form.register("seller_type")} />
        </div>
      </fieldset>
      <Field id="shop_name" label="Shop name" hint="Your own name is fine too" error={error("shop_name")}>
        <Input id="shop_name" maxLength={80} error={error("shop_name")} {...form.register("shop_name")} />
      </Field>
      <div>
        <p className="mb-1.5 font-semibold text-ink">
          Trade licence or NID <span className="font-normal text-muted">(optional)</span>
        </p>
        <FileDrop
          id="document"
          document
          file={paper}
          error={paperError}
          onFile={(file) => {
            setPaper(file);
            setPaperError(undefined);
          }}
        />
        <p className="mt-2 text-sm text-muted">With a paper we can approve you faster. Only our team sees it.</p>
      </div>
      <Button type="submit" size="lg" className="w-full sm:w-auto" busy={busy} busyText="Sending">
        Send application
      </Button>
    </form>
  );
}

interface VetDefaults {
  registration_no: string;
  specialisation: string;
  district: string;
  upazila: string;
  chamber_address: string;
  fee: string;
  modes: ("online" | "chamber")[];
}

export function VetApplyForm({ old }: { old?: VetDefaults }) {
  const router = useRouter();
  const { form, submit, busy, error, problem } = useServerForm(
    vetApplySchema,
    old ?? { registration_no: "", specialisation: "", district: "", upazila: "", chamber_address: "", fee: "", modes: [] },
    applyAsVet,
    (_, message) => {
      toast.success(message);
      router.refresh();
      window.scrollTo({ top: 0 });
    },
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      {problem && !Object.keys(form.formState.errors).some((key) => key !== "root") && <Notice tone="bad">{problem}</Notice>}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="registration_no" label="BVC registration number" hint="From your Bangladesh Veterinary Council card" error={error("registration_no")}>
          <Input id="registration_no" autoComplete="off" error={error("registration_no")} {...form.register("registration_no")} />
        </Field>
        <Field id="specialisation" label="What do you treat?" hint="Like Small animals, or Cattle and birds" error={error("specialisation")}>
          <Input id="specialisation" maxLength={80} error={error("specialisation")} {...form.register("specialisation")} />
        </Field>
        <Field id="district" label="District" error={error("district")}>
          <Select id="district" error={error("district")} {...form.register("district")}>
            <option value="">Choose</option>
            {DISTRICTS.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </Select>
        </Field>
        <Field id="upazila" label="Upazila or thana" error={error("upazila")}>
          <Input id="upazila" maxLength={60} error={error("upazila")} {...form.register("upazila")} />
        </Field>
      </div>
      <Field id="chamber_address" label="Chamber address" error={error("chamber_address")}>
        <Input id="chamber_address" maxLength={160} error={error("chamber_address")} {...form.register("chamber_address")} />
      </Field>
      <Field id="fee" label="Fee for one visit" hint="Write 0 if it is free" error={error("fee")} className="max-w-60">
        <MoneyInput id="fee" error={error("fee")} {...form.register("fee")} />
      </Field>
      <fieldset>
        <legend className="mb-2 font-semibold text-ink">How can people meet you?</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <Choice type="checkbox" title="Video call" note="We make the call link for you" value="online" {...form.register("modes")} />
          <Choice type="checkbox" title="At the chamber" note="They bring the pet to you" value="chamber" {...form.register("modes")} />
        </div>
        {error("modes") && <FieldError id="modes">{error("modes")}</FieldError>}
      </fieldset>
      <Button type="submit" size="lg" className="w-full sm:w-auto" busy={busy} busyText="Sending">
        Send application
      </Button>
    </form>
  );
}
