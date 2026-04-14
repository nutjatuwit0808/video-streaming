import { notFound, redirect } from "next/navigation";
import { fetchLessons } from "@/lib/api";

export default async function CourseHomePage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;

  let lessons;
  try {
    lessons = await fetchLessons(courseId);
  } catch {
    notFound();
  }

  if (lessons.length === 0) {
    notFound();
  }

  redirect(`/course/${courseId}/lesson/${lessons[0].id}`);
}
