"use client";

import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import type { AiReview, ModelId } from "./ai/shared";
import { DEFAULT_MODEL } from "./ai/shared";
import type { Target } from "./ats/types";
import type { SectionOrder } from "./export/blocks";
import type { ExportFormat } from "./export";
import type { PaperSize, TemplateId } from "./export/styles";
import type { ResumeFile } from "./extract/types";
import type { Resume } from "./resume/schema";

/** Storage that never throws, for private windows and full quotas. */
function safeStorage(pick: () => Storage): StateStorage {
  return {
    getItem: (name) => {
      try {
        return pick().getItem(name);
      } catch {
        return null;
      }
    },
    setItem: (name, value) => {
      try {
        pick().setItem(name, value);
      } catch {}
    },
    removeItem: (name) => {
      try {
        pick().removeItem(name);
      } catch {}
    },
  };
}

export const EMPTY_TARGET: Target = { mode: "jd", jobDescription: "", jobTitle: "", fieldId: "software", roleId: "" };

interface Workspace {
  file: ResumeFile | null;
  target: Target;
  /** The target as it was when "Check my score" was pressed. */
  checked: Target | null;
  /** The editable resume used on the build page. */
  draft: Resume | null;
  review: AiReview | null;
  setFile: (file: ResumeFile | null) => void;
  setTarget: (patch: Partial<Target>) => void;
  check: () => void;
  setDraft: (draft: Resume | null) => void;
  setReview: (review: AiReview | null) => void;
  reset: () => void;
}

/** Resume content lives for this browser tab only. Closing the tab erases it. */
export const useWorkspace = create<Workspace>()(
  persist(
    (set) => ({
      file: null,
      target: EMPTY_TARGET,
      checked: null,
      draft: null,
      review: null,
      // A new file invalidates everything derived from the old one.
      setFile: (file) => set({ file, checked: null, draft: null, review: null }),
      setTarget: (patch) => set((state) => ({ target: { ...state.target, ...patch } })),
      check: () => set((state) => ({ checked: { ...state.target }, review: null })),
      setDraft: (draft) => set({ draft }),
      setReview: (review) => set({ review }),
      reset: () => set({ file: null, target: EMPTY_TARGET, checked: null, draft: null, review: null }),
    }),
    { name: "redline.workspace", storage: createJSONStorage(() => safeStorage(() => sessionStorage)), skipHydration: true },
  ),
);

interface Settings {
  model: ModelId;
  apiKey: string;
  accessCode: string;
  rememberKey: boolean;
  template: TemplateId;
  paper: PaperSize;
  order: SectionOrder;
  format: ExportFormat;
  update: (patch: Partial<Omit<Settings, "update">>) => void;
}

export const useSettings = create<Settings>()(
  persist(
    (set) => ({
      model: DEFAULT_MODEL,
      apiKey: "",
      accessCode: "",
      rememberKey: false,
      template: "plain",
      paper: "a4",
      order: "experienced",
      format: "pdf",
      update: (patch) => set(patch),
    }),
    {
      name: "redline.settings",
      storage: createJSONStorage(() => safeStorage(() => localStorage)),
      // Secrets reach disk only when the person asks for that.
      partialize: (state) => (state.rememberKey ? state : { ...state, apiKey: "", accessCode: "" }),
      skipHydration: true,
    },
  ),
);

export interface HistoryEntry {
  id: string;
  at: number;
  fileName: string;
  target: string;
  score: number;
}

interface History {
  entries: HistoryEntry[];
  record: (entry: Omit<HistoryEntry, "id" | "at">) => void;
  clear: () => void;
}

/** Scores only, never resume text. */
export const useHistory = create<History>()(
  persist(
    (set) => ({
      entries: [],
      record: (entry) =>
        set((state) => {
          const [latest] = state.entries;
          const repeated = latest && latest.fileName === entry.fileName && latest.target === entry.target && latest.score === entry.score;
          if (repeated) return state;
          return { entries: [{ ...entry, id: crypto.randomUUID(), at: Date.now() }, ...state.entries].slice(0, 12) };
        }),
      clear: () => set({ entries: [] }),
    }),
    { name: "redline.history", storage: createJSONStorage(() => safeStorage(() => localStorage)), skipHydration: true },
  ),
);
