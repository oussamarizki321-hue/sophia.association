"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  Calendar,
  CalendarCheck,
  ClipboardCheck,
  DollarSign,
  Edit3,
  FileText,
  KeyRound,
  LogOut,
  Megaphone,
  Menu,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
  UserPlus,
  Users,
  Video,
  X,
} from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { formatMoroccoDate, formatMoroccoTime } from "@/lib/timezone";

interface OverviewData {
  adminProfile: {
    id: string;
    username: string | null;
    fullName: string;
    email: string;
  };
  stats: {
    totalStudents: number;
    activeStudents: number;
    totalCourses: number;
    totalRecordedLessons: number;
    freeCourses: number;
    paidCourses: number;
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
  languages: Array<{
    id: string;
    slug: string;
    nameEn: string;
    nameFr: string;
    descriptionEn: string;
    isActive: boolean;
  }>;
  courses: Array<{
    id: string;
    languageId: string;
    level: string;
    titleEn: string;
    titleFr: string;
    titleAr: string;
    descriptionEn: string;
    imageUrl: string | null;
    priceMad: number;
    promoPriceMad: number | null;
    isFree: boolean;
    isPublished: boolean;
    enrollmentEnabled: boolean;
    language: { id: string; nameEn: string };
    _count: { lessons: number; enrollments: number; quizzes: number };
  }>;
  lessons: Array<{
    id: string;
    courseId: string;
    playlistName: string;
    orderIndex: number;
    titleEn: string;
    descriptionEn: string;
    videoUrl: string;
    durationMinutes: number;
    documentUrl: string | null;
    isPublished: boolean;
    isFreePreview: boolean;
    isFree: boolean;
    priceMad: number;
    course: { id: string; level: string; titleEn: string; language: { id: string; nameEn: string } };
  }>;
  slots: Array<{
    id: string;
    startTime: string;
    endTime: string;
    priceMad: number;
    isFree: boolean;
    isTrial: boolean;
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
    slot: { startTime: string; endTime: string; priceMad: number; isFree: boolean };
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

type TabId =
  | "overview"
  | "students"
  | "languages"
  | "courses"
  | "lessons"
  | "live"
  | "bookings"
  | "pricing"
  | "quizzes"
  | "settings";

export function AdminDashboardClient() {
  const { locale, t } = useLanguage();
  const router = useRouter();
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<TabId>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState<{ msg: string; err?: boolean } | null>(null);
  const [courseEdits, setCourseEdits] = useState<
    Record<string, { isFree: boolean; priceMad: number; promoPriceMad: string; isPublished: boolean }>
  >({});
  const [lessonEdits, setLessonEdits] = useState<
    Record<string, { isFree: boolean; priceMad: number; isPublished: boolean }>
  >({});
  const [slotEdits, setSlotEdits] = useState<
    Record<string, { isFree: boolean; priceMad: number; isAvailable: boolean }>
  >({});
  const [langEdits, setLangEdits] = useState<
    Record<string, { descriptionEn: string; isActive: boolean }>
  >({});

  // Filters & search
  const [studentSearch, setStudentSearch] = useState("");
  const [lessonLangFilter, setLessonLangFilter] = useState("ALL");
  const [lessonLevelFilter, setLessonLevelFilter] = useState("ALL");

  // Add/Edit Student
  const [newStudent, setNewStudent] = useState({
    fullName: "",
    email: "",
    password: "",
    phone: "",
    preferredLang: "fr",
  });
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [editStudentForm, setEditStudentForm] = useState({
    fullName: "",
    email: "",
    phone: "",
  });

  // Add/Edit Course
  const [newCourse, setNewCourse] = useState({
    languageId: "",
    level: "BEGINNER",
    titleEn: "",
    titleFr: "",
    titleAr: "",
    descriptionEn: "",
    descriptionFr: "",
    descriptionAr: "",
    imageUrl: "",
    priceMad: 0,
    promoPriceMad: "",
    isFree: true,
    enrollmentEnabled: true,
  });

  // Add Lesson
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
    isFree: false,
    priceMad: 0,
    isFreePreview: false,
    isPublished: true,
  });

  // Add Slot
  const [newSlot, setNewSlot] = useState({
    languageId: "",
    dateStr: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    timeStr: "10:00",
    durationMinutes: 60,
    priceMad: 150,
    isFree: false,
    isTrial: false,
    notes: "1-on-1 Live Coaching",
  });

  // Booking edits
  const [meetingLinks, setMeetingLinks] = useState<Record<string, string>>({});
  const [rescheduleMap, setRescheduleMap] = useState<
    Record<string, { date: string; time: string }>
  >({});

  // Quiz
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

  // Settings & Admin Security
  const [settingsForm, setSettingsForm] = useState<Record<string, unknown>>({});
  const [adminAccountForm, setAdminAccountForm] = useState({
    currentPassword: "",
    newUsername: "",
    fullName: "",
    newPassword: "",
  });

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

  const notify = (msg: string, err = false) => {
    setToast({ msg, err });
    setTimeout(() => setToast(null), 4000);
  };

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/overview");
      if (res.ok) {
        const json: OverviewData = await res.json();
        setData(json);
        setSettingsForm(json.settings || {});
        setAdminAccountForm((prev) => ({
          ...prev,
          newUsername: json.adminProfile?.username || "sophia",
          fullName: json.adminProfile?.fullName || "Sofia El Amrani",
        }));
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

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  if (loading || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] text-slate-600">
        {t.common.loading}
      </div>
    );
  }

