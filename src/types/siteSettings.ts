export interface ThemeColors {
    background: string;
    text: string;
    secondaryText: string;
    heading: string;
    primary: string;
    secondary: string;
    accent: string;
    card: string;
    border: string;
    button: string;
    buttonText: string;
    hover: string;
    success: string;
    error: string;
}

export interface FontSettings {
    heading: string;
    body: string;
    navigation: string;
    headingSize: string;
    bodySize: string;
    headingWeight: string;
    letterSpacing: string;
}

export interface BackgroundSettings {
    globalImage: string | null;
    position: string;
    size: string;
    repeat: string;
    overlay: string;
    overlayOpacity: number;
}

export interface SiteSettings {
    id?: number;
    light_theme: ThemeColors;
    dark_theme: ThemeColors;
    fonts: FontSettings;
    background: BackgroundSettings;
    updated_at?: string;
}