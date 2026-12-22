"use client";

import { useState, useEffect, createContext, useContext, useRef } from "react";
import type {
  ReaderPreferences,
  ReaderTheme,
  ReaderFontFamily,
  ReaderLineHeight,
  ReaderWidth,
} from "@/lib/types";

const STORAGE_KEY = "hook-novel-prefs";

const DEFAULT_PREFS: ReaderPreferences = {
  fontSize: "md",
  darkMode: false,
  theme: "paper",
  fontFamily: "serif",
  lineHeight: "comfortable",
  readingWidth: "book",
};

interface ReaderContextType extends ReaderPreferences {
  setFontSize: (size: ReaderPreferences["fontSize"]) => void;
  toggleDarkMode: () => void;
  setTheme: (theme: ReaderTheme) => void;
  setFontFamily: (fontFamily: ReaderFontFamily) => void;
  setLineHeight: (lineHeight: ReaderLineHeight) => void;
  setReadingWidth: (readingWidth: ReaderWidth) => void;
  isMounted: boolean;
}

const ReaderContext = createContext<ReaderContextType | undefined>(undefined);

export function ReaderProvider({ children }: { children: React.ReactNode }) {
  const [prefs, setPrefs] = useState<ReaderPreferences>(DEFAULT_PREFS);
  const [isMounted, setIsMounted] = useState(false);
  const isInitializing = useRef(true);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Partial<ReaderPreferences>;
        const inferredTheme: ReaderTheme =
          parsed.theme === "paper" || parsed.theme === "sepia" || parsed.theme === "night"
            ? parsed.theme
            : parsed.darkMode
            ? "night"
            : "paper";
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setPrefs({
          ...DEFAULT_PREFS,
          ...parsed,
          theme: inferredTheme,
          darkMode: inferredTheme === "night" ? true : Boolean(parsed.darkMode),
        });
      } catch (e) {
        console.error("Failed to parse reader preferences", e);
      }
    }
    setIsMounted(true);
    setTimeout(() => {
      isInitializing.current = false;
    }, 0);
  }, []);

  useEffect(() => {
    if (!isMounted || isInitializing.current) return;

    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));

    if (prefs.darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [prefs, isMounted]);

  const setFontSize = (fontSize: ReaderPreferences["fontSize"]) => {
    setPrefs((prev) => ({ ...prev, fontSize }));
  };

  const toggleDarkMode = () => {
    setPrefs((prev) => {
      const nextDark = !prev.darkMode;
      return {
        ...prev,
        darkMode: nextDark,
        theme: nextDark ? "night" : prev.theme === "night" ? "paper" : prev.theme,
      };
    });
  };

  const setTheme = (theme: ReaderTheme) => {
    setPrefs((prev) => ({
      ...prev,
      theme,
      darkMode: theme === "night",
    }));
  };

  const setFontFamily = (fontFamily: ReaderFontFamily) => {
    setPrefs((prev) => ({ ...prev, fontFamily }));
  };

  const setLineHeight = (lineHeight: ReaderLineHeight) => {
    setPrefs((prev) => ({ ...prev, lineHeight }));
  };

  const setReadingWidth = (readingWidth: ReaderWidth) => {
    setPrefs((prev) => ({ ...prev, readingWidth }));
  };

  return (
    <ReaderContext.Provider
      value={{
        ...prefs,
        setFontSize,
        toggleDarkMode,
        setTheme,
        setFontFamily,
        setLineHeight,
        setReadingWidth,
        isMounted,
      }}
    >
      {children}
    </ReaderContext.Provider>
  );
}

export function useReader() {
  const context = useContext(ReaderContext);
  if (context === undefined) {
    throw new Error("useReader must be used within a ReaderProvider");
  }
  return context;
}
