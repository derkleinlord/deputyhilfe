import type { ViewType } from "./types";

export interface Channel {
  view: ViewType;
  name: string;
  desc: string;
  /** Sichtbar nur für angemeldete Nutzer. */
  auth: boolean;
  adminOnly?: boolean;
}

export const channels: Channel[] = [
  { view: "write", name: "akte-schreiben", desc: "Akten aus Vorlagen erstellen", auth: false },
  { view: "templates", name: "vorlagen", desc: "Vorlagen bearbeiten", auth: true },
  { view: "users", name: "admin", desc: "Nutzer verwalten", auth: true, adminOnly: true },
];
