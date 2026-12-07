# TalentBridge — Next.js + Neon + Better Auth

TalentBridge is a career exploration prototype based on the PKM-GFT proposal. The interface keeps the five proposal stages: profile and interest exploration, competency assessment, cross-context exploration, skill-gap insights, and career development recommendations.

## Stack
- Next.js App Router + TypeScript
- Neon PostgreSQL
- Prisma ORM 6 with the Neon driver adapter
- Better Auth: email/password and optional Google OAuth
- Tailwind CSS and Recharts

## 1. Requirements
- Node.js 20+
- A Neon project
- (Optional) Google OAuth credentials from Google Cloud Console

## 2. Install
```bash
npm install
```

## 3. Configure Neon
In Neon Console, open **Connect** and copy two connection strings for the same database:
- Pooled connection (hostname contains `-pooler`) → `DATABASE_URL`
- Direct connection (hostname does not contain `-pooler`) → `DIRECT_URL`

Copy `.env.example` to `.env` (or `.env.local`) and fill in both URLs. Using `.env` also lets Prisma CLI read the variables automatically. Keep `sslmode=require` in the connection strings. Never commit `.env.local` or share its passwords.

Generate a strong Better Auth secret:
```bash
npx auth secret
```
Set `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL=http://localhost:3000`, and `NEXT_PUBLIC_APP_URL=http://localhost:3000`.

## 4. Optional Google Login
Create an OAuth 2.0 Web Client in Google Cloud Console. Add this authorized redirect URI:
```
http://localhost:3000/api/auth/callback/google
```
Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env.local`. For production, add the production callback URL in Google Cloud and update the environment variables.

If Google credentials are not configured, email/password authentication still works. Google login is enabled automatically when both Google environment variables exist.

## 5. Create database tables
```bash
npx prisma generate
npx prisma db push
```
`db push` creates the Prisma models in Neon. For a production team workflow, use Prisma migrations instead of repeatedly using `db push`.

## 6. Run
```bash
npm run dev
```
Open http://localhost:3000.

## Included functionality
- Landing page and responsive dashboard UI.
- Sign-up/sign-in using Better Auth email/password; optional Google OAuth.
- Profile and interest form saved to Neon for authenticated users.
- Work-inspired assessment demo; authenticated results are saved to Neon.
- Results page reads the latest saved assessment; local demo fallback remains available.
- Prisma models for users, sessions, OAuth accounts, profiles, competencies, career profiles, cross-context assessment attempts, evidence, recommendations, and consent records.

## Important scope notes
- The three-case assessment remains a demonstration with a predefined answer key. It is not a validated psychometric or recruitment test.
- AI scoring and genuinely adaptive case selection are not implemented yet. The proposal's adaptive mechanism should first use transparent rubric-based rules; machine learning can be considered only after sufficient validated data exists.
- Assessment API routes require a Better Auth session. Profile and attempt data are associated with the authenticated user.
- Before production, add email verification, password reset/email delivery, rate limiting, consent and retention workflows, human-reviewed rubrics, admin role controls, tests, and privacy/security review.
