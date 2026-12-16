import type { ViewType } from "./types";

export interface Channel {
  view: ViewType;
  name: string;
  /** Sichtbar nur für angemeldete Nutzer. */
  auth: boolean;
  adminOnly?: boolean;
}

export const channels: Channel[] = [
  { view: "write", name: "Akte schreiben", auth: false },
  { view: "templates", name: "Vorlagen", auth: true },
  { view: "users", name: "Admin", auth: true, adminOnly: true },
];
