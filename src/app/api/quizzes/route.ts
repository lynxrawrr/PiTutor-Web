import { NextResponse, type NextRequest } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { getQuizList, getTotalPoints } from "@/lib/queries/quiz.queries";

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
  const user = await getCurrentUser();
  const quizzes = await getQuizList(limit);

  let totalPoints = 0;
  if (user?.role === "LEARNER") {
    totalPoints = await getTotalPoints(user.id);
  }

  return NextResponse.json({ data: quizzes, totalPoints });
}
