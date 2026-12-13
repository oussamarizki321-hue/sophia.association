"use client";

import React from "react";
import Link from "next/link";
import { Mail, MapPin, Phone, MessageCircle } from "lucide-react";
import { SofiaLogo } from "./SofiaLogo";
import { useLanguage } from "./LanguageProvider";

export function Footer({
  brandName = "SOPHIA ASSOCIATION",
  logoUrl,
  contactEmail = "contact@sofialanguages.com",
  contactPhone = "+212 725 99 60 50",
  whatsappNumber = "212725996050",
  locationText = "Centre Tinejdad, Errachidia, Morocco",
  instagramHandle = "sophia.association",
  facebookName = "Sophia Association",
}: {
  brandName?: string;
  logoUrl?: string | null;
  contactEmail?: string;
  contactPhone?: string;
  whatsappNumber?: string;
  locationText?: string;
  instagramHandle?: string;
  facebookName?: string;
}) {
  const { t } = useLanguage();

  return (
    <footer className="mt-auto bg-gradient-to-br from-[#071030] via-[#0B1B48] to-[#102A83] text-slate-300 no-print">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="space-y-4">
            <SofiaLogo light size="md" brandName={brandName} logoUrl={logoUrl} />
            <p className="text-sm leading-relaxed text-slate-300">
              {t.slogan}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <a
                href={`https://instagram.com/${instagramHandle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#6D28D9] transition"
              >
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
                @{instagramHandle}
              </a>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white">
                <svg className="h-3.5 w-3.5 text-[#FBBF24]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
                {facebookName}
              </span>
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#FBBF24]">
              {t.nav.courses}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/languages/french" className="hover:text-white transition">
                  Français • French
                </Link>
              </li>
              <li>
                <Link href="/languages/english" className="hover:text-white transition">
                  English • Anglais
                </Link>
              </li>
              <li>
                <Link href="/languages/spanish" className="hover:text-white transition">
                  Español • Spanish
                </Link>
              </li>
              <li>
                <Link href="/languages/german" className="hover:text-white transition">
                  Deutsch • German
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#FBBF24]">
              {t.brand}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/courses" className="hover:text-white transition">
                  {t.hero.exploreCourses}
                </Link>
              </li>
              <li>
                <Link href="/live-lessons" className="hover:text-white transition">
                  {t.hero.bookLive}
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-white transition">
                  {t.hero.startLearning}
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-white transition">
                  {t.nav.dashboard}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm">
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#FBBF24]">
              {t.nav.contact}
            </h3>
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#FBBF24] shrink-0" />
              <span>{locationText}</span>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-[#FBBF24] shrink-0" />
              <span>{contactEmail}</span>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-[#FBBF24] shrink-0" />
              <span dir="ltr">{contactPhone}</span>
            </p>
            <a
              href={`https://wa.me/${whatsappNumber.replace(/\D/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-500"
            >
              <MessageCircle className="h-4 w-4" />
              {t.home.whatsappBtn}
            </a>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-300">
          <p>
            © {new Date().getFullYear()} SOPHIA ASSOCIATION — Centre Tinejdad, Errachidia, Morocco.
          </p>
          <p>Timezone: Africa/Casablanca</p>
        </div>
      </div>
    </footer>
  );
}
