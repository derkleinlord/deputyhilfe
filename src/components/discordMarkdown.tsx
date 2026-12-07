import type { ReactNode } from "react";

const INLINE = /(\*\*\*.+?\*\*\*|__\*\*.+?\*\*__|\*\*__.+?__\*\*|\*\*.+?\*\*|__.+?__|\*[^*\s][^*]*?\*)/;

/** Rendert Discord-Inline-Formatierung (fett, unterstrichen, kursiv). */
export function renderInline(text: string): ReactNode[] {
  return text.split(INLINE).map((part, i) => {
    if (!part) return null;
    let m = part.match(/^__\*\*(.+)\*\*__$/) ?? part.match(/^\*\*__(.+)__\*\*$/);
    if (m) return <strong key={i}><u>{m[1]}</u></strong>;
    m = part.match(/^\*\*\*(.+)\*\*\*$/);
    if (m) return <strong key={i}><em>{m[1]}</em></strong>;
    m = part.match(/^\*\*(.+)\*\*$/);
    if (m) return <strong key={i}>{m[1]}</strong>;
    m = part.match(/^__(.+)__$/);
    if (m) return <u key={i}>{m[1]}</u>;
    m = part.match(/^\*([^*\s][^*]*)\*$/);
    if (m) return <em key={i}>{m[1]}</em>;
    return part;
  });
}

/** Rendert Akten-Text so, wie Discord ihn anzeigt. */
export function renderDiscordMarkdown(text: string): ReactNode[] {
  const lines = text.split("\n");
  const elements: ReactNode[] = [];
  let key = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.trim() === "") continue;

    if (/^-{10,}$/.test(line.trim())) {
      elements.push(<hr key={key++} />);
      continue;
    }

    const headingMatch = line.match(/^__\*\*(.+)\*\*__$/);
    if (headingMatch) {
      elements.push(
        <p key={key++} className="preview-section-heading">
          <strong><u>{headingMatch[1]}</u></strong>
        </p>
      );
      continue;
    }

    if (/^>\s?/.test(line)) {
      const quoted: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        quoted.push(lines[i].replace(/^>\s?/, ""));
        i++;
      }
      i--;
      elements.push(
        <blockquote key={key++}>
          {quoted.map((q, idx) => (
            <div key={idx}>{q.startsWith("- ") ? <>• {renderInline(q.slice(2))}</> : renderInline(q)}</div>
          ))}
        </blockquote>
      );
      continue;
    }

    if (line.startsWith("- ") || (line.startsWith("-") && !line.startsWith("--"))) {
      const items: string[] = [];
      while (i < lines.length) {
        const l = lines[i];
        if (l.startsWith("- ")) {
          items.push(l.slice(2));
        } else if (l.startsWith("-") && !l.startsWith("--")) {
          items.push(l.slice(1));
        } else {
          break;
        }
        i++;
      }
      i--;
      elements.push(
        <ul key={key++}>
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>
      );
      continue;
    }

    elements.push(<p key={key++}>{renderInline(line)}</p>);
  }

  return elements;
}
