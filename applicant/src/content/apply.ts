// Airtable form link, set at build time (Vercel → Settings → Environment Variables). NEXT_PUBLIC_ values are inlined into the static files.
// Kept out of recruitment.ts, which exports its own `process` and would shadow Node's.
export const applyUrl = process.env.NEXT_PUBLIC_APPLY_URL ?? "";
if (!applyUrl && process.env.NODE_ENV === "production") throw new Error("NEXT_PUBLIC_APPLY_URL is not set");
