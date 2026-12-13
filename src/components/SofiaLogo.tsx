"use client";

import React from "react";
import { useLanguage } from "./LanguageProvider";

export function SofiaLogo({
  light = false,
  size = "md",
  brandName = "SOPHIA ASSOCIATION",
  logoUrl,
}: {
  light?: boolean;
  size?: "sm" | "md" | "lg";
  brandName?: string;
  logoUrl?: string | null;
}) {
  const { t } = useLanguage();
  const iconSize = size === "sm" ? 42 : size === "lg" ? 64 : 48;
  const parts = brandName.trim().split(/\s+/);
  const firstWord = parts[0] || "SOPHIA";
  const restWords = parts.slice(1).join(" ");

  return (
    <div className="inline-flex items-center gap-3 select-none">
      {logoUrl ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={logoUrl}
          alt={brandName}
          style={{ width: iconSize, height: iconSize }}
          className="shrink-0 rounded-full object-cover border border-[#F59E0B] bg-white shadow-sm"
        />
      ) : (
        <svg
          width={iconSize}
          height={iconSize}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-label={brandName}
          className="shrink-0 drop-shadow-sm"
        >
          <circle cx="50" cy="50" r="47" fill="#FFFFFF" stroke="#0B1B48" strokeWidth="2.5" />
          <circle cx="50" cy="50" r="43.5" stroke="#F59E0B" strokeWidth="1.5" strokeOpacity="0.85" />
          <polygon points="50,10 51.6,14 56,14 52.5,16.5 53.8,20.5 50,18 46.2,20.5 47.5,16.5 44,14 48.4,14" fill="#E11D48" />
          <circle cx="35" cy="18" r="2.2" fill="#E11D48" />
          <circle cx="65" cy="18" r="2.2" fill="#E11D48" />
          <circle cx="24" cy="25" r="1.8" fill="#F59E0B" />
          <circle cx="76" cy="25" r="1.8" fill="#F59E0B" />
          <polygon points="50,21 76,30 50,39 24,30" fill="#0D248A" />
          <path d="M33 34.5V43C33 43 40 48 50 48C60 48 67 43 67 43V34.5L50 40.5L33 34.5Z" fill="#0B1B48" />
          <path d="M74 31V44" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="74" cy="45.5" r="2.5" fill="#F59E0B" />
          <text
            x="50"
            y="67"
            textAnchor="middle"
            fill="#E11D48"
            fontSize="19"
            fontWeight="900"
            fontFamily="Arial, Helvetica, sans-serif"
            letterSpacing="0.5"
          >
            {firstWord.slice(0, 8)}
          </text>
          <text
            x="50"
            y="79"
            textAnchor="middle"
            fill="#0B1B48"
            fontSize="7.2"
            fontWeight="700"
            fontFamily="Arial, sans-serif"
          >
            جمعية للدعم المدرسي واللغات
          </text>
        </svg>
      )}

      <div className="flex flex-col leading-tight">
        <span
          className={`font-display font-extrabold tracking-tight ${
            size === "sm" ? "text-base" : size === "lg" ? "text-2xl" : "text-lg"
          } ${light ? "text-white" : "text-[#0B1B48]"}`}
        >
          {firstWord}{" "}
          {restWords && <span className="text-[#E11D48]">{restWords}</span>}
        </span>
        <span
          className={`text-[10.5px] font-semibold tracking-wide ${
            light ? "text-amber-300" : "text-[#0B1B48]/70"
          }`}
        >
          {t.home.logoSub}
        </span>
      </div>
    </div>
  );
}
