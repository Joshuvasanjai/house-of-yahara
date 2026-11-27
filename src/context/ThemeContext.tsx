import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { supabase } from "../lib/supabase";
import { defaultSettings } from "../lib/defaultTheme";
import type { SiteSettings } from "../types/siteSettings";

export type ThemeMode = "light" | "dark";
export type ThemePreference = ThemeMode | "system";

interface ThemeContextType {
  mode: ThemeMode;
  theme: ThemePreference;
  settings: SiteSettings;
  loading: boolean;
  toggleTheme: () => void;
  setMode: (mode: ThemePreference) => void;
  setTheme: (mode: ThemePreference) => void;
  refreshSettings: () => Promise<void>;
  updateSettings: (newSettings: SiteSettings) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

function getSystemMode(): ThemeMode {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemePreference>(() => {
    const saved = localStorage.getItem("theme-mode");

    if (saved === "dark" || saved === "light" || saved === "system") {
      return saved;
    }

    return "system";
  });

  const [systemMode, setSystemMode] =
    useState<ThemeMode>(getSystemMode);

  const mode: ThemeMode = theme === "system" ? systemMode : theme;

  const [settings, setSettings] =
    useState<SiteSettings>(defaultSettings);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");

    const listener = (e: MediaQueryListEvent) => {
      setSystemMode(e.matches ? "dark" : "light");
    };

    media.addEventListener("change", listener);

    return () => media.removeEventListener("change", listener);
  }, []);

  const applyThemeToDOM = (
    currentMode: ThemeMode,
    currentPreference: ThemePreference,
    currentSettings: SiteSettings
  ) => {
    const root = document.documentElement;

    root.classList.toggle("dark", currentMode === "dark");

    localStorage.setItem("theme-mode", currentPreference);

    const activeTheme =
      currentMode === "dark"
        ? currentSettings.dark_theme
        : currentSettings.light_theme;

    if (activeTheme) {
      Object.entries(activeTheme).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          const strVal = String(value);

          root.style.setProperty(`--color-${key}`, strVal);

          const kebabKey =
            "--color-" +
            key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

          root.style.setProperty(kebabKey, strVal);
        }
      });
    }

    if (currentSettings.fonts) {
      root.style.setProperty(
        "--font-heading",
        currentSettings.fonts.heading || "Playfair Display"
      );

      root.style.setProperty(
        "--font-body",
        currentSettings.fonts.body || "Inter"
      );

      root.style.setProperty(
        "--font-navigation",
        currentSettings.fonts.navigation || "Inter"
      );

      root.style.setProperty(
        "--heading-size",
        currentSettings.fonts.headingSize || "48px"
      );

      root.style.setProperty(
        "--body-size",
        currentSettings.fonts.bodySize || "16px"
      );

      root.style.setProperty(
        "--heading-weight",
        String(currentSettings.fonts.headingWeight || "500")
      );

      root.style.setProperty(
        "--letter-spacing",
        currentSettings.fonts.letterSpacing || "0px"
      );
    }

    if (currentSettings.background) {
      if (currentSettings.background.globalImage) {
        root.style.setProperty(
          "--global-background-image",
          `url("${currentSettings.background.globalImage}")`
        );
      } else {
        root.style.setProperty("--global-background-image", "none");
      }

      root.style.setProperty(
        "--background-position",
        currentSettings.background.position || "center"
      );

      root.style.setProperty(
        "--background-size",
        currentSettings.background.size || "cover"
      );

      root.style.setProperty(
        "--background-repeat",
        currentSettings.background.repeat || "no-repeat"
      );

      root.style.setProperty(
        "--background-overlay",
        currentSettings.background.overlay || "#000000"
      );

      root.style.setProperty(
        "--background-overlay-opacity",
        String(currentSettings.background.overlayOpacity ?? 0)
      );
    }
  };

  const refreshSettings = async () => {
    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .order("id", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error("Failed to load site settings:", error);
      return;
    }

    if (data) {
      const merged: SiteSettings = {
        id: data.id,
        ...defaultSettings,
        ...(data as SiteSettings),

        light_theme: {
          ...defaultSettings.light_theme,
          ...((data as SiteSettings).light_theme || {}),
        },

        dark_theme: {
          ...defaultSettings.dark_theme,
          ...((data as SiteSettings).dark_theme || {}),
        },

        fonts: {
          ...defaultSettings.fonts,
          ...((data as SiteSettings).fonts || {}),
        },

        background: {
          ...defaultSettings.background,
          ...((data as SiteSettings).background || {}),
          globalImage:
            (data as SiteSettings).background?.globalImage?.trim() ||
            defaultSettings.background.globalImage,
        },
      };

      setSettings(merged);
      applyThemeToDOM(mode, theme, merged);
    }
  };

  const updateSettings = (newSettings: SiteSettings) => {
    setSettings(newSettings);
    applyThemeToDOM(mode, theme, newSettings);
  };

  useEffect(() => {
    refreshSettings().finally(() => {
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    applyThemeToDOM(mode, theme, settings);
  }, [mode, theme, settings]);

  const toggleTheme = () => {
    setThemeState(mode === "light" ? "dark" : "light");
  };

  const setTheme = (newTheme: ThemePreference) => {
    setThemeState(newTheme);
  };

  return (
    <ThemeContext.Provider
      value={{
        mode,
        theme,
        settings,
        loading,
        toggleTheme,
        setMode: setTheme,
        setTheme,
        refreshSettings,
        updateSettings,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }

  return context;
}
