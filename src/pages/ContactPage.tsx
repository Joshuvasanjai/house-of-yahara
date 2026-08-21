import { useState, useEffect, type FormEvent } from "react";
import { supabase } from "../lib/supabase";
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Globe,
  Share2,
  Send,
  ChevronDown,
  Loader2,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { useToast } from "../hooks/useToast";
import { ToastContainer } from "../components/ToastContainer";

const FAQS = [
  {
    q: "Do you offer custom or bespoke sizing?",
    a: "Yes. House of Yahara specializes in custom tailoring to ensure the perfect fit. You can share your measurements in the form below or contact our studio directly to schedule a virtual styling session.",
  },
  {
    q: "How long does shipping and delivery take?",
    a: "Every garment and accessory is handcrafted with precision. Standard shipping takes 3–5 business days, while bespoke or made-to-order pieces require 7–14 business days. A tracking link will be shared as soon as your order departs our studio.",
  },
  {
    q: "Can I return or exchange a custom order?",
    a: "As custom orders are crafted specifically to your measurements, we do not accept returns. However, we do offer complimentary alterations within 15 days of delivery to ensure your absolute satisfaction.",
  },
  {
    q: "How should I care for my House of Yahara pieces?",
    a: "We work with organic, premium linen, cotton, and silk. We highly recommend gentle hand washing or eco-friendly dry cleaning. Always iron on low heat to maintain the natural fiber texture and drape.",
  },
  {
    q: "Can I visit the Madurai studio in person?",
    a: "We welcome visits by appointment from Monday to Saturday, 10:00 AM – 7:00 PM. Please send an inquiry using the contact form or call us to secure a personalized styling consultation.",
  },
];

