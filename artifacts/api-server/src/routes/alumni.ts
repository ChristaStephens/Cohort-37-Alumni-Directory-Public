import express, { Router, type IRouter, type Request, type Response } from "express";
import rateLimit from "express-rate-limit";
import {
  JoinDirectoryBody, JoinDirectoryResponse, ListAlumniResponse,
  RefreshDirectoryResponse, RequestProfileUpdateBody,
  RequestProfileUpdateParams, RequestProfileUpdateResponse,
} from "@workspace/api-zod";
import { getDirectory, safePhotoUrl, submitProfile, SUPPORT_OPTIONS, UPDATE_PREFIX, PENDING_PHOTO_PREFIX } from "../lib/alumni";
import { PhotoError } from "../lib/photo-attachment";

const router: IRouter = Router();
const writeLimit = rateLimit({
  windowMs: 60 * 60 * 1000, limit: 10, standardHeaders: "draft-7", legacyHeaders: false,
  message: { error: "Too many submissions. Please try again in an hour." },
});
const refreshLimit = rateLimit({
  windowMs: 60 * 1000, limit: 5, standardHeaders: "draft-7", legacyHeaders: false,
  message: { error: "Please wait a minute before refreshing again." },
});

router.get("/alumni", async (req, res): Promise<void> => {
  try {
    res.set("Cache-Control", "no-store").json(ListAlumniResponse.parse(await getDirectory()));
  } catch {
    req.log.error("Unable to load alumni from Airtable");
    res.status(502).json({ error: "The directory could not be loaded from Airtable. Please try again shortly." });
  }
});

router.post("/alumni/refresh", refreshLimit, async (req, res): Promise<void> => {
  try {
    res.set("Cache-Control", "no-store").json(RefreshDirectoryResponse.parse(await getDirectory(true)));
  } catch {
    req.log.error("Unable to refresh alumni from Airtable");
    res.status(502).json({ error: "Airtable could not be refreshed. Your previous directory has not been changed." });
  }
});

async function handleSubmission(req: Request, res: Response, isUpdate: boolean): Promise<void> {
  const schema = isUpdate ? RequestProfileUpdateBody : JoinDirectoryBody;
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Please check the required fields and email address." });
    return;
  }
  const input = parsed.data;
  if (!input.consent || !input.name.trim() || !input.businessName.trim() ||
      !input.description.trim() || !input.city.trim() ||
      input.name.trim().startsWith(UPDATE_PREFIX) ||
      input.name.trim().startsWith(PENDING_PHOTO_PREFIX) ||
      input.needs.some(n => !SUPPORT_OPTIONS.includes(n)) ||
      (input.photo && input.removePhoto) ||
      (input.photoUrl && !safePhotoUrl(input.photoUrl))) {
    res.status(400).json({ error: "Public listing consent and valid profile details are required. Choose either a new photo or photo removal." });
    return;
  }
  let targetId: string | undefined;
  if (isUpdate) {
    const params = RequestProfileUpdateParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: "Invalid alumni profile." });
      return;
    }
    targetId = params.data.id;
  }
  try {
    const directory = await getDirectory();
    if (targetId && !directory.alumni.some(a => a.id === targetId)) {
      res.status(404).json({ error: "This alumni profile could not be found. Refresh the directory and try again." });
      return;
    }
    if (!targetId && directory.alumni.some(a => a.email.toLowerCase() === input.email.trim().toLowerCase())) {
      res.status(409).json({ error: "A profile already uses this email. Please request a profile update instead." });
      return;
    }
    const id = await submitProfile(input, targetId);
    const payload = {
      id,
      message: targetId
        ? "Your update request was saved to Airtable for manual review. Your public profile will stay unchanged until the directory organizer applies it."
        : "Your profile was saved to Airtable and added to the public directory.",
    };
    res.status(201).json((isUpdate ? RequestProfileUpdateResponse : JoinDirectoryResponse).parse(payload));
  } catch (error) {
    if (error instanceof PhotoError) {
      res.status(error.status).json({ error: error.message });
      return;
    }
    req.log.error("Unable to submit alumni information to Airtable");
    res.status(502).json({ error: "Airtable did not confirm your submission. Please check the directory before retrying to avoid duplicates." });
  }
}
const submissionJson = express.json({ limit: "8mb" });
router.post("/alumni", writeLimit, submissionJson, (req, res) => handleSubmission(req, res, false));
router.post("/alumni/:id/requests", writeLimit, submissionJson, (req, res) => handleSubmission(req, res, true));
export default router;
