// ============================================
// hook-novel — Admin Data Service (Server Actions)
// ============================================

"use server";

import { revalidatePath } from "next/cache";
import { fetchGAS } from "@/lib/api";
import {
  getSiteSettings,
  saveSiteSettings,
  type SiteSettings,
} from "@/lib/siteSettings";
import type { DashboardStats } from "@/lib/types";

/**
 * Fetch total statistics for the admin dashboard.
 */
export async function getDashboardStats(): Promise<DashboardStats> {
  const response = await fetchGAS<DashboardStats>("getDashboardStats", {
    cache: "no-store",
  });

  if (!response.success) {
    return {
      novelCount: 0,
      publishedChapters: 0,
      draftChapters: 0,
      totalWordCount: 0,
    };
  }

  return response.data;
}

export async function getAdminSettingsAction(): Promise<SiteSettings> {
  return getSiteSettings();
}

export async function updateAdminSettingsAction(
  data: Partial<SiteSettings>
): Promise<{ ok: boolean; settings: SiteSettings; error?: string }> {
  try {
    const settings = await saveSiteSettings(data);
    revalidatePath("/", "layout");
    revalidatePath("/novels", "layout");
    revalidatePath("/admin", "layout");
    return { ok: true, settings };
  } catch (err) {
    const fallback = await getSiteSettings();
    return {
      ok: false,
      settings: fallback,
      error: err instanceof Error ? err.message : "Failed to save site settings",
    };
  }
}

export async function revalidateSiteCacheAction(): Promise<{
  ok: boolean;
  revalidatedAt: string;
}> {
  revalidatePath("/", "layout");
  revalidatePath("/novels", "layout");
  revalidatePath("/novels/[slug]", "layout");
  revalidatePath("/admin", "layout");
  return {
    ok: true,
    revalidatedAt: new Date().toISOString(),
  };
}

export async function testSheetsConnectionAction(): Promise<{
  configured: boolean;
  connected: boolean;
  latencyMs: number;
  stats: DashboardStats | null;
  endpointHost: string | null;
  error?: string;
}> {
  const endpoint = process.env.GAS_ENDPOINT?.trim() || "";
  const hasKey = Boolean(process.env.GAS_KEY?.trim());
  let endpointHost: string | null = null;
  if (endpoint) {
    try {
      endpointHost = new URL(endpoint).hostname;
    } catch {
      endpointHost = "configured";
    }
  }

  if (!endpoint || !hasKey) {
    return {
      configured: false,
      connected: false,
      latencyMs: 0,
      stats: null,
      endpointHost,
      error: "GAS_ENDPOINT or GAS_KEY is missing in .env.local",
    };
  }

  const start = Date.now();
  const res = await fetchGAS<DashboardStats>("getDashboardStats", {
    cache: "no-store",
  });
  const latencyMs = Date.now() - start;

  if (!res.success) {
    return {
      configured: true,
      connected: false,
      latencyMs,
      stats: null,
      endpointHost,
      error: res.error || "Failed to reach Google Apps Script",
    };
  }

  return {
    configured: true,
    connected: true,
    latencyMs,
    stats: res.data,
    endpointHost,
  };
}
