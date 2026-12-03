import { test } from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { preparePhoto, uploadPhotoAttachment } from "./photo-attachment";

test("valid images are re-encoded for Airtable without retaining filenames or metadata", async () => {
  const bytes = await sharp({ create: { width: 16, height: 16, channels: 3, background: "#7297C5" } }).png().toBuffer();
  const result = await preparePhoto({ filename: "../../photo.png", contentType: "image/png", data: bytes.toString("base64") });
  assert.equal(result.contentType, "image/jpeg");
  assert.equal(result.filename, "profile-photo.jpg");
  assert.equal((await sharp(Buffer.from(result.file, "base64")).metadata()).format, "jpeg");
});

test("invalid image bytes and MIME mismatches are rejected", async () => {
  await assert.rejects(() => preparePhoto({ filename: "fake.jpg", contentType: "image/jpeg", data: Buffer.from("<svg/>").toString("base64") }));
  const bytes = await sharp({ create: { width: 4, height: 4, channels: 3, background: "white" } }).png().toBuffer();
  await assert.rejects(() => preparePhoto({ filename: "fake.jpg", contentType: "image/jpeg", data: bytes.toString("base64") }));
});

test("malformed base64 and images above 5 MB are rejected", async () => {
  await assert.rejects(() => preparePhoto({ filename: "bad.png", contentType: "image/png", data: "https://not-a-file" }));
  await assert.rejects(() => preparePhoto({ filename: "big.png", contentType: "image/png", data: Buffer.alloc(5 * 1024 * 1024 + 1).toString("base64") }), /5 MB/);
});

test("pixel dimensions are limited independently of compressed file size", async () => {
  const bytes = await sharp({ create: { width: 5000, height: 5000, channels: 3, background: "white" } }).png().toBuffer();
  await assert.rejects(() => preparePhoto({ filename: "huge.png", contentType: "image/png", data: bytes.toString("base64") }), /20 megapixels/);
});

test("photo bytes are uploaded to the native Airtable attachment field", async () => {
  const prepared = { filename: "profile-photo.jpg", contentType: "image/jpeg" as const, file: "aW1hZ2U=" };
  const fakeFetch = (async (url, options) => {
    assert.equal(String(url), "https://content.airtable.com/v0/appExample/recExample/Profile%20Picture/uploadAttachment");
    assert.equal(options?.method, "POST");
    assert.deepEqual(JSON.parse(String(options?.body)), prepared);
    return new Response(JSON.stringify({ id: "recExample", fields: { fldPhoto: [{ id: "attExample", url: "https://example.com/photo.jpg" }] } }));
  }) as typeof fetch;
  await uploadPhotoAttachment("appExample", "recExample", prepared, "test-only-not-a-credential", fakeFetch);
});

test("API failures or missing attachment confirmation never report success", async () => {
  const prepared = { filename: "profile-photo.jpg", contentType: "image/jpeg" as const, file: "aW1hZ2U=" };
  await assert.rejects(() => uploadPhotoAttachment("appExample", "recExample", prepared, "test-only",
    (async () => new Response("{}", { status: 403 })) as typeof fetch), /could not attach/);
  await assert.rejects(() => uploadPhotoAttachment("appExample", "recExample", prepared, "test-only",
    (async () => new Response(JSON.stringify({ id: "recExample", fields: {} }))) as typeof fetch), /did not confirm/);
});
