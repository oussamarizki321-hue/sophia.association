"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserPlus, ArrowRight } from "lucide-react";
import { SofiaLogo } from "@/components/SofiaLogo";
import { useLanguage } from "@/components/LanguageProvider";
import { Locale } from "@/lib/i18n";

export default function RegisterPage() {
  const { locale, setLocale, t, rtl } = useLanguage();
  const router = useRouter();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    phone: "",
    preferredLang: locale as Locale,
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed");
        setLoading(false);
        return;
      }

      setLocale(form.preferredLang);
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F2EB] flex flex-col justify-center px-4 py-12">
      <div className="mx-auto w-full max-w-md rounded-3xl border border-[#E6DFD3] bg-white p-8 shadow-xl">
        <div className="flex justify-center">
          <Link href="/">
            <SofiaLogo size="md" />
          </Link>
        </div>

        <div className="mt-6 text-center">
          <h1 className="font-display text-2xl font-bold text-[#0F172A]">
            {t.auth.registerTitle}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            {t.auth.registerSubtitle}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              {t.auth.fullName}
            </label>
            <input
              type="text"
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="w-full rounded-xl border border-[#E8DECB] bg-white px-4 py-2.5 text-sm focus:border-[#6D28D9] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              {t.auth.email}
            </label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-xl border border-[#E8DECB] bg-white px-4 py-2.5 text-sm focus:border-[#6D28D9] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              {t.auth.password}
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full rounded-xl border border-[#E8DECB] bg-white px-4 py-2.5 text-sm focus:border-[#6D28D9] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              {t.auth.phone}
            </label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+212 6..."
              className="w-full rounded-xl border border-[#E8DECB] bg-white px-4 py-2.5 text-sm focus:border-[#6D28D9] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              {t.auth.preferredLang}
            </label>
            <select
              value={form.preferredLang}
              onChange={(e) =>
                setForm({ ...form, preferredLang: e.target.value as Locale })
              }
              className="w-full rounded-xl border border-[#E8DECB] bg-white px-4 py-2.5 text-sm focus:border-[#6D28D9] focus:outline-none"
            >
              <option value="fr">Français</option>
              <option value="en">English</option>
              <option value="ar">العربية</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#E11D48] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#BE123C] disabled:opacity-50 cursor-pointer"
          >
            <UserPlus className="h-4 w-4" />
            {loading ? t.common.loading : t.auth.registerBtn}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          {t.auth.hasAccount}{" "}
          <Link
            href="/login"
            className="inline-flex items-center gap-1 font-semibold text-[#0F172A] hover:underline"
          >
            {t.auth.signInBtn}
            <ArrowRight className={`h-3.5 w-3.5 ${rtl ? "rotate-180" : ""}`} />
          </Link>
        </p>
      </div>
    </div>
  );
}
