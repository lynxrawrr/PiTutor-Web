import { NextResponse, type NextRequest } from "next/server";

import { getCourseList } from "@/lib/queries/course.queries";

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 100;

function parseLimit(raw: string | null) {
  if (!raw) return DEFAULT_LIMIT;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed < 1) return DEFAULT_LIMIT;
  return Math.min(parsed, MAX_LIMIT);
}

export async function GET(request: NextRequest) {
  const limit = parseLimit(request.nextUrl.searchParams.get("limit"));
  const courses = await getCourseList(limit);

  return NextResponse.json({ data: courses });
}

export async function POST() {
  return NextResponse.json(
    { message: "Gunakan Server Action createCourse untuk mutation course." },
    { status: 405 },
  );
}
