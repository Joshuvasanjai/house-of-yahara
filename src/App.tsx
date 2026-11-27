import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { AuthProvider, useAuth } from "./context/AuthContext";

import Navbar from "./components/Navbar";
import StorePage from "./pages/StorePage";
import ProductPage from "./pages/ProductPage";
import CartPage from "./pages/CartPage";
import ProfilePage from "./pages/ProfilePage";
import DashboardPage from "./pages/DashboardPage";
import WishlistPage from "./pages/WishlistPage";
import AdminPage from "./pages/AdminPage";
import ContactPage from "./pages/ContactPage";
import AuthPage from "./pages/auth/AuthPage";
import VerifyEmail from "./pages/auth/VerifyEmail";

import { supabase } from "./lib/supabase";

/* =========================================================
   SITE / HOMEPAGE SETTINGS
========================================================= */

export type SiteSettings = {
  /* ---------- HERO ---------- */
  hero_eyebrow: string;
  hero_title: string;
  hero_description: string;
  hero_primary_button: string;
  hero_secondary_button: string;

  /* ---------- HERO IMAGE ---------- */
  hero_image: string;

  /* ---------- WEBSITE BACKGROUND ---------- */
  background_image: string;

  /* ---------- OPEN GRAPH IMAGE ---------- */
  og_image: string;

  /* ---------- WEBSITE NAME ---------- */
  store_name: string;

  /* ---------- CONTACT ---------- */
  admin_email: string;
  contact_number: string;
  address: string;

  /* ---------- SOCIAL ---------- */
  instagram: string;
  facebook: string;
  twitter: string;
};

const defaultSiteSettings: SiteSettings = {
  /* ---------- HERO ---------- */
  hero_eyebrow: "Artisan home goods",

  hero_title: "Objects made to be lived with.",

  hero_description:
    "Thoughtfully crafted pieces for the home — woven, thrown, and finished by hand. Built to last, made to be used.",

  hero_primary_button: "Shop the collection",

  hero_secondary_button: "Create account",

  /* ---------- HERO IMAGE ---------- */
  hero_image: "",

  /* ---------- WEBSITE BACKGROUND ---------- */
  background_image: "",

  /* ---------- OPEN GRAPH IMAGE ---------- */
  og_image: "",

  /* ---------- WEBSITE NAME ---------- */
  store_name: "Yahara",

  /* ---------- CONTACT ---------- */
  admin_email: "",

  contact_number: "",

  address: "",

  /* ---------- SOCIAL ---------- */
  instagram: "",

  facebook: "",

  twitter: "",
};

/* =========================================================
   SITE SETTINGS CONTEXT
========================================================= */

const SiteSettingsContext = createContext<SiteSettings>(
  defaultSiteSettings
);

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}

/* =========================================================
   UPDATE PAGE META / OG IMAGE
========================================================= */

function updateMetaTag(
  property: string,
  content: string
) {
  if (!content) return;

  let meta = document.querySelector(
    `meta[property="${property}"]`
  ) as HTMLMetaElement | null;

  if (!meta) {
    meta = document.createElement("meta");

    meta.setAttribute("property", property);

    document.head.appendChild(meta);
  }

  meta.setAttribute("content", content);
}

function updateNameMetaTag(
  name: string,
  content: string
) {
  if (!content) return;

  let meta = document.querySelector(
    `meta[name="${name}"]`
  ) as HTMLMetaElement | null;

  if (!meta) {
    meta = document.createElement("meta");

    meta.setAttribute("name", name);

    document.head.appendChild(meta);
  }

  meta.setAttribute("content", content);
}

/* =========================================================
   SITE SETTINGS PROVIDER
========================================================= */

function SiteSettingsProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [siteSettings, setSiteSettings] =
    useState<SiteSettings>(
      defaultSiteSettings
    );

  useEffect(() => {
    loadSiteSettings();
  }, []);

  async function loadSiteSettings() {
    try {
      const { data, error } = await supabase
        .from("settings")
        .select("*")
        .limit(1)
        .maybeSingle();

      console.log(
        "SITE SETTINGS DATA:",
        data
      );

      if (error) {
        console.error(
          "SITE SETTINGS LOAD ERROR:",
          error
        );

        return;
      }

      if (!data) {
        console.warn(
          "No settings row found in Supabase."
        );

        return;
      }

      const loadedSettings: SiteSettings = {
        /* ---------- HERO ---------- */

        hero_eyebrow:
          typeof data.hero_eyebrow === "string" &&
            data.hero_eyebrow.trim()
            ? data.hero_eyebrow.trim()
            : defaultSiteSettings.hero_eyebrow,

        hero_title:
          typeof data.hero_title === "string" &&
            data.hero_title.trim()
            ? data.hero_title.trim()
            : defaultSiteSettings.hero_title,

        hero_description:
          typeof data.hero_description === "string" &&
            data.hero_description.trim()
            ? data.hero_description.trim()
            : defaultSiteSettings.hero_description,

        hero_primary_button:
          typeof data.hero_primary_button === "string" &&
            data.hero_primary_button.trim()
            ? data.hero_primary_button.trim()
            : defaultSiteSettings.hero_primary_button,

        hero_secondary_button:
          typeof data.hero_secondary_button === "string" &&
            data.hero_secondary_button.trim()
            ? data.hero_secondary_button.trim()
            : defaultSiteSettings.hero_secondary_button,

        /* ---------- HERO IMAGE ---------- */

        hero_image:
          typeof data.hero_image === "string"
            ? data.hero_image.trim()
            : "",

        /* ---------- BACKGROUND IMAGE ---------- */

        background_image:
          typeof data.background_image === "string"
            ? data.background_image.trim()
            : "",

        /* ---------- OG IMAGE ---------- */

        og_image:
          typeof data.og_image === "string"
            ? data.og_image.trim()
            : "",

        /* ---------- WEBSITE NAME ---------- */

        store_name:
          typeof data.store_name === "string" &&
            data.store_name.trim()
            ? data.store_name.trim()
            : defaultSiteSettings.store_name,

        /* ---------- CONTACT ---------- */

        admin_email:
          typeof data.admin_email === "string"
            ? data.admin_email.trim()
            : "",

        contact_number:
          typeof data.contact_number === "string"
            ? data.contact_number.trim()
            : "",

        address:
          typeof data.address === "string"
            ? data.address.trim()
            : "",

        /* ---------- SOCIAL ---------- */

        instagram:
          typeof data.instagram === "string"
            ? data.instagram.trim()
            : "",

        facebook:
          typeof data.facebook === "string"
            ? data.facebook.trim()
            : "",

        twitter:
          typeof data.twitter === "string"
            ? data.twitter.trim()
            : "",
      };

      setSiteSettings(
        loadedSettings
      );

      /* =====================================================
         WEBSITE TITLE
      ===================================================== */

      if (loadedSettings.store_name) {
        document.title =
          loadedSettings.store_name;
      }

      /* =====================================================
         OPEN GRAPH TITLE
      ===================================================== */

      updateMetaTag(
        "og:title",
        loadedSettings.store_name
          ? loadedSettings.store_name
          : "Yahara"
      );

      /* =====================================================
         OPEN GRAPH DESCRIPTION
      ===================================================== */

      updateMetaTag(
        "og:description",
        loadedSettings.hero_description
      );

      /* =====================================================
         OPEN GRAPH IMAGE
         
         IMPORTANT:
         This uses og_image, NOT hero_image.
         Therefore you can have a completely different
         image for social sharing.
      ===================================================== */

      if (loadedSettings.og_image) {
        updateMetaTag(
          "og:image",
          loadedSettings.og_image
        );

        updateMetaTag(
          "og:image:secure_url",
          loadedSettings.og_image
        );

        updateNameMetaTag(
          "twitter:image",
          loadedSettings.og_image
        );
      }

      /* =====================================================
         TWITTER CARD
      ===================================================== */

      updateNameMetaTag(
        "twitter:card",
        "summary_large_image"
      );

      updateNameMetaTag(
        "twitter:title",
        loadedSettings.store_name ||
        "Yahara"
      );

      updateNameMetaTag(
        "twitter:description",
        loadedSettings.hero_description
      );

      /* =====================================================
         DESCRIPTION
      ===================================================== */

      updateNameMetaTag(
        "description",
        loadedSettings.hero_description
      );

      console.log(
        "OG IMAGE:",
        loadedSettings.og_image
      );

      console.log(
        "HERO IMAGE:",
        loadedSettings.hero_image
      );

      console.log(
        "BACKGROUND IMAGE:",
        loadedSettings.background_image
      );
    } catch (error) {
      console.error(
        "SITE SETTINGS ERROR:",
        error
      );
    }
  }

  return (
    <SiteSettingsContext.Provider
      value={siteSettings}
    >
      {children}
    </SiteSettingsContext.Provider>
  );
}

