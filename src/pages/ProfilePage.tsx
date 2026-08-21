import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";
import type { Profile } from "../types";

export default function ProfilePage({ onNavigate }: { onNavigate: (route: string) => void }) {
  const { user, profile, refreshProfile } = useAuth();
  const [form, setForm] = useState<Partial<Profile>>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (profile) setForm(profile);
  }, [profile]);

  if (!user)
    return (
      <div className="mx-auto max-w-2xl px-6 py-20 text-center">
        <p className="text-[var(--color-secondaryText)]">Sign in to edit your profile.</p>
        <button onClick={() => onNavigate("/auth/signin")} className="btn-primary mt-4">Sign in</button>
      </div>
    );

  const set = (k: keyof Profile, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form, id: user.id, updated_at: new Date().toISOString() };
    const { error } = await supabase.from("profiles").upsert(payload);
    setSaving(false);
    if (!error) {
      setSaved(true);
      refreshProfile();
      setTimeout(() => setSaved(false), 2000);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="mb-2 font-serif text-4xl font-semibold">Your profile</h1>
      <p className="mb-8 text-[var(--color-secondaryText)]">Manage your personal details and shipping address.</p>

      <form onSubmit={submit} className="card space-y-6 p-6">
        <div>
          <h2 className="mb-4 font-serif text-xl font-semibold">Personal info</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Full name" value={form.full_name ?? ""} onChange={(v) => set("full_name", v)} />
            <Field label="Phone" value={form.phone ?? ""} onChange={(v) => set("phone", v)} />
          </div>
          <div className="mt-4">
            <label className="mb-1.5 block text-sm font-medium text-[var(--color-text)]">Avatar URL</label>
            <input className="input-field" value={form.avatar_url ?? ""} onChange={(e) => set("avatar_url", e.target.value)} placeholder="https://…" />
          </div>
        </div>

        <div className="border-t border-[var(--color-border)] pt-6">
          <h2 className="mb-4 font-serif text-xl font-semibold">Shipping address</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Address line 1" value={form.address_line1 ?? ""} onChange={(v) => set("address_line1", v)} />
            <Field label="Address line 2" value={form.address_line2 ?? ""} onChange={(v) => set("address_line2", v)} />
            <Field label="City" value={form.city ?? ""} onChange={(v) => set("city", v)} />
            <Field label="State / Province" value={form.state ?? ""} onChange={(v) => set("state", v)} />
            <Field label="Postal code" value={form.postal_code ?? ""} onChange={(v) => set("postal_code", v)} />
            <Field label="Country" value={form.country ?? ""} onChange={(v) => set("country", v)} />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? "Saving…" : "Save profile"}
          </button>
          {saved && <span className="text-sm text-emerald-600">Saved!</span>}
        </div>
      </form>
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-[var(--color-text)]">{label}</label>
      <input className="input-field" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
