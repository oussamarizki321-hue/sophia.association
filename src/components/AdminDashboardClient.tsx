"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  BarChart3,
  BookOpen,
  Calendar,
  ClipboardCheck,
  FileText,
  Megaphone,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
  Video,
} from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { formatMoroccoDate, formatMoroccoTime } from "@/lib/timezone";

interface OverviewData {
  stats: {
    totalStudents: number;
    activeStudents: number;
    totalCourses: number;
    upcomingLiveLessons: number;
    pendingBookings: number;
    totalCertificates: number;
    totalQuizAttempts: number;
  };
  students: Array<{
    id: string;
    fullName: string;
    email: string;
    phone: string | null;
    preferredLang: string;
    isActive: boolean;
    createdAt: string;
    enrollments: Array<{
      id: string;
      courseId: string;
      paymentStatus: string;
      status: string;
      course: { id: string; titleEn: string; titleFr: string };
    }>;
    _count: {
      lessonProgress: number;
      quizAttempts: number;
      bookings: number;
      certificates: number;
    };
  }>;
  languages: Array<{ id: string; slug: string; nameEn: string; nameFr: string }>;
  courses: Array<{
    id: string;
    languageId: string;
    level: string;
    titleEn: string;
    titleFr: string;
    titleAr: string;
    priceMad: number;
    promoPriceMad: number | null;
    isFree: boolean;
    isPublished: boolean;
    language: { nameEn: string };
    _count: { lessons: number; enrollments: number; quizzes: number };
  }>;
  lessons: Array<{
    id: string;
    courseId: string;
    playlistName: string;
    orderIndex: number;
    titleEn: string;
    videoUrl: string;
    documentUrl: string | null;
    isPublished: boolean;
    isFreePreview: boolean;
    course: { titleEn: string; language: { nameEn: string } };
  }>;
  slots: Array<{
    id: string;
    startTime: string;
    endTime: string;
    priceMad: number;
    isAvailable: boolean;
    notes: string | null;
    language: { nameEn: string } | null;
    booking: { student: { fullName: string } } | null;
  }>;
  bookings: Array<{
    id: string;
    level: string;
    status: string;
    meetingLink: string | null;
    studentNotes: string | null;
    teacherNotes: string | null;
    paymentStatus: string;
    student: { fullName: string; email: string; phone: string | null };
    slot: { startTime: string; endTime: string; priceMad: number };
    language: { nameEn: string };
  }>;
  quizzes: Array<{
    id: string;
    titleEn: string;
    passingScore: number;
    course: { titleEn: string };
    questions: Array<{ id: string }>;
    _count: { attempts: number };
  }>;
  settings: Record<string, unknown>;
  testimonials: Array<{
    id: string;
    studentName: string;
    roleOrCity: string;
    quoteEn: string;
    rating: number;
  }>;
  faqs: Array<{
    id: string;
    orderIndex: number;
    questionEn: string;
    answerEn: string;
  }>;
  contactMessages: Array<{
    id: string;
    name: string;
    email: string;
    phone: string | null;
    subject: string;
    message: string;
    createdAt: string;
  }>;
}

