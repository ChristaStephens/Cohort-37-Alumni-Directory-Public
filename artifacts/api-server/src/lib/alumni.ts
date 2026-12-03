import { ReplitConnectors } from "@replit/connectors-sdk";
import { JoinDirectoryBody, ListAlumniResponse } from "@workspace/api-zod";
import { preparePhoto, requireAttachmentToken, uploadPhotoAttachment } from "./photo-attachment";

export const BASE_ID = "appkmzBq0nfQsCuLy";
export const TABLE_ID = "tblW7Fb9s1tAyerVL";
export const UPDATE_PREFIX = "[UPDATE REQUEST:";
export const PENDING_PHOTO_PREFIX = "[PENDING PHOTO:";
export const SUPPORT_OPTIONS = [
  "Access to capital", "Financial management", "Marketing and sales",
  "Hiring and talent", "Operations and systems", "Contracts and procurment",
  "Networking and partnerships", "Leadership and strategy", "Legal and compliance",
];
const CACHE_TTL = 60 * 60 * 1000;
const connectors = new ReplitConnectors();
type Directory = ReturnType<typeof ListAlumniResponse.parse>;
type Input = ReturnType<typeof JoinDirectoryBody.parse>;
interface AirtableRecord {
  id: string;
  fields: Record<string, unknown>;
}
let cached: Directory | undefined;
let pending: Promise<Directory> | undefined;
let lastFetch = 0;

async function airtable(path: string, options: { method?: string; headers?: Record<string, string>; body?: string } = {}) {
  const response = await connectors.proxy("airtable", `/v0/${BASE_ID}/${TABLE_ID}${path}`, {
    ...options,
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error(`Airtable returned ${response.status}`);
  return await response.json() as { records: AirtableRecord[]; offset?: string };
}

export function safePhotoUrl(value: unknown): string {
  if (typeof value !== "string" || !value) return "";
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password ||
      url.hostname === "localhost" || url.hostname.endsWith(".local") ||
      /^[\d.]+$/.test(url.hostname) || url.hostname.includes(":")) return "";
    return url.href;
  } catch { return ""; }
}

function parseRecord(record: AirtableRecord) {
  const f = record.fields;
  const text = (key: string) => typeof f[key] === "string" ? f[key] as string : "";
  const photos = f["Profile Picture"];
  const photo = Array.isArray(photos) ? photos[0]?.url : "";
  return {
    id: record.id, name: text("Name"), businessName: text("Business Name"),
    description: text("What does your business do?"), email: text("Email"),
    phone: text("Phone Number"), city: text("City"),
    needs: Array.isArray(f["How can we help?"]) ? f["How can we help?"].filter((n): n is string => typeof n === "string") : [],
    support: text("How would you like to support Cohort 37?"),
    photoUrl: safePhotoUrl(photo),
  };
}

export async function getDirectory(force = false): Promise<Directory> {
  // A short shared cooldown prevents the public refresh button exhausting Airtable's quota.
  if (cached && Date.now() - lastFetch < (force ? 30000 : CACHE_TTL)) return cached;
  if (pending) return pending;
  pending = (async () => {
    const records: AirtableRecord[] = [];
    let offset: string | undefined;
    do {
      const query = new URLSearchParams({ pageSize: "100" });
      if (offset) query.set("offset", offset);
      const data = await airtable(`?${query}`);
      if (!Array.isArray(data.records)) throw new Error("Invalid Airtable response");
      records.push(...data.records);
      offset = typeof data.offset === "string" ? data.offset : undefined;
    } while (offset);
    const alumni = records
      .filter(r => typeof r.fields.Name === "string" && r.fields.Name.trim() &&
        !r.fields.Name.startsWith(UPDATE_PREFIX) && !r.fields.Name.startsWith(PENDING_PHOTO_PREFIX))
      .map(parseRecord)
      .sort((a, b) => a.name.localeCompare(b.name));
    cached = ListAlumniResponse.parse({
      alumni, updatedAt: new Date().toISOString(),
      cacheTtlSeconds: CACHE_TTL / 1000, supportOptions: SUPPORT_OPTIONS,
    });
    lastFetch = Date.now();
    return cached;
  })();
  try { return await pending; } finally { pending = undefined; }
}

export async function submitProfile(input: Input, targetId?: string): Promise<string> {
  // Validate everything and check configuration before writing a record.
  const photo = input.photo ? await preparePhoto(input.photo) : undefined;
  const token = photo ? requireAttachmentToken() : undefined;
  const publicName = targetId ? `${UPDATE_PREFIX}${targetId}] ${input.name.trim()}` : input.name.trim();
  const fields: Record<string, unknown> = {
    "Name": photo ? `${PENDING_PHOTO_PREFIX}] ${input.name.trim()}` : publicName,
    "Business Name": input.businessName.trim(),
    "What does your business do?": input.description.trim(),
    "Email": input.email.trim(),
    "Phone Number": input.phone?.trim() || "",
    "City": input.city.trim(),
    "How can we help?": [...new Set(input.needs)],
    "How would you like to support Cohort 37?": targetId
      ? `UPDATE REQUEST for ${targetId}\nSubmitted ${new Date().toISOString()}\nPhoto: ${input.removePhoto ? "REMOVE existing photo" : photo ? "REPLACE with attached photo" : "KEEP existing photo"}\nRequested support text:\n${input.support.trim()}`
      : input.support.trim(),
  };
  const data = await airtable("", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ records: [{ fields }] }),
  });
  const id = data.records?.[0]?.id;
  if (typeof id !== "string") throw new Error("Airtable did not confirm the submission");
  if (photo && token) {
    try {
      await uploadPhotoAttachment(BASE_ID, id, photo, token);
      await airtable("", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ records: [{ id, fields: { Name: publicName } }] }),
      });
    } catch (error) {
      // Only this newly created, hidden staging record can be removed. Never
      // delete or overwrite the existing alumni record when an update fails.
      try { await airtable(`?records[]=${encodeURIComponent(id)}`, { method: "DELETE" }); } catch { /* remains hidden */ }
      throw error;
    }
  }
  if (!targetId) { cached = undefined; lastFetch = 0; }
  return id;
}
