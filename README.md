# UniSync

UniSync helps organize course dates from a syllabus. The first workflow supports PDF upload, AI-assisted date suggestions, source quote/page review, editing, and PostgreSQL persistence. When a syllabus says the exam department will publish a final exam date later, UniSync saves a reminder with its source quote and page. Calendar export is a later step.

## Run locally

Requirements: Node.js 22+ and Docker Desktop (or a local PostgreSQL 17 server).

1. Copy `.env.example` to `.env.local`.
2. Add a Gemini API key to `GEMINI_API_KEY` in `.env.local`. The key stays on the server and is never sent to the browser.
3. Start the local database:

   ```powershell
   docker compose up -d db
   ```

4. Apply the database migration:

   ```powershell
   npm run db:migrate
   ```

   Run this command again whenever a new database migration is added.

5. Start Next.js:

   ```powershell
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000).

To use a PostgreSQL server other than the provided Docker service, set `DATABASE_URL` in `.env.local` to its connection URL.

## Syllabus processing and privacy

PDFs up to 12 MB are sent to Google Gemini for extraction. UniSync does not persist the original PDF; it saves course details, event details, and the returned source quote/page reference. Review every suggestion before saving: model-generated dates and citations can be incorrect. Scanned PDFs may not extract reliably.

This version has no authentication and is intended for local development. Do not expose it on a public network or deploy it for multiple users until authentication, authorization, and request rate limits are added.

## Useful commands

```powershell
npm run dev
npm run lint
npm run build
npm run db:migrate
docker compose down
```
