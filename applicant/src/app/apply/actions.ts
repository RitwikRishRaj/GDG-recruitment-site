"use server";

import { deadline } from "@/content/recruitment";
import { applicationsClosed, fields, validateApplication, type Errors } from "@/lib/application";

export type FormState =
  | { status: "idle" }
  | { status: "success" }
  | { status: "error"; message: string; errors: Errors };

const RETRY = "We couldn’t save your application right now. Your answers are still here, so please try again in a minute.";

export async function submitApplication(_prev: FormState, formData: FormData): Promise<FormState> {
  // Honeypot: real users never see or fill this field.
  if (formData.get("company")) return { status: "success" };

  if (applicationsClosed()) {
    return { status: "error", message: "Applications closed on " + deadline.label + ".", errors: {} };
  }

  const { data, errors } = validateApplication(Object.fromEntries(fields.map((f) => [f, formData.get(f)])));
  if (Object.keys(errors).length) return { status: "error", message: "Check the highlighted fields.", errors };

  const url = process.env.APPS_SCRIPT_URL;
  const secret = process.env.APPS_SCRIPT_SECRET;
  if (!url || !secret) {
    console.error("APPS_SCRIPT_URL / APPS_SCRIPT_SECRET are not set");
    return { status: "error", message: RETRY, errors: {} };
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, secret }),
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });
    const result = (await res.json()) as { ok: boolean; error?: string };
    if (result.ok) return { status: "success" };
    if (result.error === "duplicate") {
      return {
        status: "error",
        message: "You’ve already applied with this email.",
        errors: { email: "An application with this email already exists. Contact us if you need to change it." },
      };
    }
    console.error("Apps Script rejected submission:", result.error);
  } catch (err) {
    console.error("Apps Script request failed:", err);
  }
  return { status: "error", message: RETRY, errors: {} };
}
