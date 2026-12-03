# Cohort 37 Alumni Directory

Public alumni directory for Goldman Sachs 10,000 Small Businesses Cohort 37.
An alumni-led directory, not an official Goldman Sachs website.

## What is connected

- Airtable is the source of truth. Existing base and field names are preserved.
- Names, businesses, descriptions, email addresses, phone numbers, cities,
  support needs, support offers, and profile pictures are public.
- Joining requires explicit consent to publish the submitted information.
- New profiles are saved to Airtable and appear in the directory.
- Updates are requests for organizer review, not unauthenticated overwrites.
- City and support-needs filters and text search use the downloaded directory.
- The browser cache lasts one hour, matching Avalon. The API also caches for
  one hour. Manual refresh bypasses the browser cache and refreshes the API;
  a 30-second shared cooldown protects Airtable's quota.
- Photos are selected from the device with a preview. No sign-in is required.
  JPG, PNG and WebP files up to 5 MB and 20 megapixels are accepted.
- No fabricated alumni or example profiles are seeded.

## Secure architecture

The frontend builds to static HTML/CSS/JavaScript for GitHub Pages.
The secure API must remain hosted separately: GitHub Pages cannot run server
code or keep an Airtable credential secret.

The API uses Replit's Airtable connection; no Airtable credentials are included
in the static files or GitHub repository. Do not copy Avalon's `VITE_AIRTABLE_PAT`
pattern: Vite exposes `VITE_*` values to every visitor.

Photo attachments use Airtable's native upload endpoint at
`content.airtable.com`, which is separate from the existing connector's
`api.airtable.com` host. Set `AIRTABLE_ATTACHMENT_TOKEN` as a server-only Replit
secret: an Airtable personal access token with `data.records:write` permission
for the existing Goldman Sachs Cohort 37 base. Do not add it to GitHub Actions
or any `VITE_*` variable. This is a one-time organizer setup, not an alumni login.
Text-only submissions continue to use the connected integration.

Image bytes are validated and re-encoded in server memory, then uploaded directly
to Airtable's Profile Picture attachment field. They are not stored in a database
or a separate storage bucket. A profile with a photo stays hidden until Airtable
confirms the attachment; a failed upload does not overwrite an existing profile.

The static frontend connects to the published API origin using the non-secret
`VITE_DIRECTORY_API_ORIGIN` build setting. Without it the app uses same-origin
`/api`, which is correct for the Replit preview and a combined Replit publish.

## Organizer: reviewing update requests

Open your Cohort 37 Airtable base. Requests appear in the existing table with
names beginning `[UPDATE REQUEST:rec...]`. They are excluded from the public
directory regardless of other field values.

1. Verify that the request came from the profile owner, using a known contact
   method. An email typed into a form is not identity verification.
2. Find the original record using the record ID in the request name/support
   field. Review the proposed values.
3. Copy approved values into the **original** record. The support field on the
   request contains review metadata; copy only the proposed support text.
   Follow the request's `Photo:` instruction: KEEP leaves the existing photo
   unchanged; REPLACE uses the attached photo; REMOVE clears the existing photo.
4. Delete the request after review (or retain it with its request prefix).
   Never remove the prefix to approve it; that would publish a duplicate.
5. Use Refresh Now on the directory, allowing up to 30 seconds for the shared
   refresh cooldown.

There is no admin login, fake verification, or automatic request approval.
Submissions have rate limits, a honeypot, length limits, and server validation.

## GitHub Pages setup

The workflow is manual only and will not publish on a push.

The public site's API origin is `https://10-ksb-alumni-directory.replit.app`.
Keep that Replit deployment running: GitHub Pages serves only the frontend.
The public repository is separate from the original private source snapshot.

1. Publish the combined app/API from Replit when ready. Keep the Airtable
   integration attached.
2. Get the actual published HTTPS origin. Do not use a temporary preview URL.
3. In the GitHub repository, add the **Actions variable**
   `DIRECTORY_API_ORIGIN` with that origin, without `/api`, query strings,
   credentials, or any path.
4. In repository Settings → Pages, select **GitHub Actions** as the source.
   Pages availability for a private repository depends on your GitHub plan;
   choose repository visibility deliberately before publishing.
5. Run **Publish alumni directory to GitHub Pages** from Actions after you
   approve public launch. It builds only the static frontend and uses the
   repository name as its base path.

The backend intentionally allows cross-origin requests for this public
directory. Contact information is public by the project owner's choice.

## Local commands

- `pnpm run typecheck` — TypeScript checks
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API client/schema
- Start preview through the project's existing managed workflows.
