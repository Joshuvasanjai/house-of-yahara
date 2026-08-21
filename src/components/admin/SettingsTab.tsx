import {
    useEffect,
    useState,
    type ChangeEvent,
} from "react";

import {
    Save,
    Settings,
    Upload,
    RefreshCw,
} from "lucide-react";

import { supabase } from "../../lib/supabase";

type SettingsData = {
    id: string;

    /* EXISTING */
    store_name: string;
    admin_email: string;
    contact_number: string;
    address: string;
    instagram: string;
    facebook: string;
    twitter: string;
    currency: string;
    total_revenue: number;

    /* HERO */
    hero_eyebrow: string;
    hero_title: string;
    hero_description: string;
    hero_primary_button: string;
    hero_secondary_button: string;

    hero_image_url: string;
    hero_image_height: number;
    hero_title_size: number;
    hero_title_color: string;
    hero_description_color: string;

    /* NEW - SEPARATE OG IMAGE */
    og_image_url: string;

    /* HOMEPAGE COLORS */
    homepage_background_color: string;
    homepage_text_color: string;
    homepage_heading_color: string;
    homepage_accent_color: string;

    /* WHY YAHARA */
    why_title: string;
    why_description: string;

    why_item_1_title: string;
    why_item_1_description: string;
    why_item_1_image: string;

    why_item_2_title: string;
    why_item_2_description: string;
    why_item_2_image: string;

    why_item_3_title: string;
    why_item_3_description: string;
    why_item_3_image: string;

    /* TRUST */
    trust_title: string;
    trust_description: string;
    trust_item_1: string;
    trust_item_2: string;
    trust_item_3: string;
    trust_item_4: string;

    /* NEWSLETTER */
    newsletter_title: string;
    newsletter_description: string;
    newsletter_button: string;

    /* FOOTER */
    footer_description: string;
    footer_copyright: string;
    footer_instagram: string;
    footer_facebook: string;
    footer_twitter: string;
    footer_background_color: string;
    footer_text_color: string;
};

const DEFAULTS: SettingsData = {
    id: "",

    store_name: "House of Yahara",
    admin_email: "",
    contact_number: "",
    address: "",
    instagram: "",
    facebook: "",
    twitter: "",
    currency: "₹",
    total_revenue: 0,

    hero_eyebrow: "Artisan home goods",

    hero_title:
        "Objects made to be lived with.",

    hero_description:
        "Thoughtfully crafted pieces for the home — woven, thrown, and finished by hand. Built to last, made to be used.",

    hero_primary_button:
        "Shop the collection",

    hero_secondary_button:
        "Create account",

    hero_image_url: "",
    hero_image_height: 620,
    hero_title_size: 64,
    hero_title_color: "",
    hero_description_color: "",

    /* NEW */
    og_image_url: "",

    homepage_background_color: "",
    homepage_text_color: "",
    homepage_heading_color: "",
    homepage_accent_color: "",

    why_title: "Why Yahara",

    why_description:
        "Thoughtfully selected pieces that bring warmth, character, and lasting beauty into everyday spaces.",

    why_item_1_title: "",
    why_item_1_description: "",
    why_item_1_image: "",

    why_item_2_title: "",
    why_item_2_description: "",
    why_item_2_image: "",

    why_item_3_title: "",
    why_item_3_description: "",
    why_item_3_image: "",

    trust_title: "Loved by our customers",
    trust_description: "",
    trust_item_1: "",
    trust_item_2: "",
    trust_item_3: "",
    trust_item_4: "",

    newsletter_title: "Stay in the know",
    newsletter_description:
        "Sign up for new collections, special pieces, and House of Yahara updates.",
    newsletter_button: "Subscribe",

    footer_description:
        "Thoughtfully crafted pieces for beautiful everyday living.",

    footer_copyright:
        "© 2026 House of Yahara. All rights reserved.",

    footer_instagram: "",
    footer_facebook: "",
    footer_twitter: "",
    footer_background_color: "",
    footer_text_color: "",
};

/* =========================================================
   SMALL UI COMPONENTS
========================================================= */

function SectionTitle({
    title,
    description,
}: {
    title: string;
    description?: string;
}) {
    return (
        <div className="mb-6">
            <h3 className="font-serif text-xl font-semibold text-[var(--color-heading)] dark:text-white">
                {title}
            </h3>

            {description && (
                <p className="mt-1 text-sm text-[var(--color-secondaryText)]">
                    {description}
                </p>
            )}
        </div>
    );
}

