import type { Metadata } from "next";
import { Poppins, Inter, Cairo } from "next/font/google";
import { cookies } from "next/headers";
import "./globals.css";
import { LanguageProvider } from "@/components/LanguageProvider";
import { Locale, isRtl } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";

const poppins = Poppins({
  subsets: ["latin"],
  variable: "--font-poppins",
  weight: ["500", "600", "700", "800"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
});

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
  weight: ["400", "500", "600", "700", "800"],
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await prisma.siteSettings
    .findUnique({ where: { id: "default" }, select: { brandName: true, sloganEn: true } })
    .catch(() => null);
  const brand = settings?.brandName || "SOPHIA ASSOCIATION";
  const slogan = settings?.sloganEn || "Learn Languages. Open New Worlds.";
  return {
    title: `${brand} | ${slogan}`,
    description:
      "Academic Support & Foreign Languages (French, English, Spanish, German). Live online lessons and recorded courses.",
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const langCookie = cookieStore.get("sofia_lang")?.value;
  const initialLocale: Locale =
    langCookie === "en" || langCookie === "ar" || langCookie === "fr"
      ? langCookie
      : "fr";

  return (
    <html
      lang={initialLocale}
      dir={isRtl(initialLocale) ? "rtl" : "ltr"}
      className={`${poppins.variable} ${inter.variable} ${cairo.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F8FAFC] text-[#0B1B48] overflow-x-hidden">
        <LanguageProvider initialLocale={initialLocale}>
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
