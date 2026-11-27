import { useEffect, useState, type FormEvent, type ReactNode } from "react";

import { supabase } from "../../lib/supabase";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

import {
  consumeAuthRedirect,
  getSavedAuthRedirect,
  saveAuthRedirect,
} from "../../lib/authRedirect";

type Mode = "signin" | "signup";

export default function AuthPage({
  mode,
  onNavigate,
}: {
  mode: Mode;
  onNavigate?: (route: string, options?: { replace?: boolean }) => void;
}) {
  const { user, loading: authLoading } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const navigate = (target: string, replace = false) => {
    if (onNavigate) {
      onNavigate(target, { replace });
      return;
    }

    if (replace) {
      window.history.replaceState({}, "", target);
    } else {
      window.history.pushState({}, "", target);
    }

    window.dispatchEvent(new PopStateEvent("popstate"));
  };

  // Persist ?redirect=... if present when landing on the auth page
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const redirectParam = params.get("redirect");

    if (redirectParam) {
      saveAuthRedirect(redirectParam);
    }
  }, []);

  // Redirect authenticated users away from login/signup
  useEffect(() => {
    if (!authLoading && user) {
      const target = consumeAuthRedirect();
      navigate(target, true);
    }
  }, [authLoading, user]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName },
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });

        if (error) throw error;

        if (data.session) {
          const target = consumeAuthRedirect();
          navigate(target, true);
        } else if (data.user) {
          setMessage(
            "Account created! Check your inbox or sign in with your email and password."
          );
        }
      } else {
        const { data, error } =
          await supabase.auth.signInWithPassword({
            email,
            password,
          });

        if (error) throw error;

        if (data.session) {
          const target = consumeAuthRedirect();
          navigate(target, true);
        }
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setMessage(null);
    setGoogleLoading(true);

    try {
      // Save intended destination before Google OAuth
      const intended = getSavedAuthRedirect();
      saveAuthRedirect(intended);

      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) {
        throw error;
      }
    } catch (err) {
      console.error("GOOGLE LOGIN ERROR:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to start Google sign in. Please try again."
      );

      setGoogleLoading(false);
    }
  };

  const switchModeRoute =
    mode === "signup" ? "/auth/signin" : "/auth/signup";

  const currentRedirect = getSavedAuthRedirect();

  const switchHref =
    currentRedirect && currentRedirect !== "/"
      ? `${switchModeRoute}?redirect=${encodeURIComponent(
        currentRedirect
      )}`
      : switchModeRoute;

  return (
    <AuthLayout>
      <div className="card mx-auto w-full max-w-md p-6 sm:p-8">
        <div className="mb-6 text-center sm:mb-8">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="mb-3 inline-flex min-h-[36px] items-center text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-secondary)] transition hover:opacity-80"
          >
            House of Yahara
          </button>

          <h1 className="font-serif text-3xl font-semibold text-[var(--color-heading)] sm:text-4xl">
            {mode === "signup"
              ? "Create your account"
              : "Welcome back"}
          </h1>

          <p className="mt-2 text-sm text-[var(--color-secondaryText)]">
            {mode === "signup"
              ? "Join House of Yahara to save favorites and track orders."
              : "Sign in to your account to continue shopping."}
          </p>
        </div>

        <button
          onClick={handleGoogle}
          disabled={googleLoading || loading}
          className="btn-secondary min-h-[46px] w-full"
          type="button"
        >
          <GoogleIcon />
          {googleLoading
            ? "Redirecting to Google…"
            : "Continue with Google"}
        </button>

        <div className="my-6 flex items-center gap-4">
          <div className="h-px flex-1 bg-[var(--color-border)]" />

          <span className="text-xs uppercase tracking-wider text-[var(--color-secondaryText)]">
            or
          </span>

          <div className="h-px flex-1 bg-[var(--color-border)]" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[var(--color-text)]">
                Full name
              </label>

              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="input-field min-h-[44px]"
                placeholder="Jane Doe"
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--color-text)]">
              Email
            </label>

            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field min-h-[44px]"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--color-text)]">
              Password
            </label>

            <input
              type="password"
              required
              minLength={6}
              autoComplete={
                mode === "signup"
                  ? "new-password"
                  : "current-password"
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field min-h-[44px]"
              placeholder="At least 6 characters"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </div>
          )}

          {message && (
            <div className="rounded-xl border border-sage-200 bg-sage-50 px-4 py-3 text-sm text-sage-700 dark:border-sage-800 dark:bg-sage-950/40 dark:text-sage-300">
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || googleLoading}
            className="btn-primary min-h-[46px] w-full"
          >
            {loading
              ? "Please wait…"
              : mode === "signup"
                ? "Create account"
                : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[var(--color-secondaryText)]">
          {mode === "signup" ? (
            <>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => navigate(switchHref)}
                className="font-medium text-[var(--color-heading)] underline"
              >
                Sign in
              </button>
            </>
          ) : (
            <>
              New to House of Yahara?{" "}
              <button
                type="button"
                onClick={() => navigate(switchHref)}
                className="font-medium text-[var(--color-heading)] underline"
              >
                Create an account
              </button>
            </>
          )}
        </p>
      </div>
    </AuthLayout>
  );
}

function AuthLayout({ children }: { children: ReactNode }) {
  const { settings } = useTheme();
  const wallpaper = settings.background?.globalImage || "/wallpaper.svg";

  return (
    <div className="flex min-h-[100svh]">
      <div className="flex w-full items-center justify-center px-4 py-8 sm:px-6 sm:py-12 lg:w-1/2">
        <div className="w-full max-w-md animate-fade-in-up">
          {children}
        </div>
      </div>

      <div className="hidden lg:block lg:w-1/2">
        <div
          className="h-full w-full bg-cover bg-center"
          style={{
            backgroundImage: `url("${wallpaper}")`,
          }}
        />
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg
      className="h-5 w-5 shrink-0"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"
      />
    </svg>
  );
}
