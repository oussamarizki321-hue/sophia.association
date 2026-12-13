export const MOROCCO_TIMEZONE = "Africa/Casablanca";

export function formatMoroccoDate(
  dateInput: Date | string,
  locale: "en" | "fr" | "ar" = "fr"
): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  const intlLocale =
    locale === "ar" ? "ar-MA" : locale === "fr" ? "fr-MA" : "en-GB";

  return new Intl.DateTimeFormat(intlLocale, {
    timeZone: MOROCCO_TIMEZONE,
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export function formatMoroccoTime(
  dateInput: Date | string,
  locale: "en" | "fr" | "ar" = "fr"
): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  const intlLocale =
    locale === "ar" ? "ar-MA" : locale === "fr" ? "fr-MA" : "en-GB";

  return new Intl.DateTimeFormat(intlLocale, {
    timeZone: MOROCCO_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

export function formatMoroccoDateTime(
  dateInput: Date | string,
  locale: "en" | "fr" | "ar" = "fr"
): string {
  return `${formatMoroccoDate(dateInput, locale)} • ${formatMoroccoTime(dateInput, locale)} (Africa/Casablanca)`;
}
