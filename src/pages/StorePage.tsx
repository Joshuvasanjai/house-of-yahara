import { useEffect, useMemo, useState } from "react";
import { Search, ArrowRight, Star, Mail } from "lucide-react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";
import type { Product } from "../types";
import ProductCard from "../components/ProductCard";

/* =========================================================
   TYPES
========================================================= */

type HomepageSettings = {
  hero_eyebrow?: string | null;
  hero_title?: string | null;
  hero_description?: string | null;

  hero_primary_button?: string | null;
  hero_secondary_button?: string | null;

  hero_image_url?: string | null;
  background_image_url?: string | null;

  hero_title_color?: string | null;
  hero_text_color?: string | null;
  hero_accent_color?: string | null;

  hero_title_size?: string | null;
  hero_description_size?: string | null;

  why_title?: string | null;
  why_description?: string | null;
  why_image_url?: string | null;

  why_card_1_title?: string | null;
  why_card_1_description?: string | null;

  why_card_2_title?: string | null;
  why_card_2_description?: string | null;

  why_card_3_title?: string | null;
  why_card_3_description?: string | null;

  trust_title?: string | null;
  trust_description?: string | null;
  trust_rating?: string | null;
  trust_customers?: string | null;
  trust_review?: string | null;

  newsletter_title?: string | null;
  newsletter_description?: string | null;
  newsletter_button?: string | null;

  footer_description?: string | null;
  footer_copyright?: string | null;

  footer_instagram?: string | null;
  footer_facebook?: string | null;
  footer_twitter?: string | null;

  homepage_background_color?: string | null;
  section_background_color?: string | null;
  section_text_color?: string | null;
  button_color?: string | null;
  button_text_color?: string | null;

  [key: string]: any;
};

/* =========================================================
   DEFAULT SETTINGS
========================================================= */

const DEFAULT_SETTINGS: HomepageSettings = {
  hero_eyebrow: "Artisan home goods",

  hero_title: "Objects made to be lived with.",

  hero_description:
    "Thoughtfully crafted pieces for the home — woven, thrown, and finished by hand. Built to last, made to be used.",

  hero_primary_button: "Shop the collection",

  hero_secondary_button: "Create account",

  hero_image_url: "",

  background_image_url: "",

  hero_title_color: "",

  hero_text_color: "",

  hero_accent_color: "",

  hero_title_size: "64px",

  hero_description_size: "18px",

  why_title: "Why Yahara?",

  why_description:
    "We believe beautiful objects should have a purpose, a story, and a place in everyday life.",

  why_image_url: "",

  why_card_1_title: "Made by hand",

  why_card_1_description:
    "Every piece is thoughtfully selected and crafted with attention to detail.",

  why_card_2_title: "Built to last",

  why_card_2_description:
    "Quality materials and timeless designs made for everyday living.",

  why_card_3_title: "Made with purpose",

  why_card_3_description:
    "Pieces that bring warmth, character and meaning into your home.",

  trust_title: "Loved by our customers",

  trust_description:
    "Beautiful pieces, carefully chosen and delivered with care.",

  trust_rating: "4.9/5",

  trust_customers: "1,000+",

  trust_review:
    "Beautiful quality and exactly what I was looking for. The whole experience felt premium.",

  newsletter_title: "Stay inspired",

  newsletter_description:
    "Join our newsletter for new collections, special offers and stories from House of Yahara.",

  newsletter_button: "Subscribe",

  footer_description:
    "Thoughtfully crafted pieces for beautiful everyday living.",

  footer_copyright:
    "© 2026 House of Yahara. All rights reserved.",

  footer_instagram: "",

  footer_facebook: "",

  footer_twitter: "",

  homepage_background_color: "",

  section_background_color: "",

  section_text_color: "",

  button_color: "",

  button_text_color: "",
};

/* =========================================================
   HELPERS
========================================================= */

function getValue(
  settings: HomepageSettings,
  key: keyof HomepageSettings
) {
  const value = settings[key];

  if (
    value === null ||
    value === undefined ||
    String(value).trim() === ""
  ) {
    return DEFAULT_SETTINGS[key] ?? "";
  }

  return value;
}

