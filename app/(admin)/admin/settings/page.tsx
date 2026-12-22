import {
  getAdminSettingsAction,
  testSheetsConnectionAction,
} from "@/services/admin";
import AdminSettingsClient from "@/components/admin/AdminSettingsClient";

export default async function AdminSettingsPage() {
  const [settings, connection] = await Promise.all([
    getAdminSettingsAction(),
    testSheetsConnectionAction(),
  ]);

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-border">
        <h1 className="font-serif text-3xl font-medium tracking-tight text-text">
          Admin Settings
        </h1>
        <p className="text-text-secondary text-sm mt-1">
          Configure site presentation, verify Google Sheets health, and manage cache &amp; exports.
        </p>
      </div>

      <AdminSettingsClient
        initialSettings={settings}
        initialConnection={connection}
      />
    </div>
  );
}
