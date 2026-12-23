"use client";

import Link from "next/link";
import clsx from "clsx";
import { CircleCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { useWatch } from "react-hook-form";
import { useServerForm } from "@/components/forms/use-server-form";
import { Button, buttonClass } from "@/components/ui/button";
import { Choice } from "@/components/ui/choice";
import { Field, FieldError, Input, Select, Textarea } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { bookVisit, getBookedSlots } from "@/lib/actions/bookings";
import { clock, dayName, taka } from "@/lib/format";
import { bookingSchema } from "@/lib/schemas";
import { dhakaNow, slotsFor } from "@/lib/slots";
import type { BookedSlot, ConsultationMode, Species } from "@/types/api";

interface Props {
  vet: { id: string; name: string; fee: string; modes: ConsultationMode[]; work_start: string; work_end: string; slot_minutes: number; chamber_address: string };
  species: Species[];
  /** The next 14 days as 2026-12-24, starting today in Dhaka */
  days: string[];
}

export function BookingForm({ vet, species, days }: Props) {
  const [done, setDone] = useState<{ date: string; start: string } | null>(null);
  const [loaded, setLoaded] = useState<{ date: string; slots: BookedSlot[]; error?: string } | null>(null);
  const [round, setRound] = useState(0);
  const { form, submit, busy, error, problem } = useServerForm(
    bookingSchema,
    { vet_id: vet.id, species_id: "", pet_name: "", problem_note: "", date: days[0], start_time: "", mode: vet.modes.length === 1 ? vet.modes[0] : ("" as "online") },
    async (values) => {
      const result = await bookVisit(values);
      // Someone else took the time while this person was typing
      if (!result.ok && result.status === 409) {
        form.setValue("start_time", "");
        setRound((n) => n + 1);
      }
      return result;
    },
    () => setDone({ date: form.getValues("date"), start: form.getValues("start_time") }),
  );
  const [date, start, mode] = useWatch({ control: form.control, name: ["date", "start_time", "mode"] });

  useEffect(() => {
    let active = true;
    getBookedSlots(vet.id, date).then((result) => {
      if (active) setLoaded(result.ok ? { date, slots: result.data } : { date, slots: [], error: result.error });
    });
    return () => {
      active = false;
    };
  }, [vet.id, date, round]);

  const ready = loaded?.date === date;
  const slots = ready ? slotsFor(vet, loaded.slots, date, dhakaNow()) : [];
  const free = slots.filter((slot) => slot.free).length;

  if (done) {
    return (
      <div className="text-center">
        <CircleCheck className="mx-auto size-12 text-good" strokeWidth={1.7} aria-hidden />
        <h2 className="mt-3 text-xl font-bold">Your booking is sent</h2>
        <p className="mt-1.5">
          {vet.name}, {dayName(done.date)} at {clock(done.start)}.
        </p>
        <p className="mt-3 text-body">The vet confirms it next. You find it in your bookings, and the call button appears there 10 minutes before the start.</p>
        <Link href="/account/bookings" className={buttonClass("primary", "lg", "mt-5 w-full")}>
          See my bookings
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      {problem && !["start_time", "species_id", "pet_name", "problem_note", "mode"].some((name) => error(name as "mode")) && <Notice tone="bad">{problem}</Notice>}

      <fieldset>
        <legend className="mb-2 font-bold text-ink">How do you want to meet?</legend>
        <div className="grid gap-2.5 sm:grid-cols-2">
          <Choice title="Video call" note="From home" value="online" disabled={!vet.modes.includes("online")} {...form.register("mode")} />
          <Choice title="At the chamber" note={vet.modes.includes("chamber") ? "Bring your pet" : "Not offered"} value="chamber" disabled={!vet.modes.includes("chamber")} {...form.register("mode")} />
        </div>
        {error("mode") && <FieldError id="mode">{error("mode")}</FieldError>}
        {mode === "chamber" && <p className="mt-2 text-[15px]">{vet.chamber_address}</p>}
      </fieldset>

      <fieldset>
        <legend className="mb-2 font-bold text-ink">Which day?</legend>
        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 py-1">
          {days.map((day, index) => {
            const [weekday, rest] = [dayName(day, "short").split(" ")[0].replace(",", ""), dayName(day, "short").split(" ").slice(1).join(" ")];
            return (
              <button
                key={day}
                type="button"
                aria-pressed={date === day}
                onClick={() => {
                  form.setValue("date", day);
                  form.setValue("start_time", "");
                }}
                className={clsx(
                  "min-h-15 w-19 shrink-0 rounded-control border text-center leading-tight transition-colors",
                  date === day ? "border-navy bg-navy text-white" : "border-[#b9c3d3] text-ink hover:border-navy hover:bg-navy-soft",
                )}
              >
                <span className="block text-sm">{index === 0 ? "Today" : index === 1 ? "Tomorrow" : weekday}</span>
                <span className="block font-bold">{rest}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset aria-busy={!ready}>
        <legend className="mb-2 font-bold text-ink">What time?</legend>
        {!ready ? (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4" role="status" aria-label="Loading free times">
            {Array.from({ length: 8 }, (_, index) => (
              <div key={index} className="skeleton h-11 !rounded-control" />
            ))}
          </div>
        ) : loaded.error ? (
          <Notice tone="bad" action={<Button size="sm" look="outline" onClick={() => setRound((n) => n + 1)}>Try again</Button>}>
            {loaded.error}
          </Notice>
        ) : free === 0 ? (
          <Notice tone="wait">No free time left on this day. Choose another day.</Notice>
        ) : (
          <div className="grid max-h-65 grid-cols-3 gap-2 overflow-y-auto overscroll-contain p-0.5 sm:grid-cols-4">
            {slots.map((slot) => (
              <button
                key={slot.start}
                type="button"
                disabled={!slot.free}
                aria-pressed={start === slot.start}
                aria-label={`${clock(slot.start)}${slot.free ? "" : ", not free"}`}
                onClick={() => form.setValue("start_time", slot.start, { shouldValidate: true })}
                className={clsx(
                  "min-h-11 rounded-control border text-[15px] font-semibold tabular-nums transition-colors",
                  start === slot.start
                    ? "border-navy bg-navy text-white"
                    : slot.free
                      ? "border-[#b9c3d3] text-ink hover:border-navy hover:bg-navy-soft"
                      : "border-transparent bg-wash font-normal text-[#7d889c] line-through",
                )}
              >
                {clock(slot.start)}
              </button>
            ))}
          </div>
        )}
        {error("start_time") && <FieldError id="start_time">{error("start_time")}</FieldError>}
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="species_id" label="Kind of pet" error={error("species_id")}>
          <Select id="species_id" error={error("species_id")} {...form.register("species_id")}>
            <option value="">Choose</option>
            {species.map((kind) => (
              <option key={kind.id} value={kind.id}>
                {kind.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field id="pet_name" label="Pet's name" error={error("pet_name")}>
          <Input id="pet_name" autoComplete="off" error={error("pet_name")} {...form.register("pet_name")} />
        </Field>
      </div>
      <Field id="problem_note" label="What is wrong?" hint="When it started, eating, sleeping. The vet reads this before the visit." error={error("problem_note")}>
        <Textarea id="problem_note" rows={3} maxLength={500} error={error("problem_note")} {...form.register("problem_note")} />
      </Field>

      <div className="border-t border-line pt-4">
        <p className="mb-3 flex items-baseline justify-between gap-4">
          <span>{start ? `${dayName(date, "short")}, ${clock(start)}` : `${vet.slot_minutes} minute visit`}</span>
          <span className="text-xl font-bold text-navy">{Number(vet.fee) === 0 ? "Free" : taka(vet.fee)}</span>
        </p>
        <Button type="submit" look="sun" size="lg" className="w-full" busy={busy} busyText="Booking">
          Book this time
        </Button>
        <p className="mt-2.5 text-center text-sm text-muted">You pay the vet directly. You can cancel any time before the start.</p>
      </div>
    </form>
  );
}
