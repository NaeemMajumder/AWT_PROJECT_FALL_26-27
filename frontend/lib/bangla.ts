/** People type ১২৩ as often as 123, and paste numbers with commas and spaces */
export function toEnglishDigits(value: string) {
  return value.replace(/[০-৯]/g, (digit) => String("০১২৩৪৫৬৭৮৯".indexOf(digit)));
}

export function cleanNumber(value: string) {
  return toEnglishDigits(value).replace(/[৳,\s]/g, "");
}

/** +880 1712-345678, 8801712345678 and ০১৭১২৩৪৫৬৭৮ all become 01712345678 */
export function cleanPhone(value: string) {
  const digits = toEnglishDigits(value).replace(/\D/g, "");
  return digits.startsWith("880") ? digits.slice(2) : digits;
}
