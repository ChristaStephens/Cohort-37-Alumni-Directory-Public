import type { Directory, Alumni } from "@workspace/api-client-react";

const KEY = "cohort37.directory.v1";
export const CACHE_TTL_MS = 60 * 60 * 1000;

type Cached = { savedAt: number; data: Directory };

function isStr(v: unknown): v is string {
  return typeof v === "string";
}

function isAlumni(v: unknown): v is Alumni {
  if (!v || typeof v !== "object") return false;
  const a = v as Record<string, unknown>;
  return (
    ["id", "name", "businessName", "description", "email", "phone", "city", "support", "photoUrl"].every((k) => isStr(a[k])) &&
    Array.isArray(a.needs) &&
    a.needs.every(isStr)
  );
}

export function isDirectory(v: unknown): v is Directory {
  if (!v || typeof v !== "object") return false;
  const d = v as Record<string, unknown>;
  return (
    Array.isArray(d.alumni) &&
    d.alumni.every(isAlumni) &&
    isStr(d.updatedAt) &&
    typeof d.cacheTtlSeconds === "number" &&
    Array.isArray(d.supportOptions) &&
    d.supportOptions.every(isStr)
  );
}

export function readCache(): Cached | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") throw new Error("bad");
    const c = parsed as Record<string, unknown>;
    if (typeof c.savedAt !== "number" || !isDirectory(c.data)) throw new Error("bad");
    if (Date.now() - c.savedAt > CACHE_TTL_MS) {
      window.localStorage.removeItem(KEY);
      return null;
    }
    return { savedAt: c.savedAt, data: c.data };
  } catch {
    try {
      window.localStorage.removeItem(KEY);
    } catch {
      /* storage unavailable */
    }
    return null;
  }
}

export function writeCache(data: Directory) {
  try {
    if (!isDirectory(data)) return;
    window.localStorage.setItem(KEY, JSON.stringify({ savedAt: Date.now(), data }));
  } catch {
    /* storage unavailable or full */
  }
}

export function clearCache() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* storage unavailable */
  }
}
