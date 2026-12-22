import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

export async function POST(request: NextRequest) {
  const expectedKey = process.env.GAS_KEY?.trim();
  const providedKey = request.headers.get("x-api-key")?.trim();

  if (!expectedKey || providedKey !== expectedKey) {
    return NextResponse.json(
      { revalidated: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  let slug: string | undefined;
  try {
    const body = (await request.json()) as { slug?: string };
    if (typeof body?.slug === "string" && body.slug.trim()) {
      slug = body.slug.trim();
    }
  } catch {
    // Empty body is valid
  }

  revalidatePath("/", "layout");
  revalidatePath("/novels", "layout");
  if (slug) {
    revalidatePath(`/novels/${slug}`, "layout");
  }

  return NextResponse.json({ revalidated: true });
}
