"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Lock,
  PlayCircle,
  Video,
} from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { pickLocalized } from "@/lib/i18n";

interface LessonData {
  id: string;
  playlistName: string;
  orderIndex: number;
  titleEn: string;
  titleFr: string;
  titleAr: string;
  descriptionEn: string;
  descriptionFr: string;
  descriptionAr: string;
  videoUrl: string;
  durationMinutes: number;
  documentUrl: string | null;
  documentName: string | null;
  exerciseTextEn: string | null;
  exerciseTextFr: string | null;
  exerciseTextAr: string | null;
  isFreePreview: boolean;
  isFree?: boolean;
  priceMad?: number;
}

interface QuizQuestionData {
  id: string;
  orderIndex: number;
  questionEn: string;
  questionFr: string;
  questionAr: string;
  optionsJson: string;
}

interface QuizData {
  id: string;
  titleEn: string;
  titleFr: string;
  titleAr: string;
  descriptionEn: string;
  descriptionFr: string;
  descriptionAr: string;
  passingScore: number;
  questions: QuizQuestionData[];
}

interface CourseData {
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
  enrollmentEnabled?: boolean;
  requiredCompletionPct: number;
  requiredQuizScore: number;
  lessons: LessonData[];
  quizzes: QuizData[];
}

interface ProgressRecord {
  lessonId: string;
  lastPositionSeconds: number;
  completed: boolean;
  exerciseCompleted: boolean;
}

interface EnrollmentRecord {
  courseId: string;
  status: string;
  paymentStatus: string;
}

function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtube.com")) {
      const v = u.searchParams.get("v");
      if (v) return `https://www.youtube.com/embed/${v}`;
    }
    if (u.hostname.includes("youtu.be")) {
      const id = u.pathname.replace("/", "");
      if (id) return `https://www.youtube.com/embed/${id}`;
    }
  } catch {
    return null;
  }
  return null;
}

