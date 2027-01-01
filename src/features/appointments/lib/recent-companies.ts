const KEY = "barberflow_recent_companies";
const MAX = 5;

function parseSlugs(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed
          .filter((v): v is string => typeof v === "string")
          .map((v) => v.trim())
          .filter(Boolean)
          .slice(0, MAX)
      : [];
  } catch {
    return [];
  }
}

export function getRecentCompanySlugs(): string[] {
  if (typeof window === "undefined") return [];
  try {
    return parseSlugs(window.localStorage.getItem(KEY));
  } catch {
    return [];
  }
}

export function rememberCompanySlug(companySlug: string): string[] {
  const slug = companySlug.trim();
  if (typeof window === "undefined" || !slug) return getRecentCompanySlugs();
  try {
    const next = [
      slug,
      ...getRecentCompanySlugs().filter((s) => s !== slug),
    ].slice(0, MAX);
    window.localStorage.setItem(KEY, JSON.stringify(next));
    return next;
  } catch {
    return [slug];
  }
}
