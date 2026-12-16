import { useMemo, useState } from "react";
import { Copy, FileDown } from "lucide-react";
import { useApp } from "../store";
import { renderDiscordMarkdown } from "./discordMarkdown";

export default function CasePreview() {
  const { getPreviewText, copyOutput, downloadOutput } = useApp();
  const previewText = getPreviewText();
  const [raw, setRaw] = useState(false);
  const rendered = useMemo(() => renderDiscordMarkdown(previewText), [previewText]);

  return (
    <div className="case-preview-panel">
      <div className="preview-container">
        <div className="preview-header">
          <span className="preview-title">Ausgabe</span>
          <div className="preview-toggle" role="group" aria-label="Ansicht">
            <button type="button" aria-pressed={!raw} onClick={() => setRaw(false)}>Discord</button>
            <button type="button" aria-pressed={raw} onClick={() => setRaw(true)}>Rohtext</button>
          </div>
          <div className="preview-actions">
            <button type="button" className="btn btn-secondary btn-sm" onClick={copyOutput} title="Kopieren">
              <Copy size={14} />
              <span>Kopieren</span>
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={downloadOutput} title="TXT">
              <FileDown size={14} />
              <span>TXT</span>
            </button>
          </div>
        </div>
        <div className={raw ? "case-output case-raw" : "case-output"}>
          {raw ? previewText : rendered}
        </div>
      </div>
    </div>
  );
}