function Field({
    label,
    value,
    onChange,
    placeholder,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
}) {
    return (
        <div>
            <label className="mb-1.5 block text-sm font-medium">
                {label}
            </label>

            <input
                className="input-field w-full"
                value={value ?? ""}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
            />
        </div>
    );
}

function TextareaField({
    label,
    value,
    onChange,
    placeholder,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
}) {
    return (
        <div>
            <label className="mb-1.5 block text-sm font-medium">
                {label}
            </label>

            <textarea
                className="input-field min-h-[110px] w-full resize-y"
                value={value ?? ""}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
            />
        </div>
    );
}

function NumberField({
    label,
    value,
    min,
    max,
    onChange,
}: {
    label: string;
    value: number;
    min?: number;
    max?: number;
    onChange: (value: number) => void;
}) {
    return (
        <div>
            <label className="mb-1.5 block text-sm font-medium">
                {label}
            </label>

            <input
                type="number"
                className="input-field w-full"
                value={value}
                min={min}
                max={max}
                onChange={(e) =>
                    onChange(Number(e.target.value))
                }
            />
        </div>
    );
}

function ColorField({
    label,
    value,
    onChange,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
}) {
    return (
        <div>
            <label className="mb-1.5 block text-sm font-medium">
                {label}
            </label>

            <div className="flex gap-2">
                <input
                    type="color"
                    value={value || "#000000"}
                    onChange={(e) =>
                        onChange(e.target.value)
                    }
                    className="h-11 w-14 cursor-pointer rounded-lg border"
                />

                <input
                    className="input-field flex-1"
                    value={value ?? ""}
                    onChange={(e) =>
                        onChange(e.target.value)
                    }
                    placeholder="#000000"
                />
            </div>
        </div>
    );
}

/* =========================================================
   IMAGE UPLOAD FIELD
========================================================= */

function ImageUploadField({
    label,
    value,
    uploading,
    onUrlChange,
    onUpload,
}: {
    label: string;
    value: string;
    uploading: boolean;
    onUrlChange: (value: string) => void;
    onUpload: (
        event: ChangeEvent<HTMLInputElement>
    ) => void;
}) {
    return (
        <div>
            <label className="mb-1.5 block text-sm font-medium">
                {label}
            </label>

            <div className="space-y-3">
                <input
                    className="input-field w-full"
                    value={value ?? ""}
                    onChange={(e) =>
                        onUrlChange(e.target.value)
                    }
                    placeholder="Paste image URL..."
                />

                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-ink-200 px-4 py-2 text-sm font-medium transition hover:bg-ink-50 dark:border-gray-700 dark:hover:bg-gray-800">
                    <Upload className="h-4 w-4" />

                    {uploading
                        ? "Uploading..."
                        : "Upload image"}

                    <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/jpg"
                        className="hidden"
                        onChange={onUpload}
                        disabled={uploading}
                    />
                </label>

                {value && (
                    <div className="overflow-hidden rounded-xl border border-ink-200 dark:border-gray-700">
                        <img
                            src={value}
                            alt={label}
                            className="max-h-64 w-full object-cover"
                            onError={(e) => {
                                e.currentTarget.style.display =
                                    "none";
                            }}
                        />
                    </div>
                )}
            </div>
        </div>
    );
}

/* =========================================================
   SETTINGS TAB
========================================================= */

