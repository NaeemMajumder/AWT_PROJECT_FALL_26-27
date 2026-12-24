const TIME_ZONE = "Asia/Dhaka";

export function taka(value: string | number) {
  const amount = Number(value);
  return "৳" + amount.toLocaleString("en-IN", { maximumFractionDigits: amount % 1 === 0 ? 0 : 2 });
}

export function date(value: string | Date) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: TIME_ZONE }).format(
    new Date(value),
  );
}

export function dateTime(value: string | Date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: TIME_ZONE,
  })
    .format(new Date(value))
    .replace(/\b(am|pm)\b/i, (m) => m.toLowerCase());
}

/** For a plain date like 2026-12-24 that has no time in it */
export function dayName(value: string, style: "long" | "short" = "long") {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: style,
    day: "numeric",
    month: style === "long" ? "long" : "short",
    timeZone: "UTC",
  }).format(new Date(value + "T00:00:00Z"));
}

/** 14:30:00 becomes 2:30 pm */
export function clock(value: string) {
  const [hour, minute] = value.split(":").map(Number);
  const suffix = hour >= 12 ? "pm" : "am";
  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${suffix}`;
}

/** Today in Dhaka as 2026-12-24 */
export function todayInDhaka(offsetDays = 0) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(new Date(Date.now() + offsetDays * 86400000));
}

export function ageInWeeks(birthDate: string) {
  return Math.floor((Date.now() - new Date(birthDate).getTime()) / (7 * 86400000));
}

export function age(birthDate: string) {
  const days = Math.max(0, Math.floor((Date.now() - new Date(birthDate).getTime()) / 86400000));
  if (days < 14) return plural(days, "day");
  if (days < 84) return plural(Math.floor(days / 7), "week");
  const months = Math.floor(days / 30.44);
  if (months < 12) return plural(months, "month");
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return rest && years < 3 ? `${plural(years, "year")} ${plural(rest, "month")}` : plural(years, "year");
}

export function plural(count: number, word: string, many = word + "s") {
  return `${count.toLocaleString("en-IN")} ${count === 1 ? word : many}`;
}

export function timeAgo(value: string) {
  const minutes = Math.floor((Date.now() - new Date(value).getTime()) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return plural(minutes, "minute") + " ago";
  if (minutes < 60 * 24) return plural(Math.floor(minutes / 60), "hour") + " ago";
  if (minutes < 60 * 24 * 7) return plural(Math.floor(minutes / 1440), "day") + " ago";
  return date(value);
}

export function orderNumber(id: string) {
  return "PB-" + id.slice(0, 8).toUpperCase();
}

export function photo(path: string | null | undefined) {
  return path ? "/" + path.replace(/^\//, "") : null;
}

/** The main photo and the ones after it */
export function photosOf(item: { photo_path?: string | null; image_path?: string | null; gallery: string[] }) {
  return [item.photo_path ?? item.image_path, ...(item.gallery ?? [])].filter((path): path is string => !!path);
}

export function initials(name: string) {
  return name
    .replace(/^Dr\.?\s+/i, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");
}

/** Dog becomes dogs, fish stays fish */
export function many(kind: string) {
  const word = kind.toLowerCase();
  return word === "fish" || word.endsWith("s") ? word : word + "s";
}

/** Many people already write the area inside the address, so it is not added twice */
export function chamber(vet: { chamber_address: string; upazila: string; district: string }) {
  return [vet.upazila, vet.district].reduce((text, part) => (text.toLowerCase().includes(part.toLowerCase()) ? text : `${text}, ${part}`), vet.chamber_address);
}
