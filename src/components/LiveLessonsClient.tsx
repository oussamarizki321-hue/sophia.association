"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Calendar, Clock, ExternalLink, Video, CheckCircle2 } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { pickLocalized } from "@/lib/i18n";
import { formatMoroccoDate, formatMoroccoTime } from "@/lib/timezone";

interface SlotItem {
  id: string;
  languageId: string | null;
  level: string | null;
  startTime: string;
  endTime: string;
  priceMad: number;
  isFree?: boolean;
  isTrial?: boolean;
  notes: string | null;
}

interface BookingItem {
  id: string;
  level: string;
  status: string;
  meetingLink: string | null;
  slot: { startTime: string; endTime: string };
  language: { nameEn: string; nameFr: string; nameAr: string };
}

export function LiveLessonsClient({
  languages,
  initialSlots,
  myBookings,
  isLoggedIn,
  defaultLangSlug,
  defaultLevel,
}: {
  languages: Array<Record<string, unknown>>;
  initialSlots: SlotItem[];
  myBookings: BookingItem[];
  isLoggedIn: boolean;
  defaultLangSlug?: string;
  defaultLevel?: string;
}) {
  const { locale, t } = useLanguage();
  const router = useRouter();

  const defaultLang =
    languages.find((l) => l.slug === defaultLangSlug) || languages[0];

  const [selectedLangId, setSelectedLangId] = useState<string>(
    String(defaultLang?.id || "")
  );
  const [selectedLevel, setSelectedLevel] = useState<string>(
    defaultLevel && ["BEGINNER", "INTERMEDIATE", "ADVANCED"].includes(defaultLevel)
      ? defaultLevel
      : "BEGINNER"
  );
  const [selectedSlotId, setSelectedSlotId] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const matchingSlots = initialSlots.filter((s) => {
    const langOk = !s.languageId || s.languageId === selectedLangId;
    const levelOk = !s.level || s.level === selectedLevel;
    return langOk && levelOk;
  });

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) {
      router.push("/login");
      return;
    }
    if (!selectedSlotId) return;

    setSubmitting(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch("/api/live/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slotId: selectedSlotId,
          languageId: selectedLangId,
          level: selectedLevel,
          studentNotes: notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Booking failed");
      } else {
        setMessage(t.booking.bookingSuccess);
        setSelectedSlotId("");
        setNotes("");
        router.refresh();
      }
    } catch {
      setError("Network error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex-1 bg-[#FDFCFB] py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#6D28D9]/10 px-3.5 py-1 text-xs font-semibold text-[#6D28D9]">
            <Video className="h-3.5 w-3.5" />
            Google Meet / Zoom • Africa/Casablanca
          </span>
          <h1 className="mt-3 font-display text-3xl font-bold text-[#0F172A] sm:text-4xl">
            {t.booking.title}
          </h1>
          <p className="mt-2 text-sm text-slate-600">{t.booking.subtitle}</p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Booking Form */}
          <form
            onSubmit={handleBook}
            className="rounded-3xl border border-[#E8DECB] bg-white p-6 sm:p-8 shadow-sm space-y-6 lg:col-span-7"
          >
            {message && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                <span>{message}</span>
              </div>
            )}
            {error && (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            {/* Step 1: Select Language */}
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
                1. {t.booking.selectLang}
              </label>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {languages.map((lang) => (
                  <button
                    key={String(lang.id)}
                    type="button"
                    onClick={() => {
                      setSelectedLangId(String(lang.id));
                      setSelectedSlotId("");
                    }}
                    className={`rounded-2xl border px-4 py-3 text-sm font-semibold transition cursor-pointer ${
                      selectedLangId === String(lang.id)
                        ? "border-[#6D28D9] bg-[#6D28D9] text-white"
                        : "border-[#E8DECB] bg-[#FDFCFB] text-[#0F172A] hover:bg-[#F5EFE6]"
                    }`}
                  >
                    {pickLocalized(lang, "name", locale)}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Select Level */}
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
                2. {t.booking.selectLevel}
              </label>
              <div className="grid grid-cols-3 gap-3">
                {(["BEGINNER", "INTERMEDIATE", "ADVANCED"] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => {
                      setSelectedLevel(lvl);
                      setSelectedSlotId("");
                    }}
                    className={`rounded-2xl border px-4 py-2.5 text-xs font-semibold transition cursor-pointer ${
                      selectedLevel === lvl
                        ? "border-[#0F172A] bg-[#0F172A] text-white"
                        : "border-[#E8DECB] bg-[#FDFCFB] text-[#0F172A] hover:bg-[#F5EFE6]"
                    }`}
                  >
                    {t.levels[lvl]}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 3: Available Slots */}
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
                3. {t.booking.availableSlots}
              </label>
              {matchingSlots.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#E8DECB] bg-[#F5EFE6]/50 p-6 text-center text-sm text-slate-600">
                  {t.booking.noSlots}
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {matchingSlots.map((slot) => {
                    const selected = selectedSlotId === slot.id;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => setSelectedSlotId(slot.id)}
                        className={`rounded-2xl border p-4 text-start transition cursor-pointer ${
                          selected
                            ? "border-[#6D28D9] bg-[#6D28D9]/10 ring-2 ring-[#6D28D9]/20"
                            : "border-[#E8DECB] bg-[#FDFCFB] hover:bg-[#F5EFE6]"
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-semibold text-[#0F172A]">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-[#6D28D9]" />
                            {formatMoroccoDate(slot.startTime, locale)}
                          </span>
                          <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            slot.isFree || slot.priceMad <= 0
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-[#C89B3C]/20 text-[#0F172A]"
                          }`}>
                            {slot.isFree || slot.priceMad <= 0
                              ? (slot.isTrial ? `${t.courses.free} Trial` : t.courses.free)
                              : `${slot.priceMad} ${t.courses.mad}`}
                          </span>
                        </div>
                        <div className="mt-2 flex items-center gap-1.5 text-sm font-bold text-[#0F172A]">
                          <Clock className="h-4 w-4 text-[#C89B3C]" />
                          <span dir="ltr">
                            {formatMoroccoTime(slot.startTime, locale)} –{" "}
                            {formatMoroccoTime(slot.endTime, locale)}
                          </span>
                        </div>
                        {slot.notes && (
                          <p className="mt-1 text-[11px] text-slate-500">
                            {slot.notes}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Notes */}
            <div>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t.booking.notesPlaceholder}
                className="w-full rounded-2xl border border-[#E8DECB] bg-[#FDFCFB] px-4 py-3 text-sm focus:border-[#6D28D9] focus:outline-none"
              />
            </div>

            {isLoggedIn ? (
              <button
                type="submit"
                disabled={!selectedSlotId || submitting}
                className="w-full rounded-full bg-[#6D28D9] px-6 py-3.5 text-sm font-bold text-white shadow transition hover:bg-[#5B21B6] disabled:opacity-50 cursor-pointer"
              >
                {submitting ? t.common.loading : t.booking.submitBooking}
              </button>
            ) : (
              <Link
                href="/login"
                className="block w-full rounded-full bg-[#0F172A] px-6 py-3.5 text-center text-sm font-bold text-white transition hover:bg-[#6D28D9]"
              >
                {t.nav.login} → {t.booking.submitBooking}
              </Link>
            )}
          </form>

          {/* Student's Booking Status Panel */}
          <div className="rounded-3xl border border-[#E8DECB] bg-[#F5EFE6] p-6 space-y-4 lg:col-span-5">
            <h2 className="font-display text-xl font-bold text-[#0F172A]">
              {t.dashboard.liveBookings}
            </h2>
            {!isLoggedIn ? (
              <p className="text-sm text-slate-600">
                {t.auth.loginSubtitle}
              </p>
            ) : myBookings.length === 0 ? (
              <p className="text-sm text-slate-600">
                No live lesson bookings yet.
              </p>
            ) : (
              <div className="space-y-3">
                {myBookings.map((b) => (
                  <div
                    key={b.id}
                    className="rounded-2xl border border-[#E8DECB] bg-white p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-[#0F172A]">
                        {pickLocalized(
                          b.language as unknown as Record<string, unknown>,
                          "name",
                          locale
                        )}{" "}
                        • {t.levels[b.level as keyof typeof t.levels]}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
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
                    </div>
                    <p className="text-xs text-slate-600" dir="ltr">
                      {formatMoroccoDate(b.slot.startTime, locale)} •{" "}
                      {formatMoroccoTime(b.slot.startTime, locale)}
                    </p>
                    {b.status === "APPROVED" && b.meetingLink ? (
                      <a
                        href={b.meetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#6D28D9] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#5B21B6]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        {t.booking.joinMeeting}
                      </a>
                    ) : (
                      <p className="text-[11px] text-slate-400">
                        {t.booking.awaitingLink}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
