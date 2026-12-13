import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { SofiaLogo } from "@/components/SofiaLogo";
import { CertificatePrintButton } from "@/components/CertificatePrintButton";

export const dynamic = "force-dynamic";

export default async function CertificatePage({
  params,
}: {
  params: Promise<{ referenceCode: string }>;
}) {
  const { referenceCode } = await params;

  const cert = await prisma.certificate.findUnique({
    where: { referenceCode },
    include: { course: { include: { language: true } } },
  });

  if (!cert) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-[#F5EFE6] px-4 py-10 flex flex-col items-center justify-center">
      <div className="no-print mb-6 flex items-center gap-4">
        <Link
          href="/dashboard"
          className="rounded-full border border-[#E8DECB] bg-white px-5 py-2.5 text-xs font-semibold text-[#0F172A] hover:bg-slate-50"
        >
          ← Back to Portal
        </Link>
        <CertificatePrintButton />
      </div>

      <div className="w-full max-w-4xl rounded-3xl border-[10px] border-double border-[#C89B3C] bg-[#FDFCFB] p-10 sm:p-16 shadow-2xl text-center space-y-8">
        <div className="flex justify-center">
          <SofiaLogo size="lg" />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#E11D48]">
            Certificate of Achievement
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#0B1B48]">
            SOPHIA ASSOCIATION
          </h1>
          <p className="text-sm text-slate-500 italic">
            Learn Languages. Open New Worlds. • Centre Tinejdad
          </p>
        </div>

        <div className="space-y-3 py-4">
          <p className="text-sm uppercase tracking-widest text-slate-500">
            This is to certify that
          </p>
          <p className="font-display text-3xl sm:text-4xl font-bold text-[#6D28D9]">
            {cert.studentName}
          </p>
          <p className="text-sm text-slate-600">
            has successfully completed all requirements for the course
          </p>
          <p className="font-display text-xl sm:text-2xl font-bold text-[#0F172A]">
            {cert.courseTitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-[#E8DECB] pt-8 text-sm">
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-400">
              Completion Date
            </p>
            <p className="mt-1 font-semibold text-[#0F172A]">
              {new Intl.DateTimeFormat("en-GB", {
                year: "numeric",
                month: "long",
                day: "numeric",
              }).format(cert.issuedAt)}
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-400">
              Instructor
            </p>
            <p className="mt-1 font-display text-lg font-bold text-[#0F172A]">
              {cert.instructorName}
            </p>
            <p className="text-[11px] text-slate-500">
              Errachidia, Morocco
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-400">
              Certificate Reference
            </p>
            <p className="mt-1 font-mono text-sm font-bold text-[#6D28D9]">
              {cert.referenceCode}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
