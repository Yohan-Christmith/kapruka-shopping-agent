import type { SessionState } from "@/types/chat";

// In-memory session store (best-effort for serverless)
const sessions = new Map<string, SessionState>();

export function getSession(id: string): SessionState {
  return (
    sessions.get(id) ?? {
      cart: [],
      language: "en",
    }
  );
}

export function saveSession(id: string, state: SessionState): void {
  sessions.set(id, state);
}

export function mergeSession(id: string, partial: Partial<SessionState>): SessionState {
  const current = getSession(id);
  const merged = { ...current, ...partial };
  saveSession(id, merged);
  return merged;
}
