"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Database,
  Download,
  Loader2,
  PenLine,
  RefreshCw,
  Save,
  Server,
  XCircle,
} from "lucide-react";
import type { SiteSettings } from "@/lib/siteSettings";
import type { DashboardStats } from "@/lib/types";
import {
  revalidateSiteCacheAction,
  testSheetsConnectionAction,
  updateAdminSettingsAction,
} from "@/services/admin";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

interface ConnectionSnapshot {
  configured: boolean;
  connected: boolean;
  latencyMs: number;
  stats: DashboardStats | null;
  endpointHost: string | null;
  error?: string;
}

interface AdminSettingsClientProps {
  initialSettings: SiteSettings;
  initialConnection: ConnectionSnapshot;
}

export default function AdminSettingsClient({
  initialSettings,
  initialConnection,
}: AdminSettingsClientProps) {
  const [form, setForm] = useState<SiteSettings>(initialSettings);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  const [conn, setConn] = useState<ConnectionSnapshot>(initialConnection);
  const [testingConn, setTestingConn] = useState(false);

  const [revalidating, setRevalidating] = useState(false);
  const [lastRevalidatedAt, setLastRevalidatedAt] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveMessage(null);
    try {
      const res = await updateAdminSettingsAction(form);
      if (res.ok) {
        setForm(res.settings);
        setSaveMessage({
          type: "ok",
          text: "Site settings saved and applied to public pages.",
        });
      } else {
        setSaveMessage({
          type: "error",
          text: res.error || "Failed to save settings.",
        });
      }
    } catch (err) {
      setSaveMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save settings.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleTestConnection = async () => {
    setTestingConn(true);
    try {
      const next = await testSheetsConnectionAction();
      setConn(next);
    } finally {
      setTestingConn(false);
    }
  };

  const handleRevalidate = async () => {
    setRevalidating(true);
    try {
      const res = await revalidateSiteCacheAction();
      if (res.ok) {
        setLastRevalidatedAt(res.revalidatedAt);
      }
    } finally {
      setRevalidating(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Section 1: Site Identity & Reader Display */}
      <form
        onSubmit={handleSave}
        className="bg-surface border border-border rounded-xl p-6 space-y-6"
      >
        <div className="space-y-1">
          <h2 className="font-serif text-xl font-medium text-text">
            Site Identity &amp; Reader Display
          </h2>
          <p className="text-xs text-text-secondary">
            Controls branding, homepage layout, and public navigation across the reader site.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Input
            label="Site Name"
            value={form.siteName}
            onChange={(e) => setForm((p) => ({ ...p, siteName: e.target.value }))}
            placeholder="hooknovel"
            required
          />
          <Input
            label="Contact Email"
            type="email"
            value={form.contactEmail}
            onChange={(e) =>
              setForm((p) => ({ ...p, contactEmail: e.target.value }))
            }
            placeholder="hello@hooknovel.com"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Input
            label="Tagline"
            value={form.tagline}
            onChange={(e) => setForm((p) => ({ ...p, tagline: e.target.value }))}
            placeholder="Serialized fiction, thoughtfully typeset."
          />

          <div className="space-y-1.5">
            <label
              htmlFor="featured-limit"
              className="block text-xs font-medium text-text-secondary font-sans"
            >
              Featured Stories on Homepage
            </label>
            <select
              id="featured-limit"
              value={form.featuredLimit}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  featuredLimit: Number(e.target.value) as 4 | 8 | 12,
                }))
              }
              className="w-full px-3 py-2 text-sm font-sans bg-bg text-text border border-border rounded-lg focus:outline-none focus:border-accent"
            >
              <option value={4}>4 novels</option>
              <option value={8}>8 novels</option>
              <option value={12}>12 novels</option>
            </select>
          </div>
        </div>

        <Input
          label="Announcement Banner (optional)"
          value={form.announcementBanner}
          onChange={(e) =>
            setForm((p) => ({ ...p, announcementBanner: e.target.value }))
          }
          placeholder="Leave empty to hide the top announcement bar"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <label className="flex items-start gap-3 p-3.5 rounded-lg bg-bg border border-border cursor-pointer">
            <input
              type="checkbox"
              checked={form.showSpotlight}
              onChange={(e) =>
                setForm((p) => ({ ...p, showSpotlight: e.target.checked }))
              }
              className="mt-0.5 w-4 h-4 accent-accent"
            />
            <span className="space-y-0.5">
              <span className="block text-xs font-medium text-text">
                Show Homepage Spotlight
              </span>
              <span className="block text-[11px] text-text-muted">
                Display the lead featured novel hero card at the top of /.
              </span>
            </span>
          </label>

          <label className="flex items-start gap-3 p-3.5 rounded-lg bg-bg border border-border cursor-pointer">
            <input
              type="checkbox"
              checked={form.showWriteLinkInHeader}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  showWriteLinkInHeader: e.target.checked,
                }))
              }
              className="mt-0.5 w-4 h-4 accent-accent"
            />
            <span className="space-y-0.5">
              <span className="block text-xs font-medium text-text">
                Show &ldquo;Write&rdquo; Link in Header
              </span>
              <span className="block text-[11px] text-text-muted">
                Show a shortcut to /write in the public navigation bar.
              </span>
            </span>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-border">
          <div className="text-xs">
            {saveMessage && (
              <span
                className={
                  saveMessage.type === "ok" ? "text-accent" : "text-danger"
                }
              >
                {saveMessage.text}
              </span>
            )}
          </div>

          <Button type="submit" disabled={saving} size="sm">
            {saving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            <span>{saving ? "Saving..." : "Save Settings"}</span>
          </Button>
        </div>
      </form>

      {/* Section 2: Google Sheets Backend Health */}
      <div className="bg-surface border border-border rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="font-serif text-xl font-medium text-text flex items-center gap-2">
              <Server className="w-4.5 h-4.5 text-accent" />
              <span>Google Sheets Backend</span>
            </h2>
            <p className="text-xs text-text-secondary">
              Live connection diagnostics for your Google Apps Script endpoint.
            </p>
          </div>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleTestConnection}
            disabled={testingConn}
          >
            {testingConn ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" />
            )}
            <span>{testingConn ? "Testing..." : "Test Connection"}</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-lg bg-bg border border-border space-y-1">
            <span className="text-text-muted block">Status</span>
            <span className="inline-flex items-center gap-1.5 font-medium text-text">
              {conn.connected ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-accent" />
                  <span>Connected</span>
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4 text-danger" />
                  <span>{conn.configured ? "Connection Failed" : "Not Configured"}</span>
                </>
              )}
            </span>
          </div>

          <div className="p-4 rounded-lg bg-bg border border-border space-y-1">
            <span className="text-text-muted block">Endpoint Host</span>
            <span className="font-mono text-text truncate block">
              {conn.endpointHost || "—"}
            </span>
          </div>

          <div className="p-4 rounded-lg bg-bg border border-border space-y-1">
            <span className="text-text-muted block">Response Latency</span>
            <span className="font-mono text-text tabular-nums">
              {conn.connected ? `${conn.latencyMs} ms` : "—"}
            </span>
          </div>
        </div>

        {conn.error && (
          <div className="p-3 rounded-lg bg-danger-soft border border-danger/30 text-xs text-danger">
            {conn.error}
          </div>
        )}
      </div>

      {/* Section 3: Cache & Data Operations */}
      <div className="bg-surface border border-border rounded-xl p-6 space-y-5">
        <div className="space-y-1">
          <h2 className="font-serif text-xl font-medium text-text">
            Cache &amp; Data Tools
          </h2>
          <p className="text-xs text-text-secondary">
            Refresh Next.js cached routes, export your catalog, or inspect local Writer Studio storage.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleRevalidate}
            disabled={revalidating}
          >
            {revalidating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" />
            )}
            <span>{revalidating ? "Revalidating..." : "Revalidate Site Cache"}</span>
          </Button>

          <a href="/api/admin/export">
            <Button type="button" variant="secondary" size="sm">
              <Download className="w-3.5 h-3.5" />
              <span>Export Catalog JSON</span>
            </Button>
          </a>

          <Link href="/write/db-storage">
            <Button type="button" variant="secondary" size="sm">
              <Database className="w-3.5 h-3.5" />
              <span>LocalStorage DB Explorer</span>
            </Button>
          </Link>

          <Link href="/write">
            <Button type="button" variant="ghost" size="sm">
              <PenLine className="w-3.5 h-3.5" />
              <span>Open Writer Studio</span>
            </Button>
          </Link>
        </div>

        {lastRevalidatedAt && (
          <p className="text-xs text-accent">
            Cache revalidated at {new Date(lastRevalidatedAt).toLocaleTimeString()}.
          </p>
        )}
      </div>
    </div>
  );
}
