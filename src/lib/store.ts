"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { AuthUser, ChecklistEvaluationResponse, Lang } from "@/types/api";

export type Answers = Record<string, boolean | string | number>;

export interface SavedChecklistEntry {
  slug: string;
  title_en: string;
  title_ne: string;
  provinceId: number | null;
  districtId: number | null;
  municipalityId: number | null;
  wardId: number | null;
  answers: Answers;
  checkedKeys: string[];
  /** Last evaluated payload — lets the checklist render fully offline inside offices. */
  evaluation: ChecklistEvaluationResponse | null;
  updatedAt: string;
}

export const checklistKey = (slug: string, municipalityId: number | null) =>
  `${slug}:${municipalityId ?? "any"}`;

interface AppState {
  lang: Lang;
  token: string | null;
  user: AuthUser | null;
  checklists: Record<string, SavedChecklistEntry>;

  setLang: (lang: Lang) => void;
  setAuth: (token: string, user: AuthUser) => void;
  logout: () => void;

  upsertChecklist: (entry: Omit<SavedChecklistEntry, "updatedAt">) => void;
  toggleChecked: (key: string, itemKey: string) => void;
  mergeRemoteChecked: (key: string, remoteKeys: string[]) => void;
  removeChecklist: (key: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      lang: "en",
      token: null,
      user: null,
      checklists: {},

      setLang: (lang) => {
        // Cookie lets the proxy pick the right locale for "/" on the next visit.
        if (typeof document !== "undefined") {
          document.cookie = `ss_lang=${lang}; path=/; max-age=31536000; samesite=lax`;
        }
        set({ lang });
      },
      setAuth: (token, user) => set({ token, user }),
      logout: () => set({ token: null, user: null }),

      upsertChecklist: (entry) =>
        set((state) => {
          const key = checklistKey(entry.slug, entry.municipalityId);
          const existing = state.checklists[key];
          return {
            checklists: {
              ...state.checklists,
              [key]: {
                ...entry,
                // Never drop ticks the user already made for this location.
                checkedKeys: existing?.checkedKeys ?? entry.checkedKeys,
                updatedAt: new Date().toISOString(),
              },
            },
          };
        }),

      toggleChecked: (key, itemKey) =>
        set((state) => {
          const entry = state.checklists[key];
          if (!entry) return state;
          const has = entry.checkedKeys.includes(itemKey);
          return {
            checklists: {
              ...state.checklists,
              [key]: {
                ...entry,
                checkedKeys: has
                  ? entry.checkedKeys.filter((k) => k !== itemKey)
                  : [...entry.checkedKeys, itemKey],
                updatedAt: new Date().toISOString(),
              },
            },
          };
        }),

      mergeRemoteChecked: (key, remoteKeys) =>
        set((state) => {
          const entry = state.checklists[key];
          if (!entry) return state;
          const merged = Array.from(new Set([...entry.checkedKeys, ...remoteKeys]));
          return {
            checklists: { ...state.checklists, [key]: { ...entry, checkedKeys: merged } },
          };
        }),

      removeChecklist: (key) =>
        set((state) => {
          const next = { ...state.checklists };
          delete next[key];
          return { checklists: next };
        }),
    }),
    {
      name: "sarkari-sathi-store",
      storage: createJSONStorage(() => localStorage),
      version: 1,
    },
  ),
);
