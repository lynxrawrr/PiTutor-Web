import { NextResponse } from "next/server";

import { getActiveCategories } from "@/lib/queries/category.queries";

export async function GET() {
  try {
    const categories = await getActiveCategories();
    return NextResponse.json({ data: categories });
  } catch (error) {
    console.error("Failed to fetch categories:", error);
    return NextResponse.json(
      { error: "Gagal mengambil daftar kategori." },
      { status: 500 },
    );
  }
}
