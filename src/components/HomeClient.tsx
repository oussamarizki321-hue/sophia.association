"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  Globe2,
  GraduationCap,
  MapPin,
  MessageCircle,
  Phone,
  PlayCircle,
  Send,
  Sparkles,
  Star,
  Video,
} from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { pickLocalized } from "@/lib/i18n";

interface CourseCardItem {
  id: string;
  slug: string;
  level: string;
  titleEn: string;
  titleFr: string;
  titleAr: string;
  descriptionEn: string;
  descriptionFr: string;
  descriptionAr: string;
  imageUrl: string | null;
  priceMad: number;
  promoPriceMad: number | null;
  isFree: boolean;
  language: {
    id: string;
    slug: string;
    nameEn: string;
    nameFr: string;
    nameAr: string;
    accentColor: string;
  };
  _count: { lessons: number; quizzes: number };
}

interface HomeProps {
  initialSettings: Record<string, unknown>;
  initialLanguages: Array<Record<string, unknown>>;
  initialCourses: CourseCardItem[];
  initialTestimonials: Array<Record<string, unknown>>;
  initialFaqs: Array<Record<string, unknown>>;
}

export function HomeClient({
  initialSettings,
  initialLanguages,
  initialCourses,
  initialTestimonials,
  initialFaqs,
}: HomeProps) {
  const { locale, t, rtl } = useLanguage();
  const [settings, setSettings] = useState(initialSettings);
  const [languages, setLanguages] = useState(initialLanguages);
  const [courses, setCourses] = useState(initialCourses);
  const [testimonials, setTestimonials] = useState(initialTestimonials);
  const [faqs, setFaqs] = useState(initialFaqs);

  const [openFaq, setOpenFaq] = useState<string | null>(
    (initialFaqs[0]?.id as string) || null
  );
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [sending, setSending] = useState(false);
  const [sentOk, setSentOk] = useState(false);
  const [contactError, setContactError] = useState("");

  // Real-time synchronization with /api/public/home on focus & periodic interval
  useEffect(() => {
    const syncHome = async () => {
      try {
        const res = await fetch("/api/public/home", { cache: "no-store" });
        if (!res.ok) return;
        const json = await res.json();
        if (json.settings) {
          setSettings(json.settings);
          if (json.settings.brandName) {
            document.title = `${json.settings.brandName} | ${json.settings.sloganEn || "Learn Languages. Open New Worlds."}`;
          }
        }
        if (json.languages) setLanguages(json.languages);
        if (json.courses) setCourses(json.courses);
        if (json.testimonials) setTestimonials(json.testimonials);
        if (json.faqs) setFaqs(json.faqs);
      } catch {
        // Ignore transient network errors
      }
    };

    const onFocus = () => {
      void syncHome();
    };
    window.addEventListener("focus", onFocus);
    const timer = setInterval(() => void syncHome(), 15000);
    return () => {
      window.removeEventListener("focus", onFocus);
      clearInterval(timer);
    };
  }, []);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setContactError("");
    setSentOk(false);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contactForm),
      });
      const data = await res.json();
      if (!res.ok) {
        setContactError(data.error || "Error");
      } else {
        setSentOk(true);
        setContactForm({ name: "", email: "", phone: "", subject: "", message: "" });
      }
    } catch {
      setContactError("Network error");
    } finally {
      setSending(false);
    }
  };

  const whatsappNum = String(settings.whatsappNumber || "212725996050").replace(
    /\D/g,
    ""
  );
  const instagramHandle = String(settings.instagramHandle || "sophia.association");
  const facebookName = String(settings.facebookName || "Sophia Association");
  const brandName = String(settings.brandName || "SOPHIA ASSOCIATION");

  const flagBadges: Record<string, string> = {
    FR: "🇫🇷",
    GB: "🇬🇧",
    ES: "🇪🇸",
    DE: "🇩🇪",
  };

  const langGradients: Record<string, string> = {
    french: "from-[#102A83] to-[#6D28D9]",
    english: "from-[#0B1B48] to-[#1E40AF]",
    spanish: "from-[#6D28D9] to-[#B45309]",
    german: "from-[#071030] to-[#0F766E]",
  };

  const methodologyLines = pickLocalized(settings, "methodology", locale)
    .split("\n")
    .filter((l) => l.trim().length > 0);

  return (
    <main className="flex-1">
      {/* 1. CLEAN TEXT-FREE HERO IMAGE + SINGLE REACT-CONTROLLED LOCALIZED HERO CONTENT */}
      <section className="w-full bg-[#071030]">
        <div className="relative mx-auto max-w-[1600px] overflow-hidden" dir="ltr">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/sofia-hero-clean.jpg"
            alt={`${brandName} — ${pickLocalized(settings, "heroTitle", locale)}`}
            decoding="sync"
            fetchPriority="high"
            className="block w-full h-auto object-contain select-none"
          />

          {/* Single Conditional HTML Text Block (key={locale} ensures clean replacement on switch) */}
          <div
            key={`hero-desktop-${locale}`}
            dir={rtl ? "rtl" : "ltr"}
            className="hidden md:flex absolute inset-y-0 left-0 w-[52%] flex-col justify-center px-8 lg:px-14 pb-10 text-white"
          >
            <div className={`max-w-xl space-y-4 ${rtl ? "text-right" : "text-left"}`}>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#FBBF24]/40 bg-white/10 px-3.5 py-1 text-xs font-bold text-[#FBBF24] backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5" />
                {t.hero.badge}
              </span>
              <h1 className="font-display text-2xl lg:text-4xl xl:text-[2.65rem] font-extrabold leading-tight text-white drop-shadow-sm">
                {pickLocalized(settings, "heroTitle", locale)}
              </h1>
              <p className="text-sm lg:text-base leading-relaxed text-slate-100 drop-shadow-xs">
                {pickLocalized(settings, "heroSubtitle", locale)}
              </p>
              <p className="text-xs lg:text-sm font-bold text-[#FBBF24]">
                “{pickLocalized(settings, "slogan", locale)}”
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-full bg-[#FBBF24] px-5 py-2.5 text-xs lg:text-sm font-bold text-[#071030] shadow-lg transition hover:bg-amber-300"
                >
                  {t.hero.startLearning}
                  <ArrowRight className={`h-4 w-4 ${rtl ? "rotate-180" : ""}`} />
                </Link>
                <Link
                  href="/live-lessons"
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-2.5 text-xs lg:text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
                >
                  <Video className="h-4 w-4 text-[#FBBF24]" />
                  {t.hero.bookLive}
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Localized Hero Text (cleanly stacked below image so student/landmarks stay unoccluded) */}
        <div
          key={`hero-mobile-${locale}`}
          dir={rtl ? "rtl" : "ltr"}
          className={`md:hidden border-t border-white/10 bg-[#071030] px-4 py-6 text-white space-y-3 ${
            rtl ? "text-right" : "text-left"
          }`}
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FBBF24]/40 bg-white/10 px-3 py-1 text-[11px] font-bold text-[#FBBF24]">
            <Sparkles className="h-3 w-3" />
            {t.hero.badge}
          </span>
          <h1 className="font-display text-xl font-extrabold leading-snug text-white">
            {pickLocalized(settings, "heroTitle", locale)}
          </h1>
          <p className="text-xs leading-relaxed text-slate-200">
            {pickLocalized(settings, "heroSubtitle", locale)}
          </p>
        </div>

        {/* Clean Interactive Action Bar Below Hero Image */}
        <div className="border-t border-white/10 bg-gradient-to-r from-[#071030] via-[#0B1B48] to-[#102A83] py-5 px-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 md:flex-row">
            <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-semibold text-slate-200">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-[#FBBF24]">
                <MapPin className="h-3.5 w-3.5" />
                {locale === "ar" || locale === "fr"
                  ? t.home.locationLabel
                  : String(settings.locationText || t.home.locationLabel)}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5" dir="ltr">
                <Phone className="h-3.5 w-3.5 text-[#FBBF24]" />
                {String(settings.contactPhone || "+212 725 99 60 50")}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-full bg-[#FBBF24] px-6 py-2.5 text-xs sm:text-sm font-bold text-[#071030] shadow-lg transition hover:bg-amber-300"
              >
                {t.hero.startLearning}
                <ArrowRight className={`h-4 w-4 ${rtl ? "rotate-180" : ""}`} />
              </Link>
              <Link
                href="/live-lessons"
                className="inline-flex items-center gap-2 rounded-full bg-[#6D28D9] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-lg transition hover:bg-[#5B21B6]"
              >
                <Video className="h-4 w-4 text-[#FBBF24]" />
                {t.hero.bookLive}
              </Link>
              <Link
                href="/courses"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white transition hover:bg-white/20"
              >
                <BookOpen className="h-4 w-4" />
                {t.hero.exploreCourses}
              </Link>
              <a
                href="#contact"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-xs sm:text-sm font-medium text-slate-200 transition hover:bg-white/10"
              >
                {t.hero.contactSofia}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FOUR LANGUAGE CARDS */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#6D28D9]/10 px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#6D28D9]">
              <Globe2 className="h-3.5 w-3.5" />
              {brandName}
            </span>
            <h2 className="mt-3 text-3xl font-bold text-[#0B1B48] sm:text-4xl">
              {t.home.programsTitle}
            </h2>
            <p className="mt-3 text-slate-600">{t.home.programsSubtitle}</p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {languages.map((lang) => {
              const slug = String(lang.slug);
              const grad = langGradients[slug] || "from-[#0B1B48] to-[#6D28D9]";
              return (
                <div
                  key={String(lang.id)}
                  className="group flex flex-col justify-between rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:border-[#6D28D9]/40"
                >
                  <div>
                    <div
                      className={`bg-gradient-to-br ${grad} p-6 text-white flex items-center justify-between`}
                    >
                      <span className="text-4xl drop-shadow-sm">
                        {flagBadges[String(lang.flagCode)] || "🌐"}
                      </span>
                      <span className="rounded-full bg-white/20 backdrop-blur-sm px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white border border-white/20">
                        {String(lang.code).toUpperCase()} • A1–C1
                      </span>
                    </div>

                    <div className="p-6 pb-4">
                      <h3 className="text-2xl font-bold text-[#0B1B48]">
                        {pickLocalized(lang, "name", locale)}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {pickLocalized(lang, "description", locale)}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-2">
                    <div className="mb-4 flex flex-wrap gap-1.5 text-[11px] font-semibold text-slate-600">
                      <span className="rounded-md bg-slate-100 px-2.5 py-1">
                        {t.levels.BEGINNER}
                      </span>
                      <span className="rounded-md bg-slate-100 px-2.5 py-1">
                        {t.levels.INTERMEDIATE}
                      </span>
                      <span className="rounded-md bg-slate-100 px-2.5 py-1">
                        {t.levels.ADVANCED}
                      </span>
                    </div>
                    <Link
                      href={`/languages/${lang.slug}`}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B1B48] px-4 py-3 text-xs font-bold text-white transition group-hover:bg-[#6D28D9]"
                    >
                      {t.home.exploreProgram}
                      <ArrowRight className={`h-3.5 w-3.5 ${rtl ? "rotate-180" : ""}`} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2B. LIVE DATABASE COURSES CATALOG ON HOMEPAGE */}
      {courses.length > 0 && (
        <section className="bg-[#F8FAFC] py-16 sm:py-20 border-t border-slate-200/80">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-3xl font-bold text-[#0B1B48]">
                  {t.courses.allCourses}
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  {t.home.recordedSectionDesc}
                </p>
              </div>
              <Link
                href="/courses"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#6D28D9] hover:underline"
              >
                {t.hero.exploreCourses}
                <ArrowRight className={`h-4 w-4 ${rtl ? "rotate-180" : ""}`} />
              </Link>
            </div>

            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((course) => (
                <div
                  key={course.id}
                  className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-xs transition hover:shadow-lg"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="rounded-full px-3 py-1 text-[11px] font-bold text-white"
                        style={{ backgroundColor: course.language.accentColor }}
                      >
                        {pickLocalized(
                          course.language as unknown as Record<string, unknown>,
                          "name",
                          locale
                        )}
                      </span>
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold text-[#0B1B48]">
                        {t.levels[course.level as keyof typeof t.levels]}
                      </span>
                    </div>

                    <h3 className="mt-4 text-lg font-bold text-[#0B1B48]">
                      {pickLocalized(
                        course as unknown as Record<string, unknown>,
                        "title",
                        locale
                      )}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600 line-clamp-3">
                      {pickLocalized(
                        course as unknown as Record<string, unknown>,
                        "description",
                        locale
                      )}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-slate-100 pt-4 flex items-center justify-between">
                    <div>
                      {course.isFree || course.priceMad <= 0 ? (
                        <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                          {t.courses.free}
                        </span>
                      ) : (
                        <div className="flex items-baseline gap-2">
                          <span className="text-base font-bold text-[#0B1B48]">
                            {course.promoPriceMad ?? course.priceMad}{" "}
                            {t.courses.mad}
                          </span>
                          {course.promoPriceMad && (
                            <span className="text-xs line-through text-slate-400">
                              {course.priceMad} {t.courses.mad}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <Link
                      href={`/languages/${course.language.slug}?level=${course.level}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1B48] px-4 py-2 text-xs font-bold text-white hover:bg-[#6D28D9] transition"
                    >
                      <Clock className="h-3.5 w-3.5 text-[#FBBF24]" />
                      {t.home.exploreProgram}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. LIVE LEARNING & RECORDED COURSES SPLIT */}
      <section className="bg-white py-16 sm:py-20 border-t border-slate-200/80">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 md:grid-cols-2 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-br from-[#071030] via-[#0B1B48] to-[#102A83] p-8 text-white shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#6D28D9] border border-[#FBBF24]/40">
                <Video className="h-6 w-6 text-[#FBBF24]" />
              </div>
              <h3 className="mt-5 text-2xl font-bold">
                {t.home.liveSectionTitle}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-200">
                {t.home.liveSectionDesc}
              </p>
            </div>
            <div className="mt-6">
              <Link
                href="/live-lessons"
                className="inline-flex items-center gap-2 rounded-full bg-[#FBBF24] px-6 py-3 text-xs font-bold text-[#071030] shadow transition hover:bg-amber-300"
              >
                {t.hero.bookLive}
                <ArrowRight className={`h-4 w-4 ${rtl ? "rotate-180" : ""}`} />
              </Link>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-[#F8FAFC] p-8 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#6D28D9]/10">
                <PlayCircle className="h-6 w-6 text-[#6D28D9]" />
              </div>
              <h3 className="mt-5 text-2xl font-bold text-[#0B1B48]">
                {t.home.recordedSectionTitle}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {t.home.recordedSectionDesc}
              </p>
            </div>
            <div className="mt-6">
              <Link
                href="/courses"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#6D28D9] to-[#102A83] px-6 py-3 text-xs font-bold text-white shadow transition hover:opacity-95"
              >
                {t.hero.exploreCourses}
                <ArrowRight className={`h-4 w-4 ${rtl ? "rotate-180" : ""}`} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. MEET SOFIA & LEARNING BENEFITS / METHODOLOGY */}
      <section className="bg-[#F8FAFC] py-16 sm:py-20 border-t border-slate-200/80">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#6D28D9]/10 px-3.5 py-1 text-xs font-bold text-[#6D28D9]">
              <Sparkles className="h-3.5 w-3.5" />
              {t.home.meetSofia}
            </div>
            <h2 className="mt-4 text-2xl font-bold text-[#0B1B48] sm:text-3xl">
              {brandName} • {locale === "ar" || locale === "fr" ? t.home.locationLabel : String(settings.locationText || t.home.locationLabel)}
            </h2>
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-600 sm:text-base">
              {pickLocalized(settings, "sofiaBio", locale)}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/live-lessons"
                className="inline-flex items-center gap-2 rounded-full bg-[#0B1B48] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#102A83]"
              >
                <Calendar className="h-4 w-4 text-[#FBBF24]" />
                {t.hero.bookLive}
              </Link>
              <a
                href={`https://wa.me/${whatsappNum}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-emerald-600/30 bg-emerald-50 px-5 py-2.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100"
              >
                <MessageCircle className="h-4 w-4" />
                {t.home.whatsappBtn}
              </a>
            </div>
          </div>

          <div className="rounded-3xl bg-gradient-to-br from-[#0B1B48] to-[#102A83] p-8 text-white shadow-lg">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#FBBF24]/20 px-3.5 py-1 text-xs font-bold text-[#FBBF24]">
              <GraduationCap className="h-3.5 w-3.5" />
              {t.home.methodologyTitle}
            </div>
            <h3 className="mt-4 text-2xl font-bold">{t.slogan}</h3>
            <ul className="mt-5 space-y-4">
              {methodologyLines.map((line, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 text-sm text-slate-200 leading-relaxed"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#FBBF24]" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 5. LEARNING BENEFITS / HOW THE PLATFORM WORKS */}
      <section className="py-16 sm:py-20 bg-white border-t border-slate-200/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-bold text-[#0B1B48]">
            {t.home.howItWorksTitle}
          </h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              { title: t.home.step1Title, desc: t.home.step1Desc, icon: Sparkles },
              { title: t.home.step2Title, desc: t.home.step2Desc, icon: Calendar },
              { title: t.home.step3Title, desc: t.home.step3Desc, icon: Award },
            ].map((step, i) => (
              <div
                key={i}
                className="rounded-3xl border border-slate-200 bg-[#F8FAFC] p-6 shadow-sm transition hover:shadow-md"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#6D28D9]/10 text-[#6D28D9]">
                  <step.icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-xl font-bold text-[#0B1B48]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. STUDENT TESTIMONIALS */}
      {testimonials.length > 0 && (
        <section className="bg-gradient-to-br from-[#071030] via-[#0B1B48] to-[#102A83] py-16 sm:py-20 text-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-center text-3xl font-bold">
              {t.home.testimonialsTitle}
            </h2>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {testimonials.map((item) => (
                <div
                  key={String(item.id)}
                  className="rounded-3xl border border-white/15 bg-white/5 p-6 backdrop-blur-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="flex gap-1 text-[#FBBF24]">
                      {Array.from({ length: Number(item.rating || 5) }).map((_, idx) => (
                        <Star key={idx} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-slate-200">
                      “{pickLocalized(item, "quote", locale)}”
                    </p>
                  </div>
                  <div className="mt-6 border-t border-white/10 pt-4">
                    <p className="font-bold text-white">
                      {String(item.studentName)}
                    </p>
                    <p className="text-xs text-slate-300">
                      {String(item.roleOrCity)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. FAQ ACCORDION */}
      {faqs.length > 0 && (
        <section className="bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-center text-3xl font-bold text-[#0B1B48]">
              {t.home.faqTitle}
            </h2>
            <div className="mt-8 space-y-3">
              {faqs.map((faq) => {
                const isOpen = openFaq === String(faq.id);
                return (
                  <div
                    key={String(faq.id)}
                    className="rounded-2xl border border-slate-200 bg-[#F8FAFC] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : String(faq.id))}
                      className="flex w-full items-center justify-between px-6 py-4 text-start font-bold text-[#0B1B48] cursor-pointer"
                    >
                      <span>{pickLocalized(faq, "question", locale)}</span>
                      <ChevronDown
                        className={`h-5 w-5 text-[#6D28D9] transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-slate-200 bg-white px-6 py-4 text-sm leading-relaxed text-slate-600">
                        {pickLocalized(faq, "answer", locale)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 8. CONTACT SECTION */}
      <section id="contact" className="py-16 sm:py-20 bg-[#F8FAFC] border-t border-slate-200/80">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-4 lg:col-span-5">
            <h2 className="text-3xl font-bold text-[#0B1B48]">
              {t.home.contactTitle}
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              {t.home.contactDesc}
            </p>
            <div className="space-y-3 pt-2 text-sm text-slate-700">
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#6D28D9]" />
                <span>
                  {locale === "ar" || locale === "fr"
                    ? t.home.locationLabel
                    : String(settings.locationText || t.home.locationLabel)}
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-[#0B1B48]" />
                <span dir="ltr">{String(settings.contactPhone || "+212 725 99 60 50")}</span>
              </p>
              <p className="flex items-center gap-2">
                <svg className="h-4 w-4 text-[#6D28D9]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
                <a
                  href={`https://instagram.com/${instagramHandle}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#0B1B48] hover:text-[#6D28D9]"
                >
                  @{instagramHandle}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <svg className="h-4 w-4 text-[#0B1B48]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
                <span>{facebookName}</span>
              </p>
            </div>
            <a
              href={`https://wa.me/${whatsappNum}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow transition hover:bg-emerald-500"
            >
              <MessageCircle className="h-4 w-4" />
              {t.home.whatsappBtn}
            </a>
          </div>

          <form
            onSubmit={handleContactSubmit}
            className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-4 lg:col-span-7"
          >
            {sentOk && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-sm text-emerald-800">
                {t.home.messageSent}
              </div>
            )}
            {contactError && (
              <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-700">
                {contactError}
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                type="text"
                required
                placeholder={t.auth.fullName}
                value={contactForm.name}
                onChange={(e) =>
                  setContactForm({ ...contactForm, name: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-sm focus:border-[#6D28D9] focus:outline-none"
              />
              <input
                type="email"
                required
                placeholder={t.auth.email}
                value={contactForm.email}
                onChange={(e) =>
                  setContactForm({ ...contactForm, email: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-sm focus:border-[#6D28D9] focus:outline-none"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                type="text"
                placeholder={t.auth.phone}
                value={contactForm.phone}
                onChange={(e) =>
                  setContactForm({ ...contactForm, phone: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-sm focus:border-[#6D28D9] focus:outline-none"
              />
              <input
                type="text"
                required
                placeholder={t.home.subjectPlaceholder}
                value={contactForm.subject}
                onChange={(e) =>
                  setContactForm({ ...contactForm, subject: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-sm focus:border-[#6D28D9] focus:outline-none"
              />
            </div>
            <textarea
              required
              rows={4}
              placeholder={t.home.messagePlaceholder}
              value={contactForm.message}
              onChange={(e) =>
                setContactForm({ ...contactForm, message: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-sm focus:border-[#6D28D9] focus:outline-none"
            />
            <button
              type="submit"
              disabled={sending}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#0B1B48] to-[#6D28D9] px-6 py-3 text-sm font-bold text-white transition hover:opacity-95 disabled:opacity-50 cursor-pointer"
            >
              <Send className="h-4 w-4" />
              {sending ? t.common.loading : t.home.sendMessage}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
