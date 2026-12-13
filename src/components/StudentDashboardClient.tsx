"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  Bell,
  BookOpen,
  Calendar,
  CheckCheck,
  ClipboardCheck,
  ExternalLink,
  User,
  Video,
} from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { Locale, pickLocalized } from "@/lib/i18n";
import { formatMoroccoDate, formatMoroccoTime } from "@/lib/timezone";

interface DashboardProps {
  user: {
    id: string;
    fullName: string;
    email: string;
    phone: string | null;
    preferredLang: string;
  };
  enrollments: Array<{
    id: string;
    status: string;
    paymentStatus: string;
    course: {
      id: string;
      level: string;
      titleEn: string;
      titleFr: string;
      titleAr: string;
      language: { slug: string; nameEn: string; nameFr: string; nameAr: string };
      lessons: Array<{ id: string }>;
    };
  }>;
  progress: Array<{ lessonId: string; completed: boolean }>;
  bookings: Array<{
    id: string;
    level: string;
    status: string;
    meetingLink: string | null;
    slot: { startTime: string; endTime: string };
    language: { nameEn: string; nameFr: string; nameAr: string };
  }>;
  quizAttempts: Array<{
    id: string;
    score: number;
    passed: boolean;
    createdAt: string;
    quiz: {
      titleEn: string;
      titleFr: string;
      titleAr: string;
      course: { language: { slug: string } };
    };
  }>;
  certificates: Array<{
    id: string;
    referenceCode: string;
    courseTitle: string;
    issuedAt: string;
  }>;
  notifications: Array<{
    id: string;
    titleEn: string;
    titleFr: string;
    titleAr: string;
    messageEn: string;
    messageFr: string;
    messageAr: string;
    linkUrl: string | null;
    isRead: boolean;
    createdAt: string;
  }>;
}

