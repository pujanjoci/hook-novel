import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { getSiteSettings } from "@/lib/siteSettings";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSiteSettings();

  return (
    <>
      {settings.announcementBanner && (
        <div className="bg-elevated border-b border-border text-xs text-text-secondary text-center py-2 px-4">
          {settings.announcementBanner}
        </div>
      )}
      <Header
        siteName={settings.siteName}
        showWriteLink={settings.showWriteLinkInHeader}
      />
      <main className="flex-1 pb-16 md:pb-0">{children}</main>
      <Footer
        siteName={settings.siteName}
        contactEmail={settings.contactEmail}
      />
    </>
  );
}
