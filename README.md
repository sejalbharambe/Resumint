# Resumint AI Resume Builder

Production-ready AI resume builder built with Next.js + TypeScript + Tailwind CSS.

## Stack

- Next.js (App Router)
- TypeScript
- Tailwind CSS
- NextAuth.js
- Prisma + SQLite

## Features

- Split layout:
  - Left: live resume preview
  - Right: structured expandable section editor
- Shared resume JSON schema across all templates
- Sections:
  - Personal info, summary, experience, education, skills, projects, certifications, achievements, languages, custom sections
- Add/Edit/Delete/Reorder for list sections
- 3 templates:
  - ATS Classic
  - Modern Professional
  - Minimal Clean
- PDF download via print flow
- JSON download
- ATS score with rule-based checks
- AI text generation:
  - Summary
  - Experience bullets
  - Project descriptions from raw notes
- Authentication:
  - Email/password signup and login
  - Google OAuth
  - Protected dashboard and builder routes
  - User-owned resume CRUD with server-side ownership checks
- AI fallback behavior:
  - Uses mock generator when `OPENAI_API_KEY` is missing or request fails

## Run

```bash
npm install
npm run db:generate
npm run db:push
npm run dev
```

Open `http://localhost:5174`.

## Production Build

```bash
npm run build
npm run start
```

## Environment

Create `.env.local`:

```bash
DATABASE_URL="file:./dev.db"
NEXTAUTH_URL="http://localhost:5174"
NEXTAUTH_SECRET="replace-with-a-long-random-secret"
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
OPENAI_API_KEY="your_key_here"
OPENAI_MODEL="gpt-4.1-mini"
```

### Google OAuth Callback

Configure this callback URL in Google Cloud:

```bash
http://localhost:5174/api/auth/callback/google
```

## Notes

- If Google env vars are omitted, email/password auth still works and the Google button is hidden.
- If `OPENAI_API_KEY` is omitted, the app automatically uses mock AI outputs.
- Resume API access is server-scoped by `userId`, so users can only access their own records.
