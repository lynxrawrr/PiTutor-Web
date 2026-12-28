import LandingClient from "@/components/landing/landing-client";
import { getCourseList } from "@/lib/queries/course.queries";
import { getMentorList } from "@/lib/queries/mentoring.queries";
import { getQuizList } from "@/lib/queries/quiz.queries";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const [courses, mentors, quizzes] = await Promise.all([
    getCourseList(12),
    getMentorList(),
    getQuizList(6),
  ]);

  return (
    <LandingClient
      courses={courses}
      featuredMentors={mentors.slice(0, 4)}
      quizHighlights={quizzes.slice(0, 4)}
    />
  );
}