export function AdminDashboardClient() {
  const { locale, t } = useLanguage();
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<
    | "overview"
    | "students"
    | "courses"
    | "lessons"
    | "live"
    | "quizzes"
    | "content"
    | "reports"
  >("overview");
  const [toast, setToast] = useState("");
  const [studentSearch, setStudentSearch] = useState("");

  // Forms state
  const [newCourse, setNewCourse] = useState({
    languageId: "",
    level: "BEGINNER",
    titleEn: "",
    titleFr: "",
    titleAr: "",
    descriptionEn: "",
    descriptionFr: "",
    descriptionAr: "",
    priceMad: 0,
    isFree: true,
  });

  const [newLesson, setNewLesson] = useState({
    courseId: "",
    playlistName: "Module 1",
    orderIndex: 1,
    titleEn: "",
    titleFr: "",
    titleAr: "",
    descriptionEn: "",
    descriptionFr: "",
    descriptionAr: "",
    videoUrl: "",
    durationMinutes: 15,
    documentUrl: "",
    documentName: "",
    exerciseTextEn: "",
    isFreePreview: false,
  });

  const [newSlot, setNewSlot] = useState({
    languageId: "",
    dateStr: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    timeStr: "10:00",
    durationMinutes: 60,
    priceMad: 150,
    notes: "1-on-1 Live Coaching",
  });

  const [meetingLinks, setMeetingLinks] = useState<Record<string, string>>({});

  const [newQuiz, setNewQuiz] = useState({
    courseId: "",
    titleEn: "",
    titleFr: "",
    titleAr: "",
    passingScore: 70,
    questionEn: "",
    questionFr: "",
    questionAr: "",
    opt1: "",
    opt2: "",
    opt3: "",
    correctIndex: 0,
  });

  const [settingsForm, setSettingsForm] = useState<Record<string, unknown>>({});

  const [newTestimonial, setNewTestimonial] = useState({
    studentName: "",
    roleOrCity: "",
    quoteEn: "",
    quoteFr: "",
    quoteAr: "",
    rating: 5,
  });

  const [newFaq, setNewFaq] = useState({
    orderIndex: 1,
    questionEn: "",
    questionFr: "",
    questionAr: "",
    answerEn: "",
    answerFr: "",
    answerAr: "",
  });

  const [announcement, setAnnouncement] = useState({
    titleEn: "",
    titleFr: "",
    titleAr: "",
    messageEn: "",
    messageFr: "",
    messageAr: "",
  });

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4000);
  };

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/overview");
      if (res.ok) {
        const json: OverviewData = await res.json();
        setData(json);
        setSettingsForm(json.settings || {});
        if (json.languages[0] && !newCourse.languageId) {
          setNewCourse((prev) => ({ ...prev, languageId: json.languages[0].id }));
        }
        if (json.courses[0] && !newLesson.courseId) {
          setNewLesson((prev) => ({ ...prev, courseId: json.courses[0].id }));
          setNewQuiz((prev) => ({ ...prev, courseId: json.courses[0].id }));
        }
      }
    } finally {
      setLoading(false);
    }
  }, [newCourse.languageId, newLesson.courseId]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  if (loading || !data) {
    return (
      <div className="flex-1 py-20 text-center text-slate-600">
        {t.common.loading}
      </div>
    );
  }

  const handleToggleStudentActive = async (id: string, isActive: boolean) => {
    await fetch(`/api/admin/students/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !isActive }),
    });
    notify("Student status updated");
    void loadOverview();
  };

  const handleMarkEnrollmentPaid = async (studentId: string, courseId: string) => {
    await fetch(`/api/admin/students/${studentId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        enrollmentAction: { courseId, paymentStatus: "PAID", status: "ACTIVE" },
      }),
    });
    notify("Enrollment marked as PAID");
    void loadOverview();
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...newCourse,
        priceMad: Number(newCourse.priceMad),
      }),
    });
    if (res.ok) {
      notify("Course created!");
      setNewCourse({
        ...newCourse,
        titleEn: "",
        titleFr: "",
        titleAr: "",
        descriptionEn: "",
        descriptionFr: "",
        descriptionAr: "",
      });
      void loadOverview();
    }
  };

  const handleDeleteCourse = async (id: string) => {
    await fetch(`/api/admin/courses/${id}`, { method: "DELETE" });
    notify("Course deleted");
    void loadOverview();
  };

  const handleUpdateCoursePrice = async (id: string, priceMad: number, isFree: boolean) => {
    await fetch(`/api/admin/courses/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ priceMad, isFree }),
    });
    notify("Course pricing updated");
    void loadOverview();
  };

  const handleUploadFile = async (
    file: File,
    target: "video" | "doc"
  ) => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    if (res.ok) {
      const json = await res.json();
      if (target === "video") {
        setNewLesson((prev) => ({ ...prev, videoUrl: json.url }));
      } else {
        setNewLesson((prev) => ({
          ...prev,
          documentUrl: json.url,
          documentName: json.name,
        }));
      }
      notify(`Uploaded ${json.name}`);
    }
  };

  const handleCreateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/lessons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...newLesson,
        orderIndex: Number(newLesson.orderIndex),
        durationMinutes: Number(newLesson.durationMinutes),
      }),
    });
    if (res.ok) {
      notify("Recorded lesson added!");
      setNewLesson({
        ...newLesson,
        titleEn: "",
        titleFr: "",
        titleAr: "",
        descriptionEn: "",
        descriptionFr: "",
        descriptionAr: "",
        videoUrl: "",
        documentUrl: "",
        documentName: "",
        exerciseTextEn: "",
      });
      void loadOverview();
    }
  };

  const handleDeleteLesson = async (id: string) => {
    await fetch(`/api/admin/lessons/${id}`, { method: "DELETE" });
    notify("Lesson deleted");
    void loadOverview();
  };

  const handleCreateSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/slots", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...newSlot,
        languageId: newSlot.languageId || null,
        durationMinutes: Number(newSlot.durationMinutes),
        priceMad: Number(newSlot.priceMad),
      }),
    });
    if (res.ok) {
      notify("Availability slot created (Africa/Casablanca)");
      void loadOverview();
    }
  };

  const handleBookingAction = async (
    bookingId: string,
    status: "APPROVED" | "REJECTED" | "CANCELLED"
  ) => {
    const meetingLink = meetingLinks[bookingId];
    await fetch(`/api/admin/bookings/${bookingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        ...(meetingLink ? { meetingLink } : {}),
      }),
    });
    notify(`Booking ${status.toLowerCase()}`);
    void loadOverview();
  };

  const handleCreateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/quizzes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        courseId: newQuiz.courseId,
        titleEn: newQuiz.titleEn,
        titleFr: newQuiz.titleFr || newQuiz.titleEn,
        titleAr: newQuiz.titleAr || newQuiz.titleEn,
        passingScore: Number(newQuiz.passingScore),
        questions: [
          {
            questionEn: newQuiz.questionEn,
            questionFr: newQuiz.questionFr || newQuiz.questionEn,
            questionAr: newQuiz.questionAr || newQuiz.questionEn,
            options: [
              { en: newQuiz.opt1, fr: newQuiz.opt1, ar: newQuiz.opt1 },
              { en: newQuiz.opt2, fr: newQuiz.opt2, ar: newQuiz.opt2 },
              { en: newQuiz.opt3, fr: newQuiz.opt3, ar: newQuiz.opt3 },
            ],
            correctIndex: Number(newQuiz.correctIndex),
          },
        ],
      }),
    });
    if (res.ok) {
      notify("Quiz created!");
      setNewQuiz({
        ...newQuiz,
        titleEn: "",
        titleFr: "",
        titleAr: "",
        questionEn: "",
        questionFr: "",
        questionAr: "",
        opt1: "",
        opt2: "",
        opt3: "",
      });
      void loadOverview();
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settingsForm),
    });
    if (res.ok) notify("Site settings saved!");
  };

  const handleAddTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/testimonials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newTestimonial),
    });
    if (res.ok) {
      notify("Testimonial added");
      setNewTestimonial({
        studentName: "",
        roleOrCity: "",
        quoteEn: "",
        quoteFr: "",
        quoteAr: "",
        rating: 5,
      });
      void loadOverview();
    }
  };

  const handleAddFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/faqs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...newFaq,
        orderIndex: Number(newFaq.orderIndex),
      }),
    });
    if (res.ok) {
      notify("FAQ added");
      setNewFaq({
        orderIndex: 1,
        questionEn: "",
        questionFr: "",
        questionAr: "",
        answerEn: "",
        answerFr: "",
        answerAr: "",
      });
      void loadOverview();
    }
  };

  const handleSendAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/announcements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(announcement),
    });
    if (res.ok) {
      const json = await res.json();
      notify(`Announcement sent to ${json.count} students`);
      setAnnouncement({
        titleEn: "",
        titleFr: "",
        titleAr: "",
        messageEn: "",
        messageFr: "",
        messageAr: "",
      });
    }
  };

  const filteredStudents = data.students.filter(
    (s) =>
      s.fullName.toLowerCase().includes(studentSearch.toLowerCase()) ||
      s.email.toLowerCase().includes(studentSearch.toLowerCase())
  );

  const tabs = [
    { id: "overview", label: t.admin.overview, icon: ShieldCheck },
    { id: "students", label: t.admin.students, icon: Users },
    { id: "courses", label: t.admin.courses, icon: BookOpen },
    { id: "lessons", label: t.admin.lessons, icon: Video },
    { id: "live", label: t.admin.live, icon: Calendar },
    { id: "quizzes", label: t.admin.quizzes, icon: ClipboardCheck },
    { id: "content", label: t.admin.content, icon: Settings },
    { id: "reports", label: t.admin.reports, icon: BarChart3 },
  ] as const;

  return (
    <main className="flex-1 bg-[#F5EFE6]/60 py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-[#0F172A] p-6 text-white shadow-lg flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#E5C675]">
              SOFIA LANGUAGES • ADMIN
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold">
              {t.admin.title}
            </h1>
          </div>
          {toast && (
            <div className="rounded-full bg-[#C89B3C] px-4 py-1.5 text-xs font-bold text-[#0F172A]">
              {toast}
            </div>
          )}
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                tab === item.id
                  ? "bg-[#6D28D9] text-white shadow"
                  : "bg-white border border-[#E8DECB] text-[#0F172A] hover:bg-[#F5EFE6]"
              }`}
            >
              <item.icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          ))}
        </div>

        <div className="mt-6">
          {/* A. OVERVIEW */}
          {tab === "overview" && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {[
                  { label: "Total Students", val: data.stats.totalStudents },
                  { label: "Active Students", val: data.stats.activeStudents },
                  { label: "Total Courses", val: data.stats.totalCourses },
                  { label: "Upcoming Live", val: data.stats.upcomingLiveLessons },
                  { label: "Pending Bookings", val: data.stats.pendingBookings },
                ].map((kpi, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-[#E8DECB] bg-white p-5"
                  >
                    <p className="text-xs text-slate-500">{kpi.label}</p>
                    <p className="mt-2 text-3xl font-bold text-[#0F172A]">
                      {kpi.val}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-3xl border border-[#E8DECB] bg-white p-6">
                <h2 className="font-display text-xl font-bold text-[#0F172A] mb-4">
                  Recent Live Booking Requests
                </h2>
                <div className="space-y-3">
                  {data.bookings.slice(0, 5).map((b) => (
                    <div
                      key={b.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F5EFE6] p-3 text-sm"
                    >
                      <div>
                        <span className="font-bold">{b.student.fullName}</span>{" "}
                        • {b.language.nameEn} ({b.level})
                        <p className="text-xs text-slate-500" dir="ltr">
                          {formatMoroccoDate(b.slot.startTime, locale)}{" "}
                          {formatMoroccoTime(b.slot.startTime, locale)}
                        </p>
                      </div>
                      <span className="rounded-full bg-[#F5EFE6] px-3 py-1 text-xs font-bold">
                        {b.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* B. STUDENTS */}
          {tab === "students" && (
            <div className="rounded-3xl border border-[#E8DECB] bg-white p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-display text-xl font-bold text-[#0F172A]">
                  {t.admin.students} ({filteredStudents.length})
                </h2>
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder={t.common.search}
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    className="rounded-full border border-[#E8DECB] pl-9 pr-4 py-1.5 text-sm"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E8DECB] text-slate-500">
                      <th className="py-3">Name</th>
                      <th className="py-3">Email / Phone</th>
                      <th className="py-3">Progress</th>
                      <th className="py-3">Enrollments</th>
                      <th className="py-3">Status</th>
                      <th className="py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F5EFE6]">
                    {filteredStudents.map((s) => (
                      <tr key={s.id}>
                        <td className="py-3 font-semibold text-[#0F172A]">
                          {s.fullName}
                        </td>
                        <td className="py-3">
                          <div>{s.email}</div>
                          <div className="text-slate-400">{s.phone || "-"}</div>
                        </td>
                        <td className="py-3">
                          {s._count.lessonProgress} lessons •{" "}
                          {s._count.quizAttempts} quizzes •{" "}
                          {s._count.certificates} certs
                        </td>
                        <td className="py-3 space-y-1">
                          {s.enrollments.map((e) => (
                            <div key={e.id} className="flex items-center gap-2">
                              <span>{e.course.titleEn}</span>
                              <span className="rounded bg-[#F5EFE6] px-1.5 py-0.5 text-[10px]">
                                {e.paymentStatus}
                              </span>
                              {e.paymentStatus === "PENDING" && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleMarkEnrollmentPaid(s.id, e.courseId)
                                  }
                                  className="text-[10px] font-bold text-[#6D28D9] underline cursor-pointer"
                                >
                                  Mark Paid
                                </button>
                              )}
                            </div>
                          ))}
                        </td>
                        <td className="py-3">
                          <span
                            className={`rounded-full px-2.5 py-0.5 font-bold ${
                              s.isActive
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {s.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="py-3">
                          <button
                            type="button"
                            onClick={() =>
                              handleToggleStudentActive(s.id, s.isActive)
                            }
                            className="rounded-full border border-[#E8DECB] px-3 py-1 font-semibold hover:bg-[#F5EFE6] cursor-pointer"
                          >
                            {s.isActive ? "Deactivate" : "Activate"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* C. COURSES & PRICING */}
          {tab === "courses" && (
            <div className="grid gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleCreateCourse}
                className="rounded-3xl border border-[#E8DECB] bg-white p-6 space-y-3 lg:col-span-5"
              >
                <h2 className="font-display text-lg font-bold text-[#0F172A] flex items-center gap-2">
                  <Plus className="h-4 w-4 text-[#6D28D9]" /> Add New Course
                </h2>
                <select
                  value={newCourse.languageId}
                  onChange={(e) =>
                    setNewCourse({ ...newCourse, languageId: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                >
                  {data.languages.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.nameEn}
                    </option>
                  ))}
                </select>
                <select
                  value={newCourse.level}
                  onChange={(e) =>
                    setNewCourse({ ...newCourse, level: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                >
                  <option value="BEGINNER">Beginner</option>
                  <option value="INTERMEDIATE">Intermediate</option>
                  <option value="ADVANCED">Advanced</option>
                </select>
                <input
                  type="text"
                  required
                  placeholder="Title (EN)"
                  value={newCourse.titleEn}
                  onChange={(e) =>
                    setNewCourse({ ...newCourse, titleEn: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="Title (FR)"
                  value={newCourse.titleFr}
                  onChange={(e) =>
                    setNewCourse({ ...newCourse, titleFr: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="Title (AR)"
                  value={newCourse.titleAr}
                  onChange={(e) =>
                    setNewCourse({ ...newCourse, titleAr: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                />
                <textarea
                  required
                  placeholder="Description (EN)"
                  value={newCourse.descriptionEn}
                  onChange={(e) =>
                    setNewCourse({ ...newCourse, descriptionEn: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                />
                <textarea
                  required
                  placeholder="Description (FR)"
                  value={newCourse.descriptionFr}
                  onChange={(e) =>
                    setNewCourse({ ...newCourse, descriptionFr: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                />
                <textarea
                  required
                  placeholder="Description (AR)"
                  value={newCourse.descriptionAr}
                  onChange={(e) =>
                    setNewCourse({ ...newCourse, descriptionAr: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                />
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={0}
                    placeholder="Price MAD"
                    value={newCourse.priceMad}
                    onChange={(e) =>
                      setNewCourse({
                        ...newCourse,
                        priceMad: Number(e.target.value),
                        isFree: Number(e.target.value) === 0,
                      })
                    }
                    className="w-32 rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                  />
                  <label className="flex items-center gap-1.5 text-xs">
                    <input
                      type="checkbox"
                      checked={newCourse.isFree}
                      onChange={(e) =>
                        setNewCourse({ ...newCourse, isFree: e.target.checked })
                      }
                    />
                    Free Course
                  </label>
                </div>
                <button
                  type="submit"
                  className="w-full rounded-full bg-[#6D28D9] py-2.5 text-xs font-bold text-white cursor-pointer"
                >
                  Create Course
                </button>
              </form>

              <div className="rounded-3xl border border-[#E8DECB] bg-white p-6 space-y-3 lg:col-span-7">
                <h2 className="font-display text-lg font-bold text-[#0F172A]">
                  Existing Courses & Pricing
                </h2>
                <div className="space-y-3">
                  {data.courses.map((c) => (
                    <div
                      key={c.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F5EFE6] p-4 text-xs"
                    >
                      <div>
                        <p className="font-bold text-sm text-[#0F172A]">
                          {c.titleEn}
                        </p>
                        <p className="text-slate-500">
                          {c.language.nameEn} • {c.level} • {c._count.lessons}{" "}
                          lessons • {c._count.enrollments} enrolled
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateCoursePrice(
                              c.id,
                              c.isFree ? 450 : 0,
                              !c.isFree
                            )
                          }
                          className="rounded-full bg-[#F5EFE6] px-3 py-1 font-semibold hover:bg-[#E8DECB] cursor-pointer"
                        >
                          {c.isFree ? "Free (Make 450 MAD)" : `${c.priceMad} MAD (Make Free)`}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCourse(c.id)}
                          className="rounded-full p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* D. RECORDED LESSONS */}
          {tab === "lessons" && (
            <div className="grid gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleCreateLesson}
                className="rounded-3xl border border-[#E8DECB] bg-white p-6 space-y-3 lg:col-span-5"
              >
                <h2 className="font-display text-lg font-bold text-[#0F172A]">
                  Add Recorded Lesson
                </h2>
                <select
                  value={newLesson.courseId}
                  onChange={(e) =>
                    setNewLesson({ ...newLesson, courseId: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                >
                  {data.courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.titleEn}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Playlist Name"
                    value={newLesson.playlistName}
                    onChange={(e) =>
                      setNewLesson({ ...newLesson, playlistName: e.target.value })
                    }
                    className="rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                  />
                  <input
                    type="number"
                    min={1}
                    placeholder="Order"
                    value={newLesson.orderIndex}
                    onChange={(e) =>
                      setNewLesson({
                        ...newLesson,
                        orderIndex: Number(e.target.value),
                      })
                    }
                    className="rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                  />
                </div>
                <input
                  type="text"
                  required
                  placeholder="Lesson Title (EN)"
                  value={newLesson.titleEn}
                  onChange={(e) =>
                    setNewLesson({ ...newLesson, titleEn: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="Lesson Title (FR)"
                  value={newLesson.titleFr}
                  onChange={(e) =>
                    setNewLesson({ ...newLesson, titleFr: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="Lesson Title (AR)"
                  value={newLesson.titleAr}
                  onChange={(e) =>
                    setNewLesson({ ...newLesson, titleAr: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                />
                <textarea
                  required
                  placeholder="Description (EN)"
                  value={newLesson.descriptionEn}
                  onChange={(e) =>
                    setNewLesson({ ...newLesson, descriptionEn: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                />
                <textarea
                  required
                  placeholder="Description (FR)"
                  value={newLesson.descriptionFr}
                  onChange={(e) =>
                    setNewLesson({ ...newLesson, descriptionFr: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                />
                <textarea
                  required
                  placeholder="Description (AR)"
                  value={newLesson.descriptionAr}
                  onChange={(e) =>
                    setNewLesson({ ...newLesson, descriptionAr: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                />
                <div className="space-y-2">
                  <input
                    type="text"
                    required
                    placeholder="Video URL (YouTube, MP4, or upload below)"
                    value={newLesson.videoUrl}
                    onChange={(e) =>
                      setNewLesson({ ...newLesson, videoUrl: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                  />
                  <label className="inline-flex items-center gap-2 rounded-xl border border-dashed border-[#6D28D9] px-3 py-2 text-xs font-semibold text-[#6D28D9] cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    Upload Video File
                    <input
                      type="file"
                      accept="video/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void handleUploadFile(f, "video");
                      }}
                    />
                  </label>
                </div>

                <div className="space-y-2">
                  <label className="inline-flex items-center gap-2 rounded-xl border border-dashed border-slate-400 px-3 py-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <FileText className="h-3.5 w-3.5" />
                    Upload Study Document (PDF/TXT)
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void handleUploadFile(f, "doc");
                      }}
                    />
                  </label>
                  {newLesson.documentName && (
                    <p className="text-[11px] text-emerald-700">
                      Attached: {newLesson.documentName}
                    </p>
                  )}
                </div>

                <textarea
                  placeholder="Post-lesson Exercise (optional)"
                  value={newLesson.exerciseTextEn}
                  onChange={(e) =>
                    setNewLesson({
                      ...newLesson,
                      exerciseTextEn: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                />

                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={newLesson.isFreePreview}
                    onChange={(e) =>
                      setNewLesson({
                        ...newLesson,
                        isFreePreview: e.target.checked,
                      })
                    }
                  />
                  Free Preview Lesson
                </label>

                <button
                  type="submit"
                  className="w-full rounded-full bg-[#0F172A] py-2.5 text-xs font-bold text-white hover:bg-[#6D28D9] cursor-pointer"
                >
                  Save Lesson
                </button>
              </form>

              <div className="rounded-3xl border border-[#E8DECB] bg-white p-6 space-y-3 lg:col-span-7">
                <h2 className="font-display text-lg font-bold text-[#0F172A]">
                  Recorded Lessons Library ({data.lessons.length})
                </h2>
                <div className="max-h-[600px] overflow-y-auto space-y-2 pr-1">
                  {data.lessons.map((l) => (
                    <div
                      key={l.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-[#F5EFE6] p-3 text-xs"
                    >
                      <div>
                        <p className="font-bold text-[#0F172A]">{l.titleEn}</p>
                        <p className="text-slate-500">
                          {l.course.titleEn} • {l.playlistName}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteLesson(l.id)}
                        className="rounded-full p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* E. LIVE SCHEDULE & BOOKINGS */}
          {tab === "live" && (
            <div className="space-y-6">
              <form
                onSubmit={handleCreateSlot}
                className="rounded-3xl border border-[#E8DECB] bg-white p-6 grid gap-3 sm:grid-cols-6 items-end"
              >
                <div>
                  <label className="text-[11px] font-semibold">Language</label>
                  <select
                    value={newSlot.languageId}
                    onChange={(e) =>
                      setNewSlot({ ...newSlot, languageId: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                  >
                    <option value="">Any Language</option>
                    {data.languages.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.nameEn}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-semibold">
                    Date (Morocco)
                  </label>
                  <input
                    type="date"
                    required
                    value={newSlot.dateStr}
                    onChange={(e) =>
                      setNewSlot({ ...newSlot, dateStr: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold">Time</label>
                  <input
                    type="time"
                    required
                    value={newSlot.timeStr}
                    onChange={(e) =>
                      setNewSlot({ ...newSlot, timeStr: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold">Price MAD</label>
                  <input
                    type="number"
                    min={0}
                    value={newSlot.priceMad}
                    onChange={(e) =>
                      setNewSlot({
                        ...newSlot,
                        priceMad: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold">Notes</label>
                  <input
                    type="text"
                    value={newSlot.notes}
                    onChange={(e) =>
                      setNewSlot({ ...newSlot, notes: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-full bg-[#6D28D9] px-4 py-2.5 text-xs font-bold text-white cursor-pointer"
                >
                  + Add Slot
                </button>
              </form>

              <div className="rounded-3xl border border-[#E8DECB] bg-white p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-[#0F172A]">
                  Booking Requests ({data.bookings.length})
                </h2>
                <div className="space-y-3">
                  {data.bookings.map((b) => (
                    <div
                      key={b.id}
                      className="rounded-2xl border border-[#E8DECB] p-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
                    >
                      <div className="text-xs space-y-1">
                        <p className="font-bold text-sm text-[#0F172A]">
                          {b.student.fullName} ({b.student.email})
                        </p>
                        <p>
                          {b.language.nameEn} • {b.level} •{" "}
                          <span dir="ltr">
                            {formatMoroccoDate(b.slot.startTime, locale)}{" "}
                            {formatMoroccoTime(b.slot.startTime, locale)}
                          </span>{" "}
                          • {b.slot.priceMad} MAD
                        </p>
                        {b.studentNotes && (
                          <p className="text-slate-500 italic">
                            Note: {b.studentNotes}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="url"
                          placeholder="Google Meet / Zoom Link"
                          value={
                            meetingLinks[b.id] ?? b.meetingLink ?? ""
                          }
                          onChange={(e) =>
                            setMeetingLinks((prev) => ({
                              ...prev,
                              [b.id]: e.target.value,
                            }))
                          }
                          className="rounded-xl border border-[#E8DECB] px-3 py-1.5 text-xs w-56"
                        />
                        <button
                          type="button"
                          onClick={() => handleBookingAction(b.id, "APPROVED")}
                          className="rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleBookingAction(b.id, "REJECTED")}
                          className="rounded-full bg-red-600 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
                        >
                          Reject
                        </button>
                        <span className="rounded-full bg-[#F5EFE6] px-2.5 py-1 text-[11px] font-bold">
                          {b.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* F. QUIZZES */}
          {tab === "quizzes" && (
            <div className="grid gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleCreateQuiz}
                className="rounded-3xl border border-[#E8DECB] bg-white p-6 space-y-3 lg:col-span-5"
              >
                <h2 className="font-display text-lg font-bold text-[#0F172A]">
                  Create Quiz
                </h2>
                <select
                  value={newQuiz.courseId}
                  onChange={(e) =>
                    setNewQuiz({ ...newQuiz, courseId: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                >
                  {data.courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.titleEn}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  placeholder="Quiz Title (EN)"
                  value={newQuiz.titleEn}
                  onChange={(e) =>
                    setNewQuiz({ ...newQuiz, titleEn: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Quiz Title (FR)"
                  value={newQuiz.titleFr}
                  onChange={(e) =>
                    setNewQuiz({ ...newQuiz, titleFr: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="Question (EN)"
                  value={newQuiz.questionEn}
                  onChange={(e) =>
                    setNewQuiz({ ...newQuiz, questionEn: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="Option 1"
                  value={newQuiz.opt1}
                  onChange={(e) =>
                    setNewQuiz({ ...newQuiz, opt1: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="Option 2"
                  value={newQuiz.opt2}
                  onChange={(e) =>
                    setNewQuiz({ ...newQuiz, opt2: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="Option 3"
                  value={newQuiz.opt3}
                  onChange={(e) =>
                    setNewQuiz({ ...newQuiz, opt3: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                />
                <select
                  value={newQuiz.correctIndex}
                  onChange={(e) =>
                    setNewQuiz({
                      ...newQuiz,
                      correctIndex: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                >
                  <option value={0}>Correct: Option 1</option>
                  <option value={1}>Correct: Option 2</option>
                  <option value={2}>Correct: Option 3</option>
                </select>
                <button
                  type="submit"
                  className="w-full rounded-full bg-[#6D28D9] py-2.5 text-xs font-bold text-white cursor-pointer"
                >
                  Create Quiz
                </button>
              </form>

              <div className="rounded-3xl border border-[#E8DECB] bg-white p-6 space-y-3 lg:col-span-7">
                <h2 className="font-display text-lg font-bold text-[#0F172A]">
                  Existing Quizzes ({data.quizzes.length})
                </h2>
                {data.quizzes.map((q) => (
                  <div
                    key={q.id}
                    className="flex items-center justify-between rounded-2xl border border-[#F5EFE6] p-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#0F172A]">{q.titleEn}</p>
                      <p className="text-slate-500">
                        {q.course.titleEn} • {q.questions.length} questions •{" "}
                        {q._count.attempts} attempts
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/quizzes/${q.id}`, {
                          method: "DELETE",
                        });
                        notify("Quiz deleted");
                        void loadOverview();
                      }}
                      className="text-red-600 p-1.5 hover:bg-red-50 rounded-full cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* G. CONTENT, PRICING & ANNOUNCEMENTS */}
          {tab === "content" && (
            <div className="space-y-6">
              <form
                onSubmit={handleSaveSettings}
                className="rounded-3xl border border-[#E8DECB] bg-white p-6 space-y-4"
              >
                <h2 className="font-display text-xl font-bold text-[#0F172A]">
                  Homepage, Bio, Contact & Payment Settings
                </h2>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="text-xs font-semibold">Hero Title (EN)</label>
                    <input
                      type="text"
                      value={String(settingsForm.heroTitleEn || "")}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          heroTitleEn: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold">Hero Title (FR)</label>
                    <input
                      type="text"
                      value={String(settingsForm.heroTitleFr || "")}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          heroTitleFr: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold">Hero Title (AR)</label>
                    <input
                      type="text"
                      value={String(settingsForm.heroTitleAr || "")}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          heroTitleAr: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="text-xs font-semibold">Sofia Bio (EN)</label>
                    <textarea
                      rows={3}
                      value={String(settingsForm.sofiaBioEn || "")}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          sofiaBioEn: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold">Sofia Bio (FR)</label>
                    <textarea
                      rows={3}
                      value={String(settingsForm.sofiaBioFr || "")}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          sofiaBioFr: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold">Sofia Bio (AR)</label>
                    <textarea
                      rows={3}
                      value={String(settingsForm.sofiaBioAr || "")}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          sofiaBioAr: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-4">
                  <input
                    type="email"
                    placeholder="Contact Email"
                    value={String(settingsForm.contactEmail || "")}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        contactEmail: e.target.value,
                      })
                    }
                    className="rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Phone"
                    value={String(settingsForm.contactPhone || "")}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        contactPhone: e.target.value,
                      })
                    }
                    className="rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="WhatsApp (212...)"
                    value={String(settingsForm.whatsappNumber || "")}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        whatsappNumber: e.target.value,
                      })
                    }
                    className="rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Instagram Handle"
                    value={String(settingsForm.instagramHandle || "")}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        instagramHandle: e.target.value,
                      })
                    }
                    className="rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Facebook Page Name"
                    value={String(settingsForm.facebookName || "")}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        facebookName: e.target.value,
                      })
                    }
                    className="rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                  />
                  <input
                    type="number"
                    placeholder="Default Live Price MAD"
                    value={Number(settingsForm.defaultLivePriceMad || 150)}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        defaultLivePriceMad: Number(e.target.value),
                      })
                    }
                    className="rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold">
                    Payment Instructions (EN)
                  </label>
                  <textarea
                    rows={2}
                    value={String(settingsForm.paymentInstructionsEn || "")}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        paymentInstructionsEn: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                  />
                </div>

                <button
                  type="submit"
                  className="rounded-full bg-[#0F172A] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#6D28D9] cursor-pointer"
                >
                  Save Site Settings
                </button>
              </form>

              <div className="grid gap-6 md:grid-cols-2">
                {/* Testimonials */}
                <form
                  onSubmit={handleAddTestimonial}
                  className="rounded-3xl border border-[#E8DECB] bg-white p-6 space-y-3"
                >
                  <h3 className="font-display text-lg font-bold">
                    Add Testimonial
                  </h3>
                  <input
                    type="text"
                    required
                    placeholder="Student Name"
                    value={newTestimonial.studentName}
                    onChange={(e) =>
                      setNewTestimonial({
                        ...newTestimonial,
                        studentName: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    required
                    placeholder="City / Role"
                    value={newTestimonial.roleOrCity}
                    onChange={(e) =>
                      setNewTestimonial({
                        ...newTestimonial,
                        roleOrCity: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                  />
                  <textarea
                    required
                    placeholder="Quote (EN)"
                    value={newTestimonial.quoteEn}
                    onChange={(e) =>
                      setNewTestimonial({
                        ...newTestimonial,
                        quoteEn: e.target.value,
                        quoteFr: e.target.value,
                        quoteAr: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-[#6D28D9] px-4 py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    + Add Testimonial
                  </button>
                </form>

                {/* FAQs */}
                <form
                  onSubmit={handleAddFaq}
                  className="rounded-3xl border border-[#E8DECB] bg-white p-6 space-y-3"
                >
                  <h3 className="font-display text-lg font-bold">Add FAQ</h3>
                  <input
                    type="text"
                    required
                    placeholder="Question (EN)"
                    value={newFaq.questionEn}
                    onChange={(e) =>
                      setNewFaq({
                        ...newFaq,
                        questionEn: e.target.value,
                        questionFr: e.target.value,
                        questionAr: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                  />
                  <textarea
                    required
                    placeholder="Answer (EN)"
                    value={newFaq.answerEn}
                    onChange={(e) =>
                      setNewFaq({
                        ...newFaq,
                        answerEn: e.target.value,
                        answerFr: e.target.value,
                        answerAr: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-[#0F172A] px-4 py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    + Add FAQ
                  </button>
                </form>
              </div>

              {/* Broadcast Announcement */}
              <form
                onSubmit={handleSendAnnouncement}
                className="rounded-3xl border border-[#E8DECB] bg-white p-6 space-y-3"
              >
                <h3 className="font-display text-lg font-bold flex items-center gap-2">
                  <Megaphone className="h-4 w-4 text-[#6D28D9]" />
                  Broadcast Announcement to All Students
                </h3>
                <div className="grid gap-3 sm:grid-cols-3">
                  <input
                    type="text"
                    required
                    placeholder="Title (EN)"
                    value={announcement.titleEn}
                    onChange={(e) =>
                      setAnnouncement({
                        ...announcement,
                        titleEn: e.target.value,
                        titleFr: e.target.value,
                        titleAr: e.target.value,
                      })
                    }
                    className="rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Title (FR)"
                    value={announcement.titleFr}
                    onChange={(e) =>
                      setAnnouncement({ ...announcement, titleFr: e.target.value })
                    }
                    className="rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Title (AR)"
                    value={announcement.titleAr}
                    onChange={(e) =>
                      setAnnouncement({ ...announcement, titleAr: e.target.value })
                    }
                    className="rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                  />
                </div>
                <textarea
                  required
                  placeholder="Announcement message..."
                  value={announcement.messageEn}
                  onChange={(e) =>
                    setAnnouncement({
                      ...announcement,
                      messageEn: e.target.value,
                      messageFr: e.target.value,
                      messageAr: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-[#E8DECB] px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="rounded-full bg-[#C89B3C] px-5 py-2 text-xs font-bold text-[#0F172A] cursor-pointer"
                >
                  Send Announcement
                </button>
              </form>
            </div>
          )}

          {/* H. REPORTS & MESSAGES */}
          {tab === "reports" && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#E8DECB] bg-white p-5">
                  <p className="text-xs text-slate-500">Total Quiz Attempts</p>
                  <p className="mt-2 text-3xl font-bold text-[#0F172A]">
                    {data.stats.totalQuizAttempts}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#E8DECB] bg-white p-5">
                  <p className="text-xs text-slate-500">Certificates Issued</p>
                  <p className="mt-2 text-3xl font-bold text-[#6D28D9]">
                    {data.stats.totalCertificates}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#E8DECB] bg-white p-5">
                  <p className="text-xs text-slate-500">Contact Messages</p>
                  <p className="mt-2 text-3xl font-bold text-[#C89B3C]">
                    {data.contactMessages.length}
                  </p>
                </div>
              </div>

              <div className="rounded-3xl border border-[#E8DECB] bg-white p-6 space-y-3">
                <h2 className="font-display text-xl font-bold text-[#0F172A]">
                  Contact Messages Inbox
                </h2>
                {data.contactMessages.length === 0 ? (
                  <p className="text-sm text-slate-500">No messages yet.</p>
                ) : (
                  <div className="space-y-3">
                    {data.contactMessages.map((m) => (
                      <div
                        key={m.id}
                        className="rounded-2xl border border-[#F5EFE6] p-4 text-xs space-y-1"
                      >
                        <div className="flex justify-between font-bold text-[#0F172A]">
                          <span>
                            {m.name} ({m.email})
                          </span>
                          <span className="text-slate-400">
                            {new Date(m.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="font-semibold text-[#6D28D9]">
                          {m.subject}
                        </p>
                        <p className="text-slate-600">{m.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
