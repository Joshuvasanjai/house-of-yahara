import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

if (!supabaseUrl) {
  throw new Error("Missing VITE_SUPABASE_URL. Configure it in .env for local development and in Cloudflare Pages environment variables for production.");
}

if (!supabaseAnonKey) {
  throw new Error("Missing VITE_SUPABASE_ANON_KEY. Use the Supabase publishable/anon key, never a service-role key.");
}

if (!/^https?:\/\//i.test(supabaseUrl)) {
  throw new Error("VITE_SUPABASE_URL must be an HTTP or HTTPS URL.");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    flowType: "pkce",
  },
});
