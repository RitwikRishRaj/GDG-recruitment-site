import { ArrowRight } from "lucide-react";

export function ArrowCircle({ className = "" }: { className?: string }) {
  return <span className={`go ${className}`} aria-hidden="true"><ArrowRight /></span>;
}
