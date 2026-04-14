"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LessonSummary } from "@/lib/types";

type Props = {
  courseId: string;
  lessons: LessonSummary[];
};

export function LessonNav({ courseId, lessons }: Props) {
  const pathname = usePathname();

  return (
    <nav aria-label="Lessons" className="space-y-1">
      {lessons.map((lesson) => {
        const href = `/course/${courseId}/lesson/${lesson.id}`;
        const active = pathname === href;
        return (
          <Link
            key={lesson.id}
            href={href}
            className={`block rounded-lg px-3 py-2 text-sm transition-colors ${
              active
                ? "bg-white/10 text-white"
                : "text-zinc-300 hover:bg-white/5 hover:text-white"
            }`}
          >
            <span className="font-medium">{lesson.title}</span>
            <span className="mt-0.5 block text-xs text-zinc-500">
              Lesson {lesson.order} · {lesson.durationSec}s
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
