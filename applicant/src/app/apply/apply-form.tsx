"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowCircle } from "@/components/arrow-circle";
import { collegeEmailDomain, domains, successSteps, years } from "@/content/recruitment";
import { WHY_MAX, fields, specialisationsOf, validateApplication, type Errors, type Field } from "@/lib/application";
import { submitApplication, type FormState } from "./actions";

const initialState: FormState = { status: "idle" };

export function ApplyForm({ initialDomain = "" }: { initialDomain?: string }) {
  const [state, formAction, pending] = useActionState(submitApplication, initialState);
  const [clientErrors, setClientErrors] = useState<Errors | null>(null);
  const [whyLength, setWhyLength] = useState(0);
  const [chosen, setChosen] = useState([initialDomain, ""]);

  if (state.status === "success") return <SuccessCard />;

  const errors = clientErrors ?? (state.status === "error" ? state.errors : {});
  const message = clientErrors ? "Check the highlighted fields." : state.status === "error" ? state.message : null;

  // Calling formAction ourselves (instead of letting <form action> run) keeps the fields filled after a failed submit.
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const { errors } = validateApplication(Object.fromEntries(fields.map((f) => [f, formData.get(f)])));
    const firstInvalid = fields.find((f) => errors[f]);
    if (firstInvalid) {
      setClientErrors(errors);
      (form.elements.namedItem(firstInvalid) as HTMLElement | null)?.focus();
      return;
    }
    setClientErrors(null);
    startTransition(() => formAction(formData));
  }

  const input = (name: Field) => ({
    id: name,
    name,
    className: "rec-input",
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });

  // Rendered only for domains with specialisations; key resets the pick when the domain changes.
  const specField = (name: "spec1" | "spec2", domainId: string) => {
    const options = specialisationsOf(domainId);
    if (!options.length) return null;
    return (
      <F key={`${name}-${domainId}`} name={name} label="Specialisation" hint={`for ${domains.find((d) => d.id === domainId)?.name}`} errors={errors}>
        <select {...input(name)} defaultValue="">
          <option value="" disabled>Choose a specialisation</option>
          {options.map((o) => <option key={o}>{o}</option>)}
        </select>
      </F>
    );
  };

  return (
    <form className="rec-form" action={formAction} onSubmit={onSubmit} noValidate>
      {message && <p className="rec-form-alert rec-full" role="alert">{message}</p>}

      <h2 className="study-mono rec-full">About you</h2>
      <F name="name" label="Full name" errors={errors}><input {...input("name")} autoComplete="name" maxLength={80} /></F>
      <F name="email" label="College email" errors={errors}><input {...input("email")} type="email" autoComplete="email" placeholder={`rollno@${collegeEmailDomain}`} /></F>
      <F name="roll" label="Roll number" errors={errors}><input {...input("roll")} inputMode="numeric" maxLength={10} /></F>
      <F name="phone" label="Phone" errors={errors}><input {...input("phone")} type="tel" autoComplete="tel" placeholder="98765 43210" /></F>
      <F name="year" label="Year" errors={errors}>
        <select {...input("year")} defaultValue="">
          <option value="" disabled>Choose your year</option>
          {years.map((y) => <option key={y}>{y}</option>)}
        </select>
      </F>
      <F name="branch" label="Branch" errors={errors}><input {...input("branch")} placeholder="CSE, IT, ECE…" maxLength={60} /></F>

      <h2 className="study-mono rec-full">Your domains</h2>
      <F name="domain1" label="First choice" errors={errors}>
        <select {...input("domain1")} defaultValue={initialDomain} onChange={(e) => setChosen([e.target.value, chosen[1]])}>
          <option value="" disabled>Choose a domain</option>
          {domains.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </F>
      {specField("spec1", chosen[0])}
      <F name="domain2" label="Second choice" hint="optional" errors={errors}>
        <select {...input("domain2")} defaultValue="" onChange={(e) => setChosen([chosen[0], e.target.value])}>
          <option value="">No second choice</option>
          {domains.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </F>
      {specField("spec2", chosen[1])}
      <F name="why" label="Why this domain?" errors={errors} full>
        <textarea {...input("why")} rows={6} maxLength={WHY_MAX} onChange={(e) => setWhyLength(e.target.value.length)} />
        <span className="rec-count" aria-live="polite">{whyLength} / {WHY_MAX}</span>
      </F>

      <h2 className="study-mono rec-full">Links <span className="rec-optional">all optional</span></h2>
      <F name="github" label="GitHub" errors={errors}><input {...input("github")} type="url" placeholder="https://github.com/you" /></F>
      <F name="linkedin" label="LinkedIn" errors={errors}><input {...input("linkedin")} type="url" placeholder="https://linkedin.com/in/you" /></F>
      <F name="portfolio" label="Portfolio" errors={errors}><input {...input("portfolio")} type="url" placeholder="https://" /></F>
      <F name="resume" label="Resume link" hint="Drive / PDF, viewable by anyone" errors={errors}><input {...input("resume")} type="url" placeholder="https://" /></F>

      <div className="rec-hp" aria-hidden="true">
        <label htmlFor="company">Company</label>
        <input id="company" name="company" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="rec-full rec-submit">
        <button type="submit" className="study-cta study-primary" disabled={pending}>
          {pending ? "Submitting…" : "Submit application"} <ArrowCircle />
        </button>
      </div>
    </form>
  );
}

function F({ name, label, hint, errors, full, children }: {
  name: Field; label: string; hint?: string; errors: Errors; full?: boolean; children: ReactNode;
}) {
  return (
    <div className={`rec-field ${full ? "rec-full" : ""}`}>
      <label htmlFor={name}>{label}{hint && <span className="rec-optional"> {hint}</span>}</label>
      {children}
      {errors[name] && <p id={`${name}-error`} className="rec-error">{errors[name]}</p>}
    </div>
  );
}

function SuccessCard() {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <div className="study-credit-card rec-success" role="status">
      <span className="study-mono">Application received</span>
      <h3 ref={heading} tabIndex={-1}>Thanks, your application is in.</h3>
      <ol>{successSteps.map((s) => <li key={s}>{s}</li>)}</ol>
      <Link className="study-cta study-secondary" href="/#domains">Back to domains <ArrowCircle /></Link>
    </div>
  );
}