export function StudentDashboardClient({
  user,
  enrollments,
  progress,
  bookings,
  quizAttempts,
  certificates,
  notifications,
}: DashboardProps) {
  const { locale, setLocale, t } = useLanguage();
  const router = useRouter();
  const [tab, setTab] = useState<
    "overview" | "courses" | "live" | "quizzes" | "certificates" | "notifications" | "profile"
  >("overview");

  const [profileForm, setProfileForm] = useState({
    fullName: user.fullName,
    phone: user.phone || "",
    preferredLang: (user.preferredLang as Locale) || "fr",
    newPassword: "",
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState("");

  const completedLessonIds = new Set(
    progress.filter((p) => p.completed).map((p) => p.lessonId)
  );
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleMarkAllRead = async () => {
    await fetch("/api/notifications/read", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    router.refresh();
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg("");
    try {
      const res = await fetch("/api/student/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profileForm),
      });
      if (res.ok) {
        setLocale(profileForm.preferredLang);
        setProfileMsg(t.dashboard.profileSaved);
        setProfileForm((prev) => ({ ...prev, newPassword: "" }));
        router.refresh();
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const tabs = [
    { id: "overview", label: t.dashboard.overview, icon: BookOpen },
    { id: "courses", label: t.dashboard.myCourses, icon: BookOpen },
    { id: "live", label: t.dashboard.liveBookings, icon: Video },
    { id: "quizzes", label: t.dashboard.quizzes, icon: ClipboardCheck },
    { id: "certificates", label: t.dashboard.certificates, icon: Award },
    {
      id: "notifications",
      label: `${t.dashboard.notifications}${unreadCount > 0 ? ` (${unreadCount})` : ""}`,
      icon: Bell,
    },
    { id: "profile", label: t.dashboard.profile, icon: User },
  ] as const;

  return (
    <main className="flex-1 bg-[#F5EFE6]/50 py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Welcome Header */}
        <div className="rounded-3xl bg-[#0F172A] p-6 sm:p-8 text-white shadow-lg flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#E5C675]">
              SOFIA LANGUAGES • {t.nav.dashboard}
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold">
              {t.dashboard.welcome}, {user.fullName}
            </h1>
            <p className="text-xs text-slate-300 mt-1">{user.email}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/courses"
              className="rounded-full bg-[#6D28D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5B21B6]"
            >
              {t.hero.exploreCourses}
            </Link>
            <Link
              href="/live-lessons"
              className="rounded-full bg-[#C89B3C] px-4 py-2 text-xs font-bold text-[#0F172A] hover:bg-[#E5C675]"
            >
              {t.hero.bookLive}
            </Link>
          </div>
        </div>

        {/* Tab Bar */}
        <div className="mt-6 flex flex-wrap gap-2">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                tab === item.id
                  ? "bg-[#0F172A] text-white shadow-sm"
                  : "bg-white border border-[#E8DECB] text-slate-700 hover:bg-[#F5EFE6]"
              }`}
            >
              <item.icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="mt-6">
          {tab === "overview" && (
            <div className="grid gap-6 md:grid-cols-4">
              <div className="rounded-2xl border border-[#E8DECB] bg-white p-5">
                <p className="text-xs text-slate-500">{t.dashboard.myCourses}</p>
                <p className="mt-2 text-3xl font-bold text-[#0F172A]">
                  {enrollments.length}
                </p>
              </div>
              <div className="rounded-2xl border border-[#E8DECB] bg-white p-5">
                <p className="text-xs text-slate-500">{t.dashboard.liveBookings}</p>
                <p className="mt-2 text-3xl font-bold text-[#6D28D9]">
                  {bookings.length}
                </p>
              </div>
              <div className="rounded-2xl border border-[#E8DECB] bg-white p-5">
                <p className="text-xs text-slate-500">{t.dashboard.quizzes}</p>
                <p className="mt-2 text-3xl font-bold text-[#0F172A]">
                  {quizAttempts.length}
                </p>
              </div>
              <div className="rounded-2xl border border-[#E8DECB] bg-white p-5">
                <p className="text-xs text-slate-500">{t.dashboard.certificates}</p>
                <p className="mt-2 text-3xl font-bold text-[#C89B3C]">
                  {certificates.length}
                </p>
              </div>
            </div>
          )}

          {(tab === "overview" || tab === "courses") && (
            <div className="mt-6 rounded-3xl border border-[#E8DECB] bg-white p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-[#0F172A]">
                {t.dashboard.myCourses}
              </h2>
              {enrollments.length === 0 ? (
                <p className="text-sm text-slate-600">
                  No enrolled courses yet.{" "}
                  <Link href="/courses" className="text-[#6D28D9] font-semibold underline">
                    {t.hero.exploreCourses}
                  </Link>
                </p>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {enrollments.map((enr) => {
                    const total = enr.course.lessons.length;
                    const done = enr.course.lessons.filter((l) =>
                      completedLessonIds.has(l.id)
                    ).length;
                    const pct = total === 0 ? 0 : Math.round((done / total) * 100);
                    return (
                      <div
                        key={enr.id}
                        className="rounded-2xl border border-[#E8DECB] bg-[#FDFCFB] p-5 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#6D28D9]">
                            {pickLocalized(
                              enr.course.language as unknown as Record<string, unknown>,
                              "name",
                              locale
                            )}
                          </span>
                          <span className="rounded-full bg-[#F5EFE6] px-2.5 py-0.5 text-[11px] font-semibold">
                            {enr.paymentStatus}
                          </span>
                        </div>
                        <h3 className="font-display text-lg font-bold text-[#0F172A]">
                          {pickLocalized(
                            enr.course as unknown as Record<string, unknown>,
                            "title",
                            locale
                          )}
                        </h3>
                        <div>
                          <div className="flex justify-between text-xs text-slate-500 mb-1">
                            <span>{t.courses.progress}</span>
                            <span>{pct}%</span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-[#F5EFE6]">
                            <div
                              className="h-2 rounded-full bg-[#6D28D9]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                        <Link
                          href={`/languages/${enr.course.language.slug}?level=${enr.course.level}`}
                          className="inline-block rounded-full bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6D28D9]"
                        >
                          {t.courses.watchLesson}
                        </Link>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {(tab === "overview" || tab === "live") && (
            <div className="mt-6 rounded-3xl border border-[#E8DECB] bg-white p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-[#0F172A]">
                  {t.dashboard.liveBookings}
                </h2>
                <Link
                  href="/live-lessons"
                  className="text-xs font-semibold text-[#6D28D9] hover:underline"
                >
                  + {t.hero.bookLive}
                </Link>
              </div>
              {bookings.length === 0 ? (
                <p className="text-sm text-slate-600">No live bookings yet.</p>
              ) : (
                <div className="space-y-3">
                  {bookings.map((b) => (
                    <div
                      key={b.id}
                      className="flex flex-col gap-3 rounded-2xl border border-[#E8DECB] bg-[#FDFCFB] p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="font-semibold text-sm text-[#0F172A]">
                          {pickLocalized(
                            b.language as unknown as Record<string, unknown>,
                            "name",
                            locale
                          )}{" "}
                          • {t.levels[b.level as keyof typeof t.levels]}
                        </p>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600" dir="ltr">
                          <Calendar className="h-3.5 w-3.5 text-[#6D28D9]" />
                          {formatMoroccoDate(b.slot.startTime, locale)} •{" "}
                          {formatMoroccoTime(b.slot.startTime, locale)} (Africa/Casablanca)
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            b.status === "APPROVED"
                              ? "bg-emerald-100 text-emerald-800"
                              : b.status === "PENDING"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {
                            t.booking.status[
                              b.status as keyof typeof t.booking.status
                            ]
                          }
                        </span>
                        {b.status === "APPROVED" && b.meetingLink && (
                          <a
                            href={b.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#6D28D9] px-4 py-1.5 text-xs font-semibold text-white"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            {t.booking.joinMeeting}
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "quizzes" && (
            <div className="rounded-3xl border border-[#E8DECB] bg-white p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-[#0F172A]">
                {t.dashboard.quizzes}
              </h2>
              {quizAttempts.length === 0 ? (
                <p className="text-sm text-slate-600">No quiz attempts yet.</p>
              ) : (
                <div className="space-y-3">
                  {quizAttempts.map((a) => (
                    <div
                      key={a.id}
                      className="flex items-center justify-between rounded-2xl border border-[#E8DECB] p-4"
                    >
                      <div>
                        <p className="font-semibold text-sm text-[#0F172A]">
                          {pickLocalized(
                            a.quiz as unknown as Record<string, unknown>,
                            "title",
                            locale
                          )}
                        </p>
                        <p className="text-xs text-slate-500">
                          {new Date(a.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          a.passed
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {a.score}% • {a.passed ? t.courses.passed : t.courses.tryAgain}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "certificates" && (
            <div className="rounded-3xl border border-[#E8DECB] bg-white p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-[#0F172A]">
                {t.dashboard.certificates}
              </h2>
              {certificates.length === 0 ? (
                <p className="text-sm text-slate-600">
                  Complete a course and pass its quiz to earn your official certificate.
                </p>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {certificates.map((cert) => (
                    <div
                      key={cert.id}
                      className="rounded-2xl border-2 border-[#C89B3C] bg-[#FDFCFB] p-5 flex items-center justify-between"
                    >
                      <div>
                        <p className="font-display text-lg font-bold text-[#0F172A]">
                          {cert.courseTitle}
                        </p>
                        <p className="text-xs font-mono text-[#6D28D9]">
                          {cert.referenceCode}
                        </p>
                      </div>
                      <Link
                        href={`/certificates/${cert.referenceCode}`}
                        className="rounded-full bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6D28D9]"
                      >
                        {t.courses.viewCert}
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "notifications" && (
            <div className="rounded-3xl border border-[#E8DECB] bg-white p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-[#0F172A]">
                  {t.dashboard.notifications}
                </h2>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6D28D9] hover:underline cursor-pointer"
                  >
                    <CheckCheck className="h-4 w-4" />
                    {t.dashboard.markAllRead}
                  </button>
                )}
              </div>
              {notifications.length === 0 ? (
                <p className="text-sm text-slate-600">No notifications yet.</p>
              ) : (
                <div className="space-y-3">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`rounded-2xl border p-4 ${
                        n.isRead
                          ? "border-[#E8DECB] bg-[#FDFCFB]"
                          : "border-[#6D28D9]/40 bg-[#6D28D9]/5"
                      }`}
                    >
                      <p className="font-semibold text-sm text-[#0F172A]">
                        {pickLocalized(
                          n as unknown as Record<string, unknown>,
                          "title",
                          locale
                        )}
                      </p>
                      <p className="mt-1 text-xs text-slate-600">
                        {pickLocalized(
                          n as unknown as Record<string, unknown>,
                          "message",
                          locale
                        )}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "profile" && (
            <form
              onSubmit={handleSaveProfile}
              className="max-w-lg rounded-3xl border border-[#E8DECB] bg-white p-6 space-y-4"
            >
              <h2 className="font-display text-xl font-bold text-[#0F172A]">
                {t.dashboard.profile}
              </h2>
              {profileMsg && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800">
                  {profileMsg}
                </div>
              )}
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  {t.auth.fullName}
                </label>
                <input
                  type="text"
                  required
                  value={profileForm.fullName}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, fullName: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E8DECB] px-4 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  {t.auth.phone}
                </label>
                <input
                  type="text"
                  value={profileForm.phone}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, phone: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E8DECB] px-4 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  {t.auth.preferredLang}
                </label>
                <select
                  value={profileForm.preferredLang}
                  onChange={(e) =>
                    setProfileForm({
                      ...profileForm,
                      preferredLang: e.target.value as Locale,
                    })
                  }
                  className="w-full rounded-xl border border-[#E8DECB] px-4 py-2 text-sm"
                >
                  <option value="fr">Français</option>
                  <option value="en">English</option>
                  <option value="ar">العربية</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  New Password (optional)
                </label>
                <input
                  type="password"
                  minLength={6}
                  value={profileForm.newPassword}
                  onChange={(e) =>
                    setProfileForm({
                      ...profileForm,
                      newPassword: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-[#E8DECB] px-4 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={savingProfile}
                className="rounded-full bg-[#0F172A] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#6D28D9] cursor-pointer"
              >
                {savingProfile ? t.common.loading : t.dashboard.saveProfile}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
