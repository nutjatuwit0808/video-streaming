import { notFound } from "next/navigation";
import { HlsPlayer } from "@/components/HlsPlayer";
import { fetchLesson, fetchLessons } from "@/lib/api";
import { toAbsoluteMediaUrl } from "@/lib/env";

export default async function LessonPage({
  params,
}: {
  params: Promise<{ courseId: string; lessonId: string }>;
}) {
  const { courseId, lessonId } = await params;

  let lesson;
  let lessons;
  try {
    [lesson, lessons] = await Promise.all([
      fetchLesson(courseId, lessonId),
      fetchLessons(courseId),
    ]);
  } catch {
    notFound();
  }

  const index = lessons.findIndex((l) => l.id === lessonId);
  const progress = Math.round(((index + 1) / lessons.length) * 100);
  const manifestAbsolute = toAbsoluteMediaUrl(lesson.manifestUrl);

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-400/90">
          Now playing
        </p>
        <h2 className="text-2xl font-semibold tracking-tight">{lesson.title}</h2>
        <div
          className="h-2 overflow-hidden rounded-full bg-zinc-800"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Course progress (by lesson order)"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-[width] duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-sm text-zinc-400">
          Lesson {lesson.order} of {lessons.length}
        </p>
      </header>

      <HlsPlayer manifestUrl={manifestAbsolute} title={lesson.title} />
    </div>
  );
}
