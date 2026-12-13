"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, Globe, LogOut, User, ShieldCheck, Lock } from "lucide-react";
import { SofiaLogo } from "./SofiaLogo";
import { useLanguage } from "./LanguageProvider";
import { Locale } from "@/lib/i18n";

export interface NavUser {
  id: string;
  fullName: string;
  email: string;
  role: string;
}

export function Navbar({
  user,
  brandName = "SOPHIA ASSOCIATION",
  logoUrl,
}: {
  user: NavUser | null;
  brandName?: string;
  logoUrl?: string | null;
}) {
  const { locale, setLocale, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [accessCode, setAccessCode] = useState("");
  const [accessError, setAccessError] = useState("");
  const [verifyingCode, setVerifyingCode] = useState(false);

  const clickTimesRef = useRef<number[]>([]);
  const pathname = usePathname();
  const router = useRouter();

  const handleLogoClick = (e: React.MouseEvent) => {
    const now = Date.now();
    // Keep clicks within a 3-second window
    const recent = clickTimesRef.current.filter((ts) => now - ts < 3000);
    recent.push(now);
    clickTimesRef.current = recent;

    if (recent.length >= 5) {
      e.preventDefault();
      clickTimesRef.current = [];
      setAccessCode("");
      setAccessError("");
      setAdminModalOpen(true);
      return;
    }

    // On homepage, avoid jarring reload/scroll on rapid multi-clicks
    if (pathname === "/") {
      e.preventDefault();
    }
  };

  const handleAccessSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifyingCode(true);
    setAccessError("");
    try {
      const res = await fetch("/api/admin/access-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: accessCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAccessError(data.error || "Invalid administrator access code.");
        setVerifyingCode(false);
        return;
      }

      setAdminModalOpen(false);
      router.push("/admin");
      router.refresh();
    } catch {
      setAccessError("Network error. Please try again.");
      setVerifyingCode(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  const navLinks = [
    { href: "/", label: t.nav.home },
    { href: "/courses", label: t.nav.courses },
    { href: "/live-lessons", label: t.nav.liveLessons },
    { href: "/#contact", label: t.nav.contact },
  ];

  const langs: { code: Locale; label: string }[] = [
    { code: "fr", label: "FR" },
    { code: "en", label: "EN" },
    { code: "ar", label: "العربية" },
  ];

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-md shadow-xs no-print">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link
            href="/"
            onClick={handleLogoClick}
            className="focus:outline-none shrink-0"
            data-testid="brand-logo-trigger"
          >
            <SofiaLogo size="sm" brandName={brandName} logoUrl={logoUrl} />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-6 lg:gap-8 md:flex">
            {navLinks.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href.replace("/#", "/"));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`whitespace-nowrap text-sm font-semibold transition-colors hover:text-[#6D28D9] ${
                    active ? "text-[#6D28D9]" : "text-[#0B1B48]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="hidden items-center gap-3 md:flex shrink-0">
            <div
              className="flex items-center rounded-full border border-slate-200 bg-slate-50 p-0.5"
              role="group"
              aria-label="Language switcher"
            >
              <Globe className="mx-1.5 h-3.5 w-3.5 text-[#102A83]" />
              {langs.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLocale(l.code)}
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer ${
                    locale === l.code
                      ? "bg-[#0B1B48] text-white shadow-sm"
                      : "text-slate-600 hover:text-[#0B1B48]"
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>

            {user ? (
              <div className="flex items-center gap-2">
                {user.role === "ADMIN" ? (
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#6D28D9] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#5B21B6]"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {t.nav.admin}
                  </Link>
                ) : (
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1B48] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#102A83]"
                  >
                    <User className="h-3.5 w-3.5 text-[#FBBF24]" />
                    {t.nav.dashboard}
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  title={t.nav.logout}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden lg:inline">{t.nav.logout}</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="rounded-full px-4 py-2 text-xs font-semibold text-[#0B1B48] transition hover:bg-slate-100"
                >
                  {t.nav.login}
                </Link>
                <Link
                  href="/register"
                  className="rounded-full bg-gradient-to-r from-[#6D28D9] to-[#102A83] px-5 py-2 text-xs font-semibold text-white shadow-md transition hover:opacity-95"
                >
                  {t.nav.register}
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-lg p-2 text-[#0B1B48] hover:bg-slate-100 md:hidden"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-2.5">
              {navLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2 text-sm font-semibold text-[#0B1B48] hover:bg-slate-50"
                >
                  {item.label}
                </Link>
              ))}

              <div className="flex items-center gap-2 pt-2">
                {langs.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => setLocale(l.code)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      locale === l.code
                        ? "bg-[#0B1B48] text-white"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>

              <div className="mt-2 flex flex-col gap-2 border-t border-slate-200 pt-3">
                {user ? (
                  <>
                    <Link
                      href={user.role === "ADMIN" ? "/admin" : "/dashboard"}
                      onClick={() => setMobileOpen(false)}
                      className="rounded-xl bg-[#0B1B48] px-4 py-2.5 text-center text-sm font-semibold text-white"
                    >
                      {user.role === "ADMIN" ? t.nav.admin : t.nav.dashboard}
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700"
                    >
                      {t.nav.logout}
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-xl border border-slate-200 px-4 py-2.5 text-center text-sm font-semibold text-[#0B1B48]"
                    >
                      {t.nav.login}
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-xl bg-gradient-to-r from-[#6D28D9] to-[#102A83] px-4 py-2.5 text-center text-sm font-semibold text-white"
                    >
                      {t.nav.register}
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Hidden Admin Access Modal (triggered by 5 consecutive logo clicks) */}
      {adminModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#071030]/75 px-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Administrator Access"
        >
          <div className="w-full max-w-sm rounded-3xl border border-white/15 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#6D28D9]/10 px-3 py-1 text-xs font-bold text-[#6D28D9]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Sofia Admin Access
              </span>
              <button
                type="button"
                onClick={() => setAdminModalOpen(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h2 className="mt-4 text-lg font-bold text-[#0B1B48]">
              Enter Administrator Access Code
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Restricted to authorized academy administrators.
            </p>

            <form onSubmit={handleAccessSubmit} className="mt-5 space-y-4">
              {accessError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                  {accessError}
                </div>
              )}

              <input
                type="password"
                required
                autoFocus
                placeholder="Access code..."
                value={accessCode}
                onChange={(e) => setAccessCode(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-sm focus:border-[#6D28D9] focus:outline-none"
              />

              <button
                type="submit"
                disabled={verifyingCode}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#0B1B48] to-[#6D28D9] px-5 py-2.5 text-xs font-bold text-white shadow transition hover:opacity-95 disabled:opacity-50 cursor-pointer"
              >
                <Lock className="h-3.5 w-3.5 text-[#FBBF24]" />
                {verifyingCode ? "Verifying..." : "Unlock Admin Dashboard"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
