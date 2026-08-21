import { useEffect, useState, useRef } from "react";
import { Save, RotateCcw, Upload, Trash2, Image as ImageIcon, Loader2 } from "lucide-react";

import { supabase } from "../../lib/supabase";
import { useTheme } from "../../context/ThemeContext";

import type {
    SiteSettings,
    ThemeColors,
} from "../../types/siteSettings";

interface AppearanceTabProps {
    onToast?: (message: string, type?: "success" | "error") => void;
}

export default function AppearanceTab({ onToast }: AppearanceTabProps) {
    const { settings, refreshSettings, updateSettings } = useTheme();

    const [form, setForm] = useState<SiteSettings>(settings);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        setForm(settings);
    }, [settings]);

    const updateThemeColor = (
        theme: "light_theme" | "dark_theme",
        key: keyof ThemeColors,
        value: string
    ) => {
        const next = {
            ...form,
            [theme]: {
                ...form[theme],
                [key]: value,
            },
        };
        setForm(next);
        updateSettings(next);
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        setMessage(null);

        try {
            const fileExt = file.name.split(".").pop();
            const fileName = `bg-${Date.now()}.${fileExt}`;
            const filePath = `backgrounds/${fileName}`;

            let bucket = "site-assets";
            let { error: uploadError } = await supabase.storage
                .from(bucket)
                .upload(filePath, file);

            // Fallback to product-images if site-assets bucket does not exist yet
            if (
                uploadError &&
                (uploadError.message.includes("bucket not found") ||
                    uploadError.message.includes("Bucket not found") ||
                    uploadError.message.includes("does not exist"))
            ) {
                bucket = "product-images";
                const fallbackRes = await supabase.storage
                    .from(bucket)
                    .upload(filePath, file);
                uploadError = fallbackRes.error;
            }

            if (uploadError) {
                throw uploadError;
            }

            const { data: publicUrlData } = supabase.storage
                .from(bucket)
                .getPublicUrl(filePath);

            const imageUrl = publicUrlData.publicUrl;

            const next = {
                ...form,
                background: {
                    ...form.background,
                    globalImage: imageUrl,
                },
            };
            setForm(next);
            updateSettings(next);

            const msg = "Background image uploaded. Click 'Save Changes' to make it permanent.";
            setMessage({ text: msg, isError: false });
            if (onToast) onToast(msg, "success");
        } catch (err: any) {
            console.error("Failed to upload image:", err);
            const errText = "Failed to upload image: " + (err.message || "Unknown error");
            setMessage({ text: errText, isError: true });
            if (onToast) onToast(errText, "error");
        } finally {
            setUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = "";
        }
    };

    const handleRemoveImage = () => {
        const next = {
            ...form,
            background: {
                ...form.background,
                globalImage: null,
            },
        };
        setForm(next);
        updateSettings(next);
    };

    const saveSettings = async () => {
        setSaving(true);
        setMessage(null);

        try {
            // Find canonical row ID (preferably id = 1 or lowest id)
            let targetId = form.id;
            const { data: existingRow } = await supabase
                .from("site_settings")
                .select("id")
                .order("id", { ascending: true })
                .limit(1)
                .maybeSingle();

            if (existingRow?.id) {
                targetId = existingRow.id;
            } else if (!targetId) {
                targetId = 1;
            }

            const payload = {
                light_theme: form.light_theme,
                dark_theme: form.dark_theme,
                fonts: form.fonts,
                background: form.background,
                updated_at: new Date().toISOString(),
            };

            // Execute UPDATE directly on canonical row id (without .select().single() to prevent 406 errors)
            const { error: updateError } = await supabase
                .from("site_settings")
                .update(payload)
                .eq("id", targetId)
                .select();

            console.log("FORM BEFORE SAVE:", form);
            console.log("PAYLOAD BEFORE SAVE:", payload);
            console.log("UPDATE ERROR:", updateError);

            if (updateError) {
                throw updateError;
            }

            const savedForm: SiteSettings = {
                ...form,
                id: targetId,
            };

            setForm(savedForm);
            updateSettings(savedForm);

            await refreshSettings();

            const succMsg = "Appearance settings saved successfully.";
            setMessage({ text: succMsg, isError: false });
            if (onToast) onToast(succMsg, "success");
        } catch (err: any) {
            console.error("Failed to save site settings:", err);
            const errMsg = "Failed to save settings: " + (err.message || "Unknown error");
            setMessage({ text: errMsg, isError: true });
            if (onToast) onToast(errMsg, "error");
        } finally {
            setSaving(false);
        }
    };

    const resetSettings = () => {
        setForm(settings);
        updateSettings(settings);
        const msg = "Reset settings to current saved values.";
        setMessage({ text: msg, isError: false });
    };

    const renderColorSection = (
        title: string,
        theme: "light_theme" | "dark_theme"
    ) => {
        const colors = form[theme];

        return (
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-6 shadow-sm">
                <h2 className="mb-6 text-2xl font-semibold text-[var(--color-heading)]">
                    {title}
                </h2>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {Object.entries(colors).map(([key, value]) => (
                        <label
                            key={key}
                            className="flex flex-col gap-2"
                        >
                            <span className="text-xs font-medium uppercase tracking-wider text-[var(--color-secondaryText)]">
                                {key.replace(/([A-Z])/g, " $1")}
                            </span>

                            <div className="flex items-center gap-2">
                                <input
                                    type="color"
                                    value={value || "#000000"}
                                    onChange={(event) =>
                                        updateThemeColor(
                                            theme,
                                            key as keyof ThemeColors,
                                            event.target.value
                                        )
                                    }
                                    className="h-10 w-12 cursor-pointer rounded border border-[var(--color-border)] bg-transparent p-1"
                                />

                                <input
                                    type="text"
                                    value={value || ""}
                                    onChange={(event) =>
                                        updateThemeColor(
                                            theme,
                                            key as keyof ThemeColors,
                                            event.target.value
                                        )
                                    }
                                    className="w-full rounded-lg border border-[var(--color-border)] bg-transparent px-3 py-2 text-sm text-[var(--color-text)] font-mono focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
                                />
                            </div>
                        </label>
                    ))}
                </div>
            </div>
        );
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-4xl font-semibold text-[var(--color-heading)] font-serif">
                    Appearance Settings
                </h1>

                <p className="mt-2 text-[var(--color-secondaryText)]">
                    Control the colors, typography, background image, and styling across your entire website.
                </p>
            </div>

            {renderColorSection(
                "Light Theme Colors",
                "light_theme"
            )}

            {renderColorSection(
                "Dark Theme Colors",
                "dark_theme"
            )}

            {/* Font Settings */}
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-6 shadow-sm">
                <h2 className="mb-6 text-2xl font-semibold text-[var(--color-heading)]">
                    Typography & Font Settings
                </h2>

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    <label className="flex flex-col gap-2">
                        <span className="text-xs font-medium uppercase tracking-wider text-[var(--color-secondaryText)]">
                            Heading Font Family
                        </span>
                        <input
                            value={form.fonts?.heading || ""}
                            onChange={(e) => {
                                const next = {
                                    ...form,
                                    fonts: { ...form.fonts, heading: e.target.value },
                                };
                                setForm(next);
                                updateSettings(next);
                            }}
                            placeholder="e.g. Playfair Display, serif"
                            className="w-full rounded-lg border border-[var(--color-border)] bg-transparent p-3 text-sm text-[var(--color-text)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
                        />
                    </label>

                    <label className="flex flex-col gap-2">
                        <span className="text-xs font-medium uppercase tracking-wider text-[var(--color-secondaryText)]">
                            Body Font Family
                        </span>
                        <input
                            value={form.fonts?.body || ""}
                            onChange={(e) => {
                                const next = {
                                    ...form,
                                    fonts: { ...form.fonts, body: e.target.value },
                                };
                                setForm(next);
                                updateSettings(next);
                            }}
                            placeholder="e.g. Inter, sans-serif"
                            className="w-full rounded-lg border border-[var(--color-border)] bg-transparent p-3 text-sm text-[var(--color-text)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
                        />
                    </label>

                    <label className="flex flex-col gap-2">
                        <span className="text-xs font-medium uppercase tracking-wider text-[var(--color-secondaryText)]">
                            Navigation Font Family
                        </span>
                        <input
                            value={form.fonts?.navigation || ""}
                            onChange={(e) => {
                                const next = {
                                    ...form,
                                    fonts: { ...form.fonts, navigation: e.target.value },
                                };
                                setForm(next);
                                updateSettings(next);
                            }}
                            placeholder="e.g. Inter, sans-serif"
                            className="w-full rounded-lg border border-[var(--color-border)] bg-transparent p-3 text-sm text-[var(--color-text)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
                        />
                    </label>

                    <label className="flex flex-col gap-2">
                        <span className="text-xs font-medium uppercase tracking-wider text-[var(--color-secondaryText)]">
                            Heading Size (e.g. 48px or 3rem)
                        </span>
                        <input
                            value={form.fonts?.headingSize || ""}
                            onChange={(e) => {
                                const next = {
                                    ...form,
                                    fonts: { ...form.fonts, headingSize: e.target.value },
                                };
                                setForm(next);
                                updateSettings(next);
                            }}
                            placeholder="48px"
                            className="w-full rounded-lg border border-[var(--color-border)] bg-transparent p-3 text-sm text-[var(--color-text)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
                        />
                    </label>

                    <label className="flex flex-col gap-2">
                        <span className="text-xs font-medium uppercase tracking-wider text-[var(--color-secondaryText)]">
                            Body Size (e.g. 16px or 1rem)
                        </span>
                        <input
                            value={form.fonts?.bodySize || ""}
                            onChange={(e) => {
                                const next = {
                                    ...form,
                                    fonts: { ...form.fonts, bodySize: e.target.value },
                                };
                                setForm(next);
                                updateSettings(next);
                            }}
                            placeholder="16px"
                            className="w-full rounded-lg border border-[var(--color-border)] bg-transparent p-3 text-sm text-[var(--color-text)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
                        />
                    </label>

                    <label className="flex flex-col gap-2">
                        <span className="text-xs font-medium uppercase tracking-wider text-[var(--color-secondaryText)]">
                            Heading Weight (e.g. 400, 500, 600, 700)
                        </span>
                        <select
                            value={form.fonts?.headingWeight || "500"}
                            onChange={(e) => {
                                const next = {
                                    ...form,
                                    fonts: { ...form.fonts, headingWeight: e.target.value },
                                };
                                setForm(next);
                                updateSettings(next);
                            }}
                            className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] p-3 text-sm text-[var(--color-text)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
                        >
                            <option value="300">300 - Light</option>
                            <option value="400">400 - Normal</option>
                            <option value="500">500 - Medium</option>
                            <option value="600">600 - SemiBold</option>
                            <option value="700">700 - Bold</option>
                        </select>
                    </label>

                    <label className="flex flex-col gap-2">
                        <span className="text-xs font-medium uppercase tracking-wider text-[var(--color-secondaryText)]">
                            Letter Spacing (e.g. 0px or 0.05em)
                        </span>
                        <input
                            value={form.fonts?.letterSpacing || ""}
                            onChange={(e) => {
                                const next = {
                                    ...form,
                                    fonts: { ...form.fonts, letterSpacing: e.target.value },
                                };
                                setForm(next);
                                updateSettings(next);
                            }}
                            placeholder="0px"
                            className="w-full rounded-lg border border-[var(--color-border)] bg-transparent p-3 text-sm text-[var(--color-text)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
                        />
                    </label>
                </div>
            </div>

            {/* Background Settings */}
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-6 shadow-sm">
                <h2 className="mb-6 text-2xl font-semibold text-[var(--color-heading)]">
                    Global Background Image & Controls
                </h2>

                <div className="space-y-6">
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                    />

                    <div>
                        <span className="mb-2 block text-xs font-medium uppercase tracking-wider text-[var(--color-secondaryText)]">
                            Background Image Upload
                        </span>

                        <div className="flex flex-wrap items-center gap-4">
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={uploading}
                                className="flex items-center gap-2 rounded-xl bg-[var(--color-button)] px-5 py-3 text-sm font-medium text-[var(--color-buttonText)] transition-all hover:opacity-90 disabled:opacity-50"
                            >
                                {uploading ? (
                                    <>
                                        <Loader2 size={18} className="animate-spin" />
                                        Uploading Image...
                                    </>
                                ) : (
                                    <>
                                        <Upload size={18} />
                                        {form.background?.globalImage ? "Replace Background Image" : "Upload Background Image"}
                                    </>
                                )}
                            </button>

                            {form.background?.globalImage && (
                                <button
                                    type="button"
                                    onClick={handleRemoveImage}
                                    className="flex items-center gap-2 rounded-xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-sm font-medium text-red-600 dark:text-red-400 transition-all hover:bg-red-100"
                                >
                                    <Trash2 size={18} />
                                    Remove Image
                                </button>
                            )}
                        </div>
                    </div>

                    {form.background?.globalImage ? (
                        <div className="relative overflow-hidden rounded-xl border border-[var(--color-border)] bg-stone-100 dark:bg-stone-900">
                            <img
                                src={form.background.globalImage}
                                alt="Background preview"
                                className="h-56 w-full object-cover"
                            />
                            <div className="absolute inset-0 bg-black/20 backdrop-blur-[1px] flex items-end p-4">
                                <span className="rounded-lg bg-black/60 px-3 py-1.5 text-xs text-white backdrop-blur">
                                    Current Global Background Preview
                                </span>
                            </div>
                        </div>
                    ) : (
                        <div className="flex h-32 w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-[var(--color-border)] p-6 text-center text-[var(--color-secondaryText)]">
                            <ImageIcon className="mb-2 h-8 w-8 text-stone-400" />
                            <p className="text-sm">No global background image uploaded. Click upload above to add one.</p>
                        </div>
                    )}

                    <div className="grid gap-4 md:grid-cols-3">
                        <label className="flex flex-col gap-2">
                            <span className="text-xs font-medium uppercase tracking-wider text-[var(--color-secondaryText)]">
                                Background Position
                            </span>
                            <select
                                value={form.background?.position || "center"}
                                onChange={(e) => {
                                    const next = {
                                        ...form,
                                        background: {
                                            ...form.background,
                                            position: e.target.value,
                                        },
                                    };
                                    setForm(next);
                                    updateSettings(next);
                                }}
                                className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] p-3 text-sm text-[var(--color-text)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
                            >
                                <option value="center">Center</option>
                                <option value="top">Top</option>
                                <option value="bottom">Bottom</option>
                                <option value="left">Left</option>
                                <option value="right">Right</option>
                                <option value="top left">Top Left</option>
                                <option value="top right">Top Right</option>
                            </select>
                        </label>

                        <label className="flex flex-col gap-2">
                            <span className="text-xs font-medium uppercase tracking-wider text-[var(--color-secondaryText)]">
                                Background Size
                            </span>
                            <select
                                value={form.background?.size || "cover"}
                                onChange={(e) => {
                                    const next = {
                                        ...form,
                                        background: {
                                            ...form.background,
                                            size: e.target.value,
                                        },
                                    };
                                    setForm(next);
                                    updateSettings(next);
                                }}
                                className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] p-3 text-sm text-[var(--color-text)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
                            >
                                <option value="cover">Cover (Fill screen)</option>
                                <option value="contain">Contain (Fit screen)</option>
                                <option value="auto">Auto (Original size)</option>
                            </select>
                        </label>

                        <label className="flex flex-col gap-2">
                            <span className="text-xs font-medium uppercase tracking-wider text-[var(--color-secondaryText)]">
                                Background Overlay Opacity ({Math.round((form.background?.overlayOpacity ?? 0) * 100)}%)
                            </span>
                            <input
                                type="range"
                                min="0"
                                max="1"
                                step="0.05"
                                value={form.background?.overlayOpacity ?? 0}
                                onChange={(e) => {
                                    const next = {
                                        ...form,
                                        background: {
                                            ...form.background,
                                            overlayOpacity: Number(e.target.value),
                                        },
                                    };
                                    setForm(next);
                                    updateSettings(next);
                                }}
                                className="mt-3 h-2 w-full cursor-pointer accent-[var(--color-accent)]"
                            />
                        </label>
                    </div>
                </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-4 pt-4">
                <button
                    type="button"
                    onClick={saveSettings}
                    disabled={saving}
                    className="flex items-center gap-2 rounded-xl bg-[var(--color-button)] px-6 py-3.5 text-sm font-medium text-[var(--color-buttonText)] transition-all hover:opacity-90 disabled:opacity-50 shadow-sm"
                >
                    {saving ? (
                        <>
                            <Loader2 size={18} className="animate-spin" />
                            Saving...
                        </>
                    ) : (
                        <>
                            <Save size={18} />
                            Save Changes
                        </>
                    )}
                </button>

                <button
                    type="button"
                    onClick={resetSettings}
                    disabled={saving}
                    className="flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-transparent px-6 py-3.5 text-sm font-medium text-[var(--color-text)] transition-all hover:bg-black/5 dark:hover:bg-white/5"
                >
                    <RotateCcw size={18} />
                    Reset
                </button>
            </div>

            {message && (
                <div
                    className={`rounded-xl border p-4 text-sm font-medium ${message.isError
                            ? "border-red-300 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300"
                            : "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
                        }`}
                >
                    {message.text}
                </div>
            )}
        </div>
    );
}