"use client";

import React from "react";
import { Printer } from "lucide-react";

export function CertificatePrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print inline-flex items-center gap-2 rounded-full bg-[#0F172A] px-6 py-3 text-sm font-semibold text-white shadow transition hover:bg-[#6D28D9] cursor-pointer"
    >
      <Printer className="h-4 w-4" />
      Print / Save PDF
    </button>
  );
}
