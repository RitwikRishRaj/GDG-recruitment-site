// Shared by the browser (inline errors before submit) and the server action (the real gate).
import { collegeEmailDomain, deadline, domains, years } from "../content/recruitment.ts";

export const applicationsClosed = () => Date.now() >= Date.parse(deadline.timestamp);

export const WHY_MIN = 30;
export const WHY_MAX = 500;

export const fields = [
  "name", "email", "roll", "year", "branch", "phone",
  "domain1", "spec1", "domain2", "spec2", "why", "github", "portfolio", "linkedin", "resume",
] as const;
export const linkFields = ["github", "portfolio", "linkedin", "resume"] as const;

export type Field = (typeof fields)[number];
export type Application = Record<Field, string>;
export type Errors = Partial<Record<Field, string>>;

const domainIds = new Set(domains.map((d) => d.id));
export const specialisationsOf = (id: string) => domains.find((d) => d.id === id)?.specialisations ?? [];
const emailPattern = new RegExp(`^[^\\s@]+@${collegeEmailDomain.replaceAll(".", "\\.")}$`);

function isHttpUrl(value: string) {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

export function validateApplication(raw: Partial<Record<Field, unknown>>) {
  const data = {} as Application;
  for (const f of fields) {
    const v = raw[f];
    data[f] = typeof v === "string" ? v.trim() : "";
  }
  data.email = data.email.toLowerCase();
  data.phone = data.phone.replace(/[\s-]/g, "");

  const errors: Errors = {};
  if (data.name.length < 2 || data.name.length > 80) errors.name = "Enter your full name.";
  if (!emailPattern.test(data.email)) errors.email = `Use your @${collegeEmailDomain} email address.`;
  if (!/^\d{6,10}$/.test(data.roll)) errors.roll = "Enter your roll number, digits only.";
  if (!years.includes(data.year)) errors.year = "Choose your year.";
  if (data.branch.length < 2 || data.branch.length > 60) errors.branch = "Enter your branch, e.g. CSE.";
  if (!/^(\+91)?[6-9]\d{9}$/.test(data.phone)) errors.phone = "Enter a 10-digit Indian mobile number.";
  if (!domainIds.has(data.domain1)) errors.domain1 = "Choose your first domain.";
  if (data.domain2 && !domainIds.has(data.domain2)) errors.domain2 = "Choose a valid second domain, or leave it empty.";
  for (const [d, s] of [["domain1", "spec1"], ["domain2", "spec2"]] as const) {
    const options = specialisationsOf(data[d]);
    if (!options.length) data[s] = ""; // domain has no specialisations: drop whatever was sent
    else if (!options.includes(data[s])) errors[s] = "Choose a specialisation.";
  }
  // Same domain twice is only allowed with two different specialisations.
  if (data.domain2 && data.domain2 === data.domain1) {
    if (!specialisationsOf(data.domain1).length) errors.domain2 = "Pick a different second domain, or leave it empty.";
    else if (data.spec1 && data.spec2 === data.spec1) errors.spec2 = "Pick a different specialisation from your first choice.";
  }
  if (data.why.length < WHY_MIN) errors.why = `Tell us a bit more (at least ${WHY_MIN} characters).`;
  else if (data.why.length > WHY_MAX) errors.why = `Keep it under ${WHY_MAX} characters.`;
  for (const f of linkFields) {
    if (data[f] && (data[f].length > 300 || !isHttpUrl(data[f]))) errors[f] = "Enter a full link starting with https://";
  }
  return { data, errors };
}
