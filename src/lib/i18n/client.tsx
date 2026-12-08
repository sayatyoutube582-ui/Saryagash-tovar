"use client";
import { createContext, useContext } from "react";
import { DEFAULT_LANG, getDict, type Lang } from "./dict";

const LangContext = createContext<Lang>(DEFAULT_LANG);

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

export function useT() {
  const lang = useContext(LangContext);
  return { lang, t: getDict(lang) };
}
