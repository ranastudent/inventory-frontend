/** Helpers for reading API payloads whose exact field names may vary between backend versions. */
export function get(obj: unknown, path: string): unknown {
  let cur: any = obj;
  for (const k of path.split(".")) {
    if (cur === null || cur === undefined) return undefined;
    cur = cur[k];
  }
  return cur;
}

/** First defined value among the given dotted paths. */
export function pick<T = unknown>(obj: unknown, ...paths: string[]): T | undefined {
  for (const p of paths) {
    const v = get(obj, p);
    if (v !== undefined && v !== null) return v as T;
  }
  return undefined;
}

/** Rows of a list payload: an array, or the first array under a common key. */
export function rowsOf<T = any>(data: unknown, ...keys: string[]): T[] {
  if (Array.isArray(data)) return data as T[];
  if (!data || typeof data !== "object") return [];
  for (const k of [...keys, "items", "rows", "data", "products", "days", "daily", "series"]) {
    const v = (data as any)[k];
    if (Array.isArray(v)) return v as T[];
  }
  return [];
}
