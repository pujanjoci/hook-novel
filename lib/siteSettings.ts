import fs from "fs/promises";
import path from "path";

export interface SiteSettings {
  siteName: string;
  tagline: string;
  contactEmail: string;
  showSpotlight: boolean;
  featuredLimit: 4 | 8 | 12;
  showWriteLinkInHeader: boolean;
  announcementBanner: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  siteName: "hooknovel",
  tagline: "Serialized fiction, thoughtfully typeset.",
  contactEmail: "hello@hooknovel.com",
  showSpotlight: true,
  featuredLimit: 4,
  showWriteLinkInHeader: true,
  announcementBanner: "",
};

const SETTINGS_FILE = path.join(process.cwd(), "data", "site-settings.json");

function normalizeSettings(raw: Partial<SiteSettings> | null | undefined): SiteSettings {
  const limitRaw = Number(raw?.featuredLimit);
  const featuredLimit: 4 | 8 | 12 =
    limitRaw === 8 || limitRaw === 12 ? limitRaw : 4;

  return {
    siteName:
      typeof raw?.siteName === "string" && raw.siteName.trim()
        ? raw.siteName.trim()
        : DEFAULT_SITE_SETTINGS.siteName,
    tagline:
      typeof raw?.tagline === "string"
        ? raw.tagline.trim()
        : DEFAULT_SITE_SETTINGS.tagline,
    contactEmail:
      typeof raw?.contactEmail === "string"
        ? raw.contactEmail.trim()
        : DEFAULT_SITE_SETTINGS.contactEmail,
    showSpotlight:
      typeof raw?.showSpotlight === "boolean"
        ? raw.showSpotlight
        : DEFAULT_SITE_SETTINGS.showSpotlight,
    featuredLimit,
    showWriteLinkInHeader:
      typeof raw?.showWriteLinkInHeader === "boolean"
        ? raw.showWriteLinkInHeader
        : DEFAULT_SITE_SETTINGS.showWriteLinkInHeader,
    announcementBanner:
      typeof raw?.announcementBanner === "string"
        ? raw.announcementBanner.trim()
        : DEFAULT_SITE_SETTINGS.announcementBanner,
  };
}

export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    const rawText = await fs.readFile(SETTINGS_FILE, "utf8");
    const parsed = JSON.parse(rawText) as Partial<SiteSettings>;
    return normalizeSettings(parsed);
  } catch {
    return { ...DEFAULT_SITE_SETTINGS };
  }
}

export async function saveSiteSettings(
  partial: Partial<SiteSettings>
): Promise<SiteSettings> {
  const current = await getSiteSettings();
  const next = normalizeSettings({ ...current, ...partial });

  try {
    await fs.mkdir(path.dirname(SETTINGS_FILE), { recursive: true });
    await fs.writeFile(SETTINGS_FILE, JSON.stringify(next, null, 2), "utf8");
  } catch (err) {
    console.error("[hook-novel] Failed to write site-settings.json:", err);
  }

  return next;
}
