// Server component: simple-icons is only read at build time, so none of it reaches the browser bundle.
// Rendered as the content of one Frosted Folder Lookbook print; --ffl-tint comes from its folder.
import Image from "next/image";
import * as icons from "simple-icons";
import { applyUrl } from "@/content/apply";
import type { Domain, Tool } from "@/content/recruitment";

const bySlug = new Map(Object.values(icons).map((i) => [i.slug, i]));

// Near-black and navy brand colours (Next.js, Apple, Rust, Notion, LLVM, DaVinci…) switch to the ink colour in dark mode.
function isDark(hex: string) {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.25;
}

function ToolLogo({ tool }: { tool: Tool }) {
  if (tool.si) {
    const icon = bySlug.get(tool.si);
    if (!icon) throw new Error(`simple-icons has no "${tool.si}"`);
    return (
      <svg className={`rec-sheet-logo${isDark(icon.hex) ? " is-dark" : ""}`} viewBox="0 0 24 24" role="img" aria-label={tool.name}
        style={{ "--logo": `#${icon.hex}` } as React.CSSProperties}>
        <path d={icon.path} />
      </svg>
    );
  }
  return <Image className="rec-sheet-logo" src={`/logos/${tool.devicon}.svg`} alt={tool.name} width={20} height={20} unoptimized />;
}

export function DomainSheet({ domain }: { domain: Domain }) {
  return (
    <div className="rec-sheet">
      <div className="rec-sheet-head">
        <h3>{domain.name}</h3>
      </div>
      {domain.specialisations && (
        <p className="rec-sheet-pick">
          <span className="study-mono">Pick one</span>
          {domain.specialisations.map((s) => <span key={s} className="rec-sheet-hot">{s}</span>)}
        </p>
      )}
      <ul className="rec-sheet-logos" aria-label="Tools">
        {domain.logos.map((t) =>
          t.si || t.devicon ? (
            <li key={t.name}><span className="rec-sheet-tile"><ToolLogo tool={t} /></span><span aria-hidden="true">{t.name}</span></li>
          ) : (
            <li key={t.name} className="rec-sheet-textchip"><span>{t.name}</span></li>
          ),
        )}
      </ul>
      <ul className="rec-sheet-chips" aria-label="Words you’ll hear">
        {domain.jargon.map((j) => <li key={j}>{j}</li>)}
      </ul>
      <a className="rec-sheet-link" href={applyUrl} target="_blank" rel="noopener noreferrer">Apply<span className="sr-only"> for {domain.name}</span> →</a>
    </div>
  );
}
