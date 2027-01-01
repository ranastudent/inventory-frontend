import { Fragment } from "react";

/** Inline **bold** (the AI writes Markdown) as <strong>; everything else stays plain text. */
function inline(text: string) {
  return text.split(/(\*\*[^*\n]+\*\*)/g).map((part, i) =>
    /^\*\*[^*\n]+\*\*$/.test(part) ? <strong key={i}>{part.slice(2, -2)}</strong> : <Fragment key={i}>{part.replace(/\*\*/g, "")}</Fragment>
  );
}

/**
 * Shows an AI answer: **bold** becomes bold, "* " or "- " lines become bullets,
 * "#" headings lose their marks. No HTML from the answer is ever rendered.
 */
export function AiText({ text, className }: { text: string; className?: string }) {
  const lines = text.replace(/\r/g, "").split("\n");
  return (
    <div className={className}>
      {lines.map((raw, i) => {
        const bullet = /^\s*[*-]\s+/.exec(raw);
        const line = raw.replace(/^\s*#{1,6}\s+/, "");
        if (bullet)
          return (
            <div key={i} className="flex gap-1.5 pl-1">
              <span aria-hidden>•</span>
              <span>{inline(line.slice(bullet[0].length))}</span>
            </div>
          );
        return line.trim() ? <div key={i}>{inline(line)}</div> : <div key={i} className="h-2" />;
      })}
    </div>
  );
}