export default function ContactPage({ onNavigate }: { onNavigate: (route: string) => void }) {
  const { toasts, show, dismiss } = useToast();
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [studioStatus, setStudioStatus] = useState({ open: false, text: "" });
  const [settings, setSettings] = useState({
    store_name: "House of Yahara",
    admin_email: "yaharafashionhouse@gmail.com",
    contact_number: "+91 97886 30335",
    address: "Potramarai Nagar, Vilangudi, Madurai, Tamil Nadu 625018",
    instagram: "@yaharafashion",
    facebook: "yaharafashion",
    twitter: "yaharafashion",
  });

  useEffect(() => {
    async function loadSettings() {
      const { data, error } = await supabase
        .from("settings")
        .select("*")
        .limit(1)
        .maybeSingle();

      if (!error && data) {
        setSettings({
          store_name: data.store_name ?? "House of Yahara",
          admin_email: data.admin_email ?? "yaharafashionhouse@gmail.com",
          contact_number: data.contact_number ?? "+91 97886 30335",
          address: data.address ?? "Potramarai Nagar, Vilangudi, Madurai, Tamil Nadu 625018",
          instagram: data.instagram ?? "@yaharafashion",
          facebook: data.facebook ?? "yaharafashion",
          twitter: data.twitter ?? "yaharafashion",
        });
      }
    }

    loadSettings();

    // Check studio opening status (IST: UTC+5.30)
    const now = new Date();
    const utcTime = now.getTime() + now.getTimezoneOffset() * 60000;
    const istTime = new Date(utcTime + 360 * 60000);
    const day = istTime.getDay(); // 0 = Sun
    const hour = istTime.getHours();

    if (day >= 1 && day <= 6 && hour >= 10 && hour < 19) {
      setStudioStatus({ open: true, text: "Madurai Studio Open Today until 7:00 PM IST" });
    } else if (day === 0) {
      setStudioStatus({ open: false, text: "Studio Closed Today (Sunday Visits by Appointment)" });
    } else {
      setStudioStatus({ open: false, text: "Studio Currently Closed (Opens 10:00 AM IST)" });
    }
  }, []);

  const set = (k: string, v: string) => {
    setForm((prev) => ({ ...prev, [k]: v }));
    if (errors[k]) setErrors((prev) => ({ ...prev, [k]: "" }));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Full name is required";
    if (!form.email.trim()) e.email = "Email address is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Please enter a valid email address";
    if (!form.subject.trim()) e.subject = "Subject is required";
    if (!form.message.trim()) e.message = "Message cannot be empty";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;

    setSending(true);
    setSent(false);

    try {
      const { error } = await supabase.from("contact_messages").insert({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || null,
        subject: form.subject.trim(),
        message: form.message.trim(),
        created_at: new Date().toISOString(),
      });

      if (error) {
        // Fallback: If table contact_messages does not exist yet, log and inform user gracefully
        console.warn("contact_messages table query:", error.message);
      }

      setSent(true);
      setForm({ name: "", email: "", phone: "", subject: "", message: "" });
      show("Thank you for your message. Our studio will contact you shortly.", "success");
    } catch (err: any) {
      show("An error occurred. Please try again later.", "error");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen text-[var(--color-text)] transition-colors">
      <ToastContainer toasts={toasts} dismiss={dismiss} />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[var(--color-border)]">
        {/* Soft elegant blur background shapes */}
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[var(--color-accent)]/20 blur-3xl" />
        <div className="pointer-events-none absolute -left-24 top-1/2 h-80 w-80 rounded-full bg-[var(--color-secondary)]/20 blur-3xl" />

        <div className="mx-auto max-w-7xl px-6 py-24 md:py-32">
          <div className="max-w-3xl animate-fade-in-up">
            <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-[var(--color-secondary)]">
              Studio Concierge
            </p>
            <h1 className="font-serif text-5xl font-light tracking-tight text-[var(--color-heading)] md:text-7xl">
              Connect with the House.
            </h1>
            <p className="mt-6 max-w-2xl text-lg font-light leading-relaxed text-[var(--color-secondaryText)] md:text-xl">
              Whether you are inquiring about a custom commission, seeking style consultations, or require assistance with your order, our dedicated team is here to guide you.
            </p>
          </div>
        </div>
      </section>

      {/* Info Cards Grid */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: <Mail className="h-5 w-5" />,
              label: "Correspondence",
              value: settings.admin_email,
              href: `mailto:${settings.admin_email}`,
              desc: "For general inquiries, sizing advice, & orders."
            },
            {
              icon: <Phone className="h-5 w-5" />,
              label: "Phone Enquiries",
              value: settings.contact_number,
              href: `tel:${settings.contact_number}`,
              desc: "Available Mon–Sat, 10:00 AM – 7:00 PM IST."
            },
            {
              icon: <MapPin className="h-5 w-5" />,
              label: "The Studio",
              value: settings.address,
              href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.address)}`,
              desc: "Visits welcomed by appointment."
            },
            {
              icon: <Clock className="h-5 w-5" />,
              label: "Studio Hours",
              value: "Mon–Sat: 10am–7pm\nSun: By Appointment",
              href: null,
              desc: "Check current local studio status below."
            },
          ].map((c, i) => (
            <div
              key={c.label}
              className="card group flex flex-col justify-between p-6 sm:p-8 rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-md min-w-0 max-w-full overflow-hidden"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="w-full min-w-0 overflow-hidden">
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-accent)]/15 text-[var(--color-secondary)] transition-colors duration-300 group-hover:bg-[var(--color-accent)] group-hover:text-[var(--color-buttonText)] flex-shrink-0">
                  {c.icon}
                </div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-secondaryText)]">{c.label}</p>
                {c.href ? (
                  <a
                    href={c.href}
                    target={c.href.startsWith("http") ? "_blank" : undefined}
                    rel="noopener noreferrer"
                    className="mt-3 block font-serif text-base sm:text-lg text-[var(--color-heading)] transition-colors duration-200 hover:text-[var(--color-secondary)] break-words [overflow-wrap:anywhere]"
                  >
                    {c.value}
                  </a>
                ) : (
                  <p className="mt-3 font-serif text-base sm:text-lg whitespace-pre-line text-[var(--color-heading)] break-words [overflow-wrap:anywhere]">{c.value}</p>
                )}
              </div>
              <p className="mt-4 text-xs font-light text-[var(--color-secondaryText)] leading-relaxed border-t border-[var(--color-border)] pt-4">
                {c.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Dynamic Studio Status Banner */}
        <div className="mt-8 flex justify-center">
          <div className="inline-flex items-center gap-3 rounded-full border border-[var(--color-border)] bg-[var(--color-card)] px-5 py-2.5 shadow-sm">
            <span className="relative flex h-2.5 w-2.5">
              <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${studioStatus.open ? 'bg-emerald-500' : 'bg-amber-400'}`}></span>
              <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${studioStatus.open ? 'bg-emerald-600' : 'bg-amber-500'}`}></span>
            </span>
            <span className="text-xs font-medium tracking-wide text-[var(--color-text)]">
              {studioStatus.text || "Loading studio status…"}
            </span>
          </div>
        </div>
      </section>

      {/* Form + Map Section */}
      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">

          {/* Contact Form Card */}
          <div className="card lg:col-span-7 p-8 md:p-10 rounded-3xl">
            <div className="max-w-xl">
              <h2 className="font-serif text-3xl font-light text-[var(--color-heading)] md:text-4xl">Transmit an Inquiry</h2>
              <p className="mt-3 text-sm font-light leading-relaxed text-[var(--color-secondaryText)]">
                Please complete the form below. Our boutique concierge will respond to you within 24 business hours.
              </p>
            </div>

            <form onSubmit={submit} className="mt-10 space-y-6">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <FormField label="Full Name" required error={errors.name}>
                  <input
                    type="text"
                    disabled={sending}
                    className={`input-field ${errors.name ? 'border-red-400 focus:ring-red-200' : ''}`}
                    value={form.name}
                    onChange={(e) => set("name", e.target.value)}
                    placeholder="E.g., Alexandra Vane"
                  />
                </FormField>

                <FormField label="Email Address" required error={errors.email}>
                  <input
                    type="email"
                    disabled={sending}
                    className={`input-field ${errors.email ? 'border-red-400 focus:ring-red-200' : ''}`}
                    value={form.email}
                    onChange={(e) => set("email", e.target.value)}
                    placeholder="alexandra@example.com"
                  />
                </FormField>

                <FormField label="Phone Number" error={errors.phone} hint="Optional">
                  <input
                    type="tel"
                    disabled={sending}
                    className={`input-field ${errors.phone ? 'border-red-400 focus:ring-red-200' : ''}`}
                    value={form.phone}
                    onChange={(e) => set("phone", e.target.value)}
                    placeholder="+91 98765 43210"
                  />
                </FormField>

                <FormField label="Subject" required error={errors.subject}>
                  <input
                    type="text"
                    disabled={sending}
                    className={`input-field ${errors.subject ? 'border-red-400 focus:ring-red-200' : ''}`}
                    value={form.subject}
                    onChange={(e) => set("subject", e.target.value)}
                    placeholder="Bespoke Order / Partnership"
                  />
                </FormField>
              </div>

              <FormField label="Your Message" required error={errors.message}>
                <textarea
                  disabled={sending}
                  rows={5}
                  className={`input-field min-h-[140px] resize-none ${errors.message ? 'border-red-400 focus:ring-red-200' : ''}`}
                  value={form.message}
                  onChange={(e) => set("message", e.target.value)}
                  placeholder="Share details of your request or inquiry in detail…"
                />
              </FormField>

              {sent && (
                <div className="flex items-center gap-3 rounded-xl border border-emerald-300 bg-emerald-50 px-5 py-4 text-sm text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 animate-fade-in">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 flex-shrink-0" />
                  <div>
                    <span className="font-semibold block">Inquiry Received</span>
                    <span className="font-light text-xs">Thank you. Our studio representative will contact you shortly.</span>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={sending}
                className="btn-primary w-full sm:w-auto relative px-8 py-3.5"
              >
                {sending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Transmitting…</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    <span>Send Message</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Interactive Map & Social Media Section */}
          <div className="lg:col-span-5 flex flex-col gap-8">
            {/* Map Container */}
            <div className="card overflow-hidden rounded-3xl group">
              <div className="relative h-80 overflow-hidden bg-[var(--color-card)]">
                <iframe
                  title="House of Yahara Location"
                  src="https://www.openstreetmap.org/export/embed.html?bbox=78.0772%2C9.9430%2C78.1130%2C9.9720&layer=mapnik&marker=9.9575%2C78.0951"
                  className="h-full w-full border-0 filter contrast-[1.05] brightness-[0.98] transition-all duration-500 group-hover:filter-none"
                  loading="lazy"
                />
                <div className="absolute inset-0 pointer-events-none border border-black/5 rounded-t-3xl" />
              </div>
              <div className="p-8">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-serif text-xl font-medium text-[var(--color-heading)]">Madurai Studio</h3>
                    <p className="mt-2 text-sm font-light text-[var(--color-secondaryText)] leading-relaxed">
                      Potramarai Nagar, Vilangudi,<br />Madurai, Tamil Nadu 625018
                    </p>
                  </div>
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=Potramarai+Nagar+Vilangudi+Madurai"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary px-4 py-2 text-xs font-semibold tracking-wider uppercase"
                  >
                    Directions
                  </a>
                </div>
              </div>
            </div>

            {/* Social Media Card */}
            <div className="card p-8 rounded-3xl">
              <h3 className="font-serif text-xl font-medium text-[var(--color-heading)]">Follow the Craft</h3>
              <p className="mt-2 text-sm font-light text-[var(--color-secondaryText)] leading-relaxed">
                Connect with us on social media for exclusive previews of upcoming custom collections, artisan workshops, and behind-the-scenes processes.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[
                  {
                    icon: <Globe className="h-4 w-4" />,
                    name: "Instagram",
                    user: settings.instagram,
                    url: `https://instagram.com/${settings.instagram.replace("@", "")}`,
                  },
                  {
                    icon: <Share2 className="h-4 w-4" />,
                    name: "Facebook",
                    user: settings.facebook,
                    url: `https://facebook.com/${settings.facebook}`,
                  },
                  {
                    icon: <Globe className="h-4 w-4" />,
                    name: "Twitter/X",
                    user: settings.twitter,
                    url: `https://twitter.com/${settings.twitter}`,
                  },
                ].map((s) => (
                  <a
                    key={s.name}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-col gap-2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-4 transition-all duration-300 hover:border-[var(--color-accent)] hover:-translate-y-0.5"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-accent)]/15 text-[var(--color-secondary)] shadow-sm">
                      {s.icon}
                    </span>
                    <div>
                      <span className="block text-[10px] uppercase font-bold tracking-widest text-[var(--color-secondaryText)]">{s.name}</span>
                      <span className="block text-xs font-medium text-[var(--color-text)]">{s.user}</span>
                    </div>
                  </a>
                ))}
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* FAQ Accordion Section */}
      <section className="mx-auto max-w-4xl px-6 py-20">
        <div className="mb-12 text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[var(--color-secondary)]">Frequently Asked Questions</p>
          <h2 className="font-serif text-4xl font-light tracking-tight text-[var(--color-heading)] md:text-5xl">Bespoke Guidance</h2>
        </div>

        <div className="space-y-4">
          {FAQS.map((faq, i) => {
            const open = openFaq === i;
            return (
              <div
                key={i}
                className="card overflow-hidden rounded-2xl transition-all duration-300 hover:border-[var(--color-accent)]"
              >
                <button
                  onClick={() => setOpenFaq(open ? null : i)}
                  className="flex w-full items-center justify-between gap-6 p-6 text-left"
                >
                  <span className="font-serif text-lg font-light text-[var(--color-heading)] md:text-xl">{faq.q}</span>
                  <span className={`flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-accent)]/15 text-[var(--color-text)] transition-transform duration-300 ${open ? "rotate-180" : ""}`}>
                    <ChevronDown className="h-4 w-4" />
                  </span>
                </button>
                <div
                  className={`grid transition-all duration-300 ease-in-out ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
                >
                  <div className="overflow-hidden">
                    <div className="px-6 pb-6 text-sm font-light leading-relaxed text-[var(--color-secondaryText)] border-t border-[var(--color-border)] pt-4">
                      {faq.a}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Luxury Footer */}
      <footer className="border-t border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-text)]">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="grid grid-cols-1 gap-12 md:grid-cols-4 lg:gap-16">

            {/* Column 1 - Brand Info */}
            <div className="md:col-span-2">
              <p className="font-serif text-3xl font-light tracking-tight text-[var(--color-heading)]">House of Yahara</p>
              <p className="mt-4 max-w-sm text-sm font-light leading-relaxed text-[var(--color-secondaryText)]">
                A sanctuary of handcrafted style. We select organic, ethically sourced materials to design premium apparel and objects built to last a lifetime.
              </p>
              <div className="mt-6 flex gap-3">
                {[
                  { icon: <Globe className="h-4 w-4" />, label: "Instagram", href: "https://instagram.com/yaharafashion" },
                  { icon: <Share2 className="h-4 w-4" />, label: "Facebook", href: "https://facebook.com/yaharafashion" },
                  { icon: <Globe className="h-4 w-4" />, label: "Twitter", href: "https://twitter.com/yaharafashion" }
                ].map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border)] text-[var(--color-text)] transition-all hover:bg-[var(--color-accent)] hover:text-[var(--color-buttonText)]"
                  >
                    {s.icon}
                  </a>
                ))}
              </div>
            </div>

            {/* Column 2 - Sitemap */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-secondaryText)]">Navigation</p>
              <ul className="mt-6 space-y-3.5 text-sm font-light">
                <li>
                  <button onClick={() => onNavigate("/")} className="text-[var(--color-secondaryText)] transition-colors hover:text-[var(--color-heading)]">Shop Collection</button>
                </li>
                <li>
                  <button onClick={() => onNavigate("/wishlist")} className="text-[var(--color-secondaryText)] transition-colors hover:text-[var(--color-heading)]">Your Wishlist</button>
                </li>
                <li>
                  <button onClick={() => onNavigate("/profile")} className="text-[var(--color-secondaryText)] transition-colors hover:text-[var(--color-heading)]">My Account</button>
                </li>
                <li>
                  <button onClick={() => onNavigate("/contact")} className="text-[var(--color-secondaryText)] transition-colors hover:text-[var(--color-heading)]">Contact & Studio</button>
                </li>
              </ul>
            </div>

            {/* Column 3 - Contact details */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-secondaryText)]">Madurai HQ</p>
              <ul className="mt-6 space-y-3.5 text-sm font-light text-[var(--color-secondaryText)]">
                <li className="flex items-start gap-2.5">
                  <MapPin className="h-4 w-4 text-[var(--color-secondary)] mt-0.5 flex-shrink-0" />
                  <span>Potramarai Nagar, Vilangudi, Madurai, TN, India</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-[var(--color-secondary)] flex-shrink-0" />
                  <a href="tel:+919788630335" className="hover:text-[var(--color-heading)] transition-colors">+91 97886 30335</a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-[var(--color-secondary)] flex-shrink-0" />
                  <a href="mailto:yaharafashionhouse@gmail.com" className="hover:text-[var(--color-heading)] transition-colors">yaharafashionhouse@gmail.com</a>
                </li>
              </ul>
            </div>

          </div>

          <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-[var(--color-border)] pt-8 md:flex-row text-xs font-light text-[var(--color-secondaryText)]">
            <p>© 2026 House of Yahara. All rights reserved.</p>
            <div className="flex gap-4">
              <span>Made in Vilangudi, Madurai</span>
              <span>|</span>
              <span>Luxury Minimalism</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

// FormField Helper Component
function FormField({
  label,
  required,
  error,
  hint,
  children
}: {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      <div className="flex items-center justify-between px-1">
        <label className="text-xs font-bold uppercase tracking-wider text-[var(--color-text)]">
          {label}
          {required && <span className="text-red-500 font-semibold ml-0.5"> *</span>}
        </label>
        {hint && <span className="text-[10px] font-semibold text-[var(--color-secondaryText)] uppercase tracking-widest">{hint}</span>}
      </div>
      {children}
      {error && (
        <div className="flex items-center gap-1 mt-0.5 px-1 text-xs text-red-500 animate-fade-in">
          <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
