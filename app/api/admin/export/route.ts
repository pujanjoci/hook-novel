import { NextResponse } from "next/server";
import { getAllNovels } from "@/services/novels";
import { getAllChapters } from "@/services/chapters";
import { getSiteSettings } from "@/lib/siteSettings";

export async function GET() {
  const [novels, settings] = await Promise.all([
    getAllNovels(),
    getSiteSettings(),
  ]);

  const novelsWithChapters = await Promise.all(
    novels.map(async (novel) => {
      const chapters = await getAllChapters(novel.id);
      return {
        ...novel,
        chapters,
      };
    })
  );

  const payload = {
    exportedAt: new Date().toISOString(),
    settings,
    novels: novelsWithChapters,
  };

  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="hooknovel-catalog-export.json"',
      "Cache-Control": "no-store",
    },
  });
}
