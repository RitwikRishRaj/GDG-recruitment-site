import { Mail } from "lucide-react";
import { ArrowCircle } from "@/components/arrow-circle";
import { StudyMasthead } from "@/components/study-masthead";
import { Footer } from "@/components/footer";
import { DeadlineCountdown } from "@/components/deadline-countdown";
import { DomainSheet } from "@/components/domain-sheet";
import { FrostedFolderLookbook } from "@/components/ui/frosted-folder-lookbook";
import { applyUrl } from "@/content/apply";
import { contact, deadline, domains, faq, folders, hero, important, process } from "@/content/recruitment";

export default function HomePage() {
  return (
    <div className="study-site">
      <div className="study-wrap">
        <StudyMasthead page="home" />

        <main className="study-content">
          <section className="study-hero" aria-labelledby="hero-title">
            <span className="study-dots study-dots-blue" aria-hidden="true" />
            <span className="study-dots study-dots-green" aria-hidden="true" />
            <span className="study-mono">{hero.overline}</span>
            <h1 id="hero-title">{hero.title}</h1>
            <div className="study-badges">
              <span className="study-year">{hero.year}</span>
              <div className="study-tagline" aria-label={hero.tagline.join(" ")}>
                {hero.tagline.map((word) => <span key={word}>{word}</span>)}
              </div>
            </div>
            <p className="study-lead">{hero.lead}</p>
            <div className="study-actions">
              <div className="study-cta-block">
                <div className="study-notice"><span className="study-bang" aria-hidden="true">!</span><p>{hero.notice}</p></div>
                <div className="study-cta-row">
                  <a className="study-cta study-primary" href={applyUrl} target="_blank" rel="noopener noreferrer">Apply now <ArrowCircle /></a>
                  <a className="study-cta study-secondary" href="#domains">See domains <ArrowCircle /></a>
                </div>
                <p className="study-hero-deadline"><span className="study-deadline-dot" aria-hidden="true" /><strong>Apply by {deadline.short}</strong></p>
              </div>
            </div>
          </section>

          <section id="domains" aria-labelledby="domains-title">
            <div className="study-section-title"><span className="study-mono">{domains.length} domains · 3 folders</span><h2 id="domains-title">Find your team.</h2><p>Open a folder to see its domains, the tools you’ll use and the words you’ll hear.</p></div>
            <FrostedFolderLookbook
              folders={folders.map((f) => ({
                id: f.id,
                title: f.title,
                tab: `${f.title} · ${f.domains.length}`,
                subtitle: f.subtitle,
                line: `${f.domains.length} domains`,
                footer: f.footer,
                wordmark: f.wordmark,
                tint: `var(--${f.tint})`,
                sheets: f.domains.map((id) => {
                  const i = domains.findIndex((d) => d.id === id);
                  return { title: domains[i].name, content: <DomainSheet domain={domains[i]} /> };
                }),
              }))}
            />
          </section>

          <section id="process" aria-labelledby="process-title">
            <div className="study-section-title"><span className="study-mono">How it works</span><h2 id="process-title">Two steps. That’s it.</h2></div>
            <ol className="study-steps rec-steps">
              {process.map((step, i) => (
                <li key={step.title} className={`study-step ${i === 0 ? "study-step-one" : ""}`} data-tint={i === 0 ? undefined : "green"}>
                  <div className="study-step-head"><span className="study-num" aria-hidden="true">{i + 1}</span><h3>{step.title}</h3></div>
                  <span className="study-mono">{step.when}</span>
                  <p>{step.body}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="study-important rec-important" aria-labelledby="important-title">
            <div>
              <h2 id="important-title">Important dates</h2>
              <ul>
                {important.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
            <DeadlineCountdown />
          </section>

          <section id="faq" aria-labelledby="faq-title">
            <div className="study-section-title"><span className="study-mono">FAQ</span><h2 id="faq-title">Good questions.</h2></div>
            <div className="rec-faq">
              {faq.map((item) => (
                <details key={item.q} className="study-collapsible">
                  <summary className="study-summary"><h3 className="rec-q">{item.q}</h3></summary>
                  <p className="rec-a">{item.a}</p>
                </details>
              ))}
            </div>
          </section>

          <section id="help" className="study-help" aria-labelledby="help-title">
            <div className="study-help-banner">
              <span className="study-help-icon"><Mail aria-hidden="true" /></span>
              <div><h2 id="help-title">{contact.heading}</h2><p>{contact.body}</p></div>
              <a className="study-cta study-primary" href={contact.href} target="_blank" rel="noopener noreferrer">{contact.label} <ArrowCircle /></a>
            </div>
          </section>

          <Footer />
        </main>
      </div>
    </div>
  );
}