/* =========================================================
   ROUTER
========================================================= */

function Router() {
  const [route, setRoute] =
    useState(
      window.location.pathname
    );

  const [searchQuery, setSearchQuery] =
    useState<string | undefined>(
      undefined
    );

  const { loading } = useAuth();

  /* =====================================================
     NAVIGATION
  ===================================================== */

  const navigate = (r: string) => {
    window.history.pushState(
      {},
      "",
      r
    );

    setRoute(r);

    window.scrollTo(
      0,
      0
    );
  };

  /* =====================================================
     HANDLE BROWSER BACK / FORWARD
  ===================================================== */

  useEffect(() => {
    const handlePopState = () => {
      setRoute(
        window.location.pathname
      );

      window.scrollTo(
        0,
        0
      );
    };

    window.addEventListener(
      "popstate",
      handlePopState
    );

    return () => {
      window.removeEventListener(
        "popstate",
        handlePopState
      );
    };
  }, []);

  /* =====================================================
     AUTH LOADING
  ===================================================== */

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-ink-400">
          Loading…
        </p>
      </div>
    );
  }

  /* =====================================================
     AUTH ROUTES
  ===================================================== */

  if (
    route.startsWith("/auth/")
  ) {
    const mode =
      route === "/auth/signup"
        ? "signup"
        : "signin";

    return (
      <AuthPage
        mode={mode}
        onNavigate={navigate}
      />
    );
  }

  if (
    route === "/auth/verify"
  ) {
    return <VerifyEmail />;
  }

  /* =====================================================
     APPLICATION ROUTES
  ===================================================== */

  let page;

  /* ---------- HOME ---------- */

  if (route === "/") {
    page = (
      <StorePage
        onNavigate={navigate}
        searchQuery={searchQuery}
      />
    );
  }

  /* ---------- PRODUCT ---------- */

  else if (
    route.startsWith(
      "/product/"
    )
  ) {
    page = (
      <ProductPage
        productId={
          route.split(
            "/product/"
          )[1]
        }
        onNavigate={navigate}
      />
    );
  }

  /* ---------- CART ---------- */

  else if (
    route === "/cart"
  ) {
    page = (
      <CartPage
        onNavigate={navigate}
      />
    );
  }

  /* ---------- PROFILE ---------- */

  else if (
    route === "/profile"
  ) {
    page = (
      <ProfilePage
        onNavigate={navigate}
      />
    );
  }

  /* ---------- DASHBOARD ---------- */

  else if (
    route === "/dashboard"
  ) {
    page = (
      <DashboardPage
        onNavigate={navigate}
      />
    );
  }

  /* ---------- WISHLIST ---------- */

  else if (
    route === "/wishlist"
  ) {
    page = (
      <WishlistPage
        onNavigate={navigate}
      />
    );
  }

  /* ---------- ADMIN ---------- */

  else if (
    route === "/admin"
  ) {
    page = (
      <AdminPage
        onNavigate={navigate}
      />
    );
  }

  /* ---------- CONTACT ---------- */

  else if (
    route === "/contact"
  ) {
    page = (
      <ContactPage
        onNavigate={navigate}
      />
    );
  }

  /* ---------- FALLBACK ---------- */

  else {
    page = (
      <StorePage
        onNavigate={navigate}
        searchQuery={searchQuery}
      />
    );
  }

  /* =====================================================
     MAIN WEBSITE
  ===================================================== */

  return (
    <div className="min-h-screen text-[var(--color-text)] transition-colors">
      <Navbar
        onNavigate={navigate}
        onSearch={(q) => {
          setSearchQuery(q);

          navigate("/");
        }}
      />

      {page}
    </div>
  );
}

/* =========================================================
   APP
========================================================= */

export default function App() {
  return (
    <AuthProvider>
      <SiteSettingsProvider>
        <Router />
      </SiteSettingsProvider>
    </AuthProvider>
  );
}