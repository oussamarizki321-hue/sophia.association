"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, Globe, LogOut, User, ShieldCheck } from "lucide-react";
import { SofiaLogo } from "./SofiaLogo";
import { useLanguage } from "./LanguageProvider";
import { Locale } from "@/lib/i18n";

export interface NavUser {
  id: string;
  fullName: string;
  email: string;
  role: string;
}

export function Navbar({ user }: { user: NavUser | null }) {
  const { locale, setLocale, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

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
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-md shadow-xs no-print">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="focus:outline-none shrink-0">
          <SofiaLogo size="sm" />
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
  );
}
