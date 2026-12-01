import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowCircle } from "@/components/arrow-circle";
import { Footer } from "@/components/footer";
import { StudyMasthead } from "@/components/study-masthead";
import { deadline, domains } from "@/content/recruitment";
import { applicationsClosed } from "@/lib/application";
import { ApplyForm } from "./apply-form";

export const metadata: Metadata = { title: "Apply" };

export default async function ApplyPage({ searchParams }: { searchParams: Promise<{ domain?: string | string[] }> }) {
  await connection(); // render per request so the form closes exactly at the deadline
  const closed = applicationsClosed();
  const { domain } = await searchParams;
  const initialDomain = domains.some((d) => d.id === domain) ? (domain as string) : "";

  return (
    <div className="study-site">
      <div className="study-wrap">
        <StudyMasthead page="apply" />
        <main className="study-content">
          <section className="study-hero" aria-labelledby="apply-title">
            <span className="study-mono">Core team recruitment · 2026</span>
            <h1 id="apply-title">Apply</h1>
            <p className="study-lead">It takes about 10 minutes. One application per KIIT email, so check your answers before you submit.</p>
            <p className="study-hero-deadline"><span className="study-deadline-dot" aria-hidden="true" /><strong>{closed ? "Applications are closed" : `Closes ${deadline.label}`}</strong></p>
          </section>

          {closed ? (
            <div className="study-syllabus-card">
              <div><h2>Applications are closed</h2><p>The deadline was {deadline.label}. Results will be posted on the Results page.</p></div>
              <Link className="study-cta study-secondary" href="/results">See results <ArrowCircle /></Link>
            </div>
          ) : (
            <ApplyForm initialDomain={initialDomain} />
          )}

          <Footer />
        </main>
      </div>
    </div>
  );
}
