"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { usePathname } from "next/navigation";
import { parseRouteFromPathname } from "@/lib/routes";
import type { DensityMode, ThemeMode, WorkspaceId } from "@/lib/types";
import { PANEL_THEMES } from "@/lib/workspace-config";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

const THEME_STORAGE_KEY = "qrew_ui_theme";
const ACCENT_STORAGE_KEY = "qrew_ui_accent";
const DENSITY_STORAGE_KEY = "qrew_ui_density";

interface AppearanceSnapshot {
  theme: ThemeMode;
  accent: string | null;
  density: DensityMode;
  systemDark: boolean;
}

const DEFAULT_SNAPSHOT: AppearanceSnapshot = {
  theme: "light",
  accent: null,
  density: "comfortable",
  systemDark: false,
};

function readClientSnapshot(): AppearanceSnapshot {
  if (typeof window === "undefined") return DEFAULT_SNAPSHOT;
  try {
    const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY) as ThemeMode | null;
    const theme: ThemeMode = storedTheme || "light";
    const accent = window.localStorage.getItem(ACCENT_STORAGE_KEY);
    const density = (window.localStorage.getItem(DENSITY_STORAGE_KEY) as DensityMode | null) || "comfortable";
    const systemDark = Boolean(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
    return { theme, accent, density, systemDark };
  } catch {
    return DEFAULT_SNAPSHOT;
  }
}

class AppearanceController {
  private listeners = new Set<() => void>();
  private snapshot: AppearanceSnapshot = DEFAULT_SNAPSHOT;
  private hydrated = false;

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    if (typeof window !== "undefined") {
      const refresh = () => {
        this.snapshot = readClientSnapshot();
        this.listeners.forEach((l) => l());
      };
      const mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
      window.addEventListener("storage", refresh);
      mq?.addEventListener("change", refresh);
      return () => {
        this.listeners.delete(listener);
        window.removeEventListener("storage", refresh);
        mq?.removeEventListener("change", refresh);
      };
    }
    return () => {
      this.listeners.delete(listener);
    };
  };

  getServerSnapshot = (): AppearanceSnapshot => DEFAULT_SNAPSHOT;

  getSnapshot = (): AppearanceSnapshot => {
    if (typeof window !== "undefined" && !this.hydrated) {
      this.hydrated = true;
      this.snapshot = readClientSnapshot();
    }
    return this.snapshot;
  };

  update = () => {
    this.snapshot = readClientSnapshot();
    this.listeners.forEach((l) => l());
  };
}

const appearanceController = new AppearanceController();

interface ThemeContextValue {
  theme: ThemeMode;
  resolvedDark: boolean;
  accent: string | null;
  density: DensityMode;
  activeWorkspace: WorkspaceId;
  isLandingMode: boolean;
  isProfileMode: boolean;
  setTheme: (theme: ThemeMode) => void;
  setAccent: (accent: string | null) => void;
  setDensity: (density: DensityMode) => void;
  setShellFlags: (flags: {
    workspace: WorkspaceId;
    isLandingMode?: boolean;
    isProfileMode?: boolean;
  }) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const WORKSPACE_CLASSES = [
  "ws-platform",
  "ws-super-admin",
  "ws-tenant",
  "ws-office",
  "ws-office-admin",
  "ws-office-config",
  "ws-department",
  "ws-member",
  "ws-ui-components",
];

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/";
  const snap = useSyncExternalStore(
    appearanceController.subscribe,
    appearanceController.getSnapshot,
    appearanceController.getServerSnapshot
  );

  const routeParsed = useMemo(() => parseRouteFromPathname(pathname), [pathname]);

  const [shellFlags, setShellFlagsState] = useState<{
    workspace: WorkspaceId;
    isLandingMode: boolean;
    isProfileMode: boolean;
  }>(() => ({
    workspace: routeParsed.workspace,
    isLandingMode: routeParsed.isLanding,
    isProfileMode: routeParsed.isProfile,
  }));

  const resolvedDark = snap.theme === "dark" || (snap.theme === "system" && snap.systemDark);

  useIsomorphicLayoutEffect(() => {
    const root = document.documentElement;
    if (resolvedDark) {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }

    const ws = shellFlags.workspace || routeParsed.workspace || "platform";
    const theme = PANEL_THEMES[ws] || PANEL_THEMES.platform;

    if (document.body) {
      document.body.setAttribute("data-workspace", ws);
      document.body.classList.remove(...WORKSPACE_CLASSES);
      if (ws !== "landing" && ws !== "tenant-landing") {
        document.body.classList.add(`ws-${ws}`);
      }
      document.body.classList.toggle("landing-mode", Boolean(shellFlags.isLandingMode));
      document.body.classList.toggle("profile-mode", Boolean(shellFlags.isProfileMode));
      document.body.classList.toggle("density-compact", snap.density === "compact");
    }

    if (snap.accent) {
      root.style.setProperty("--panel-accent", snap.accent);
      root.style.setProperty("--color-accent", snap.accent);
      root.style.setProperty("--panel-accent-light", theme.lightAccent);
      root.style.setProperty("--panel-accent-hover", theme.hoverAccent);
    } else {
      root.style.setProperty("--panel-accent", theme.primaryAccent);
      root.style.setProperty("--panel-accent-light", theme.lightAccent);
      root.style.setProperty("--panel-accent-hover", theme.hoverAccent);
      root.style.removeProperty("--color-accent");
    }
  }, [resolvedDark, snap.accent, snap.density, shellFlags, routeParsed.workspace]);

  const setTheme = useCallback((next: ThemeMode) => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {}
    appearanceController.update();
  }, []);

  const setAccent = useCallback((next: string | null) => {
    try {
      if (next) window.localStorage.setItem(ACCENT_STORAGE_KEY, next);
      else window.localStorage.removeItem(ACCENT_STORAGE_KEY);
    } catch {}
    appearanceController.update();
  }, []);

  const setDensity = useCallback((next: DensityMode) => {
    try {
      window.localStorage.setItem(DENSITY_STORAGE_KEY, next);
    } catch {}
    appearanceController.update();
  }, []);

  const setShellFlags = useCallback(
    (flags: { workspace: WorkspaceId; isLandingMode?: boolean; isProfileMode?: boolean }) => {
      setShellFlagsState((prev) => {
        const nextLanding = Boolean(flags.isLandingMode);
        const nextProfile = Boolean(flags.isProfileMode);
        if (
          prev.workspace === flags.workspace &&
          prev.isLandingMode === nextLanding &&
          prev.isProfileMode === nextProfile
        ) {
          return prev;
        }
        return {
          workspace: flags.workspace,
          isLandingMode: nextLanding,
          isProfileMode: nextProfile,
        };
      });
    },
    []
  );

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme: snap.theme,
      resolvedDark,
      accent: snap.accent,
      density: snap.density,
      activeWorkspace: shellFlags.workspace,
      isLandingMode: shellFlags.isLandingMode,
      isProfileMode: shellFlags.isProfileMode,
      setTheme,
      setAccent,
      setDensity,
      setShellFlags,
    }),
    [snap.theme, resolvedDark, snap.accent, snap.density, shellFlags, setTheme, setAccent, setDensity, setShellFlags]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used inside ThemeProvider.");
  }
  return ctx;
}
