// Filters where a person can pick more than one answer. The address keeps them as a,b,c.
// Answers in the same filter widen the list, different filters narrow it down.

export interface Option {
  value: string;
  label: string;
  count: number;
}

export function listOf(text: string) {
  return text
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

export function matches(chosen: string[], value: string | null | undefined) {
  return chosen.length === 0 || (!!value && chosen.includes(value.toLowerCase()));
}

/** Counts how many items each answer would leave. Chosen answers stay visible even when the count is zero. */
export function count<T>(items: T[], read: (item: T) => string | null | undefined, chosen: string[], label: (value: string) => string = (v) => v): Option[] {
  const found = new Map<string, { label: string; count: number }>();
  for (const item of items) {
    const name = read(item);
    if (!name) continue;
    const entry = found.get(name.toLowerCase()) ?? { label: label(name), count: 0 };
    entry.count++;
    found.set(name.toLowerCase(), entry);
  }
  for (const value of chosen) if (!found.has(value)) found.set(value, { label: label(value.charAt(0).toUpperCase() + value.slice(1)), count: 0 });
  return [...found].map(([value, entry]) => ({ value, ...entry })).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

/** Every word must be somewhere in the text. "dogs" also finds "dog". */
export function hasWords(text: string, search: string) {
  const all = text.toLowerCase();
  return search
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => all.includes(word) || (word.length > 3 && word.endsWith("s") && all.includes(word.slice(0, -1))));
}
