import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";

import {
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
  LogOut,
  Moon,
  Sun,
  Monitor,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import ThemeToggle from "./ThemeToggle";

type Props = {
  onNavigate: (route: string) => void;
  onSearch?: (q: string) => void;
};

export default function Navbar({
  onNavigate,
  onSearch,
}: Props) {
  const { user, profile, signOut } = useAuth();
  const { theme, setTheme } = useTheme();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);

  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  const [storeName, setStoreName] = useState(
    "House of Yahara"
  );

  const links = [
    { label: "Shop", route: "/" },
    { label: "Contact", route: "/contact" },
    { label: "Dashboard", route: "/dashboard" },
  ];

  useEffect(() => {
    async function loadStoreName() {
      try {
        const { data, error } = await supabase
          .from("settings")
          .select("store_name")
          .limit(1)
          .maybeSingle();

        if (error) {
          console.error(
            "NAVBAR STORE NAME ERROR:",
            error
          );
          return;
        }

        if (data?.store_name) {
          setStoreName(data.store_name);
        }
      } catch (error) {
        console.error(
          "NAVBAR STORE NAME ERROR:",
          error
        );
      }
    }

    loadStoreName();

    const channel = supabase
      .channel("navbar-settings")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "settings",
        },
        () => {
          loadStoreName();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const submitSearch = (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    const value = query.trim();

    if (onSearch) {
      onSearch(value);
    }

    setSearchOpen(false);
    setMobileOpen(false);

    onNavigate("/");
  };

  const navigate = (route: string) => {
    setMobileOpen(false);
    setAccountOpen(false);
    setThemeOpen(false);

    onNavigate(route);
  };

  const handleSignOut = async () => {
    setAccountOpen(false);
    setMobileOpen(false);

    await signOut();

    onNavigate("/");
  };

  return (
    <header
      className="
        sticky
        top-0
        z-[100]
        w-full
        border-b
        border-[var(--color-border)]
        bg-[var(--color-card)]
        text-[var(--color-text)]
        backdrop-blur-md
      "
    >
      <nav
        className="
          mx-auto
          flex
          h-[68px]
          w-full
          max-w-7xl
          items-center
          px-3
          sm:h-16
          sm:px-6
          lg:px-8
        "
      >
        {/* LOGO */}

        <button
          type="button"
          onClick={() => navigate("/")}
          aria-label="Go to homepage"
          className="
            flex
            w-[150px]
            shrink-0
            items-center
            overflow-hidden
            whitespace-nowrap
            font-serif
            text-[18px]
            font-semibold
            leading-none
            tracking-tight
            text-[var(--color-heading)]
            sm:w-auto
            sm:text-2xl
          "
        >
          <span className="truncate">
            {storeName}
          </span>
        </button>

        {/* DESKTOP NAVIGATION */}

        <div
          className="
            hidden
            flex-1
            items-center
            justify-center
            gap-8
            md:flex
          "
        >
          {links.map((link) => (
            <button
              key={link.route}
              type="button"
              onClick={() =>
                navigate(link.route)
              }
              className="
                whitespace-nowrap
                text-sm
                font-medium
                text-[var(--color-secondaryText)]
                transition
                hover:text-[var(--color-heading)]
              "
            >
              {link.label}
            </button>
          ))}
        </div>

        {/* RIGHT SIDE */}

        <div
          className="
            ml-auto
            flex
            shrink-0
            items-center
            gap-0
            sm:gap-1
          "
        >
          {/* THEME SELECTOR */}

          <div className="relative hidden sm:block">
            <button
              type="button"
              onClick={() =>
                setThemeOpen(!themeOpen)
              }
              className="btn-ghost"
              aria-label="Choose theme"
              aria-expanded={themeOpen}
            >
              {theme === "dark" ? (
                <Moon className="h-5 w-5" />
              ) : theme === "light" ? (
                <Sun className="h-5 w-5" />
              ) : (
                <Monitor className="h-5 w-5" />
              )}
            </button>

            {themeOpen && (
              <div
                className="
                  absolute
                  right-0
                  top-full
                  z-[200]
                  mt-2
                  w-44
                  overflow-hidden
                  rounded-xl
                  border
                  border-[var(--color-border)]
                  bg-[var(--color-card)]
                  shadow-xl
                "
              >
                <button
                  type="button"
                  onClick={() => {
                    setTheme("light");
                    setThemeOpen(false);
                  }}
                  className="
                    block
                    w-full
                    px-4
                    py-2
                    text-left
                    text-[var(--color-text)]
                    hover:bg-[var(--color-background)]
                  "
                >
                  ☀️ Light
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setTheme("dark");
                    setThemeOpen(false);
                  }}
                  className="
                    block
                    w-full
                    px-4
                    py-2
                    text-left
                    text-[var(--color-text)]
                    hover:bg-[var(--color-background)]
                  "
                >
                  🌙 Dark
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setTheme("system");
                    setThemeOpen(false);
                  }}
                  className="
                    block
                    w-full
                    px-4
                    py-2
                    text-left
                    text-[var(--color-text)]
                    hover:bg-[var(--color-background)]
                  "
                >
                  💻 System
                </button>
              </div>
            )}
          </div>

          {/* SEARCH */}

          <form
            onSubmit={submitSearch}
            className="
              hidden
              items-center
              sm:flex
            "
          >
            {searchOpen ? (
              <input
                autoFocus
                value={query}
                onChange={(e) =>
                  setQuery(e.target.value)
                }
                onBlur={() => {
                  if (!query.trim()) {
                    setSearchOpen(false);
                  }
                }}
                placeholder="Search products..."
                className="
                  w-48
                  rounded-full
                  border
                  border-[var(--color-border)]
                  bg-[var(--color-card)]
                  px-4
                  py-2
                  text-sm
                  text-[var(--color-text)]
                  outline-none
                "
              />
            ) : (
              <button
                type="button"
                onClick={() =>
                  setSearchOpen(true)
                }
                className="btn-ghost"
                aria-label="Search"
              >
                <Search className="h-5 w-5" />
              </button>
            )}
          </form>

          {/* WISHLIST */}

          <button
            type="button"
            onClick={() =>
              navigate("/wishlist")
            }
            className="
              btn-ghost
              h-10
              w-10
              shrink-0
              sm:h-auto
              sm:w-auto
            "
            aria-label="Wishlist"
          >
            <Heart className="h-5 w-5" />
          </button>

          {/* CART */}

          <button
            type="button"
            onClick={() =>
              navigate("/cart")
            }
            className="
              btn-ghost
              h-10
              w-10
              shrink-0
              sm:h-auto
              sm:w-auto
            "
            aria-label="Shopping cart"
          >
            <ShoppingBag className="h-5 w-5" />
          </button>

          {/* THEME TOGGLE */}

          <div className="shrink-0">
            <ThemeToggle />
          </div>

          {/* ACCOUNT */}

          {user ? (
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() =>
                  setAccountOpen(!accountOpen)
                }
                className="btn-ghost"
                aria-label="Account"
                aria-expanded={accountOpen}
              >
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt="Profile"
                    className="
                      h-8
                      w-8
                      rounded-full
                      object-cover
                    "
                  />
                ) : (
                  <User className="h-5 w-5" />
                )}
              </button>

              {accountOpen && (
                <div
                  className="
                    absolute
                    right-0
                    top-full
                    z-[200]
                    mt-2
                    w-56
                    overflow-hidden
                    rounded-xl
                    border
                    border-[var(--color-border)]
                    bg-[var(--color-card)]
                    shadow-xl
                  "
                >
                  <div
                    className="
                      border-b
                      border-[var(--color-border)]
                      px-4
                      py-3
                    "
                  >
                    <p
                      className="
                        font-medium
                        text-[var(--color-heading)]
                      "
                    >
                      {profile?.full_name ||
                        "Member"}
                    </p>

                    <p
                      className="
                        truncate
                        text-xs
                        text-[var(--color-secondaryText)]
                      "
                    >
                      {user.email}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      navigate("/dashboard")
                    }
                    className="
                      block
                      w-full
                      px-4
                      py-2
                      text-left
                      text-[var(--color-text)]
                      hover:bg-[var(--color-background)]
                    "
                  >
                    Dashboard
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      navigate("/profile")
                    }
                    className="
                      block
                      w-full
                      px-4
                      py-2
                      text-left
                      text-[var(--color-text)]
                      hover:bg-[var(--color-background)]
                    "
                  >
                    Edit Profile
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      navigate("/wishlist")
                    }
                    className="
                      block
                      w-full
                      px-4
                      py-2
                      text-left
                      text-[var(--color-text)]
                      hover:bg-[var(--color-background)]
                    "
                  >
                    Wishlist
                  </button>

                  {profile?.is_admin && (
                    <button
                      type="button"
                      onClick={() =>
                        navigate("/admin")
                      }
                      className="
                        block
                        w-full
                        px-4
                        py-2
                        text-left
                        text-[var(--color-text)]
                        hover:bg-[var(--color-background)]
                      "
                    >
                      Admin Panel
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="
                      flex
                      w-full
                      items-center
                      gap-2
                      border-t
                      border-[var(--color-border)]
                      px-4
                      py-2
                      text-left
                      text-[var(--color-text)]
                      hover:bg-[var(--color-background)]
                    "
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() =>
                navigate("/auth/signin")
              }
              className="
                btn-primary
                hidden
                sm:inline-flex
              "
            >
              Sign In
            </button>
          )}

          {/* MOBILE MENU */}

          <button
            type="button"
            onClick={() =>
              setMobileOpen(!mobileOpen)
            }
            className="
              btn-ghost
              h-10
              w-10
              shrink-0
              md:hidden
            "
            aria-label={
              mobileOpen
                ? "Close menu"
                : "Open menu"
            }
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>
      </nav>

      {/* MOBILE MENU */}

      {mobileOpen && (
        <div
          className="
            border-t
            border-[var(--color-border)]
            bg-[var(--color-card)]
            px-4
            py-4
            text-[var(--color-text)]
            shadow-lg
            md:hidden
          "
        >
          {/* MOBILE SEARCH */}

          <form
            onSubmit={submitSearch}
            className="mb-4"
          >
            <div className="relative">
              <Search
                className="
                  pointer-events-none
                  absolute
                  left-3
                  top-1/2
                  h-4
                  w-4
                  -translate-y-1/2
                  text-[var(--color-secondaryText)]
                "
              />

              <input
                value={query}
                onChange={(e) =>
                  setQuery(e.target.value)
                }
                placeholder="Search products..."
                className="
                  w-full
                  rounded-xl
                  border
                  border-[var(--color-border)]
                  bg-[var(--color-card)]
                  px-10
                  py-3
                  text-[var(--color-text)]
                  outline-none
                "
              />
            </div>
          </form>

          {/* MOBILE LINKS */}

          <div className="space-y-1">
            {links.map((link) => (
              <button
                key={link.route}
                type="button"
                onClick={() =>
                  navigate(link.route)
                }
                className="
                  block
                  w-full
                  rounded-lg
                  px-3
                  py-3
                  text-left
                  font-medium
                  text-[var(--color-text)]
                  hover:bg-[var(--color-background)]
                "
              >
                {link.label}
              </button>
            ))}
          </div>

          {/* MOBILE ACCOUNT */}

          {user ? (
            <div
              className="
                mt-3
                border-t
                border-[var(--color-border)]
                pt-3
              "
            >
              <div className="px-3 py-2">
                <p
                  className="
                    font-medium
                    text-[var(--color-heading)]
                  "
                >
                  {profile?.full_name ||
                    "Member"}
                </p>

                <p
                  className="
                    truncate
                    text-xs
                    text-[var(--color-secondaryText)]
                  "
                >
                  {user.email}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  navigate("/dashboard")
                }
                className="
                  block
                  w-full
                  rounded-lg
                  px-3
                  py-3
                  text-left
                  text-[var(--color-text)]
                  hover:bg-[var(--color-background)]
                "
              >
                Dashboard
              </button>

              <button
                type="button"
                onClick={() =>
                  navigate("/profile")
                }
                className="
                  block
                  w-full
                  rounded-lg
                  px-3
                  py-3
                  text-left
                  text-[var(--color-text)]
                  hover:bg-[var(--color-background)]
                "
              >
                Edit Profile
              </button>

              <button
                type="button"
                onClick={() =>
                  navigate("/wishlist")
                }
                className="
                  block
                  w-full
                  rounded-lg
                  px-3
                  py-3
                  text-left
                  text-[var(--color-text)]
                  hover:bg-[var(--color-background)]
                "
              >
                Wishlist
              </button>

              {profile?.is_admin && (
                <button
                  type="button"
                  onClick={() =>
                    navigate("/admin")
                  }
                  className="
                    block
                    w-full
                    rounded-lg
                    px-3
                    py-3
                    text-left
                    text-[var(--color-text)]
                    hover:bg-[var(--color-background)]
                  "
                >
                  Admin Panel
                </button>
              )}

              <button
                type="button"
                onClick={handleSignOut}
                className="
                  mt-1
                  flex
                  w-full
                  items-center
                  gap-2
                  rounded-lg
                  px-3
                  py-3
                  text-left
                  text-[var(--color-text)]
                  hover:bg-[var(--color-background)]
                "
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() =>
                navigate("/auth/signin")
              }
              className="
                btn-primary
                mt-3
                w-full
              "
            >
              Sign In
            </button>
          )}
        </div>
      )}
    </header>
  );
}