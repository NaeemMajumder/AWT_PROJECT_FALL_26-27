// Finding things by words. People write in English, in Bangla (বিড়াল) and in Bangla with English letters (biral),
// and they make typing mistakes. All of those should find the same cat.

const MEANINGS: Record<string, string> = {
  বিড়াল: "cat", বেড়াল: "cat", biral: "cat", bilai: "cat",
  কুকুর: "dog", kukur: "dog", kutta: "dog",
  পাখি: "bird", পাখী: "bird", pakhi: "bird",
  খরগোশ: "rabbit", khorgosh: "rabbit",
  মাছ: "fish", mach: "fish", maach: "fish",
  গরু: "cow", goru: "cow", বাছুর: "calf", bachur: "calf",
  ছাগল: "goat", chagol: "goat", মুরগি: "hen", murgi: "hen",
  খাবার: "food", খাদ্য: "food", khabar: "food",
  খেলনা: "toys", khelna: "toys",
  ওষুধ: "medicine", ঔষধ: "medicine", oshudh: "medicine", osudh: "medicine",
  খাঁচা: "cage", khacha: "cage", বিছানা: "bed", bichana: "bed", বেল্ট: "collar",
  ডাক্তার: "vet", ভেট: "vet", চিকিৎসক: "vet", daktar: "vet", doctor: "vet",
  দত্তক: "adopt", নিলাম: "auction",
  chittagong: "chattogram", comilla: "cumilla", bogra: "bogura", jessore: "jashore", barisal: "barishal",
  ঢাকা: "dhaka", চট্টগ্রাম: "chattogram", সিলেট: "sylhet", রাজশাহী: "rajshahi", খুলনা: "khulna", বরিশাল: "barishal", রংপুর: "rangpur",
  ময়মনসিংহ: "mymensingh", কুমিল্লা: "cumilla", গাজীপুর: "gazipur", নারায়ণগঞ্জ: "narayanganj", বগুড়া: "bogura", যশোর: "jashore",
};

// ড় can be saved in two ways that look the same, so both sides use one form
const meanings = new Map(Object.entries(MEANINGS).map(([word, english]) => [word.normalize("NFC"), english]));
const FILLERS = new Set(["for", "a", "an", "the", "and", "in", "of", "জন্য", "এর", "ও", "এবং"]);

/** "বিড়ালের খাবার" becomes ["cat", "food"] */
export function wordsOf(text: string): string[] {
  const all = text.normalize("NFC").toLowerCase().split(/[\s,]+/).filter(Boolean);
  const kept = all.filter((word) => !FILLERS.has(word));
  return (kept.length ? kept : all).map((word) => meanings.get(word) ?? meanings.get(word.replace(/(গুলোর|গুলো|দের|ের|টি|টা|র)$/, "")) ?? word);
}

function exact(text: string, word: string) {
  return text.includes(word) || (word.length > 3 && word.endsWith("s") && text.includes(word.slice(0, -1)));
}

/** How many letters have to change to turn one word into the other */
function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

function close(text: string, word: string) {
  if (exact(text, word)) return true;
  if (word.length < 4) return false;
  const allowed = word.length > 6 ? 2 : 1;
  return text.split(/[^\p{L}\p{N}]+/u).some((other) => other[0] === word[0] && Math.abs(other.length - word.length) <= allowed && distance(word, other) <= allowed);
}

/** Every word must be somewhere in the text. "dogs" also finds "dog". */
export function hasWords(text: string, search: string, loose = false) {
  const all = text.toLowerCase();
  return wordsOf(search).every((word) => (loose ? close : exact)(all, word));
}

/** The exact matches. Only when there are none, the ones with a small spelling mistake. */
export function search<T>(items: T[], read: (item: T) => string, words: string): T[] {
  if (!words.trim()) return items;
  const found = items.filter((item) => hasWords(read(item), words));
  return found.length ? found : items.filter((item) => hasWords(read(item), words, true));
}
