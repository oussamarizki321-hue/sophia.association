import type { Metadata } from "next";
import { Poppins, Inter, Cairo } from "next/font/google";
import { cookies } from "next/headers";
import "./globals.css";
import { LanguageProvider } from "@/components/LanguageProvider";
import { Locale, isRtl } from "@/lib/i18n";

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

export const metadata: Metadata = {
  title: "SOPHIA ASSOCIATION | Learn Languages. Open New Worlds.",
  description:
    "Sophia Association — Academic Support & Foreign Languages (French, English, Spanish, German). Live online lessons and recorded courses.",
};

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
