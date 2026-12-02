import type { Metadata } from "next";
import { Footer } from "@/components/footer";
import { StudyMasthead } from "@/components/study-masthead";
import { results } from "@/content/recruitment";

export const metadata: Metadata = { title: "Results" };

// Placeholder: replace the empty state with the results list once they're out.
export default function ResultsPage() {
  return (
    <div className="study-site">
      <div className="study-wrap">
        <StudyMasthead page="results" />
        <main className="study-content">
          <section className="study-hero" aria-labelledby="results-title">
            <span className="study-mono">Core team recruitment · 2026</span>
            <h1 id="results-title">Results</h1>
            <p className="study-lead">{results.body}</p>
          </section>
          <Footer />
        </main>
      </div>
    </div>
  );
}
