import { create } from "zustand";
import type { FocusMetrics, PersonalSession } from "@/types";

interface SessionState {
  activeSessionId: string | null;
  sessionStatus: "idle" | "starting" | "active" | "ending";
  focusMetrics: FocusMetrics | null;
  elapsedSeconds: number;
  setActiveSession: (id: string | null) => void;
  setSessionStatus: (s: SessionState["sessionStatus"]) => void;
  setFocusMetrics: (m: FocusMetrics) => void;
  incrementElapsed: () => void;
  resetSession: () => void;
}

export const useSessionStore = create<SessionState>((set) => ({
  activeSessionId: null,
  sessionStatus: "idle",
  focusMetrics: null,
  elapsedSeconds: 0,
  setActiveSession: (id) => set({ activeSessionId: id }),
  setSessionStatus: (s) => set({ sessionStatus: s }),
  setFocusMetrics: (m) => set({ focusMetrics: m }),
  incrementElapsed: () => set((state) => ({ elapsedSeconds: state.elapsedSeconds + 1 })),
  resetSession: () => set({ activeSessionId: null, sessionStatus: "idle", focusMetrics: null, elapsedSeconds: 0 }),
}));
