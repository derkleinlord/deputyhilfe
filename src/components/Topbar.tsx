import { useRef } from "react";
import { Download, Upload } from "lucide-react";
import { useApp } from "../store";
import { useAuth } from "../auth";

const channels: Record<string, { name: string; desc: string }> = {
  write: { name: "akte-schreiben", desc: "Akten aus Vorlagen erstellen" },
  templates: { name: "vorlagen", desc: "Vorlagen bearbeiten" },
  users: { name: "admin", desc: "Nutzer verwalten" },
  telegramlists: { name: "telegrammlisten", desc: "Listen führen und teilen" },
  aktenhilfe: { name: "aktenhilfe", desc: "Fall beschreiben, Akte als Discord-Text erhalten" },
};

export default function Topbar() {
  const { activeView, exportData, importData } = useApp();
  const { isTemplateManager } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImport = () => {
    if (!isTemplateManager) {
      return;
    }
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) {
      importData(file);
    }
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <span className="topbar-title">
          <span className="topbar-hash">#</span>
          {channels[activeView]?.name ?? "deputy-hilfe"}
        </span>
        {channels[activeView] && <span className="topbar-desc">{channels[activeView].desc}</span>}
      </div>
      <div className="topbar-right">
        {isTemplateManager && (
          <>
            <button type="button" className="btn btn-ghost" onClick={exportData} title="Daten exportieren">
              <Download size={16} />
              <span className="topbar-btn-label">Exportieren</span>
            </button>
            <button type="button" className="btn btn-ghost file-btn" onClick={handleImport} title="Daten importieren">
              <Upload size={16} />
              <span className="topbar-btn-label">Importieren</span>
              <input ref={fileInputRef} type="file" accept="application/json,.json" onChange={handleFileChange} />
            </button>
          </>
        )}
      </div>
    </header>
  );
}
