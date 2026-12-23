import type { BookedSlot } from "@/types/api";

const minutes = (time: string) => {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
};

const time = (value: number) => `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(value % 60).padStart(2, "0")}`;

/** Every start time in the working day. Taken and past times stay visible but can not be chosen. */
export function slotsFor(vet: { work_start: string; work_end: string; slot_minutes: number }, taken: BookedSlot[], date: string, now: { date: string; minutes: number }) {
  const list: { start: string; free: boolean }[] = [];
  for (let start = minutes(vet.work_start); start + vet.slot_minutes <= minutes(vet.work_end); start += vet.slot_minutes) {
    const end = start + vet.slot_minutes;
    const clash = taken.some((slot) => minutes(slot.start_time) < end && minutes(slot.end_time) > start);
    const past = date < now.date || (date === now.date && start <= now.minutes);
    list.push({ start: time(start), free: !clash && !past });
  }
  return list;
}

/** The clock in Dhaka, wherever the person or the server is */
export function dhakaNow() {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date())
      .map((part) => [part.type, part.value]),
  );
  return { date: `${parts.year}-${parts.month}-${parts.day}`, minutes: Number(parts.hour) * 60 + Number(parts.minute) };
}

/** The next time the clock in Dhaka shows this hour, written for a datetime field */
export function dhakaInput(hour: number) {
  const now = dhakaNow();
  const day = now.minutes < hour * 60 - 5 ? now.date : new Date(new Date(now.date + "T00:00:00Z").getTime() + 86400000).toISOString().slice(0, 10);
  return `${day}T${String(hour).padStart(2, "0")}:00`;
}
