import type { SiteSettings } from "../types/theme";

export const defaultSettings: SiteSettings = {
    light_theme: {
        background: "#FAF7F2",
        text: "#241F1B",
        secondaryText: "#6B625A",
        heading: "#1C1815",
        primary: "#241F1B",
        secondary: "#8B5E3C",
        accent: "#C9A227",
        card: "#FFFFFF",
        border: "#E7DED2",
        button: "#241F1B",
        buttonText: "#FFFFFF",
        hover: "#3A3028",
        success: "#3F7D4A",
        error: "#B84646",
    },

    dark_theme: {
        background: "#0F0F0F",
        text: "#F5F5F5",
        secondaryText: "#CFCFCF",
        heading: "#FFFFFF",
        primary: "#F5F5F5",
        secondary: "#C9A227",
        accent: "#C9A227",
        card: "#1A1A1A",
        border: "#333333",
        button: "#F5F5F5",
        buttonText: "#0F0F0F",
        hover: "#C9A227",
        success: "#65A86E",
        error: "#E06A6A",
    },

    fonts: {
        heading: "Playfair Display",
        body: "Inter",
        navigation: "Inter",
        headingSize: "48px",
        bodySize: "16px",
        headingWeight: "500",
        letterSpacing: "0px",
    },

    background: {
        globalImage: "/wallpaper.svg",
        position: "center",
        size: "cover",
        repeat: "no-repeat",
        overlay: "#000000",
        overlayOpacity: 0.12,
    },
};

// Guaranteed local wallpaper fallback
export function getWallpaper() {
    return defaultSettings.background.globalImage || "/wallpaper.svg";
}