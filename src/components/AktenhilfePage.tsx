import { useEffect, useRef, useState } from "react";
import { Copy, Check, Send, RotateCcw, Shield } from "lucide-react";
import { useAuth } from "../auth";
import { renderDiscordMarkdown } from "./discordMarkdown";
import { aktenhilfeApi } from "../api";
import type { AktenhilfeBlock, ChatMessage } from "../types";

const BLOCK_LIMIT = 3800;

const quickStarts = [
  "Tatakte",
  "Anzeige",
  "Mahnung",
  "Wochenbericht",
  "Auslagenprüfung",
  "Badfrak-Akte",
  "Abhandlung",
];

interface Entry extends ChatMessage {
  blocks?: AktenhilfeBlock[];
}

type Part = { type: "text"; text: string } | { type: "code"; index: number };

/** Zerlegt eine Antwort in Textteile und Codeblöcke (in derselben Reihenfolge wie extractBlocks im Server). */
function splitReply(reply: string): Part[] {
  const parts: Part[] = [];
  const re = /```[^\n`]*\n[\s\S]*?```/g;
  let last = 0;
  let index = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(reply)) !== null) {
    const before = reply.slice(last, m.index).trim();
    if (before) parts.push({ type: "text", text: before });
    parts.push({ type: "code", index: index++ });
    last = m.index + m[0].length;
  }
  const rest = reply.slice(last).trim();
  if (rest) parts.push({ type: "text", text: rest });
  return parts;
}

function CodeCard({ block }: { block: AktenhilfeBlock }) {
  const [copied, setCopied] = useState(false);
  const [preview, setPreview] = useState(false);
  const over = block.length > BLOCK_LIMIT;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(block.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Zwischenablage nicht verfügbar
    }
  };

  return (
    <div className="ah-code">
      <div className="ah-code-head">
        <span className={over ? "ah-count ah-count-over" : "ah-count"}>
          {block.length} / {BLOCK_LIMIT} Zeichen
        </span>
        <div className="preview-toggle" role="group" aria-label="Ansicht">
          <button type="button" aria-pressed={!preview} onClick={() => setPreview(false)}>Rohtext</button>
          <button type="button" aria-pressed={preview} onClick={() => setPreview(true)}>Vorschau</button>
        </div>
        <button type="button" className="btn btn-secondary btn-xs" onClick={copy}>
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? "Kopiert" : "Kopieren"}
        </button>
      </div>
      {preview ? (
        <div className="case-output ah-preview">{renderDiscordMarkdown(block.text)}</div>
      ) : (
        <pre>{block.text}</pre>
      )}
    </div>
  );
}

function Message({ entry, username }: { entry: Entry; username: string }) {
  const isUser = entry.role === "user";
  const blocks = entry.blocks ?? [];
  return (
    <div className="ah-msg">
      <div className={isUser ? "ah-avatar" : "ah-avatar ah-avatar-bot"} aria-hidden="true">
        {isUser ? username.slice(0, 1).toUpperCase() : <Shield size={18} />}
      </div>
      <div className="ah-body">
        <div className="ah-author">{isUser ? username : "Aktenhilfe"}</div>
        {isUser ? (
          <div className="ah-text">{entry.content}</div>
        ) : (
          splitReply(entry.content).map((p, i) =>
            p.type === "text" ? (
              <div key={i} className="ah-text">{p.text}</div>
            ) : blocks[p.index] ? (
              <CodeCard key={i} block={blocks[p.index]} />
            ) : null
          )
        )}
      </div>
    </div>
  );
}

export default function AktenhilfePage() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const username = user?.username ?? "Du";
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [entries, loading]);

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || loading) return;
    const next: Entry[] = [...entries, { role: "user", content }];
    setEntries(next);
    setInput("");
    setError(null);
    setLoading(true);
    try {
      const res = await aktenhilfeApi(next.map(({ role, content }) => ({ role, content })));
      setEntries([...next, { role: "assistant", content: res.reply, blocks: res.blocks }]);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ah-page">
      <div className="ah-toolbar">
        <div className="ah-chips">
          {quickStarts.map((q) => (
            <button
              key={q}
              type="button"
              className="btn btn-secondary btn-xs"
              disabled={loading}
              onClick={() => send(`Ich möchte eine ${q} erstellen.`)}
            >
              {q}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-xs"
          disabled={loading || entries.length === 0}
          onClick={() => { setEntries([]); setError(null); }}
        >
          <RotateCcw size={14} /> Neuer Chat
        </button>
      </div>

      <div className="ah-chat">
        {entries.length === 0 && (
          <p className="ah-hint">
            Beschreibe den Fall frei oder wähle oben eine Aktenart. Die Aktenhilfe fragt fehlende
            Pflichtangaben nach und liefert die Akte in kopierbaren Discord-Blöcken.
          </p>
        )}
        {entries.map((e, i) => <Message key={i} entry={e} username={username} />)}
        {loading && <div className="ah-typing" role="status">Aktenhilfe schreibt…</div>}
        {error && <div className="ah-error">{error}</div>}
        <div ref={endRef} />
      </div>

      <form
        className="ah-input"
        onSubmit={(e) => { e.preventDefault(); send(input); }}
      >
        <textarea
          rows={1}
          aria-label="Nachricht an die Aktenhilfe"
          value={input}
          placeholder="Nachricht an #aktenhilfe (Strg+Enter zum Senden)"
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
              e.preventDefault();
              send(input);
            }
          }}
        />
        <button type="submit" className="btn btn-primary" disabled={loading || !input.trim()}>
          <Send size={14} /> Senden
        </button>
      </form>
    </div>
  );
}
