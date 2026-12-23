/** Only addresses inside this site, so a link can not send people somewhere else after login */
export function safeNext(value: string | string[] | undefined) {
  const next = Array.isArray(value) ? value[0] : value;
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) return null;
  return next.startsWith("/login") || next.startsWith("/register") ? null : next;
}
