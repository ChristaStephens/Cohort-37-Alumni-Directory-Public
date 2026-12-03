# Cohort 37 Alumni Directory

Public, alumni-run Goldman Sachs 10,000 Small Businesses Cohort 37 directory connected to the owner's existing Airtable base.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/cohort-37-directory/` — static React frontend, served at `/`
- `artifacts/api-server/src/lib/alumni.ts` — Airtable mapping and one-hour shared cache
- `artifacts/api-server/src/routes/alumni.ts` — public directory, registration, update requests
- `lib/api-spec/openapi.yaml` — API source of truth; regenerate clients after changes
- `DIRECTORY-SETUP.md` — organizer review instructions and static hosting setup
- `.github/workflows/publish-directory.yml` — manually triggered GitHub Pages publication

## Architecture decisions

- Preserve the existing Airtable base and schema; do not replace it with PostgreSQL.
- The user chose to make the entire directory, including contact details, public.
- Match Avalon's one-hour browser cache, but never expose Airtable credentials in static JavaScript.
- GitHub Pages hosts the frontend only; a separately published API is required for secure Airtable operations.
- Public updates are manual review requests in Airtable, never unauthenticated overwrites of original profiles.

## Product

Search alumni by name, business or keyword; filter by city and support needs; flip profile cards; view details; join the public directory; request profile edits.

## User preferences

Use the Goldman Sachs 10KSB theme and Avalon-inspired directory interactions. Do not add staff access or a Back to Avalon link.

## Gotchas

- Do not publish update-request records as new profiles. Follow the review process in `DIRECTORY-SETUP.md`.
- The static build needs `VITE_DIRECTORY_API_ORIGIN` pointing at the actual published HTTPS API origin.
- GitHub publication is manual; pushing source must not launch a public site.
- No sign-in is required for browsing, text submissions, or photo uploads.
- Photo attachments use Airtable's native content upload API; `AIRTABLE_ATTACHMENT_TOKEN` is a server-only secret, never a frontend variable.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
