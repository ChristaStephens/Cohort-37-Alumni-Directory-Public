import sharp from "sharp";
import type { PhotoAttachment } from "@workspace/api-zod";

export class PhotoError extends Error {
  constructor(message: string, public status = 400) { super(message); }
}
export interface PreparedPhoto {
  contentType: "image/jpeg";
  filename: string;
  file: string;
}

export async function preparePhoto(photo: PhotoAttachment): Promise<PreparedPhoto> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(photo.contentType) ||
      photo.data.length % 4 !== 0 || !/^[A-Za-z0-9+/]*={0,2}$/.test(photo.data)) {
    throw new PhotoError("Choose a valid JPG, PNG or WebP image.");
  }
  const bytes = Buffer.from(photo.data, "base64");
  if (!bytes.length || bytes.length > 5 * 1024 * 1024) {
    throw new PhotoError("The photo must be no larger than 5 MB.");
  }
  try {
    const image = sharp(bytes, { limitInputPixels: 20_000_000, animated: false });
    const info = await image.metadata();
    const expected = { jpeg: "image/jpeg", png: "image/png", webp: "image/webp" };
    if (!(info.format && info.format in expected) || (info.pages ?? 1) > 1 ||
        expected[info.format as keyof typeof expected] !== photo.contentType) throw new Error("Invalid image");
    const cleaned = await image.rotate().resize(1200, 1200, { fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 85 }).toBuffer();
    // Image bytes exist only in memory during this request. Airtable stores the
    // persistent attachment; there is no separate anonymous file-storage API.
    return { contentType: "image/jpeg", filename: "profile-photo.jpg", file: cleaned.toString("base64") };
  } catch {
    throw new PhotoError("That photo could not be read. Choose a JPG, PNG or WebP under 5 MB and 20 megapixels.");
  }
}

export function requireAttachmentToken(): string {
  const token = process.env.AIRTABLE_ATTACHMENT_TOKEN;
  if (!token) throw new PhotoError(
    "Photo attachments need a one-time setup by the directory organizer. Your form has not been saved. You can remove the photo to submit without one.",
    503,
  );
  return token;
}

export async function uploadPhotoAttachment(
  baseId: string, recordId: string, photo: PreparedPhoto, token: string, fetcher: typeof fetch = fetch,
): Promise<void> {
  const response = await fetcher(
    `https://content.airtable.com/v0/${baseId}/${recordId}/${encodeURIComponent("Profile Picture")}/uploadAttachment`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(photo),
      signal: AbortSignal.timeout(60000),
    },
  );
  if (!response.ok) throw new PhotoError("Airtable could not attach the photo. Your profile was not published; please try again.", 502);
  const data = await response.json() as { id?: string; fields?: Record<string, unknown> };
  const attachments = Object.values(data.fields ?? {}).filter(Array.isArray).flat();
  if (data.id !== recordId || !attachments.some((a: unknown) =>
    typeof a === "object" && a !== null && "id" in a && "url" in a)) {
    throw new PhotoError("Airtable did not confirm the photo attachment. Please try again.", 502);
  }
}
