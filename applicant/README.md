# GDG on Campus · KIIT · Core Team Recruitment

Static recruitment site (Next.js 16 static export, React 19, Tailwind v4). Every Apply button opens the Airtable form.

## Edit content

Everything editable is in **`src/content/recruitment.ts`**: the deadline, hero copy, domains, folders, process dates,
important dates, FAQ and contact link. Before launch set `contact.href` (still a placeholder) and each domain's `lead`.

## Local setup

```bash
npm install
cp .env.example .env.local   # set NEXT_PUBLIC_APPLY_URL to the Airtable form link
npm run dev                  # http://localhost:3000
```

Checks: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` (writes the site to `out/`).

## Deploy (Cloudflare Pages)

1. Connect the repo (Workers Builds). Root directory: `applicant`. Build command: `npm run build`. Deploy command: `npx wrangler deploy` (reads `wrangler.toml`; its `name` must match the Cloudflare project name).
2. Add `NEXT_PUBLIC_APPLY_URL` (the Airtable form link) under **Settings → Build → Variables and secrets** (build variables, not runtime ones).
   It is baked in at build time, so redeploy after changing it. The build fails if it is missing.
