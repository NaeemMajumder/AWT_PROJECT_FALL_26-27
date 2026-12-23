"use client";

import clsx from "clsx";
import { Star } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, FieldError, Textarea } from "@/components/ui/field";
import { sendReview } from "@/lib/actions/reviews";

const words = ["", "Bad", "Not good", "Okay", "Good", "Very good"];

interface Props {
  target: { order_id: string } | { consultation_id: string };
  who: string;
  size?: "sm" | "md";
}

export function ReviewButton({ target, who, size = "md" }: Props) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string>();
  const [busy, start] = useTransition();
  const [done, setDone] = useState(false);

  function send() {
    if (!rating) return setError("Choose the stars first");
    start(async () => {
      const result = await sendReview({ ...target, rating, comment });
      if (result.ok || result.status === 409) {
        setOpen(false);
        setDone(true);
      }
      if (result.ok) toast.success(result.message);
      else if (result.status === 409) toast.info(result.error);
      else setError(result.fields?.comment ?? result.error);
    });
  }

  if (done) return <p className="font-semibold text-good">Reviewed</p>;

  return (
    <>
      <Button look="outline" size={size} onClick={() => setOpen(true)}>
        <Star className="size-4.5" aria-hidden />
        Write a review
      </Button>
      <Dialog
        open={open}
        onClose={() => !busy && setOpen(false)}
        title={`How was ${who}?`}
        sheet
        footer={
          <Button className="w-full" busy={busy} busyText="Sending" onClick={send}>
            Send review
          </Button>
        }
      >
        <fieldset>
          <legend className="sr-only">Stars</legend>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <label key={star} className="cursor-pointer rounded-control p-1 has-focus-visible:outline-3 has-focus-visible:outline-teal-bright">
                <input
                  type="radio"
                  name="rating"
                  value={star}
                  checked={rating === star}
                  onChange={() => {
                    setRating(star);
                    setError(undefined);
                  }}
                  className="sr-only"
                />
                <Star className={clsx("size-9 transition-colors", star <= rating ? "fill-[#f0a202] text-[#f0a202]" : "fill-line text-line hover:fill-[#f6cf80] hover:text-[#f6cf80]")} aria-hidden />
                <span className="sr-only">
                  {star} of 5, {words[star]}
                </span>
              </label>
            ))}
            <span className="ml-2 font-semibold text-ink">{words[rating]}</span>
          </div>
        </fieldset>
        {error && <FieldError id="rating">{error}</FieldError>}
        <Field id="comment" label="What should others know?" optional hint={`${comment.length} of 500`} className="mt-5">
          <Textarea id="comment" rows={4} maxLength={500} value={comment} onChange={(event) => setComment(event.target.value)} />
        </Field>
      </Dialog>
    </>
  );
}
