import type { DayValue } from "@/components/day-bars";

const key = (value: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(value);
const label = (value: Date) => new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", day: "numeric", month: "short" }).format(value);

/** Adds values up per day in Dhaka time. Days without anything are there with a zero. */
export function perDay(items: { at: string; value: number }[], days: number): DayValue[] {
  const sums = new Map<string, number>();
  for (const item of items) {
    const day = key(new Date(item.at));
    sums.set(day, (sums.get(day) ?? 0) + item.value);
  }
  return Array.from({ length: days }, (_, index) => {
    const day = new Date(Date.now() - (days - 1 - index) * 86400000);
    return { label: label(day), value: sums.get(key(day)) ?? 0 };
  });
}