export function SettingsTab({
    onToast,
}: {
    onToast: (
        msg: string,
        type?: "success" | "error"
    ) => void;
}) {
    const [settings, setSettings] =
        useState<SettingsData>(DEFAULTS);

    const [loading, setLoading] =
        useState(true);

    const [saving, setSaving] =
        useState(false);

    const [uploadingHero, setUploadingHero] =
        useState(false);

    const [uploadingOg, setUploadingOg] =
        useState(false);

    const [uploadingWhy1, setUploadingWhy1] =
        useState(false);

    const [uploadingWhy2, setUploadingWhy2] =
        useState(false);

    const [uploadingWhy3, setUploadingWhy3] =
        useState(false);

    /* ======================================================
       LOAD
    ====================================================== */

    useEffect(() => {
        loadSettings();
    }, []);

    async function loadSettings() {
        setLoading(true);

        try {
            const { data, error } = await supabase
                .from("settings")
                .select("*")
                .limit(1)
                .maybeSingle();

            if (error) {
                console.error(
                    "SETTINGS LOAD ERROR:",
                    error
                );

                onToast(
                    error.message ||
                    "Unable to load settings.",
                    "error"
                );

                return;
            }

            if (!data) {
                onToast(
                    "No settings row found in Supabase.",
                    "error"
                );

                return;
            }

            setSettings({
                ...DEFAULTS,
                ...data,

                id: data.id,

                total_revenue:
                    Number(data.total_revenue) || 0,

                hero_image_height:
                    Number(data.hero_image_height) ||
                    DEFAULTS.hero_image_height,

                hero_title_size:
                    Number(data.hero_title_size) ||
                    DEFAULTS.hero_title_size,

                /* NEW */
                og_image_url:
                    data.og_image_url || "",
            });
        } catch (error: any) {
            console.error(
                "SETTINGS LOAD ERROR:",
                error
            );

            onToast(
                error?.message ||
                "Failed to load settings.",
                "error"
            );
        } finally {
            setLoading(false);
        }
    }

    /* ======================================================
       LOCAL UPDATE
    ====================================================== */

    function updateSetting<K extends keyof SettingsData>(
        key: K,
        value: SettingsData[K]
    ) {
        setSettings((previous) => ({
            ...previous,
            [key]: value,
        }));
    }

    /* ======================================================
       IMAGE UPLOAD
    ====================================================== */

    async function uploadImage(
        event: ChangeEvent<HTMLInputElement>,
        field:
            | "hero_image_url"
            | "og_image_url"
            | "why_item_1_image"
            | "why_item_2_image"
            | "why_item_3_image"
    ) {
        const file =
            event.target.files?.[0];

        if (!file) return;

        const maxSize =
            10 * 1024 * 1024;

        if (file.size > maxSize) {
            onToast(
                "Image must be smaller than 10MB.",
                "error"
            );

            return;
        }

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/jpg",
        ];

        if (!allowedTypes.includes(file.type)) {
            onToast(
                "Please upload JPG, PNG, or WebP images.",
                "error"
            );

            return;
        }

        if (field === "hero_image_url") {
            setUploadingHero(true);
        }

        if (field === "og_image_url") {
            setUploadingOg(true);
        }

        if (field === "why_item_1_image") {
            setUploadingWhy1(true);
        }

        if (field === "why_item_2_image") {
            setUploadingWhy2(true);
        }

        if (field === "why_item_3_image") {
            setUploadingWhy3(true);
        }

        try {
            const extension =
                file.name.split(".").pop() ||
                "jpg";

            const fileName =
                `${field}-${Date.now()}.${extension}`;

            const filePath =
                `homepage/${fileName}`;

            const {
                error: uploadError,
            } = await supabase.storage
                .from("homepage-images")
                .upload(
                    filePath,
                    file,
                    {
                        cacheControl: "3600",
                        upsert: false,
                    }
                );

            if (uploadError) {
                throw uploadError;
            }

            const {
                data: publicUrlData,
            } = supabase.storage
                .from("homepage-images")
                .getPublicUrl(filePath);

            const publicUrl =
                publicUrlData.publicUrl;

            updateSetting(
                field,
                publicUrl
            );

            onToast(
                field === "og_image_url"
                    ? "OG image uploaded successfully."
                    : "Image uploaded successfully.",
                "success"
            );
        } catch (error: any) {
            console.error(
                "IMAGE UPLOAD ERROR:",
                error
            );

            onToast(
                error?.message ||
                "Failed to upload image.",
                "error"
            );
        } finally {
            setUploadingHero(false);
            setUploadingOg(false);
            setUploadingWhy1(false);
            setUploadingWhy2(false);
            setUploadingWhy3(false);

            /*
             * Allows selecting the same file again.
             */
            event.target.value = "";
        }
    }

    /* ======================================================
       SAVE
    ====================================================== */

    async function handleSave() {
        if (!settings.id) {
            onToast(
                "Settings row ID is missing.",
                "error"
            );

            return;
        }

        setSaving(true);

        try {
            const payload = {
                /* EXISTING */
                store_name: settings.store_name,
                admin_email: settings.admin_email,
                contact_number:
                    settings.contact_number,
                address: settings.address,
                instagram: settings.instagram,
                facebook: settings.facebook,
                twitter: settings.twitter,
                currency: settings.currency,
                total_revenue:
                    Number(settings.total_revenue) || 0,

                /* HERO */
                hero_eyebrow:
                    settings.hero_eyebrow,

                hero_title:
                    settings.hero_title,

                hero_description:
                    settings.hero_description,

                hero_primary_button:
                    settings.hero_primary_button,

                hero_secondary_button:
                    settings.hero_secondary_button,

                hero_image_url:
                    settings.hero_image_url,

                hero_image_height:
                    Number(settings.hero_image_height) ||
                    620,

                hero_title_size:
                    Number(settings.hero_title_size) ||
                    64,

                hero_title_color:
                    settings.hero_title_color ||
                    null,

                hero_description_color:
                    settings.hero_description_color ||
                    null,

                /* ================================================
                   IMPORTANT:
                   OG IMAGE IS COMPLETELY SEPARATE
                ================================================ */

                og_image_url:
                    settings.og_image_url ||
                    null,

                /* HOMEPAGE COLORS */
                homepage_background_color:
                    settings.homepage_background_color ||
                    null,

                homepage_text_color:
                    settings.homepage_text_color ||
                    null,

                homepage_heading_color:
                    settings.homepage_heading_color ||
                    null,

                homepage_accent_color:
                    settings.homepage_accent_color ||
                    null,

                /* WHY */
                why_title:
                    settings.why_title,

                why_description:
                    settings.why_description,

                why_item_1_title:
                    settings.why_item_1_title,

                why_item_1_description:
                    settings.why_item_1_description,

                why_item_1_image:
                    settings.why_item_1_image,

                why_item_2_title:
                    settings.why_item_2_title,

                why_item_2_description:
                    settings.why_item_2_description,

                why_item_2_image:
                    settings.why_item_2_image,

                why_item_3_title:
                    settings.why_item_3_title,

                why_item_3_description:
                    settings.why_item_3_description,

                why_item_3_image:
                    settings.why_item_3_image,

                /* TRUST */
                trust_title:
                    settings.trust_title,

                trust_description:
                    settings.trust_description,

                trust_item_1:
                    settings.trust_item_1,

                trust_item_2:
                    settings.trust_item_2,

                trust_item_3:
                    settings.trust_item_3,

                trust_item_4:
                    settings.trust_item_4,

                /* NEWSLETTER */
                newsletter_title:
                    settings.newsletter_title,

                newsletter_description:
                    settings.newsletter_description,

                newsletter_button:
                    settings.newsletter_button,

                /* FOOTER */
                footer_description:
                    settings.footer_description,

                footer_copyright:
                    settings.footer_copyright,

                footer_instagram:
                    settings.footer_instagram,

                footer_facebook:
                    settings.footer_facebook,

                footer_twitter:
                    settings.footer_twitter,

                footer_background_color:
                    settings.footer_background_color ||
                    null,

                footer_text_color:
                    settings.footer_text_color ||
                    null,
            };

            const { error } =
                await supabase
                    .from("settings")
                    .update(payload)
                    .eq("id", settings.id);

            if (error) {
                throw error;
            }

            /*
             * Tell App.tsx and other
             * components to reload settings.
             */
            window.dispatchEvent(
                new Event(
                    "site-settings-updated"
                )
            );

            onToast(
                "All website settings saved successfully.",
                "success"
            );

            await loadSettings();
        } catch (error: any) {
            console.error(
                "SETTINGS SAVE ERROR:",
                error
            );

            onToast(
                error?.message ||
                "Failed to save settings.",
                "error"
            );
        } finally {
            setSaving(false);
        }
    }

    /* ======================================================
       RESET
    ====================================================== */

    function resetHomepageDefaults() {
        setSettings((previous) => ({
            ...previous,

            hero_eyebrow:
                DEFAULTS.hero_eyebrow,

            hero_title:
                DEFAULTS.hero_title,

            hero_description:
                DEFAULTS.hero_description,

            hero_primary_button:
                DEFAULTS.hero_primary_button,

            hero_secondary_button:
                DEFAULTS.hero_secondary_button,

            hero_image_height:
                DEFAULTS.hero_image_height,

            hero_title_size:
                DEFAULTS.hero_title_size,

            hero_title_color:
                DEFAULTS.hero_title_color,

            hero_description_color:
                DEFAULTS.hero_description_color,

            homepage_background_color:
                DEFAULTS.homepage_background_color,

            homepage_text_color:
                DEFAULTS.homepage_text_color,

            homepage_heading_color:
                DEFAULTS.homepage_heading_color,

            homepage_accent_color:
                DEFAULTS.homepage_accent_color,

            why_title:
                DEFAULTS.why_title,

            why_description:
                DEFAULTS.why_description,

            why_item_1_title:
                DEFAULTS.why_item_1_title,

            why_item_1_description:
                DEFAULTS.why_item_1_description,

            why_item_2_title:
                DEFAULTS.why_item_2_title,

            why_item_2_description:
                DEFAULTS.why_item_2_description,

            why_item_3_title:
                DEFAULTS.why_item_3_title,

            why_item_3_description:
                DEFAULTS.why_item_3_description,

            trust_title:
                DEFAULTS.trust_title,

            trust_description:
                DEFAULTS.trust_description,

            trust_item_1:
                DEFAULTS.trust_item_1,

            trust_item_2:
                DEFAULTS.trust_item_2,

            trust_item_3:
                DEFAULTS.trust_item_3,

            trust_item_4:
                DEFAULTS.trust_item_4,

            newsletter_title:
                DEFAULTS.newsletter_title,

            newsletter_description:
                DEFAULTS.newsletter_description,

            newsletter_button:
                DEFAULTS.newsletter_button,

            footer_description:
                DEFAULTS.footer_description,

            footer_copyright:
                DEFAULTS.footer_copyright,

            footer_instagram:
                DEFAULTS.footer_instagram,

            footer_facebook:
                DEFAULTS.footer_facebook,

            footer_twitter:
                DEFAULTS.footer_twitter,

            footer_background_color:
                DEFAULTS.footer_background_color,

            footer_text_color:
                DEFAULTS.footer_text_color,
        }));

        onToast(
            "Homepage fields reset. Click Save Settings to apply."
        );
    }

    /* ======================================================
       LOADING
    ====================================================== */

    if (loading) {
        return (
            <div className="card p-6">
                <div className="flex justify-center py-12">
                    Loading website settings...
                </div>
            </div>
        );
    }

    /* ======================================================
       UI
    ====================================================== */

    return (
        <div className="space-y-6">

            {/* HEADER */}

            <div className="card p-6">
                <div className="flex items-center justify-between gap-4">

                    <div className="flex items-center gap-3">
                        <Settings className="h-6 w-6 text-clay-600" />

                        <div>
                            <h2 className="font-serif text-2xl font-medium">
                                Website Settings
                            </h2>

                            <p className="text-sm text-[var(--color-secondaryText)]">
                                Manage your website and homepage.
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={resetHomepageDefaults}
                        className="btn-secondary flex items-center gap-2"
                    >
                        <RefreshCw className="h-4 w-4" />
                        Reset Homepage
                    </button>

                </div>
            </div>

            {/* BASIC WEBSITE */}

            <section className="card p-6">

                <SectionTitle
                    title="Website information"
                    description="Basic website and contact information."
                />

                <div className="grid gap-5 md:grid-cols-2">

                    <Field
                        label="Website name"
                        value={settings.store_name}
                        onChange={(value) =>
                            updateSetting(
                                "store_name",
                                value
                            )
                        }
                    />

                    <Field
                        label="Admin email"
                        value={settings.admin_email}
                        onChange={(value) =>
                            updateSetting(
                                "admin_email",
                                value
                            )
                        }
                    />

                    <Field
                        label="Phone"
                        value={settings.contact_number}
                        onChange={(value) =>
                            updateSetting(
                                "contact_number",
                                value
                            )
                        }
                    />

                    <Field
                        label="Address"
                        value={settings.address}
                        onChange={(value) =>
                            updateSetting(
                                "address",
                                value
                            )
                        }
                    />

                    <Field
                        label="Instagram"
                        value={settings.instagram}
                        onChange={(value) =>
                            updateSetting(
                                "instagram",
                                value
                            )
                        }
                    />

                    <Field
                        label="Facebook"
                        value={settings.facebook}
                        onChange={(value) =>
                            updateSetting(
                                "facebook",
                                value
                            )
                        }
                    />

                    <Field
                        label="Twitter / X"
                        value={settings.twitter}
                        onChange={(value) =>
                            updateSetting(
                                "twitter",
                                value
                            )
                        }
                    />

                    <Field
                        label="Currency"
                        value={settings.currency}
                        onChange={(value) =>
                            updateSetting(
                                "currency",
                                value
                            )
                        }
                    />

                </div>

            </section>

            {/* HERO */}

            <section className="card p-6">

                <SectionTitle
                    title="Hero section"
                    description="Control the main homepage hero."
                />

                <div className="space-y-5">

                    <Field
                        label="Hero eyebrow"
                        value={settings.hero_eyebrow}
                        onChange={(value) =>
                            updateSetting(
                                "hero_eyebrow",
                                value
                            )
                        }
                    />

                    <TextareaField
                        label="Hero title"
                        value={settings.hero_title}
                        onChange={(value) =>
                            updateSetting(
                                "hero_title",
                                value
                            )
                        }
                    />

                    <TextareaField
                        label="Hero description"
                        value={settings.hero_description}
                        onChange={(value) =>
                            updateSetting(
                                "hero_description",
                                value
                            )
                        }
                    />

                    <div className="grid gap-5 md:grid-cols-2">

                        <Field
                            label="Primary button"
                            value={
                                settings.hero_primary_button
                            }
                            onChange={(value) =>
                                updateSetting(
                                    "hero_primary_button",
                                    value
                                )
                            }
                        />

                        <Field
                            label="Secondary button"
                            value={
                                settings.hero_secondary_button
                            }
                            onChange={(value) =>
                                updateSetting(
                                    "hero_secondary_button",
                                    value
                                )
                            }
                        />

                        <NumberField
                            label="Hero title size (px)"
                            value={
                                settings.hero_title_size
                            }
                            min={24}
                            max={120}
                            onChange={(value) =>
                                updateSetting(
                                    "hero_title_size",
                                    value
                                )
                            }
                        />

                        <NumberField
                            label="Hero image height (px)"
                            value={
                                settings.hero_image_height
                            }
                            min={300}
                            max={1000}
                            onChange={(value) =>
                                updateSetting(
                                    "hero_image_height",
                                    value
                                )
                            }
                        />

                    </div>

                    <div className="grid gap-5 md:grid-cols-2">

                        <ColorField
                            label="Hero title color"
                            value={
                                settings.hero_title_color
                            }
                            onChange={(value) =>
                                updateSetting(
                                    "hero_title_color",
                                    value
                                )
                            }
                        />

                        <ColorField
                            label="Hero description color"
                            value={
                                settings.hero_description_color
                            }
                            onChange={(value) =>
                                updateSetting(
                                    "hero_description_color",
                                    value
                                )
                            }
                        />

                    </div>

                    {/* HERO IMAGE */}

                    <ImageUploadField
                        label="Hero image"
                        value={
                            settings.hero_image_url
                        }
                        uploading={uploadingHero}
                        onUrlChange={(value) =>
                            updateSetting(
                                "hero_image_url",
                                value
                            )
                        }
                        onUpload={(event) =>
                            uploadImage(
                                event,
                                "hero_image_url"
                            )
                        }
                    />

                </div>

            </section>

            {/* ==================================================
          OG IMAGE
      ================================================== */}

            <section className="card border-2 border-dashed border-clay-200 p-6 dark:border-gray-700">

                <SectionTitle
                    title="Social sharing / OG image"
                    description="This image is completely separate from your homepage hero image. It is used when your website is shared on social media, WhatsApp, LinkedIn, Facebook, and other platforms."
                />

                <div className="rounded-xl bg-[var(--color-background)] p-4">

                    <p className="mb-4 text-sm text-[var(--color-secondaryText)]">
                        Recommended size: 1200 × 630 pixels.
                    </p>

                    <ImageUploadField
                        label="OG image"
                        value={
                            settings.og_image_url
                        }
                        uploading={uploadingOg}
                        onUrlChange={(value) =>
                            updateSetting(
                                "og_image_url",
                                value
                            )
                        }
                        onUpload={(event) =>
                            uploadImage(
                                event,
                                "og_image_url"
                            )
                        }
                    />

                </div>

            </section>

            {/* HOMEPAGE COLORS */}

            <section className="card p-6">

                <SectionTitle
                    title="Homepage appearance"
                    description="Control the main homepage colors."
                />

                <div className="grid gap-5 md:grid-cols-2">

                    <ColorField
                        label="Background color"
                        value={
                            settings.homepage_background_color
                        }
                        onChange={(value) =>
                            updateSetting(
                                "homepage_background_color",
                                value
                            )
                        }
                    />

                    <ColorField
                        label="Text color"
                        value={
                            settings.homepage_text_color
                        }
                        onChange={(value) =>
                            updateSetting(
                                "homepage_text_color",
                                value
                            )
                        }
                    />

                    <ColorField
                        label="Heading color"
                        value={
                            settings.homepage_heading_color
                        }
                        onChange={(value) =>
                            updateSetting(
                                "homepage_heading_color",
                                value
                            )
                        }
                    />

                    <ColorField
                        label="Accent color"
                        value={
                            settings.homepage_accent_color
                        }
                        onChange={(value) =>
                            updateSetting(
                                "homepage_accent_color",
                                value
                            )
                        }
                    />

                </div>

            </section>

            {/* WHY YAHARA */}

            <section className="card p-6">

                <SectionTitle
                    title="Why Yahara"
                    description="Edit the section explaining why customers should choose House of Yahara."
                />

                <div className="space-y-5">

                    <Field
                        label="Section title"
                        value={
                            settings.why_title
                        }
                        onChange={(value) =>
                            updateSetting(
                                "why_title",
                                value
                            )
                        }
                    />

                    <TextareaField
                        label="Section description"
                        value={
                            settings.why_description
                        }
                        onChange={(value) =>
                            updateSetting(
                                "why_description",
                                value
                            )
                        }
                    />

                    <div className="grid gap-6 md:grid-cols-3">

                        <div className="space-y-4">

                            <Field
                                label="Item 1 title"
                                value={
                                    settings.why_item_1_title
                                }
                                onChange={(value) =>
                                    updateSetting(
                                        "why_item_1_title",
                                        value
                                    )
                                }
                            />

                            <TextareaField
                                label="Item 1 description"
                                value={
                                    settings.why_item_1_description
                                }
                                onChange={(value) =>
                                    updateSetting(
                                        "why_item_1_description",
                                        value
                                    )
                                }
                            />

                            <ImageUploadField
                                label="Item 1 image"
                                value={
                                    settings.why_item_1_image
                                }
                                uploading={
                                    uploadingWhy1
                                }
                                onUrlChange={(value) =>
                                    updateSetting(
                                        "why_item_1_image",
                                        value
                                    )
                                }
                                onUpload={(event) =>
                                    uploadImage(
                                        event,
                                        "why_item_1_image"
                                    )
                                }
                            />

                        </div>

                        <div className="space-y-4">

                            <Field
                                label="Item 2 title"
                                value={
                                    settings.why_item_2_title
                                }
                                onChange={(value) =>
                                    updateSetting(
                                        "why_item_2_title",
                                        value
                                    )
                                }
                            />

                            <TextareaField
                                label="Item 2 description"
                                value={
                                    settings.why_item_2_description
                                }
                                onChange={(value) =>
                                    updateSetting(
                                        "why_item_2_description",
                                        value
                                    )
                                }
                            />

                            <ImageUploadField
                                label="Item 2 image"
                                value={
                                    settings.why_item_2_image
                                }
                                uploading={
                                    uploadingWhy2
                                }
                                onUrlChange={(value) =>
                                    updateSetting(
                                        "why_item_2_image",
                                        value
                                    )
                                }
                                onUpload={(event) =>
                                    uploadImage(
                                        event,
                                        "why_item_2_image"
                                    )
                                }
                            />

                        </div>

                        <div className="space-y-4">

                            <Field
                                label="Item 3 title"
                                value={
                                    settings.why_item_3_title
                                }
                                onChange={(value) =>
                                    updateSetting(
                                        "why_item_3_title",
                                        value
                                    )
                                }
                            />

                            <TextareaField
                                label="Item 3 description"
                                value={
                                    settings.why_item_3_description
                                }
                                onChange={(value) =>
                                    updateSetting(
                                        "why_item_3_description",
                                        value
                                    )
                                }
                            />

                            <ImageUploadField
                                label="Item 3 image"
                                value={
                                    settings.why_item_3_image
                                }
                                uploading={
                                    uploadingWhy3
                                }
                                onUrlChange={(value) =>
                                    updateSetting(
                                        "why_item_3_image",
                                        value
                                    )
                                }
                                onUpload={(event) =>
                                    uploadImage(
                                        event,
                                        "why_item_3_image"
                                    )
                                }
                            />

                        </div>

                    </div>

                </div>

            </section>

            {/* TRUST */}

            <section className="card p-6">

                <SectionTitle
                    title="Customer trust"
                    description="Edit your customer trust information."
                />

                <div className="space-y-5">

                    <Field
                        label="Trust section title"
                        value={
                            settings.trust_title
                        }
                        onChange={(value) =>
                            updateSetting(
                                "trust_title",
                                value
                            )
                        }
                    />

                    <TextareaField
                        label="Trust description"
                        value={
                            settings.trust_description
                        }
                        onChange={(value) =>
                            updateSetting(
                                "trust_description",
                                value
                            )
                        }
                    />

                    <div className="grid gap-5 md:grid-cols-2">

                        <Field
                            label="Trust item 1"
                            value={
                                settings.trust_item_1
                            }
                            onChange={(value) =>
                                updateSetting(
                                    "trust_item_1",
                                    value
                                )
                            }
                        />

                        <Field
                            label="Trust item 2"
                            value={
                                settings.trust_item_2
                            }
                            onChange={(value) =>
                                updateSetting(
                                    "trust_item_2",
                                    value
                                )
                            }
                        />

                        <Field
                            label="Trust item 3"
                            value={
                                settings.trust_item_3
                            }
                            onChange={(value) =>
                                updateSetting(
                                    "trust_item_3",
                                    value
                                )
                            }
                        />

                        <Field
                            label="Trust item 4"
                            value={
                                settings.trust_item_4
                            }
                            onChange={(value) =>
                                updateSetting(
                                    "trust_item_4",
                                    value
                                )
                            }
                        />

                    </div>

                </div>

            </section>

            {/* NEWSLETTER */}

            <section className="card p-6">

                <SectionTitle
                    title="Newsletter"
                    description="Edit the newsletter section displayed on the homepage."
                />

                <div className="space-y-5">

                    <Field
                        label="Newsletter title"
                        value={
                            settings.newsletter_title
                        }
                        onChange={(value) =>
                            updateSetting(
                                "newsletter_title",
                                value
                            )
                        }
                    />

                    <TextareaField
                        label="Newsletter description"
                        value={
                            settings.newsletter_description
                        }
                        onChange={(value) =>
                            updateSetting(
                                "newsletter_description",
                                value
                            )
                        }
                    />

                    <Field
                        label="Newsletter button"
                        value={
                            settings.newsletter_button
                        }
                        onChange={(value) =>
                            updateSetting(
                                "newsletter_button",
                                value
                            )
                        }
                    />

                </div>

            </section>

            {/* FOOTER */}

            <section className="card p-6">

                <SectionTitle
                    title="Footer"
                    description="Edit the homepage footer."
                />

                <div className="space-y-5">

                    <TextareaField
                        label="Footer description"
                        value={
                            settings.footer_description
                        }
                        onChange={(value) =>
                            updateSetting(
                                "footer_description",
                                value
                            )
                        }
                    />

                    <Field
                        label="Copyright"
                        value={
                            settings.footer_copyright
                        }
                        onChange={(value) =>
                            updateSetting(
                                "footer_copyright",
                                value
                            )
                        }
                    />

                    <div className="grid gap-5 md:grid-cols-3">

                        <Field
                            label="Footer Instagram"
                            value={
                                settings.footer_instagram
                            }
                            onChange={(value) =>
                                updateSetting(
                                    "footer_instagram",
                                    value
                                )
                            }
                        />

                        <Field
                            label="Footer Facebook"
                            value={
                                settings.footer_facebook
                            }
                            onChange={(value) =>
                                updateSetting(
                                    "footer_facebook",
                                    value
                                )
                            }
                        />

                        <Field
                            label="Footer Twitter"
                            value={
                                settings.footer_twitter
                            }
                            onChange={(value) =>
                                updateSetting(
                                    "footer_twitter",
                                    value
                                )
                            }
                        />

                    </div>

                    <div className="grid gap-5 md:grid-cols-2">

                        <ColorField
                            label="Footer background"
                            value={
                                settings.footer_background_color
                            }
                            onChange={(value) =>
                                updateSetting(
                                    "footer_background_color",
                                    value
                                )
                            }
                        />

                        <ColorField
                            label="Footer text color"
                            value={
                                settings.footer_text_color
                            }
                            onChange={(value) =>
                                updateSetting(
                                    "footer_text_color",
                                    value
                                )
                            }
                        />

                    </div>

                </div>

            </section>

            {/* SAVE */}

            <div className="sticky bottom-4 z-20 flex justify-end">

                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="btn-primary flex items-center gap-2 shadow-lg"
                >
                    <Save className="h-4 w-4" />

                    {saving
                        ? "Saving..."
                        : "Save All Website Settings"}
                </button>

            </div>

        </div>
    );
}