# GDG on Campus KIIT · Core Team Recruitment

Everything for the 2026 core team recruitment, in two separate apps.

| Folder | What it is | Who uses it | Status |
|---|---|---|---|
| [`applicant/`](applicant/) | Public recruitment site | Students applying | Deployed on Vercel |
| `admin/` | Internal control portal | Organisers and panelists | Not pushed yet |

## `applicant/`: the public site

A static site that tells students about GDG on Campus KIIT and the recruitment, and sends them to the application form.

- What GDG on Campus KIIT is, and how recruitment works: application screening, interviews, then a probation period.
- The 11 domains in three folders (Development, Core Tech, Creative & Growth), each with its tools and the terms you'll hear.
- The application deadline with a live countdown, important dates and an FAQ.
- A placeholder Results page. Results are announced on our social handles and by email.

It has no backend and stores no applicant data. Every **Apply** button opens the Airtable form, set by the
`NEXT_PUBLIC_APPLY_URL` build variable. Applications live in Airtable.

Stack: Next.js 16 (static export), React 19, Tailwind v4. Setup, content editing and deployment are in
[`applicant/README.md`](applicant/README.md).

## `admin/`: the control portal (coming)

The organisers' side of recruitment, working from the applications collected in Airtable:

- View applicants and their resume scores.
- Assign panelists to interviews.
- Manage the recruitment from application to selection.

The code will be pushed to `admin/` separately. It is a separate app from `applicant/` and is not public.
