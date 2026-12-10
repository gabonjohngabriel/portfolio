import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

export const REDUCED_MOTION_STORAGE_KEY = "jgg:reduced-motion";
export const REDUCED_MOTION_EVENT = "jgg:reduced-motion-change";

interface MotionPrefsContextValue {
  reducedMotion: boolean;
  hasManualOverride: boolean;
  setReducedMotion: (value: boolean) => void;
  toggleReducedMotion: () => void;
  resetReducedMotion: () => void;
}

const MotionPrefsContext = createContext<MotionPrefsContextValue | null>(null);

function readOsReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function readStoredOverride(): boolean | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(REDUCED_MOTION_STORAGE_KEY);
    if (raw === "true") return true;
    if (raw === "false") return false;
    return null;
  } catch {
    return null;
  }
}

function syncHtmlAttribute(active: boolean): void {
  if (typeof document !== "undefined") {
    document.documentElement.dataset.reducedMotion = active ? "true" : "false";
  }
}

function useReducedMotionController(): MotionPrefsContextValue {
  const [override, setOverride] = useState<boolean | null>(() => readStoredOverride());
  const [osReduced, setOsReduced] = useState<boolean>(() => readOsReducedMotion());

  const reducedMotion = override !== null ? override : osReduced;

  useEffect(() => {
    syncHtmlAttribute(reducedMotion);
  }, [reducedMotion]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const mediaQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;

    const handleMediaChange = (event: MediaQueryListEvent) => {
      setOsReduced(event.matches);
    };

    const handleCustomSync = () => {
      setOverride(readStoredOverride());
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === REDUCED_MOTION_STORAGE_KEY) {
        setOverride(readStoredOverride());
      }
    };

    mediaQuery?.addEventListener?.("change", handleMediaChange);
    window.addEventListener(REDUCED_MOTION_EVENT, handleCustomSync);
    window.addEventListener("storage", handleStorage);

    return () => {
      mediaQuery?.removeEventListener?.("change", handleMediaChange);
      window.removeEventListener(REDUCED_MOTION_EVENT, handleCustomSync);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const persistOverride = useCallback((next: boolean | null) => {
    setOverride(next);
    if (typeof window !== "undefined") {
      try {
        if (next === null) {
          window.localStorage.removeItem(REDUCED_MOTION_STORAGE_KEY);
        } else {
          window.localStorage.setItem(REDUCED_MOTION_STORAGE_KEY, String(next));
        }
      } catch {
        // Ignore storage restrictions
      }
      window.dispatchEvent(new CustomEvent(REDUCED_MOTION_EVENT));
    }
  }, []);

  const setReducedMotion = useCallback(
    (value: boolean) => {
      persistOverride(value);
    },
    [persistOverride],
  );

  const toggleReducedMotion = useCallback(() => {
    persistOverride(!reducedMotion);
  }, [persistOverride, reducedMotion]);

  const resetReducedMotion = useCallback(() => {
    persistOverride(null);
  }, [persistOverride]);

  return {
    reducedMotion,
    hasManualOverride: override !== null,
    setReducedMotion,
    toggleReducedMotion,
    resetReducedMotion,
  };
}

export function MotionPrefsProvider({ children }: { children: ReactNode }) {
  const controller = useReducedMotionController();
  return <MotionPrefsContext.Provider value={controller}>{children}</MotionPrefsContext.Provider>;
}

export function useMotionPrefs(): MotionPrefsContextValue {
  const ctx = useContext(MotionPrefsContext);
  const fallback = useReducedMotionController();
  return ctx ?? fallback;
}

export function useReducedMotion(): boolean {
  return useMotionPrefs().reducedMotion;
}