  // --- Handlers ---
  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newStudent),
    });
    const json = await res.json();
    if (!res.ok) return notify(json.error || "Failed to add student", true);
    notify("Student added!");
    setNewStudent({ fullName: "", email: "", password: "", phone: "", preferredLang: "fr" });
    void loadOverview();
  };

  const handleSaveStudentEdit = async (id: string) => {
    const res = await fetch(`/api/admin/students/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editStudentForm),
    });
    if (res.ok) {
      notify("Student updated!");
      setEditingStudentId(null);
      void loadOverview();
    }
  };

  const handleToggleStudentActive = async (id: string, isActive: boolean) => {
    await fetch(`/api/admin/students/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !isActive }),
    });
    notify("Student status updated");
    void loadOverview();
  };

  const handleDeleteStudent = async (id: string) => {
    if (!confirm("Delete this student account permanently?")) return;
    await fetch(`/api/admin/students/${id}`, { method: "DELETE" });
    notify("Student deleted");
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

  const handleToggleLanguageActive = async (id: string, isActive: boolean) => {
    await fetch(`/api/admin/languages/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !isActive }),
    });
    notify("Language visibility updated");
    void loadOverview();
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...newCourse,
        priceMad: newCourse.isFree ? 0 : Number(newCourse.priceMad),
        promoPriceMad: newCourse.promoPriceMad ? Number(newCourse.promoPriceMad) : null,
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
        imageUrl: "",
        promoPriceMad: "",
      });
      void loadOverview();
    }
  };

  const handlePatchCourse = async (
    id: string,
    payload: Record<string, unknown>
  ) => {
    const res = await fetch(`/api/admin/courses/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      notify("Course updated");
      void loadOverview();
    }
  };

  const handleDeleteCourse = async (id: string) => {
    if (!confirm("Delete this course?")) return;
    await fetch(`/api/admin/courses/${id}`, { method: "DELETE" });
    notify("Course deleted");
    void loadOverview();
  };

  const handleUploadFile = async (
    file: File,
    target: "video" | "doc" | "courseImage"
  ) => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    if (res.ok) {
      const json = await res.json();
      if (target === "video") {
        setNewLesson((prev) => ({ ...prev, videoUrl: json.url }));
      } else if (target === "doc") {
        setNewLesson((prev) => ({
          ...prev,
          documentUrl: json.url,
          documentName: json.name,
        }));
      } else {
        setNewCourse((prev) => ({ ...prev, imageUrl: json.url }));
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
        priceMad: newLesson.isFree ? 0 : Number(newLesson.priceMad),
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

  const handlePatchLesson = async (
    id: string,
    payload: Record<string, unknown>
  ) => {
    const res = await fetch(`/api/admin/lessons/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      notify("Lesson updated");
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
        priceMad: newSlot.isFree ? 0 : Number(newSlot.priceMad),
      }),
    });
    if (res.ok) {
      notify("Live availability slot created (Africa/Casablanca)");
      void loadOverview();
    }
  };

  const handlePatchSlot = async (
    id: string,
    payload: Record<string, unknown>
  ) => {
    const res = await fetch(`/api/admin/slots/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      notify("Live slot updated");
      void loadOverview();
    }
  };

  const handleDeleteSlot = async (id: string) => {
    await fetch(`/api/admin/slots/${id}`, { method: "DELETE" });
    notify("Slot removed");
    void loadOverview();
  };

  const handleBookingAction = async (
    bookingId: string,
    status: "APPROVED" | "REJECTED" | "CANCELLED" | "RESCHEDULED"
  ) => {
    const meetingLink = meetingLinks[bookingId];
    const resched = rescheduleMap[bookingId];
    await fetch(`/api/admin/bookings/${bookingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        ...(meetingLink ? { meetingLink } : {}),
        ...(status === "RESCHEDULED" && resched?.date && resched?.time
          ? { rescheduleDateStr: resched.date, rescheduleTimeStr: resched.time }
          : {}),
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
    if (res.ok) notify("Website settings saved!");
  };

  const handleUpdateAdminAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/account", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(adminAccountForm),
    });
    const json = await res.json();
    if (!res.ok) return notify(json.error || "Update failed", true);
    notify("Admin credentials updated!");
    setAdminAccountForm((prev) => ({
      ...prev,
      currentPassword: "",
      newPassword: "",
    }));
    void loadOverview();
  };

  const filteredStudents = data.students.filter(
    (s) =>
      s.fullName.toLowerCase().includes(studentSearch.toLowerCase()) ||
      s.email.toLowerCase().includes(studentSearch.toLowerCase())
  );

  const filteredLessons = data.lessons.filter((l) => {
    const langMatch =
      lessonLangFilter === "ALL" || l.course.language.id === lessonLangFilter;
    const lvlMatch =
      lessonLevelFilter === "ALL" || l.course.level === lessonLevelFilter;
    return langMatch && lvlMatch;
  });

  const navItems: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "students", label: "Students", icon: Users },
    { id: "languages", label: "Languages", icon: FileText },
    { id: "courses", label: "Courses", icon: BookOpen },
    { id: "lessons", label: "Recorded Lessons", icon: Video },
    { id: "live", label: "Live Lessons", icon: Calendar },
    { id: "bookings", label: "Bookings", icon: CalendarCheck },
    { id: "pricing", label: "Pricing", icon: DollarSign },
    { id: "quizzes", label: "Quizzes", icon: ClipboardCheck },
    { id: "settings", label: "Website Settings", icon: Settings },
  ];

  // Chart data
  const enrollmentsByLang = data.languages.map((lang) => {
    const count = data.courses
      .filter((c) => c.languageId === lang.id)
      .reduce((acc, c) => acc + c._count.enrollments, 0);
    return { name: lang.nameEn, count };
  });
  const maxLangCount = Math.max(1, ...enrollmentsByLang.map((e) => e.count));

  return (
    <div className="min-h-screen flex bg-[#F8FAFC]">
      {/* Dark Navy Sidebar (Desktop + Mobile Drawer) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-gradient-to-b from-[#071030] via-[#0B1B48] to-[#102A83] text-white flex flex-col justify-between transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div>
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FBBF24] text-[#071030] font-bold">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold tracking-wide">SOPHIA ADMIN</p>
                <p className="text-[11px] text-[#FBBF24]">
                  @{data.adminProfile?.username || "sophia"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-slate-300 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="p-3 space-y-1">
            {navItems.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? "bg-[#6D28D9] text-white shadow-md ring-1 ring-[#FBBF24]/40"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <item.icon className={`h-4 w-4 ${active ? "text-[#FBBF24]" : ""}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-white/10 p-4 space-y-2">
          <button
            type="button"
            onClick={() => router.push("/")}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10 cursor-pointer"
          >
            View Public Website
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600/90 px-3 py-2 text-xs font-bold text-white hover:bg-red-600 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Secure Logout
          </button>
        </div>
      </aside>

      {/* Main White Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3.5 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-[#0B1B48] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-lg sm:text-xl font-bold text-[#0B1B48]">
              {navItems.find((n) => n.id === tab)?.label}
            </h1>
          </div>

          {toast && (
            <div
              className={`rounded-full px-4 py-1.5 text-xs font-bold shadow-sm ${
                toast.err
                  ? "bg-red-100 text-red-800"
                  : "bg-[#FBBF24] text-[#071030]"
              }`}
            >
              {toast.msg}
            </div>
          )}
        </header>

        <div className="flex-1 p-4 sm:p-8 space-y-6 max-w-7xl w-full mx-auto">
          {/* 1. OVERVIEW */}
          {tab === "overview" && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: "Total Students", val: data.stats.totalStudents, accent: "border-l-[#0B1B48]" },
                  { label: "Active Students", val: data.stats.activeStudents, accent: "border-l-emerald-500" },
                  { label: "Total Courses", val: data.stats.totalCourses, accent: "border-l-[#6D28D9]" },
                  { label: "Recorded Lessons", val: data.stats.totalRecordedLessons, accent: "border-l-[#102A83]" },
                  { label: "Upcoming Live Lessons", val: data.stats.upcomingLiveLessons, accent: "border-l-[#FBBF24]" },
                  { label: "Pending Bookings", val: data.stats.pendingBookings, accent: "border-l-amber-500" },
                  { label: "Free Courses", val: data.stats.freeCourses, accent: "border-l-emerald-600" },
                  { label: "Paid Courses", val: data.stats.paidCourses, accent: "border-l-[#6D28D9]" },
                ].map((kpi, i) => (
                  <div
                    key={i}
                    className={`rounded-2xl border border-slate-200 border-l-4 ${kpi.accent} bg-white p-5 shadow-xs`}
                  >
                    <p className="text-xs font-semibold text-slate-500">{kpi.label}</p>
                    <p className="mt-2 text-3xl font-bold text-[#0B1B48]">{kpi.val}</p>
                  </div>
                ))}
              </div>

              {/* Clean Chart + Recent Bookings */}
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5">
                  <h2 className="text-base font-bold text-[#0B1B48] mb-4">
                    Enrollments by Language
                  </h2>
                  <div className="space-y-4">
                    {enrollmentsByLang.map((item) => (
                      <div key={item.name} className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold text-slate-700">
                          <span>{item.name}</span>
                          <span>{item.count}</span>
                        </div>
                        <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#0B1B48] to-[#6D28D9]"
                            style={{
                              width: `${Math.max(8, Math.round((item.count / maxLangCount) * 100))}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
                  <h2 className="text-base font-bold text-[#0B1B48] mb-4">
                    Recent Booking Requests
                  </h2>
                  <div className="space-y-2.5">
                    {data.bookings.slice(0, 5).map((b) => (
                      <div
                        key={b.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-100 bg-[#F8FAFC] p-3 text-xs"
                      >
                        <div>
                          <p className="font-bold text-[#0B1B48]">{b.student.fullName}</p>
                          <p className="text-slate-500" dir="ltr">
                            {b.language.nameEn} • {b.level} •{" "}
                            {formatMoroccoDate(b.slot.startTime, locale)}{" "}
                            {formatMoroccoTime(b.slot.startTime, locale)}
                          </p>
                        </div>
                        <span className="rounded-full bg-[#6D28D9]/10 px-3 py-1 font-bold text-[#6D28D9]">
                          {b.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. STUDENT MANAGEMENT */}
          {tab === "students" && (
            <div className="grid gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleCreateStudent}
                className="rounded-3xl border border-slate-200 bg-white p-6 space-y-3 shadow-xs lg:col-span-4 h-fit"
              >
                <h2 className="text-base font-bold text-[#0B1B48] flex items-center gap-2">
                  <UserPlus className="h-4 w-4 text-[#6D28D9]" />
                  Add New Student
                </h2>
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={newStudent.fullName}
                  onChange={(e) => setNewStudent({ ...newStudent, fullName: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <input
                  type="email"
                  required
                  placeholder="Email Address"
                  value={newStudent.email}
                  onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Password (min 6 chars)"
                  value={newStudent.password}
                  onChange={(e) => setNewStudent({ ...newStudent, password: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Phone (optional)"
                  value={newStudent.phone}
                  onChange={(e) => setNewStudent({ ...newStudent, phone: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <select
                  value={newStudent.preferredLang}
                  onChange={(e) => setNewStudent({ ...newStudent, preferredLang: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                >
                  <option value="fr">Français</option>
                  <option value="en">English</option>
                  <option value="ar">العربية</option>
                </select>
                <button
                  type="submit"
                  className="w-full rounded-full bg-[#6D28D9] py-2.5 text-xs font-bold text-white hover:bg-[#5B21B6] cursor-pointer"
                >
                  Create Student Account
                </button>
              </form>

              <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs lg:col-span-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-base font-bold text-[#0B1B48]">
                    Students ({filteredStudents.length})
                  </h2>
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search name or email..."
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      className="rounded-full border border-slate-200 pl-8 pr-4 py-1.5 text-xs"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="py-2.5">Student</th>
                        <th className="py-2.5">Progress</th>
                        <th className="py-2.5">Enrollments</th>
                        <th className="py-2.5">Status</th>
                        <th className="py-2.5">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredStudents.map((s) => (
                        <tr key={s.id}>
                          <td className="py-3 pr-2">
                            {editingStudentId === s.id ? (
                              <div className="space-y-1">
                                <input
                                  type="text"
                                  value={editStudentForm.fullName}
                                  onChange={(e) =>
                                    setEditStudentForm({ ...editStudentForm, fullName: e.target.value })
                                  }
                                  className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                                />
                                <input
                                  type="email"
                                  value={editStudentForm.email}
                                  onChange={(e) =>
                                    setEditStudentForm({ ...editStudentForm, email: e.target.value })
                                  }
                                  className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                                />
                                <input
                                  type="text"
                                  value={editStudentForm.phone}
                                  onChange={(e) =>
                                    setEditStudentForm({ ...editStudentForm, phone: e.target.value })
                                  }
                                  className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleSaveStudentEdit(s.id)}
                                  className="rounded bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white cursor-pointer"
                                >
                                  Save
                                </button>
                              </div>
                            ) : (
                              <div>
                                <p className="font-bold text-[#0B1B48]">{s.fullName}</p>
                                <p className="text-slate-500">{s.email}</p>
                                <p className="text-slate-400">{s.phone || "-"}</p>
                              </div>
                            )}
                          </td>
                          <td className="py-3 pr-2">
                            {s._count.lessonProgress} lessons
                            <br />
                            {s._count.quizAttempts} quizzes • {s._count.certificates} certs
                          </td>
                          <td className="py-3 pr-2 space-y-1">
                            {s.enrollments.map((e) => (
                              <div key={e.id} className="flex items-center gap-1.5">
                                <span className="truncate max-w-[140px]">{e.course.titleEn}</span>
                                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold">
                                  {e.paymentStatus}
                                </span>
                                {e.paymentStatus === "PENDING" && (
                                  <button
                                    type="button"
                                    onClick={() => handleMarkEnrollmentPaid(s.id, e.courseId)}
                                    className="text-[10px] font-bold text-[#6D28D9] underline cursor-pointer"
                                  >
                                    Mark Paid
                                  </button>
                                )}
                              </div>
                            ))}
                          </td>
                          <td className="py-3 pr-2">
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
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingStudentId(s.id);
                                  setEditStudentForm({
                                    fullName: s.fullName,
                                    email: s.email,
                                    phone: s.phone || "",
                                  });
                                }}
                                title="Edit"
                                className="rounded-lg border border-slate-200 p-1.5 hover:bg-slate-50 cursor-pointer"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleStudentActive(s.id, s.isActive)}
                                className="rounded-lg border border-slate-200 px-2 py-1 font-semibold hover:bg-slate-50 cursor-pointer"
                              >
                                {s.isActive ? "Pause" : "Activate"}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteStudent(s.id)}
                                title="Delete"
                                className="rounded-lg p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 2B. LANGUAGES MANAGEMENT */}
          {tab === "languages" && (
            <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
              <h2 className="text-base font-bold text-[#0B1B48]">
                Manage Languages (French, English, Spanish, German)
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                {data.languages.map((lang) => {
                  const edit = langEdits[lang.id] ?? {
                    descriptionEn: lang.descriptionEn,
                    isActive: lang.isActive,
                  };
                  return (
                    <div
                      key={lang.id}
                      className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-3 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-bold text-sm text-[#0B1B48]">{lang.nameEn}</p>
                          <p className="text-slate-500">{lang.nameFr}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setLangEdits((prev) => ({
                              ...prev,
                              [lang.id]: { ...edit, isActive: !edit.isActive },
                            }))
                          }
                          className={`rounded-full px-3 py-1 font-bold cursor-pointer ${
                            edit.isActive
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-slate-200 text-slate-600"
                          }`}
                        >
                          {edit.isActive ? "Active" : "Hidden"}
                        </button>
                      </div>
                      <textarea
                        rows={3}
                        value={edit.descriptionEn}
                        onChange={(e) =>
                          setLangEdits((prev) => ({
                            ...prev,
                            [lang.id]: { ...edit, descriptionEn: e.target.value },
                          }))
                        }
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/admin/languages/${lang.id}`, {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify(edit),
                          });
                          notify(`${lang.nameEn} saved!`);
                          void loadOverview();
                        }}
                        className="rounded-full bg-[#0B1B48] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#6D28D9] cursor-pointer"
                      >
                        Save Changes
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. COURSES */}
          {tab === "courses" && (
            <div className="space-y-6">
              {/* Four Languages Bar */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
                <h2 className="text-base font-bold text-[#0B1B48] mb-3">
                  Available Languages (French, English, Spanish, German)
                </h2>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {data.languages.map((lang) => (
                    <div
                      key={lang.id}
                      className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 flex items-center justify-between"
                    >
                      <div>
                        <p className="font-bold text-sm text-[#0B1B48]">{lang.nameEn}</p>
                        <p className="text-[11px] text-slate-500">{lang.nameFr}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleLanguageActive(lang.id, lang.isActive)}
                        className={`rounded-full px-3 py-1 text-[11px] font-bold cursor-pointer ${
                          lang.isActive
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {lang.isActive ? "Active" : "Hidden"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-12">
                <form
                  onSubmit={handleCreateCourse}
                  className="rounded-3xl border border-slate-200 bg-white p-6 space-y-3 shadow-xs lg:col-span-5 h-fit"
                >
                  <h2 className="text-base font-bold text-[#0B1B48] flex items-center gap-2">
                    <Plus className="h-4 w-4 text-[#6D28D9]" />
                    Add New Course
                  </h2>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={newCourse.languageId}
                      onChange={(e) => setNewCourse({ ...newCourse, languageId: e.target.value })}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    >
                      {data.languages.map((l) => (
                        <option key={l.id} value={l.id}>{l.nameEn}</option>
                      ))}
                    </select>
                    <select
                      value={newCourse.level}
                      onChange={(e) => setNewCourse({ ...newCourse, level: e.target.value })}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    >
                      <option value="BEGINNER">Beginner</option>
                      <option value="INTERMEDIATE">Intermediate</option>
                      <option value="ADVANCED">Advanced</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Title (EN)"
                    value={newCourse.titleEn}
                    onChange={(e) => setNewCourse({ ...newCourse, titleEn: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Title (FR)"
                    value={newCourse.titleFr}
                    onChange={(e) => setNewCourse({ ...newCourse, titleFr: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Title (AR)"
                    value={newCourse.titleAr}
                    onChange={(e) => setNewCourse({ ...newCourse, titleAr: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <textarea
                    required
                    placeholder="Description (EN)"
                    value={newCourse.descriptionEn}
                    onChange={(e) => setNewCourse({ ...newCourse, descriptionEn: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <textarea
                    required
                    placeholder="Description (FR)"
                    value={newCourse.descriptionFr}
                    onChange={(e) => setNewCourse({ ...newCourse, descriptionFr: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <textarea
                    required
                    placeholder="Description (AR)"
                    value={newCourse.descriptionAr}
                    onChange={(e) => setNewCourse({ ...newCourse, descriptionAr: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Course Image URL (optional)"
                      value={newCourse.imageUrl}
                      onChange={(e) => setNewCourse({ ...newCourse, imageUrl: e.target.value })}
                      className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                    <label className="rounded-xl border border-dashed border-[#6D28D9] px-3 py-2 text-[11px] font-bold text-[#6D28D9] cursor-pointer">
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) void handleUploadFile(f, "courseImage");
                        }}
                      />
                    </label>
                  </div>

                  {/* Independent FREE / PAID Selector */}
                  <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-3 space-y-2">
                    <p className="text-[11px] font-bold text-[#0B1B48]">Course Pricing Mode</p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setNewCourse({ ...newCourse, isFree: true, priceMad: 0 })}
                        className={`rounded-xl py-2 text-xs font-bold cursor-pointer ${
                          newCourse.isFree
                            ? "bg-emerald-600 text-white"
                            : "bg-white border border-slate-200 text-slate-600"
                        }`}
                      >
                        FREE – Gratuit – مجاني
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setNewCourse({
                            ...newCourse,
                            isFree: false,
                            priceMad: newCourse.priceMad || 450,
                          })
                        }
                        className={`rounded-xl py-2 text-xs font-bold cursor-pointer ${
                          !newCourse.isFree
                            ? "bg-[#6D28D9] text-white"
                            : "bg-white border border-slate-200 text-slate-600"
                        }`}
                      >
                        PAID – Payant – مدفوع
                      </button>
                    </div>
                    {!newCourse.isFree && (
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <input
                          type="number"
                          min={1}
                          placeholder="Price (MAD)"
                          value={newCourse.priceMad}
                          onChange={(e) =>
                            setNewCourse({ ...newCourse, priceMad: Number(e.target.value) })
                          }
                          className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs"
                        />
                        <input
                          type="number"
                          min={0}
                          placeholder="Promo MAD (opt)"
                          value={newCourse.promoPriceMad}
                          onChange={(e) =>
                            setNewCourse({ ...newCourse, promoPriceMad: e.target.value })
                          }
                          className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs"
                        />
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-full bg-[#0B1B48] py-2.5 text-xs font-bold text-white hover:bg-[#6D28D9] cursor-pointer"
                  >
                    Create Course
                  </button>
                </form>

                <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-3 shadow-xs lg:col-span-7">
                  <h2 className="text-base font-bold text-[#0B1B48]">
                    All Courses ({data.courses.length})
                  </h2>
                  <div className="space-y-3">
                    {data.courses.map((c) => (
                      <div
                        key={c.id}
                        className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 flex flex-wrap items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <p className="font-bold text-sm text-[#0B1B48]">{c.titleEn}</p>
                          <p className="text-slate-500">
                            {c.language.nameEn} • {c.level} • {c._count.lessons} lessons •{" "}
                            {c._count.enrollments} enrolled
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handlePatchCourse(c.id, {
                                enrollmentEnabled: !c.enrollmentEnabled,
                              })
                            }
                            className={`rounded-full px-3 py-1 font-bold cursor-pointer ${
                              c.enrollmentEnabled
                                ? "bg-blue-100 text-blue-800"
                                : "bg-slate-200 text-slate-600"
                            }`}
                          >
                            {c.enrollmentEnabled ? "Enrollment Open" : "Enrollment Paused"}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handlePatchCourse(c.id, { isPublished: !c.isPublished })
                            }
                            className={`rounded-full px-3 py-1 font-bold cursor-pointer ${
                              c.isPublished
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {c.isPublished ? "Published" : "Draft"}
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
            </div>
          )}

          {/* 4. VIDEOS & RECORDED LESSONS */}
          {tab === "lessons" && (
            <div className="grid gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleCreateLesson}
                className="rounded-3xl border border-slate-200 bg-white p-6 space-y-3 shadow-xs lg:col-span-5 h-fit"
              >
                <h2 className="text-base font-bold text-[#0B1B48]">
                  Add Video / Recorded Lesson
                </h2>
                <select
                  value={newLesson.courseId}
                  onChange={(e) => setNewLesson({ ...newLesson, courseId: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                >
                  {data.courses.map((c) => (
                    <option key={c.id} value={c.id}>{c.titleEn}</option>
                  ))}
                </select>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Playlist"
                    value={newLesson.playlistName}
                    onChange={(e) => setNewLesson({ ...newLesson, playlistName: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <input
                    type="number"
                    min={1}
                    placeholder="Order"
                    value={newLesson.orderIndex}
                    onChange={(e) =>
                      setNewLesson({ ...newLesson, orderIndex: Number(e.target.value) })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <input
                    type="number"
                    min={1}
                    placeholder="Min"
                    value={newLesson.durationMinutes}
                    onChange={(e) =>
                      setNewLesson({ ...newLesson, durationMinutes: Number(e.target.value) })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <input
                  type="text"
                  required
                  placeholder="Title (EN)"
                  value={newLesson.titleEn}
                  onChange={(e) => setNewLesson({ ...newLesson, titleEn: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="Title (FR)"
                  value={newLesson.titleFr}
                  onChange={(e) => setNewLesson({ ...newLesson, titleFr: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="Title (AR)"
                  value={newLesson.titleAr}
                  onChange={(e) => setNewLesson({ ...newLesson, titleAr: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <textarea
                  required
                  placeholder="Description (EN)"
                  value={newLesson.descriptionEn}
                  onChange={(e) => setNewLesson({ ...newLesson, descriptionEn: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <textarea
                  required
                  placeholder="Description (FR)"
                  value={newLesson.descriptionFr}
                  onChange={(e) => setNewLesson({ ...newLesson, descriptionFr: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <textarea
                  required
                  placeholder="Description (AR)"
                  value={newLesson.descriptionAr}
                  onChange={(e) => setNewLesson({ ...newLesson, descriptionAr: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="Video URL (YouTube, MP4, or upload below)"
                  value={newLesson.videoUrl}
                  onChange={(e) => setNewLesson({ ...newLesson, videoUrl: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-[#6D28D9] px-3 py-2 text-xs font-semibold text-[#6D28D9] cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    Upload Video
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
                  <label className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-slate-400 px-3 py-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <FileText className="h-3.5 w-3.5" />
                    Upload Document
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void handleUploadFile(f, "doc");
                      }}
                    />
                  </label>
                </div>

                {/* Independent Lesson Pricing */}
                <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-3 space-y-2">
                  <p className="text-[11px] font-bold text-[#0B1B48]">Lesson Access & Pricing</p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setNewLesson({ ...newLesson, isFree: true, priceMad: 0 })}
                      className={`rounded-xl py-1.5 text-xs font-bold cursor-pointer ${
                        newLesson.isFree
                          ? "bg-emerald-600 text-white"
                          : "bg-white border border-slate-200 text-slate-600"
                      }`}
                    >
                      FREE – Gratuit – مجاني
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setNewLesson({
                          ...newLesson,
                          isFree: false,
                          priceMad: newLesson.priceMad || 50,
                        })
                      }
                      className={`rounded-xl py-1.5 text-xs font-bold cursor-pointer ${
                        !newLesson.isFree
                          ? "bg-[#6D28D9] text-white"
                          : "bg-white border border-slate-200 text-slate-600"
                      }`}
                    >
                      PAID – Payant – مدفوع
                    </button>
                  </div>
                  {!newLesson.isFree && (
                    <input
                      type="number"
                      min={0}
                      placeholder="Individual Lesson Price (MAD)"
                      value={newLesson.priceMad}
                      onChange={(e) =>
                        setNewLesson({ ...newLesson, priceMad: Number(e.target.value) })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs"
                    />
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full rounded-full bg-[#0B1B48] py-2.5 text-xs font-bold text-white hover:bg-[#6D28D9] cursor-pointer"
                >
                  Save Video Lesson
                </button>
              </form>

              <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-[#0B1B48]">
                    Video Library ({filteredLessons.length})
                  </h2>
                  <div className="flex gap-2">
                    <select
                      value={lessonLangFilter}
                      onChange={(e) => setLessonLangFilter(e.target.value)}
                      className="rounded-full border border-slate-200 px-3 py-1 text-xs"
                    >
                      <option value="ALL">All Languages</option>
                      {data.languages.map((l) => (
                        <option key={l.id} value={l.id}>{l.nameEn}</option>
                      ))}
                    </select>
                    <select
                      value={lessonLevelFilter}
                      onChange={(e) => setLessonLevelFilter(e.target.value)}
                      className="rounded-full border border-slate-200 px-3 py-1 text-xs"
                    >
                      <option value="ALL">All Levels</option>
                      <option value="BEGINNER">Beginner</option>
                      <option value="INTERMEDIATE">Intermediate</option>
                      <option value="ADVANCED">Advanced</option>
                    </select>
                  </div>
                </div>

                <div className="max-h-[650px] overflow-y-auto space-y-2.5 pr-1">
                  {filteredLessons.map((l) => (
                    <div
                      key={l.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-3.5 text-xs"
                    >
                      <div>
                        <p className="font-bold text-[#0B1B48]">{l.titleEn}</p>
                        <p className="text-slate-500">
                          {l.course.language.nameEn} • {l.course.level} • {l.playlistName} •{" "}
                          {l.durationMinutes}m
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handlePatchLesson(l.id, { isPublished: !l.isPublished })
                          }
                          className={`rounded-full px-2.5 py-1 font-bold cursor-pointer ${
                            l.isPublished
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-slate-200 text-slate-600"
                          }`}
                        >
                          {l.isPublished ? "Published" : "Unpublished"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteLesson(l.id)}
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

          {/* 5. LIVE LESSON SCHEDULE */}
          {tab === "live" && (
            <div className="space-y-6">
              <form
                onSubmit={handleCreateSlot}
                className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs"
              >
                <h2 className="text-base font-bold text-[#0B1B48]">
                  Create Live Lesson Schedule Slot (Africa/Casablanca)
                </h2>
                <div className="grid gap-3 sm:grid-cols-6 items-end">
                  <div>
                    <label className="text-[11px] font-semibold">Language</label>
                    <select
                      value={newSlot.languageId}
                      onChange={(e) => setNewSlot({ ...newSlot, languageId: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    >
                      <option value="">Any Language</option>
                      {data.languages.map((l) => (
                        <option key={l.id} value={l.id}>{l.nameEn}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold">Date</label>
                    <input
                      type="date"
                      required
                      value={newSlot.dateStr}
                      onChange={(e) => setNewSlot({ ...newSlot, dateStr: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold">Start Time</label>
                    <input
                      type="time"
                      required
                      value={newSlot.timeStr}
                      onChange={(e) => setNewSlot({ ...newSlot, timeStr: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold">Duration (min)</label>
                    <input
                      type="number"
                      min={15}
                      max={180}
                      value={newSlot.durationMinutes}
                      onChange={(e) =>
                        setNewSlot({ ...newSlot, durationMinutes: Number(e.target.value) })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold">Price (MAD)</label>
                    <input
                      type="number"
                      min={0}
                      disabled={newSlot.isFree}
                      value={newSlot.isFree ? 0 : newSlot.priceMad}
                      onChange={(e) =>
                        setNewSlot({ ...newSlot, priceMad: Number(e.target.value) })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs disabled:bg-slate-100"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-full bg-[#6D28D9] px-4 py-2.5 text-xs font-bold text-white cursor-pointer"
                  >
                    + Add Slot
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-xs">
                  <label className="flex items-center gap-2 font-semibold">
                    <input
                      type="checkbox"
                      checked={newSlot.isFree}
                      onChange={(e) =>
                        setNewSlot({ ...newSlot, isFree: e.target.checked })
                      }
                    />
                    FREE Live Lesson (مجاني)
                  </label>
                  <label className="flex items-center gap-2 font-semibold">
                    <input
                      type="checkbox"
                      checked={newSlot.isTrial}
                      onChange={(e) =>
                        setNewSlot({ ...newSlot, isTrial: e.target.checked })
                      }
                    />
                    Free Trial Session
                  </label>
                </div>
              </form>

              <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-3 shadow-xs">
                <h2 className="text-base font-bold text-[#0B1B48]">
                  Scheduled Slots ({data.slots.length})
                </h2>
                <div className="grid gap-3 md:grid-cols-2">
                  {data.slots.map((slot) => (
                    <div
                      key={slot.id}
                      className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 flex items-center justify-between text-xs"
                    >
                      <div>
                        <p className="font-bold text-[#0B1B48]" dir="ltr">
                          {formatMoroccoDate(slot.startTime, locale)} •{" "}
                          {formatMoroccoTime(slot.startTime, locale)} –{" "}
                          {formatMoroccoTime(slot.endTime, locale)}
                        </p>
                        <p className="text-slate-500">
                          {slot.language?.nameEn || "Any Language"} •{" "}
                          {slot.isFree ? "FREE" : `${slot.priceMad} MAD`} •{" "}
                          {slot.booking ? `Booked by ${slot.booking.student.fullName}` : "Available"}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteSlot(slot.id)}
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

          {/* 6. BOOKING MANAGEMENT */}
          {tab === "bookings" && (
            <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
              <h2 className="text-base font-bold text-[#0B1B48]">
                All Live Lesson Reservations ({data.bookings.length})
              </h2>
              <div className="space-y-3">
                {data.bookings.map((b) => {
                  const durationMin = Math.round(
                    (new Date(b.slot.endTime).getTime() - new Date(b.slot.startTime).getTime()) /
                      60000
                  );
                  return (
                    <div
                      key={b.id}
                      className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2 text-xs">
                        <div>
                          <p className="font-bold text-sm text-[#0B1B48]">
                            {b.student.fullName} ({b.student.email})
                          </p>
                          <p className="text-slate-600 mt-0.5" dir="ltr">
                            {b.language.nameEn} • {b.level} •{" "}
                            {formatMoroccoDate(b.slot.startTime, locale)} at{" "}
                            {formatMoroccoTime(b.slot.startTime, locale)} ({durationMin} min) •{" "}
                            {b.slot.isFree ? "FREE" : `${b.slot.priceMad} MAD`}
                          </p>
                          {b.studentNotes && (
                            <p className="text-slate-500 italic mt-1">
                              Student Note: {b.studentNotes}
                            </p>
                          )}
                        </div>
                        <span className="rounded-full bg-[#0B1B48] px-3 py-1 text-[11px] font-bold text-[#FBBF24]">
                          {b.status}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <input
                          type="url"
                          placeholder="Google Meet / Zoom Link"
                          value={meetingLinks[b.id] ?? b.meetingLink ?? ""}
                          onChange={(e) =>
                            setMeetingLinks((prev) => ({ ...prev, [b.id]: e.target.value }))
                          }
                          className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs w-60"
                        />
                        <button
                          type="button"
                          onClick={() => handleBookingAction(b.id, "APPROVED")}
                          className="rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleBookingAction(b.id, "REJECTED")}
                          className="rounded-full bg-red-600 px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer"
                        >
                          Reject
                        </button>
                        <button
                          type="button"
                          onClick={() => handleBookingAction(b.id, "CANCELLED")}
                          className="rounded-full bg-slate-600 px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer"
                        >
                          Cancel
                        </button>
                        <div className="flex items-center gap-1">
                          <input
                            type="date"
                            onChange={(e) =>
                              setRescheduleMap((prev) => ({
                                ...prev,
                                [b.id]: { date: e.target.value, time: prev[b.id]?.time || "10:00" },
                              }))
                            }
                            className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px]"
                          />
                          <input
                            type="time"
                            onChange={(e) =>
                              setRescheduleMap((prev) => ({
                                ...prev,
                                [b.id]: { date: prev[b.id]?.date || "", time: e.target.value },
                              }))
                            }
                            className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px]"
                          />
                          <button
                            type="button"
                            onClick={() => handleBookingAction(b.id, "RESCHEDULED")}
                            className="rounded-full bg-[#6D28D9] px-3 py-1.5 text-[11px] font-bold text-white cursor-pointer"
                          >
                            Reschedule
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 7. INDEPENDENT PRICING & FREE CONTROL */}
          {tab === "pricing" && (
            <div className="space-y-6">
              {/* Individual Course Pricing */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
                <h2 className="text-base font-bold text-[#0B1B48]">
                  1. Individual Course Pricing (Independent per Course)
                </h2>
                <div className="space-y-3">
                  {data.courses.map((c) => {
                    const edit = courseEdits[c.id] ?? {
                      isFree: c.isFree,
                      priceMad: c.priceMad,
                      promoPriceMad: c.promoPriceMad ? String(c.promoPriceMad) : "",
                      isPublished: c.isPublished,
                    };
                    return (
                      <div
                        key={c.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 text-xs"
                      >
                        <div>
                          <p className="font-bold text-[#0B1B48]">{c.titleEn}</p>
                          <p className="text-slate-500">
                            {c.language.nameEn} • {c.level} •{" "}
                            <span className={edit.isFree ? "text-emerald-700 font-bold" : "text-[#6D28D9] font-bold"}>
                              {edit.isFree ? "FREE" : `${edit.priceMad} MAD`}
                            </span>
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            aria-label={`Pricing mode for ${c.titleEn}`}
                            value={edit.isFree ? "FREE" : "PAID"}
                            onChange={(e) => {
                              const makeFree = e.target.value === "FREE";
                              setCourseEdits((prev) => ({
                                ...prev,
                                [c.id]: {
                                  ...edit,
                                  isFree: makeFree,
                                  priceMad: makeFree ? 0 : edit.priceMad > 0 ? edit.priceMad : 450,
                                },
                              }));
                            }}
                            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-bold"
                          >
                            <option value="FREE">FREE – Gratuit – مجاني</option>
                            <option value="PAID">PAID – Payant – مدفوع</option>
                          </select>
                          {!edit.isFree && (
                            <>
                              <input
                                type="number"
                                min={0}
                                value={edit.priceMad}
                                onChange={(e) =>
                                  setCourseEdits((prev) => ({
                                    ...prev,
                                    [c.id]: { ...edit, priceMad: Number(e.target.value) },
                                  }))
                                }
                                className="w-24 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5"
                                title="Price in MAD"
                              />
                              <span className="font-semibold">MAD</span>
                              <input
                                type="number"
                                min={0}
                                placeholder="Promo MAD"
                                value={edit.promoPriceMad}
                                onChange={(e) =>
                                  setCourseEdits((prev) => ({
                                    ...prev,
                                    [c.id]: { ...edit, promoPriceMad: e.target.value },
                                  }))
                                }
                                className="w-24 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5"
                                title="Promo Price in MAD"
                              />
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              setCourseEdits((prev) => ({
                                ...prev,
                                [c.id]: { ...edit, isPublished: !edit.isPublished },
                              }))
                            }
                            className={`rounded-full px-3 py-1.5 font-bold cursor-pointer ${
                              edit.isPublished
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {edit.isPublished ? "Published" : "Unpublished"}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void handlePatchCourse(c.id, {
                                isFree: edit.isFree,
                                priceMad: edit.isFree ? 0 : Number(edit.priceMad),
                                promoPriceMad: edit.promoPriceMad ? Number(edit.promoPriceMad) : null,
                                isPublished: edit.isPublished,
                              })
                            }
                            className="rounded-full bg-[#0B1B48] px-4 py-1.5 font-bold text-white hover:bg-[#6D28D9] cursor-pointer"
                          >
                            Save Changes
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Individual Recorded Lesson Pricing */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
                <h2 className="text-base font-bold text-[#0B1B48]">
                  2. Individual Recorded Lesson Pricing (Independent per Lesson)
                </h2>
                <div className="max-h-96 overflow-y-auto space-y-2.5 pr-1">
                  {data.lessons.map((l) => {
                    const edit = lessonEdits[l.id] ?? {
                      isFree: l.isFree,
                      priceMad: l.priceMad,
                      isPublished: l.isPublished,
                    };
                    return (
                      <div
                        key={l.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-3 text-xs"
                      >
                        <div>
                          <p className="font-bold text-[#0B1B48]">{l.titleEn}</p>
                          <p className="text-slate-500">{l.course.titleEn}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            aria-label={`Pricing mode for ${l.titleEn}`}
                            value={edit.isFree ? "FREE" : "PAID"}
                            onChange={(e) => {
                              const makeFree = e.target.value === "FREE";
                              setLessonEdits((prev) => ({
                                ...prev,
                                [l.id]: {
                                  ...edit,
                                  isFree: makeFree,
                                  priceMad: makeFree ? 0 : edit.priceMad > 0 ? edit.priceMad : 50,
                                },
                              }));
                            }}
                            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-bold"
                          >
                            <option value="FREE">FREE – Gratuit – مجاني</option>
                            <option value="PAID">PAID – Payant – مدفوع</option>
                          </select>
                          {!edit.isFree && (
                            <input
                              type="number"
                              min={0}
                              value={edit.priceMad}
                              onChange={(e) =>
                                setLessonEdits((prev) => ({
                                  ...prev,
                                  [l.id]: { ...edit, priceMad: Number(e.target.value) },
                                }))
                              }
                              className="w-20 rounded-xl border border-slate-200 bg-white px-2 py-1.5"
                            />
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              setLessonEdits((prev) => ({
                                ...prev,
                                [l.id]: { ...edit, isPublished: !edit.isPublished },
                              }))
                            }
                            className={`rounded-full px-3 py-1.5 font-bold cursor-pointer ${
                              edit.isPublished
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {edit.isPublished ? "Published" : "Unpublished"}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void handlePatchLesson(l.id, {
                                isFree: edit.isFree,
                                priceMad: edit.isFree ? 0 : Number(edit.priceMad),
                                isPublished: edit.isPublished,
                              })
                            }
                            className="rounded-full bg-[#0B1B48] px-4 py-1.5 font-bold text-white hover:bg-[#6D28D9] cursor-pointer"
                          >
                            Save Changes
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Individual Live Slot Pricing */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
                <h2 className="text-base font-bold text-[#0B1B48]">
                  3. Individual Live Session Pricing (Independent per Slot)
                </h2>
                <div className="space-y-2.5">
                  {data.slots.map((s) => {
                    const edit = slotEdits[s.id] ?? {
                      isFree: s.isFree,
                      priceMad: s.priceMad,
                      isAvailable: s.isAvailable,
                    };
                    return (
                      <div
                        key={s.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-3 text-xs"
                      >
                        <div dir="ltr">
                          <span className="font-bold text-[#0B1B48]">
                            {formatMoroccoDate(s.startTime, locale)}{" "}
                            {formatMoroccoTime(s.startTime, locale)}
                          </span>{" "}
                          • {s.language?.nameEn || "Any"}
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            aria-label={`Pricing mode for slot ${s.id}`}
                            value={edit.isFree ? "FREE" : "PAID"}
                            onChange={(e) => {
                              const makeFree = e.target.value === "FREE";
                              setSlotEdits((prev) => ({
                                ...prev,
                                [s.id]: {
                                  ...edit,
                                  isFree: makeFree,
                                  priceMad: makeFree ? 0 : edit.priceMad > 0 ? edit.priceMad : 150,
                                },
                              }));
                            }}
                            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-bold"
                          >
                            <option value="FREE">FREE – Gratuit – مجاني</option>
                            <option value="PAID">PAID – Payant – مدفوع</option>
                          </select>
                          {!edit.isFree && (
                            <input
                              type="number"
                              min={0}
                              value={edit.priceMad}
                              onChange={(e) =>
                                setSlotEdits((prev) => ({
                                  ...prev,
                                  [s.id]: { ...edit, priceMad: Number(e.target.value) },
                                }))
                              }
                              className="w-20 rounded-xl border border-slate-200 bg-white px-2 py-1.5"
                            />
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              setSlotEdits((prev) => ({
                                ...prev,
                                [s.id]: { ...edit, isAvailable: !edit.isAvailable },
                              }))
                            }
                            className={`rounded-full px-3 py-1.5 font-bold cursor-pointer ${
                              edit.isAvailable
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-slate-200 text-slate-600"
                            }`}
                          >
                            {edit.isAvailable ? "Published" : "Hidden"}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void handlePatchSlot(s.id, {
                                isFree: edit.isFree,
                                priceMad: edit.isFree ? 0 : Number(edit.priceMad),
                                isAvailable: edit.isAvailable,
                              })
                            }
                            className="rounded-full bg-[#0B1B48] px-4 py-1.5 font-bold text-white hover:bg-[#6D28D9] cursor-pointer"
                          >
                            Save Changes
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 8. QUIZZES */}
          {tab === "quizzes" && (
            <div className="grid gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleCreateQuiz}
                className="rounded-3xl border border-slate-200 bg-white p-6 space-y-3 shadow-xs lg:col-span-5"
              >
                <h2 className="text-base font-bold text-[#0B1B48]">Create Quiz</h2>
                <select
                  value={newQuiz.courseId}
                  onChange={(e) => setNewQuiz({ ...newQuiz, courseId: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                >
                  {data.courses.map((c) => (
                    <option key={c.id} value={c.id}>{c.titleEn}</option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  placeholder="Quiz Title (EN)"
                  value={newQuiz.titleEn}
                  onChange={(e) => setNewQuiz({ ...newQuiz, titleEn: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="Question (EN)"
                  value={newQuiz.questionEn}
                  onChange={(e) => setNewQuiz({ ...newQuiz, questionEn: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="Option 1"
                  value={newQuiz.opt1}
                  onChange={(e) => setNewQuiz({ ...newQuiz, opt1: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="Option 2"
                  value={newQuiz.opt2}
                  onChange={(e) => setNewQuiz({ ...newQuiz, opt2: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="Option 3"
                  value={newQuiz.opt3}
                  onChange={(e) => setNewQuiz({ ...newQuiz, opt3: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <select
                  value={newQuiz.correctIndex}
                  onChange={(e) => setNewQuiz({ ...newQuiz, correctIndex: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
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

              <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-3 shadow-xs lg:col-span-7">
                <h2 className="text-base font-bold text-[#0B1B48]">
                  Quizzes ({data.quizzes.length})
                </h2>
                {data.quizzes.map((q) => (
                  <div
                    key={q.id}
                    className="flex items-center justify-between rounded-2xl border border-slate-200 bg-[#F8FAFC] p-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#0B1B48]">{q.titleEn}</p>
                      <p className="text-slate-500">
                        {q.course.titleEn} • {q.questions.length} questions • {q._count.attempts} attempts
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/quizzes/${q.id}`, { method: "DELETE" });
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

          {/* 9. WEBSITE SETTINGS & ADMIN SECURITY */}
          {tab === "settings" && (
            <div className="space-y-6">
              {/* Admin Account Security */}
              <form
                onSubmit={handleUpdateAdminAccount}
                className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs"
              >
                <h2 className="text-base font-bold text-[#0B1B48] flex items-center gap-2">
                  <KeyRound className="h-4 w-4 text-[#6D28D9]" />
                  Administrator Security (Username & Password)
                </h2>
                <div className="grid gap-4 sm:grid-cols-4">
                  <input
                    type="text"
                    placeholder="Admin Username"
                    value={adminAccountForm.newUsername}
                    onChange={(e) =>
                      setAdminAccountForm({ ...adminAccountForm, newUsername: e.target.value })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Display Name"
                    value={adminAccountForm.fullName}
                    onChange={(e) =>
                      setAdminAccountForm({ ...adminAccountForm, fullName: e.target.value })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <input
                    type="password"
                    required
                    placeholder="Current Password (required)"
                    value={adminAccountForm.currentPassword}
                    onChange={(e) =>
                      setAdminAccountForm({ ...adminAccountForm, currentPassword: e.target.value })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <input
                    type="password"
                    minLength={8}
                    placeholder="New Password (optional)"
                    value={adminAccountForm.newPassword}
                    onChange={(e) =>
                      setAdminAccountForm({ ...adminAccountForm, newPassword: e.target.value })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-full bg-[#0B1B48] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#6D28D9] cursor-pointer"
                >
                  Update Admin Credentials
                </button>
              </form>

              {/* Website Settings */}
              <form
                onSubmit={handleSaveSettings}
                className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs"
              >
                <h2 className="text-base font-bold text-[#0B1B48]">
                  Website Name, Logo, Homepage Text, Contact & Social Links
                </h2>
                <div className="grid gap-4 sm:grid-cols-3">
                  <input
                    type="text"
                    placeholder="Website / Brand Name"
                    value={String(settingsForm.brandName || "")}
                    onChange={(e) => setSettingsForm({ ...settingsForm, brandName: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Custom Logo URL (optional)"
                    value={String(settingsForm.logoUrl || "")}
                    onChange={(e) => setSettingsForm({ ...settingsForm, logoUrl: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Location"
                    value={String(settingsForm.locationText || "")}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, locationText: e.target.value })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-4">
                  <input
                    type="email"
                    placeholder="Contact Email"
                    value={String(settingsForm.contactEmail || "")}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, contactEmail: e.target.value })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Phone"
                    value={String(settingsForm.contactPhone || "")}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, contactPhone: e.target.value })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="WhatsApp (212...)"
                    value={String(settingsForm.whatsappNumber || "")}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Instagram Handle"
                    value={String(settingsForm.instagramHandle || "")}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, instagramHandle: e.target.value })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  <textarea
                    rows={3}
                    placeholder="Sofia Bio (EN)"
                    value={String(settingsForm.sofiaBioEn || "")}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, sofiaBioEn: e.target.value })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <textarea
                    rows={3}
                    placeholder="Sofia Bio (FR)"
                    value={String(settingsForm.sofiaBioFr || "")}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, sofiaBioFr: e.target.value })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <textarea
                    rows={3}
                    placeholder="Sofia Bio (AR)"
                    value={String(settingsForm.sofiaBioAr || "")}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, sofiaBioAr: e.target.value })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-full bg-[#6D28D9] px-6 py-2.5 text-xs font-bold text-white cursor-pointer"
                >
                  Save Website Settings
                </button>
              </form>

              {/* Broadcast Announcement + Contact Messages */}
              <div className="grid gap-6 lg:grid-cols-2">
                <form
                  onSubmit={async (e) => {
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
                  }}
                  className="rounded-3xl border border-slate-200 bg-white p-6 space-y-3 shadow-xs"
                >
                  <h3 className="text-base font-bold text-[#0B1B48] flex items-center gap-2">
                    <Megaphone className="h-4 w-4 text-[#6D28D9]" />
                    Broadcast Announcement
                  </h3>
                  <input
                    type="text"
                    required
                    placeholder="Title"
                    value={announcement.titleEn}
                    onChange={(e) =>
                      setAnnouncement({
                        ...announcement,
                        titleEn: e.target.value,
                        titleFr: e.target.value,
                        titleAr: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <textarea
                    required
                    placeholder="Message..."
                    value={announcement.messageEn}
                    onChange={(e) =>
                      setAnnouncement({
                        ...announcement,
                        messageEn: e.target.value,
                        messageFr: e.target.value,
                        messageAr: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-[#FBBF24] px-5 py-2 text-xs font-bold text-[#071030] cursor-pointer"
                  >
                    Send to All Students
                  </button>
                </form>

                <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-3 shadow-xs">
                  <h3 className="text-base font-bold text-[#0B1B48]">
                    Contact Messages ({data.contactMessages.length})
                  </h3>
                  <div className="max-h-56 overflow-y-auto space-y-2">
                    {data.contactMessages.map((m) => (
                      <div key={m.id} className="rounded-xl border border-slate-100 bg-[#F8FAFC] p-3 text-xs">
                        <p className="font-bold text-[#0B1B48]">
                          {m.name} ({m.email})
                        </p>
                        <p className="text-[#6D28D9] font-semibold">{m.subject}</p>
                        <p className="text-slate-600">{m.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
