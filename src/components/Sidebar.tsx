import { FileText, LayoutTemplate, ShieldCheck, Shield, LogOut, LogIn, type LucideIcon } from "lucide-react";
import { useApp } from "../store";
import { useAuth } from "../auth";
import { channels } from "../channels";
import type { ViewType } from "../types";

const icons: Record<ViewType, LucideIcon> = {
  write: FileText,
  templates: LayoutTemplate,
  users: ShieldCheck,
};

function NavIcon({ view }: { view: ViewType }) {
  const Icon = icons[view];
  return <Icon className="sidebar-nav-icon" size={18} />;
}

export default function Sidebar() {
  const { activeView, setView } = useApp();
  const { user, isAdmin, logout, requestLogin } = useAuth();

  return (
    <aside className="app-sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">
          <Shield size={20} />
        </div>
        <div className="sidebar-brand-text">
          <span className="sidebar-brand-title">Deputy Hilfe</span>
          <span className="sidebar-brand-subtitle">Aktensystem</span>
        </div>
      </div>
      <nav className="sidebar-nav">
        {channels.map(({ view, name, auth, adminOnly }) => (
          (!auth || user) && (!adminOnly || isAdmin) && (
            <button
              key={view}
              type="button"
              className={`sidebar-nav-item${activeView === view ? " active" : ""}`}
              onClick={() => setView(view)}
            >
              <NavIcon view={view} />
              <span>{name}</span>
            </button>
          )
        ))}
      </nav>
      <div className="sidebar-user">
        {user ? (
          <>
            <div className="sidebar-user-info">
              <span className="sidebar-user-name">{user.username}</span>
              <span className="sidebar-user-role">
                {user.role === "admin" ? "Administrator" : user.role === "template_manager" ? "Vorlagenverwaltung" : "Nutzer"}
              </span>
            </div>
            <button type="button" className="btn btn-ghost btn-xs" onClick={logout} title="Abmelden">
              <LogOut size={14} />
            </button>
          </>
        ) : (
          <>
            <div className="sidebar-user-info">
              <span className="sidebar-user-name">Gast</span>
              <span className="sidebar-user-role">Nicht angemeldet</span>
            </div>
            <button type="button" className="btn btn-ghost btn-xs" onClick={requestLogin} title="Anmelden">
              <LogIn size={14} />
            </button>
          </>
        )}
      </div>
    </aside>
  );
}