export function LanguageProgramClient({
  language,
  courses,
  initialLevel,
  isLoggedIn,
  isAdmin,
  enrollments,
  initialProgress,
  certificates,
  passedQuizIds,
  paymentInstructions,
}: {
  language: Record<string, unknown>;
  courses: CourseData[];
  initialLevel?: string;
  isLoggedIn: boolean;
  isAdmin: boolean;
  enrollments: EnrollmentRecord[];
  initialProgress: ProgressRecord[];
  certificates: Array<{ courseId: string; referenceCode: string }>;
  passedQuizIds: string[];
  paymentInstructions: Record<string, unknown>;
}) {
  const { locale, t } = useLanguage();
  const router = useRouter();
  const [selectedLevel, setSelectedLevel] = useState<string>(
    initialLevel && ["BEGINNER", "INTERMEDIATE", "ADVANCED"].includes(initialLevel)
      ? initialLevel
      : courses[0]?.level || "BEGINNER"
  );

  const activeCourse =
    courses.find((c) => c.level === selectedLevel) || courses[0];

  const [progressMap, setProgressMap] = useState<Record<string, ProgressRecord>>(() => {
    const map: Record<string, ProgressRecord> = {};
    for (const p of initialProgress) map[p.lessonId] = p;
    return map;
  });

  const [activeLessonId, setActiveLessonId] = useState<string | null>(
    activeCourse?.lessons[0]?.id || null
  );
  const [enrolling, setEnrolling] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [certResult, setCertResult] = useState<{
    courseId: string;
    referenceCode: string;
  } | null>(
    certificates.find((c) => c.courseId === activeCourse?.id) || null
  );

  // Quiz state
  const [activeQuiz, setActiveQuiz] = useState<QuizData | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizResult, setQuizResult] = useState<{
    score: number;
    passed: boolean;
    correctCount: number;
    total: number;
  } | null>(null);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lastSavedSecRef = useRef<number>(0);

  useEffect(() => {
    if (activeCourse) {
      setActiveLessonId(activeCourse.lessons[0]?.id || null);
      setActiveQuiz(null);
      setQuizResult(null);
      setCertResult(
        certificates.find((c) => c.courseId === activeCourse.id) || null
      );
    }
  }, [selectedLevel, activeCourse, certificates]);

  if (!activeCourse) {
    return (
      <main className="flex-1 py-16 text-center text-slate-600">
        No courses configured for this language yet.
      </main>
    );
  }

  const enrollment = enrollments.find((e) => e.courseId === activeCourse.id);
  const isCourseFree = activeCourse.isFree || activeCourse.priceMad <= 0;
  const hasFullAccess =
    isAdmin ||
    Boolean(
      enrollment &&
        enrollment.status === "ACTIVE" &&
        (isCourseFree ||
          enrollment.paymentStatus === "PAID" ||
          enrollment.paymentStatus === "WAIVED" ||
          enrollment.paymentStatus === "FREE")
    );

  const activeLesson =
    activeCourse.lessons.find((l) => l.id === activeLessonId) ||
    activeCourse.lessons[0] ||
    null;

  const canWatchActiveLesson =
    hasFullAccess ||
    Boolean(activeLesson?.isFreePreview) ||
    Boolean(activeLesson?.isFree);

  const completedCount = activeCourse.lessons.filter(
    (l) => progressMap[l.id]?.completed
  ).length;
  const totalLessons = activeCourse.lessons.length;
  const progressPct =
    totalLessons === 0 ? 0 : Math.round((completedCount / totalLessons) * 100);

  const objectives = pickLocalized(language, "objectives", locale)
    .split("\n")
    .filter((o) => o.trim().length > 0);

  // Group lessons by playlistName
  const playlists = activeCourse.lessons.reduce<Record<string, LessonData[]>>(
    (acc, lesson) => {
      const key = lesson.playlistName || "Lessons";
      if (!acc[key]) acc[key] = [];
      acc[key].push(lesson);
      return acc;
    },
    {}
  );

  const handleEnroll = async () => {
    if (!isLoggedIn) {
      router.push("/login");
      return;
    }
    setEnrolling(true);
    setStatusMsg("");
    try {
      const res = await fetch(`/api/courses/${activeCourse.id}/enroll`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg(data.error || "Enrollment failed");
      } else {
        setStatusMsg(
          isCourseFree
            ? "Enrolled! Full access unlocked."
            : "Enrollment requested! See payment instructions below or contact Sofia."
        );
        router.refresh();
      }
    } finally {
      setEnrolling(false);
    }
  };

  const saveLessonProgress = async (
    lessonId: string,
    payload: {
      lastPositionSeconds?: number;
      completed?: boolean;
      exerciseCompleted?: boolean;
    }
  ) => {
    if (!isLoggedIn) return;
    const res = await fetch(`/api/lessons/${lessonId}/progress`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const { progress } = await res.json();
      setProgressMap((prev) => ({ ...prev, [lessonId]: progress }));
    }
  };

  const handleQuizSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeQuiz) return;
    setSubmittingQuiz(true);
    try {
      const answers = activeQuiz.questions.map((_, idx) => quizAnswers[idx] ?? 0);
      const res = await fetch(`/api/quizzes/${activeQuiz.id}/attempt`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg(data.error || "Failed to submit quiz");
      } else {
        setQuizResult({
          score: data.score,
          passed: data.passed,
          correctCount: data.correctCount,
          total: data.total,
        });
        router.refresh();
      }
    } finally {
      setSubmittingQuiz(false);
    }
  };

  const handleGenerateCertificate = async () => {
    setStatusMsg("");
    const res = await fetch("/api/certificates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId: activeCourse.id }),
    });
    const data = await res.json();
    if (!res.ok) {
      setStatusMsg(data.error || "Not eligible yet.");
    } else {
      setCertResult({
        courseId: activeCourse.id,
        referenceCode: data.certificate.referenceCode,
      });
      router.refresh();
    }
  };

  const ytEmbed = activeLesson ? getYouTubeEmbedUrl(activeLesson.videoUrl) : null;

  return (
    <main className="flex-1 bg-[#FDFCFB]">
      {/* Language Header */}
      <section className="bg-gradient-to-r from-[#0F172A] via-[#1B1445] to-[#0F172A] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-3">
              <span className="inline-block rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-[#E5C675]">
                SOFIA LANGUAGES
              </span>
              <h1 className="font-display text-3xl font-bold sm:text-4xl">
                {pickLocalized(language, "name", locale)}
              </h1>
              <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
                {pickLocalized(language, "description", locale)}
              </p>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/5 p-5 backdrop-blur-sm lg:w-96">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#E5C675]">
                {t.courses.objectives}
              </h2>
              <ul className="mt-3 space-y-2 text-xs text-slate-200">
                {objectives.map((obj, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C89B3C]" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Level Tabs */}
          <div className="mt-8 flex flex-wrap gap-2">
            {["BEGINNER", "INTERMEDIATE", "ADVANCED"].map((lvl) => {
              const exists = courses.some((c) => c.level === lvl);
              if (!exists) return null;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSelectedLevel(lvl)}
                  className={`rounded-full px-5 py-2 text-xs font-bold transition cursor-pointer ${
                    selectedLevel === lvl
                      ? "bg-[#C89B3C] text-[#0F172A]"
                      : "bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  {t.levels[lvl as keyof typeof t.levels]}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Active Course Workspace */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {statusMsg && (
          <div className="mb-6 rounded-2xl border border-[#6D28D9]/30 bg-[#6D28D9]/10 px-4 py-3 text-sm font-medium text-[#5B21B6]">
            {statusMsg}
          </div>
        )}

        {/* Course Banner & Enrollment / Progress */}
        <div className="mb-8 rounded-3xl border border-[#E8DECB] bg-[#F5EFE6] p-6 sm:p-8 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display text-2xl font-bold text-[#0F172A]">
              {pickLocalized(activeCourse as unknown as Record<string, unknown>, "title", locale)}
            </h2>
            <p className="text-sm text-slate-600">
              {pickLocalized(activeCourse as unknown as Record<string, unknown>, "description", locale)}
            </p>
            {hasFullAccess && (
              <div className="pt-2 max-w-md">
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>{t.courses.progress}</span>
                  <span>
                    {completedCount}/{totalLessons} ({progressPct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-white">
                  <div
                    className="h-full rounded-full bg-[#6D28D9] transition-all"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!enrollment && !isAdmin ? (
              activeCourse.enrollmentEnabled === false ? (
                <span className="rounded-full bg-slate-200 px-5 py-2.5 text-xs font-bold text-slate-600">
                  Enrollment Paused
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleEnroll}
                  disabled={enrolling}
                  className="rounded-full bg-[#6D28D9] px-6 py-3 text-sm font-bold text-white shadow transition hover:bg-[#5B21B6] cursor-pointer"
                >
                  {isCourseFree
                    ? `${t.courses.enrollFree} (FREE)`
                    : `${t.courses.enrollNow} (${
                        activeCourse.promoPriceMad ?? activeCourse.priceMad
                      } ${t.courses.mad})`}
                </button>
              )
            ) : enrollment && !hasFullAccess ? (
              <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900 max-w-sm">
                <p className="font-bold">Payment Pending Verification</p>
                <p className="mt-1">
                  {pickLocalized(paymentInstructions, "paymentInstructions", locale)}
                </p>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                {certResult ? (
                  <Link
                    href={`/certificates/${certResult.referenceCode}`}
                    className="inline-flex items-center gap-2 rounded-full bg-[#C89B3C] px-5 py-2.5 text-xs font-bold text-[#0F172A]"
                  >
                    <Award className="h-4 w-4" />
                    {t.courses.viewCert}
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={handleGenerateCertificate}
                    className="inline-flex items-center gap-2 rounded-full border border-[#0F172A] px-4 py-2.5 text-xs font-semibold text-[#0F172A] hover:bg-[#0F172A] hover:text-white transition cursor-pointer"
                  >
                    <Award className="h-4 w-4" />
                    {t.courses.generateCert}
                  </button>
                )}
              </div>
            )}

            <Link
              href={`/live-lessons?lang=${language.slug}&level=${selectedLevel}`}
              className="inline-flex items-center gap-2 rounded-full bg-[#0F172A] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#1E293B]"
            >
              <Video className="h-4 w-4 text-[#E5C675]" />
              {t.courses.liveOptions}
            </Link>
          </div>
        </div>

        {/* Main Learning Grid: Video/Quiz Stage + Playlist Sidebar */}
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left / Main Stage */}
          <div className="space-y-6 lg:col-span-8">
            {activeQuiz ? (
              <div className="rounded-3xl border border-[#E8DECB] bg-white p-6 sm:p-8 shadow-sm">
                <div className="flex items-center justify-between border-b border-[#F5EFE6] pb-4">
                  <div>
                    <h3 className="font-display text-2xl font-bold text-[#0F172A]">
                      {pickLocalized(activeQuiz as unknown as Record<string, unknown>, "title", locale)}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Passing score: {activeQuiz.passingScore}%
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveQuiz(null)}
                    className="text-xs font-semibold text-[#6D28D9] hover:underline cursor-pointer"
                  >
                    ← {t.courses.recordedLessons}
                  </button>
                </div>

                {quizResult ? (
                  <div className="mt-6 rounded-2xl border border-[#E8DECB] bg-[#F5EFE6] p-6 text-center space-y-3">
                    <p className="text-3xl font-bold text-[#0F172A]">
                      {quizResult.score}%
                    </p>
                    <p
                      className={`text-sm font-bold ${
                        quizResult.passed ? "text-emerald-700" : "text-amber-700"
                      }`}
                    >
                      {quizResult.passed ? t.courses.passed : t.courses.tryAgain} (
                      {quizResult.correctCount}/{quizResult.total})
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setQuizResult(null);
                        setQuizAnswers({});
                      }}
                      className="rounded-full bg-[#0F172A] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
                    >
                      {t.courses.tryAgain}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleQuizSubmit} className="mt-6 space-y-6">
                    {activeQuiz.questions.map((q, qIdx) => {
                      const options = JSON.parse(q.optionsJson) as Array<{
                        en: string;
                        fr: string;
                        ar: string;
                      }>;
                      return (
                        <div
                          key={q.id}
                          className="rounded-2xl border border-[#E8DECB] p-4 space-y-3"
                        >
                          <p className="font-semibold text-sm text-[#0F172A]">
                            {qIdx + 1}.{" "}
                            {pickLocalized(q as unknown as Record<string, unknown>, "question", locale)}
                          </p>
                          <div className="space-y-2">
                            {options.map((opt, optIdx) => (
                              <label
                                key={optIdx}
                                className="flex items-center gap-3 rounded-xl border border-transparent bg-[#F5EFE6]/60 px-3 py-2 text-sm cursor-pointer hover:border-[#6D28D9]/40"
                              >
                                <input
                                  type="radio"
                                  name={`q-${q.id}`}
                                  required
                                  checked={quizAnswers[qIdx] === optIdx}
                                  onChange={() =>
                                    setQuizAnswers((prev) => ({
                                      ...prev,
                                      [qIdx]: optIdx,
                                    }))
                                  }
                                />
                                <span>{opt[locale] || opt.en}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                    <button
                      type="submit"
                      disabled={submittingQuiz}
                      className="rounded-full bg-[#6D28D9] px-6 py-3 text-sm font-bold text-white hover:bg-[#5B21B6] cursor-pointer"
                    >
                      {submittingQuiz ? t.common.loading : t.courses.submitQuiz}
                    </button>
                  </form>
                )}
              </div>
            ) : activeLesson ? (
              <div className="rounded-3xl border border-[#E8DECB] bg-white overflow-hidden shadow-sm">
                {canWatchActiveLesson ? (
                  <div className="bg-black aspect-video w-full">
                    {ytEmbed ? (
                      <iframe
                        src={ytEmbed}
                        className="h-full w-full"
                        allowFullScreen
                        title={activeLesson.titleEn}
                      />
                    ) : (
                      <video
                        ref={videoRef}
                        key={activeLesson.id}
                        src={activeLesson.videoUrl}
                        controls
                        className="h-full w-full"
                        onLoadedMetadata={(e) => {
                          const saved =
                            progressMap[activeLesson.id]?.lastPositionSeconds || 0;
                          if (saved > 3 && e.currentTarget.duration > saved) {
                            e.currentTarget.currentTime = saved;
                          }
                        }}
                        onTimeUpdate={(e) => {
                          const sec = Math.floor(e.currentTarget.currentTime);
                          if (
                            isLoggedIn &&
                            Math.abs(sec - lastSavedSecRef.current) >= 10
                          ) {
                            lastSavedSecRef.current = sec;
                            void saveLessonProgress(activeLesson.id, {
                              lastPositionSeconds: sec,
                            });
                          }
                        }}
                        onEnded={() => {
                          if (isLoggedIn) {
                            void saveLessonProgress(activeLesson.id, {
                              completed: true,
                              lastPositionSeconds: 0,
                            });
                          }
                        }}
                      />
                    )}
                  </div>
                ) : (
                  <div className="flex aspect-video w-full flex-col items-center justify-center bg-[#0F172A] p-8 text-center text-white">
                    <Lock className="h-10 w-10 text-[#E5C675]" />
                    <p className="mt-3 max-w-md text-sm text-slate-300">
                      {t.courses.lockedMsg}
                    </p>
                  </div>
                )}

                <div className="p-6 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold text-[#6D28D9]">
                        {activeLesson.playlistName}
                      </p>
                      <h3 className="mt-1 font-display text-2xl font-bold text-[#0F172A]">
                        {pickLocalized(activeLesson as unknown as Record<string, unknown>, "title", locale)}
                      </h3>
                    </div>

                    {canWatchActiveLesson && isLoggedIn && (
                      <button
                        type="button"
                        onClick={() =>
                          saveLessonProgress(activeLesson.id, {
                            completed: !progressMap[activeLesson.id]?.completed,
                          })
                        }
                        className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold cursor-pointer ${
                          progressMap[activeLesson.id]?.completed
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-[#0F172A] text-white hover:bg-[#6D28D9]"
                        }`}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        {progressMap[activeLesson.id]?.completed
                          ? t.courses.completed
                          : t.courses.markComplete}
                      </button>
                    )}
                  </div>

                  <p className="text-sm leading-relaxed text-slate-600">
                    {pickLocalized(activeLesson as unknown as Record<string, unknown>, "description", locale)}
                  </p>

                  {/* Downloadable Resources */}
                  {canWatchActiveLesson && activeLesson.documentUrl && (
                    <div className="rounded-2xl border border-[#E8DECB] bg-[#F5EFE6]/70 p-4 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 text-sm font-medium text-[#0F172A]">
                        <BookOpen className="h-5 w-5 text-[#6D28D9]" />
                        <span>
                          {activeLesson.documentName || t.courses.resources}
                        </span>
                      </div>
                      <a
                        href={activeLesson.documentUrl}
                        download
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6D28D9]"
                      >
                        <Download className="h-3.5 w-3.5" />
                        {t.courses.downloadResource}
                      </a>
                    </div>
                  )}

                  {/* Post-Lesson Exercise */}
                  {canWatchActiveLesson &&
                    pickLocalized(
                      activeLesson as unknown as Record<string, unknown>,
                      "exerciseText",
                      locale
                    ) && (
                      <div className="rounded-2xl border border-[#E8DECB] bg-[#FDFCFB] p-5 space-y-3">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-bold text-[#0F172A]">
                            {t.courses.exercises}
                          </h4>
                          {isLoggedIn && (
                            <button
                              type="button"
                              onClick={() =>
                                saveLessonProgress(activeLesson.id, {
                                  exerciseCompleted:
                                    !progressMap[activeLesson.id]
                                      ?.exerciseCompleted,
                                })
                              }
                              className={`text-xs font-semibold cursor-pointer ${
                                progressMap[activeLesson.id]?.exerciseCompleted
                                  ? "text-emerald-700"
                                  : "text-[#6D28D9] hover:underline"
                              }`}
                            >
                              {progressMap[activeLesson.id]?.exerciseCompleted
                                ? `✓ ${t.courses.completed}`
                                : t.courses.markComplete}
                            </button>
                          )}
                        </div>
                        <p className="text-sm leading-relaxed text-slate-600">
                          {pickLocalized(
                            activeLesson as unknown as Record<string, unknown>,
                            "exerciseText",
                            locale
                          )}
                        </p>
                      </div>
                    )}
                </div>
              </div>
            ) : null}
          </div>

          {/* Right Sidebar: Playlists & Quizzes */}
          <div className="space-y-6 lg:col-span-4">
            <div className="rounded-3xl border border-[#E8DECB] bg-white p-5 shadow-sm">
              <h3 className="font-display text-lg font-bold text-[#0F172A] mb-4">
                {t.courses.recordedLessons}
              </h3>
              <div className="space-y-4">
                {Object.entries(playlists).map(([playlist, items]) => (
                  <div key={playlist} className="space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      {playlist}
                    </p>
                    {items.map((lesson) => {
                      const isActive =
                        !activeQuiz && activeLesson?.id === lesson.id;
                      const isDone = progressMap[lesson.id]?.completed;
                      const locked =
                        !hasFullAccess &&
                        !lesson.isFreePreview &&
                        !lesson.isFree;
                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={() => {
                            setActiveQuiz(null);
                            setActiveLessonId(lesson.id);
                          }}
                          className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-3 text-start text-xs transition cursor-pointer ${
                            isActive
                              ? "border-[#6D28D9] bg-[#6D28D9]/10 font-semibold text-[#0F172A]"
                              : "border-[#F5EFE6] bg-[#FDFCFB] text-slate-700 hover:bg-[#F5EFE6]"
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            {locked ? (
                              <Lock className="h-4 w-4 shrink-0 text-slate-400" />
                            ) : isDone ? (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                            ) : (
                              <PlayCircle className="h-4 w-4 shrink-0 text-[#6D28D9]" />
                            )}
                            <span>
                              {pickLocalized(
                                lesson as unknown as Record<string, unknown>,
                                "title",
                                locale
                              )}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {lesson.isFree || lesson.isFreePreview ? (
                              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                                {t.courses.free}
                              </span>
                            ) : (lesson.priceMad ?? 0) > 0 ? (
                              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                                {lesson.priceMad} {t.courses.mad}
                              </span>
                            ) : null}
                            <span className="text-[11px] text-slate-400">
                              {lesson.durationMinutes}m
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>

            {/* Course Quizzes */}
            {activeCourse.quizzes.length > 0 && (
              <div className="rounded-3xl border border-[#E8DECB] bg-white p-5 shadow-sm">
                <h3 className="font-display text-lg font-bold text-[#0F172A] mb-3">
                  {t.courses.quizzes}
                </h3>
                <div className="space-y-2">
                  {activeCourse.quizzes.map((quiz) => {
                    const passed = passedQuizIds.includes(quiz.id);
                    return (
                      <button
                        key={quiz.id}
                        type="button"
                        onClick={() => {
                          setActiveQuiz(quiz);
                          setQuizResult(null);
                          setQuizAnswers({});
                        }}
                        className="flex w-full items-center justify-between rounded-2xl border border-[#E8DECB] bg-[#F5EFE6]/60 p-3 text-start text-xs font-semibold text-[#0F172A] hover:border-[#6D28D9] cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          <ClipboardCheck className="h-4 w-4 text-[#6D28D9]" />
                          {pickLocalized(
                            quiz as unknown as Record<string, unknown>,
                            "title",
                            locale
                          )}
                        </span>
                        {passed ? (
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] text-emerald-800">
                            {t.courses.passed}
                          </span>
                        ) : (
                          <span className="text-[#6D28D9]">
                            {t.courses.takeQuiz}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
