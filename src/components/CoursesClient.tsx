"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BookOpen, ArrowRight, CheckCircle2, Clock } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { pickLocalized } from "@/lib/i18n";

interface CourseItem {
  id: string;
  slug: string;
  level: string;
  titleEn: string;
  titleFr: string;
  titleAr: string;
  descriptionEn: string;
  descriptionFr: string;
  descriptionAr: string;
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

export function CoursesClient({
  languages,
  courses,
  enrolledCourseIds,
}: {
  languages: Array<Record<string, unknown>>;
  courses: CourseItem[];
  enrolledCourseIds: string[];
}) {
  const { locale, t, rtl } = useLanguage();
  const [selectedLang, setSelectedLang] = useState<string>("ALL");
  const [selectedLevel, setSelectedLevel] = useState<string>("ALL");

  const filtered = courses.filter((c) => {
    const langMatch = selectedLang === "ALL" || c.language.slug === selectedLang;
    const levelMatch = selectedLevel === "ALL" || c.level === selectedLevel;
    return langMatch && levelMatch;
  });

  return (
    <main className="flex-1 bg-[#FDFCFB] py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <h1 className="font-display text-3xl font-bold text-[#0F172A] sm:text-4xl">
            {t.courses.allCourses}
          </h1>
          <p className="mt-2 text-slate-600">{t.home.programsSubtitle}</p>
        </div>

        {/* Language & Level Filters */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E8DECB] bg-[#F5EFE6] p-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedLang("ALL")}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer ${
                selectedLang === "ALL"
                  ? "bg-[#0F172A] text-white"
                  : "bg-white text-slate-700 hover:bg-slate-100"
              }`}
            >
              {t.common.all}
            </button>
            {languages.map((lang) => (
              <button
                key={String(lang.id)}
                type="button"
                onClick={() => setSelectedLang(String(lang.slug))}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer ${
                  selectedLang === String(lang.slug)
                    ? "bg-[#6D28D9] text-white"
                    : "bg-white text-slate-700 hover:bg-slate-100"
                }`}
              >
                {pickLocalized(lang, "name", locale)}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {["ALL", "BEGINNER", "INTERMEDIATE", "ADVANCED"].map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setSelectedLevel(lvl)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                  selectedLevel === lvl
                    ? "bg-[#C89B3C] text-[#0F172A]"
                    : "bg-white text-slate-700 hover:bg-slate-100"
                }`}
              >
                {lvl === "ALL"
                  ? t.common.all
                  : t.levels[lvl as keyof typeof t.levels]}
              </button>
            ))}
          </div>
        </div>

        {/* Courses Grid */}
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((course) => {
            const isEnrolled = enrolledCourseIds.includes(course.id);
            return (
              <div
                key={course.id}
                className="flex flex-col justify-between rounded-3xl border border-[#E8DECB] bg-white p-6 shadow-sm transition hover:shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="rounded-full px-3 py-1 text-[11px] font-bold text-white"
                      style={{ backgroundColor: course.language.accentColor }}
                    >
                      {pickLocalized(course.language as unknown as Record<string, unknown>, "name", locale)}
                    </span>
                    <span className="rounded-full bg-[#F5EFE6] px-3 py-1 text-[11px] font-semibold text-[#0F172A]">
                      {t.levels[course.level as keyof typeof t.levels]}
                    </span>
                  </div>

                  <h2 className="mt-4 font-display text-xl font-bold text-[#0F172A]">
                    {pickLocalized(course as unknown as Record<string, unknown>, "title", locale)}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {pickLocalized(course as unknown as Record<string, unknown>, "description", locale)}
                  </p>
                </div>

                <div className="mt-6 border-t border-[#F5EFE6] pt-4 space-y-4">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <BookOpen className="h-4 w-4 text-[#6D28D9]" />
                      {course._count.lessons} {t.courses.recordedLessons}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-4 w-4 text-[#C89B3C]" />
                      {course._count.quizzes} {t.courses.quizzes}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      {course.isFree || course.priceMad <= 0 ? (
                        <span className="text-sm font-bold text-emerald-700">
                          {t.courses.free}
                        </span>
                      ) : (
                        <div className="flex items-baseline gap-2">
                          <span className="text-base font-bold text-[#0F172A]">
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

                    {isEnrolled ? (
                      <Link
                        href={`/languages/${course.language.slug}?level=${course.level}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-4 py-2 text-xs font-semibold text-emerald-800"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {t.courses.enrolled}
                      </Link>
                    ) : (
                      <Link
                        href={`/languages/${course.language.slug}?level=${course.level}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#6D28D9]"
                      >
                        {t.home.exploreProgram}
                        <ArrowRight className={`h-3.5 w-3.5 ${rtl ? "rotate-180" : ""}`} />
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}
