import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { useAuth } from "../../context/AuthContext";

export default function VerifyEmail() {
  const { user } = useAuth();
  const [verified, setVerified] = useState(false);
  const [resending, setResending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (user?.email_confirmed_at) setVerified(true);
  }, [user]);

  const resend = async () => {
    if (!user?.email) return;
    setResending(true);
    const { error } = await supabase.auth.resend({ type: "signup", email: user.email });
    setResending(false);
    setMessage(error ? error.message : "Verification email sent. Check your inbox.");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-background)] text-[var(--color-text)] px-6">
      <div className="card w-full max-w-md p-8 text-center animate-fade-in-up">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-sage-100">
          <svg className="h-8 w-8 text-sage-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.911l-7.5 4.5a2.25 2.25 0 01-2.36 0l-7.5-4.5a2.25 2.25 0 01-1.07-1.911V6.75" />
          </svg>
        </div>
        <h1 className="font-serif text-3xl font-semibold text-[var(--color-heading)] dark:text-white">Verify your email</h1>
        <p className="mt-3 text-sm text-[var(--color-secondaryText)]">
          {verified
            ? "Your email is verified. You can now access your account."
            : `We sent a verification link to ${user?.email ?? "your email"}. Click it to activate your account.`}
        </p>
        {message && <div className="mt-4 rounded-xl bg-sage-50 px-4 py-3 text-sm text-sage-700">{message}</div>}
        <div className="mt-6 space-y-3">
          <a href="/" className="btn-primary w-full">Back to home</a>
          {!verified && (
            <button onClick={resend} disabled={resending} className="btn-secondary w-full">
              {resending ? "Sending…" : "Resend verification email"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
