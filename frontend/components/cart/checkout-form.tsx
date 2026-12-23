"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Choice } from "@/components/ui/choice";
import { Field, Input } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { checkout } from "@/lib/actions/cart";
import { taka } from "@/lib/format";
import { phoneSchema } from "@/lib/schemas";
import type { PaymentMethod } from "@/types/api";

export function CheckoutForm({ name, savedPhone, total, summary }: { name: string; savedPhone: string | null; total: number; summary: React.ReactNode }) {
  const router = useRouter();
  const [phone, setPhone] = useState(savedPhone ?? "");
  const [phoneError, setPhoneError] = useState<string>();
  const [method, setMethod] = useState<PaymentMethod>("cash_on_delivery");
  const [problem, setProblem] = useState<string>();
  const [busy, start] = useTransition();

  function check() {
    const result = phoneSchema.safeParse({ phone });
    setPhoneError(result.success ? undefined : result.error.issues[0].message);
    return result.success;
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setProblem(undefined);
    if (!check()) {
      document.getElementById("phone")?.focus();
      return;
    }
    start(async () => {
      const result = await checkout({ phone, method, savedPhone });
      if (!result.ok) {
        setPhoneError(result.fields?.phone);
        setProblem(result.error);
        toast.error(result.error);
        return;
      }
      router.replace(`/account/orders/${result.data}?new=1`);
    });
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-x-12 gap-y-8 lg:grid-cols-[1fr_360px]">
      <div className="max-w-xl space-y-9">
        {problem && (
          <Notice tone="bad" title="Your order was not placed">
            {problem} Nothing was taken from you.
          </Notice>
        )}
        <section>
          <h2 className="text-xl font-bold">Who gets it?</h2>
          <p className="mt-1">{name}. We call this number to take your address and tell you the delivery cost before we send anything.</p>
          <Field id="phone" label="Phone" error={phoneError} hint="Like 01712345678. We save it in your account." className="mt-4 max-w-sm">
            <Input id="phone" type="tel" inputMode="tel" autoComplete="tel" value={phone} error={phoneError} onBlur={() => phone && check()} onChange={(event) => setPhone(event.target.value)} />
          </Field>
        </section>
        <fieldset>
          <legend className="text-xl font-bold text-ink">How do you want to pay?</legend>
          <div className="mt-4 space-y-3">
            <Choice name="method" value="cash_on_delivery" checked={method === "cash_on_delivery"} onChange={() => setMethod("cash_on_delivery")} title="Cash when it arrives" note="Check the parcel, then pay the delivery person" />
            <Choice name="method" value="online_simulated" checked={method === "online_simulated"} onChange={() => setMethod("online_simulated")} title="Pay online" note="You pay on the next page. This is a demo payment, no real money moves." />
          </div>
        </fieldset>
      </div>

      <aside aria-label="Your order">
        <div className="rounded-panel bg-wash p-6 lg:sticky lg:top-24">
          {summary}
          <Button type="submit" look="sun" size="lg" className="mt-5 w-full" busy={busy} busyText="Placing your order">
            Place order, {taka(total)}
          </Button>
          <p className="mt-3 text-center text-sm text-muted">{method === "online_simulated" ? "You pay on the next page. " : ""}You can cancel until you have paid.</p>
        </div>
      </aside>
    </form>
  );
}
