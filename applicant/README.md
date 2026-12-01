# GDG on Campus KIIT · Core Team Recruitment

Recruitment site built on the Cloud Study Jam site's look (same `.study-site` theme, masthead, footer and countdown).
Next.js 16 App Router, React 19, Tailwind v4, lucide-react. Applications go to a Google Sheet through Apps Script.

## Edit content

Everything editable is in **`src/content/recruitment.ts`**: the deadline, hero copy, domains (and their leads),
process dates, the important-dates list, FAQ, contact link and post-submit steps.

Before launch:
- Set `contact.href` to your real email / Instagram / WhatsApp link. It's a placeholder right now.
- Replace each `lead: TBA` with the lead's name.
- Read through the hero, FAQ and domain copy. It's a draft.

The deadline is `deadline.timestamp`. The countdown, the `/apply` page and the server action all read it, so the form closes on its own.

## Local setup

```bash
npm install
cp .env.example .env.local   # fill in both values (see below)
npm run dev                  # http://localhost:3000
```

Checks: `npm run lint`, `npm run typecheck`, `npm test` (validator tests), `npm run build`.

## Form backend (Google Sheet + Apps Script)

1. Create a Google Sheet (owned by the club account) for responses.
2. **Extensions → Apps Script**, replace the code with `apps-script/Code.gs`, and save.
3. **Project Settings → Script properties** → add `SECRET` = a long random string
   (e.g. `node -e "console.log(crypto.randomUUID()+crypto.randomUUID())"`).
4. **Deploy → New deployment → Web app**: *Execute as* **Me**, *Who has access* **Anyone**. Copy the `/exec` URL.
5. Put the URL and secret in `.env.local` (local) and in Vercel (production) as
   `APPS_SCRIPT_URL` and `APPS_SCRIPT_SECRET`.

Rows land in an `Applications` tab (created on the first submission). The script holds a lock and refuses a second
application with an email that's already in column C. If you change `Code.gs`, use **Manage deployments → Edit → New version**
so the URL stays the same.

| Env var | Where | Purpose |
|---|---|---|
| `APPS_SCRIPT_URL` | server only | Apps Script web-app URL |
| `APPS_SCRIPT_SECRET` | server only | Shared secret; stops anyone else writing to the sheet |

Neither variable has the `NEXT_PUBLIC_` prefix, so they never reach the browser bundle. Applicant data only lives in the Sheet. Nothing goes to Git.

## Deploy (Vercel)

1. Push the repo to GitHub and import it in Vercel (framework: Next.js, defaults are fine).
2. Add both env vars under **Settings → Environment Variables** (Production + Preview).
3. Deploy. Then submit a test application and check that a row appears in the Sheet. Delete that row afterwards.

## Results page

`/results` is a placeholder. Edit `src/app/results/page.tsx` when results are ready.
