// Per-instance limiter. Enough for one server; move to Redis before scaling out.
const hits = new Map<string, number[]>();

export function allow(id: string, limit: number, windowMs: number, now = Date.now()) {
  if (hits.size > 5000) hits.clear();
  const recent = (hits.get(id) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) return false;
  hits.set(id, [...recent, now]);
  return true;
}

export const clientIp = (h: Headers) => h.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
