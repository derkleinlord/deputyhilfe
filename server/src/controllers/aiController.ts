import type { Request, Response } from "express";
import { aktenhilfeChat, proofreadText, type ChatMessage } from "../services/aiService.js";

export async function proofread(req: Request, res: Response): Promise<void> {
  try {
    const { text } = req.body;

    if (!text || typeof text !== "string") {
      res.status(400).json({ error: "Textfeld ist erforderlich." });
      return;
    }

    if (text.length > 50_000) {
      res.status(400).json({ error: "Text ist zu lang (max. 50.000 Zeichen)." });
      return;
    }

    const result = await proofreadText(text, req.user!.userId);
    res.json(result);
  } catch (error) {
    const message = (error as Error).message;
    if (message.startsWith("Zu viele")) {
      res.status(429).json({ error: message });
    } else {
      res.status(500).json({ error: message });
    }
  }
}

export async function aktenhilfe(req: Request, res: Response): Promise<void> {
  try {
    const { messages } = req.body as { messages?: unknown };

    if (!Array.isArray(messages) || messages.length === 0 || messages.length > 30) {
      res.status(400).json({ error: "Ungültige Nachrichtenliste (1–30 Nachrichten)." });
      return;
    }

    let total = 0;
    const clean: ChatMessage[] = [];
    for (const m of messages) {
      const role = (m as ChatMessage)?.role;
      const content = (m as ChatMessage)?.content;
      if ((role !== "user" && role !== "assistant") || typeof content !== "string" || !content.trim()) {
        res.status(400).json({ error: "Ungültige Nachricht." });
        return;
      }
      total += content.length;
      clean.push({ role, content });
    }
    if (total > 50_000) {
      res.status(400).json({ error: "Unterhaltung ist zu lang (max. 50.000 Zeichen)." });
      return;
    }
    if (clean[clean.length - 1].role !== "user") {
      res.status(400).json({ error: "Letzte Nachricht muss vom Nutzer sein." });
      return;
    }

    res.json(await aktenhilfeChat(clean, req.user!.userId));
  } catch (error) {
    const message = (error as Error).message;
    res.status(message.startsWith("Zu viele") ? 429 : 500).json({ error: message });
  }
}