function getImageUrl(settings: HomepageSettings) {
  /*
    IMPORTANT:

    Hero image priority:

    1. hero_image_url
    2. background_image_url
    3. empty

    This means if your Admin Appearance/Background setting
    changes background_image_url, it will also appear as
    the hero image when hero_image_url is empty.
  */

  const hero = String(settings.hero_image_url || "").trim();

  if (hero) {
    return hero;
  }

  const background = String(
    settings.background_image_url || ""
  ).trim();

  if (background) {
    return background;
  }

  return "/wallpaper.svg";
}

/* =========================================================
   STORE PAGE
========================================================= */

export default function StorePage({
  onNavigate,
  searchQuery,
}: {
  onNavigate: (route: string) => void;
  searchQuery?: string;
}) {
  const { user } = useAuth();

  const [products, setProducts] = useState<Product[]>([]);

  const [loading, setLoading] = useState(true);

  const [settingsLoading, setSettingsLoading] =
    useState(true);

  const [homepage, setHomepage] =
    useState<HomepageSettings>(DEFAULT_SETTINGS);

  const [category, setCategory] =
    useState<string>("All");

  const [query, setQuery] =
    useState(searchQuery ?? "");

  const [newsletterEmail, setNewsletterEmail] =
    useState("");

  const [newsletterLoading, setNewsletterLoading] =
    useState(false);

  const [newsletterMessage, setNewsletterMessage] =
    useState("");

  /* =======================================================
     LOAD HOMEPAGE SETTINGS
  ======================================================= */

  useEffect(() => {
    let mounted = true;

    async function loadHomepageSettings() {
      try {
        const { data, error } = await supabase
          .from("settings")
          .select("*")
          .limit(1)
          .maybeSingle();

        if (error) {
          console.error(
            "HOMEPAGE SETTINGS ERROR:",
            error
          );

          return;
        }

        if (mounted && data) {
          setHomepage({
            ...DEFAULT_SETTINGS,
            ...data,
          });
        }
      } catch (error) {
        console.error(
          "HOMEPAGE SETTINGS LOAD ERROR:",
          error
        );
      } finally {
        if (mounted) {
          setSettingsLoading(false);
        }
      }
    }

    loadHomepageSettings();

    return () => {
      mounted = false;
    };
  }, []);

  /* =======================================================
     LOAD PRODUCTS
  ======================================================= */

  useEffect(() => {
    let mounted = true;

    async function loadProducts() {
      setLoading(true);

      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("hidden", false)
        .order("created_at", {
          ascending: false,
        });

      if (error) {
        console.error(
          "PRODUCT LOAD ERROR:",
          error
        );
      }

      if (mounted && data) {
        setProducts(data as Product[]);
      }

      if (mounted) {
        setLoading(false);
      }
    }

    loadProducts();

    return () => {
      mounted = false;
    };
  }, []);

  /* =======================================================
     SEARCH
  ======================================================= */

  useEffect(() => {
    setQuery(searchQuery ?? "");
  }, [searchQuery]);

  /* =======================================================
     DYNAMIC CATEGORIES
  ======================================================= */

  const categories = useMemo(() => {
    const unique = new Set<string>();

    products.forEach((product) => {
      const value = product.category?.trim();

      if (value) {
        unique.add(value);
      }
    });

    return ["All", ...Array.from(unique).sort()];
  }, [products]);

  /* =======================================================
     FILTER PRODUCTS
  ======================================================= */

  const filtered = useMemo(() => {
    let result =
      category === "All"
        ? products
        : products.filter(
          (product) =>
            product.category?.trim() ===
            category
        );

    if (query.trim()) {
      const q = query
        .trim()
        .toLowerCase();

      result = result.filter(
        (product) =>
          product.title
            ?.toLowerCase()
            .includes(q) ||
          product.description
            ?.toLowerCase()
            .includes(q) ||
          product.category
            ?.toLowerCase()
            .includes(q)
      );
    }

    return result;
  }, [products, category, query]);

  /* =======================================================
     FEATURED PRODUCTS
  ======================================================= */

  const featuredProducts = useMemo(() => {
    return products
      .filter((product) => product.featured)
      .slice(0, 4);
  }, [products]);

  /* =======================================================
     NEWSLETTER
  ======================================================= */

  async function handleNewsletterSubmit(
    e: React.FormEvent
  ) {
    e.preventDefault();

    const email = newsletterEmail.trim();

    if (!email) {
      setNewsletterMessage(
        "Please enter your email address."
      );
      return;
    }

    setNewsletterLoading(true);
    setNewsletterMessage("");

    try {
      /*
        If you have a newsletter table, this will save
        subscribers there.

        If the table doesn't exist yet, the UI will still
        display an error instead of crashing.
      */

      const { error } = await supabase
        .from("newsletter_subscribers")
        .insert({
          email,
        });

      if (error) {
        /*
          Duplicate emails are treated as already subscribed.
        */

        if (
          error.message
            ?.toLowerCase()
            .includes("duplicate")
        ) {
          setNewsletterMessage(
            "You're already subscribed."
          );
        } else {
          console.error(
            "NEWSLETTER ERROR:",
            error
          );

          setNewsletterMessage(
            "Unable to subscribe right now."
          );
        }
      } else {
        setNewsletterEmail("");

        setNewsletterMessage(
          "You're successfully subscribed."
        );
      }
    } catch (error) {
      console.error(
        "NEWSLETTER SUBSCRIBE ERROR:",
        error
      );

      setNewsletterMessage(
        "Unable to subscribe right now."
      );
    } finally {
      setNewsletterLoading(false);
    }
  }

  /* =======================================================
     SETTINGS VALUES
  ======================================================= */

  const heroEyebrow = String(
    getValue(homepage, "hero_eyebrow")
  );

  const heroTitle = String(
    getValue(homepage, "hero_title")
  );

  const heroDescription = String(
    getValue(homepage, "hero_description")
  );

  const primaryButton = String(
    getValue(
      homepage,
      "hero_primary_button"
    )
  );

  const secondaryButton = String(
    getValue(
      homepage,
      "hero_secondary_button"
    )
  );

  const whyTitle = String(
    getValue(homepage, "why_title")
  );

  const whyDescription = String(
    getValue(homepage, "why_description")
  );

  const whyImage = String(
    getValue(homepage, "why_image_url")
  );

  const trustTitle = String(
    getValue(homepage, "trust_title")
  );

  const trustDescription = String(
    getValue(
      homepage,
      "trust_description"
    )
  );

  const trustRating = String(
    getValue(homepage, "trust_rating")
  );

  const trustCustomers = String(
    getValue(homepage, "trust_customers")
  );

  const trustReview = String(
    getValue(homepage, "trust_review")
  );

  const newsletterTitle = String(
    getValue(homepage, "newsletter_title")
  );

  const newsletterDescription = String(
    getValue(
      homepage,
      "newsletter_description"
    )
  );

  const newsletterButton = String(
    getValue(
      homepage,
      "newsletter_button"
    )
  );

  const footerDescription = String(
    getValue(
      homepage,
      "footer_description"
    )
  );

  const footerCopyright = String(
    getValue(
      homepage,
      "footer_copyright"
    )
  );

  const heroImage = getImageUrl(homepage);

  /* =======================================================
     COLORS
  ======================================================= */

  const heroTitleColor =
    homepage.hero_title_color || undefined;

  const heroTextColor =
    homepage.hero_text_color || undefined;

  const buttonColor =
    homepage.button_color || undefined;

  const buttonTextColor =
    homepage.button_text_color || undefined;

  const sectionBackground =
    homepage.section_background_color ||
    undefined;

  const sectionTextColor =
    homepage.section_text_color ||
    undefined;

  /* =======================================================
     FONT SIZES
  ======================================================= */

  const heroTitleSize: string | number =
    typeof homepage.hero_title_size === "string" && homepage.hero_title_size.trim()
      ? homepage.hero_title_size
      : "64px";

  const heroDescriptionSize: string | number =
    typeof homepage.hero_description_size === "string" && homepage.hero_description_size.trim()
      ? homepage.hero_description_size
      : "18px";

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="min-h-screen bg-transparent">
      {/* ===================================================
          HERO
      =================================================== */}

      <section className="relative isolate overflow-hidden">
        {heroImage && (
          <div
            className="absolute inset-0 z-0 bg-cover bg-center"
            style={{
              backgroundImage: `url("${heroImage}")`,
            }}
          />
        )}

        {heroImage && (
          <div className="absolute inset-0 z-[1] bg-black/30" />
        )}

        <div className="relative z-10 mx-auto max-w-7xl px-6 py-20 md:py-28 lg:py-32">
          <div
            className={`max-w-3xl ${heroImage
                ? "rounded-3xl bg-black/20 p-6 backdrop-blur-[2px] md:p-10"
                : ""
              }`}
          >
            {!settingsLoading && (
              <>
                <p
                  className="mb-4 text-sm font-medium uppercase tracking-[0.25em]"
                  style={{
                    color:
                      homepage.hero_accent_color ||
                      undefined,
                  }}
                >
                  {heroEyebrow}
                </p>

                <h1
                  className="font-serif font-semibold leading-tight"
                  style={{
                    color: heroTitleColor,
                    fontSize: heroTitleSize,
                  }}
                >
                  {heroTitle}
                </h1>

                <p
                  className="mt-6 max-w-2xl leading-relaxed"
                  style={{
                    color: heroTextColor,
                    fontSize:
                      heroDescriptionSize,
                  }}
                >
                  {heroDescription}
                </p>

                <div className="mt-8 flex flex-wrap gap-3">
                  <button
                    onClick={() =>
                      document
                        .getElementById("shop")
                        ?.scrollIntoView({
                          behavior: "smooth",
                        })
                    }
                    className="rounded-full px-6 py-3 text-sm font-medium transition hover:opacity-90"
                    style={{
                      backgroundColor:
                        buttonColor ||
                        "var(--color-button)",

                      color:
                        buttonTextColor ||
                        "var(--color-buttonText)",
                    }}
                  >
                    {primaryButton}
                    <ArrowRight className="ml-2 inline-block h-4 w-4" />
                  </button>

                  {user ? (
                    <button
                      onClick={() =>
                        onNavigate("/profile")
                      }
                      className="rounded-full border px-6 py-3 text-sm font-medium backdrop-blur transition hover:bg-white/10"
                      style={{
                        color:
                          heroTextColor ||
                          "white",

                        borderColor:
                          heroTextColor ||
                          "rgba(255,255,255,.5)",
                      }}
                    >
                      My Account
                    </button>
                  ) : (
                    <button
                      onClick={() =>
                        onNavigate(
                          "/auth/signup"
                        )
                      }
                      className="rounded-full border px-6 py-3 text-sm font-medium backdrop-blur transition hover:bg-white/10"
                      style={{
                        color:
                          heroTextColor ||
                          "white",

                        borderColor:
                          heroTextColor ||
                          "rgba(255,255,255,.5)",
                      }}
                    >
                      {secondaryButton}
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ===================================================
          FEATURED
      =================================================== */}

      {!query && (
        <section
          className="mx-auto max-w-7xl px-6 py-16 md:py-20"
          style={{
            backgroundColor:
              sectionBackground,
            color: sectionTextColor,
          }}
        >
          <div className="mb-8">
            <h2 className="font-serif text-3xl font-semibold">
              Featured pieces
            </h2>

            <p className="mt-2 text-sm text-[var(--color-secondaryText)]">
              A curated selection from our latest
              collection.
            </p>
          </div>

          {featuredProducts.length === 0 ? (
            <div className="rounded-2xl border border-[var(--color-border)] p-10 text-center">
              <p className="text-sm text-[var(--color-secondaryText)]">
                Featured products will appear here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* ===================================================
          WHY YAHARA
      =================================================== */}

      <section
        className="mx-auto max-w-7xl px-6 py-20 md:py-28"
        style={{
          backgroundColor:
            sectionBackground,
          color: sectionTextColor,
        }}
      >
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="mb-3 text-sm font-medium uppercase tracking-[0.2em] text-clay-600">
              Our story
            </p>

            <h2 className="font-serif text-4xl font-semibold md:text-5xl">
              {whyTitle}
            </h2>

            <p className="mt-6 max-w-xl text-lg leading-relaxed text-[var(--color-secondaryText)]">
              {whyDescription}
            </p>

            <div className="mt-10 grid gap-6">
              <div>
                <h3 className="font-serif text-xl font-semibold">
                  {getValue(
                    homepage,
                    "why_card_1_title"
                  )}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondaryText)]">
                  {getValue(
                    homepage,
                    "why_card_1_description"
                  )}
                </p>
              </div>

              <div>
                <h3 className="font-serif text-xl font-semibold">
                  {getValue(
                    homepage,
                    "why_card_2_title"
                  )}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondaryText)]">
                  {getValue(
                    homepage,
                    "why_card_2_description"
                  )}
                </p>
              </div>

              <div>
                <h3 className="font-serif text-xl font-semibold">
                  {getValue(
                    homepage,
                    "why_card_3_title"
                  )}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondaryText)]">
                  {getValue(
                    homepage,
                    "why_card_3_description"
                  )}
                </p>
              </div>
            </div>
          </div>

          {whyImage && (
            <div className="overflow-hidden rounded-3xl">
              <img
                src={whyImage}
                alt="Why Yahara"
                className="h-[500px] w-full object-cover"
                onError={(event) => {
                  event.currentTarget.style.display =
                    "none";
                }}
              />
            </div>
          )}
        </div>
      </section>

      {/* ===================================================
          SHOP
      =================================================== */}

      <section
        id="shop"
        className="mx-auto max-w-7xl px-6 py-16"
      >
        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-sm uppercase tracking-[0.2em] text-clay-600">
              Collection
            </p>

            <h2 className="font-serif text-3xl font-semibold">
              {query
                ? `Results for "${query}"`
                : "Shop the collection"}
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((item) => (
              <button
                key={item}
                onClick={() =>
                  setCategory(item)
                }
                className="rounded-full border px-4 py-2 text-sm font-medium transition"
                style={
                  category === item
                    ? {
                      backgroundColor:
                        buttonColor ||
                        "var(--color-button)",

                      color:
                        buttonTextColor ||
                        "var(--color-buttonText)",

                      borderColor:
                        buttonColor ||
                        "var(--color-button)",
                    }
                    : undefined
                }
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({
              length: 8,
            }).map((_, index) => (
              <div
                key={index}
                className="h-80 animate-pulse rounded-2xl bg-[var(--color-card)]"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-[var(--color-border)] p-12 text-center">
            <Search className="mx-auto h-10 w-10 text-ink-300" />

            <p className="mt-4 text-[var(--color-secondaryText)]">
              No products found.
            </p>

            <button
              onClick={() => {
                setCategory("All");
                setQuery("");
              }}
              className="mt-5 rounded-full px-5 py-2 text-sm font-medium"
              style={{
                backgroundColor:
                  buttonColor ||
                  "var(--color-button)",

                color:
                  buttonTextColor ||
                  "var(--color-buttonText)",
              }}
            >
              View all products
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filtered.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        )}
      </section>

      {/* ===================================================
          CUSTOMER TRUST
      =================================================== */}

      <section
        className="border-y border-[var(--color-border)]"
        style={{
          backgroundColor:
            sectionBackground,
          color: sectionTextColor,
        }}
      >
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="mx-auto max-w-3xl text-center">
            <p className="mb-3 text-sm font-medium uppercase tracking-[0.2em] text-clay-600">
              Customer love
            </p>

            <h2 className="font-serif text-4xl font-semibold">
              {trustTitle}
            </h2>

            <p className="mt-4 text-[var(--color-secondaryText)]">
              {trustDescription}
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-8">
              <div>
                <div className="flex justify-center gap-1">
                  {Array.from({
                    length: 5,
                  }).map((_, index) => (
                    <Star
                      key={index}
                      className="h-5 w-5 fill-current text-yellow-500"
                    />
                  ))}
                </div>

                <p className="mt-2 font-serif text-2xl font-semibold">
                  {trustRating}
                </p>
              </div>

              <div className="h-10 w-px bg-[var(--color-border)]" />

              <div>
                <p className="font-serif text-2xl font-semibold">
                  {trustCustomers}
                </p>

                <p className="text-sm text-[var(--color-secondaryText)]">
                  happy customers
                </p>
              </div>
            </div>

            <blockquote className="mt-10 rounded-2xl border border-[var(--color-border)] p-6 text-left">
              <p className="text-lg leading-relaxed">
                “{trustReview}”
              </p>

              <div className="mt-4 flex gap-1">
                {Array.from({
                  length: 5,
                }).map((_, index) => (
                  <Star
                    key={index}
                    className="h-4 w-4 fill-current text-yellow-500"
                  />
                ))}
              </div>
            </blockquote>
          </div>
        </div>
      </section>

      {/* ===================================================
          NEWSLETTER
      =================================================== */}

      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="overflow-hidden rounded-3xl bg-[var(--color-card)] p-8 md:p-12">
          <div className="mx-auto max-w-2xl text-center">
            <Mail className="mx-auto h-8 w-8 text-clay-600" />

            <h2 className="mt-5 font-serif text-4xl font-semibold">
              {newsletterTitle}
            </h2>

            <p className="mt-4 text-[var(--color-secondaryText)]">
              {newsletterDescription}
            </p>

            <form
              onSubmit={
                handleNewsletterSubmit
              }
              className="mx-auto mt-8 flex max-w-lg flex-col gap-3 sm:flex-row"
            >
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(event) =>
                  setNewsletterEmail(
                    event.target.value
                  )
                }
                placeholder="Your email address"
                className="input-field flex-1"
              />

              <button
                type="submit"
                disabled={
                  newsletterLoading
                }
                className="rounded-xl px-6 py-3 text-sm font-medium disabled:opacity-60"
                style={{
                  backgroundColor:
                    buttonColor ||
                    "var(--color-button)",

                  color:
                    buttonTextColor ||
                    "var(--color-buttonText)",
                }}
              >
                {newsletterLoading
                  ? "Subscribing..."
                  : newsletterButton}
              </button>
            </form>

            {newsletterMessage && (
              <p className="mt-4 text-sm text-[var(--color-secondaryText)]">
                {newsletterMessage}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* ===================================================
          FOOTER
      =================================================== */}

      <footer className="border-t border-[var(--color-border)] bg-[var(--color-card)]">
        <div className="mx-auto max-w-7xl px-6 py-14">
          <div className="grid gap-10 md:grid-cols-3">
            <div>
              <p className="font-serif text-2xl font-semibold text-[var(--color-heading)]">
                House of Yahara
              </p>

              <p className="mt-4 max-w-sm text-sm leading-relaxed text-[var(--color-secondaryText)]">
                {footerDescription}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider">
                Explore
              </h3>

              <div className="mt-4 flex flex-col gap-3 text-sm text-[var(--color-secondaryText)]">
                <button
                  onClick={() =>
                    document
                      .getElementById("shop")
                      ?.scrollIntoView({
                        behavior: "smooth",
                      })
                  }
                  className="text-left hover:text-[var(--color-text)]"
                >
                  Shop
                </button>

                <button
                  onClick={() =>
                    onNavigate("/contact")
                  }
                  className="text-left hover:text-[var(--color-text)]"
                >
                  Contact
                </button>

                {user && (
                  <button
                    onClick={() =>
                      onNavigate("/profile")
                    }
                    className="text-left hover:text-[var(--color-text)]"
                  >
                    My Account
                  </button>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider">
                Follow us
              </h3>

              <div className="mt-4 flex flex-col gap-3 text-sm text-[var(--color-secondaryText)]">
                {homepage.footer_instagram && (
                  <a
                    href={
                      homepage.footer_instagram
                    }
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[var(--color-text)]"
                  >
                    Instagram
                  </a>
                )}

                {homepage.footer_facebook && (
                  <a
                    href={
                      homepage.footer_facebook
                    }
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[var(--color-text)]"
                  >
                    Facebook
                  </a>
                )}

                {homepage.footer_twitter && (
                  <a
                    href={
                      homepage.footer_twitter
                    }
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[var(--color-text)]"
                  >
                    Twitter
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="mt-12 border-t border-[var(--color-border)] pt-6">
            <p className="text-center text-sm text-[var(--color-secondaryText)]">
              {footerCopyright}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}