import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { applyUrl } from "@/content/apply";

export function Footer() {
  return (
    <footer className="study-footer">
      <p>
        <strong>GDG on Campus · KIIT</strong>
      </p>
      <p className="study-footer-small">
        Run by students, open to every branch, free since 2017.
      </p>
      <p className="study-local-links">
        <a href={applyUrl} target="_blank" rel="noopener noreferrer">
          Apply <ArrowUpRight aria-hidden="true" />
        </a>
        <Link href="/results">
          Results <ArrowUpRight aria-hidden="true" />
        </Link>
      </p>
    </footer>
  );
}
