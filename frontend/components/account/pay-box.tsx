"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Countdown } from "@/components/countdown";
import { Button } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Dialog } from "@/components/ui/dialog";
import { cancelOrder, payOrder } from "@/lib/actions/orders";
import { dateTime, taka } from "@/lib/format";
import type { PaymentMethod } from "@/types/api";

interface Props {
  orderId: string;
  amount: string;
  method: PaymentMethod;
  payBy: string | null;
  isPet: boolean;
}

export function PayBox({ orderId, amount, method, payBy, isPet }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, start] = useTransition();
  const cash = method === "cash_on_delivery";

  function pay(how: PaymentMethod) {
    start(async () => {
      const result = await payOrder(orderId, how);
      setOpen(false);
      if (!result.ok) {
        toast.error(result.error);
        router.refresh();
        return;
      }
      router.replace(`/account/orders/${orderId}?paid=1`);
      router.refresh();
    });
  }

  return (
    <div className="rounded-panel border border-line p-5">
      <p className="text-body">{cash ? "To pay when it arrives" : "To pay"}</p>
      <p className="text-3xl font-bold text-navy">{taka(amount)}</p>

      {payBy && (
        <p className="mt-3 rounded-control bg-sun-soft px-3.5 py-2.5 text-ink">
          Pay within <Countdown to={payBy} over="no time" className="font-bold" onOver={() => router.refresh()} />
          <span className="block text-sm text-body">Until {dateTime(payBy)}. After that {isPet ? "the pet goes back on sale" : "the order closes"}.</span>
        </p>
      )}

      {cash ? (
        <div className="mt-4 space-y-2.5">
          <ConfirmButton
            look="sun"
            size="lg"
            className="w-full"
            action={async () => {
              const result = await payOrder(orderId, "cash_on_delivery");
              if (result.ok) router.replace(`/account/orders/${orderId}?paid=1`);
              return result;
            }}
            title="Did you pay the delivery person?"
            question={<>Only confirm after the parcel is in your hands and you have paid {taka(amount)} in cash. You can not change this later.</>}
            confirmLabel="Yes, I have paid"
          >
            I have paid in cash
          </ConfirmButton>
          <Button look="outline" className="w-full" onClick={() => setOpen(true)}>
            Pay online instead
          </Button>
        </div>
      ) : (
        <Button look="sun" size="lg" className="mt-4 w-full" onClick={() => setOpen(true)}>
          Pay {taka(amount)}
        </Button>
      )}

      {!isPet && (
        <ConfirmButton
          look="plain"
          size="md"
          className="mt-2 w-full"
          action={() => cancelOrder(orderId)}
          title="Cancel this order?"
          question="The seller stops preparing it. If you want it later, you order it again."
          confirmLabel="Cancel the order"
          cancelLabel="Keep the order"
        >
          Cancel order
        </ConfirmButton>
      )}

      <Dialog
        open={open}
        onClose={() => !busy && setOpen(false)}
        title="Pay online"
        footer={
          <>
            <Button look="outline" onClick={() => setOpen(false)} disabled={busy}>
              Go back
            </Button>
            <Button look="sun" busy={busy} busyText="Paying" onClick={() => pay("online_simulated")}>
              Pay {taka(amount)}
            </Button>
          </>
        }
      >
        <p>This is a demo payment for the project. Press the button and the order is marked as paid. No real money moves.</p>
      </Dialog>
    </div>
  );
}
