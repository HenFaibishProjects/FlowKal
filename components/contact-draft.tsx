"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

const DraftContext = createContext<{ summary: string; setSummary: (value: string) => void }>({
  summary: "", setSummary: () => undefined,
});

export function ContactDraft({ children }: { children: ReactNode }) {
  const [summary, setSummary] = useState("");
  return <DraftContext.Provider value={{ summary, setSummary }}>{children}</DraftContext.Provider>;
}

export function useContactDraft() {
  return useContext(DraftContext);
}
