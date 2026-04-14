import Link from "next/link";
import { notFound } from "next/navigation";
import { LessonNav } from "@/components/LessonNav";
import { fetchCourse, fetchLessons } from "@/lib/api";

export default async function CourseLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;

  let course;
  let lessons;
  try {
    [course, lessons] = await Promise.all([
      fetchCourse(courseId),
      fetchLessons(courseId),
    ]);
  } catch {
    notFound();
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 lg:flex-row lg:px-8">
        <aside className="w-full shrink-0 lg:w-72">
          <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-4 backdrop-blur">
            <Link
              href="/"
              className="text-xs font-medium uppercase tracking-wide text-zinc-400 hover:text-zinc-200"
            >
              ← Courses
            </Link>
            <h1 className="mt-3 text-lg font-semibold leading-snug">
              {course.title}
            </h1>
            <p className="mt-2 text-sm text-zinc-400">{course.description}</p>
            <div className="mt-6 border-t border-white/10 pt-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">
                Curriculum
              </p>
              <LessonNav courseId={courseId} lessons={lessons} />
            </div>
          </div>
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
