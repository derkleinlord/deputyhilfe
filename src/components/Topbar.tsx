import { useRef } from "react";
import { Download, Upload } from "lucide-react";
import { useApp } from "../store";
import { useAuth } from "../auth";
import { channels } from "../channels";

export default function Topbar() {
  const { activeView, exportData, importData } = useApp();
  const { isTemplateManager } = useAuth();
  const channel = channels.find((c) => c.view === activeView);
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
          {channel?.name ?? "deputy-hilfe"}
        </span>
        {channel && <span className="topbar-desc">{channel.desc}</span>}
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
