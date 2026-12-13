"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn, ArrowRight } from "lucide-react";
import { SofiaLogo } from "@/components/SofiaLogo";
import { useLanguage } from "@/components/LanguageProvider";

export default function LoginPage() {
  const { t, rtl } = useLanguage();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      let data: { error?: string; user?: { role: string } } = {};
      try {
        data = await res.json();
      } catch {
        setError("Authentication service unavailable. Please try again later.");
        setLoading(false);
        return;
      }

      if (!res.ok) {
        setError(data.error || "Incorrect email or password.");
        setLoading(false);
        return;
      }

      if (data.user?.role === "ADMIN") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
      router.refresh();
    } catch {
      setError("Backend connection failure. Please check your connection and try again.");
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
            {t.auth.loginTitle}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">{t.auth.loginSubtitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              {t.auth.email}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-[#E8DECB] bg-white px-4 py-2.5 text-sm focus:border-[#6D28D9] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0B1B48] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#E11D48] disabled:opacity-50 cursor-pointer"
          >
            <LogIn className="h-4 w-4" />
            {loading ? t.common.loading : t.auth.signInBtn}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          {t.auth.noAccount}{" "}
          <Link
            href="/register"
            className="inline-flex items-center gap-1 font-semibold text-[#6D28D9] hover:underline"
          >
            {t.auth.registerBtn}
            <ArrowRight className={`h-3.5 w-3.5 ${rtl ? "rotate-180" : ""}`} />
          </Link>
        </p>
      </div>
    </div>
  );
}
